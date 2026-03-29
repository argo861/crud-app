# Feature: Pipeline Smoke Test (OPE-5)

## Overview

Set up a GitHub Actions CI/CD pipeline that runs on every push and pull request. The pipeline type-checks, builds, and tests the app, then deploys a Vercel preview on feature branches and Vercel production on `main`.

## Scope

- **GitHub Actions workflow** — `.github/workflows/ci.yml`
- **Vercel project config** — `vercel.json`
- **Vercel GitHub App** — must be installed on the repo with the `crud-app` project linked
- **Required secrets** — `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`

## What the Pipeline Does

| Trigger | Quality job | Deploy job |
|---|---|---|
| Push to any feature branch | TypeScript → Build → Test | Vercel Preview |
| Push to `main` | TypeScript → Build → Test | Vercel Production |
| PR opened/updated | TypeScript → Build → Test | Vercel Preview + PR Comment |

## Secrets Setup

Before the pipeline can deploy, three Vercel secrets must be added to the repo:

```
GitHub repo → Settings → Secrets and variables → Actions → New repository secret
```

| Secret name | How to get it |
|---|---|
| `VERCEL_TOKEN` | Vercel Dashboard → Settings → Tokens → Create |
| `VERCEL_ORG_ID` | Run `vercel projects ls --token <token>` or check Vercel dashboard URL |
| `VERCEL_PROJECT_ID` | Same as org ID step; select the `crud-app` project |

## Workflow Steps

1. **Checkout** — `actions/checkout@v4`
2. **Setup Node 22** — `actions/setup-node@v4` with npm cache
3. **Install** — `npm ci`
4. **Type check** — `npx tsc --noEmit`
5. **Build** — `npm run build`
6. **Test** — `npm run test:run`
7. **Deploy (non-main)** — `@amondnet/vercel-action@v25` → Preview
8. **PR Comment (PRs)** — Preview URL posted as a PR comment

## Vercel Project Config

`vercel.json` configures:
- Project name: `crud-app`
- Framework: `nextjs`
- Build command: `npm run build`
- GitHub integration: enabled with auto job cancellation

## File Structure

```
crud-app/
  .github/
    workflows/
      ci.yml              # CI pipeline (this feature)
  vercel.json             # Vercel project config
  features/
    pipeline-smoke-test/
      README.md           # This file
```

## Notes

- `better-sqlite3` is a native Node module — Vercel handles it automatically in serverless builds via ncc compilation; no extra config needed.
- The pipeline **requires Vercel GitHub App** to be installed on the repo for preview URLs to be generated.
- Preview URL is posted automatically as a PR comment via the `amondnet/vercel-action`.
- If `VERCEL_TOKEN` is not yet configured, the quality job (type check, build, test) will still run and report status.

## Status

- [x] GitHub Actions workflow (`ci.yml`)
- [x] Vercel project config (`vercel.json`)
- [ ] Vercel secrets configured in GitHub repo
- [ ] Vercel GitHub App installed on repo
- [ ] First green pipeline run on `feature/contact-crm`
