import { prisma } from '../db';
import { RecipeModel, DietaryPreferences, KitchenImpactMetrics } from '../types';
import bcrypt from 'bcryptjs';

// Seed demo data structures for immediate resilience
export const DEFAULT_USER = {
  id: 'usr_manav_demo_101',
  name: 'Manav',
  email: 'manav@pantrychef.ai',
  passwordHash: bcrypt.hashSync('password123', 10),
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
  createdAt: new Date(),
  updatedAt: new Date()
};

export const DEFAULT_PREFERENCES: DietaryPreferences = {
  diet: ['Vegetarian'],
  allergies: ['Peanuts'],
  cuisines: ['Indian', 'Italian', 'Mexican'],
  skillLevel: 'Beginner',
  budget: 'Medium',
  defaultServings: 2,
  preferredCookingTime: 30,
  spicePreference: 'Medium',
  macroFocus: 'Balanced'
};

const now = new Date();
const addDays = (d: Date, days: number) => {
  const result = new Date(d);
  result.setDate(result.getDate() + days);
  return result;
};

export const DEFAULT_PANTRY = [
  {
    id: 'pnt_1',
    userId: DEFAULT_USER.id,
    ingredientName: 'Tomatoes',
    quantity: 4,
    unit: 'pcs',
    category: 'Vegetables',
    expiryDate: addDays(now, 2), // Expiring in 2 days!
    brand: 'Fresh Farm',
    notes: 'Use soon for curry or pasta',
    status: 'Expiring Soon',
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'pnt_2',
    userId: DEFAULT_USER.id,
    ingredientName: 'Onion',
    quantity: 3,
    unit: 'pcs',
    category: 'Vegetables',
    expiryDate: addDays(now, 7),
    brand: '',
    notes: '',
    status: 'Fresh',
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'pnt_3',
    userId: DEFAULT_USER.id,
    ingredientName: 'Potato',
    quantity: 4,
    unit: 'pcs',
    category: 'Vegetables',
    expiryDate: addDays(now, 10),
    brand: '',
    notes: '',
    status: 'Fresh',
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'pnt_4',
    userId: DEFAULT_USER.id,
    ingredientName: 'Paneer',
    quantity: 250,
    unit: 'g',
    category: 'Dairy',
    expiryDate: addDays(now, 3), // Expiring in 3 days!
    brand: 'Amul Fresh',
    notes: 'High protein fresh malai paneer',
    status: 'Expiring Soon',
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'pnt_5',
    userId: DEFAULT_USER.id,
    ingredientName: 'Capsicum (Bell Pepper)',
    quantity: 2,
    unit: 'pcs',
    category: 'Vegetables',
    expiryDate: addDays(now, 4),
    brand: '',
    notes: 'Green crisp bell peppers',
    status: 'Fresh',
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'pnt_6',
    userId: DEFAULT_USER.id,
    ingredientName: 'Basmati Rice',
    quantity: 1,
    unit: 'kg',
    category: 'Grains',
    expiryDate: addDays(now, 120),
    brand: 'India Gate',
    notes: 'Long grain aromatic rice',
    status: 'Fresh',
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'pnt_7',
    userId: DEFAULT_USER.id,
    ingredientName: 'Wheat Flour (Atta)',
    quantity: 2,
    unit: 'kg',
    category: 'Grains',
    expiryDate: addDays(now, 90),
    brand: 'Aashirvaad',
    notes: 'Whole wheat for rotis',
    status: 'Fresh',
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'pnt_8',
    userId: DEFAULT_USER.id,
    ingredientName: 'Milk',
    quantity: 1,
    unit: 'l',
    category: 'Dairy',
    expiryDate: addDays(now, 2), // Expiring in 2 days!
    brand: 'Amul Taaza',
    notes: 'Toned milk',
    status: 'Expiring Soon',
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'pnt_9',
    userId: DEFAULT_USER.id,
    ingredientName: 'Curd (Yogurt)',
    quantity: 400,
    unit: 'g',
    category: 'Dairy',
    expiryDate: addDays(now, 4),
    brand: 'Mother Dairy',
    notes: 'Fresh dahi for marination or raita',
    status: 'Fresh',
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'pnt_10',
    userId: DEFAULT_USER.id,
    ingredientName: 'Green Chilli',
    quantity: 6,
    unit: 'pcs',
    category: 'Vegetables',
    expiryDate: addDays(now, 5),
    brand: '',
    notes: 'Fresh spicy chillies',
    status: 'Fresh',
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'pnt_11',
    userId: DEFAULT_USER.id,
    ingredientName: 'Fresh Coriander',
    quantity: 1,
    unit: 'bunch',
    category: 'Vegetables',
    expiryDate: addDays(now, 2), // Expiring in 2 days!
    brand: '',
    notes: 'Garnish herb',
    status: 'Expiring Soon',
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'pnt_12',
    userId: DEFAULT_USER.id,
    ingredientName: 'Garam Masala & Spices',
    quantity: 100,
    unit: 'g',
    category: 'Spices',
    expiryDate: addDays(now, 180),
    brand: 'Everest',
    notes: 'Turmeric, cumin, red chilli powder',
    status: 'Fresh',
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'pnt_13',
    userId: DEFAULT_USER.id,
    ingredientName: 'Cooking Oil',
    quantity: 500,
    unit: 'ml',
    category: 'Pantry Staples',
    expiryDate: addDays(now, 150),
    brand: 'Fortune Mustard/Sunflower',
    notes: '',
    status: 'Fresh',
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'pnt_14',
    userId: DEFAULT_USER.id,
    ingredientName: 'Garlic & Ginger',
    quantity: 50,
    unit: 'g',
    category: 'Vegetables',
    expiryDate: addDays(now, 6),
    brand: '',
    notes: 'Aromatic paste base',
    status: 'Fresh',
    createdAt: now,
    updatedAt: now
  }
];

