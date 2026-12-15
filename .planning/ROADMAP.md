# Roadmap

## Current Milestone: Client Demo MVP (v1.0)

### Phase 1: Foundation & Data Layer
- [x] Initialize `.planning/` project docs
- [x] Scaffold Next.js + TypeScript + Tailwind CSS project
- [x] Implement persistent JSON database with realistic gym seed data
- [x] Implement session authentication for Member and Admin roles

### Phase 2: Backend APIs
- [x] Auth endpoints (`login`, `register`, `logout`, `me`)
- [x] Members endpoints (list, create, update, renew, detail view, check-in)
- [x] Plans endpoints (list, create, update, toggle active)
- [x] Reminders endpoints (rules, queue of expiring/expired members, create custom reminder, send/log reminder)

### Phase 3: Frontend Experience
- [x] Public Gym Landing & Plan Explorer (`/`)
- [x] Unified Login & Member Sign-Up with Demo Persona Switcher (`/login`)
- [x] Member Self-Service Portal (`/member`)
- [x] Admin Dashboard: Overview, Members & Full Profile Drawer, Reminders Center, Plan Builder (`/admin`)

### Phase 4: Verification
- [x] Run TypeScript check, ESLint, and production `next build`
- [x] Start server and verify key API and page routes via HTTP probes

## Completed Milestones
- **v1.0 Client Demo MVP** — Built and verified (`eslint`, `tsc --noEmit`, `next build`, and live HTTP probes).
