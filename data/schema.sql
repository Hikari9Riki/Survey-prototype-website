-- ============================================================================
-- RoadSense V4 — Centralized PostgreSQL / Supabase Schema
-- Driver Behaviour & Risk Profiling (Road Safety Program)
-- ============================================================================

create table if not exists public.roadsense_v4_assessments (
  id uuid primary key default gen_random_uuid(),
  submission_id text not null unique,
  submission_token text unique,
  submitted_at timestamptz not null default now(),

  -- Bahagian A: Maklumat Pekerja (stored as TEXT to preserve leading zeros)
  full_name text not null,
  employee_id text not null,
  position text not null,
  position_other text,
  position_label text,
  department text not null,
  department_other text,
  department_label text,
  shift text not null,
  shift_other text,
  shift_label text,

  -- Versioning
  questionnaire_version text not null,
  scoring_version text not null,

  -- Bahagian B & C Scoring Results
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

create index if not exists idx_rs4_submitted_at on public.roadsense_v4_assessments (submitted_at desc);
create index if not exists idx_rs4_department on public.roadsense_v4_assessments (department);
create index if not exists idx_rs4_position on public.roadsense_v4_assessments (position);
create index if not exists idx_rs4_shift on public.roadsense_v4_assessments (shift);
create index if not exists idx_rs4_employee_id on public.roadsense_v4_assessments (employee_id);

alter table public.roadsense_v4_assessments enable row level security;
