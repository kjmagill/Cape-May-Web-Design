# Shore Visibility form backend

Free tier only: Cloudflare Worker + Turnstile + D1 + Resend, per launch packet decision 13.
Status: code complete on the feature branch, NOT deployed. The page stays noindex with
not-live copy until KJ approves public launch. With no env vars set, the form sends
nothing and shows the example report, exactly as before.

## What it does
- Page posts JSON to the Worker. Turnstile is verified server-side first.
- Fields are validated again on the server. A honeypot field silently drops bots.
- Rate limit: 3 requests per day per email or IP, combined.
- A minimal D1 record is written first, so an email failure cannot lose a lead.
- Resend sends a notification to kj@capemaywebdesign.com and a confirmation to the owner.
- If email fails, the owner sees an honest retry message with the kj@ address.
- A daily cron deletes raw form answers 90 days after `report_sent_at` is set.
  KJ or the team sets `report_sent_at` when a report goes out.

## KJ setup checklist (exact, in order)
1. Cloudflare dashboard, Turnstile: add a widget for capemaywebdesign.com (and the
   Vercel preview domain if testing there). Copy the site key and secret key.
2. Resend dashboard: create an API key for this Worker (sending access is enough).
   The domain capemaywebdesign.com is already verified, no DNS change needed.
3. From this folder, with Wrangler logged in to the CMWD Cloudflare account:
   - `wrangler d1 create shore-visibility` and paste the database id into wrangler.toml
   - `wrangler d1 execute shore-visibility --remote --file schema.sql`
   - `wrangler secret put TURNSTILE_SECRET_KEY`
   - `wrangler secret put RESEND_API_KEY`
   - `wrangler deploy`
4. Vercel project env vars (Preview first, Production only at launch):
   - `VITE_SHORE_FORM_ENDPOINT` = the Worker URL from step 3
   - `VITE_TURNSTILE_SITE_KEY` = the Turnstile site key from step 1
5. For preview testing, add the Vercel preview origin to ALLOWED_ORIGINS in
   wrangler.toml and redeploy the Worker, or the browser will get a 403.
   Test on the preview with clearly marked test data to a KJ-owned inbox only.
   Confirm: D1 row written, notification at kj@, confirmation received, bad email
   rejected, honeypot dropped, 4th same-day request rate-limited.
6. Before launch only: add the production domain to Turnstile and ALLOWED_ORIGINS
   if it changes, update privacy and terms dates, then run the launch swap checklist.

## Decisions still KJ's
Launch packet decisions 1 to 12 and 14 to 30 (pricing, caps, founding terms, data
policy sign-off, privacy and terms wording and dates, method, analytics, intake cap).
Nothing here finalizes pricing or authorizes contacting anyone.
