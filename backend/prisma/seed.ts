import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { DEFAULT_PANTRY, DEFAULT_RECIPES } from '../src/services/dataStore';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding PostgreSQL database for PantryChef AI...');

  // Create demo user Manav
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'manav@pantrychef.ai' },
    update: {},
    create: {
      id: 'usr_manav_demo_101',
      name: 'Manav',
      email: 'manav@pantrychef.ai',
      passwordHash,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
      preferences: {
        create: {
          dietaryPreferences: JSON.stringify(['Vegetarian']),
          allergies: JSON.stringify(['Peanuts']),
          cuisinePreferences: JSON.stringify(['Indian', 'Italian', 'Mexican']),
          skillLevel: 'Beginner',
          budget: 'Medium',
          defaultServings: 2,
          preferredCookingTime: 30,
          spicePreference: 'Medium',
          macroFocus: 'Balanced'
        }
      }
    }
  });

  console.log(`✅ User verified: ${user.name} (${user.email})`);

  // Seed Pantry Items
  for (const item of DEFAULT_PANTRY) {
    await prisma.pantryItem.create({
      data: {
        userId: user.id,
        ingredientName: item.ingredientName,
        quantity: item.quantity,
        unit: item.unit,
        category: item.category,
        expiryDate: item.expiryDate,
        brand: item.brand,
        notes: item.notes,
        status: item.status
      }
    });
  }
  console.log(`✅ Seeded ${DEFAULT_PANTRY.length} pantry ingredients with expiry tracking.`);

  // Seed Recipes
  for (const rec of DEFAULT_RECIPES) {
    await prisma.recipe.create({
      data: {
        id: rec.id,
        title: rec.title,
        description: rec.description,
        cuisine: rec.cuisine,
        difficulty: rec.difficulty,
        prepTime: rec.prepTime,
        cookTime: rec.cookTime,
        servings: rec.servings,
        estimatedCost: rec.estimatedCost,
        calories: rec.calories,
        imageUrl: rec.imageUrl,
        nutrition: JSON.stringify(rec.nutrition),
        ingredients: JSON.stringify(rec.ingredients),
        instructions: JSON.stringify(rec.instructions),
        substitutions: JSON.stringify(rec.substitutions),
        tags: rec.tags.join(',')
      }
    });
  }
  console.log(`✅ Seeded ${DEFAULT_RECIPES.length} recipes with nutrition and step timers.`);
  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch(e => {
    console.error('Seeding notice (Prisma will connect when PostgreSQL is online):', e.message);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
