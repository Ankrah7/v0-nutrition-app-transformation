-- Supabase Cron job: call the mobile push dispatcher every minute.
--
-- Hobby-compatible replacement for a per-minute Vercel cron. It runs inside the
-- Supabase project (fpxbparpbhwfomvfubmx) with pg_cron + pg_net and sends:
--
--   GET https://companion.vitavegehealth.org/api/notifications/mobile-dispatch
--   Authorization: Bearer <CRON_SECRET>
--
-- No secret is stored in this file or in the cron job definition. The job reads
-- the secret (and, optionally, the URL) from Supabase Vault each time it runs.
--
-- Run migration 036 and deploy the backend (with CRON_SECRET set in Vercel)
-- before scheduling this job.
--
-- ---------------------------------------------------------------------------
-- ONE-TIME STEP (Supabase Dashboard -> SQL Editor). Do NOT commit the values.
-- ---------------------------------------------------------------------------
-- 1. Store the dispatcher secret. It must be exactly the CRON_SECRET value
--    configured in the Vercel project's environment variables:
--
--      select vault.create_secret(
--        '<paste CRON_SECRET here>',
--        'mobile_dispatch_cron_secret',
--        'Bearer token for /api/notifications/mobile-dispatch'
--      );
--
-- 2. (Optional) Override the dispatcher URL, e.g. for a different deployment.
--    If this secret is absent, the production URL below is used.
--
--      select vault.create_secret(
--        'https://companion.vitavegehealth.org/api/notifications/mobile-dispatch',
--        'mobile_dispatch_url',
--        'Mobile push dispatcher endpoint'
--      );
--
-- To rotate CRON_SECRET later, update Vercel first, redeploy, then run:
--
--      select vault.update_secret(
--        (select id from vault.secrets where name = 'mobile_dispatch_cron_secret'),
--        '<new CRON_SECRET>'
--      );
--
-- Clear the SQL editor afterwards so the pasted secret isn't left in a saved
-- snippet.
--
-- ---------------------------------------------------------------------------
-- Then run THIS FILE (it is idempotent and safe to re-run).
-- ---------------------------------------------------------------------------
-- To disable the job later:
--   select cron.unschedule(jobid) from cron.job where jobname = 'mobile-push-dispatch';
--
-- To inspect recent runs and HTTP responses:
--   select * from cron.job_run_details
--     where jobid = (select jobid from cron.job where jobname = 'mobile-push-dispatch')
--     order by start_time desc limit 20;
--   select id, status_code, content, error_msg, created from net._http_response
--     order by created desc limit 20;

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

-- Refuse to schedule until the Vault secret exists (avoids a job that only
-- ever produces 401s).
do $$
begin
  if not exists (
    select 1 from vault.decrypted_secrets
    where name = 'mobile_dispatch_cron_secret'
      and coalesce(decrypted_secret, '') <> ''
  ) then
    raise exception 'Vault secret "mobile_dispatch_cron_secret" is missing. Create it first (see the comments at the top of this file).';
  end if;
end
$$;

-- Idempotent: remove any existing job with the same name before scheduling.
select cron.unschedule(jobid) from cron.job where jobname = 'mobile-push-dispatch';

select cron.schedule(
  'mobile-push-dispatch',
  '* * * * *',
  $job$
  select net.http_get(
    url := coalesce(
      (select decrypted_secret from vault.decrypted_secrets where name = 'mobile_dispatch_url'),
      'https://companion.vitavegehealth.org/api/notifications/mobile-dispatch'
    ),
    headers := jsonb_build_object('Authorization', 'Bearer ' || s.secret),
    -- The route allows up to 60s (maxDuration); pg_net runs asynchronously.
    timeout_milliseconds := 60000
  )
  from (
    select decrypted_secret as secret
    from vault.decrypted_secrets
    where name = 'mobile_dispatch_cron_secret'
  ) s
  where coalesce(s.secret, '') <> '';
  $job$
);

-- Optional housekeeping: per-minute jobs add ~1,440 rows/day to
-- cron.job_run_details. Uncomment to prune run history older than 7 days daily.
--
-- select cron.unschedule(jobid) from cron.job where jobname = 'mobile-push-dispatch-cleanup';
-- select cron.schedule(
--   'mobile-push-dispatch-cleanup',
--   '15 3 * * *',
--   $job$ delete from cron.job_run_details where end_time < now() - interval '7 days' $job$
-- );
