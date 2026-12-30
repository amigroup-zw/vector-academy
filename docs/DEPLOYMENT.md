# Deployment

VECTOR auto-deploys on push. No manual approval and no Vercel seats are
needed for collaborators.

## How it works

- **Buildkite** (organisation `itayi`, pipeline `vector-academy`) builds on
  every push to a branch that contains `.buildkite/pipeline.yml`.
- The pipeline runs the Vercel CLI (`vercel pull`, `vercel build`,
  `vercel deploy --prebuilt`) under a **project-only Vercel token** stored as
  the `VERCEL_TOKEN` secret in the Buildkite default cluster. The token is
  scoped to the `vector-academy` Vercel project only and has an expiry date.
- Because deployment runs under the project token instead of Vercel's Git
  integration, commits by any collaborator with push access deploy the same
  way — Vercel's Hobby-plan author check does not apply, and nobody needs a
  paid Vercel seat.

## Branch routing

| Branch | Result |
| --- | --- |
| `main` | Production deployment |
| `redesign/job-first-v1` | Preview deployment, and the public pilot alias `vector-academy-git-redesign-job-first-v1-ami-group.vercel.app` is updated to point at it |
| Any other branch | Preview deployment |

## Requirements for a branch to deploy

A branch only deploys if it contains `.buildkite/pipeline.yml`. Branches
created before that file landed on `main` need to merge `main` in (or
cherry-pick the config commit) before their pushes will build.

## GitHub Actions

`.github/workflows/vercel-deploy.yml` is **dormant**: GitHub Actions is
blocked for the `amigroup-zw` organisation by a billing/spending-limit
issue, so workflow runs fail before any job step starts. It is kept only as
a documented fallback. If org billing is ever fixed, delete the workflow
before re-enabling it, otherwise pushes would deploy twice.

## Rules

- Do not approve/install the Vercel GitHub App for this repository; the
  token-based Buildkite path replaces it.
- `vercel.json` keeps `git.deploymentEnabled: false` so Vercel does not
  also try to deploy pushes itself.
- Anyone with write access can change `.buildkite/pipeline.yml` and reach
  the deploy secret in a build — same trust level as repository secrets.
  The token's project-only scope limits the blast radius to this project.
