# Pakistan Job Intelligence

A personal, source-transparent job intelligence dashboard. This first release is a static web app intended for one candidate and one browser profile.

## Live preview

After enabling GitHub Pages (instructions below), the app is available at:

`https://hmaq15.github.io/pakistan-job-intelligence/`

## Current candidate filters

- In-person and hybrid: DHA or Clifton, Karachi only.
- Remote: Pakistan-wide or international roles that explicitly accept applicants based in Pakistan.
- Salary: PKR 220,000/month minimum. Disclosed salaries below this floor must not appear as qualified opportunities.
- Salary undisclosed: keep in a separate verification bucket, never imply it meets the floor.
- Candidate-fit threshold: 80%+.
- Vacancy confidence is separate from candidate fit.
- Mid-level roles; exclude internships, graduate schemes and clearly junior work.

## Features in v1

- Overview metrics and qualified-match shortlist.
- Search, salary, status and sorting filters.
- Saved opportunities.
- Application status tracking.
- Daily report archive.
- Manual opportunity entry.
- JSON report import and full workspace export.
- Browser-local persistence using `localStorage`.

## Run locally

No build tools or package installation are required. Open `index.html` in a browser, or serve this folder with any static HTTP server.

## Enable GitHub Pages

1. Open this repository's **Settings**.
2. Select **Pages** in the left sidebar.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then save.
5. Wait for the Pages deployment to finish. The URL is `https://hmaq15.github.io/pakistan-job-intelligence/`.

GitHub Pages is not enabled automatically by this repository commit; the repository owner must select the Pages source in Settings.

## Importing a ChatGPT daily report

The daily ChatGPT automation and this website are separate systems in v1. The automation does not currently push data into GitHub or this dashboard. Export a report as JSON in the format below, then use **Daily reports → Import report**.

### Minimal JSON example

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
      "status": "New",
      "application_url": "https://example.com/jobs/creative-producer",
      "requirements_summary": "3+ years production experience; portfolio required.",
      "application_requirements": [
        "CV",
        "Portfolio / showreel",
        "Cover letter"
      ],
      "source": "Employer careers page"
    }
  ]
}
```

Accepted array keys: `opportunities`, `jobs`, or `results`.

Accepted field aliases include:
- Title: `title`, `role`, `job_title`
- Employer: `company`, `employer`, `organization`
- Monthly salary: `salary_monthly_pkr`, `salary_pkr_monthly`, `salary`
- Fit: `candidate_fit_score`, `fit_score`, `fit`
- Vacancy confidence: `vacancy_confidence_score`, `confidence_score`, `confidence`
- Link: `application_url`, `url`, `source_url`

Use salary as a numeric PKR monthly amount. Leave it null when undisclosed. If the original amount is annual or in another currency, convert it before import and record the original amount and conversion assumption in notes.

## Data and privacy limitations

- Data is saved in the current browser's `localStorage`. It is not synced between your desktop and phone and can be lost if browser site data is cleared.
- Export a JSON backup regularly.
- The website does not scrape LinkedIn, job boards or employer websites itself.
- The website does not currently connect to the ChatGPT automation, a database, or a notification service.
- Do not place API keys, passwords, session cookies or other secrets in this public repository.
- Links and claims should be verified at the source. An imported record is not proof that a vacancy is live.
- Treat missing information as unknown, not as a positive signal.

## Next engineering milestones

1. Add a secure database and account authentication for cross-device persistence.
2. Define a stable automation-to-dashboard JSON contract and automated ingestion endpoint.
3. Add employer and source verification history, listing expiry checks and duplicate resolution.
4. Add detailed application checklists, deadlines, contact details and next actions.
5. Add opt-in push notifications once a backend and delivery provider are configured.

## Project structure

- `index.html` — semantic app layout and dialog.
- `styles.css` — responsive dark editorial UI.
- `app.js` — filtering, storage, job pipeline, import/export.

## License

Personal project. Add a license before accepting external contributions or distributing it as a product.
