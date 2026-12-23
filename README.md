# INNOVATE X – National Innovation Challenge Platform

A full-stack Next.js (App Router) + Supabase platform for **INNOVATE X**, a two-stage national innovation challenge for college students:
- **Stage 1 – Online Competition (2 Months):** Individual registration, team formation, multi-step innovation submission, private PDF/PPT/PPTX deck uploads, structured 100-point evaluation by 20 evaluators, and Top 100 shortlisting.
- **Stage 2 – Offline Grand Finale (Gurugram):** Two-day Innovation Expo, exhibition stalls, jury evaluation, industry networking, cultural program, guest addresses, and ₹1,80,000 prize distribution (₹1,00,000 / ₹50,000 / ₹30,000).

> **Note:** Event dates, venue details, organizer names, and evaluator profiles are configurable via the Admin Dashboard. Sample profiles and demo data are explicitly labeled as illustrative placeholders until confirmed.

---

## Technology Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & UI:** Tailwind CSS v4, Lucide React, Framer Motion
- **Forms & Validation:** React Hook Form, Zod
- **Charts:** Recharts
- **Backend & Storage:** Supabase (PostgreSQL, Authentication, Row Level Security, Private Storage)

---

## Installation Instructions

1. Install **Node.js 20.9+** (tested on Node v24).
2. Navigate to the app directory and install dependencies:
   ```bash
   cd innovate-x
   npm install
   ```
3. Copy `.env.example` to `.env.local` and configure your environment variables (see below).
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

Create `innovate-x/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Server-only secrets (NEVER expose with NEXT_PUBLIC_)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ADMIN_BOOTSTRAP_SECRET=choose-a-strong-one-time-secret
```

If Supabase credentials are omitted, the platform runs in **Demo Preview Mode** with clearly labeled illustrative data in browser state.

---

## Supabase Setup & Database Migrations

1. Create a new project in [Supabase](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and execute the migration files in order:
   - `supabase/migrations/001_initial_schema.sql` — Creates all 18 tables (`profiles`, `platform_settings`, `teams`, `team_members`, `submissions`, `submission_files`, `evaluators`, `evaluator_assignments`, `evaluations`, `shortlists`, `announcements`, `notifications`, `events`, `event_schedules`, `stall_allocations`, `contact_messages`, `certificates`, `admin_activity_logs`), triggers, indexes, Row Level Security (RLS) policies, and the private `submissions` storage bucket.
   - `supabase/migrations/002_seed_defaults.sql` — Seeds configurable `platform_settings`, the default Gurugram event & Day 1/Day 2 schedules, and 20 clearly labeled sample evaluator profiles.
3. In **Authentication → URL Configuration**, add your site URL and redirect URL (`http://localhost:3000/auth/callback`).

---

## Storage Configuration

- `001_initial_schema.sql` creates a **private** bucket named `submissions` (25 MB default limit; PDF, PPT, PPTX, DOC, DOCX, PNG, JPEG, WEBP).
- Files are never exposed via public URLs. Authorized students, assigned evaluators, and admins access files via `/api/submissions/files?fileId=...`, which verifies permissions server-side and issues a 5-minute signed URL.

---

## Initial Admin & Evaluator Account Setup

Public registration (`/register`) always assigns the `student` role (enforced by the PostgreSQL `handle_new_user()` trigger).

To create the **first Admin account** securely:
1. Set `SUPABASE_SERVICE_ROLE_KEY` and `ADMIN_BOOTSTRAP_SECRET` in `.env.local`.
2. Send a one-time `POST` request to `/api/admin/bootstrap`:
   ```json
   {
     "secret": "your-ADMIN_BOOTSTRAP_SECRET",
     "email": "admin@innovatex.example",
     "password": "StrongAdminPassword123!",
     "full_name": "Challenge Administrator"
   }
   ```
   This endpoint refuses to run once an admin account already exists.
3. Once logged in as Admin, provision Evaluator accounts via `/api/admin/evaluators` or the Admin Dashboard.

---

## Deployment

1. Deploy `innovate-x` to Vercel or any Node.js host supporting Next.js 15.
2. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `ADMIN_BOOTSTRAP_SECRET` to your hosting provider's environment settings.
3. Run `npm run build` and `npm run start` for production.

---

## Known Limitations

- **Demo Mode Fallback:** Without `.env.local` Supabase credentials, submissions, team edits, and evaluations operate in browser memory and reset on reload.
- **Email Notifications:** In-app notifications are persisted in PostgreSQL (`notifications` table); transactional email delivery requires connecting an external SMTP/email provider (e.g., Resend) with valid credentials.
- **Sample Content:** Placeholder dates, venue details, and the 20 sample evaluator profiles must be replaced by organizers via the Admin Dashboard before live launch.