export const DEFAULT_RECIPES: RecipeModel[] = [
  {
    id: 'rec_paneer_tikka',
    title: 'Restaurant-Style Paneer Tikka (Tawa & Oven)',
    description: 'Succulent cubes of marinated paneer with crunchy capsicum, onion, and aromatic spices grilled to smoky perfection.',
    cuisine: 'Indian',
    difficulty: 'Beginner',
    prepTime: 15,
    cookTime: 15,
    servings: 2,
    estimatedCost: 140,
    calories: 340,
    imageUrl: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80',
    nutrition: {
      calories: 340,
      protein: 22,
      carbs: 14,
      fat: 22,
      fiber: 4,
      sugar: 3,
      sodium: 480
    },
    ingredients: [
      { name: 'Paneer', quantity: 200, unit: 'g', category: 'Dairy' },
      { name: 'Capsicum (Bell Pepper)', quantity: 1, unit: 'pcs', category: 'Vegetables' },
      { name: 'Onion', quantity: 1, unit: 'pcs', category: 'Vegetables' },
      { name: 'Curd (Yogurt)', quantity: 100, unit: 'g', category: 'Dairy' },
      { name: 'Garam Masala & Spices', quantity: 1.5, unit: 'tbsp', category: 'Spices' },
      { name: 'Cooking Oil', quantity: 1, unit: 'tbsp', category: 'Pantry Staples' },
      { name: 'Lemon Juice', quantity: 1, unit: 'tbsp', category: 'Pantry Staples', optional: true }
    ],
    instructions: [
      {
        step: 1,
        instruction: 'Cut paneer, capsicum, and onion into uniform 1-inch square cubes.',
        timerSeconds: 180,
        tip: 'Pat paneer dry with a paper towel so marinade sticks nicely.'
      },
      {
        step: 2,
        instruction: 'In a mixing bowl, whisk curd with garam masala, turmeric, red chilli powder, salt, and 1 tsp oil to create a thick marinade.',
        timerSeconds: 120,
        tip: 'Ensure curd is thick and not too watery.'
      },
      {
        step: 3,
        instruction: 'Add paneer and veggies to the marinade. Coat gently and rest for 10 minutes.',
        timerSeconds: 600,
        tip: 'Marination allows spices to penetrate the paneer.'
      },
      {
        step: 4,
        instruction: 'Heat a non-stick pan or tawa with remaining oil over medium-high heat. Place marinated skewers or pieces.',
        timerSeconds: 60,
        tip: 'High heat creates authentic charred edges.'
      },
      {
        step: 5,
        instruction: 'Cook for 3-4 minutes per side until golden brown with slight char marks. Sprinkle chaat masala and fresh lemon juice.',
        timerSeconds: 300,
        tip: 'Do not overcook or paneer may become rubbery.'
      }
    ],
    substitutions: [
      {
        original: 'Paneer',
        replacement: 'Extra Firm Tofu',
        ratio: '1:1 ratio',
        tasteImpact: 'Mild and neutral, absorbs marinade flavors very well.',
        textureImpact: 'Slightly firmer, holds shape excellently during searing.',
        dietaryFit: ['Vegan', 'Dairy-Free', 'High Protein']
      },
      {
        original: 'Curd (Yogurt)',
        replacement: 'Coconut Yogurt or Cashew Paste + Lemon',
        ratio: '3/4 cup per 1 cup curd',
        tasteImpact: 'Subtle nutty undertone with good tanginess.',
        textureImpact: 'Creates equally rich, creamy coating.',
        dietaryFit: ['Vegan', 'Dairy-Free']
      },
      {
        original: 'Capsicum',
        replacement: 'Zucchini or Mushrooms',
        ratio: '1:1 ratio',
        tasteImpact: 'Earthy and juicy.',
        textureImpact: 'Tender with a slight bite when roasted.',
        dietaryFit: ['Vegetarian', 'Vegan', 'Low Carb']
      }
    ],
    tags: ['High Protein', 'Under 30m', 'Vegetarian', 'Gluten-Free', 'Best for Expiring Paneer']
  },
  {
    id: 'rec_veg_pulao',
    title: 'Aromatic Quick Vegetable Pulao',
    description: 'Fragrant basmati rice gently simmered with golden potatoes, sweet onions, capsicum, and whole warm spices in one pot.',
    cuisine: 'Indian',
    difficulty: 'Beginner',
    prepTime: 10,
    cookTime: 20,
    servings: 2,
    estimatedCost: 95,
    calories: 380,
    imageUrl: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=800&q=80',
    nutrition: {
      calories: 380,
      protein: 8,
      carbs: 68,
      fat: 8,
      fiber: 5,
      sugar: 2,
      sodium: 390
    },
    ingredients: [
      { name: 'Basmati Rice', quantity: 150, unit: 'g', category: 'Grains' },
      { name: 'Potato', quantity: 2, unit: 'pcs', category: 'Vegetables' },
      { name: 'Onion', quantity: 1, unit: 'pcs', category: 'Vegetables' },
      { name: 'Capsicum (Bell Pepper)', quantity: 0.5, unit: 'pcs', category: 'Vegetables' },
      { name: 'Green Chilli', quantity: 2, unit: 'pcs', category: 'Vegetables' },
      { name: 'Cooking Oil', quantity: 1.5, unit: 'tbsp', category: 'Pantry Staples' },
      { name: 'Garam Masala & Spices', quantity: 1, unit: 'tsp', category: 'Spices' },
      { name: 'Fresh Coriander', quantity: 2, unit: 'tbsp', category: 'Vegetables' }
    ],
    instructions: [
      {
        step: 1,
        instruction: 'Rinse basmati rice twice in cold water and soak for 15 minutes. Drain completely.',
        timerSeconds: 900,
        tip: 'Soaking yields long, fluffy individual grains.'
      },
      {
        step: 2,
        instruction: 'Heat oil in a heavy-bottom pot or cooker. Sauté sliced onions and green chillies until translucent.',
        timerSeconds: 240,
        tip: 'Golden onions provide natural sweetness.'
      },
      {
        step: 3,
        instruction: 'Add cubed potatoes and capsicum with cumin, garam masala, and salt. Sauté for 2 minutes.',
        timerSeconds: 120,
        tip: 'Searing veggies locks in moisture.'
      },
      {
        step: 4,
        instruction: 'Add soaked rice and 1.75 cups of water. Bring to a gentle boil, cover with tight lid, and simmer on low for 12 minutes.',
        timerSeconds: 720,
        tip: 'Do not stir while cooking to avoid breaking rice grains.'
      },
      {
        step: 5,
        instruction: 'Rest covered for 5 minutes off heat. Fluff gently with a fork and garnish with chopped fresh coriander.',
        timerSeconds: 300,
        tip: 'Resting lets steam settle for perfect texture.'
      }
    ],
    substitutions: [
      {
        original: 'Basmati Rice',
        replacement: 'Quinoa or Brown Rice',
        ratio: '1:1 ratio (increase cooking time by 8 min for brown rice)',
        tasteImpact: 'Nutty and hearty.',
        textureImpact: 'Slightly chewier with higher fiber content.',
        dietaryFit: ['Gluten-Free', 'High Fiber']
      },
      {
        original: 'Potato',
        replacement: 'Cauliflower Florets',
        ratio: '1.5 cups florets',
        tasteImpact: 'Mild and low carb.',
        textureImpact: 'Tender with great mouthfeel.',
        dietaryFit: ['Low Carb', 'Keto-Friendly']
      }
    ],
    tags: ['One Pot', 'Under 30m', 'Vegetarian', 'Comfort Food']
  },
  {
    id: 'rec_paneer_bhurji',
    title: 'Savory Dhaba-Style Paneer Bhurji',
    description: 'Quick scrambled fresh paneer tossed with juicy tomatoes, caramelized onions, green chillies, and fragrant spices in 15 minutes.',
    cuisine: 'Indian',
    difficulty: 'Beginner',
    prepTime: 5,
    cookTime: 12,
    servings: 2,
    estimatedCost: 110,
    calories: 290,
    imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80',
    nutrition: {
      calories: 290,
      protein: 19,
      carbs: 9,
      fat: 20,
      fiber: 3,
      sugar: 4,
      sodium: 420
    },
    ingredients: [
      { name: 'Paneer', quantity: 200, unit: 'g', category: 'Dairy' },
      { name: 'Tomatoes', quantity: 2, unit: 'pcs', category: 'Vegetables' },
      { name: 'Onion', quantity: 1, unit: 'pcs', category: 'Vegetables' },
      { name: 'Green Chilli', quantity: 2, unit: 'pcs', category: 'Vegetables' },
      { name: 'Cooking Oil', quantity: 1, unit: 'tbsp', category: 'Pantry Staples' },
      { name: 'Garam Masala & Spices', quantity: 1, unit: 'tsp', category: 'Spices' },
      { name: 'Fresh Coriander', quantity: 2, unit: 'tbsp', category: 'Vegetables' }
    ],
    instructions: [
      {
        step: 1,
        instruction: 'Crumble fresh paneer with your hands into rough, small curds.',
        timerSeconds: 60,
        tip: 'Hand crumbling creates a better authentic texture than grating.'
      },
      {
        step: 2,
        instruction: 'Heat oil in a pan, add finely chopped onions and green chillies. Sauté until lightly golden.',
        timerSeconds: 180,
        tip: 'Medium heat ensures even browning.'
      },
      {
        step: 3,
        instruction: 'Add finely chopped ripe tomatoes, turmeric, garam masala, and salt. Cook until tomatoes become soft and mushy.',
        timerSeconds: 240,
        tip: 'Ripe expiring tomatoes give the best rich sauce base.'
      },
      {
        step: 4,
        instruction: 'Toss in crumbled paneer. Mix well and cook for just 2 to 3 minutes until heated through.',
        timerSeconds: 180,
        tip: 'Do not overcook crumbled paneer to keep it moist and soft.'
      },
      {
        step: 5,
        instruction: 'Turn off heat, garnish generously with fresh coriander, and serve with hot rotis or toast.',
        timerSeconds: 60,
        tip: 'Delicious as a sandwich filling too!'
      }
    ],
    substitutions: [
      {
        original: 'Paneer',
        replacement: 'Crumpled Firm Tofu or Boiled Eggs',
        ratio: '1:1 ratio',
        tasteImpact: 'Savory and spice-absorbing.',
        textureImpact: 'Fluffy scramble texture.',
        dietaryFit: ['Vegan / High Protein']
      },
      {
        original: 'Tomatoes',
        replacement: 'Tomato Puree or Curd (1 tbsp)',
        ratio: '3 tbsp puree',
        tasteImpact: 'Tangy and deep umami.',
        textureImpact: 'Slightly smoother sauce.',
        dietaryFit: ['Vegetarian']
      }
    ],
    tags: ['High Protein', 'Under 20m', 'Uses Expiring Tomatoes & Paneer', 'Vegetarian']
  },
  {
    id: 'rec_aloo_capsicum',
    title: 'Crispy Homestyle Aloo Capsicum Stir Fry',
    description: 'Golden spiced potato cubes and sweet crunchy capsicum tossed with cumin, turmeric, and dry mango spice.',
    cuisine: 'Indian',
    difficulty: 'Beginner',
    prepTime: 8,
    cookTime: 15,
    servings: 2,
    estimatedCost: 65,
    calories: 220,
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
    nutrition: {
      calories: 220,
      protein: 4,
      carbs: 34,
      fat: 8,
      fiber: 5,
      sugar: 3,
      sodium: 360
    },
    ingredients: [
      { name: 'Potato', quantity: 3, unit: 'pcs', category: 'Vegetables' },
      { name: 'Capsicum (Bell Pepper)', quantity: 2, unit: 'pcs', category: 'Vegetables' },
      { name: 'Cooking Oil', quantity: 1.5, unit: 'tbsp', category: 'Pantry Staples' },
      { name: 'Garam Masala & Spices', quantity: 1, unit: 'tsp', category: 'Spices' },
      { name: 'Fresh Coriander', quantity: 1, unit: 'tbsp', category: 'Vegetables' }
    ],
    instructions: [
      {
        step: 1,
        instruction: 'Peel and cut potatoes into small bite-sized cubes. Chop capsicum into equal-sized pieces.',
        timerSeconds: 180,
        tip: 'Uniform cutting ensures potatoes cook evenly without burning.'
      },
      {
        step: 2,
        instruction: 'Heat oil in a pan, add cumin seeds and let them sizzle.',
        timerSeconds: 45,
        tip: 'Hot oil releases cumin essential oils.'
      },
      {
        step: 3,
        instruction: 'Add potato cubes, turmeric, and salt. Cover and cook on low-medium heat for 8 minutes until tender and crisp on outside.',
        timerSeconds: 480,
        tip: 'Stir occasionally to avoid sticking.'
      },
      {
        step: 4,
        instruction: 'Add diced capsicum and garam masala. Stir-fry uncovered on high heat for 3-4 minutes so capsicum stays crunchy.',
        timerSeconds: 240,
        tip: 'Adding capsicum late preserves vibrant green color and crisp texture.'
      },
      {
        step: 5,
        instruction: 'Garnish with coriander and serve hot with rotis or dal.',
        timerSeconds: 30,
        tip: 'Simple, comforting daily meal.'
      }
    ],
    substitutions: [
      {
        original: 'Capsicum',
        replacement: 'Green Beans or Carrots',
        ratio: '1:1 ratio',
        tasteImpact: 'Sweet and earthy.',
        textureImpact: 'Crisp-tender bite.',
        dietaryFit: ['Vegetarian', 'Vegan']
      }
    ],
    tags: ['Budget Friendly', 'Under 25m', 'Vegan', 'Gluten-Free']
  },
  {
    id: 'rec_veg_fried_rice',
    title: 'Garlic Butter Vegetable Fried Rice',
    description: 'Aromatic wok-tossed basmati rice with crunchy capsicum, sweet onions, green chillies, and garlic.',
    cuisine: 'Chinese',
    difficulty: 'Beginner',
    prepTime: 5,
    cookTime: 10,
    servings: 2,
    estimatedCost: 80,
    calories: 320,
    imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
    nutrition: {
      calories: 320,
      protein: 6,
      carbs: 58,
      fat: 7,
      fiber: 3,
      sugar: 2,
      sodium: 490
    },
    ingredients: [
      { name: 'Basmati Rice', quantity: 200, unit: 'g', category: 'Grains' },
      { name: 'Capsicum (Bell Pepper)', quantity: 1, unit: 'pcs', category: 'Vegetables' },
      { name: 'Onion', quantity: 1, unit: 'pcs', category: 'Vegetables' },
      { name: 'Garlic & Ginger', quantity: 1, unit: 'tbsp', category: 'Vegetables' },
      { name: 'Green Chilli', quantity: 1, unit: 'pcs', category: 'Vegetables' },
      { name: 'Cooking Oil', quantity: 1, unit: 'tbsp', category: 'Pantry Staples' },
      { name: 'Soy Sauce', quantity: 1, unit: 'tbsp', category: 'Pantry Staples', optional: true }
    ],
    instructions: [
      {
        step: 1,
        instruction: 'Use cold pre-cooked basmati rice or freshly cooked rice cooled on a plate.',
        timerSeconds: 60,
        tip: 'Cold rice grains separate perfectly in the wok.'
      },
      {
        step: 2,
        instruction: 'Heat oil in a wok on high heat. Add minced garlic, ginger, and green chilli. Stir fry for 30 seconds.',
        timerSeconds: 30,
        tip: 'High heat infuses smoky wok aroma.'
      },
      {
        step: 3,
        instruction: 'Add finely diced onions and capsicum. Flash fry on maximum heat for 1 minute.',
        timerSeconds: 60,
        tip: 'Keep veggies crisp.'
      },
      {
        step: 4,
        instruction: 'Add the rice, salt, and black pepper (or soy sauce if available). Toss vigorously for 2 minutes.',
        timerSeconds: 120,
        tip: 'Toss from bottom to top without smashing grains.'
      },
      {
        step: 5,
        instruction: 'Serve steaming hot with chili vinegar or spicy gravy.',
        timerSeconds: 30,
        tip: 'Restaurant flavor in under 15 minutes.'
      }
    ],
    substitutions: [
      {
        original: 'Soy Sauce',
        replacement: 'Salt + Pinch of Sugar + Drop of Vinegar',
        ratio: 'Simple pantry substitute',
        tasteImpact: 'Clean, savory and tangy.',
        textureImpact: 'Keeps rice fluffy without extra moisture.',
        dietaryFit: ['Gluten-Free']
      }
    ],
    tags: ['Quick Dinner', 'Under 15m', 'Vegetarian', 'Pantry Friendly']
  },
  {
    id: 'rec_tomato_basil_pasta',
    title: 'Fresh Tomato & Garlic Herb Pasta',
    description: 'Rustic Mediterranean pasta tossed in a rich, slow-simmered sauce of fresh ripe tomatoes, sweet onions, and aromatic garlic.',
    cuisine: 'Italian',
    difficulty: 'Beginner',
    prepTime: 5,
    cookTime: 15,
    servings: 2,
    estimatedCost: 90,
    calories: 360,
    imageUrl: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
    nutrition: {
      calories: 360,
      protein: 11,
      carbs: 64,
      fat: 7,
      fiber: 4,
      sugar: 5,
      sodium: 380
    },
    ingredients: [
      { name: 'Tomatoes', quantity: 3, unit: 'pcs', category: 'Vegetables' },
      { name: 'Garlic & Ginger', quantity: 1, unit: 'tbsp', category: 'Vegetables' },
      { name: 'Onion', quantity: 0.5, unit: 'pcs', category: 'Vegetables' },
      { name: 'Cooking Oil', quantity: 1.5, unit: 'tbsp', category: 'Pantry Staples' },
      { name: 'Wheat Flour (Atta) / Pasta', quantity: 150, unit: 'g', category: 'Grains' }
    ],
    instructions: [
      {
        step: 1,
        instruction: 'Boil pasta or handmade wheat noodles in salted water until al dente. Reserve 1/4 cup pasta water.',
        timerSeconds: 480,
        tip: 'Starchy pasta water makes the tomato sauce silky.'
      },
      {
        step: 2,
        instruction: 'Finely dice the ripe expiring tomatoes and mince garlic.',
        timerSeconds: 120,
        tip: 'Ripe tomatoes break down into a luscious sauce.'
      },
      {
        step: 3,
        instruction: 'Sauté garlic and onions in oil until fragrant. Add diced tomatoes, salt, and crushed black pepper.',
        timerSeconds: 360,
        tip: 'Cover for 4 minutes to let tomatoes release their juices.'
      },
      {
        step: 4,
        instruction: 'Toss cooked pasta into the simmering sauce. Stir gently with reserved pasta water.',
        timerSeconds: 120,
        tip: 'Emulsifies into a restaurant-quality glaze.'
      },
      {
        step: 5,
        instruction: 'Garnish with black pepper or fresh herbs and serve immediately.',
        timerSeconds: 30,
        tip: 'Warm and comforting.'
      }
    ],
    substitutions: [
      {
        original: 'Fresh Basil',
        replacement: 'Fresh Coriander or Oregano',
        ratio: '1:1 ratio',
        tasteImpact: 'Fresh herbal note.',
        textureImpact: 'Aesthetic garnish.',
        dietaryFit: ['Vegetarian', 'Vegan']
      }
    ],
    tags: ['Italian', 'Under 25m', 'Uses Expiring Tomatoes', 'Vegetarian']
  }
];

