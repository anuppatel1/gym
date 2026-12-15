# Project: IronPulse GymOS (Gym Membership & Renewal Management Platform)

## Overview
- **Goal:** Full-featured, demo-ready Gym Management & Member Portal web application in English, built from requirements specified in voice notes (`1.ogg`, `2.ogg`). Enables gym membership enrollment, full member & plan tracking, automated/custom subscription expiry reminders, member self-service login accounts, and client-customizable membership plans.
- **Status:** Active (Demo Build)

## Tech Stack & Architecture
- **Languages / Frameworks:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Data / Infrastructure:** File-backed JSON persistence (`data/gym-db.json`) with server-side REST API routes (`/api/auth`, `/api/members`, `/api/plans`, `/api/reminders`, `/api/dashboard`) + demo reset capability
- **Key Modules:**
  - `src/lib/db.ts` — Seeded JSON store with members, customizable plans, reminder rules/logs, payments, check-ins
  - `src/lib/auth.ts` — HMAC-signed cookie session helpers for Admin & Member accounts
  - `src/app/page.tsx` — Public gym showcase & plan explorer with quick demo portal links
  - `src/app/login/page.tsx` — Member & Admin sign-in / member registration with 1-click demo personas
  - `src/app/member/page.tsx` — Member Account Portal (active plan details, expiry countdown, renewal alert banner, self-renewal, payment history, check-ins)
  - `src/app/admin/page.tsx` — Admin Command Center (KPIs & member counts, Member Directory with full profile drawer, Renewal Reminder Center, Customizable Plan Builder)

## Engineering Constraints & Standards
- **Build / Test / Lint Commands:** `npm run build`, `npm run lint`, `npm run dev`
- **Architecture Rules / Non-Negotiables:**
  - All UI copy strictly in English.
  - Seed realistic demo data with active, expiring-soon, and expired members so every state is demonstrable out of the box.
  - Plans must be fully editable/addable from the Admin UI to accommodate client-specific plan customization after the demo.
