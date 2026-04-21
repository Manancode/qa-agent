# QA Automation Agent

A two-stage AI-powered QA agent. Stage 1 tests staging against Notion requirements using Playwright and Claude. Stage 2 validates prod sessions via Amplitude event streams. Alerts delivered to Slack with one-click approve/dismiss.

## Architecture

```
Notion → requirementsParser → planGenerator → Playwright → resultEvaluator → Slack
                                                                               ↓
                                                                    Approve → GitHub Actions → Stage 2
                                                                                               ↓
                                                                              Amplitude → Claude → Slack
```

## Setup

1. Clone the repo and run `npm install`
2. Copy `.env.example` to `.env` and fill in all values
3. Apply the DB schema: `psql $DATABASE_URL -f db/schema.sql`
4. Install browsers: `npx playwright install chromium`
5. Edit `config/team.config.json` — replace `your-github-username` with your GitHub username and `U0123456789` with your Slack user ID (Slack → profile → three-dot menu → Copy member ID)

## Running

**Manual trigger (demo):**
```bash
npm start
curl -X POST "http://localhost:3000/run-check?feature=<notion-page-id>"
```

**Automated — PR merge to staging branch:** open a PR with the Notion page ID as the PR body. Merging fires Stage 1 automatically via GitHub Actions.

**Seed demo data:**
```bash
npm run seed
```

**Introduce the demo bug:** in your staging web app, make the form submit handler redirect to `/error` instead of showing a success message. Stage 1 will catch it and fire the Slack alert.

## Running tests

Run all unit and integration tests in order. Each group requires the previous to pass first.

```bash
# Task 2 — DB layer (requires DATABASE_URL in .env)
npm test tests/db.test.js

# Task 3 — Claude client (requires ANTHROPIC_API_KEY)
npm test tests/claudeClient.test.js

# Task 4 — Notion client (requires NOTION_API_KEY + NOTION_PAGE_ID)
npm test tests/notionClient.test.js

# Task 5 — Requirements parser
npm test tests/requirementsParser.test.js

# Task 6 — Plan generator
npm test tests/planGenerator.test.js

# Task 7 — Playwright runner
npm test tests/playwrightRunner.test.js

# Task 8 — Result evaluator
npm test tests/resultEvaluator.test.js

# Task 9 — Slack client (requires SLACK_WEBHOOK_URL — check Slack channel for the message)
npm test tests/slackClient.test.js

# Task 12 — getSlackUser (update username in test to match team.config.json first)
npm test tests/getSlackUser.test.js

# Task 11 — Amplitude client (requires AMPLITUDE_API_KEY + AMPLITUDE_SECRET_KEY)
npm test tests/amplitudeClient.test.js

# Task 10 — GitHub client (requires workflow file deployed + GH_TOKEN secret set)
npm test tests/githubClient.test.js

# Task 14 — Stage 1 end-to-end (runs the full pipeline, fires Slack alert)
npm test tests/stage1.test.js

# Task 15 — Stage 2 end-to-end (requires stage1 run for demo-contact-form to exist)
npm test tests/stage2.test.js
```

## Environment Variables

See `.env.example` for all required variables. Add the same values as GitHub Actions secrets (Settings → Secrets → Actions). Use `GH_TOKEN` for your personal access token — GitHub populates `GITHUB_TOKEN` automatically so the name must differ.

## Deploying the Express server to Railway

1. Push this repo to GitHub
2. In Railway: New Project → Deploy from GitHub repo
3. Add all `.env` values as Railway environment variables
4. Railway auto-detects `npm start` — no Procfile needed
5. Copy the Railway public URL and set it as the Slack app's Interactivity Request URL: `https://<your-app>.railway.app/slack/interact`