// In-Memory state for instant live updates and offline dev support
class LocalDataStore {
  private users = [DEFAULT_USER];
  private preferences = new Map<string, DietaryPreferences>([[DEFAULT_USER.id, DEFAULT_PREFERENCES]]);
  private pantry = [...DEFAULT_PANTRY];
  private recipes = [...DEFAULT_RECIPES];
  private favorites = new Set<string>([`${DEFAULT_USER.id}_rec_paneer_tikka`]);
  private grocery = [
    {
      id: 'groc_1',
      userId: DEFAULT_USER.id,
      ingredientName: 'Soy Sauce',
      quantity: 1,
      unit: 'bottle',
      category: 'Pantry Staples',
      completed: false,
      estimatedPrice: 65,
      recipeSource: 'Vegetable Fried Rice',
      createdAt: now
    },
    {
      id: 'groc_2',
      userId: DEFAULT_USER.id,
      ingredientName: 'Lemon',
      quantity: 2,
      unit: 'pcs',
      category: 'Vegetables',
      completed: true,
      estimatedPrice: 15,
      recipeSource: 'Paneer Tikka',
      createdAt: now
    }
  ];
  private mealPlans = [
    {
      id: 'mp_1',
      userId: DEFAULT_USER.id,
      date: new Date(),
      mealType: 'Dinner',
      recipeId: 'rec_paneer_tikka',
      notes: 'High protein dinner using expiring paneer',
      createdAt: now
    },
    {
      id: 'mp_2',
      userId: DEFAULT_USER.id,
      date: addDays(new Date(), 1),
      mealType: 'Lunch',
      recipeId: 'rec_veg_pulao',
      notes: 'Quick one-pot meal',
      createdAt: now
    }
  ];
  private cookLogs = [
    {
      id: 'cl_1',
      userId: DEFAULT_USER.id,
      recipeId: 'rec_paneer_bhurji',
      ingredientsUsed: JSON.stringify(['Tomatoes', 'Paneer', 'Onion']),
      wasteAvoidedEstimate: 95.0,
      itemsSavedCount: 3,
      cookedAt: addDays(now, -1)
    },
    {
      id: 'cl_2',
      userId: DEFAULT_USER.id,
      recipeId: 'rec_aloo_capsicum',
      ingredientsUsed: JSON.stringify(['Potato', 'Capsicum']),
      wasteAvoidedEstimate: 45.0,
      itemsSavedCount: 2,
      cookedAt: addDays(now, -3)
    }
  ];

