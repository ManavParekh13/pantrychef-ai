# PantryChef AI 🍳

[![CI](https://github.com/ManavParekh13/pantrychef-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/ManavParekh13/pantrychef-ai/actions/workflows/ci.yml)
[![Uptime](https://github.com/ManavParekh13/pantrychef-ai/actions/workflows/uptime.yml/badge.svg)](https://github.com/ManavParekh13/pantrychef-ai/actions/workflows/uptime.yml)

> **Live demo: <https://pantrychef-ai-pink.vercel.app>** (opens straight into a shared demo account) · API health: <https://pantrychef-ai-api.vercel.app/api/health>
> The API runs on Vercel serverless functions, so the first request after a quiet period can take a few seconds (cold start). AI recipe generation and photo scans call Gemini and take about 20–25 seconds.

PantryChef AI turns what is already in your pantry into ranked, explainable recipe suggestions, prioritising ingredients that are about to expire, while respecting diet, allergies, budget, time and skill. Express + TypeScript + PostgreSQL (Prisma) API, Next.js frontend, Google Gemini for recipe generation and pantry photo scanning.

| Dashboard | Pantry | Recipe detail |
|---|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Pantry](docs/screenshots/pantry.png) | ![Recipe detail](docs/screenshots/recipe-detail.png) |

## Architecture

```mermaid
flowchart LR
  U[Browser] --> FE["Next.js 14 frontend<br/>(Vercel)"]
  FE -- "REST + JWT" --> API["Express API<br/>(Vercel serverless function)"]
  API --> ENG["10-factor recommendation engine<br/>(pure TypeScript, unit-tested)"]
  API --> REPO{{"DataRepository"}}
  REPO -- "DATA_STORE=postgres" --> PG[("PostgreSQL<br/>Neon, via Prisma")]
  REPO -- "DATA_STORE=memory<br/>(tests / local demo)" --> MEM[("In-memory store")]
  API -- "recipes (JSON) + photo scan (vision)" --> GEM["Google Gemini API"]
  API -. "on failure / no key" .-> FB["Rule-based fallback<br/>(labelled in UI)"]
  API -. "optional" .-> YT["YouTube Data API<br/>(curated fallback)"]
  GH["GitHub Actions"] -- "CI: build, typecheck,<br/>tests on memory + Postgres" --> API
  GH -- "daily uptime check<br/>(/api/health does 1 DB query)" --> API
```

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
   - Each recommendation lists the concrete reasons behind its score (pantry coverage, expiring items used, time, budget, favourites).
3. **Three-Tier Match & Creative Fallback System**:
   - **High Match (80–100%)**: Ready to cook almost entirely from your pantry.
   - **Partial Match (50–79%)**: Missing 1–2 items with 1-click "Add to Grocery List".
   - **Creative Mode**: on request, Gemini writes a recipe from the pantry items that expire soonest (labelled; a rule-based fallback is used and labelled if Gemini is unavailable).
4. **"Your Kitchen Impact" Sustainability Dashboard**:
   - Estimated money saved (₹), ingredients used, meals cooked and a rough CO₂ figure, computed only from meals you log as cooked.
5. **Interactive Distraction-Free Cooking Mode**:
   - Fullscreen hands-free cooking display with giant high-contrast text, step navigation, and built-in interactive countdown timers with visual alerts.
6. **Smart Ingredient Substitution Matrix**:
   - Replacement suggestions per recipe (e.g. Paneer → Extra Firm Tofu) with a ratio, taste and texture impact, and dietary tags.
7. **Per-Serving Nutrition Analytics**:
   - Visual macro distribution charts (Protein, Carbs, Fat, Fiber, Sugar) with explicit approximate value disclaimers.
8. **YouTube Video Tutorial Integration**:
   - Live YouTube search when `YOUTUBE_API_KEY` is set; otherwise a small curated list.
9. **Pantry Photo Scanner (Gemini vision)**:
   - Upload a fridge or grocery photo; detected ingredients come back with confidence scores and you confirm which to add.
10. **Weekly Meal Planner & Grocery Optimizer**:
    - A 7-day plan that rotates through your recipes (rule-based, not model-generated), missing ingredients sent to the grocery list in one click, and duplicate grocery items merged.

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
| AI recipe generation | ✅ real (with key) | Google Gemini (`gemini-3.5-flash`, falling back to `gemini-3.5-flash-lite` when overloaded), 20 s timeout per model, JSON output validated with zod and by the allergen/diet safety checker. On any failure it falls back to a rule-based template, and the UI labels that recipe **"Fallback: rule-based"** |
| Pantry image scan | ✅ real (with key) | Photo (JPEG/PNG/WebP, ≤ 4 MB, type checked from file bytes) goes to Gemini vision; detected items come back with a confidence score and the user ticks which ones to add. Without a key the endpoint returns 503: it never invents results |
| YouTube tutorials | 🟡 partial | Live search with `YOUTUBE_API_KEY`; otherwise a curated fallback list |
| Production hardening | ✅ real | `/api/health` + `/health` do a DB round trip (503 if down); CORS allows only `FRONTEND_URL`; `JWT_SECRET` is required in production; no auth-bypass header; per-IP rate limits on auth, scan and generation |
| Deployment | ✅ live | Frontend and API on Vercel, Postgres on Neon (see [DEPLOYMENT.md](DEPLOYMENT.md)). Smoke-tested live: sign-up, pantry, recommendations, Gemini recipe, photo scan. Daily uptime check until 2027-01-09 |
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
│   │   ├── ai/                   # Gemini client, recipe + vision services, zod schemas, safety validator, rule-based fallback
│   │   ├── controllers/          # Auth, Pantry, Recommendations, Recipes, MealPlan, Grocery, YouTube
│   │   ├── middleware/           # JWT auth
│   │   ├── repositories/         # DataRepository: Prisma (Postgres) and in-memory implementations, seed data
│   │   ├── routes/               # Express API route modules
│   │   ├── services/             # 10-Factor Recommendation Engine, Sustainability & YouTube services
│   │   ├── types/                # Shared backend interfaces
│   │   ├── config.ts             # Env-driven config (JWT secret, CORS origins, version)
│   │   ├── app.ts                # Express app (health, CORS, rate limits, routes)
│   │   └── server.ts             # Local server entry point
│   ├── api/index.js              # Vercel serverless entry (wraps dist/app.js)
│   ├── prisma/
│   │   ├── schema.prisma         # PostgreSQL data model
│   │   ├── migrations/           # SQL migrations (prisma migrate deploy)
│   │   └── seed.ts               # Recipe catalogue + demo account reset
│   ├── tests/                    # node:test + supertest suites
│   └── vercel.json
│
├── docker-compose.yml            # Local PostgreSQL 16
├── .env.example                  # Environment configuration (placeholders only)
├── DEPLOYMENT.md                 # Neon + Vercel click-by-click steps
├── .github/workflows/            # ci.yml (build + tests), uptime.yml (daily live check)
└── README.md
```

---

## 📡 REST API Documentation

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register new kitchen account |
| `POST` | `/api/auth/login` | JWT Login |
| `GET` | `/api/health` (also `/health`) | `{ status, db, version, store, ai }`, 503 when the database is down |
| `POST` | `/api/auth/demo-login` | 1-click login to the shared demo account (`ENABLE_DEMO_LOGIN`) |
| `GET` | `/api/auth/me` | Fetch authenticated user profile |
| `GET` | `/api/pantry` | List pantry items with expiry tracking & summary |
| `POST` | `/api/pantry` | Add ingredient to pantry |
| `PUT` | `/api/pantry/:id` | Update ingredient quantity / expiry date |
| `DELETE` | `/api/pantry/:id` | Remove ingredient from pantry |
| `POST` | `/api/pantry/scan-image` | Multipart `image` → Gemini vision detections (nothing is saved until the client adds items) |
| `POST` | `/api/recommendations` | Ranked recommendations; `{ "forceCreativeAI": true }` also generates one Gemini recipe |
| `GET` | `/api/recipes/:id` | Get recipe detail with serving scaling & YouTube videos |
| `POST` | `/api/recipes/generate` | Gemini recipe with schema + safety validation; response says `source: ai` or `fallback` |
| `GET` | `/api/meal-plan` | Get weekly meal plan schedule |
| `POST` | `/api/meal-plan/generate` | 7-day plan rotating through your recipes |
| `GET` | `/api/grocery` | Fetch categorized grocery checklist |
| `POST` | `/api/grocery/optimize` | Consolidate and optimize grocery list |
| `GET` | `/api/youtube/search?q=` | Search recipe video tutorials |
| `GET` | `/api/sustainability/metrics` | Retrieve food waste avoided & rescued items count |
