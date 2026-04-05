-- Story 2.1: Store cycle parameters per user (Clerk user id).
-- Run in Supabase SQL Editor or via Supabase CLI.

create table if not exists public.user_cycle_settings (
  user_id text primary key,
  last_period_start date not null,
  cycle_length integer not null check (cycle_length >= 21 and cycle_length <= 45),
  luteal_length integer check (luteal_length is null or (luteal_length >= 10 and luteal_length <= 18)),
  updated_at timestamptz not null default now()
);

comment on table public.user_cycle_settings is 'Minimal cycle sync fields per user; no phase or action logic on server.';
