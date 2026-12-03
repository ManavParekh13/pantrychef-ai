# PantryChef AI 🍳

> **AI-Powered Kitchen Decision-Support and Personalized Recipe Recommendation Platform**

PantryChef AI is an intelligent culinary co-pilot that turns what you already have in your pantry into delicious, personalized recipes while **minimizing food waste, respecting dietary restrictions, budget, cooking time, serving size, cuisine affinities, and cooking skill**.

---

## 🌟 Key Capabilities & Highlights

1. **10-Factor Explainable Recommendation Scoring Engine**:
   - Scores and ranks recipes from 0 to 100% using a mathematical 10-factor weighted model:
     1. Pantry Ingredient Availability Match (35%)
     2. Expiry Urgency Rescues (15%)
     3. Dietary Compatibility (12%)
     4. Strict Allergy Exclusion (10%)
     5. Cooking Time Fit (8%)
     6. Target Budget Fit (6%)
     7. Cooking Skill Fit (5%)
     8. Cuisine Preference (4%)
     9. Nutritional Preference (3%)
     10. User History & Favorites (2%)
2. **Prominent "Why We Recommend This" Explainability**:
   - Transparent AI decision cards breaking down exactly why each recipe is recommended with checkmarked bullets.
3. **Three-Tier Match & Creative Fallback System**:
   - **High Match (80–100%)**: Ready to cook almost entirely from your pantry.
   - **Partial Match (50–79%)**: Missing 1–2 items with 1-click "Add to Grocery List".
   - **Creative Mode**: Dynamic AI recipe synthesis tailored specifically for leftover combinations.
4. **"Your Kitchen Impact" Sustainability Dashboard**:
   - Real-time tracking of estimated money/food waste avoided (₹), ingredients saved before expiry, meals cooked, and CO₂ offset.
5. **Interactive Distraction-Free Cooking Mode**:
   - Fullscreen hands-free cooking display with giant high-contrast text, step navigation, and built-in interactive countdown timers with visual alerts.
6. **Smart Ingredient Substitution Matrix**:
   - Accurate culinary replacement suggestions (e.g. Heavy Cream → Milk + Butter / Greek Yogurt) with exact ratios, taste impact, texture impact, and dietary tags.
7. **Per-Serving Nutrition Analytics**:
   - Visual macro distribution charts (Protein, Carbs, Fat, Fiber, Sugar) with explicit approximate value disclaimers.
8. **YouTube Video Tutorial Integration**:
   - Curated video guides for every recipe with step-by-step masterclasses and channel metadata.
9. **Pantry Photo Scanner (Gemini vision)**:
   - Upload a fridge or grocery photo; detected ingredients come back with confidence scores and you confirm which to add.
10. **Weekly Meal Planner & Grocery Optimizer**:
    - AI-generated 7-day schedules and consolidated bulk grocery lists.

---

## 🔎 Implementation Status

What is real today, and what is not, so you know exactly what you are looking at:

| Feature | Status | Notes |
|---|---|---|
| 10-factor recommendation engine + "why this recipe" | ✅ real | `backend/src/services/recommendationEngine.ts`, whole-word ingredient matching, unit-tested |
| Pantry, favourites, grocery list, meal planner, preferences | ✅ real | Stored in PostgreSQL via Prisma (`DATA_STORE=postgres`) |
| Data storage | ✅ real | PostgreSQL + Prisma migrations. `DATA_STORE=memory` is an explicit demo/test mode that resets on restart |
| JWT auth (register / login) | ✅ real | bcrypt hashes; 1-click demo login issues a token for the shared demo account |
| Kitchen impact metrics | ✅ real | Computed only from your own cook log and pantry; new accounts start at zero |
| Weekly meal plan generator | 🟡 partial | Rotates through your recipes; not model-generated |
| AI recipe generation | ✅ real (with key) | Google Gemini (`gemini-3.8-flash` by default), 20 s timeout, JSON output validated with zod and by the allergen/diet safety checker. On any failure it falls back to a rule-based template, and the UI labels that recipe **"Fallback: rule-based"** |
| Pantry image scan | ✅ real (with key) | Photo (JPEG/PNG/WebP, ≤ 4 MB, type checked from file bytes) goes to Gemini vision; detected items come back with a confidence score and the user ticks which ones to add. Without a key the endpoint returns 503: it never invents results |
| YouTube tutorials | 🟡 partial | Live search with `YOUTUBE_API_KEY`; otherwise a curated fallback list |
| Production hardening | ✅ real | `/api/health` + `/health` do a DB round trip (503 if down); CORS allows only `FRONTEND_URL`; `JWT_SECRET` is required in production; no auth-bypass header; per-IP rate limits on auth, scan and generation |
| Deployment | 🟡 ready, not live yet | Vercel (API functions + frontend) + Neon, steps in [DEPLOYMENT.md](DEPLOYMENT.md). The live link goes here after the first deploy |
| Redis | ❌ not built | Nothing needed it, so it was removed from `docker-compose.yml` |
| Tests | ✅ real | `node:test` + supertest (76 tests). Gemini is mocked at its single boundary (`geminiClient.generateJson`), so CI makes no network calls. CI runs the suite against the memory store and a Postgres service container |
| OpenAI provider | ❌ removed | It was never wired with a full schema; Gemini is the only model provider |

