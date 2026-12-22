-- Lavington Dental & Medical — clinic template schema (meadowlay-farm Supabase project)
create table if not exists public.clinic_appointments (
  id uuid primary key default gen_random_uuid(),
  ref_code text unique not null,
  patient_name text not null,
  phone text not null,
  email text,
  department text not null,
  specialist text,
  appointment_date date not null,
  time_slot text not null,
  insurance_provider text default 'Cash / M-Pesa',
  estimated_ksh integer default 0,
  notes text,
  status text not null default 'Scheduled' check (status in ('Scheduled','Confirmed','Checked In','Completed','Cancelled')),
  created_at timestamptz not null default now()
);
create table if not exists public.clinic_patients (
  id uuid primary key default gen_random_uuid(),
  patient_name text not null,
  phone text not null unique,
  email text,
  insurance_provider text default 'Cash / M-Pesa',
  last_visit date,
  created_at timestamptz not null default now()
);
alter table public.clinic_appointments enable row level security;
alter table public.clinic_patients enable row level security;
-- Demo template policies (same pattern as the restaurant/corporate templates). Tighten before handling real patient data.
create policy clinic_appointments_demo_all on public.clinic_appointments for all to anon, authenticated using (true) with check (true);
create policy clinic_patients_demo_all on public.clinic_patients for all to anon, authenticated using (true) with check (true);
create index if not exists clinic_appointments_date_idx on public.clinic_appointments (appointment_date);
create index if not exists clinic_appointments_status_idx on public.clinic_appointments (status);
create index if not exists clinic_appointments_created_idx on public.clinic_appointments (created_at desc);
create index if not exists clinic_patients_phone_idx on public.clinic_patients (phone);
