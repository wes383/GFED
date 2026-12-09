# GFED

GFED is a film data and ratings index. It combines TMDB film metadata, platform ratings aggregated by MDBList, curated film lists and award records, then derives a 0–100 GFED score. The site is bilingual — English by default, with Chinese available from the header — and requires no account.

## Stack

- Next.js 16 (App Router), React 19 and TypeScript
- Tailwind CSS 4 and shadcn/ui

## Getting started

Requires Node.js >= 20.9.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example` and fill in:
   - `TMDB_ACCESS_TOKEN` or `TMDB_API_KEY`
   - `AWARDS_API_KEY` — key for the privately operated GFED awards API
   - `MDBLIST_API_KEY`
   - `NEXT_PUBLIC_SITE_URL` — public origin, e.g. `https://example.com`
   - `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` — enable per-IP rate limiting and the MDBList cache/budget

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).
