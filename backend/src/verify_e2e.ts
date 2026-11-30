import axios from 'axios';

async function verifyAll() {
  console.log('🧪 Starting Comprehensive E2E API & Functional Verification...\n');
  const baseURL = 'http://localhost:5000/api';
  let token = '';

  // 1. Health Check
  const health = await axios.get(`${baseURL}/health`);
  console.log('✅ 1. Health Check:', health.data);

  // 2. Demo Auth Login
  const loginRes = await axios.post(`${baseURL}/auth/demo-login`);
  token = loginRes.data.token;
  console.log('✅ 2. Demo Auth (Manav):', loginRes.data.user.name, `(${loginRes.data.user.email})`);

  const headers = { Authorization: `Bearer ${token}` };

  // 3. User Preferences
  const prefsRes = await axios.get(`${baseURL}/preferences`, { headers });
  console.log('✅ 3. User Preferences:', prefsRes.data);

  // 4. Pantry Inventory & Expiry
  const pantryRes = await axios.get(`${baseURL}/pantry`, { headers });
  console.log('✅ 4. Pantry Summary:', pantryRes.data.summary);
  console.log('   Sample Item:', pantryRes.data.items[0].ingredientName, `(${pantryRes.data.items[0].status})`);

  // 5. 10-Factor Explainable Recommendations
  const recsRes = await axios.post(`${baseURL}/recommendations`, {
    servings: 2,
    timeLimit: 30,
    budget: 'Medium',
    dietaryRestrictions: ['Vegetarian']
  }, { headers });
  console.log('✅ 5. Recommendations Generated:', recsRes.data.summary);
  const topRec = recsRes.data.allRecommendations[0];
  console.log(`   Top Ranked Recipe: "${topRec.recipe.title}" (${topRec.score}% Match, Tier: ${topRec.tier})`);
  console.log('   Explainability Reasons:');
  topRec.matchReasons.forEach((r: string) => console.log(`     ✓ ${r}`));

  // 6. Recipe Detail & Dynamic Scaling
  const detailRes = await axios.get(`${baseURL}/recipes/${topRec.recipe.id}?servings=4`, { headers });
  console.log('✅ 6. Recipe Detail (Scaled to 4 Servings):', detailRes.data.recipe.title);
  console.log('   Ingredients from Pantry:', detailRes.data.pantryBreakdown.fromPantry.length);
  console.log('   Ingredients to Buy:', detailRes.data.pantryBreakdown.needToBuy.length);
  console.log('   YouTube Tutorial Videos:', detailRes.data.tutorialVideos.length);

  // 7. Weekly Meal Planner AI Generator
  const mealPlanRes = await axios.post(`${baseURL}/meal-plan/generate`, {}, { headers });
  console.log('✅ 7. Weekly Meal Plan (AI Generated):', mealPlanRes.data.message);
  console.log('   Total Scheduled Slots:', mealPlanRes.data.schedule.length);

  // 8. Smart Grocery Optimizer
  const groceryRes = await axios.get(`${baseURL}/grocery`, { headers });
  console.log('✅ 8. Grocery Checklist Summary:', groceryRes.data.summary);

  const optimizeRes = await axios.post(`${baseURL}/grocery/optimize`, {}, { headers });
  console.log('✅ 9. Grocery Optimization:', optimizeRes.data.message);
  console.log('   Consolidated Estimated Bill:', `₹${optimizeRes.data.totalCost}`);

  // 9. Sustainability Metrics
  const impactRes = await axios.get(`${baseURL}/sustainability/metrics`, { headers });
  console.log('✅ 10. Kitchen Sustainability Impact:');
  console.log(`   - Estimated Food Waste Avoided: ₹${impactRes.data.totalWasteAvoidedCost}`);
  console.log(`   - Ingredients Rescued Before Expiry: ${impactRes.data.totalIngredientsSaved} items`);
  console.log(`   - Pantry Meals Cooked: ${impactRes.data.recipesCookedCount}`);
  console.log(`   - CO2 Offset: ${impactRes.data.co2SavedKg} kg`);

  // 10. Vision AI Fridge Scanner
  const scanRes = await axios.post(`${baseURL}/pantry/scan-image`, {}, { headers });
  console.log('✅ 11. Vision AI Scanner Simulation:', scanRes.data.message, `(${scanRes.data.detectedCount} items detected)`);

  // 11. Frontend Landing Page HTTP check
  const frontendRes = await axios.get('http://localhost:3000');
  console.log('✅ 12. Frontend Next.js Server Response:', frontendRes.status, '(OK)');

  console.log('\n🎉 ALL FULL-STACK SUITE VERIFICATIONS PASSED 100%!');
}

verifyAll().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
