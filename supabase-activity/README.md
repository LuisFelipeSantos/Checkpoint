# Supabase activity check

This independent Cloudflare Worker calls `public.activity_ping()` in the CenaPlanner and TaskGamer Supabase projects at 11:00, 17:00, and 23:00 UTC each day (08:00, 14:00, and 20:00 in Fortaleza). It logs each outcome and fails the Cron invocation if a project does not respond.

The function was installed in both projects with:

```sql
create or replace function public.activity_ping()
returns boolean
language sql
stable
security invoker
set search_path = pg_catalog
as $$
  select exists (select 1 from pg_catalog.pg_class limit 1);
$$;
revoke all on function public.activity_ping() from public;
grant execute on function public.activity_ping() to anon;
```

The keys in `src/index.js` are Supabase publishable keys, which are intended for public clients. The RPC exposes no application data. Do not add service role keys or database passwords.

Deploy from this directory with `npx wrangler deploy`, or connect this directory to Cloudflare Workers Builds. Check the Cron Trigger and logs after publication. Scheduled activity may reduce Supabase Free project pausing, but only a paid Supabase plan prevents pausing by policy.
