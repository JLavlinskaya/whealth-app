# whealth-app

Cycle-aware diet and exercise guidance — one action per week based on your menstrual cycle phase.

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env.local` and add your [Clerk](https://dashboard.clerk.com) keys:

   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`

   Get them from [Clerk Dashboard → API Keys](https://dashboard.clerk.com/last-active?path=api-keys).

3. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). Sign up and sign in at `/sign-in` and `/sign-up`.

## Scripts

- `npm run dev` — Start dev server (Turbopack)
- `npm run build` — Production build (requires Clerk env vars)
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run test` — Run tests in watch mode (Vitest)
- `npm run test:run` — Run tests once
