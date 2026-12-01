# CLAUDE.md — pantrychef-ai

You are helping Manav Parekh finish this repo so it is **tested, working, complete, deployed and live**. It's a portfolio project for backend / full-stack / AI-ML roles.

**What this is:** `backend/` is an Express + TypeScript API with a recommendation engine and a Prisma schema (Postgres); `docker-compose.yml` runs Postgres and Redis. `frontend/` is a Next.js app (pantry, recipes, cooking mode, meal planner, grocery, favorites, auth pages). CI currently builds backend and frontend only.

**Honest current state (from the README):** data lives in an **in-memory `LocalDataStore`** (Prisma is not wired), **scan-image is simulated**, and the AI uses a **mock fallback**. There are **no tests**. Not deployed. All of that must change, or stay clearly labelled.

## Sprints

**Sprint 0 — Baseline (no code changes).** `npm ci` + `npx prisma generate` + `npm run build` in `backend/`; `npm ci` + `npm run build` in `frontend/`; check the latest CI run. Map every API route and say which store or mocks it uses. Report the table and the Sprint 1 plan.

**Sprint 1 — Tests first.** Add a test runner to the backend (Vitest or `node:test` + `tsx`; pick one and justify it) and `supertest`. Write unit tests for the recommendation engine (pantry match scoring, dietary filters, missing-ingredient lists, edge cases such as an empty pantry or unknown units) and API tests for the main routes against the current store. Add a `test` job to CI. These tests become the safety net for Sprint 2.

**Sprint 2 — Real database.** Replace `LocalDataStore` with a Prisma-backed repository behind the same interface, so the routes don't change. Migrations, a seed script, and Postgres in CI via a service container. Ask me whether to keep `LocalDataStore` as an explicit `DATA_STORE=memory` demo mode; if kept, the README must say which mode the live site uses. Redis: say whether anything actually needs it; if not, propose dropping it, or making it optional with Upstash free.

**Sprint 3 — Real AI and real scan.** Propose a provider and wait for approval; default is the **Gemini API free tier** (I set `GEMINI_API_KEY` myself). (a) Recipe/AI suggestions call the real model with a timeout, structured JSON output and validation; on failure, fall back to the rule-based engine, labelled as a fallback in the UI. (b) Scan-image: send the photo to a vision model and return detected ingredients with confidence; the user confirms before anything is added to the pantry. Limit image size and type. Tests mock the provider at its boundary. README status updated: what is real now and what still falls back.

**Sprint 4 — Deploy and make it live.** Database on **Neon free**. API on **Render Free** or as **Vercel serverless functions**; compare the two (cold starts, Render's 750 free hours shared with my other projects) and recommend one. Frontend on **Vercel**. Add `/api/health`, CORS locked to the frontend origin, auth secrets from env, and a seeded demo account documented in the README (I choose its password; never write it in the repo). `DEPLOYMENT.md` with the click-by-click steps I do. Smoke test the live site: sign up, add a pantry item, get recommendations, scan a sample image.

**Sprint 5 — Uptime and polish.** `uptime.yml`; README with live link, screenshots, architecture (Mermaid), status table, CI badge.

---

## Working rules (apply to every sprint)

1. **Sprints.** Work one sprint at a time. For each sprint: write a short plan (goal, files you'll touch, tests you'll add, commands you'll run) → **stop and wait for my approval** → implement → run tests → update the README status table → report → stop. Do not start the next sprint until I say so.
2. **Verify for real.** Run the actual install, build, lint and tests and paste the real output (trim long logs to the relevant part). Never say "should work". If something is blocked (network, credentials, permissions, a tool not installed), say so plainly and tell me what I need to do.
3. **Tests.** Never weaken, skip or delete a test assertion to make CI green. Find the root cause and explain it. New features get tests in the same sprint.
4. **Honesty in README.** The README must say clearly what is real and what is simulated, mocked, in-memory or limited. Never claim features that don't exist. Keep a "Status" table (Feature | Status: ✅ real / 🟡 partial / 🧪 simulated / ❌ not built | Notes).
5. **Secrets.** Never ask me for, print, or write passwords, tokens, API keys or connection strings into any file or command output. I enter credentials myself in dashboards (Atlas, Supabase, Neon, Vercel, Render, Google AI Studio) and in my local `.env`. Only commit `.env.example` with placeholders. Make sure `.env*` (except `.env.example`) is in `.gitignore`. If you find a secret in the code or git history, stop and tell me.
6. **Git.** Small commits with clear conventional messages (`feat:`, `fix:`, `test:`, `docs:`, `ci:`, `chore:`). Show me the diff summary and proposed message; commit when I say "commit". Push to `main` only after tests pass locally and I say "push". Don't rewrite public history unless a secret requires it, and ask me first.
7. **Free tier only.** Use free plans (Vercel Hobby, Render Free, MongoDB Atlas M0, Neon Free, Supabase Free, Hugging Face Spaces, Google AI Studio free tier). Ask before anything that needs a card or costs money.
8. **CI.** After each push, check the GitHub Actions run with `gh run list` / `gh run view --log-failed` and fix it at the root cause until it's green.

## Staying live for 35 days without me (scheduled health check)

Add **one** workflow per repo (not per file): `.github/workflows/uptime.yml`.
- Triggers: `schedule` once a day at an off-peak minute (e.g. `cron: '23 2 * * *'`) plus `workflow_dispatch`.
- `env: CHECK_UNTIL: 'YYYY-MM-DD'` set to **the deploy date + 35 days**. First step: if today is after `CHECK_UNTIL`, print "uptime window ended" and exit 0. That way it stops by itself.
- Then `curl -fsS --retry 3 --retry-delay 30 --max-time 120` each live URL: the frontend, and the backend `/health` (or `/api/health`) endpoint. If any check fails, the job fails and GitHub emails me.
- Every deployed backend gets a `/health` endpoint that returns `{ status: "ok", db: "ok" | "down", version }` and does one cheap DB query, so the daily check also counts as real database activity.
- **Do not** build a keep-awake pinger that hits a free Render service every few minutes. Render treats that as abusing the free tier, and running several free services 24/7 would use up the 750 free hours a month and get them all suspended. Free Render services sleep after 15 minutes idle and take about a minute to wake. Say that in the README ("first request may take ~1 minute") instead.
- Add the live URL to the README top and give me the exact `gh repo edit --homepage <url>` command to run.

## How to report after each sprint

Keep it short:
- **Changed:** files and what changed
- **Tests/CI:** real command output (pass/fail counts) and the CI run link/status
- **Live:** URLs and whether the smoke test passed
- **Needs Manav:** dashboard steps, credentials to enter, decisions to make
- **Next sprint plan** (waiting for approval)
