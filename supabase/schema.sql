-- CampusOS school management schema for Supabase PostgreSQL.
-- Run this in Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  admission_no text unique not null,
  first_name text not null,
  last_name text not null,
  class_name text not null,
  section text not null,
  date_of_birth date,
  gender text,
  guardian_name text,
  guardian_phone text,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  employee_no text unique not null,
  full_name text not null,
  role text not null,
  department text,
  phone text,
  email text,
  salary numeric(12,2) default 0,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.admissions (
  id uuid primary key default gen_random_uuid(),
  applicant_name text not null,
  class_applied text not null,
  guardian_name text,
  guardian_phone text,
  status text not null default 'new',
  documents_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete cascade,
  attendance_date date not null default current_date,
  class_name text not null,
  section text not null,
  status text not null check (status in ('present', 'absent', 'late', 'leave')),
  marked_by text,
  created_at timestamptz not null default now(),
  unique(student_id, attendance_date)
);

create table if not exists public.fees (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete cascade,
  invoice_no text unique not null,
  fee_type text not null,
  amount numeric(12,2) not null,
  paid_amount numeric(12,2) not null default 0,
  due_date date,
  status text not null default 'due',
  created_at timestamptz not null default now()
);

create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  class_name text not null,
  starts_on date,
  ends_on date,
  status text not null default 'scheduled',
  created_at timestamptz not null default now()
);

create table if not exists public.marks (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid references public.exams(id) on delete cascade,
  student_id uuid references public.students(id) on delete cascade,
  subject text not null,
  marks numeric(6,2) not null,
  grade text,
  created_at timestamptz not null default now(),
  unique(exam_id, student_id, subject)
);

create table if not exists public.transport_routes (
  id uuid primary key default gen_random_uuid(),
  route_name text not null,
  vehicle_no text,
  driver_name text,
  driver_phone text,
  status text not null default 'on_time',
  created_at timestamptz not null default now()
);

create table if not exists public.library_books (
  id uuid primary key default gen_random_uuid(),
  accession_no text unique not null,
  title text not null,
  author text,
  category text,
  status text not null default 'available',
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor text,
  action text not null,
  entity text not null,
  entity_id text,
  created_at timestamptz not null default now()
);

alter table public.students enable row level security;
alter table public.staff enable row level security;
alter table public.admissions enable row level security;
alter table public.attendance enable row level security;
alter table public.fees enable row level security;
alter table public.exams enable row level security;
alter table public.marks enable row level security;
alter table public.transport_routes enable row level security;
alter table public.library_books enable row level security;
alter table public.audit_logs enable row level security;

-- Server-side Next.js API routes use SUPABASE_SERVICE_ROLE_KEY, which bypasses RLS.
-- Keep the service role key only in .env.local on the server.

insert into public.students (admission_no, first_name, last_name, class_name, section, guardian_name, guardian_phone)
values
  ('ADM-1001', 'Aarav', 'Mehta', 'Grade 8', 'A', 'Rohan Mehta', '+91 90000 10001'),
  ('ADM-1002', 'Diya', 'Sharma', 'Grade 4', 'B', 'Anita Sharma', '+91 90000 10002')
on conflict (admission_no) do nothing;

insert into public.admissions (applicant_name, class_applied, guardian_name, guardian_phone, status, documents_verified)
values
  ('Kabir Khan', 'Grade 10', 'Sameer Khan', '+91 90000 10003', 'documents', false),
  ('Ira Singh', 'Grade 2', 'Neha Singh', '+91 90000 10004', 'approved', true);

insert into public.staff (employee_no, full_name, role, department, email, salary)
values
  ('EMP-001', 'Ms. Kavya Rao', 'Teacher', 'Mathematics', 'kavya@campusos.school', 48400),
  ('EMP-002', 'Rahul Verma', 'Administrator', 'Office', 'rahul@campusos.school', 52000)
on conflict (employee_no) do nothing;
