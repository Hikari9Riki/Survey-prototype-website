-- ============================================================================
-- RoadSense V2 — Recommended Centralized PostgreSQL / Supabase Schema
-- Run inside Supabase SQL Editor once centralized persistence is approved.
-- ============================================================================

create table if not exists public.roadsense_v2_assessments (
  id uuid primary key default gen_random_uuid(),
  submission_id text not null unique,
  submission_token text unique,
  submitted_at timestamptz not null default now(),

  -- Section A: Employee Details (stored as TEXT to preserve leading zeros)
  full_name text not null,
  employee_id text not null,
  department text not null,
  department_label text,
  shift text not null check (shift in ('A', 'B', 'N')),
  phone_number text not null,

  -- Versioning
  questionnaire_version text not null,
  scoring_version text not null,

  -- Section B & Scoring Results
  answers jsonb not null,
  scores jsonb not null,
  profile_codes jsonb not null,
  profile_code_counts jsonb not null,
  total_score integer not null check (total_score >= 0 and total_score <= 150),
  max_score integer not null default 150,
  raw_percentage numeric(6,3) not null,
  percentage numeric(5,1) not null,
  classification jsonb not null,
  intervention text not null,
  trigger_analysis jsonb not null,

  created_at timestamptz not null default now()
);

-- Indexes for Admin Dashboard filtering and reporting
create index if not exists idx_rs2_submitted_at on public.roadsense_v2_assessments (submitted_at desc);
create index if not exists idx_rs2_department on public.roadsense_v2_assessments (department);
create index if not exists idx_rs2_shift on public.roadsense_v2_assessments (shift);
create index if not exists idx_rs2_employee_id on public.roadsense_v2_assessments (employee_id);

-- Security: Enable Row Level Security and block all direct anon access.
-- All reads/writes go through Netlify Functions using SUPABASE_SERVICE_ROLE_KEY.
alter table public.roadsense_v2_assessments enable row level security;
