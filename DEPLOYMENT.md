# Deploying PantryChef AI (free tier)

Everything here is free: **Neon Free** (Postgres), **Vercel Hobby** (API as serverless functions + Next.js frontend), **Google AI Studio** free tier (Gemini). No card needed. You type every secret into a dashboard yourself; none of them go into this repo.

Total time: about 20 minutes.

## Why the API runs on Vercel, not Render

| | Vercel serverless functions | Render Free web service |
|---|---|---|
| Idle behaviour | Cold start of a few seconds | Sleeps after 15 min idle, ~1 minute to wake |
| Free quota | Function invocations / GB-hours, not shared with an hour pool | 750 instance-hours per month **shared across all your free Render services** |
| Request body limit | 4.5 MB (the scan endpoint caps images at 4 MB) | none in practice |
| Long requests | `maxDuration` 60 s (set in `backend/vercel.json`) | no limit |
| Fit for Express | Works via `backend/api/index.js` wrapping the compiled app | Native |

Recommendation: **Vercel**. Your other projects already draw on Render's shared 750 hours, and a minute-long wake-up on the first request is a poor first impression for a portfolio visitor. Render stays a valid fallback: build `npm ci && npx prisma generate && npm run build`, start `npm start`, same environment variables.

---

## 1. Database: Neon

1. Go to <https://console.neon.tech> and sign in with GitHub.
2. **Create project** → name `pantrychef`, Postgres 16, region close to Vercel's default (`AWS US East (N. Virginia)`).
3. On the project dashboard click **Connect**.
   - Turn **Connection pooling ON** and copy that string: this is your **`DATABASE_URL`**.
   - Turn **Connection pooling OFF** and copy that string: this is your **`DIRECT_URL`** (migrations need a direct connection).
   Keep both in a password manager; do not paste them into chat or commit them.

## 2. Gemini API key

1. Go to <https://aistudio.google.com/apikey> → **Create API key** (free tier).
2. Keep it for step 3 (`GEMINI_API_KEY`).

## 3. API on Vercel

1. <https://vercel.com/new> → **Import** the GitHub repo `pantrychef-ai`.
2. **Project name**: `pantrychef-ai-api`. **Root Directory**: `backend`. Framework preset: **Other**. Leave build settings as they are (`backend/vercel.json` sets the build command to `npm run vercel-build`, which runs `prisma generate`, `prisma migrate deploy` and `tsc`).
3. **Environment Variables** (Production). Shortcut: `backend/.env` on your machine already holds all of these; use **Import .env** in this screen, then fix `FRONTEND_URL` in step 5.

   | Name | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `DATA_STORE` | `postgres` |
   | `DATABASE_URL` | Neon pooled string (step 1) |
   | `DIRECT_URL` | Neon direct string (step 1) |
   | `JWT_SECRET` | 48+ random characters. Generate locally: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
   | `FRONTEND_URL` | leave as `https://example.invalid` for now; you set it in step 5 |
   | `GEMINI_API_KEY` | key from step 2 |
   | `YOUTUBE_API_KEY` | optional |
   | `ENABLE_DEMO_LOGIN` | `true` (set `false` to turn off the 1-click demo) |
   | `GEMINI_MODEL` | optional; default `gemini-3.5-flash,gemini-3.5-flash-lite` (tried in order when a model is overloaded) |

4. **Deploy**. When it finishes, open `https://<your-api>.vercel.app/api/health`. Expect
   `{"status":"ok","db":"ok","version":"1.0.0+<sha>","store":"postgres","ai":{"configured":true,...}}`.
   The tables exist now (the build ran the migrations) but are empty.

## 4. Seed the catalogue and the demo account (once, from your machine)

The seed upserts the recipe catalogue and resets the shared demo account. Run it from your own terminal so the database URL and demo password stay on your machine:

```bash
cd backend
npm ci
# bash / Git Bash:
DATABASE_URL='<Neon DIRECT string>' DEMO_USER_PASSWORD='<choose one>' npm run seed
# PowerShell:
#   $env:DATABASE_URL='<Neon DIRECT string>'; $env:DEMO_USER_PASSWORD='<choose one>'; npm run seed
```

Expected output: `Recipes: 6 upserted`, `Demo user: manav@pantrychef.ai (password set from DEMO_USER_PASSWORD)`.
Re-run it any time to reset the demo account (its pantry dates are re-based on "now", so items are "expiring soon" again).

## 5. Frontend on Vercel

1. <https://vercel.com/new> → import the same repo again.
2. **Project name**: `pantrychef-ai`. **Root Directory**: `frontend`. Framework: **Next.js** (auto-detected).
3. Environment variable: `NEXT_PUBLIC_API_URL` = `https://<your-api>.vercel.app/api`
4. **Deploy**. Note the URL, e.g. `https://pantrychef-ai.vercel.app`.
5. Back in the **API** project → Settings → Environment Variables → set `FRONTEND_URL` to that exact frontend URL (no trailing slash; comma-separate several if you add a custom domain) → **Deployments → Redeploy**. Until you do this, the browser's CORS check blocks the frontend.

## 6. Smoke test the live site

1. Open the frontend URL. It logs you into the demo account automatically; the dashboard shows the seeded pantry.
2. **Sign up**: log out → Register with a new email → you land on the dashboard with an empty pantry.
3. **Add a pantry item**: Pantry → Add → e.g. `Paneer, 200 g, expires in 2 days` → it appears with "Expiring Soon".
4. **Recommendations**: Recipes → the list is ranked; **Generate AI Recipe** should show "New recipe generated by Gemini…" and a purple **AI generated (Gemini)** badge. An amber **Fallback: rule-based** badge means Gemini failed: check the API project's logs for `[ai] using rule-based fallback: …`.
5. **Scan**: Pantry → Scan → upload a photo of a few vegetables (JPEG/PNG/WebP ≤ 4 MB) → review the detected list → add the ticked items.

From a terminal:

```bash
curl -fsS https://<your-api>.vercel.app/api/health
```

## 7. Repo homepage, uptime check

```bash
gh repo edit ManavParekh13/pantrychef-ai --homepage https://<your-frontend>.vercel.app
gh variable set FRONTEND_URL --repo ManavParekh13/pantrychef-ai --body https://<your-frontend>.vercel.app
gh variable set API_URL --repo ManavParekh13/pantrychef-ai --body https://<your-api>.vercel.app
```

The two variables feed `.github/workflows/uptime.yml`, which checks both URLs once a day until its `CHECK_UNTIL` date (deploy date + 35 days; edit that line if you deploy later than planned). A failed check fails the workflow, and GitHub emails you.

## Notes and limits

- **Preview deployments** of the API project run `prisma migrate deploy` against the production database too. Either disable preview deployments for the API project or give the Preview environment its own Neon branch URLs.
- **Rate limits** (auth 50/15 min, scan 20/h, generate 30/h per IP) are kept per function instance, so they are a speed bump, not a hard quota.
- **Gemini free tier** has per-minute and per-day request caps. When they are hit, recipes fall back (labelled) and scans return "could not be analysed right now".
- The demo account is shared by every visitor who uses the 1-click login.
