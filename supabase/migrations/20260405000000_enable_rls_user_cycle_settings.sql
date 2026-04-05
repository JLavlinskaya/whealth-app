-- Enable Row-Level Security on user_cycle_settings.
--
-- All application DB access uses the service role key (server-side API routes only),
-- which bypasses RLS. Direct client access via the anon/authenticated key is
-- intentionally blocked — no permissive policies are needed or added.

alter table public.user_cycle_settings enable row level security;
