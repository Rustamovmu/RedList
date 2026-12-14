# Deploy checklist: Wildward R1, first public launch

**Date:** ______ · **Deployer:** ______ · **Backend commit:** ______ · **Frontend commit:** ______

**Who:** the owner, or whoever runs the server for them. **What it is:** the steps and checks for the first public deployment, in order. The commands are in `docs/DEPLOYMENT.md`; this list says what must be true at each step, and what the 2026-12-14 rehearsal saw, so you know what a good result looks like.

**State on 2026-12-14:** technically ready, not deployed. All checks pass (backend tests, frontend e2e, `validate:catalogue`). The production stack was rehearsed locally with the full catalogue: build, load, publish, smoke checks, and backup → wipe → restore (COMPLETED_TASKS, 2026-12-14; DECISIONS D-091). **Section A is not done.** Only the owner can clear it.

## A. Before deploying: owner decisions (blockers)
Nothing in this section is done. Details are in `OWNER_REVIEW.md`; tick each item there as well.
- [ ] **Authorization.** PLAN §12: a public deployment needs the owner's explicit go-ahead.
- [ ] **Images without a licence (OWNER_REVIEW items 9–14).** Confirm an allowed licence for each, add its credit, or replace it:
  - the home hero collage
  - the Explore, Map, Compare and About header pictures
  - the bird, amphibian and insect in the home page's threatened band

  These are on every main page.
- [ ] **Policy texts approved** (OWNER_REVIEW §1): support criteria, privacy, terms, about, methodology, the home page's "how we source facts", and the status-check source note.
- [ ] **Operator and contact** (OWNER_REVIEW §2):
  - whether to name an operator (a legal question)
  - `CONTACT_URL`
  - the site name, domain and trademark check
  - the production origin (`SITE_URL`)
- [ ] **Open questions** (OWNER_REVIEW §3), each answered:
  - jurisdiction and privacy law
  - **how long logs are kept.** Logs are now capped at 30 MB per container (D-091), but no time limit is set.
  - the licence of the site's own text
  - how errors and photo takedowns are reported
  - IUCN terms
  - whether the second-hand population figures may launch
- [ ] **Content you accept for launch:**
  - Statuses: all 181 cite Wikidata second-hand (D-027). The hand-check sheet `status-check.csv` has **0 of 181** rows filled in.
  - Trend is Unknown everywhere.
  - The support directory is empty. Add the organizations you approve (`SUPPORT_CANDIDATES.md`) after the first load, in `/admin/support`.
- [ ] **Recommended, not yet run:** the screen-reader and zoom check (`A11Y_MANUAL_CHECK.md`) and the user tasks with 3–5 testers (`USER_TASKS.md`). Results are never filled in for you.

## B. Prepare the release
- [ ] Commit and push both repos. On 2026-12-14 each `develop` was 2 commits ahead of GitHub, plus this task's changes.
- [ ] CI passes on GitHub for the exact commits you will deploy (both repos). Write them at the top.
- [ ] Optional: merge `develop` into `main` and deploy from `main`. On 2026-12-14 `main` was 39 (backend) and 37 (frontend) commits behind.

## C. Server and settings
- [ ] Linux host with Docker Engine and the Compose plugin. Both repos sit side by side at the commits above.
- [ ] Node 22 on the host, only for `scripts/publish-drafts.mjs` (the first catalogue load).
- [ ] DNS for the domain points at the host. TLS: a front proxy (recommended on a shared VPS), or `https.conf` with a free certbot certificate (DEPLOYMENT "TLS").
- [ ] `deploy/.env.prod` from the example, `chmod 600`, with:
  - a unique `COMPOSE_PROJECT_NAME` and a free `HTTP_PORT`
  - `SITE_URL` exactly as visitors type it
  - `COOKIE_SECURE=true`
  - **new** secrets: `openssl rand -hex 24` for `POSTGRES_PASSWORD`, `openssl rand -hex 32` for `REVALIDATE_SECRET`. Never reuse a development value (OWNER_REVIEW question 8).
- [ ] Backups go off the host: `BACKUP_COPY_TO` set to another machine you control, and the daily cron line from DEPLOYMENT "Backups".
- [ ] Optional: `npm run basemap:fetch` in the frontend before the build (the map's detailed dark basemap, about 58 MB).

## D. Deploy
Follow DEPLOYMENT "First deployment", then "Content". Expected results, from the rehearsal:
| Step | Good result |
|---|---|
| `./deploy/compose.sh up -d --build --wait` | db, api, web and nginx `healthy`; migrate `Exited (0)` |
| `curl -fsS http://127.0.0.1:$HTTP_PORT/api/v1/health/ready` | `{"status":"ok","postgis":"3.4 …"}` |
| `seed-regions.js`, `seed-vocab.js` | 177 countries, 29 marine areas; 21 habitats, 18 threats |
| `admin-create.js` | `admin created: <id>`. Use a new password; the dev admin's password was typed in a chat (COMPLETED_TASKS, 2026-11-26). |
| imports, `--dry-run` then `--apply` (pilot, batch-1, batch-2, batch-3) | 3 + 40 + 40 + 100 species; a second `--apply` reports 0 changes |
| `publish-drafts.mjs --approve-media --skip=…` | `published 181; images approved 181; failed 0`. It may pause on 429 and retry; that is normal. |
| `validate-catalogue.js` | PASS: 181 species, 303 cited claims, 181 licensed images, no synthetic fixtures |

## E. Check before announcing
- [ ] `/`, `/species`, `/map`, `/compare`, a profile (`/species/panthera-uncia`) and `/credits` load over HTTPS, with no console errors.
- [ ] The map draws, with no requests to other sites.
- [ ] `https://<domain>/sitemap.xml` lists 181 `/species/` URLs on **your** domain. `/robots.txt` points to it.
- [ ] `/api/docs` and `/api/revalidate` return 404.
- [ ] Headers: a page has a `Content-Security-Policy` with a nonce, and `Strict-Transport-Security` comes from your TLS proxy. `http://` redirects to `https://`.
- [ ] Sign in at `/sign-in`. You land on `/admin`, the species list shows 183 entries with thumbnails, and the cookies start with `__Host-`.
- [ ] Run `scripts/backup.sh` once by hand. Check that the copy arrived off the host.
- [ ] Record the deployment in `COMPLETED_TASKS.md`: date, commits, results.

## F. After launch
- [ ] First day: watch `./deploy/compose.sh logs -f api web nginx` for 5xx errors and unexpected 429s.
- [ ] After HTTPS has worked for a while, raise HSTS to a year: `https.conf` or your proxy.
- [ ] Every update: back up first, then `up -d --build --wait`, then `validate-catalogue` (DEPLOYMENT "Updating"). Repeat the restore rehearsal before each release.
- There is no external uptime monitoring or alerting. The health checks only restart containers.

## Rollback
**Roll back if:**
- a service stays unhealthy;
- `migrate` fails;
- `validate-catalogue` fails;
- public pages return 5xx;
- staff cannot sign in;
- pages break under the CSP.

**How:**
- **Code only, no new migration:** check out the previous commits and run `./deploy/compose.sh up -d --build --wait`.
- **A migration ran:** migrations only go forward. Restore the backup taken just before the update (DEPLOYMENT "Restore"). Anything changed since that backup is lost.
- **Before going public at all:** `./deploy/compose.sh down` takes the site offline and keeps the data. Never add `-v` unless you mean to delete it.

## Sign-off
Deployed by: ______ · Date: ______ · Result: ______ · Exceptions accepted: ______
