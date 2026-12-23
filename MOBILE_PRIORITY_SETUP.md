# Mobile priority features — implementation and activation

Implemented in the mobile app and `/Users/c/Documents/fork-of-nutrition-app-transformation`.
No production deployment, live database migration, real account deletion, or push send was performed.

## Activate in this order

1. Confirm the backend and mobile build point to the same Supabase project. The mobile API base URL must be the deployment of this backend. Do not mix preview and production projects.
2. Apply `supabase/036_mobile_priority_features.sql` (identical to the backend's `scripts/036_mobile_priority_features.sql`) to that project. It creates missing grocery storage, owner/admin policies, a version timestamp trigger, mobile device registrations, and a leased push outbox populated by order updates. Existing grocery rows are preserved. The migration is re-runnable. Account deletion and Supabase RLS remain the authority for ownership.
3. Deploy the changed backend routes/helpers. Keep `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` configured server-side. Set a strong `CRON_SECRET` for the dispatcher. If Expo enhanced push security is enabled, set `EXPO_ACCESS_TOKEN` server-side too. Do not put either secret in an `EXPO_PUBLIC_` variable.
4. Schedule `GET /api/notifications/mobile-dispatch` every minute with `Authorization: Bearer <CRON_SECRET>`. The existing `vercel.json` was deliberately left compatible with its current plan. On Vercel Pro/Enterprise, append this object to its existing `crons` array:

   ```json
   { "path": "/api/notifications/mobile-dispatch", "schedule": "* * * * *" }
   ```

   Vercel Hobby permits only daily schedules; a minute expression would fail deployment. On Hobby, use an external scheduler (for example Supabase Cron with secrets in Vault) to call the same authenticated endpoint. No hosting plan was upgraded. See [Vercel schedule limits](https://vercel.com/docs/cron-jobs/usage-and-pricing).

   Optionally configure a Supabase Database Webhook for INSERT on `mobile_push_outbox`, POSTing to the same endpoint with the same authorization header, for faster first delivery. The minute scheduler is still needed for retries and receipts. The handler reads the queue itself and does not trust a supplied recipient/payload.
5. Build/install the mobile app with the existing EAS project ID and valid APNs/FCM credentials. Open Notifications and enable permissions. Test on a real device using a development or production build; Expo Go is not the remote-push acceptance environment.

## Behavior

- **Account deletion:** Account Settings → Profile → type DELETE → confirm. The server validates either native bearer auth or the existing web session. Existing server cleanup removes account-owned data; business order records are retained with their user link removed. Mobile clears user-local grocery/cart/reminder data, cancels local notifications, clears query cache and signs out only after server success.
- **Cancellation:** Mobile uses `/api/orders/{id}/cancel`. Only unpaid `pending`/`confirmed` orders are eligible; `paid` and `completed` payment states require staff help. Ownership, eligible status and the observed payment state are rechecked at UPDATE time. Late Paystack success records payment without reopening cancelled orders or resetting fulfillment progress. The order history flags a late payment after cancellation for manual refund review; this change does not issue automatic refunds.
- **Push:** A device token belongs to one account, while an account may have multiple devices. Native registration is authenticated and retried on app foreground. Sign-out unregisters the device before ending the session; if network removal fails, retry sign-out when connected. Deleting an account cascades through its devices/outbox. The worker checks device ownership before sending, stores Expo tickets, checks receipts after 15 minutes, retries transient failures, and removes DeviceNotRegistered tokens. The delivery model is at least once: a network timeout after Expo accepted a message can cause a duplicate. Local order popups were removed to avoid deliberate duplicates. Taps, including cold starts, open the matching order only for its account. [Expo push delivery guidance](https://docs.expo.dev/push-notifications/sending-notifications/).
- **Groceries:** Existing local arrays migrate without deleting items. The working draft remains local/offline. Signed-in users explicitly save, open, copy or delete named account lists; refresh fetches web edits. A stale version cannot silently overwrite or delete a changed cloud list. “Save as a new list” retains conflicting edits. Full meal-plan ingredients and individual recipe ingredients can be appended; repeated meals retain repeated ingredients rather than undercounting them. Sharing exports a text checklist. Bulk-order links supplied by web admins use the web app's encoding and require HTTPS. Shop → Grocery opens the real list workflow.

## Verification performed

- Mobile TypeScript: pass.
- Mobile ESLint: no errors; existing unrelated `src/context/cart.tsx` useMemo warning remains.
- Changed server routes/helpers: strict TypeScript check against Next 16.2.0 and Supabase 2.89.0 in a temporary dependency installation. Full sibling web-app build was not run.
- `node --test tests/mobile-priority.cjs`: 27 regression tests covering bearer/cookie auth, unauthorized/cross-owner cancellation, concurrent cancellation, account identity, local storage migration/retry, cloud conflicts/retry, meal ingredients, ordering links, push tickets/receipts/retry/device cleanup, sign-out registration ordering, and late payment settlement.
- `tests/mobile-priority-db.sql`: executed against an isolated PostgreSQL database. Validated re-running the migration, owner/admin access, spoofed-owner rejection, stale writes, trigger deduplication, concurrent worker leases, lease recovery, device removal and account cascades. This script creates fixtures and roles; never run it against an application database.
- Existing `tests/publishing-audit.cjs`: 2 pass, 4 fail identically against original HEAD and current code. Existing failures concern Android payment-browser lifecycle and an order left behind when order-item insertion fails. These are outside this priority batch.

To use a backend checkout at another path:

```sh
NUTRITION_BACKEND_DIR=/path/to/backend node --test tests/mobile-priority.cjs
```

## Remaining live acceptance checks

Use test accounts/orders on the intended environment: delete an account and verify sign-out; cancel an unpaid order and confirm a paid/preparing order cannot be cancelled; edit the same list from web/mobile and verify conflict handling; close the mobile app, change an order as staff and check notification delivery/tap navigation. Verify old-account notifications stop after sign-out/account switching. These need the deployed backend, migration, scheduler and native push credentials and were not represented as completed by local tests.

Inspect pending/failed queue records server-side via `mobile_push_outbox.status`, `attempts`, `last_error`, and `available_at`. A `sent` receipt means APNs/FCM accepted delivery, not proof that the user saw it. Keep service-role access restricted. Retain/prune historical sent rows according to the application's operational retention policy.
