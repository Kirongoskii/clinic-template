# Lavington Dental & Medical — Premium Clinic & Dental Studio Template

Flagship Kenyan private clinic & dental studio website template by **Origin Technologies**.

- Live: https://clinic-template-origin-technologies1.vercel.app · Clinic Desk: https://clinic-template-origin-technologies1.vercel.app/admin
- Stack: Next.js 16, React 19, Tailwind CSS 4, Three.js, Supabase (Postgres), n8n blueprint.

## Features
- Editorial split hero with live "Open Today" indicator and Instant Appointment strip.
- Interactive Three.js 3D Care & Treatment Explorer (porcelain & champagne orbital sculpture) synced with booking.
- Filterable treatment menu with transparent KSh pricing and insurer badges.
- Specialist directory with "Book with Dr. …" triggers.
- KSh Treatment & Insurance Coverage Estimator (Cash / M-Pesa, comprehensive private cover, SHA / SHIF co-pay).
- Online appointment scheduler → `/api/appointments` → Supabase `clinic_appointments` + `clinic_patients`, optional n8n webhook.
- AI Patient Triage & Booking Concierge (header + footer), Gemini when `GEMINI_API_KEY` is set, structured fallback otherwise.
- `/admin` clinic desk: KPIs, status workflow, search/filter, mobile cards, CSV export.

## Environment
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
N8N_CLINIC_WEBHOOK_URL=   # optional
GEMINI_API_KEY=           # optional
```
Schema: `supabase/clinic-schema.sql`. n8n workflow: `n8n/clinic-booking-workflow.json`.
