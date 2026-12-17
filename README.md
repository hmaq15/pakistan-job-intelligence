# Pakistan Job Intelligence

Personal job-intelligence dashboard for creative roles in Pakistan and eligible international remote opportunities.

## Website

After GitHub Pages is enabled, the permanent site URL is:
https://hmaq15.github.io/pakistan-job-intelligence/

Website code updates publish to the same URL. Visitors may need to refresh or wait for the GitHub Pages deployment/cache to update.

## Current candidate filters

- In-person/hybrid: DHA or Clifton, Karachi only.
- Remote: anywhere in Pakistan, or international roles that explicitly accept Pakistan-based applicants.
- Salary floor: PKR 220,000/month. Below-floor disclosed salaries are not qualified.
- Undisclosed salary remains a separate verification category.
- Candidate fit threshold: 80%+.
- Vacancy confidence is scored separately.
- Mid-level roles; no internships, graduate schemes or clearly junior roles.

## Realtime cloud workspace

The app now includes an optional Supabase backend integration:
- Authenticated email/password sign-in.
- Per-user cloud workspace storage.
- Row Level Security (RLS) so a signed-in user can only read/write their own workspace.
- Realtime database subscription for changes across devices.
- Local browser storage remains as a fallback when cloud is not configured or the user is signed out.

### Setup required (one-time)

The Supabase project must be created and connected by the repository owner. Do not publish service-role keys or database passwords.

1. Create a Supabase project at https://supabase.com/dashboard.
2. In the Supabase SQL Editor, run the complete script in `supabase/schema.sql`.
3. In Supabase Project Settings → API, copy the **Project URL** and **anon/public key**.
4. In this repository, copy `backend-config.example.js` to a new file named `backend-config.js`.
5. Replace the placeholders in `backend-config.js` with the Project URL and anon/public key.
6. Commit the new `backend-config.js` to the repository. These two values are public browser credentials; the RLS policies in the SQL schema protect the data. Never use the `service_role` key.
7. In Supabase Authentication settings, configure the site URL and allowed redirect URL to your GitHub Pages URL.
8. Open the website, choose **Connect cloud**, create your account, and sign in.

The first successful sign-in creates a cloud copy from that browser if no cloud workspace exists. If a cloud workspace already exists, it loads that copy into the browser. Subsequent edits are saved to the cloud and broadcast to other signed-in sessions.

### Important

- The repository currently contains a placeholder config. Until a real Supabase project is created and configured, the site remains in local-only mode.
- This integration syncs workspace data; it does not yet connect the ChatGPT daily job-search automation to Supabase.
- The public website code and public anon key are not secrets. The database's RLS policy is the security boundary. Never add a service-role key, password, or private token to this repository.
- This is a personal workspace; do not share your login.

## Importing daily reports

The ChatGPT automation is still separate from this site. Until an ingestion endpoint is configured, import a report manually using **Daily reports → Import report**. The dashboard supports a JSON object with an `opportunities`, `jobs` or `results` array.

Example:

```json
{
  "report_title": "Daily creative job scan",
  "report_date": "2026-12-18",
  "source": "ChatGPT daily automation",
  "opportunities": [
    {
      "title": "Creative Producer",
      "company": "Example Studio",
      "location": "DHA Phase 6, Karachi · Hybrid",
      "salary_monthly_pkr": 250000,
      "candidate_fit_score": 86,
      "vacancy_confidence_score": 91,
      "application_url": "https://example.com/jobs/creative-producer",
      "requirements_summary": "3+ years production experience; portfolio required.",
      "application_requirements": ["CV", "Portfolio / showreel"],
      "source": "Employer careers page"
    }
  ]
}
```

The example is illustrative only, not a real vacancy.

## Features

- Overview and qualified-match shortlist.
- Search, salary, status and sorting filters.
- Saved jobs and application pipeline.
- Daily report archive.
- Manual opportunity entry.
- JSON import and export backup.
- Supabase-backed cross-device sync when configured.
- Local-storage fallback.

## Deployment

Enable GitHub Pages in repository Settings → Pages:
- Source: Deploy from a branch
- Branch: `main`
- Folder: `/ (root)`

The GitHub Pages setting is not enabled automatically by a repository file commit. The owner must enable it once.

## Limitations / next milestones

1. Configure the Supabase project and credentials (required for cross-device sync).
2. Build a secure automation ingestion endpoint so daily ChatGPT reports can populate the database automatically.
3. Add browser/mobile push notifications through a supported delivery service.
4. Add detailed application checklists, deadlines, recruiter contacts and verification history.
5. Add source freshness checks and vacancy expiry tracking.

## Project structure

- `index.html` — dashboard layout and dialogs.
- `styles.css` — responsive styling.
- `app.js` — UI, filtering, local cache, import/export.
- `cloud-sync.js` — Supabase authentication and realtime sync.
- `backend-config.example.js` — public config template.
- `supabase/schema.sql` — database schema and RLS policies.

## License

Personal project. Add a license before accepting external contributions or distributing it as a product.
