# Pakistan Job Intelligence

A personal, source-transparent job intelligence dashboard for creative roles in Pakistan and eligible international remote opportunities.

## Website

Permanent URL (after GitHub Pages is enabled):
https://hmaq15.github.io/pakistan-job-intelligence/

Website code updates publish to the same URL. New daily job reports are stored in Supabase and delivered to signed-in browsers through Supabase Realtime.

## Candidate filters

- In-person/hybrid: DHA or Clifton, Karachi only.
- Remote: anywhere in Pakistan, or international roles that explicitly accept Pakistan-based applicants.
- Minimum salary: PKR 220,000/month. Disclosed salaries below this are excluded.
- Salary undisclosed: separate verification list; never counted as qualified.
- Candidate fit: 80%+. Vacancy confidence is a separate score.
- Mid-level roles only; exclude internships, graduate schemes and clearly junior work.

## Backend provisioned

Supabase project:
- Project ref: `zufolbdhyhmqieudrtcg`
- Region: Asia-Pacific (Mumbai)
- Project URL: `https://zufolbdhyhmqieudrtcg.supabase.co`
- Tables: `public.pji_workspaces` and `public.pji_daily_reports`
- Row Level Security is enabled on both tables.
- The dashboard uses the public publishable key in `backend-config.js`; it is safe for browser use. Never use a service-role key in frontend code.

### Authentication

1. Open the website and select **Connect cloud**.
2. Create an account with your email and a password.
3. Confirm your email if Supabase asks you to.
4. Sign in. The first signed-in browser creates the private workspace row.
5. Use the same account on your phone and computer to sync your saved jobs and applications.

In Supabase Authentication → URL Configuration, set the Site URL to the GitHub Pages URL and add that URL to the allowed redirect URLs if email confirmation is enabled.

## Automatic daily report feed

The existing ChatGPT task **Creative Job Dashboard** remains scheduled daily at 9:00 AM Asia/Karachi for seven runs (18–24 December 2026). Its instructions now require:
- A structured JSON payload for qualifying jobs and salary-undisclosed leads.
- An upsert to `public.pji_daily_reports`, keyed by report date.
- A verification of the database write, and an explicit sync failure notice if it fails.
- No roles with disclosed pay below PKR 220,000 and no roles below 80% candidate fit.

The signed-in dashboard reads these report rows and subscribes to Realtime changes. A new successful database upsert refreshes the report and opportunity list without a manual JSON import. Manual import remains as a backup.

**Operational caveat:** The updated automation instructions are in place, but the first scheduled write has not run yet. The live report feed is therefore awaiting its first automation execution. Check the first report after 18 December to verify the automation's Supabase tool call succeeds.

## Features

- Overview metrics and qualified-match shortlist.
- Search, salary, status and sorting filters.
- Saved jobs and application pipeline.
- Daily report archive.
- Manual opportunity entry.
- JSON import and workspace export.
- Supabase email/password authentication.
- Per-user cloud persistence and cross-device Realtime updates.
- Local-storage fallback when signed out or offline.

## Security and privacy

- Workspace records are private to their authenticated owner through RLS.
- Daily report rows are readable only by authenticated users.
- Only the authorized Supabase integration writes daily report rows; the browser has no insert/update policy on that table.
- Do not commit passwords, service-role keys, or private tokens.
- The job listings themselves are sourced from public postings; imported records are not proof a vacancy remains open. The report must show source and date checked.

## Deployment

GitHub Pages still needs its one-time activation:
1. Open repository Settings → Pages.
2. Choose **Deploy from a branch**.
3. Select branch `main` and folder `/ (root)`.
4. Save and wait for deployment.

## Project structure

- `index.html` — dashboard layout and dialogs.
- `styles.css` — responsive styling.
- `app.js` — dashboard, filtering, report normalization and import/export.
- `cloud-sync.js` — authentication, private workspace sync, report query and Realtime subscriptions.
- `backend-config.js` — public Supabase URL and publishable key.
- `supabase/schema.sql` — full database schema reference.

## Limitations / next milestones

1. Enable GitHub Pages and create/sign into the Supabase account on the website.
2. Verify the first automated daily report writes to Supabase.
3. Add mobile push notifications if the browser notification permission and delivery mechanism are configured.
4. Add richer application checklists, due dates, recruiter contact cards and vacancy status history.

## License

Personal project. Add a license before accepting external contributions or distributing it as a product.
