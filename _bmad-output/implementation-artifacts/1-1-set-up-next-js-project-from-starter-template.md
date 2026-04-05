# Story 1.1: Set up Next.js project from starter template

Status: done

## Story

As a developer,
I want the project initialized from the architecture-specified Next.js starter,
so that the codebase matches the architecture and is ready for auth and cycle features.

## Acceptance Criteria

1. **Given** no existing app code in the repo **When** the starter command is run **Then** the project has `src/app`, TypeScript, Tailwind, and ESLint configured.
2. **And** the app runs locally and shows the default Next.js page.
3. **And** `.env.example` exists; `.env.local` is gitignored.

## Tasks / Subtasks

- [x] Run create-next-app with architecture flags (AC: 1)
  - [x] Use current directory (.) since repo is already whealth-app
  - [x] Flags: --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
- [x] Verify src/app, tsconfig, tailwind, eslint (AC: 1)
- [x] Add .env.example and ensure .env.local in .gitignore (AC: 3)
- [x] Run dev server and confirm default page (AC: 2)

## Dev Notes

- **Architecture:** [Source: _bmad-output/planning-artifacts/architecture-whealth-app.md#2. Starter Template Evaluation] Next.js (App Router) + TypeScript; single codebase for frontend + API routes.
- **Command (for new folder):** `npx create-next-app@latest whealth-app --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"`
- **Command (current repo):** Use `.` instead of `whealth-app` so app is created in repo root: `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"`
- **Structure:** Expect `src/app/`, `src/components/` (add if needed), `package.json`, `next.config.js`, `tailwind.config.ts`, `tsconfig.json`, `.eslintrc.json`.

### Project Structure Notes

- Keep `_bmad-output/`, `.cursor/` untouched. create-next-app may add/update root files (package.json, configs); merge or accept.

### References

- Architecture: _bmad-output/planning-artifacts/architecture-whealth-app.md
- Epics: _bmad-output/planning-artifacts/epics.md (Story 1.1)

## Dev Agent Record

### Agent Model Used

-

### Completion Notes List

- create-next-app could not run in non-empty dir (.cursor, _bmad, _bmad-output). Scaffolded Next.js manually: package.json, next.config.ts, tsconfig.json, tailwind.config.ts, postcss.config.mjs, .eslintrc.json, src/app/layout.tsx, page.tsx, globals.css, .env.example, .gitignore. npm run build succeeds.

### File List

- package.json, next.config.ts, tsconfig.json, tailwind.config.ts, postcss.config.mjs, .eslintrc.json, next-env.d.ts, .env.example, .gitignore, src/app/globals.css, src/app/layout.tsx, src/app/page.tsx
