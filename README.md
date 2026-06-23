# DSA Mentor

An AI coach for data-structures-and-algorithms practice. You log the problems you
solve; the app scores your **mastery** per topic, surfaces your **weak areas** with
a "weakness score" (think credit-score-for-your-DSA-gaps), and — when a Gemini key
is configured — generates a **personalized study plan**, **reviews your approach**
to a problem, **invents fresh practice problems**, and runs a **streaming AI tutor**
grounded in your own stats.

Built end-to-end with Next.js (App Router) + TypeScript, MongoDB/Mongoose, JWT auth,
and the Google Gen AI SDK. Dark-first UI with an electric-lime accent, Recharts
radar, Framer Motion throughout.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 14 (App Router, Server + Client Components) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS + custom design tokens, Framer Motion |
| Charts | Recharts |
| Icons | lucide-react |
| Database | MongoDB + Mongoose |
| Auth | JWT (`jose`, HS256) in an HttpOnly cookie + `bcryptjs` |
| AI | Google Gen AI SDK (`@google/genai`), model `gemini-2.5-flash` by default |
| Theming | `next-themes` (dark default) |


---

## Quick start

### 1. Prerequisites
- Node.js 18.17+ (Next 14 requirement)
- A free **MongoDB Atlas** cluster — https://www.mongodb.com/atlas
- *(Optional, for AI features)* a free **Google AI Studio** API key —
  https://aistudio.google.com/app/apikey

The app runs fully without an AI key: all the analytics, charts, scoring, and the
problem tracker work offline-of-AI. The AI sections simply show a "connect a key"
state until `GEMINI_API_KEY` is present.

### 2. Install
```bash
npm install
```

### 3. Configure environment
```bash
cp .env.example .env.local
```

### 4. Seed demo data (recommended)
```bash
npm run seed
```
Demo credentials created by the seeder:
```
email:    demo@dsamentor.dev
password: demo12345
```
(You can also register your own account from the UI — the seed is just for a fast
first look.)

### 5. Run
```bash
npm run dev
```
Open http://localhost:3000, sign in with the demo account (or register), and you'll
land on the dashboard.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run seed` | Seed the demo user + sample problems |

---

## Project structure

```
src/
  app/
    api/                # Route handlers (auth, problems, ai/*)
    dashboard/          # Protected dashboard page (server component)
    login/ register/    # Auth pages
    layout.tsx          # Root layout, fonts, theme provider, metadata
    page.tsx            # Marketing landing
  components/
    dashboard/          # Dashboard + its widgets (table, radar, tutor, actions)
    marketing/          # Landing page
    auth/               # Login/register form
    ui/                 # Reusable primitives (button, card, dialog, score ring…)
  lib/
    db.ts               # Cached Mongoose connection (serverless-safe)
    auth.ts             # Password hashing + JWT sign/verify (server-only)
    auth-edge.ts        # Edge-safe cookie constant for middleware
    gemini.ts           # Gen AI SDK wrapper (text / structured / streaming)
    ai-prompts.ts       # System prompts + JSON schemas for AI features
    ai-context.ts       # Builds a grounded "learner profile" from the user's data
    analytics.ts        # Pure mastery/weakness scoring engine
    types.ts            # Shared domain types + constants
  models/               # Mongoose schemas (User, Problem)
  middleware.ts         # Edge route guard for /dashboard
scripts/
  seed.ts               # Standalone demo seeder
```
