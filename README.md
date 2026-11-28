# BreatheWise — *Breathe smarter. Live better.*

BreatheWise is an AI-powered environmental life adaptation platform that transforms live air quality, weather, and personal household context into practical daily decisions.

> **Don't just check the air. Adapt to it.**

## Live Deployment

| Service | URL |
|---|---|
| **Backend API** | https://aqi-1pax.onrender.com |
| **API Health** | https://aqi-1pax.onrender.com/api/health |

## Core Architecture

- **Frontend (`client/`)**: React, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide React, React Router.
- **Backend (`server/`)**: Node.js, Express, TypeScript, Zod validation, Helmet, CORS, rate limiting.
- **AI & Safety Layer**: Deterministic safety rules + optional Google Gemini (`@google/genai`) structured JSON personalization on the backend only (API key is never exposed to the frontend).
- **Environmental Data**: Live Open-Meteo Air Quality, Weather, and Geocoding APIs, plus a clearly labeled **Demo Mode** for reliable hackathon evaluation.
- **Database**: Supabase PostgreSQL schema (`supabase/schema.sql`) with Row-Level Security, plus automatic local JSON persistence (`server/data/store.json`) when Supabase env vars are not set.

## Quick Start

1. Copy `.env.example` to `.env` (optional: add `GEMINI_API_KEY` and Supabase credentials; the app runs cleanly out-of-the-box without them using deterministic rules + live Open-Meteo APIs + local persistence).
2. Install dependencies:
   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```
3. Run development servers (Frontend `:5173` + Backend `:3001`):
   ```bash
   npm run dev
   ```
4. Build & typecheck:
   ```bash
   npm run typecheck
   npm run build
   ```

## Testing

The backend has a full automated test suite (102 tests) using Vitest + Supertest.

```bash
# Run all backend tests
npm --prefix server run test

# Run with coverage
npm --prefix server run test:coverage

# Run live API verification against deployed backend
node tests/integration/live-api-verify.mjs
```

**Test coverage:** 13 test files covering all API endpoints, input validation, Zod schema enforcement, CORS, rate limiting, and security edge cases.

See [`docs/FINAL_QA_REPORT.md`](docs/FINAL_QA_REPORT.md) for the complete QA, security audit, and release readiness report.

## API Reference

All endpoints are under `/api/`. The backend is deployed at `https://aqi-1pax.onrender.com`.

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Service health check |
| GET | `/api/environment` | Live AQI + weather for a location |
| GET | `/api/weather` | Weather-only subset |
| GET | `/api/locations/search?q=` | Geocoding / location search |
| POST | `/api/daily-plan` | AI-personalized daily action plan |
| POST | `/api/what-if` | Activity risk evaluator |
| POST | `/api/indoor-recommendations` | Indoor air quality recommendations |
| POST | `/api/ai-chat` | Conversational AI assistant |
| GET/PUT | `/api/profile` | User profile read/write |
| GET | `/api/profiles/presets` | Preset lifestyle profiles |
| GET | `/api/habits` | Habit tracking summary |
| POST | `/api/habits/toggle` | Toggle habit completion |
| GET | `/api/weekly-insights` | Weekly adaptation insights |
| GET | `/api/community-challenges` | Community challenges + leaderboard |
| POST | `/api/community-challenges/action` | Log a challenge action |

### Demo Mode

Append `?demo=true&scenario=<id>` to any environment/plan endpoint for reproducible hackathon demos without external API dependency. Available scenarios: `high_pollution`, `moderate_pollution`, `improved_air`.

## Security

- Helmet security headers on all responses
- CORS restricted to explicit allowlist + `*.vercel.app`
- Rate limiting: 90 requests/minute per IP
- All inputs validated with Zod schemas
- Request body size limit: 1 MB
- Gemini API key is **never** in frontend code
- `.env` file is git-ignored and was never committed
