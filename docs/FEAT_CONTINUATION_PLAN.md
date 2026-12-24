# FEAT Continuation Plan

## Current Scope
- Repository is currently a Vite + React Router 7 app, while docs define a Next.js App Router + Supabase target.
- FEAT-2 (academy programs) is not yet implemented in route or page structure.
- Existing production-like pages currently present: `Home`, `Models`, `ModelDetail`, `About`, `Contact`.

## Current Status by Milestone
- M0
  - [ ] Completed fully
- M1
  - [ ] In progress
- M2-1~M2-3
  - [ ] Pending
  - Note: no Supabase client or DB type files exist yet
- M2-4
  - [ ] Pending
- M3-1
  - [ ] Implemented (Home page exists, but academy-specific content updates still pending)
- M3-2
  - [ ] Implemented (Models list and detail pages present)
- M3-3 (FEAT-2)
  - [ ] Not started
- M3-4
  - [ ] Pending
- M3-5
  - [ ] Pending
- M4 / M5 / M6
  - [ ] Pending

## FEAT-2 Plan (Next Slice)
- Add static query foundation for: `getPrograms`, `getProgramById`, `getInstructors`.
- Add `Programs` and `ProgramDetail` routes and pages under current React Router shell.
- Wire `/programs` and `/programs/:id` into desktop/mobile navigation.
- Keep implementation stack-safe on current repo (Vite + React Router) while documenting migration gap.

## Stack Mismatch Log
- **Documented target:** TRD and tasks describe Next.js 14 App Router.
- **Current stack:** Vite + React Router 7.
- **Decision:** Continue incrementally on current stack and add migration notes to avoid scope drift.

## Immediate Next Actions
1. Implement `/programs` and `/programs/:id` pages + routes.
2. Add local query types and in-memory query helpers to satisfy FEAT-2 contract.
3. Update `Layout` nav links and active states for new routes.
4. Run `npm run build` and type checks before any broader feature expansion.
