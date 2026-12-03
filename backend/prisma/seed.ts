/**
 * Seeds Postgres with the curated recipe catalogue and the demo account.
 * Idempotent: recipes are upserted, and the demo account's pantry, grocery
 * list, meal plan and cook log are reset so expiry dates are relative to now.
 *
 *   DATABASE_URL=... DEMO_USER_PASSWORD=... npm run seed
 *
 * DEMO_USER_PASSWORD is optional; without it the demo account keeps its
 * current password (or gets a random one on first seed) and is reachable
 * through the 1-click demo login only.
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { PrismaClient } from '@prisma/client';
import {
  DEFAULT_PREFERENCES, DEFAULT_RECIPES, DEFAULT_USER, buildDemoCookLogs, buildDemoGrocery,
  buildDemoMealPlans, buildDemoPantry
} from '../src/repositories/seedData';
import { recipeToRow } from '../src/repositories/prismaRepository';

const prisma = new PrismaClient();

async function main() {
  for (const recipe of DEFAULT_RECIPES) {
    const row = recipeToRow(recipe, null);
    await prisma.recipe.upsert({ where: { id: recipe.id }, update: row, create: row });
  }
  console.log(`Recipes: ${DEFAULT_RECIPES.length} upserted`);

  const password = process.env.DEMO_USER_PASSWORD;
  const existing = await prisma.user.findUnique({ where: { id: DEFAULT_USER.id } });
  const passwordHash = password
    ? await bcrypt.hash(password, 10)
    : existing?.passwordHash ?? (await bcrypt.hash(randomBytes(24).toString('hex'), 10));

  await prisma.user.upsert({
    where: { id: DEFAULT_USER.id },
    update: { name: DEFAULT_USER.name, email: DEFAULT_USER.email, avatarUrl: DEFAULT_USER.avatarUrl, passwordHash },
    create: { id: DEFAULT_USER.id, name: DEFAULT_USER.name, email: DEFAULT_USER.email, avatarUrl: DEFAULT_USER.avatarUrl, passwordHash }
  });
  await prisma.userPreference.upsert({
    where: { userId: DEFAULT_USER.id },
    update: { ...DEFAULT_PREFERENCES },
    create: { ...DEFAULT_PREFERENCES, userId: DEFAULT_USER.id }
  });
  console.log(`Demo user: ${DEFAULT_USER.email} (password ${password ? 'set from DEMO_USER_PASSWORD' : 'unchanged / random'})`);

  // Reset the demo account's mutable data.
  const userId = DEFAULT_USER.id;
  const at = new Date();
  await prisma.$transaction([
    prisma.pantryItem.deleteMany({ where: { userId } }),
    prisma.groceryItem.deleteMany({ where: { userId } }),
    prisma.mealPlan.deleteMany({ where: { userId } }),
    prisma.cookLog.deleteMany({ where: { userId } }),
    prisma.favorite.deleteMany({ where: { userId } }),
    prisma.recipe.deleteMany({ where: { ownerId: userId } }),
    prisma.pantryItem.createMany({
      data: buildDemoPantry(at).map(({ status: _s, ...p }) => p)
    }),
    prisma.groceryItem.createMany({ data: buildDemoGrocery(at) }),
    prisma.mealPlan.createMany({ data: buildDemoMealPlans(at) }),
    prisma.cookLog.createMany({ data: buildDemoCookLogs(at) }),
    prisma.favorite.create({ data: { userId, recipeId: 'rec_paneer_tikka' } })
  ]);
  console.log('Demo pantry, grocery list, meal plan, cook log and favourites reset');
}

main()
  .catch(err => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
