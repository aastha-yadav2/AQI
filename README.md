# BreatheWise — *Breathe smarter. Live better.*

BreatheWise is an AI-powered environmental life adaptation platform that transforms live air quality, weather, and personal household context into practical daily decisions.

## Core Architecture

- **Frontend (`client/`)**: React, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide React, React Router.
- **Backend (`server/`)**: Node.js, Express, TypeScript, Zod validation, Helmet, CORS, rate limiting.
- **AI & Safety Layer**: Deterministic safety rules + optional Google Gemini (`@google/genai`) structured JSON personalization on the backend only (API key is never exposed to the frontend).
- **Environmental Data**: Live Open-Meteo Air Quality, Weather, and Geocoding APIs, plus a clearly labeled **Demo Mode** (`DEMO ENVIRONMENT — simulated environmental data`) for reliable hackathon evaluation.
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
