# Deploy checklist: Wildward R1, first public launch

**Date:** 2026-12-14 · **Deployer:** the owner, with Claude Code · **Backend commit:** 62066e8 · **Frontend commit:** e7e719a

**Who:** the owner, or whoever runs the server for them. **What it is:** the steps and checks for the first public deployment, in order. The commands are in `docs/DEPLOYMENT.md`; this list says what must be true at each step, and what the 2026-12-14 rehearsal saw, so you know what a good result looks like.

**State on 2026-12-14: deployed** on the owner's VPS, port 4555 (COMPLETED_TASKS, D-093). **The same day, at the owner's request, the server's database was replaced by a copy of the development database (D-094), and the synthetic test species that came with it were removed (D-095). The 21 D-072 drafts were then published (D-096).** Left for the owner:
- change the admin password on `/admin/account`, because the development password now opens the live admin (section E);
- the first-day watch (F).

Before the deployment, all checks passed (backend tests, frontend e2e, `validate:catalogue`), and the stack was rehearsed locally:
- with the full catalogue (D-091);
- as a plain-HTTP site with no domain (D-092);
- with the exact commands of `VPS_GUIDE.md` on port 4555 (D-093).

**The owner answered section A on 2026-12-14:** the site is their resume and portfolio project, deployed on their own VPS by IP address, on port 4555. **For the owner's server, follow `VPS_GUIDE.md`,** which gives each command and its expected output. This list is for checking off.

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
- [x] D-092 committed and pushed to `main`: backend 62066e8, frontend e7e719a. CI passed in both repos (2026-12-14).
- [x] Deployed `main` on 2026-12-14: backend 62066e8, frontend e7e719a. Cloned with `git clone --branch main`, because the GitHub default branch is `develop`, which is behind (D-093).

## C. Server and settings
- [x] Linux host with Docker Engine and the Compose plugin: Ubuntu 24.04 x86_64, Docker 29.9.1, Compose v5.6.0. The server also runs other Docker projects; none was touched. Both repos sit side by side at the commits above.
- [x] Git and cron on the host. Node is not needed: `scripts/publish-drafts.mjs` runs inside the API container (DEPLOYMENT "Content", D-093).
- [x] **No domain (D-092), port 4555 (D-093):** visitors use `http://<server address>:4555`. Check that the port is free: `sudo ss -ltnp | grep ':4555 '` prints nothing.
- [x] `deploy/.env.prod` from the example, `chmod 600`, with (DEPLOYMENT "Without a domain"):
  - a unique `COMPOSE_PROJECT_NAME`
  - `SITE_URL=http://<server address>`, with `:<port>` unless the port is 80
  - `COOKIE_SECURE=false`: browsers drop Secure cookies on `http://`, and nobody could sign in
  - `HTTP_BIND=0.0.0.0` and `HTTP_PORT=4555`
  - `CONTACT_URL=https://github.com/Rustamovmu` (already in the example)
  - **new** secrets: `openssl rand -hex 24` for `POSTGRES_PASSWORD`, `openssl rand -hex 32` for `REVALIDATE_SECRET`. Never reuse a development value (OWNER_REVIEW question 8).
- [x] The firewall allows TCP 4555: the provider panel's firewall, if any, and `sudo ufw allow 4555/tcp` if ufw is active. Checked from outside: the site answers on 4555.
- [x] Two daily cron lines on the host, at midnight and 03:15 UTC, in the deploying user's crontab (empty before):
  - `scripts/rotate-logs.sh` (logs deleted after 14 days; DEPLOYMENT "Logs")
  - `scripts/backup.sh` (DEPLOYMENT "Backups"). Off-host copies (`BACKUP_COPY_TO`) are recommended but optional for a portfolio site.
- [x] Optional, before the build: the map's detailed dark basemap (about 58 MB) in the frontend's `public/basemap/`. Copy it from the Mac with `scp` (VPS_GUIDE step 4), or run `npm run basemap:fetch` where Node is available. Copied with `scp` (775 files).

## D. Deploy
Follow `VPS_GUIDE.md` (or DEPLOYMENT "First deployment", then "Content"). Expected results, from the rehearsals:
| Step | Good result |
|---|---|
| `./deploy/compose.sh up -d --build --wait` | db, api, web and nginx `healthy`; migrate `Exited (0)` |
| `curl -fsS http://127.0.0.1:$HTTP_PORT/api/v1/health/ready` | `{"status":"ok","postgis":"3.4 …"}` |
| `seed-regions.js`, `seed-vocab.js` | 177 countries, 29 marine areas; 21 habitats, 18 threats |
| `admin-create.js` | `admin created: <id>`. Use a new password that you use nowhere else: on plain HTTP it crosses the network unencrypted when you sign in. The dev admin's password was typed in a chat (COMPLETED_TASKS, 2026-11-26), so never reuse it. |
| imports, `--dry-run` then `--apply` (pilot, batch-1, batch-2, batch-3) | 3 + 40 + 40 + 100 species; a second `--apply` reports 0 changes |
| `publish-drafts.mjs --approve-media --skip=…`, with `WEB_ORIGIN` equal to `SITE_URL` | `published 181; images approved 181; failed 0`. Inside the API container it takes a few seconds. Through Nginx it may pause on 429 and retry; that is normal. |
| `validate-catalogue.js` | PASS: 181 species, 303 cited claims, 181 licensed images, no synthetic fixtures |

After the copy of the development database (D-094), the server failed one check, "No synthetic fixtures in production", because of 6 archived fixtures. They were removed the same day (D-095), and all six checks pass again.

## E. Check before announcing
Checked on 2026-12-14 from outside the server, over the internet, with curl and headless Chrome:
- [x] `/`, `/species`, `/map`, `/compare`, a profile (`/species/panthera-uncia`) and `/credits` load at `http://<server address>`, with no console errors.
- [x] The map draws, with no requests to other sites. It uses the self-hosted basemap.
- [x] `/sitemap.xml` lists 181 `/species/` URLs on **your** address. `/robots.txt` points to it.
- [x] `/api/docs` and `/api/revalidate` return 404.
- [x] Headers: a page has a `Content-Security-Policy` with a nonce (no HSTS on plain HTTP).
- [x] About and Terms show your GitHub link; Privacy says "deleted after 14 days" and has the HTTP notice.
- [x] Signing in works on plain HTTP. The owner signed in at `/sign-in` after the copy (D-094), and the session stayed in use for an hour. The cookies should be `ww_session`, `ww_csrf` and `ww_device`, without the `__Host-` prefix.
- [ ] **Owner:** change the admin password on `/admin/account`. The development admin came with the copy (D-094), and its password was typed in a chat (COMPLETED_TASKS, 2026-11-26). If you cannot sign in, make a one-time link instead: `./deploy/compose.sh exec api node dist/cli/staff-link.js <your email>`.
- [x] Run `scripts/rotate-logs.sh` once by hand: it prints "rotated at …".
- [x] Run `scripts/backup.sh` once by hand (and check the off-host copy, if you set one). No off-host copy is set.
- [x] Record the deployment in `COMPLETED_TASKS.md`: date, commits, results.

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
