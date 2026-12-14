# Deploy checklist: Wildward R1, first public launch

**Date:** ______ · **Deployer:** ______ · **Backend commit:** ______ · **Frontend commit:** ______

**Who:** the owner, or whoever runs the server for them. **What it is:** the steps and checks for the first public deployment, in order. The commands are in `docs/DEPLOYMENT.md`; this list says what must be true at each step, and what the 2026-12-14 rehearsal saw, so you know what a good result looks like.

**State on 2026-12-14:** ready to deploy; not deployed yet. All checks pass (backend tests, frontend e2e, `validate:catalogue`). The stack was rehearsed locally with the full catalogue (D-091), and again as a plain-HTTP site with no domain (D-092). **The owner answered section A on 2026-12-14:** the site is their resume and portfolio project, deployed on their own VPS by IP address.

## A. Before deploying: owner decisions (answered 2026-12-14, D-092)
Details and dates are in `OWNER_REVIEW.md`.
- [x] **Authorization:** the owner asked for the deployment ("I just need to deploy it").
- [x] **Images without a licence (items 9–14):** launch as they are. The owner accepts the risk; Terms no longer claims a licence for them.
- [x] **Policy texts:** privacy, terms and support criteria approved. About, methodology and the home page text launch as drafted.
- [x] **Operator and contact:** the owner's GitHub profile. No domain.
- [x] **Open questions:**
  - logs: 14 days (configured, see section C);
  - errors and takedowns: no process;
  - content: launches as it is;
  - support directory: launches empty;
  - questions 1 and 3: unanswered, not blocking.
- [ ] Recommended, not run: the screen-reader check (`A11Y_MANUAL_CHECK.md`) and user tasks (`USER_TASKS.md`).

## B. Prepare the release
- [x] D-091 committed, pushed and merged to `main`: backend 87c5ae3, frontend 8d4bf58. CI passed on `develop` and `main` (2026-12-14).
- [ ] Commit and push D-092 (the owner's decisions, plain HTTP, 14-day logs), then check that CI passes in both repos.
- [ ] Deploy those commits, and write them at the top.

## C. Server and settings
- [ ] Linux host with Docker Engine and the Compose plugin. Both repos sit side by side at the commits above.
- [ ] Node 22 on the host, only for `scripts/publish-drafts.mjs` (the first catalogue load).
- [ ] **No domain (D-092):** visitors use `http://<server address>`. Find out whether port 80 is free on the VPS (`sudo ss -ltnp | grep ':80 '`); if another web server has it, pick a free port.
- [ ] `deploy/.env.prod` from the example, `chmod 600`, with (DEPLOYMENT "Without a domain"):
  - a unique `COMPOSE_PROJECT_NAME`
  - `SITE_URL=http://<server address>`, with `:<port>` unless the port is 80
  - `COOKIE_SECURE=false`: browsers drop Secure cookies on `http://`, and nobody could sign in
  - `HTTP_BIND=0.0.0.0` and `HTTP_PORT=80` (or the free port)
  - `CONTACT_URL=https://github.com/Rustamovmu` (already in the example)
  - **new** secrets: `openssl rand -hex 24` for `POSTGRES_PASSWORD`, `openssl rand -hex 32` for `REVALIDATE_SECRET`. Never reuse a development value (OWNER_REVIEW question 8).
- [ ] The firewall allows that port, for example `sudo ufw allow 80/tcp`.
- [ ] Two daily cron lines on the host:
  - `scripts/rotate-logs.sh` (logs deleted after 14 days; DEPLOYMENT "Logs")
  - `scripts/backup.sh` (DEPLOYMENT "Backups"). Off-host copies (`BACKUP_COPY_TO`) are recommended but optional for a portfolio site.
- [ ] Optional: `npm run basemap:fetch` in the frontend before the build (the map's detailed dark basemap, about 58 MB).

## D. Deploy
Follow DEPLOYMENT "First deployment", then "Content". Expected results, from the rehearsal:
| Step | Good result |
|---|---|
| `./deploy/compose.sh up -d --build --wait` | db, api, web and nginx `healthy`; migrate `Exited (0)` |
| `curl -fsS http://127.0.0.1:$HTTP_PORT/api/v1/health/ready` | `{"status":"ok","postgis":"3.4 …"}` |
| `seed-regions.js`, `seed-vocab.js` | 177 countries, 29 marine areas; 21 habitats, 18 threats |
| `admin-create.js` | `admin created: <id>`. Use a new password that you use nowhere else: on plain HTTP it crosses the network unencrypted when you sign in. The dev admin's password was typed in a chat (COMPLETED_TASKS, 2026-11-26), so never reuse it. |
| imports, `--dry-run` then `--apply` (pilot, batch-1, batch-2, batch-3) | 3 + 40 + 40 + 100 species; a second `--apply` reports 0 changes |
| `publish-drafts.mjs --approve-media --skip=…`, with `WEB_ORIGIN` equal to `SITE_URL` | `published 181; images approved 181; failed 0`. It may pause on 429 and retry; that is normal. |
| `validate-catalogue.js` | PASS: 181 species, 303 cited claims, 181 licensed images, no synthetic fixtures |

## E. Check before announcing
- [ ] `/`, `/species`, `/map`, `/compare`, a profile (`/species/panthera-uncia`) and `/credits` load at `http://<server address>`, with no console errors.
- [ ] The map draws, with no requests to other sites.
- [ ] `/sitemap.xml` lists 181 `/species/` URLs on **your** address. `/robots.txt` points to it.
- [ ] `/api/docs` and `/api/revalidate` return 404.
- [ ] Headers: a page has a `Content-Security-Policy` with a nonce (no HSTS on plain HTTP).
- [ ] About and Terms show your GitHub link; Privacy says "deleted after 14 days" and has the HTTP notice.
- [ ] Sign in at `/sign-in`. You land on `/admin`, and the species list shows 183 entries with thumbnails. On plain HTTP the cookies are `ww_session`, `ww_csrf` and `ww_device`, without the `__Host-` prefix.
- [ ] Run `scripts/rotate-logs.sh` once by hand: it prints "rotated at …".
- [ ] Run `scripts/backup.sh` once by hand (and check the off-host copy, if you set one).
- [ ] Record the deployment in `COMPLETED_TASKS.md`: date, commits, results.

## F. After launch
- [ ] First day: watch `./deploy/compose.sh logs -f api web nginx` for 5xx errors and unexpected 429s.
- [ ] Optional: HTTPS later, free with any host name (DEPLOYMENT "Without a domain"). Then raise HSTS to a year once it has worked for a while.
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
