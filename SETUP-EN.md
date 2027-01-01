# FastenZeit 1.3 — automatic Web Push (technical source package)

**Do not upload this ZIP using Netlify Drop / Drop files to deploy.** It contains Netlify Functions and dependencies which need a build/deployment pipeline; simple static drag-and-drop won't activate the notification service. Until completed, keep using the working FastenZeit 1.2 app.

## What the source includes

- FastenZeit 1.2 history and weekly schedule keys preserved.
- Two opt-in notifications, with individual toggles: 10 minutes before planned fast start, and 10 minutes before your recorded fasting goal.
- Netlify Functions `/api/push-config` and `/api/push-subscription` plus a 1-minute scheduled function `send-reminders`.
- Only push subscription, weekly reminder start times and next fast-end timestamp are stored on Netlify. Fasting history stays local.
- No ads; no accounts in the app. Delivery still depends on network, iOS notification preferences and Netlify limits.

## What must be set up once

1. Put the **contents** of this folder in a Git repository (such as GitHub). Keep `netlify.toml`, `package.json`, `public/`, and `netlify/functions/` at the repository root.
2. In your **existing** Netlify site's configuration, connect the repository for continuous deployment (do **not** create a second website, or the Home Screen icon URL will not match). Netlify should use the root `netlify.toml` file; publish directory `public`.
3. Generate a Web Push VAPID keypair locally or in a trusted development environment, for example `npx web-push generate-vapid-keys`. Do not put the private key in the repository or a publicly served ZIP.
4. In Netlify environment variables for the existing site, set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` (for example `mailto:your-own-email@example.com`). The `mailto:` address must be one you control.
5. Deploy from the Git repository; Netlify needs to install `@netlify/blobs` and `web-push` and bundle the serverless functions. Confirm `/api/push-config` returns `{ "enabled": true, "publicKey": "..." }` and check Functions logs for scheduled runs.
6. On iPhone, **launch FastenZeit from its Home Screen icon** (not a browser tab), scroll to Push Notifications, tap **Enable Push** and allow notifications. Set the two options as desired.
7. Test a real delivery by temporarily editing the next reminder time to roughly 15 minutes away. Check Netlify function logs if it doesn't arrive. Confirm schedule, timezone, network and iOS Focus/notification settings.

**Limitations:** The scheduler runs every minute and is not a real-time clock; delivery can be delayed. Netlify usage limits/pricing may apply. If the site is password protected or if Apple notification permission is denied, reminders may not work. The scheduler uses `Europe/Berlin` for planned start reminders. The app does not show a live Lock Screen countdown. The browser only updates the server when the app is opened online; changes made offline sync on a later online launch.

**Important:** Before replacing any working version, export your fasting history CSV. Local app storage is not a full backup.
