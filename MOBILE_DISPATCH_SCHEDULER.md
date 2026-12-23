# Mobile push dispatcher scheduler

`GET /api/notifications/mobile-dispatch` drains `mobile_push_outbox` (sends, Expo
receipts, retries). It must be called **every minute** with:

```
Authorization: Bearer <CRON_SECRET>
```

Without a valid `CRON_SECRET` the route returns 401. If `CRON_SECRET` is not set
on the server, every call is rejected.

Vercel Hobby only allows daily cron jobs, so **do not** add a per-minute entry
to `vercel.json`. The existing daily `/api/notifications/schedule` cron stays
as it is.

> **Enable exactly ONE scheduler.** Running both is harmless for correctness
> (jobs are leased in the database), but it doubles invocations and cost.

## Option A (recommended): Supabase Cron, `scripts/mobile_dispatch_cron.sql`

Runs in Supabase project `fpxbparpbhwfomvfubmx` using `pg_cron` + `pg_net`. It's
free and accurate to the minute. The secret lives in Supabase Vault and is
never stored in git or in the job definition.

1. Set `CRON_SECRET` (a long random value, e.g. `openssl rand -hex 32`) in the
   Vercel project's environment variables (server-side only, never
   `NEXT_PUBLIC_` or `EXPO_PUBLIC_`) and redeploy.
2. In Supabase Dashboard → SQL Editor, create the Vault secret once:
   ```sql
   select vault.create_secret('<CRON_SECRET>', 'mobile_dispatch_cron_secret',
     'Bearer token for /api/notifications/mobile-dispatch');
   ```
   (Optional: a `mobile_dispatch_url` secret overrides the default production URL.)
3. Run `scripts/mobile_dispatch_cron.sql` in the SQL Editor. It is idempotent:
   it unschedules any existing `mobile-push-dispatch` job first, and it refuses to
   schedule if the Vault secret is missing.
4. Verify: `select * from cron.job_run_details order by start_time desc limit 5;`
   and `select status_code, content from net._http_response order by created desc limit 5;`
   You should see `200` with `{"processed":N}`.

Disable: `select cron.unschedule(jobid) from cron.job where jobname = 'mobile-push-dispatch';`

Rotate the secret: update Vercel and redeploy, then `vault.update_secret(...)`
(see the comments in the SQL file).

## Option B (fallback): GitHub Actions, `.github/workflows/mobile-dispatch.yml`

Runs every 5 minutes (GitHub's minimum) and calls the endpoint once a minute,
five times per run. Scheduled runs are **off by default**.

1. Repo → Settings → Secrets and variables → Actions:
   - Secret `CRON_SECRET` = the same value as in Vercel.
   - Variable `MOBILE_DISPATCH_SCHEDULER` = `github` (this turns on scheduled runs).
   - Optional variable `MOBILE_DISPATCH_URL` overrides the production URL.
2. Test manually: Actions → "Mobile push dispatcher" → Run workflow.

Caveats:

- This repository is **private**. Each run is billed as about 5 runner-minutes,
  which comes to roughly 1,400 minutes/day. That exceeds GitHub Free's 2,000
  minutes/month within about two days. Use it only briefly, or on a plan with
  enough minutes.
- GitHub can delay or drop scheduled runs during high load. Scheduled workflows
  only run from the default branch, and GitHub disables them after 60 days
  without repository activity.

To switch from B to A, delete the `MOBILE_DISPATCH_SCHEDULER` variable (or set it
to anything other than `github`), then follow Option A.