  // User
  getUserByEmail(email: string) {
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  getUserById(id: string) {
    return this.users.find(u => u.id === id);
  }

  createUser(name: string, email: string, passwordHash: string) {
    const newUser = {
      id: `usr_${Date.now()}`,
      name,
      email,
      passwordHash,
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${name}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.push(newUser);
    this.preferences.set(newUser.id, { ...DEFAULT_PREFERENCES });
    return newUser;
  }

  // Preferences
  getPreferences(userId: string): DietaryPreferences {
    return this.preferences.get(userId) || { ...DEFAULT_PREFERENCES };
  }

  updatePreferences(userId: string, prefs: Partial<DietaryPreferences>): DietaryPreferences {
    const current = this.getPreferences(userId);
    const updated = { ...current, ...prefs };
    this.preferences.set(userId, updated);
    return updated;
  }

  // Pantry
  getPantry(userId: string) {
    return this.pantry.filter(p => p.userId === userId);
  }

  addPantryItem(userId: string, item: Omit<typeof DEFAULT_PANTRY[0], 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
    const daysLeft = Math.ceil((new Date(item.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    let status = 'Fresh';
    if (daysLeft <= 0) status = 'Expired';
    else if (daysLeft <= 3) status = 'Expiring Soon';

    const newItem = {
      ...item,
      id: `pnt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId,
      status,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.pantry.push(newItem);
    return newItem;
  }

  updatePantryItem(userId: string, id: string, updates: Partial<typeof DEFAULT_PANTRY[0]>) {
    const idx = this.pantry.findIndex(p => p.id === id && p.userId === userId);
    if (idx === -1) return null;
    
    let status = this.pantry[idx].status;
    if (updates.expiryDate) {
      const daysLeft = Math.ceil((new Date(updates.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      if (daysLeft <= 0) status = 'Expired';
      else if (daysLeft <= 3) status = 'Expiring Soon';
      else status = 'Fresh';
    }

    this.pantry[idx] = {
      ...this.pantry[idx],
      ...updates,
      status,
      updatedAt: new Date()
    };
    return this.pantry[idx];
  }

  deletePantryItem(userId: string, id: string) {
    const idx = this.pantry.findIndex(p => p.id === id && p.userId === userId);
    if (idx === -1) return false;
    this.pantry.splice(idx, 1);
    return true;
  }

  // Recipes
  getAllRecipes(): RecipeModel[] {
    return this.recipes;
  }

  getRecipeById(id: string): RecipeModel | undefined {
    return this.recipes.find(r => r.id === id);
  }

  addRecipe(recipe: RecipeModel) {
    this.recipes.push(recipe);
    return recipe;
  }

  // Favorites
  getFavorites(userId: string): RecipeModel[] {
    const userFavKeys = Array.from(this.favorites).filter(k => k.startsWith(`${userId}_`));
    const favRecipeIds = userFavKeys.map(k => k.replace(`${userId}_`, ''));
    return this.recipes.filter(r => favRecipeIds.includes(r.id));
  }

  toggleFavorite(userId: string, recipeId: string): { isFavorite: boolean } {
    const key = `${userId}_${recipeId}`;
    if (this.favorites.has(key)) {
      this.favorites.delete(key);
      return { isFavorite: false };
    } else {
      this.favorites.add(key);
      return { isFavorite: true };
    }
  }

  isFavorite(userId: string, recipeId: string): boolean {
    return this.favorites.has(`${userId}_${recipeId}`);
  }

  // Meal Plan
  getMealPlans(userId: string) {
    return this.mealPlans
      .filter(mp => mp.userId === userId)
      .map(mp => ({
        ...mp,
        recipe: this.getRecipeById(mp.recipeId)
      }));
  }

  addMealPlan(userId: string, item: { date: Date; mealType: string; recipeId: string; notes?: string }) {
    const newPlan = {
      id: `mp_${Date.now()}`,
      userId,
      date: new Date(item.date),
      mealType: item.mealType,
      recipeId: item.recipeId,
      notes: item.notes || '',
      createdAt: new Date()
    };
    this.mealPlans.push(newPlan);
    return { ...newPlan, recipe: this.getRecipeById(item.recipeId) };
  }

  deleteMealPlan(userId: string, id: string) {
    const idx = this.mealPlans.findIndex(mp => mp.id === id && mp.userId === userId);
    if (idx === -1) return false;
    this.mealPlans.splice(idx, 1);
    return true;
  }

  // Grocery
  getGrocery(userId: string) {
    return this.grocery.filter(g => g.userId === userId);
  }

  addGroceryItem(userId: string, item: { ingredientName: string; quantity: number; unit: string; category: string; estimatedPrice?: number; recipeSource?: string }) {
    const newItem = {
      id: `groc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId,
      ingredientName: item.ingredientName,
      quantity: item.quantity,
      unit: item.unit,
      category: item.category || 'Other',
      completed: false,
      estimatedPrice: item.estimatedPrice || 35,
      recipeSource: item.recipeSource || 'Custom Item',
      createdAt: new Date()
    };
    this.grocery.push(newItem);
    return newItem;
  }

  updateGroceryItem(userId: string, id: string, updates: Partial<typeof this.grocery[0]>) {
    const idx = this.grocery.findIndex(g => g.id === id && g.userId === userId);
    if (idx === -1) return null;
    this.grocery[idx] = { ...this.grocery[idx], ...updates };
    return this.grocery[idx];
  }

  deleteGroceryItem(userId: string, id: string) {
    const idx = this.grocery.findIndex(g => g.id === id && g.userId === userId);
    if (idx === -1) return false;
    this.grocery.splice(idx, 1);
    return true;
  }

  // Sustainability & Cook Logs
  logCookedRecipe(userId: string, recipeId: string, ingredientsUsed: string[]) {
    const newLog = {
      id: `cl_${Date.now()}`,
      userId,
      recipeId,
      ingredientsUsed: JSON.stringify(ingredientsUsed),
      wasteAvoidedEstimate: Math.max(30, ingredientsUsed.length * 25),
      itemsSavedCount: ingredientsUsed.length,
      cookedAt: new Date()
    };
    this.cookLogs.push(newLog);
    return newLog;
  }

  getSustainabilityMetrics(userId: string): KitchenImpactMetrics {
    const userLogs = this.cookLogs.filter(cl => cl.userId === userId);
    const userPantry = this.getPantry(userId);

    const expiringSoonItems = userPantry
      .filter(p => {
        const daysLeft = Math.ceil((new Date(p.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        return daysLeft <= 3 && daysLeft >= 0;
      })
      .map(p => ({
        id: p.id,
        name: p.ingredientName,
        daysLeft: Math.max(1, Math.ceil((new Date(p.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))),
        category: p.category,
        quantity: p.quantity,
        unit: p.unit
      }));

    const totalSavedCount = userLogs.reduce((acc, l) => acc + (l.itemsSavedCount || 1), 0) + 7; // baseline demo
    const totalWasteCost = userLogs.reduce((acc, l) => acc + (l.wasteAvoidedEstimate || 30), 0) + 340; // baseline demo in ₹
    const recipesCount = userLogs.length + 5; // baseline demo

    return {
      totalIngredientsSaved: totalSavedCount,
      totalWasteAvoidedCost: totalWasteCost,
      recipesCookedCount: recipesCount,
      co2SavedKg: parseFloat((totalSavedCount * 0.45).toFixed(1)),
      expiringItemsCount: expiringSoonItems.length,
      expiringSoonItems
    };
  }
}

export const dataStore = new LocalDataStore();