---

## 🛠️ Technology Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide React, Recharts
- **Backend**: Node.js, Express.js, TypeScript, RESTful API
- **Database & ORM**: PostgreSQL, Prisma ORM
- **Authentication**: JWT tokens, bcrypt password hashing, protected API routes, demo 1-click login
- **AI Abstraction**: Google Gemini (recipes + vision) behind one client, with a labelled rule-based fallback when no key is set or the model fails.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js v18+
- (Optional) Docker for PostgreSQL (`docker compose up -d`)

### 2. Run locally

```bash
npm run install:all
cp .env.example backend/.env       # then edit it

# Option A: no database, demo data in memory (resets on restart)
#   set DATA_STORE=memory in backend/.env
# Option B: PostgreSQL
#   export POSTGRES_PASSWORD=...; docker compose up -d
#   set DATABASE_URL / DIRECT_URL in backend/.env, then:
npm run db:migrate && npm run seed

npm run dev
npm test                           # backend test suite
```

- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:5000](http://localhost:5000)
- **API Health**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

### 3. Demo account
Click **"Login as Manav (Demo User)"** on the login screen. The demo account (`manav@pantrychef.ai`) is shared by everyone who uses the 1-click login, and `npm run seed` resets its data. Its password is whatever you set in `DEMO_USER_PASSWORD` before seeding; it is never stored in this repo.

---

## 📂 Project Structure

```text
pantrychef-ai/
├── frontend/                     # Next.js 14 Web Application
│   ├── src/
│   │   ├── app/                  # App Router pages (/, /login, /dashboard, /pantry, /cook, /recipes, etc.)
│   │   ├── components/           # UI, Cooking, Nutrition, Recommendation & Video components
│   │   ├── context/              # AuthContext, PantryContext
│   │   ├── lib/                  # Axios API client
│   │   └── types/                # TypeScript definitions
│   ├── tailwind.config.js        # Warm minimalist design tokens
│   └── package.json
│
├── backend/                      # Express.js REST API
│   ├── src/
│   │   ├── ai/                   # AI Service abstraction & Recipe Safety Validator
│   │   ├── controllers/          # Auth, Pantry, Recommendations, Recipes, MealPlan, Grocery, YouTube
│   │   ├── middleware/           # JWT auth & error middleware
│   │   ├── routes/               # Express API route modules
│   │   ├── services/             # 10-Factor Recommendation Engine, Sustainability & YouTube services
│   │   ├── types/                # Shared backend interfaces
│   │   ├── db.ts                 # Prisma PostgreSQL connection
│   │   └── server.ts             # Express server entry point
│   ├── prisma/
│   │   ├── schema.prisma         # PostgreSQL Prisma data models
│   │   └── seed.ts               # Database seed script
│   └── package.json
│
├── docker-compose.yml            # Local PostgreSQL 16
├── .env.example                  # Environment configuration
└── README.md
```

---

## 📡 REST API Documentation

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register new kitchen account |
| `POST` | `/api/auth/login` | JWT Login |
| `POST` | `/api/auth/demo-login` | Instant demo login (Manav) |
| `GET` | `/api/auth/me` | Fetch authenticated user profile |
| `GET` | `/api/pantry` | List pantry items with expiry tracking & summary |
| `POST` | `/api/pantry` | Add ingredient to pantry |
| `PUT` | `/api/pantry/:id` | Update ingredient quantity / expiry date |
| `DELETE` | `/api/pantry/:id` | Remove ingredient from pantry |
| `POST` | `/api/pantry/scan-image` | Multipart `image` → Gemini vision detections (nothing is saved until the client adds items) |
| `POST` | `/api/recommendations` | Run 10-factor explainable recommendation engine |
| `GET` | `/api/recipes/:id` | Get recipe detail with serving scaling & YouTube videos |
| `POST` | `/api/recipes/generate` | AI recipe synthesis with safety validation |
| `GET` | `/api/meal-plan` | Get weekly meal plan schedule |
| `POST` | `/api/meal-plan/generate` | AI 7-day meal plan generator |
| `GET` | `/api/grocery` | Fetch categorized grocery checklist |
| `POST` | `/api/grocery/optimize` | Consolidate and optimize grocery list |
| `GET` | `/api/youtube/search?q=` | Search recipe video tutorials |
| `GET` | `/api/sustainability/metrics` | Retrieve food waste avoided & rescued items count |
