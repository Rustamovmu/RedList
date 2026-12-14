# Completed tasks

## 2026-12-14: My deploy key removed from the server (owner request, no milestone)

The owner asked: "remove your ssh key from the server".
- **On the server:** I removed the key's line from the deploying user's `authorized_keys`, matching the key itself, not just its comment.
  - The owner's own key stays.
  - The new file replaced the old one in a single rename and kept its permissions (`600`).
  - The script refused to change anything unless exactly one line held the key.
- **Checked:** a new connection with the key is refused ("Permission denied").
- **On the Mac:** I deleted the key pair and my connection helper.
- **From now on,** server work needs the owner's own SSH session.

## 2026-12-14: The 21 D-072 drafts published on the server (owner request, no milestone; D-096)

The owner asked me to "publish the 21 drafts yourself". This changed the server only: no code changed.

**What I did, on the server:**
- **First attempt:**
  - The preconditions held: the newest revision of all 21 was an Import CLI draft.
  - `scripts/backup.sh` ran, with checksums OK. This backup is the rollback point.
  - A temporary admin was created. Then the script stopped: `| head -n 1` cut off the account command's output, and under `pipefail` the broken pipe stopped the script. Reproduced locally: exit 141.
  - The trap closed the account. Nothing was published.
- **Second run,** with the bug fixed and a new temporary account:
  - the publish script was copied into the API container before the account was created;
  - the dry run listed exactly the 21;
  - the real run printed `published 21; images approved 0; failed 0`;
  - the account was closed: disabled, password removed, no open sessions and no remembered browsers;
  - my helper files were removed.

**Results:**
| Check | Result |
|---|---|
| The 21 species | Live at their newest version (v3). |
| Still drafts | Only the owner's three of 2026-11-20: `ambystoma-mexicanum` v2, `eretmochelys-imbricata` v2 and `panthera-uncia` v3. |
| `validate-catalogue.js` | **PASS**, all six checks. |
| From the Mac | The API now gives "Great sturgeon" for *Huso huso*, "Red panda" for *Ailurus fulgens* and "Emperor penguin" for *Aptenodytes forsteri*. The public *Huso huso* page shows the new name. The sitemap lists 181 species. |
| Temporary accounts | Both are disabled and have no password. |
| Other projects | Their 11 containers were identical before and after. |

## 2026-12-14: The synthetic test species removed from the server (owner request, no milestone; D-095)

After the database copy (D-094), the owner asked me to "remove the test species". The server only: no code changed, and the development database keeps its fixtures.

**What I did:**
1. **Inventory, read-only,** on a restore of the server's newest backup: everything tied to the six `fictus-*` species.
   - 6 archived species, 7 published revisions, and 57 content rows: names, environments, assessments, estimates, regions, habitats, threats and citations.
   - 6 fixture identifiers, 2 synthetic sources, and 3 `fx-` habitats and 3 `fx-` threats used by nothing else.
   - No images, organizations, support links, ranges or import records.
   - No other species or revision refers to them.
   - The media volume holds exactly the 707 files the database lists.
2. **The removal, one SQL transaction** (D-095), on that restore first:
   - the row counts changed exactly as the inventory predicted, and 15 tables stayed the same;
   - a second run refused ("expected the 6 archived test species, found 0") and changed nothing;
   - `validate:catalogue` with `NODE_ENV=production` passed all six checks.
3. **On the server:**
   - the same read-only inventory matched the copy row for row;
   - `scripts/backup.sh` ran, with checksums OK: the rollback point;
   - then the removal ran. Its output and every count change were identical to the rehearsal.
4. **Removed afterwards:** my helper files on the server, and the rehearsal database and the downloaded backup on the Mac.

**Results on the server:**
| Check | Result |
|---|---|
| Row counts | species 189 → 183; revisions 256 → 249; their content rows −57; identifiers −6; sources −2; habitats and threats −3 each; audit events +8 (one per deleted species and source). The other 15 tables are unchanged. |
| `validate-catalogue.js` | **PASS**, all six checks: 181 species, 303 claims, 181 images, 16290 compare pairs, no synthetic fixtures. |
| Public site, from the Mac | `/`, `/species`, two profiles, `/map`, `/compare`, `/about`, `/support`, `/sources`, `/credits`, `/sign-in`, `/sitemap.xml`, health and filters: 200. A profile image: 200 `image/webp`. |
| The live catalogue | 181 species in the sitemap and in the species list, as before. No test codes in the filters, no synthetic sources, and the test species' pages still return 404. |
| Other projects | Their 11 containers were identical before and after: same start times, no restarts. The Wildward stack was not restarted. |

**Kept, by design:**
- the 40 earlier audit entries about these species;
- the "Fixture loader" (no password) and "Walkthrough admin" (disabled) accounts. The append-only log references them, so they cannot be deleted, and neither can sign in.

## 2026-12-14: The server gets a copy of the development database (owner request, no milestone; D-094)

The owner asked to "prepare a new database for the deployed application, and move all of the things, sessions on the database to the new one". I told them what would come along and what the server would lose (D-094), and they chose "Copy Mac DB to server". No code changed.

**What I did:**
- **On the Mac,** in a temporary database `wild_transfer` in the local Docker PostgreSQL 16 (port 5433):
  - built it with `npm run db:migrate`;
  - filled it with development's data:
    - `pg_dump` 18 with `--data-only --disable-triggers --no-owner --no-privileges`, without `spatial_ref_sys` and the `drizzle` schema;
    - the lines version 16 rejects removed with `sed`;
    - loaded in one transaction (`psql -1 -v ON_ERROR_STOP=1`);
  - checked: all 29 tables had development's row counts;
  - wrote the copy in the backup layout:
    - `pg_dump` 16 `--format=custom` into `db.dump`;
    - the media folder into `media.tar.gz`;
    - a MANIFEST with counts and sha256 sums.
- **Upload:** `scp` into the server's backups folder. The sha256 sums matched there.
- **On the server:**
  - `scripts/backup.sh`, as the rollback point: 181 published, 2 staff users, 707 image files;
  - `scripts/restore.sh <copy> --yes`: sums OK, database recreated, media replaced, services healthy.
- **Afterwards:**
  - another `scripts/backup.sh`: checksums OK;
  - deleted the uploaded copy and my helper scripts on the server;
  - deleted the transfer files and the `wild_transfer` database on the Mac.

**Checks:**
| Check | Result |
|---|---|
| Row counts, server against development | Identical, except audit events, staff devices and staff sessions: one more each, from the owner's sign-in right after the restore. |
| That sign-in | The owner's admin, from the same address as my SSH session, in Chrome on a Mac. The five failed attempts before it came before the copy, when the server still had its own admin. No other address tried to sign in or opened a staff route. |
| Public pages | `/`, `/species`, `/map`, `/compare`, `/about`, `/support`, `/sources`, `/credits`, `/methodology`, `/sign-in`, `/sitemap.xml` and a profile with its images: 200. |
| Public species | 181: exactly the catalogue minus the two archived in D-046. |
| Fixtures and archived species | `fictus-exemplaris`, `fictus-walkthrough`, `acropora-palmata` and `dryococelus-australis` return 404. The sitemap, species search, filters, sources and credits show no test data. |
| `validate-catalogue.js` | **FAIL**, one check: "No synthetic fixtures in production", for the 6 archived fixtures. The other five pass (181 species, 303 claims, 181 images). |
| Other projects | Their 11 containers were all started on 7 December or earlier, with no restarts. |
| The stack | db, api, web and nginx healthy; migrate exited 0. |

**Staff accounts now:**
- the owner's development admin, with a password;
- a walkthrough admin, disabled on 2026-11-20;
- "Fixture loader" and "Import CLI", both without a password.

**Not repeated after the copy:** the headless Chrome check. Only data changed, not code.

**Left for the owner:**
- **Change the admin password on `/admin/account`.** The development password, typed in a chat on 2026-11-26, now opens the live admin.
- **Publish the 21 D-072 drafts** when you want the newer text live: D-072's `--only=` list, run inside the API container (D-093). *Done the same day, at the owner's request (D-096).*
- **Decide on the six fixtures:** keep them archived and accept the failing check, or remove them from the server. *Done the same day: removed (D-095).*
- **Roll back if you want to:** run `scripts/restore.sh` with the backup taken just before the copy.

## 2026-12-14: Deployed on the owner's VPS, port 4555 (owner request, no milestone; D-093)

The owner ran VPS_GUIDE steps 1–8 in their own SSH session:
- cloned `main`: backend 62066e8, frontend e7e719a;
- copied the basemap with `scp`;
- wrote `deploy/.env.prod`;
- built and started the stack, and loaded the reference data.

They then asked me to finish it myself, "but do not touch other projects". I connected with a separate deploy key that the owner added on the server. It is limited (`restrict`) and expires on 2026-12-21.

**The server:**
- shared Ubuntu 24.04 x86_64, with 2 CPUs, 7.8 GB of memory and 24 GB of disk free;
- Docker 29.9.1 and Compose v5.6.0;
- other Docker projects already running.

A read-only check came first. Port 4555 was used only by this stack, and the deploying user's crontab was empty.

**What I did, only in `~/wildward` and in the compose project `wildward`:**
- **Step 9, the admin account,** for the owner's email.
  - It got a random password: made on the server, never printed, kept only in a file that user alone could read, and deleted right after publishing.
  - The owner sets their own password with a one-time link they print in their own terminal (`staff-link.js`). It never passes through the chat.
- **Step 10, imports:** 3, 40, 40 and 100 species, with the same change counts as the rehearsal.
- **Step 11, publish inside the API container:** `published 181; images approved 181; failed 0`.
- **Step 12, `validate-catalogue`:** PASS (181 species, 303 cited claims, 181 licensed images, no fixtures).
- **Step 14:**
  - `rotate-logs.sh` ran;
  - `backup.sh` ran: 181 published, 707 image files, in `~/wildward/backups`;
  - two cron lines, at midnight and 03:15 UTC.
- **Removed afterwards:** my step scripts, the password file, and the copy of `publish-drafts.mjs` in the container.

**Checks from outside the server (the Mac, over the internet):**
- **These pages return 200:**
  - `/`, `/species`, `/species/panthera-uncia`, `/map`, `/compare`, `/about`, `/privacy`, `/terms`, `/credits`, `/sign-in`;
  - `/sitemap.xml` and `/robots.txt`;
  - the health check.
- **Hidden routes:** `/api/docs` and `/api/revalidate` (GET and POST) return 404.
- **Sitemap:** it lists 181 species on the site's address, and `robots.txt` points to it.
- **Headers:** the CSP has a nonce. COOP and HSTS are absent, as intended on plain HTTP.
- **Headless Chrome:**
  - no console errors;
  - no requests to other sites;
  - the map draws from the self-hosted basemap (200 and 206 responses);
  - every image loads after scrolling, and the 11 band pictures each return 200;
  - Privacy shows "deleted after 14 days" and the HTTP notice;
  - About and Terms link to the owner's GitHub.
- **Other projects:** the before and after snapshots match.
  - The same containers, with the same uptimes: none was restarted.
  - The same networks, volumes and listening ports.

**Staff accounts:** there are two. One is the owner's admin. The other is "Import CLI", an editor with no password that the import creates as the author of the drafts. It cannot sign in.

**Found:** a script piped into `ssh host 'bash -s'` stops after its first `docker compose exec`. The exec reads the rest of the script from stdin.
- Only the vocabulary seed had run, and it is idempotent; I checked that nothing else had happened.
- I then uploaded the scripts to the server and ran them with stdin from `/dev/null`.

**Left for the owner:**
- Set the admin password with the one-time link, sign in, and check `/admin` and the plain-HTTP cookies (DEPLOY_CHECKLIST E).
- Watch the logs on the first day (F).
- Remove the deploy key when it is no longer needed, or let it expire. *Removed the same day, at the owner's request.*

## 2026-12-14: A step-by-step guide for deploying to the owner's VPS on port 4555 (owner request, no milestone; D-093)

The owner is logged in to their VPS and asked for port 4555 and a step-by-step guide that they run themselves. I did not connect to the server.

**What changed (docs only):**
- **New `docs/launch/VPS_GUIDE.md`:**
  - 14 steps, from checking the server to the cron lines;
  - for each step, what it does and the output the rehearsal printed;
  - updating, everyday commands and troubleshooting.
- **`docs/DEPLOYMENT.md`:**
  - "Content" now shows publishing from inside the API container, so the host needs no Node.
  - "Without a domain" names the owner's port and the guide.
- **`docs/launch/DEPLOY_CHECKLIST.md`:**
  - the D-092 commits ticked;
  - deploy from `main`;
  - Node no longer needed;
  - port 4555 and its firewall rule;
  - the basemap copied by `scp`;
  - the guide referenced.
- **Other docs:** D-093 in `docs/DECISIONS.md`; the guide added to the `docs/launch/` row of `docs/ARCHITECTURE.md`.

**Found while preparing it:** on GitHub, the default branch of both repos is `develop` (87c5ae3 / 8d4bf58), which is behind `main` (62066e8 / e7e719a). The guide clones with `--branch main`.

**Commands run, with results.** The guide's exact commands ran on a local throwaway project, `wildward-rehearsal`: port 4555 bound to 127.0.0.1, the plain-HTTP settings, `COOKIE_SECURE=false`.
- **`./deploy/compose.sh up -d --build --wait`:** pass. db, api, web and nginx healthy; migrate `Exited (0)`; `/api/v1/health/ready` returned `{"status":"ok","postgis":"3.4 …"}`.
- **`seed-regions.js` and `seed-vocab.js`:** 177 countries and 29 marine areas; 21 habitats and 18 threats.
- **`admin-create.js`,** with `-e ADMIN_PASSWORD` passed from the shell: admin created.
- **Imports, dry run then apply:** 3, 40, 40 and 100 species.
- **`publish-drafts.mjs` inside the API container:** dry run fine; then `published 181; images approved 181; failed 0` in 4 s.
- **`validate-catalogue.js`:** PASS (181 species, 303 cited claims, 181 licensed images).
- **`scripts/rotate-logs.sh`:** rotated.
- **`scripts/backup.sh`:** done; `species_published=181`; 82 MB.
- **Pages through Nginx on 4555:** `/`, `/species`, `/species/panthera-uncia`, `/map`, `/about`, `/sign-in` and `/sitemap.xml` returned 200. The sitemap lists 181 species on the 4555 origin.
- **Sizes, for the guide's disk estimate:**
  - images: api 637 MB, web 569 MB, postgis 887 MB, nginx 93 MB;
  - database 27 MB;
  - media 70 MB.
- **Removed afterwards:**
  - the stack and its volumes (`down -v` on the rehearsal project only);
  - both built images;
  - `deploy/.env.rehearsal`, the scratch password and the backup.
- **Not re-run:** typecheck, lint, tests and e2e, because no code changed. They last passed on 62066e8 / e7e719a, in CI.

**Known gaps:**
- **Not deployed yet.** The server's system, memory, disk and firewall are unknown; the guide's step 1 checks them.
- **Images built only on arm64.** The rehearsal ran on arm64 macOS. The production images have not been built on an x86_64 host; CI builds the apps there, not the images.
- **Plain-HTTP sign-in on a real address** was checked in the D-092 rehearsal, not in this one. This rehearsal used 127.0.0.1, which Chrome treats as secure.

## 2026-12-14: The owner's launch decisions: GitHub as operator, 14-day logs, plain HTTP on the owner's server by IP (owner request, no milestone; D-092)

The owner answered OWNER_REVIEW: the site is their resume and portfolio project, nobody else uses it, and they want it deployed on their VPS with no domain. Decisions as recorded in D-092:
- the eight pictures they supplied launch as they are;
- privacy, terms and support criteria approved;
- their GitHub profile as operator and contact;
- logs kept 14 days;
- no error or takedown process;
- all content launches as it is.

The previous task's changes (D-091) were committed and pushed by the owner (backend 87c5ae3, frontend 8d4bf58), and CI passed on `develop` and `main` in both repos (checked through the GitHub API). **Not deployed yet:** that needs access to the server (below).

**Frontend:**
- `src/lib/site.ts`:
  - `OPERATOR`: the owner's GitHub profile.
  - `PLAIN_HTTP`: an `http://` site origin other than loopback.
- `src/app/about/page.tsx`, `src/app/terms/page.tsx`: name the operator. Terms' photo paragraph now covers species photographs only, and says the owner's eight pictures have no recorded licence and are not offered for reuse.
- `src/app/privacy/page.tsx`: logs are deleted after 14 days; on plain HTTP, a notice that passwords travel unencrypted.
- `src/components/account/SignUpForm.tsx`: the same notice in the password hint, on plain HTTP only.
- `src/components/map/MapExplorer.tsx`: without a secure context, "Near me" says that browsers share a location only with HTTPS sites. Before, it reported "No location was shared".
- `src/app/admin/staff/page.tsx`: without the clipboard API (plain HTTP), "Copy link" selects the link and says to press ⌘C or Ctrl+C. Before, it threw.
- `next.config.ts`: no `Cross-Origin-Opener-Policy` on a plain-HTTP origin. Browsers ignore it there and logged an error on every page.

**Backend:**
- `deploy/nginx/logs.conf` (new, included by `http.conf` and both `https.conf` servers): request and error logs go to `/var/log/wildward` in a new `nginx_logs` volume, not to Docker's log.
- `scripts/rotate-logs.sh` (new): daily from cron. It starts new files and deletes rotated ones last written more than 13 days ago, less an hour of slack, so no line is kept longer than 14 days.
- `deploy/.env.prod.example`: the settings for a site with no domain; `CONTACT_URL` filled with the GitHub profile.

**Docs:**
- DECISIONS D-092.
- `OWNER_REVIEW` (every item answered, signed off), `DEPLOY_CHECKLIST` (section A answered; settings and checks for plain HTTP), `DATA_SOURCES` (the eight pictures stay **pending**: launched by decision, licence unknown).
- `DEPLOYMENT` ("Without a domain" and "Logs" sections, volumes, shared-VPS note), ARCHITECTURE, AGENTS.md and README (`rotate-logs.sh`).
- The memory note on the owner's free-and-legal rule now records this exception.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck`, `npm run lint` (after each change) | pass, pass (0 warnings) |
| frontend `npm run test:e2e` after the text and HTTP changes | **103 passed, 5 skipped**, 0 failed |
| frontend `npm run test:e2e` after the `next.config.ts` change | **103 passed, 5 skipped**, 0 failed |
| backend `npm run lint`; `bash -n scripts/rotate-logs.sh` | pass; pass |

**Plain-HTTP rehearsal.**
- **Setup:** throwaway project `wildward-rehearsal`; `SITE_URL=http://wildward.test:8088`, `COOKIE_SECURE=false`, Nginx bound to 127.0.0.1. Chrome mapped `wildward.test` to 127.0.0.1 (`--host-resolver-rules`). The origin is then not secure, as for a server reached by its IP address, but nothing left this Mac.
- **Content:** regions, vocab, an admin and the pilot catalogue, published with `publish-drafts.mjs` from a folder with no `.env`: published 3, failed 0.
- **Teardown:** the stack, its volumes, both images and the env file were removed afterwards.

| Check | Result |
|---|---|
| `window.isSecureContext` | `false` (the rehearsal matches plain HTTP by IP) |
| About, Terms, Privacy | GitHub link as operator (About, Terms) and contact (About, Privacy); "deleted after 14 days"; the plain-HTTP notice; "not offered for reuse" for the owner's pictures |
| console on `/`, `/map`, sign-up, staff pages | first run: one COOP error on every page; after the `next.config.ts` change and a web rebuild: **none**, and no COOP header is sent |
| "Near me" | shows the HTTPS message |
| visitor sign-up, then `/account` | lands on `/`; cookies `ww_account` (HttpOnly) and `ww_account_csrf`, no Secure flag; `/account` shows the name |
| staff sign-in | lands on `/admin`; `ww_session`, `ww_csrf`, `ww_device`. On `/admin`, 3 species and 3 of 3 thumbnails. (A first check counted the list before it had loaded.) |
| staff invite, then "Copy link" | the link field is focused and fully selected; the "press ⌘C or Ctrl+C" message shows |
| Nginx logs | 677 request lines in `/var/log/wildward/access.log`; **0** request lines in `docker compose logs nginx` (start-up notices only) |
| `scripts/rotate-logs.sh`, with planted rotated files aged 15, 13½ and 12 days | access and error logs moved to dated files, Nginx reopened them, and a new request went to a fresh `access.log`. Deleted: the 15- and 13½-day files. Kept: the 12-day file |
| `backup.sh` → `down -v` → `up` → `restore.sh --yes` (the compose file changed) | every count equal to the manifest (3 published, 12 WebP files); profile 200; `validate-catalogue` PASS |

**Known gaps:**
- Not deployed: the agent has no access to the owner's VPS.
- The plain-HTTP site shows "Not secure", and sign-in passwords cross the network unencrypted (D-092).
- The rehearsal ran on macOS arm64, not on the VPS.
- `rotate-logs.sh` deletes nothing unless cron runs it every day.

## 2026-12-14: Deployment preparation: full gate, production rehearsal with the full catalogue, five fixes (owner request, no milestone; D-091)

The owner asked for the application to be prepared for deployment. **Nothing was deployed publicly** (PLAN §12). The production stack was last rehearsed in M5 (43 species, before D-057 to D-090). This task re-ran every check, then rehearsed a first deployment of today's code with the full catalogue on a throwaway local stack. Five problems were found and fixed. The launch-day checklist is new.

**Backend:**
- `deploy/nginx/locations.conf`:
  - The sign-in limit (10 per minute, burst 10) now covers `auth/sign-in`, `account/sign-up`, `staff/auth/login` and `staff/auth/link/check|redeem`. Before, it covered only `staff/auth/login`, which the web app has not called since D-066.
  - Staff image previews (`GET /api/v1/staff/media/<id>/preview/<w>.webp`) are exempt from the API rate limit, like public images.
- `deploy/docker-compose.prod.yml`: every service logs to `json-file`, capped at 3 × 10 MB (`x-logging` anchor).
- `scripts/publish-drafts.mjs`:
  - works without a `.env`: takes `API_URL`, `WEB_ORIGIN` and `ADMIN_EMAIL` from the environment, and stops with a clear message if the origin or email is missing;
  - retries on 429 with a backoff, except for the sign-in itself;
  - new `--skip=slug,…` option.

**Frontend:**
- `src/app/sitemap.ts`: rendered per request (`dynamic = 'force-dynamic'`, was `revalidate = 3600`).
- `e2e/pages.spec.ts`: the sitemap test checks that no `x-nextjs-cache` header is sent.

**Docs:**
- DECISIONS D-091.
- New `docs/launch/DEPLOY_CHECKLIST.md`.
- DEPLOYMENT:
  - the first catalogue load on a server;
  - rate limits and logs;
  - the `COOKIE_SECURE` note;
  - rehearsal dates;
  - the CI line (it has run on GitHub; the last runs passed).
- ARCHITECTURE, README (scripts line), OWNER_REVIEW question 2 (logs are capped by size, but the retention period is still open).

**What the rehearsal found:**
| Problem | Seen | Fix |
|---|---|---|
| Nginx's sign-in limit missed every sign-in route the web app uses | config review against D-066 | regex location shared by the five routes |
| Staff species list lost thumbnails | `/admin` with 181 species: 125 previews 200, **56 × 429** | previews exempt; after the fix 181 × 200, anonymous still 401 |
| Publish script could not load a catalogue through Nginx | first run: published 31, **150 failed with 429** | retry on 429; the second run published the other 150, failed 0 |
| Publish script needed a `.env` | read `../.env` unconditionally | optional; environment variables |
| Sitemap without species after each new container | right after the restore: **0** species URLs (181 before), `x-nextjs-cache: HIT` | per-request sitemap; after rebuilding the web image and recreating it, 181 straight away |

**Commands run, with results.** Backend tests and e2e ran on Docker's PostGIS (port 5433, `npm run db:up`). Docker Desktop 29.9.3 was not running and was started for this task.
| Command | Result |
|---|---|
| backend `npm run typecheck`, `lint`, `npm test -- --runInBand`, `build` | pass, pass, **307/307** (20 suites), pass |
| backend `npm run openapi:export` | no drift in `openapi.json` |
| frontend `npm run typecheck`, `lint`, `contracts:generate` | pass, pass (0 warnings), no drift |
| frontend `npm run test:e2e` (before the sitemap change) | **103 passed, 5 skipped**, 0 failed |
| sitemap e2e test with the old `revalidate = 3600` put back for one run | fails as intended, on desktop and 360 px (`x-nextjs-cache` received `"HIT"`) |
| frontend `typecheck`, `lint`, `test:e2e` (after the change) | pass, pass, **103 passed, 5 skipped**, 0 failed |
| backend `npm run lint` after the script and config changes | pass |
| `node --check scripts/publish-drafts.mjs` | pass |
| `npx eslint scripts/publish-drafts.mjs` (outside the lint scope) | 22 `no-undef` on Node globals (`process`, `console`, `fetch`, `setTimeout`); 18 of the same kind at HEAD |

**Production rehearsal.**
- **Setup:** project `wildward-rehearsal` on `127.0.0.1:8088`, `COOKIE_SECURE=true`, random secrets never printed, built from the working copies (backend 8758f1f, frontend 8ccb5b9, plus this task's changes).
- **Browser checks:** installed Chrome, through Playwright.
- **Teardown:** the stack, its volumes, both images and `deploy/.env.rehearsal` were removed afterwards.

| Step | Result |
|---|---|
| `compose.sh build`, then `up -d --wait` | api 637 MB, web 569 MB. db, api, web and nginx healthy; migrate exited 0 |
| `nginx -t`; container log settings | syntax ok; `json-file`, `max-size` 10m, `max-file` 3 on every service |
| networks and users | `db_net` and `app_net` internal; web cannot resolve `db`; db has no DNS out; only nginx publishes a port (127.0.0.1:8088); api and web run as `node` |
| `seed-regions.js`, `seed-vocab.js`, `admin-create.js` in the container | 177 countries + 29 marine areas; 21 habitats, 18 threats; admin created |
| `import.js` with `--dry-run`, then `--apply`, for pilot, batch-1, batch-2 and batch-3 | dry runs: 45, 760, 740 and 1,850 changes. Applies: 45, 759, 740 and 1,850 (batch-1 shares one change with pilot). 183 species. A second `--apply` of each file: **0 changes** |
| `publish-drafts.mjs --approve-media --skip=acropora-palmata,dryococelus-australis`, run from the host through Nginx from a folder with no `.env` | see the table above; a missing `WEB_ORIGIN` exits 1 with the message |
| `validate-catalogue.js` | **PASS**: 181 species, 303 cited numeric claims, 181 licensed images, 16,290 compare pairs, no synthetic fixtures |
| HTTP through Nginx | the public pages answer 200; `/admin` 307 for an anonymous visitor; `/api/docs` and `/api/revalidate` 404. Page CSP with nonce, API deny-all CSP, `nosniff`, `X-Frame-Options`, COOP |
| basemap and assets | `world.pmtiles` (45 MB): `HEAD` 200, every `GET` a 206 range. Fonts, sprites, the MapLibre worker, band animals and heroes 200. Natural Earth basemap gzip: 573,248 → 198,320 bytes |
| browser: `/` (1440 px and 360 px), `/map`, a profile, compare, `/credits` | no console errors, no requests to other hosts, no horizontal overflow, 0 broken images, globe canvas present, map loads the basemap by range requests |
| browser: visitor sign-up, then `/account` | lands on `/`; cookies `__Host-ww_account` (Secure, HttpOnly) and `__Host-ww_account_csrf` (Secure); `/account` shows the name |
| browser: staff sign-in on `/sign-in` | lands on `/admin`; `__Host-ww_session`, `__Host-ww_csrf`, `__Host-ww_device`; 183 species listed (181 published + the 2 skipped drafts) |
| sign-in limit: 16 sign-ins, one email | 5 × 401, then 429 (not labelled by source; the per-email lockout after 5 failures fits). After that, sign-up, `link/check`, `link/redeem` and `staff/auth/login` got 429 **from Nginx**, while `GET /species` stayed 200 |
| sign-in limit: 15 sign-ins, a new email each, after 65 s | 7 × 401 and 4 × 429 from the API (its per-address budget, partly spent by earlier checks), then 4 × 429 from Nginx from the 12th request on |
| `scripts/backup.sh` | 2.8 s; `db.dump` 1.2 MB, `media.tar.gz` 71 MB. Manifest: 181 published, 183 revisions, 181 media, 206 regions, 2 staff users (the admin and the importer's account, which has no password), 2,067 audit events, 707 WebP files |
| `compose.sh down -v`, then `up -d --wait` | volumes removed; 0 species; the snow leopard profile 404 |
| `restore.sh <dir>` without `--yes` | refused, exit 2 |
| `restore.sh <dir> --yes` | 30 s; every count equals the manifest |
| after the restore | `validate-catalogue` PASS; photos 200 `image/webp`; browser pass clean, including staff sign-in; sitemap: see the table above |
| a first deployment from an empty stack, following DEPLOYMENT "First deployment" and "Content" with the final code | all healthy; imports as above; **published 181; images approved 181; failed 0** in 26 s; `validate-catalogue` PASS; sitemap 181 species |

**Known gaps:**
- Not deployed. The owner's blockers are in DEPLOY_CHECKLIST section A: authorization, the six unlicensed owner-supplied pictures, policy texts, operator and contact, the open questions, and content accepted for launch.
- TLS has still not served real traffic.
- The rehearsal ran on macOS arm64 (Docker Desktop), not on a Linux amd64 server. The base images are multi-arch, but an amd64 build was not tried.
- No load test.
- CI does not build the production images or run this stack.
- No external uptime monitoring.
- Each `develop` is 2 commits ahead of GitHub, plus this task's changes, so CI has not run on them yet.

## 2026-12-14: Unused-code and duplicate-code cleanup (owner request, no milestone)

The owner asked for knip (unused files, exports and dependencies) and jscpd (copy-paste) to be run over both repos as a report, then for four of the findings to be fixed. Neither tool was added to `package.json`; both ran once through `npx` (knip 6.56.0, jscpd 5.4.3).

**Backend:**
- `package.json`: `multer` added to the dependencies at the version `@nestjs/platform-express` pins (2.5.0). `src/media/media.controller.ts` imports it, and before this it was installed only as Nest's own dependency. `express` added to the devDependencies (5.2.1, also Nest's version), for `test/unit/security-headers.spec.ts`. `@nestjs/testing` removed: nothing imported it. `package-lock.json` changes only for these three.
- `src/common/json.ts`: new `canon` (canonical JSON: keys sorted, null and undefined dropped). `src/import/importer.ts` and `src/import/status-check.ts` each had an identical copy, and both now import it. Each file keeps its own `str`, unchanged (the importer's still falls back to `'null'`).
- `test/integration/publication.spec.ts`: uses `test/workflow.ts` (`content`, `save`, `submit`, `publish`, `newDraft`, `createSpecies`, `saveAndPublish`) instead of its own copies of them. The M1 suite was written before the M4 helpers. `publishedSpecies` now returns the published revision, not the saved draft (same `id` and `speciesId`). The self-review test's species is created by `createSpecies`, so its scientific name and identifier changed (still synthetic).

**Frontend:**
- `src/lib/iucn.ts`: `isThreatened` removed (used nowhere).
- `src/components/ui/testimonial-globe.tsx`: the `export default` removed; `SpeciesGlobe` imports the named export.
- `src/components/ui/scroll-cards.tsx` (owner's follow-up): the kit's unused `TOP_VALUES` constant and the `i` prop that `Card` never read are removed. These caused the 2 lint warnings that earlier entries mention. The map index still gives each card its `key`.

**Docs:** ARCHITECTURE (`common` row).

**Report findings left as they are:**
- knip: about 40 exports (26 + 3 types in the backend, 8 + 2 types in the frontend) are used only inside their own file. Dropping their `export` keyword is optional and was not done.
- knip false positives: `scripts/publish-drafts.mjs` (run by hand with `node`); `@nestjs/schematics` (named in `nest-cli.json`, needed only for `nest generate`); `_ContractAnchor` in the frontend's `iucn.ts` (ties the file to the generated contract on purpose).
- jscpd: 1.3% duplicated lines in each repo before the fixes. The remaining clones (12 backend, 20 frontend) are CLI error-handling boilerplate, test setup and small form or admin-page patterns that share code without being worth merging.

**Commands run, with results** (backend tests on Postgres.app `wild_test` through a scratchpad Jest config, because `.env.test` points at Docker's 5433, which was not running; the repo's `.env.test` was not changed):
| Command | Result |
|---|---|
| `npx knip`, `npx jscpd` in both repos (report only, before the fixes) | backend: 1 unused file, 1 unused devDependency, 3 unlisted dependencies, 29 unused exports, 16 clones; frontend: 13 unused exports, 1 duplicate export, 20 clones |
| backend: `npm run typecheck` | pass |
| backend: `npm run lint` | pass |
| backend: `npx jest --runInBand` (full suite) | **307/307 pass**, 20 suites |
| backend: `npm run build` | pass |
| frontend: `npm run typecheck` | pass |
| frontend: `npm run lint` | pass (the 2 existing warnings in `scroll-cards.tsx`) |
| frontend: `npm run build` | pass |
| frontend, after the `scroll-cards.tsx` change: `npm run typecheck`, `npm run lint`, `npm run build` | pass; lint now reports **0 warnings** |
| `npx knip`, `npx jscpd` again (after) | backend: the dependency findings are gone; 12 clones (the `canon` copy and the three publication-test copies are gone). Frontend: `isThreatened` and the duplicate export are gone |

**Known gaps:**
- The frontend e2e suite was not run. The only frontend changes remove code that nothing used, and typecheck and the production build pass.

## 2026-12-14: The owner's eagle, frog and butterfly in the threatened band (owner request, no milestone; D-090)

**Frontend:**
- `public/band-animals/bird.webp`, `amphibian.webp`, `insect.webp`: cut-outs of the three photos the owner sent (bald eagle, lemur leaf frog, emerald swallowtail), made with Apple Vision on the owner's Mac, trimmed, at most 640 × 240, WebP with transparency (19–23 KB each).
- `src/lib/band-animals.ts`: `BandAnimal` is a Commons photo (author, licence, source) or an owner-supplied photo (`supplied: 'owner'`, nothing recorded). New names, species and sizes for bird, amphibian and insect.
- `src/app/credits/page.tsx`: owner-supplied animals read "Supplied by the site's owner · Author, licence and source not recorded · Background removed, resized", with no links. The section's introduction no longer says that every animal is from Commons.
- `e2e/pages.spec.ts`: the band test also checks the bald eagle's row on /credits.

**Docs:** DECISIONS D-090; launch/OWNER_REVIEW item 14 (launch blocker); DATA_SOURCES (band animals rows); ARCHITECTURE (home row).

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend: `npm run typecheck` | pass |
| frontend: `npm run lint` | pass (the 2 existing warnings in `scroll-cards.tsx`) |
| frontend: `npx playwright test e2e/pages.spec.ts e2e/a11y-extra.spec.ts e2e/footer.spec.ts e2e/release.spec.ts` (`E2E_DATABASE_URL` → Postgres.app `wild_e2e`; includes the production build) | **39 passed, 3 skipped** (viewport-specific tests) |
| Dev site at 1512 × 1000 and 360 × 800 (Playwright, installed Chrome) | new silhouettes at rest; eagle, frog and swallowtail build up on hover with their names; link names end "Pictured: Bald eagle." and so on; no horizontal overflow; no console errors; /credits lists the three as not recorded |

**Known gaps:**
- The three photos have no known author, licence or source: a launch blocker (OWNER_REVIEW item 14).
- The rest of the e2e suite was not run.
- On hover the name label covers part of the frog's head and the swallowtail's right wing (as it does the coral's tips).

## 2026-12-13: "Where they live" shows the oceanic whitetip (owner request, no milestone; D-089)

**Frontend:**
- `src/app/page.tsx`: `PLACES_SPECIES` (the oceanic whitetip) is the "Where they live" photo when it is free. `photoPicker` takes its preferences in order (`...wants`), so the section falls back to any marine species (the D-087 rule).

**Docs:** DECISIONS D-089.

**Searched for a better European sea sturgeon photo, none found:**
- Wikimedia Commons, categories "Acipenser sturio" and "Acipenser sturio in zoos", via the API, licences read there.
- iNaturalist API: no CC0, CC BY or CC BY-SA photo.
- D-089 lists what exists. Nothing was downloaded into `catalogue/media`, and the catalogue JSON and database are unchanged.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend: `npm run typecheck` | pass |
| frontend: `npm run lint` | pass (the 2 existing warnings in `scroll-cards.tsx`) |
| Dev site at 1512 × 860 (Playwright, installed Chrome) | "Where they live" shows the oceanic whitetip, filling its 4:3 frame; the sturgeon's photo and links appear nowhere on the home page; the other sections keep their species; no console errors |

**Known gaps:**
- The e2e suite was not run.
- The sturgeon's profile still has the murky photo. The only other live-animal photo (the aquarium one in D-089) awaits the owner's decision.

## 2026-12-13: Every photo on the home page fills its frame (owner request, no milestone; D-087)

**Frontend:**
- `src/lib/media.ts`: `fillsFrame(photo, frame)`, true when the photo's shape is within 1/12 of the frame's (about 4% trimmed at each edge).
- `src/components/WholePhoto.tsx`: `fill` option (one centred cover image, no blurred copy).
- `src/components/GroupTile.tsx`: uses both (behaviour unchanged from D-086).
- `src/components/SpeciesCard.tsx`: `fill` prop, used only by the home page.
- `src/app/page.tsx`:
  - `photoPicker` takes each frame's shape and prefers photos that fit it: 3:2 for the threatened cards, the source cards and Compare; 4:3 for "Where they live"; any shape for the help panel.
  - The threatened cards, "Where they live" and Compare fill their frames.
- `src/components/home/SourceCards.tsx`: photos that fit fill the card.
- `e2e/pages.spec.ts`: new test that a pictured threatened card has one image covering its frame.

**Backend:** `src/catalogue/published-species.repository.ts`: comment only (points at `fillsFrame`).

**Docs:** DECISIONS D-087; ARCHITECTURE (home row).

**Result on the dev catalogue:**
- The penguin's card is now the Bali myna.
- "Where they live" shows the European sea sturgeon.
- Compare shows the beluga sturgeon.
- Every photo frame on the home page is covered at 360, 768, 1024, 1280, 1512 and 1920 px (measured in a browser).

**Commands run, with results** (e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| frontend: `npm run typecheck`, `npm run lint` | pass (lint: the 2 existing warnings in `scroll-cards.tsx`) |
| backend: `npm run lint` | pass |
| frontend: `npx playwright test e2e/pages.spec.ts e2e/release.spec.ts e2e/a11y-extra.spec.ts` | **35 passed, 3 skipped** (by design on 360 px), 0 failed |
| scratch Playwright audit of every home photo at six widths (frame shape, photo shape, fit, trim), plus screenshots | all covered; no console errors |

**Known gaps:**
- Compare's photo cell (D-085) changes shape with the window: between 1024 and 1279 px it trims up to about 13% at each edge.
- On phones the "How we source facts" cards trim their dimmed background photo by about 24% at each edge.
- Explore, region, map and related-species cards still show photos whole (D-039), by design.
- The full e2e suite and the backend tests were not run again; the only backend change is a comment.
- The other session's D-088 spacing changes are in the same files (`page.tsx`, `SourceCards.tsx`) and are not part of this entry.

## 2026-12-13: Less empty space between sections (owner request, no milestone; D-088)

**Frontend:**
- `src/app/globals.css`: new `.section-y` (padding 3rem, 4rem from `lg`) for full-width sections.
- `src/app/page.tsx`, `src/components/home/SourceCards.tsx`, `src/components/home/SpeciesGlobe.tsx`: the home sections use `.section-y` (were `py-24 lg:py-32`; the globe was `py-16 lg:py-20`). Tighter phone card rows and "Where they live" subheadings.
- `src/app/layout.tsx` (space before the footer), `src/components/PageHeader.tsx` (tall header's bottom padding), `src/components/InfoPage.tsx`, `src/app/species/[slug]/page.tsx`, `src/app/support/page.tsx`, `src/app/credits/page.tsx`: smaller gaps between sections (sizes in D-088).

**Docs:** DECISIONS D-088.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend: `npm run typecheck` | pass. A first run failed on `fillsFrame` in `page.tsx`, from another session's unfinished D-087 edit. That session added the import, and the next run passed. |
| frontend: `npm run lint` | pass (the 2 existing warnings in `scroll-cards.tsx`) |
| Dev site at 1512 × 860 (Playwright, installed Chrome): computed padding of each home section, plus screenshots | every section's padding is 64 px; Compare → help panel and help caption → footer are each 64 px apart |

**Known gaps:**
- The e2e suite was not run. Phones (360 px) and the other pages were not checked in a browser; those changes only make margins smaller.
- Another session (D-087, photos shaped for their frames) was changing `page.tsx`, `SourceCards.tsx`, `SpeciesCard.tsx`, `WholePhoto.tsx` and `media.ts` at the same time. Its changes are not part of this entry.

## 2026-12-13: Animal-group cards: the photo fills the card (owner request, no milestone; D-086)

**Backend:**
- `src/catalogue/published-species.repository.ts`: `GET /filters` ranks each group's `example` photo by shape first. Photos between 11:8 and 13:8 (`GROUP_PHOTO_FITS`) come first, then sharpness, how widespread the species is, and name as before.
- `src/catalogue/dto.ts` + `openapi.json`: the `example` description says so.
- `test/integration/group-photo.spec.ts` (new, own database): publishes a second synthetic reptile and checks the shape preference, including the 13:8 edge.

**Frontend:**
- `src/components/GroupTile.tsx`: a photo that fits (`fillsCard`, same bounds) fills the card with one `object-cover` image. Any other photo is still shown whole on its blurred copy (D-039). Cards are 3:2 at every width; they were square on phones.
- `src/contracts/api.d.ts` regenerated (description only).
- `e2e/pages.spec.ts`: the D-083 test also checks 3:2 cards and that a pictured card has one image that covers it.

**Docs:** DECISIONS D-086; ARCHITECTURE (home and `GET /filters` rows).

**Result on the dev catalogue:**
- Birds: the great bustard (was the eastern imperial eagle, portrait).
- Insects: the rusty patched bumble bee (was the monarch butterfly, portrait).
- Fish and amphibians: same photos, now filling the card.
- Mammals and reptiles: unchanged.

**Commands run, with results** (backend tests through the scratch Jest config on Postgres.app `wild_test`, because `.env.test` points at Docker's 5433, which was not running; e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| backend: `npm run typecheck`, `npm run lint`, `npm run build` | pass |
| backend: `jest` (all suites) | **20 suites, 307 tests pass** |
| backend: `group-photo.spec.ts` with the shape rule taken out | fails as expected (1 of 2), then restored |
| backend: `npm run openapi:export`; frontend: `npm run contracts:generate` | one description line changed in each |
| frontend: `npm run typecheck`, `npm run lint` | pass (lint: the 2 existing warnings in `scroll-cards.tsx`) |
| frontend: `npx playwright test e2e/pages.spec.ts e2e/release.spec.ts e2e/a11y-extra.spec.ts` | **33 passed, 3 skipped** (by design on 360 px), 0 failed |
| `GET /filters` on the dev API, then screenshots of the dev site at 1512 and 360 px (rest and keyboard focus) | all six cards: one cover image filling the card, no blurred sides; no console errors, no horizontal overflow |

**Known gaps:**
- The full e2e suite was not run, only the three specs above.
- `next build` was not run on its own, because the owner's dev server was using `.next`. The e2e run builds the site into `.next-e2e`, and that build passed.
- The dev API was not running at the start; it was started on :4010 to check the change. The web's `catalogue` cache tag was revalidated so the home page shows the new photos.
- A footer (D-084) and Compare card (D-085) change by another session was in the same working tree at the same time. Its files are not part of this entry.

## 2026-12-13: Compare on the home page becomes a rounded split card (owner request, no milestone; D-085)

The owner sent a split card from the U.S. Fish and Wildlife Service's endangered-species page as the model for the home page's Compare section, in Wildward's colours. Frontend only; no API change.

**Frontend:**
- `src/app/page.tsx`: the full-bleed photo banner is replaced by one rounded card inside the page width (1rem, 1.25rem from `lg`): the compare photo on the left (whole, blurred fill, D-039) with the species named in its lower left corner, and on a navy panel the heading, the paragraph (unchanged) and a lime "Start comparing" button with slightly rounded corners. Splits 6 : 5 from `lg` and 3 : 2 from `xl`, 28–37.5rem high; below `lg` the photo is on top at 3:2. Without a photo the panel spans the card. The section has no vertical padding of its own.
- `e2e/pages.spec.ts`: new test (rounded corners, the button's link, the caption's link, photo beside the heading on desktop and above it at 360 px, no overflow).

**Docs:** DECISIONS D-085; ARCHITECTURE (home row).

**Commands run, with results** (e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| frontend: `npm run typecheck`, `npm run lint` | pass (lint: the 2 existing warnings in `scroll-cards.tsx`) |
| frontend: `npx playwright test e2e/pages.spec.ts e2e/release.spec.ts -g "D-085\|D-075\|axe\|keyboard\|CSP"` | **10 passed** (desktop + 360 px), 0 failed |
| scratch Playwright screenshots and checks of the dev site (:3000) at 1512, 1280, 1024 and 360 px | photo beside the text (on top at 360), corners 20 px / 16 px, caption link inside the photo, no horizontal overflow, no console errors |

**Known gaps:**
- The new e2e test checks the photo only when the catalogue has a spare one for the section; it was confirmed with the photo on the dev catalogue (scratch check above), not in the e2e run.
- The help panel right below is still square; only Compare follows the reference's rounded corners.
- The full e2e suite was not run. Another session changed the animal-group cards (D-086) in the same working tree at the same time; its files are not part of this entry.

## 2026-12-13: The footer becomes a navy band in three columns after the owner's reference (owner request, no milestone; D-084)

**Frontend:**
- `src/components/SiteFooter.tsx`: rewritten. The ground is navy (`bg-panel`), with three centred columns divided by hairlines; they stack below `lg`. Left: the logo as a seal ("Understand · locate · help" on an arc over the mark, `aria-hidden`, so the link is still named "Wildward"), the independence statement, and the "catalogue figures" line. Middle: five large links (Explore species, Map, Compare, Support directory, About) over "Our sources and methods" (Methodology, Sources, Photo credits as pills, on one row or stacked via a container query). Right: "Find an animal to help" and a species search (`next/form` GET to `/species?q=`). Bottom: the rising lines (D-036), shorter, then the portfolio and Natural Earth line, Privacy and Terms.
- Follow-up, same day (owner: "too big vertically"): every part tighter. Footer height 737 → 521 px at 1440 px, 841 → 621 px at 1100 px, 1810 → 1305 px at 360 px (D-084). Rerun: typecheck and lint pass; `npm run test:e2e` **101 passed, 0 failed, 5 skipped**; screenshots at 1440, 1100, 768 and 360 px show 0 px overflow, and the pills are never clipped (one row at 360 and 1440 px, stacked at 320 and 1100 px).
- Second follow-up (owner: "now it is too small"): about halfway back. Footer height 617 px at 1440 px, 717 px at 1100 px, 1477 px at 360 px (D-084). Rerun: typecheck and lint pass; `npm run test:e2e` **103 passed, 0 failed, 5 skipped**; 0 px overflow at 1440, 1100, 768 and 360 px; pills never clipped.
- `e2e/footer.spec.ts`: new. The footer search lands on Explore with the query. The three proof links sit on one row or one stack, and the footer logo is still named "Wildward".
- Not invented: no address, phone, rating badges, social links or email sign-up, which the reference has and Wildward does not. Same links as before, plus the search.

**Docs:** DECISIONS D-084; ARCHITECTURE (navigation line).

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck` / `npm run lint` | pass / pass (2 warnings, both in `components/ui/scroll-cards.tsx`, from before this change) |
| frontend `npm run test:e2e` (`E2E_DATABASE_URL` → Postgres.app `wild_e2e`), first run | **94 passed, 5 failed, 5 skipped.** Four failures were this change's: the footer's heading "How do we know?" duplicated the profile section of that name, so `content.spec` locators found two. Renamed to "Our sources and methods". The fifth (`accounts.spec.ts:114`, 18 px header overflow at 440 px) came from the parallel mark change (D-082) and was fixed there in `CompareCounter.tsx`. |
| frontend `npm run test:e2e`, second run (current tree, with the parallel D-082 and D-083 changes) | **99 passed, 0 failed, 5 skipped** (the skips are by design: desktop-only tests on the 360 px project) |
| Playwright screenshots of the dev site (`:3000`) at 1440, 1100, 768 and 360 px, and the seal at 2× | 0 px horizontal overflow at every width; nothing in the footer extends past the viewport from 320 to 1280 px; keyboard focus ring visible on the field, the button and the pills |

**Known gaps:**
- The seal's arc text is SVG `textPath`, measured in Chrome only (297 of the arc's 323 units). Safari and Firefox were not checked by eye.
- VoiceOver was not run on the new footer (manual check list: `docs/launch/A11Y_MANUAL_CHECK.md`).

## 2026-12-13: New mark: three hexagon tiles with a bird, a whale's tail and a bear's paw (owner request, no milestone; D-082)

The owner sent the Animal Welfare Institute's logo and asked for one like it. Wildward's own version keeps the idea (animals cut out of hexagon tiles) with its own layout and drawings. Frontend only; no API change.

**Frontend:**
- `src/components/shell/Mark.tsx`: `Mark` is the new three-tile mark (hand-drawn SVG, even-odd holes, `currentColor`), sized by height; default `h-10 w-auto`. `Wordmark` unchanged.
- `src/components/SiteHeader.tsx`: mark 40 px; below 390 px mark 34 px and wordmark 1.5 rem; below 360 px wordmark only (was: a size smaller below 340 px).
- `src/components/shell/CompareCounter.tsx`: the full label "Comparing 2 of 3" shows from 490 px (was 440); beside the wider logo it overflowed the header by 18–21 px at 440 px (found by `accounts.spec.ts:114` in the footer task's run).
- `src/app/icon.svg`, `src/app/favicon.ico` (16 pixel-grid, 32, 48), `src/app/apple-icon.png` (180): the paw tile on the black tile, rendered in headless Chrome.
- `e2e/pages.spec.ts`: the D-059 test (compare counter clear of the logo, no horizontal overflow) also runs at 320 px.
- The footer's use of the mark belongs to D-084 (another task, same day); `SiteFooter.tsx` was not changed here.

**Docs:** DECISIONS D-082.

**Commands run, with results** (e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| frontend: `npm run typecheck`, `npm run lint` | pass (lint: the 2 existing warnings in `scroll-cards.tsx`) |
| frontend: `npx playwright test e2e/pages.spec.ts -g logo` (builds the app first) | **4 passed** (desktop and 360 px), 0 failed |
| frontend: `npx playwright test e2e/accounts.spec.ts e2e/pages.spec.ts -g "header never overflows\|logo"`, after the counter fix | **5 passed, 1 skipped** (the accounts test runs on desktop only), 0 failed |
| scratch Playwright sweep of the dev header at 320–1280 px (and 440–767 px after the counter fix), with and without compare picks | no horizontal overflow; logo-to-counter gap ≥ 12 px. Before the narrow-screen sizes, 360 px overflowed by 9 px and 320 px by 20 px with the counter showing |
| scratch renders: the mark beside the reference, at 32–80 px on black and on white; icons at 16/32/48/180 on light and dark | every animal reads from 34 px up; the 16 px ICO paw drawn on the pixel grid reads as a paw |

**Known gaps:**
- The full e2e suite was run by the footer task (D-084) on the shared tree, with this change and the counter fix: 99 passed, 0 failed, 5 skipped, and on its latest footer 103 passed, 0 failed, 5 skipped (reported by that session, not rerun here).
- Below 360 px the header shows no mark.
- The mark has not been checked in forced-colours (Windows high contrast) mode; it uses `currentColor`, so it should follow the system text colour.

## 2026-12-13: Animal groups on the home page as six rounded photo cards (owner request, no milestone; D-083)

**Frontend:**
- `src/components/GroupTile.tsx`: the whole card is one link with the group's name only; rounded corners, 3:2 from `sm`, square on phones; on hover or keyboard focus the scrim deepens and the name rises over a white round arrow. Count, "See species" and the species caption removed. Photos still whole (D-039).
- `src/app/page.tsx`: only the six groups with the most species get a card (`GROUP_CARDS`), in the API's order; the explanatory line under the heading is removed; the photo picker reserves only those six photos.
- `src/components/shell/Icons.tsx`: `ArrowIcon`.
- `e2e/pages.spec.ts`: new test (at most six cards, name-only links to `/species?group=…`, no counts or captions, rounded corners, arrow on focus, no overflow).

**Docs:** DECISIONS D-083; ARCHITECTURE (home row).

**Commands run, with results** (e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| frontend: `npm run typecheck`, `npm run lint` | pass (lint: the 2 existing warnings in `scroll-cards.tsx`) |
| frontend: `npx playwright test e2e/pages.spec.ts` | 22 passed (desktop + 360 px), including the new test |
| frontend: `npx playwright test e2e/release.spec.ts` (axe, CSP, keyboard) | 6 passed |
| frontend: `npx playwright test e2e/a11y-extra.spec.ts` | passed (3 skipped by design on 360 px) |
| screenshots of the dev site at 1512 px (rest, hover, keyboard focus) and 360 px | checked by eye |

**Known gaps:** the e2e catalogue has exactly six groups, so the test checks the cap, not which six are chosen. The full e2e suite was not run, only the three specs above. A logo change (D-082) was being made in the same working tree by another session at the same time; its files (`e2e/pages.spec.ts` compare-counter test, `Mark.tsx`, D-082) are not part of this entry.

## 2026-12-13: The band's silhouettes become real animals on hover (owner request, no milestone; D-081)

**Frontend:**
- `public/band-animals/*.webp` (11, new): cut-out photographs from Wikimedia Commons (background removed with Apple Vision on this Mac, trimmed, at most 640 × 240 px, about 240 KB in all).
- `src/lib/band-animals.ts` (new): species, author, licence and source of each; replaces `src/lib/silhouettes.ts` and `public/silhouettes/` (the PhyloPic files, removed).
- `src/components/home/ThreatenedBand.tsx`: the silhouette is the cut-out's own outline (CSS mask); on hover or focus the photograph builds up inside it from the bottom, then the outline fades; the species is named in the corner; from `sm` the count note sits under the share ("71 of 77 threatened") instead of over the animal.
- `src/app/credits/page.tsx`: "Animals on the home page" (author, licence, source, "Background removed, resized") replaces "Silhouettes".
- `src/app/globals.css`: comment only.
- `e2e/pages.spec.ts`: band test checks the mask, the shared box, the reveal on focus and the credits entry.

**Docs:** DECISIONS D-081; DATA_SOURCES (band animals row); ARCHITECTURE (home row).

**Earlier tries this session, both undone:** a catalogue photo faded in beside the silhouette (needed a new `species` filter on `GET /species`, which was removed again, so the backend has no code change), then the catalogue photo masked by the PhyloPic outline (it showed background where the photo did not line up).

**Commands run, with results** (e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| frontend: `npm run typecheck`, `npm run lint`, `npm run build` | pass (lint: the 2 existing warnings in `scroll-cards.tsx`) |
| frontend: `npx playwright test e2e/pages.spec.ts e2e/release.spec.ts e2e/a11y-extra.spec.ts` | **29 passed, 3 skipped**, 0 failed |
| Commons API licence and embedded-metadata check of the 11 files | all allow-listed, no contradicting embedded fields; 3 candidates turned down (D-081) |
| scratch Playwright screenshots on the dev catalogue at 1512 and 360 px (rest, mid-reveal, revealed) | every animal fills its outline; the note no longer covers it; no console errors, no horizontal overflow |

**Known gaps:**
- The full e2e suite was not run.
- On phones the count note still covers the group's name while a tile has keyboard focus (as before).
- The catalogue's own photo of *Achatinella mustelina* has an embedded copyright notice that contradicts its public-domain label (D-081); it needs an editorial decision.

## 2026-12-13: Bigger silhouettes in the threatened band (owner request, no milestone; D-080)

**Frontend:** `src/components/home/ThreatenedBand.tsx`: four tiles a row from `lg` (no six-a-row step at `xl`); the silhouette runs to 8 px from the tile's top, right and bottom edges (6 px on phones); phone tiles 160 px high.

**Docs:** DECISIONS D-080.

**Commands run, with results** (e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| frontend: `npm run typecheck`, `npm run lint` | pass (lint: the 2 existing warnings in `scroll-cards.tsx`) |
| frontend: `npx playwright test e2e/pages.spec.ts e2e/release.spec.ts e2e/a11y-extra.spec.ts` | **29 passed, 3 skipped**, 0 failed |
| scratch Playwright measurement of each silhouette's drawn size at 360, 820, 1024, 1512 and 1920 px | 1512 px: mammal 91×42 → 210×96, every silhouette 112 px high or ~200 px wide; 360 px: up to 68 px high (was 48). No silhouette overlaps its text. Band: 825 px at 1512 px (was 696), 1474 px at 360 px (was 1378) |

**Known gaps:** the full e2e suite was not run. Between 1024 and about 1250 px the wide animals stay about 100 px wide.

## 2026-12-13: The band's tiles keep text and silhouette apart (owner request, no milestone; D-079)

**Frontend:** `src/components/home/ThreatenedBand.tsx`: the silhouette is no longer laid over the tile but takes the room the text leaves (to the right from `sm`, above on phones), so the two never overlap; six tiles a row from `xl` instead of seven; shares 2rem below `lg`.

**Docs:** DECISIONS D-079.

**Commands run, with results** (e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| frontend: `npm run typecheck`, `npm run lint` | pass (lint: the 2 existing warnings in `scroll-cards.tsx`) |
| frontend: `npx playwright test e2e/pages.spec.ts e2e/release.spec.ts e2e/a11y-extra.spec.ts` | **29 passed, 3 skipped**, 0 failed |
| scratch Playwright check at 320, 360, 640, 700, 820, 1024, 1280, 1512 and 1920 px: label overflow, silhouette size, band height | no label overflows its column; smallest silhouette 26×48 (phones), 30×40 (640 px), 48×88 (700 px and up); band 696 px high at 1512 px, as before |

**Known gaps:** the full e2e suite was not run. Between 640 and about 700 px a few silhouettes are small.

## 2026-12-13: The threatened band turns navy (owner request, no milestone; D-078)

**Frontend:**
- `src/app/globals.css`: the `alarm-*` tokens become `band`, `band-tile`, `band-tile-hover`, `band-ink`, `band-note` (navy, from the owner's `#121e30`), with their contrast; `alarm-cta` removed.
- `src/components/home/ThreatenedBand.tsx`: uses the new tokens; "Take action" is lime; the hover note uses `band-note` instead of a literal colour.
- `src/app/page.tsx`: the hero curve ends in `--color-band`.
- `public/silhouettes/*.svg` (11 files): fill `#4a140c` → `#38557f`.

**Docs:** DECISIONS D-078.

**Commands run, with results** (e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| frontend: `npm run typecheck`, `npm run lint` | pass (lint: the 2 existing warnings in `scroll-cards.tsx`) |
| frontend: `npx playwright test e2e/pages.spec.ts e2e/release.spec.ts e2e/a11y-extra.spec.ts` (home, axe, CSP, reflow, keyboard) | **29 passed, 3 skipped**, 0 failed |
| scratch Playwright screenshots of the band at 360 and 1512 px, hover state and the hero curve | navy band, no horizontal overflow, the note does not cover the share |

**Known gaps:** the full e2e suite was not run.

## 2026-12-13: A shorter threatened band on the home page (owner request, no milestone; D-077)

**Frontend:** `src/components/home/ThreatenedBand.tsx`: smaller headline, line under it, gaps, padding, button and tiles (128 px from `sm`, 144 px on phones). From `sm` the tile text sits at the top, so the hover note below it does not cover the share.

**Docs:** DECISIONS D-077.

**Commands run, with results** (e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| frontend: `npm run typecheck`, `npm run lint` | pass (lint: the 2 existing warnings in `scroll-cards.tsx`) |
| frontend: `npx playwright test e2e/pages.spec.ts -g "home page"` | **6 passed** |
| frontend: `npx playwright test e2e/release.spec.ts e2e/a11y-extra.spec.ts` (axe, CSP, reflow, keyboard) | **9 passed, 3 skipped**, 0 failed |
| scratch Playwright measurements of the band on the dev server, before → after | 1512 px: 968 → 696 px high; 820 px: 1150 → 864; 360 px: 1573 → 1378. No horizontal overflow. The hover note no longer covers the share |

**Known gaps:** the full e2e suite was not run, only the home, axe and release specs.

## 2026-12-13: The home numbers become a red "threatened" band, after the owner's reference (owner request, no milestone; D-076)

The owner sent a reference with world figures. This version follows its layout with this catalogue's own figures (PLAN §4).

**Backend:**
- `src/catalogue/published-species.repository.ts`: the group query also counts `threatened` (headline category CR, EN or VU).
- `src/catalogue/dto.ts`: `GroupFacetDto.threatened`.
- `test/integration/catalogue.spec.ts`: new test for per-group counts. A regional VU does not count, the draft does not count, and the groups add up to the total.
- `openapi.json` re-exported.

**Frontend:**
- `src/components/home/ThreatenedBand.tsx` (new): the band. It has the statement, the share of the catalogue, one tile per group (share, silhouette, link to the group's threatened species, a note with the count on hover or focus), the "not totals for the world" note and "Take action" → `/support`.
- `src/app/page.tsx`: the band replaces the four figures; the hero curve ends in the band's red.
- `src/lib/silhouettes.ts` (new) and `public/silhouettes/*.svg` (11 files, 2–25 KB): PhyloPic silhouettes, CC0 or Public Domain Mark, recoloured.
- `src/app/credits/page.tsx`: a "Silhouettes" section with taxon, artist, licence and source.
- `src/app/globals.css`: `alarm` colour tokens, with their contrast.
- Deleted: `src/components/home/StatIcons.tsx` (unused now).
- `src/contracts/api.d.ts`: regenerated.
- `e2e/pages.spec.ts`: new test for the band and the silhouette credits.

**Docs:** DECISIONS D-076.

**Commands run, with results** (backend tests through a scratch Jest config that points at `wild_test` on Postgres.app 5432, because Docker was not running; the repo's `.env.test` was not changed; e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| backend: new test before the change | failed as expected (no `threatened` per group) |
| backend: `npm run typecheck`, `npm run lint`, `npm run build` | pass |
| backend: all Jest suites | **19 suites, 305 tests passed** |
| backend: `npm run openapi:export`; frontend: `npm run contracts:generate` | pass |
| frontend: `npm run typecheck`, `npm run lint` | pass (lint: the 2 existing warnings in `scroll-cards.tsx`) |
| frontend: `npx playwright test` (includes the production build) | **93 passed, 5 skipped**, 0 failed |
| scratch Playwright screenshots of the band at 360, 820, 1512 and 1920 px on the dev server | no horizontal overflow. Real figures: 167 of 181 threatened (92%); mammals 92%, birds 91%, fish 95%, reptiles 89%, insects 67%, the other six groups 100% |

**Known gaps:**
- At seven tiles a row (1280 px and up) a tall silhouette can touch a "100%"; the text stays readable on top of it (white on `alarm-ink`, 15:1).
- The local dev server kept the earlier `/filters` response until the `catalogue` tag was revalidated (POST `/api/revalidate`). A deploy does not need this: the band shows no tiles while a response has no per-group counts.

## 2026-12-13: Review fixes, step 5: a shorter home page, the globe kept, the photo strip removed (owner request, no milestone; D-075)

Step 5 of the five from the site review. The owner chose to keep the globe and drop the photo strip. Frontend only; no API change.

**Frontend:**
- `src/app/page.tsx`: new order (hero, numbers, threatened species, groups, where they live, globe, how we source facts, Compare, help). Strip and source-species picks removed; spacing fixed for the new neighbours.
- `src/components/home/SourceCards.tsx`: the three rule cards only.
- `src/components/home/SpeciesGlobe.tsx`: a globe outline holds the space until the globe is drawn.
- Deleted (unused now): `src/components/home/SpeciesStrip.tsx`, `src/components/ui/filmstrip-scrub.tsx`, `src/components/ui/filmstrip-scrub-utils/motiq.ts`, `src/lib/utils.ts`.
- `src/app/globals.css`: comment updated.
- `e2e/pages.spec.ts`: new test for the order.

**Docs:** DECISIONS D-075, ARCHITECTURE (home row), BACKLOG (fixture photos line).

**Commands run, with results** (e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| Scratch Playwright on the dev server, scrolled to the end | 1440 × 900: **10,432 px** (was 14,292), 11.6 screens; 390 × 844: 12,795 px. No horizontal overflow, no console errors. Section tops at 1440: threatened 1,231, groups 2,006, places 3,762, globe 4,952, sources 5,778, Compare 8,649, help 9,257 |
| frontend `npm run typecheck`, `npm run lint` | pass (lint: the 2 existing warnings in `scroll-cards.tsx`) |
| frontend `npx playwright test` (includes the production build) | **91 passed, 5 skipped**, 0 failed |

**Known gaps:**
- "How we source facts" is still about three screens tall (three pinned cards, as D-068 made them).
- The globe is still not drawn in e2e (one fixture photo; BACKLOG).

## 2026-12-13: Review fixes, step 4: search ranks, forgives plurals and typos, and suggests while typing (owner request, no milestone; D-074)

Step 4 of the five from the site review.

**Backend:**
- `src/catalogue/catalogue-sql.ts`:
  - common names also match by English stem;
  - `relevanceRank()` for the new sort;
  - `selectSuggestions()`: strict trigram word similarity, published names only.
- `src/catalogue/published-species.repository.ts`: `sort=relevance`, and `suggestions` when a search matches nothing because of its spelling.
- `src/catalogue/dto.ts` (`SuggestionDto`, `SpeciesListDto.suggestions`), `list-query.dto.ts` (`relevance`).
- `drizzle/0009_search.sql` (made with `drizzle-kit generate --custom`): English-stem GIN index and `pg_trgm`.
- `test/integration/catalogue.spec.ts`: 3 new tests (plural, relevance, suggestions including draft names and filtered searches).
- `openapi.json` re-exported.

**Frontend:**
- New `src/components/search/SpeciesCombobox.tsx` (the combobox with live suggestions) and `HeaderSearch.tsx` (the header button and its search panel).
- `src/components/shell/NavLinks.tsx`: Search before Explore, from md up.
- `CompareCounter.tsx`: "Comparing" visible from xl in the md+ row.
- `src/app/species/page.tsx`:
  - the combobox, keyed by the search;
  - "Best match" sort as the default;
  - "Did you mean" in the empty state.
- `src/lib/explore-params.ts`: `relevance` as the default sort.
- `src/components/PageHeader.tsx`: clips only its decoration layer, sits at z-10.
- `src/contracts/api.d.ts` regenerated.
- New `e2e/search.spec.ts`.

**Docs:** DECISIONS D-074, ARCHITECTURE, DATABASE (migration 0009), TESTING.

**Commands run, with results** (backend tests through the scratch Jest config on Postgres.app `wild_test`; e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| `test/integration/catalogue.spec.ts` with the 3 new tests, before the change | **3 failed**, 17 passed, as expected (the failing tests PLAN asks for before adding `pg_trgm`) |
| the same after the change | first 19/20. The typo "regionlis" was matched by the English stemmer ("region"), so the test now uses "rgionalis", which no stem or prefix matches. Then **20/20** |
| `psql` on `wild_test` and the dev catalogue: `word_similarity` vs `strict_word_similarity` for 11 typical misspellings | strict word similarity ranks "pnda" → Giant panda, Red panda (plain had Sunda pangolin first); threshold 0.3 |
| `npm run db:migrate` (dev database), `npm run openapi:export`, frontend `npm run contracts:generate` | applied, written, generated |
| curl on the dev API | "elephants" → the 3 elephants; "elefant" → suggestions African bush, African forest and Asian elephant; "pnda" → Giant panda, Red panda; "snwo leopard" → Snow leopard first |
| backend `npm run typecheck`, `npm run lint` | pass |
| backend tests | **304/304 pass**, 19 suites |
| frontend `npm run typecheck`, `npm run lint` | pass (lint: the 2 existing warnings) |
| Scratch Playwright on the dev server | header panel at 1440: a choice opens its profile; Escape closes it and returns focus; "/" opens it once the page has loaded. Explore suggestions at 1440 and 390 px. Header rows at 320 to 1440 px with the compare counter: no overflow, heights unchanged (89 px from md, 109 and 127 px on phones) |
| the same, first look | found and fixed: (1) a search field took the first Escape to clear its text, so the panel now closes on Escape itself; (2) the header button and the forms' submit buttons were all named "Search", so the button is now "Search species"; (3) `PageHeader`'s `overflow-hidden` cut the Explore suggestions off; (4) the combobox's `role="status"` would have made Explore's result count ambiguous, so it is now a plain `aria-live` region |
| `npx playwright test e2e/search.spec.ts` | 8/8 pass |
| frontend `npx playwright test` | **89 passed, 5 skipped**, 0 failed |

**Known gaps:**
- No header search on phones (no room at 360 px); phone visitors search on Explore.
- The home page's search box does not suggest while typing; it submits to Explore.
- Plurals use the English stemmer, so irregular ones ("geese", "wolves") are not matched.

## 2026-12-13: Review fixes, step 3: compact picture headers on Explore, Map and Compare (owner request, no milestone; D-073)

Step 3 of the five from the site review. The owner chose to keep the three pictures and only make the headers shorter. Frontend only; no API change.

**Frontend:**
- `src/components/PageHeader.tsx`: new `compact` option. It keeps the picture, its crop and the gradients; the band is sized to its text, with regular title and lead sizes.
- `src/app/species/page.tsx`, `src/app/map/page.tsx`, `src/app/compare/page.tsx`: use `compact`. About keeps the tall header.
- `e2e/pages.spec.ts`: new test that each tool starts in the first screen.

**Docs:** DECISIONS D-073.

**Commands run, with results** (e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| Scratch Playwright on the owner's dev server at 1440 × 900, 1280 × 720, 390 × 844 and 360 × 740 | each tool starts in the first screen, with no horizontal overflow. At 1440 × 900 the headers are 467/412/396 px (were 720) |
| frontend `npm run typecheck`, `npm run lint` | pass (lint: the 2 existing warnings) |
| frontend `npx playwright test` (before the new test) | **79 passed, 5 skipped** |
| new test with `compact` taken off Explore (temporarily) | fails on desktop as intended: results at 697 px, limit 560. Restored |
| `npx playwright test e2e/pages.spec.ts` with the new test | 16/16 pass |

**Known gaps:** text over pictures is still outside what axe can measure; it was checked by eye in the screenshots.

## 2026-12-13: Review fixes, step 2: environments, names, the status sheet and support candidates (owner request, no milestone; D-072)

Step 2 of the five from the site review: the content gaps. Data and docs only; no application code changed.

**What changed:**
- `catalogue/batch-1.json`:
  - "terrestrial" for 17 species whose cited habitats are clearly on land, with a note on the habitat citation saying the environment comes from them;
  - six preferred names in sentence case (Red panda, Philippine eagle, Emperor penguin, Snowy owl, Atlantic puffin, Lemur leaf frog);
  - *Huso huso*: "Great sturgeon" preferred, "Beluga" kept as an alternate name.
- Dev database: the import made 22 **drafts**. Nothing was published; the public profiles are unchanged until the owner publishes.
- `docs/launch/status-check.csv` and the table in `STATUS_CHECK.md`: rebuilt for all 181 published species (was 43). Nothing filled in.
- New `docs/launch/SUPPORT_CANDIDATES.md`: 14 candidate organizations with their websites and one automated check each, for the owner to review. OWNER_REVIEW question 5 points to it.
- Docs: DECISIONS D-072.

**Commands run, with results:**
| Command | Result |
|---|---|
| `npm run import -- catalogue/batch-1.json --dry-run` | 41 changes, 22 drafts (17 environments, 6 names, *Huso huso*), nothing skipped |
| `--apply`, then `--apply` again | 41 changes, then **0 changes** |
| `npm run status:sheet` | 181 rows, 0 filled in |
| `npm run validate:catalogue` | **PASS**: 181 published species, zero drafts reachable publicly |
| GBIF API, `species/2402105/vernacularNames` | English names: Beluga, Great sturgeon, Giant sturgeon, European sturgeon, Russian sturgeon; no "Beluga sturgeon" |
| `curl` to 15 candidate websites | 12 answered 200; redpandanetwork.org 500, gorillafund.org 403 and 4vultures.org 403 (listed with "open in a browser"); The Peregrine Fund answered 200 but is not listed, because its home page names no species of this catalogue |

**Owner actions:**
- Publish the 21 drafts (the stick insect's draft stays unpublished; it was archived in D-046). Run this in the backend folder; it asks for the admin password at the terminal:
  `node scripts/publish-drafts.mjs --only=ailuropoda-melanoleuca,panthera-tigris,loxodonta-africana,gorilla-beringei,pongo-pygmaeus,ailurus-fulgens,acinonyx-jubatus,diceros-bicornis,phascolarctos-cinereus,gymnogyps-californianus,pithecophaga-jefferyi,aptenodytes-forsteri,bubo-scandiacus,fratercula-arctica,varanus-komodoensis,sphenodon-punctatus,phyllobates-terribilis,agalychnis-lemur,huso-huso,bombus-affinis,strigops-habroptila`
  Add `--dry-run` first to see the list.
- Fill in `docs/launch/status-check.csv` by hand (STATUS_CHECK.md): this is what gives statuses their assessment year.
- Review the support candidates and add the ones you approve in `/admin/support`.

**Known gaps:**
- The snow leopard still has no environment, because its profile cites no habitat.
- Alternate names keep their sources' Title Case ("Also called" line).
- `npm test` was not run: no TypeScript changed.

## 2026-12-13: Review fixes, step 1: stale pages, "other unit" and the Compare place row (owner request, no milestone; D-071)

Step 1 of the five from the site review.

**Backend:**
- `src/editorial/revalidation.service.ts`: a revalidation call that may pass later (network error, timeout, 429, 5xx) is retried in the background after 5 s, 30 s and 2 min. The publish still waits only for the first call. 400, 401 and 404 are not retried.
- `src/fixtures/dev-fixtures.ts`: the synthetic `fictus-generalis` beetle gets an "at least 120" estimate in an `other` unit, in place of its explicit "Unknown", so e2e covers the wording.
- New `test/unit/revalidation.spec.ts` (9 tests).

**Frontend:**
- `src/lib/api.ts`: cached API reads expire after an hour unless revalidated sooner (backstop).
- `src/lib/labels.ts`: `unitOf()` names what an estimate counts. For basis `other` it shows "counted as: " and the method, or else the uncertainty note.
- `src/app/species/[slug]/page.tsx`:
  - the population list uses it and does not repeat that text as a chip or as "Uncertainty:";
  - the key fact puts a described unit on its own smaller line.
- `src/app/compare/page.tsx`: the population cells use `unitOf()`. "Where it lives" has two labelled lines ("Environment: …", "Places: …").
- `e2e/content.spec.ts`: new test for the unit wording, the key fact and the Compare place row.

**Docs:** DECISIONS D-071, ARCHITECTURE (caching), ADMIN_GUIDE (describe an `other` unit in the method).

**Commands run, with results** (backend tests through a scratch Jest config that points `.env.test` at `wild_test` on Postgres.app 5432, because Docker was not running; the repo's `.env.test` was not changed; e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| backend tests before the change | **292/292 pass**, 18 suites |
| new `revalidation.spec.ts` before the change | fails to compile (`retryDelays` missing), as expected |
| the same after the change | 9/9 pass |
| backend `npm run typecheck`, `npm run lint` | pass |
| backend tests after the change | **301/301 pass**, 19 suites |
| frontend `npm run typecheck`, `npm run lint` | pass (lint: the 2 existing warnings in `scroll-cards.tsx`) |
| frontend `npx playwright test`, first run | 77 passed, **2 failed**, 5 skipped. Both failures were the new test (desktop and 360 px): its plain "other unit" check also matched "an**other unit**" in the API's comparability message. The check now matches the whole words only |
| `npx playwright test e2e/content.spec.ts` | 10/10 pass |
| frontend `npx playwright test`, full re-run | **79 passed, 5 skipped**, 0 failed |
| `POST /api/revalidate` with tag `catalogue` on the owner's dev server | Explore went from "81 species … match" to 181, and Indonesia from 4 species to 27: the mechanism works; the earlier calls had failed |
| Scratch Playwright on the dev server, 1440 and 390 px: giant panda, hawksbill sea turtle, Compare | "counted as: …" shown, nothing repeated, no horizontal overflow |

**Known gaps:**
- The "1 Issue" Next.js dev badge seen in the review's screenshots did not appear in a clean browser. It was most likely caused by the screenshot tool's injected script under the CSP, not by the app; not investigated further.
- A page can still be up to an hour stale if every revalidation call for a change fails.

## 2026-11-26: New logo, a leaf-sprig mark and a serif wordmark (owner request, no milestone; D-070)

The owner sent a logo image and asked to "change the logo to this". Frontend only; no API change.

**Frontend:**
- `src/components/shell/Mark.tsx`: `Mark` is the new sprig (ring, curved stem, two leaves), traced as SVG. `Wordmark` uses DM Serif Display at weight 400.
- `src/app/layout.tsx`, `src/app/globals.css`: load `@fontsource/dm-serif-display/latin-400.css`; `--font-logo` points to it. `@fontsource-variable/quicksand` uninstalled; `@fontsource/dm-serif-display` added (OFL-1.1).
- `src/components/SiteHeader.tsx`, `src/components/SiteFooter.tsx`: wordmark sizes 1.75 rem (1.5 rem below 340 px) and 2.25 rem.
- `src/app/icon.svg`, `src/app/favicon.ico`, `src/app/apple-icon.png`: the new mark.

**Docs:** DECISIONS D-070.

**Commands run, with results** (owner's `next dev` on :3000 for the hand checks):
| Command | Result |
|---|---|
| frontend `npm run typecheck` | pass |
| frontend `npm run lint` | pass (0 errors; the 2 existing warnings in `scroll-cards.tsx`) |
| frontend `npm run build` | pass |
| Scratch Playwright, Chrome: traced mark beside the image at 260 px; tab icon at 64 and 16 px | shapes match; the icon reads at 16 px |
| Scratch Playwright on `/about` at 1280, 360 and 320 px, plus the footer at 1280 | wordmark renders in DM Serif Display; no horizontal overflow; the logo row still holds "Sign in" at 320 px |
| frontend `npx playwright test` (`E2E_DATABASE_URL` → Postgres.app `wild_e2e`) | **77 passed, 5 skipped**, as before |

**Known gaps:**
- The wordmark font is the closest free match, not necessarily the image's own font.
- The image's off-white letters are drawn in the site's white.

## 2026-11-26: Catalogue batch 3, 100 more species with photos, published (owner request, D-069)

**What changed:**
- `catalogue/batch-3.json`: 100 real species, imported as drafts and then published.
  - **By group:** 47 mammals, 27 birds, 10 fish, 8 reptiles, 4 amphibians, 2 horseshoe crabs, 1 mollusc and 1 coral.
  - **IUCN categories (via Wikidata):** 32 CR, 30 EN, 30 VU, 8 NT.
- **Every profile has:**
  - an overview in our own words and GBIF classification;
  - the Wikidata-cited IUCN category, diet (all but the green peafowl, whose article has none), and our own habitat and threat codes;
  - countries and/or seas with a cited note;
  - a cited population figure (50 species) or an explicit "Unknown" with a note (50).
- `catalogue/media/`: 100 photos downloaded from Wikimedia Commons (the folder is now 59 MB).
  - **Licences:** 64 CC BY-SA, 26 CC BY, 8 public domain (PDM), 2 CC0, each with a named creator.
  - **Checks:** licences were re-read from the Commons API at download time, and the files' embedded copyright fields contradicted none of them.
  - **Photos looked at:** every photo was checked on contact sheets. Alt texts were rewritten to match. Five picks were replaced or dropped: a skeleton, a landscape, a museum model, an unclear angelshark and a murky pond shot.
  - **Under 1,000 px wide:** Javan rhinoceros (550 px, a historical London Zoo photo). The great Indian bustard, green peafowl and Oahu tree snail photos are 960 px.
- **Docs:** D-069, plus the photograph and Wikipedia rows in `DATA_SOURCES.md`.
- No application code changed. The gathering, download and build scripts were scratch tools, as in batch 2.

**How the facts were checked:** the same method as batch 2. For each species, a script showed the sentence in the cited revision where each country or sea appears. Places mentioned only for fossils, zoos or vagrants were left out. Every descriptive claim was searched for in the text, and claims the source did not support were removed. Examples: "Isle of Youth" for the Cuban crocodile, "smallest bear" for the sun bear and "Black Sea" for the angelshark. Partial country lists say so in the geography note. Dropped candidates and the reasons are listed in D-069.

**Faster downloads:** the owner chose not to send contact details to Wikimedia. The downloader therefore asks only for standard thumbnail widths, reads licence metadata 40 files per call, and fetches one file at a time, honouring `Retry-After`. With 4 parallel downloads, the first pass got about 40 files in 3 hours. The sequential pass fetched the remaining 63 in 16.6 minutes with no failures.

**Commands run, with results:**
| Command | Result |
|---|---|
| GBIF, Wikidata (SPARQL and `wbgetentities`), Wikipedia and Commons APIs, through scratch scripts | 138 candidates gathered, 100 kept |
| `npm run import -- catalogue/batch-3.json --dry-run` | 1,850 changes, 100 species, no notes |
| `--apply`, then `--apply` again | 1,850 changes, then **0 changes** |
| `node scripts/publish-drafts.mjs --dry-run --only-file=catalogue/batch-3.json` (API :4010) | exactly the 100 batch-3 drafts listed |
| `node scripts/publish-drafts.mjs --approve-media --only-file=catalogue/batch-3.json` | **published 100; images approved 100; failed 0** |
| `npm run validate:catalogue` | **PASS**: 181 published species, 303 cited numeric claims, 181 licensed and approved images, 16,290 compare pairs with zero mixed units |
| `GET :4010/api/v1/species` | total 181 |
| `GET :4010/api/v1/species/{rhinoceros-sondaicus,mola-mola,harpia-harpyja}`, `:3000/species/aquila-heliaca` | 200 |

**Known gaps:**
- All facts are second-hand (Wikidata, Wikipedia revisions). Replace them with primary sources before any public launch.
- Trend is Unknown everywhere. Climate, measurements and conservation actions are empty.
- Maps are country and sea level only. Many lists are partial, and their notes say so. Places too small for the 1:110m map (Singapore, Dominica, French Guiana, the Cayman Islands, South Georgia and others) are not shown.
- The admin password was typed in chat, so the owner should change it.
- `npm test`, `typecheck` and `lint` were not run, because no TypeScript changed. The new profiles were checked with curl, not in a browser.

## 2026-11-26: Bigger source cards, and four species cards (owner request, no milestone; D-068)

Two follow-ups to the entry below. The owner asked to "make it bigger", taken to mean the cards (600 × 400 px in a lot of empty space), and then to "add more species". Frontend only; no API change.

**Frontend:**
- `src/components/ui/scroll-cards.tsx`, marked in the code:
  - the card is as large as the screen allows: up to 26 rem tall on phones; from `md` up 3:2, up to 68.75 rem wide within the screen's width and the height under the navigation;
  - the type grows with the card (titles up to 128 px, descriptions up to 36 px, caption 14 px from `md`), and titles are centred;
  - a title over 18 characters is one size smaller;
  - the image `sizes` now match the card.
- `src/components/home/SourceCards.tsx`: after the three rules, one card per species. The species' common name is the title. The description is built from catalogue data only: IUCN category, "(regional)" for a regional assessment, the assessment year when there is one, and the group. The caption links to the profile.
- `src/app/page.tsx`: `sourceSpeciesPicks` takes 4 species (`SOURCE_SPECIES`) last, after every other section. Each needs a photo not yet on the page and a common name, and prefers an animal group the section does not show yet.

**Docs:** D-068 (species cards, size, consequences), ARCHITECTURE (home row).

**Commands run, with results** (hand checks against the owner's `next dev` on :3000 and API on :4010, dev catalogue):
| Command | Result |
|---|---|
| frontend `npm run typecheck`, `npm run lint` | pass (lint: the kit's 2 warnings, 0 errors) |
| Scratch Playwright + axe, Chrome, at 1512 × 860, 1280 × 720, 1024 × 768, 768 × 1024, 360 × 740 and 320 × 568 | Seven cards: Sourced, Measured, Reviewed, then West Indian Ocean coelacanth, Komodo dragon, Lemur Leaf Frog and Philippine Eagle, each described as e.g. "critically endangered · fish". These four assessments have no date in the dev catalogue, so no year is shown. Every card pins at the same place as the earlier ones at all six sizes. Card sizes: 1038 × 692 (1512 × 860), 828 × 552 (1280 × 720), 900 × 600 (1024 × 768), 704 × 469 (768 × 1024), 328 × 416 (360 px), 288 × 396 (320 px). Titles, text and captions fit in every card at every size, and no title is wider than its card. The first run found "West Indian Ocean coelacanth" running into its caption at 1280, 768 and 360 px, which led to the smaller size for long titles, re-checked. No horizontal overflow; no console errors; no off-site requests; axe finds no violations at 1512, 1280 and 360 px |
| Scratch keyboard check, Tab and Shift+Tab through all 7 caption links | all 14 steps visible |
| frontend `npx playwright test` (full suite, includes `npm run build`; `E2E_DATABASE_URL` → Postgres.app `wild_e2e`) | **77 passed, 5 skipped**, as before |

A scratch pinning check at 320 × 568 first reported cards 9 px apart. Measuring showed the wrapper heights were exact (screen less the navigation). Content above the section shifts by 9 px after load at that width, and the script measured the section's position only once. Re-measured at each step, all cards pin together. The earlier entry's 320 px readings (188 and 197 px) had the same cause.

**Known gaps:**
- The section is now about seven screens tall.
- The species cards repeat the species' name in the caption link under the title.
- At 320 px the site header is 127 px tall while `--nav-h` says 108 px (seen while measuring; it does not cover the cards, which sit centred below it). Not changed here.
- e2e still has no photos for the section (BACKLOG).

## 2026-11-25: "How we source facts" becomes pinned photo cards (owner request, no milestone; D-068)

The owner pasted the component kits' guide, which now lists a fourth kit, `scroll-cards`: full-screen photo cards that stay pinned while the next slides up over them. With it came a screenshot of the home section "How we source facts", and the request to "implement this to this page on the homepage". The kit was only in a Claude desktop scratch folder. It was copied to `~/Documents/component-kits/scroll-cards` together with the guide's newer copy, after a diff showed the guide only adds this kit. Frontend only; no API change.

**Frontend:**
- `src/components/ui/scroll-cards.tsx`: the kit's file, with the kit prompt's three fixes (`fill`, `sizes`, `max-w-full`) and these Wildward changes, each marked in the code:
  - `media` and `caption` fields, with `src` now optional;
  - a 55 % scrim under the text;
  - `h3` titles;
  - pinned below the sticky navigation;
  - a card with keyboard focus comes to the front;
  - a clipped photo layer and an empty alt on the fallback image.
  The kit's unused `TOP_VALUES` and `i` stay, because lint reports them as warnings, not errors (the prompt's fourth fix applies only to errors).
- `src/components/home/SourceCards.tsx` (new): the section. Heading and introduction centred above three cards, one per rule ("Sourced", "Measured", "Reviewed", with the rule text unchanged), then "Read the methodology". Each card shows a catalogue photo whole (WholePhoto, D-039), captioned with its species linked to its profile. A card without a photo keeps the navy panel.
- `src/app/page.tsx`: the old two-column section and `RULES` are replaced by `<SourceCards>`. The first card keeps the section's bird pick. The other two photos are picked after the globe, preferring a new animal group, so no other section's photos change.
- `src/app/globals.css`: `--font-tiemposHeadline` (Source Serif 4, a free stand-in for the kit's paid Tiempos Headline) and `--font-manrope`.
- `package.json`: `@fontsource-variable/source-serif-4` 5.3.1 and `@fontsource-variable/manrope` 5.3.0 (SIL OFL 1.1, checked in each package's LICENSE), self-hosted. No `next/font/google`, no `remotePatterns`, no demo route and no demo photos (CSP, D-039).

**Docs:** DECISIONS D-068, ARCHITECTURE (home row), BACKLOG (fixture photos line).

**Commands run, with results** (hand checks against the owner's own `next dev` on :3000 and API on :4010, which were not restarted; dev catalogue):
| Command | Result |
|---|---|
| `npx eslint` on the kit file as delivered | 0 errors, 2 warnings (unused `TOP_VALUES` and `i`), so fix 4 of the kit's prompt does not apply |
| frontend `npm run typecheck`, `npm run lint` | pass (lint: the kit's 2 warnings, 0 errors) |
| Scratch Playwright + axe checks of the section, Chrome, at 1512 × 860, 1280 × 720, 360 × 740 and 320 × 568 | Three cards ("Sourced", "Measured", "Reviewed"). Each pins at the same place below the navigation while the next slides up over it (card tops 274/274/274 px at 1512 × 860), and all three leave together at the end. Titles in Source Serif 4 Variable 900, descriptions in Manrope Variable, both fonts `loaded`. 6/6 images load (condor, North Atlantic right whale, Panamanian golden frog, each with its blurred fill), all same-origin; no off-site requests; no console errors or `next/image` warnings. Cards are 600 × 400 from `md`, 328 × 300 at 360 px and 288 × 300 at 320 px. Title, text and caption fit inside every card, with at least 32 px between text and caption. No horizontal overflow at any size. axe (WCAG 2.2 AA tags plus best practice) finds no violations at 1512, 1280 and 360 px. `color-contrast` is "incomplete" on the 10 text nodes over photos, as axe always reports text over images. The scrim guarantees at least 4.76:1 for white text |
| Scratch keyboard check (Tab and Shift+Tab through the three caption links) | Before the fix, Shift+Tab focused the whale and condor links underneath the frog card (`elementFromPoint` hit another card). After `has-[:focus-visible]:z-10`, all six steps are visible |
| frontend `npx playwright test` (full suite, includes `npm run build`; `E2E_DATABASE_URL` → Postgres.app `wild_e2e`) | **77 passed, 5 skipped**, as before. The suite's axe runs on `/` include the section; its cards have no photos there (one fixture photo) |

**Known gaps:**
- e2e does not see the cards' photos (BACKLOG: more synthetic fixture photos).
- The section is about three screens tall, with the kit's empty space around the first and last card.
- Two typefaces besides Plus Jakarta Sans on the home page (D-038 had one family). They are the kit's look, and the decision says how to drop them.
- Lint shows the kit's two unused-variable warnings.
- The kit's code has no licence notice, as with the other kits (D-063, D-067).
- Not checked: Safari and Firefox (`position: sticky`, `svh` and `:has()` are supported by current versions), and a real screen reader.

The owner pasted the component kits' guide, which now includes a third kit, `filmstrip-scrub` (a large preview over a strip of thumbnails, with a spring-loaded playhead). With it came a screenshot of the "Meet the animals" photo wall (D-063) and the request to "implement this instead of the screen section on the homepage". The kit was only in a Claude desktop scratch folder, which is deleted with its session. It was copied to `~/Documents/component-kits/filmstrip-scrub` beside the other two kits, with the guide's newer copy, after a diff showed it only adds the filmstrip. Frontend only; no API change.

**Frontend:**
- `src/components/ui/filmstrip-scrub.tsx` and `filmstrip-scrub-utils/motiq.ts`: the kit's files, with these changes, each marked in the code:
  - lint fixes without behaviour change (`useSyncExternalStore` for `hydrated`; two refs refreshed in layout effects instead of during render);
  - `timecode={false}` (no made-up timecode on photos);
  - `settle` (the preview rests on one whole photo once the pointer leaves or a drag ends);
  - an `<img>` lint comment on each of the two plain `<img>` tags.
- `src/lib/utils.ts` (new): a dependency-free `cn`.
- `src/components/home/SpeciesStrip.tsx` (new): the full-screen "Meet the animals" section.
  - 10 threatened species, each photo shown whole through `WholePhoto` (D-039) in the preview and in the thumbnails.
  - A panel names the current species: status badge, group, environments, places, "Open profile". Its height is fixed by stacking every species' details in one grid cell.
  - It steps to the next species every 4 s and turns back at the ends. It waits while pointed at, keyboard-focused, off screen or in a hidden tab.
  - "Pause motion" (WCAG 2.2.2), hidden with reduced motion. Lime playhead and outline.
- `src/app/page.tsx`: `stripPicks` (the wall's picking rules, 10 species, any photo shape) replaces `fitsWall`/`wallPicks`; `<SpeciesStrip>` replaces `<SpeciesWall>`.
- Deleted: `src/components/home/SpeciesWall.tsx`, `src/components/ui/picture-rail-gallery.tsx` (in git history and in `~/Documents/component-kits`).
- Comments updated in `globals.css` (the theme block now serves the globe) and `SpeciesGlobe.tsx`.

**Docs:** DECISIONS D-067, and a "replaced by D-067" line on D-063; ARCHITECTURE (home row); BACKLOG (fixture photos for the strip).

**Commands run, with results** (e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`; hand checks against the owner's own `next dev` on :3000 and API on :4010, which were not restarted):
| Command | Result |
|---|---|
| `npx eslint` on the kit files as delivered | 3 errors (`react-hooks/set-state-in-effect`, `react-hooks/refs` ×2) and 2 `<img>` warnings, as the kit's prompt predicted. Fixed as listed above, then clean |
| frontend `npm run typecheck`, `npm run lint` | pass |
| frontend `npx playwright test` (full suite, includes `npm run build`) | **77 passed, 5 skipped**, as before. The strip is not drawn there (one fixture photo) |
| Scratch Playwright + axe checks of the section on `next dev`, dev catalogue, Chrome | 10 frames. Playhead `rgb(217, 254, 143)` (lime). 40/40 images load, all same-origin; no console errors. axe (WCAG 2.2 AA tags plus best practice) finds nothing on the section at 1512 and 360 px, at rest and with the slider focused. Steps 0 → 1 after 4 s and turns back at the end. Holds for 9 s while pointed at, while paused and while off screen; resumes after "Resume motion". One Tab from the heading reaches the slider (`:focus-visible`), the arrows step one frame, Home and End jump, and it holds while focused. Hovering at 3.24 blends frames 3 and 4 (0.24), and leaving settles on frame 3. Mouse drag from 10 % to 90 % ends on frame 8. Touch drag works, and a vertical swipe on the strip scrolls the page 301 px. Reduced motion: `data-motion="static"`, no stepping, button hidden, the arrow jumps at once. No horizontal overflow from 320 to 1920 px; the whole strip is in view from 1280 × 720 up and on tablets. The panel height is constant across the 10 species at 320, 360, 768 and 1512 px |
| Production build (`NEXT_DIST_DIR=.next-scratch`, API on :4010) with `next start` on :3020 | CSP header sent, 10 frames, steps after 4 s, 40/40 images, no console errors, no off-site requests. The first attempt reused the e2e build, whose `/api/v1` rewrite points at the e2e API port, so the photos returned 500; that build was not used for the result. The scratch build added its folder to `tsconfig.json`; restored with `git checkout`, and the folder was deleted. Server stopped |

The first hand check found two layout problems, both fixed and re-checked. At 768 px the stacked strip was only 327 px wide (`justify-center` now applies from `lg` up). At 1280 × 720 the strip ended 37 px below the screen (its minimum width is now 28 rem). The first panel had a guessed minimum height that some species' details exceeded; it was replaced by the stacked grid cell.

**Known gaps:**
- e2e does not cover the strip (BACKLOG: more synthetic fixture photos).
- During a jump of several frames (End, or holding an arrow key), the slider's value climbs through each frame the playhead passes (the kit's design). Single steps report once.
- On a 360 px phone the thumbnails are about 26 px wide and show their whole photos small (D-039).
- The kit's code has no licence notice (as with the picture rail, D-063).
- Not checked: Safari and Firefox (the kit uses `color-mix()` and `backdrop-filter`, supported by current versions), and a real screen reader.

## 2026-11-25: Visitor accounts and one sign-in form for everyone (owner request, no milestone; D-066)

The owner reported that `/admin` sent them home although they had signed in as admin. The dev database showed why: their newest admin session was last used at 06:53 UTC on 24 November, almost 15 hours earlier, past the 12-hour idle limit. The D-065 guard therefore sent the browser home, as designed, and nothing on the site led to `/admin/sign-in`. The owner then asked for a sign-in or sign-up page for everyone: admins go to the admin page, and a regular person stays on the site. Public accounts are R2 in PLAN, and the privacy page promised "no accounts". The agent explained that, plus the lack of email (no verification, no reset). The owner chose "Public accounts now".

**Backend:**
- `src/db/schema.ts` and `0007_visitor_accounts.sql` (generated, reviewed): `public_users`, `public_sessions`.
- `0008_visitor_account_rules.sql` (hand-written):
  - visitor emails stored trimmed and in lower case, names trimmed and 1 to 80 characters;
  - trigger `account_email_once` on `public_users` and `staff_users`, so one email is never both (advisory lock per address, raised as 23505).
- `identity/`:
  - `account-session.service.ts`, `account.guard.ts`, `account.service.ts`, `account.controller.ts` (new): `POST /auth/sign-in` for everyone; `account/sign-up`, `me`, `logout`, `password` and `delete`;
  - `staff-sign-in.service.ts` (new): the staff sign-in code, moved unchanged out of `auth.controller.ts`, which still serves `POST /staff/auth/login`;
  - `staff-users.service.ts`: an invite is refused for a visitor address;
  - `login-throttle.ts`: `throwIfLimited`, and a per-address limit read from `LOGIN_IP_LIMIT`;
  - `identity.module.ts`: registers the new pieces.
- `config.ts`: visitor cookie names, and `LOGIN_IP_LIMIT` (default 20).
- `test/integration/accounts.spec.ts` (new, 19 tests).
- `openapi.json` re-exported.
- The dev database (`wild` on Postgres.app) was migrated with `npm run db:migrate`.

**Frontend:**
- `lib/api-client.ts` (new): the fetch and CSRF code, shared by `staff-api.ts` (now on it, without `login`) and `account-api.ts` (new, with `nextPath`).
- `lib/who.ts` (new): who is signed in, for the header and pages.
- `components/shell/AccountLink.tsx` (new), in `SiteHeader` and `NavLinks`:
  - **Sign in**, or the visitor's name (a person icon below lg), or Staff area;
  - `CompareCounter` shows "Comparing" from 440 px; the logo is a size smaller below 340 px.
- Pages: `sign-in`, `sign-up` and `account` (`components/account/`). `/admin/sign-in` and `StaffSignIn` are removed. Staff sign-out and set-password update the header.
- `staff-paths.ts`: only set-password is open.
- `robots.ts`: `/account` disallowed.
- Privacy page rewritten (accounts section, updated 25 November 2026).
- README.
- e2e:
  - `accounts.spec.ts` (new, 4 tests);
  - `staff-guard.spec.ts`, `staff-accounts.spec.ts`, `staff-editor.spec.ts`, `a11y-extra.spec.ts` and `release.spec.ts` use `/sign-in`; `/sign-up` joined the axe and reflow lists;
  - `playwright.config.ts` sets `LOGIN_IP_LIMIT=500` for the throwaway API.

**Docs:**
- DECISIONS D-066, plus a note on D-065.
- PLAN (the "Build R1 only" line points to D-066).
- BACKLOG (what is left of R2 accounts, and the shared-address limit).
- ARCHITECTURE, DATABASE, TESTING, ADMIN_GUIDE.
- DEPLOYMENT: `LOGIN_IP_LIMIT`, and restoring a backup brings deleted visitor accounts back.

**Commands run, with results** (backend tests on Postgres.app `wild_test` through a scratchpad Jest config, because `.env.test` points at Docker's 5433, which was not running; e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| read-only query on the dev database (no emails printed) | newest admin session last used 11-24 06:53 UTC, so idle-expired; no bug in the guard |
| `npm run db:generate`, `drizzle-kit generate --custom` | `0007` generated and reviewed; `0008` written by hand |
| backend `npm run typecheck`, `npm run lint` | pass |
| backend tests, all suites, in band | **292/292 pass** (273 before, plus 19) |
| backend build: `tsc -p tsconfig.build.json` into the scratchpad | pass. `npm run build` was not run, because it empties `dist/`, which the owner's running `nest start --watch` uses |
| `npm run openapi:export`, frontend `npm run contracts:generate` | written |
| frontend `npm run typecheck`, `npm run lint` | pass |
| frontend `npx playwright test` (full suite, includes `npm run build`) | first run 3 failed: 5 px of overflow at 320 px while comparing, and the test expected the name "Visitor Desk, your account" where Chrome gives "Visitor Desk , your account". Both fixed. Final run **77 passed, 5 skipped** (the new axe and reflow test runs on desktop only) |
| header measured on the owner's dev server at 320 to 1280 px, with and without species picked | no horizontal overflow; header heights as before (127 px at 320 to 340, 109 px below md, 89 px from md) |
| `npm run db:migrate` on the dev database | applied; both tables and both triggers present |
| headless Chrome on the owner's dev servers (:3000 → :4010), synthetic `dev-check-visitor@example.invalid` | sign-up from the header returned to `/about` with the name in the header; `/admin` sent the visitor home; `/account` showed the email; deleting the account returned home with Sign in. No console errors; 0 rows left for that address |

**Known gaps:**
- No email: addresses are not verified, and a forgotten visitor password cannot be reset (the address stays taken). Deleting an account for someone who cannot sign in takes a database statement.
- A school or office behind one address shares 20 attempts per 15 minutes.
- Nobody qualified has reviewed the privacy text.
- Signed-in visitors get nothing beyond the account itself yet; saved collections are R2.
- The staff sign-in was not tried on the owner's dev server: the agent does not have the owner's password. The e2e suite covers it.

## 2026-11-25: Staff area guard (owner request, no milestone; D-065)

The owner asked for an admin guard: someone without a staff session who opens the staff area is sent to the home page. Asked where sign-in should go, the owner chose a separate `/admin/sign-in` page. They also chose that editors keep the staff area, while admin-only pages send them home. Frontend only: the API already authorizes every staff request and did not change.

**Frontend:**
- `src/lib/staff-paths.ts` (new): the sign-in and set-password paths, the session cookie names, and which paths are staff, open or admin-only.
- `src/proxy.ts`: a staff page request without a session cookie gets a 307 to `/`, except sign-in and set-password.
- `src/components/admin/StaffSession.tsx`: the layout's gate sends the browser to `/` when the API answers 401, or when an editor opens an admin-only page (`/admin/staff`). Signing out also leads to `/`. The sign-in form is now `StaffSignIn`. It goes to `/admin` after sign-in, and straight there if already signed in.
- `src/app/admin/sign-in/page.tsx` (new).
- e2e: `staff-guard.spec.ts` (new, 4 tests). `staff-accounts.spec.ts` checks that an editor is sent home from `/admin/staff` and that a disabled account's next staff page leads home. Sign-in helpers and the axe and CSP page lists use `/admin/sign-in`.
- README: the new sign-in address.

**Docs:** DECISIONS D-065; ARCHITECTURE (staff area rows); ADMIN_GUIDE and DEPLOYMENT (sign in at `/admin/sign-in`); TESTING.

**Commands run, with results** (e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| frontend `npm run typecheck`, `npm run lint` | pass |
| frontend `npx playwright test` (full suite, includes `npm run build`) | **70 passed, 4 skipped** (62 before, plus the 4 guard tests in both projects) |
| `curl` against the owner's running dev server on :3000 | `/admin` and `/admin/staff` → 307 to `/`; `/admin/sign-in` and `/admin/set-password` → 200 |

Backend: no code change, so no backend commands were run.

**Known gaps:**
- The proxy checks only that a session cookie exists. A stale or forged cookie reaches the page shell, which shows "Loading…" until the API answers 401 and the browser goes home. No staff data is served to it.
- A session that expires while someone is working still shows API errors on that page; the next staff page they open sends them home.

## 2026-11-25: A globe of threatened species on the home page (owner request, no milestone; D-064)

The owner asked where the testimonial globe kit was (`~/Documents/component-kits/testimonial-globe`). The agent had left it out: PLAN §4 says "Avoid 3D globes", and its round pins crop photos, against D-039. The owner answered "ok break the rules then". The globe went in as its own section after the photo wall (D-063); the owner had not said whether to replace the wall.

**Backend:**
- New `GET /api/v1/map/pins?species=a,b,…` (1 to 48 slugs). It gives one point inside the smallest country, sea or ocean where each published species is recorded as living (native or reintroduced, present). Firmer records come first. The point is rounded to 0.001°. Hidden-location species never get one. Code: `GeoRepository.pins`, `PinsQuery` / `SpeciesPinsDto` in `geography/dto.ts`, and the controller route.
- `geography.spec.ts`, 4 tests:
  - the smallest place, with a point inside it (Kenya over Tanzania, Fiji over the Coral Sea and the South Pacific Ocean, across 180°);
  - `hide_regions` never pinned, `generalize_country` pinned to its country;
  - drafts and introduced, vagrant and extinct records never pinned (a synthetic species published through the real workflow);
  - list validation.
- `openapi.json` re-exported.

**Frontend:**
- `cobe` 2.0.1 (MIT), installed with `--save-exact`; it has no dependencies of its own.
- `src/components/ui/testimonial-globe.tsx`: the kit's component, with these changes, each marked in the code: plain text instead of quotations, no counters, a profile link on the name (24 px tall), names that wrap, no announcements while the globe turns on its own, and lint fixes.
- `src/components/home/SpeciesGlobe.tsx` (new): the full-screen "Around the world" section.
  - The card text comes from catalogue data (status, scope, year, place and how many more places).
  - "Pause motion" stops the rotation and every CSS animation (WCAG 2.2.2); it is hidden with reduced motion.
  - The globe loads within 600 px of the screen.
- `src/app/page.tsx`: `globePicks` (after the wall; pins at least 20° apart, then 10°; a new group preferred; at most 8, west to east) and the pins request.
- `src/app/globals.css`: chart colours 1 to 5, all lime.
- `src/contracts/api.d.ts` regenerated.

**Docs:** DECISIONS D-064; PLAN §4 points at the exception; ARCHITECTURE (home row, new endpoint); DATA_SOURCES (cobe and its embedded land map); TESTING; BACKLOG (fixture photos now cover the globe too).

**Commands run, with results** (backend tests on Postgres.app's 5432 through the scratchpad Jest config; e2e with `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| `npm view cobe@2`, `npm pack cobe@2.0.1` (read, not run) | MIT; the bundle has no URLs, and its land map is an embedded `data:` image |
| backend `npm run typecheck`, `npm run lint` | pass |
| backend tests, all suites, in band | **273/273 pass** (269 before, plus 4). The first run failed one region-page test: the new test had published a species with a record in Peru, which that test expects to list nothing. It now uses Japan, Chile and Mongolia |
| `npm run openapi:export`, frontend `npm run contracts:generate` | written |
| frontend `npm install cobe@2.0.1 --save-exact` | installed, 0 vulnerabilities |
| frontend `npm run typecheck`, `npm run lint` | pass |
| frontend `npx playwright test` (full suite, includes `npm run build`) | **62 passed, 4 skipped**, as before. The globe is not drawn there (one fixture photo) |
| Scratch check of a production build (`next start`, strict CSP) against this change's API, dev catalogue, Chrome + axe | WebGL ready; 8 pins in 8 places (USA, Nicaragua, Luxembourg, Rwanda, Madagascar, Nepal, Indonesia, New Zealand); axe (WCAG 2.2 AA tags plus the structure rules) finds nothing on the section at 1280 and 360 px, at rest and with a pin focused; Tab reaches the map link, the pause button, then one pin, and the arrow keys move between pins and update the card; "Pause motion" stops the pins and the CSS animations; with reduced motion nothing moves and the button is hidden; the card's text is not announced while the globe turns and is announced once a pin is picked; no overflow at 320, 640, 1280 and 1920 px; no console or CSP errors, no off-site requests, no failed images. The first run found clustered, overlapping pins in Central America and the Caribbean (now kept 20° apart) and names cut off on phones (now wrapping); both re-checked |

**Known gaps:**
- e2e does not cover the globe or the wall (BACKLOG).
- A pin marks one place where the species lives, chosen by size, not the species' range. Places that are far apart (for example the parts of Malaysia) can put a pin a few hundred kilometres from the species.
- The globe's land map ships inside `cobe` under its MIT licence; the package does not say where the map came from.

**Correction to the photo wall entry below** ("the owner's own servers untouched"): the `npm run dev` the agent started in that session failed on the busy port 4010, but its watcher kept running. It rebuilt `dist/` on later edits, and at 00:58 its server took port 4010, so the owner's own `npm run dev` (started 01:11) could not start. At the owner's request ("rebuild and restart the api") the agent stopped it at 01:15. It then made the owner's watcher rebuild and restart, by adding a blank line to `src/main.ts` and removing it again (the file is identical to git). Checked afterwards: health ok, `GET /map/pins` and card photo sizes served, and the home page on the owner's dev server shows the wall (7 frames) and the globe (WebGL ready, 8 pins) with no errors.

## 2026-11-25: A photo wall of threatened species on the home page (owner request, no milestone; D-063)

The owner asked to use the picture-rail gallery kit (`~/Documents/component-kits/picture-rail-gallery`, made in a Claude desktop session; the kits were first copied there from the session's temporary folder) "for animals on the main home page", with its own screen component.

**Backend:**
- `CardImageDto` gains `width` and `height`, the original image's pixel size. They are read in `CARD_IMAGE` (`catalogue-sql.ts`) and returned by `selectCards` (species lists, map, regions, related) and by the group tile examples in `GET /filters`.
- `catalogue.spec.ts`: the card photo's width and height equal the stored original's.
- `openapi.json` re-exported.

**Frontend:**
- `src/components/ui/picture-rail-gallery.tsx`: the kit's component, copied as-is apart from 24 px carousel-dot buttons (WCAG 2.2 target size) and one lint comment on its `<img>`. No demo route or demo photos (third-party CDN).
- `src/components/home/SpeciesWall.tsx` (new): the full-screen "Meet the animals" section. Up to 7 threatened species as framed catalogue photos in their own shape. Each frame names the species, its scientific name and IUCN category; its back label gives the group, environments, assessment and places. There is a link to the last species lit and one to all threatened species. The rail is hung when the section is within 600 px of the screen.
- `src/app/page.tsx`: the threatened list grows to 48. `fitsWall` and `wallPicks` choose the wall after the other photo sections (no repeats, categories in turn, a new group per frame). The section sits after the numbers band.
- `src/app/globals.css`: shadcn-style colour names mapped onto the palette (`@theme static`), and `dark:` always on.
- `src/contracts/api.d.ts` regenerated.

**Docs:** DECISIONS D-063; ARCHITECTURE (home row, also corrected: the hero is the owner's collage with no caption; `GET /species` card images); BACKLOG (fixture photos so e2e covers the wall).

**Commands run, with results** (Docker not running: backend tests used the scratchpad Jest config that changes only the port to Postgres.app's 5432; e2e used `E2E_DATABASE_URL` → Postgres.app `wild_e2e`):
| Command | Result |
|---|---|
| backend `npm run typecheck`, `npm run lint` | pass |
| backend tests, all suites, in band | **269/269 pass**, 17 suites |
| `npm run openapi:export`, frontend `npm run contracts:generate` | written; `CardImageDto` has `width` and `height` |
| frontend `npm run typecheck`, `npm run lint` | pass |
| frontend `npx playwright test` (full suite, includes `npm run build`) | **62 passed, 4 skipped**, as before. The wall is not drawn there: the fixtures' one photo goes to the home cards |
| Scratch Playwright + axe check of the wall against the dev catalogue (this change's API on :4020, `next dev` on :3020; the owner's own servers untouched) | Desktop 1280 and 360 px: 7 frames, each frame's shape equals its photo's (no crop); axe (WCAG 2.2 AA tags, plus the structure rules) finds nothing on the section, with and without the lifted view open; keyboard: Tab into the rail, arrows, Enter lifts, Escape closes and focus returns to the frame, Tab reaches the profile link; no horizontal overflow at 320, 640, 1280 and 1920 px; reduced motion: nothing lights on its own; no console errors, no off-site requests, no failed images. The first run found 6 px carousel dots (axe `target-size`, 360 px) and photos that did not load in the phone carousel until swiped to; both fixed, then re-checked |

**Known gaps:**
- The e2e suite does not cover the wall (BACKLOG: more synthetic fixture photos).
- With today's 48-species list the wall alternates CR and EN; no VU species is in the list, because it is sorted most threatened first.
- Running `next dev` with another build folder added that folder to the frontend `tsconfig.json` (removed again). It also added Next.js's generated agent-rules block to the frontend `AGENTS.md`, which is left for the owner to keep or drop.

## 2026-11-24: Security review, then fixes from easiest to hardest (owner request, no milestone; D-061, D-062)

The owner asked to discuss security, authentication and authorization, then to fix the findings "from the easiest to hardest". The review read PLAN §7, §9 and §13, D-010, D-029 and D-030, `src/identity/*`, the guards on every controller, the auth tests, the revalidate route and the staff API client.

**1. Admin-only routes are a reviewed list (D-061).** `auth.spec.ts` reads every `@Roles('admin')` route from the running app's controllers (`ROLES_KEY` is exported from `staff.guard.ts`). It checks that set against a written list and calls each route as an editor (403 `FORBIDDEN`) and as an admin (past the role check). Before, only 6 of 13 admin-only routes had an editor-403 test. Removing `@Roles('admin')` from media reject made the test fail, as it should; the file was restored.

**2. Device cookies against lockout abuse (D-061).** A stranger who knew the admin's email could keep the account locked indefinitely, at one wrong guess every 15 minutes.
- A successful sign-in now sets `__Host-ww_device` (HttpOnly, `SameSite=Strict`, 180 days, rotated on every sign-in). A browser with a valid device token is not affected by the email lockout and has its own failure count.
- New table `staff_devices` (generated migration `0006_staff_devices.sql`) stores only the SHA-256, at most 10 per user.
- `LoginThrottle` gains device counts and `checkIp`. `setCookie` takes `sameSite`.
- The privacy page (frontend) lists the device cookie and what is stored about it.

**3. Staff accounts (D-062), PLAN §7, open and unassigned until now.**
- **API:**
  - `GET/POST /staff/users`, `PUT /staff/users/:id`, `POST /staff/users/:id/link`, `POST /staff/users/:id/sign-out` (admin only);
  - `POST /staff/auth/password` (session + CSRF);
  - `POST /staff/auth/link/check` and `/link/redeem` (no session; Origin check and the login's per-IP budget).
- **Links:** one-time 32-byte tokens in `staff_tokens` (hash only), lasting 7 days for an invite and 24 hours for a reset. They are shown once and carried in the URL fragment. Redeeming ends every other session, device and link.
- **Disabling** ends sessions, devices and links in one transaction. An admin cannot change their own role or disable themselves.
- **CLI** `npm run staff:link -- <email>` (`dist/cli/staff-link.js`): a recovery link when nobody can sign in. Audited with no actor.
- **Web:**
  - `/admin/staff`: list, invite, per-account actions, a link panel shown once;
  - `/admin/account`: change your password;
  - `/admin/set-password`: no session; it reads the token from the fragment, then strips it from the address bar.
  - The staff bar shows "Staff" to admins only, and your name links to your account.
- **Docs:** DECISIONS D-061 and D-062; ARCHITECTURE, ADMIN_GUIDE (new "Staff accounts" section), DATABASE, TESTING, DEPLOYMENT (recovery), BACKLOG (TOTP and a breached-password list, both need a decision or a licence check), AGENTS and README (commands).

**Commands run, with results** (Docker not running: backend tests used a temporary Jest config in the session scratchpad that loads `.env.test` and changes only the port to Postgres.app's 5432; the repo's `.env.test` was not changed):
| Command | Result |
|---|---|
| `npx drizzle-kit generate --name staff_devices` | `0006_staff_devices.sql`: one CREATE TABLE, its FK and index, nothing else |
| backend `npm run typecheck`, `npm run lint`, `npm run build` | pass; `dist/cli/staff-link.js` built |
| backend tests, all suites | **269/269 pass**, 17 suites (254 before; new: admin-only route list, device cookie, throttle device unit test, 12 in `staff-users.spec.ts`) |
| `npm run staff:link` against `wild_test` | unknown email → exit 1 "No staff account has that email"; known → reset link, audit "(server CLI)" with no actor |
| `npm run openapi:export`, frontend `npm run contracts:generate` | written |
| frontend `npm run typecheck`, `npm run lint` | pass |
| frontend `npx playwright test` (full suite) with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` | **62 passed, 4 skipped** (60 before, plus `staff-accounts.spec.ts` at desktop and 360 px). The first run of the new spec failed twice, for two reasons. First, the password hint was inside its `<label>`, so the field's accessible name included the hint; it now sits outside, linked with `aria-describedby`, on both password forms. Second, `getByRole('alert')` also matched Next.js's route announcer. |

**Known gaps:**
- Changing a staff member's name or email is not built: disable the account and invite again.
- Two-factor sign-in and a breached-password list are not built (BACKLOG). The first needs the owner's decision. The second needs a list whose licence has been checked.
- The login throttle is still in memory (D-010): a restart clears its counts.

## 2026-11-24: Docs and code review pass (owner request, no milestone)

The owner asked for the docs to be read, the code analysed, and any errors fixed. Read: PLAN, AGENTS, ARCHITECTURE, README, TESTING, DATABASE, DEPLOYMENT, DATA_SOURCES, METHODOLOGY, ADMIN_GUIDE, BACKLOG, the latest DECISIONS and COMPLETED_TASKS entries. Reviewed: identity, editorial (publish, rollback, checklist, content repository), catalogue SQL and repository, geography, media, support directory, safe-fetch, importer, status-check, validate-catalogue, publish-drafts, and the frontend revalidate route and API client.

**Code:** no defect found. The baseline was green before any change (below). No backend code was changed.

**What changed (docs, backend):**
- **`DEPLOYMENT.md`, a real deployment break.** "First deployment" seeded regions and then imported `catalogue/batch-1.json`, but never ran `seed-vocab`. Batch 1 and 2 use 21 habitat and 18 threat `w-` codes, so the import would stop with "Unknown habitat". Added `node dist/cli/seed-vocab.js` after `seed-regions` (and to the restore runbook's skip list). "Not done" no longer says there is no CI: the workflows exist (D-033) but have not run on GitHub.
- **`AGENTS.md`, `README.md`:** `npm run db:seed:vocab` added to the command lists and the local setup. README:
  - the status line said "43 species with checked sources"; it now gives the import files' 83 (3 + 40 + 40) and says many facts are still second-hand (D-047);
  - the e2e database can be overridden with `E2E_DATABASE_URL`;
  - the layout lists `seed-vocab`, `status-check` and `publish-drafts.mjs`.
- **`DECISIONS.md`:** D-058 (smaller home headline) was referenced but had no section, a gap noted on 2026-11-24. Written up from the 2026-11-23 log entry; the CSS values were checked against `globals.css`.
- **`TESTING.md`:** `staff-editor.spec.ts` added to the e2e table. "Not covered" now says the draft form is driven in the browser up to Submit; submit, publish, rollback and media review are not.
- **`BACKLOG.md`:** the Protomaps basemap moved out of R4; it was built at the owner's request (D-060).
- **`DATA_SOURCES.md`:** batch 2's 40 photos added to the photographs row. The habitat/threat row says our own `w-` lists are in use, not the IUCN schemes.
- **`METHODOLOGY.md`:** the photographs rule follows D-055. The internal "falls short" note was dated 2026-11-21 and said habitats and threats were empty; it now covers habitats, threats, range maps, climate and the five owner-supplied header pictures.
- **`ARCHITECTURE.md`:** `seed-vocab` in the CLI list; `/credits` shows the credit line, not a separate creator field (`PhotoCreditDto` has none).

**What changed (frontend):** `src/app/methodology/page.tsx`. The public page said "Every photo shows its creator and licence", which stopped being true with D-055 (no credit on pictures). It now says each photo's credit and licence are listed under Sources on its profile and on the photo credits page (linked). "Updated" is 24 November 2026.

**Commands run, with results:**
| Command | Result |
|---|---|
| backend `npm run typecheck`, `npm run lint` (before any change) | pass |
| backend tests (Docker not running, so a scratch Jest config pointing `.env.test` at `wild_test` on Postgres.app 5432, `--runInBand`; the repo's `.env.test` was not changed) | **254/254 pass**, 16 suites |
| frontend `npm run typecheck`, `npm run lint`, before and after the edit | pass |
| frontend `npx playwright test e2e/pages.spec.ts e2e/release.spec.ts e2e/a11y-extra.spec.ts` with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` (its web server runs `npm run build`) | build passes; **23 passed, 3 skipped** (`a11y-extra` is desktop-only) |

No backend code changed, so the backend tests were not run again after the edits.

**Known gaps (not changed, for the owner):**
- The methodology page's photographs rules ("We use only images under CC0, the Public Domain Mark, CC BY or CC BY-SA") are not yet true for the five header pictures. They are already launch blockers (OWNER_REVIEW 9–13).
- PLAN §3 still calls the Protomaps basemap "an optional later upgrade". PLAN is the spec, so it was left as written; D-060 records the change.
- `scripts/publish-drafts.mjs` reads `../.env` and fails without one. It is a dev tool and is not used in production.

## 2026-11-24: Interactive map on a self-hosted Protomaps basemap (owner request, D-060)

**What changed (frontend):**
- `components/map/WorldMap.tsx`:
  - Draws the self-hosted Protomaps dark theme (`pmtiles://` from `/basemap/world.pmtiles`, with fonts and icons from `/basemap/`) when the file is there, and the Natural Earth land of D-004 when it is not.
  - With `interactive`: count shading, a hover label (mouse only), click/tap selection reported through `onPick`, and `linkedSpecies` outlines. All of it uses feature state.
  - Errors after the first frame no longer replace the map.
- `components/map/MapExplorer.tsx`:
  - Selection state and a panel in the map's corner: type, name, count, link to the region page, close.
  - The list narrows to the selection, with "Show all".
  - List rows outline their places on hover or focus.
  - A short hint under the legend.
- `components/map/MapLegend.tsx`: the count steps as swatches (`counts`), and a note that seas and oceans are shaded more lightly.
- `components/map/colors.ts`: `COUNT_STEPS`, `countStep`, `focus`, `marineFactor`.
- `lib/labels.ts`: `REGION_TYPE_LABEL`, now shared with region pages.
- New `scripts/fetch-basemap.mjs` (`npm run basemap:fetch`). `public/basemap` is git-ignored.
- New dependencies, exact versions: `@protomaps/basemaps` 5.7.2 and `pmtiles` 4.5.0 (BSD-3-Clause), plus `fflate` (MIT).
- e2e, `geography.spec.ts`: selecting Tanzania narrows the list, links to `/regions/tanzania`, and clearing brings the list back.

**What changed (docs):** D-060, D-004 (note), `DATA_SOURCES.md` (basemap rows, approved), `DEPLOYMENT.md` (fetch step), `ARCHITECTURE.md`, `AGENTS.md` (command).

**Commands run, with results:**
| Command | Result |
|---|---|
| OSM Tile Usage Policy, OSM copyright page, Protomaps docs, npm registry and GitHub licence checks | read 2026-11-24; summarised in D-060 and `DATA_SOURCES.md` |
| download and run the `pmtiles` CLI (go-pmtiles 1.31.2) | **not run**: blocked by the agent's permission rules. `world.pmtiles` does not exist yet |
| frontend `npm run basemap:fetch -- --skip-tiles` | fonts (13 MB) and dark icons fetched; `/basemap/fonts/Noto%20Sans%20Regular/0-255.pbf` and `/basemap/sprites/v4/dark.json` return 200 from the dev server |
| the Protomaps-mode style (77 layers) through `validateStyleMin` | 0 errors |
| Playwright on the dev site `:3000`, fallback basemap | world view shaded in 4 steps, oceans lighter. Hover over the USA: label "United States of America · 14 species" and an outline. Click: panel, "14 of 27 species in this view are recorded in United States of America", 14 rows. Clear: back to 27. Pointing at African penguin outlines Namibia, South Africa and the South Atlantic Ocean. Tanzania: "8 of 26". At 360 px with touch: tap selects, no hover label, 0 px overflow. No request to another origin |
| `HEAD`/`Range` on `public/` files from Next.js | `Accept-Ranges: bytes`, 206 for a range request |
| frontend `npm run typecheck`, `npm run lint`, `npm run build` | pass |
| frontend `npm run test:e2e` with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` on 5432 | **60 passed, 4 skipped** (58 before, plus the new test at desktop and 360 px) |

**Follow-up, same day: bigger photos in the map list (owner request).**
- `SpeciesRow`: the photos are 136 px on phones (was 104), 208 px on tablets, 160 px at lg and 200 px from xl (was 120).
- `MapExplorer`: the list column is 30rem from xl, and one column below lg.
- Measured: 200 × 133 at 1512 px, using the 640 px variant on a 2× screen. No overflow at 360, 768, 1024, 1280 or 1512 px.
- typecheck, lint and build pass.
- e2e `geography`, `critical`, `release` and `a11y-extra`: **34 passed, 4 skipped**.

**Follow-up, same day: a bigger map, smaller list text, narrow side margins (owner request).**
- `globals.css`: new `.wrap-wide`. `map/page.tsx` uses it.
- `MapExplorer`: list 28rem from xl, gap 2rem, and the map fills the window under the nav from lg. The heading is `text-xl`.
- `SpeciesRow`: text 15, 13 and 12 px.
- Measured on the dev site:

  | Width | Map | Side margins |
  |---|---|---|
  | 1512 × 945 | 966 × 815 (was 806 × 662) | 32 px (was about 92) |
  | 1280 × 800 | 734 × 670 | 32 px |

  The map's lower edge is inside the window at both widths. No horizontal overflow and no text overflow at 360, 768, 1024, 1280 or 1512 px.
- typecheck, lint and build pass.
- e2e `geography`, `critical`, `release` and `a11y-extra`: **34 passed, 4 skipped**.

**Follow-up, same day: Antarctica cut, a 3:2 map (owner request).**
- `geo.ts`: `WORLD_VIEW` and `viewFor`.
- `WorldMap`: `fitView`, and `minZoom` −2.
- `MapExplorer`: the map box is 3:2 from lg, and a view that spans every longitude asks for the whole world.
- Measured on the dev site:

  | Width | Map | Species listed |
  |---|---|---|
  | 1512 × 945 | 966 × 643, 202 px of page below it | 79 |
  | 1280 × 800 | 734 × 489 | 79 |
  | 1024 × 768 | 542 × 446 | 79 |
  | 768 | 702 × 561 | 79 |
  | 360 (portrait phone) | 318 × 405 | 76 (the view covers ±141°) |

  No overflow at any of these widths.
- The first try let `min-height` widen the 3:2 box to 670 px in a 544 px column at 1024 px; `w-full` fixed it.
- typecheck, lint and build pass.
- Full e2e: **60 passed, 4 skipped**.

**Follow-up, same day: scrolling moves the page, Ctrl + scroll zooms the map (owner request).**
- `WorldMap`:
  - `cooperativeGestures: true`, with our own hint texts;
  - the hover label clears on `cooperativegestureprevented`;
  - the wrapper is `isolate`.
- `globals.css`: the hint is styled in the site's type.
- `MapExplorer`: the hint under the legend says how to zoom.
- Playwright on `:3000` at 1512 × 945:

  | Action | Page scroll | Map view |
  |---|---|---|
  | Plain wheel over the map | 780 → 1080 | unchanged; hint shown |
  | Ctrl + wheel | stays at 780 | zoomed in |

  - The hover label clears when the hint shows.
  - The first try showed the hint's scrim over the sticky nav. With `isolate`, the topmost element at the logo is the nav again.
  - At 360 px with touch, a tap still selects Tanzania.
- typecheck, lint and build pass.
- Full e2e: **60 passed, 4 skipped**.

**Follow-up, same day: the Protomaps basemap fetched and checked.**
- The owner's `brew install pmtiles` had not completed: `brew info` said "Not installed". The agent ran `brew install pmtiles` (1.31.2, Homebrew core, BSD-3-Clause), then `npm run basemap:fetch`.
  - Result: `world.pmtiles`, 45.1 MB, zoom 0–6, 3,399 tile entries, OSM data of 2026-11-23, in 41 s. Fonts and icons came to 13 MB.
- Playwright on `:3000` at 1512 × 945, on the world view, Tanzania, Europe and the African penguin profile:
  - 38 range requests to `/basemap/world.pmtiles`;
  - 0 requests to another origin and 0 console errors;
  - the attribution reads "Boundaries: Natural Earth (public domain) | Protomaps © OpenStreetMap";
  - selecting Tanzania works over the new basemap.
- `WorldMap`: the labels are brighter (the theme's greys were muddy over the lime shading).
- `MapExplorer`/`WorldMap`: the selection panel and the pointer label are opaque.
- Sizes in the docs, README, `.gitignore` and the fetch script corrected from estimates (60 and 80 MB) to the measured 45 MB plus 13 MB.
- typecheck, lint and build pass.
- Full e2e, now served the basemap: **60 passed, 4 skipped**, including the CSP and offline profile checks.

**Known gaps:**
- Our 1:110m Natural Earth shapes sit roughly on the detailed coastlines. Small mismatches are visible at zoom 4–6.
- The basemap is fixed at build `20261123`. Updating it means changing `BUILD` in `scripts/fetch-basemap.mjs` and fetching again.
- A machine without `public/basemap/` (for example CI) uses the Natural Earth fallback and logs one 404 per map load.

## 2026-11-24: Four UI bug fixes and the population key fact (owner request, D-059)

A UI review of the running dev site (screenshots of 9 pages at 1440 × 900 and 360 × 740) found these four bugs; the owner asked for them to be fixed together with the profile's population fact.

**What changed (frontend):**
- **Explore Apply bar:**
  - `components/explore/FilterDrawer.tsx` sets `data-dirty` once a filter changes, and scrolls the input just used clear of the bar.
  - `app/species/page.tsx`: the bar has the `filter-apply` class.
  - `app/globals.css`: on md+ the bar sits after the filters until something changes, then is pinned. Every filter input has a 6rem bottom scroll margin.
  - The phone drawer is unchanged.
- **Header:**
  - `components/SiteHeader.tsx`: a 12 px column gap.
  - `components/shell/CompareCounter.tsx`: "Comparing" is visually hidden below 380 px (was 360 px); it stays in the accessible name.
- **Map list:**
  - New `components/SpeciesRow.tsx`, a compact row: thumbnail shown whole, status, names, note.
  - `components/map/MapExplorer.tsx` uses it on every screen size, as the owner chose.
  - Below `lg` the list shows 12 rows and a "Show all N species" button, which moves focus to row 13.
- **Filters that cannot narrow anything:**
  - `onlyOneChoice` in `lib/explore-params.ts`, used by `app/species/page.tsx` (the Trend filter goes) and `app/regions/[slug]/page.tsx` (for example Namibia's Origin and Season).
  - Explore's lead names only the filters on offer.
- **Population key fact:**
  - `headlineEstimate` in `lib/labels.ts`.
  - `app/species/[slug]/page.tsx` shows, for example, "19,800 mature individuals / Wild · Global · 2024", plus "and N more estimate(s)" linking to "How many remain?".
- **e2e:**
  - `content.spec.ts`: the population fact (range, wild before captive, qualitative, none).
  - `critical.spec.ts`: the Apply bar, desktop only.
  - `pages.spec.ts`: the counter gap.
  - `geography.spec.ts`: one-choice filters on region pages.
- **Docs:** D-059.

**Commands run, with results:**
| Command | Result |
|---|---|
| Playwright on the dev site `:3000`, before the change | `/species` 1440 × 900: the bar covers the group list on load. Header at 360 px with 2 species in compare: 0 px between logo and counter. `/map` at 360 px: 37,662 px tall |
| same, after | `/species`: bar `static` on load; after ticking "Bird" it is `sticky`, the page moves 83 px and the checkbox ends 9 px above the bar. Phone drawer bar still pinned. Header gap: 50, 90, 105, 28 and 52 px at 320, 360, 375, 390 and 414 px, no overflow. `/map` at 360 px: 4,640 px with 12 rows; "Show all 79 species" reveals 79 rows and focuses row 13; 0 px overflow; thumbnails load the 320 px variant. Desktop `/map` unchanged at 2,254 px, button hidden. No Trend filter on `/species`; `/regions/namibia` offers Animal group and Status only, and Origin returns with `?origin=native`. Profiles: African penguin "19,800 mature individuals / Wild · Global · 2024", axolotl "50–1,000 mature individuals / Wild · Global · date not stated" |
| frontend `npm run typecheck`, `npm run lint`, `npm run build` | pass |
| frontend `npm run test:e2e` with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` on 5432 | **58 passed, 4 skipped** (53 and 3 before; the new Apply bar test is desktop-only, so it is skipped at 360 px) |

**Known gaps:**
- On desktop, Apply is not in view until a filter changes. Applying on every tick is a separate improvement the owner has not asked for.
- Many dev profiles now show "date not stated" under the population figure, because their estimates have no reference year. That is a content gap, not a display one.
- D-058 (smaller home headline) is referenced in the entry below but has no section in `DECISIONS.md`.

## 2026-11-23: A smaller hero headline on the home page (owner request, D-058)

**What changed (frontend):**
- `src/app/globals.css`: `h-hero` is `clamp(2rem, 4.1vw, 3.875rem)` instead of `clamp(2.5rem, 5.4vw, 5rem)`, with `line-height: 1.06` and `letter-spacing: -0.03em` to keep three short lines readable at the smaller size. The headline no longer covers the animals' faces in the collage. Only the home hero uses `h-hero`, so `h-page` and `h-section` are unchanged.
- **Docs:** D-058.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck` | pass |
| frontend `npm run lint` | pass |
| Headless Chromium at 1440px and 360px | headline 59.0px and 32.0px, no horizontal overflow at either width |

## 2026-11-23: Staff form editor, published photos in the admin pages, fewer mandatory fields (owner request, D-057)

**What changed (backend):**
- `StaffSpeciesDto.publishedPhotos`: the photos of the published revision, each with that revision's alt text, caption, credit and licence snapshot, the asset's review state now, and its pixel size. One extra query per species list, joined from `revision_media`.
- `ChecklistItem`/`ChecklistItemDto` gained `blocking`. `checklistPasses` ignores non-blocking items, and the submit/publish 422 lists only blocking failures.
- The provider identifier item is now `blocking: false` with a longer message saying why it is still worth filling in. Everything else in the checklist is unchanged.
- `openapi.json` re-exported; the frontend contract regenerated.

**What changed (frontend):**
- New `src/components/admin/StaffThumb.tsx`: a thumbnail of a published photo, through the staff preview route (session cookie, any review state), or a "none" box.
- `/admin`: a thumbnail next to every species. `/admin/species/[id]`: a new "Photos on the live version" section with alt text, caption, credit, licence, a warning when the asset is back in review or rejected, and a link to the Media page. The identifier section says it is optional and why it is still useful.
- New `src/components/admin/editor/`: `fields.tsx` (labelled inputs, a tag input, a repeatable row list), `PhotoPicker.tsx` (pick from approved images, alt text, caption, reorder, remove) and `ContentForm.tsx` (photos, names, group, environments, overview, classification, the "Not assessed" and "Unknown" switches, diet and diet tags, climate ranges, measurements, biology, conservation actions), plus `pruneEditorial`/`cleanContent`, which drop blank text and renumber photo positions and roles before saving.
- `/admin/revisions/[id]`: the form replaces the JSON box for that content. The JSON box stays under "Advanced" for the rows that each need a source id, with "Apply this JSON to the form". The checklist marks advice with "recommended, does not block"; "Unsaved changes" is shown, and submit waits until the draft is saved.
- `/admin/media`: the source page and licence deed URLs are labelled "(optional)", a missing source page is no longer coloured as an error, and the required fields are marked. The credit line says why it is required.
- New `e2e/staff-editor.spec.ts` (2 tests × 2 viewports).
- **Docs:** D-057; `ARCHITECTURE.md` (staff area and staff endpoints); `ADMIN_GUIDE.md` (checklist, "Editing a draft", image fields).

**Commands run, with results:**
| Command | Result |
|---|---|
| backend `npm run typecheck`, `npm run lint` | pass |
| backend tests (Docker was not running, so through a scratch Jest config pointing `.env.test` at `wild_test` on Postgres.app 5432, `--runInBand`) | **254/254 pass** (16 suites; 252 before, plus the two new ones) |
| backend `npm run openapi:export`, frontend `npm run contracts:generate` | done |
| frontend `npm run typecheck`, `npm run lint`, `npm run build` | pass |
| frontend `npm run test:e2e` with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` | first run: the new editor test failed on a selector (`getByRole('alert')` also matches Next.js's route announcer). After the fix: **53 passed, 3 skipped** (49 before, plus 2 new tests at desktop and 360 px) |
| Playwright screenshots of `/admin`, `/admin/species/[id]` and the editor against the e2e stack | thumbnail or "none" per species; the live photo with its alt text and credit; the form sections and the tag input render at 1280 px |

**New tests:**
- backend: a species with no identifier publishes and the checklist reports the identifier as `blocking: false` advice; the staff species carries the published photo with its snapshot credit and the asset's current review state; the "blocks submit" test now asserts that the identifier is *not* a reason for the refusal.
- e2e: the staff list shows a real photo; the form saves overview, a diet tag, the two switches and a photo with alt text and reads them back; saving a photo without alt text is refused in the browser.

**Known gaps:**
- Assessments, population estimates, places, habitats, threats, citations and support links are still JSON (D-011). Live preview and the diff against the published version are still not built.
- A photo's credit, licence and creator are still edited only on the Media page, not in the species editor.
- The editor loads the newest 200 images for the picker; a larger library would need paging or a server-side search.
- The import file schema still requires at least one provider identifier per species.
- Checked in headless Chrome against the synthetic e2e fixtures. The pages were not opened against the owner's dev catalogue, because this session had no admin password for it.

## 2026-11-23: The Wildward logo always leads to the home hero (owner request, D-056)

**What changed (frontend):**
- New `src/components/shell/HomeLink.tsx` (client), used by the header and footer logos. From other pages it is a normal link to `/`. On `/` it scrolls back up to the hero (smoothly, or instantly with reduced motion) and focuses the header logo. A modified click (new tab or window) is left to the browser.
- `src/components/SiteHeader.tsx`: the logo uses `HomeLink`.
- `src/components/SiteFooter.tsx`: the footer logo was decorative (`aria-hidden`, not a link). It is now a `HomeLink` named "Wildward".
- `e2e/pages.spec.ts`: new test for both logos on `/` (scroll returns to 0, focus on the header logo) and the footer logo from `/species`.
- **Docs:** D-056.

**Commands run, with results:**
| Command | Result |
|---|---|
| Playwright on the owner's dev server `:3000`, before the fix | `/` header logo after scrolling down: stayed at scrollY 5869; footer logo: not a link |
| same, after the fix | `/`: both logos reach scrollY 0 (about 1.3 s smooth; 12–42 ms with reduced motion), URL `/`, focus on the header logo, by mouse and by Enter. `/species`: both open `/` at the top |
| frontend `npm run typecheck`, `npm run lint` | pass |
| frontend `npm run test:e2e` with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` on 5432 | **49 passed, 3 skipped** (47 before, plus the new test at desktop and 360 px) |

**Known gaps:** none found.

## 2026-11-23: No credit or "pending" text on pictures; a Photo credits page; no Next.js dev badge (owner request, D-055)

**What changed (backend):**
- `GET /api/v1/credits` (`PhotoCreditDto`): the credit, licence and source of every photo on a published profile. It reads through the PUBLISHED set and the revision snapshots only, and leaves out rejected images.
- `src/media/dto.ts`: the credit field's description says where the credit appears now. `openapi.json` re-exported.
- `test/integration/quality.spec.ts`: new test that the list has published photos only, never a draft's photo or a rejected image.

**What changed (frontend):**
- The "Header image: credit and licence pending" caption is gone from the home, Explore, Map, Compare and About headers (`PageHeader.tsx`, `page.tsx` and the four pages). `HeaderImage.caption` is removed.
- No credit line under catalogue photos: `Photo.tsx` (profile photo), `SpeciesCard.tsx`, `GroupTile.tsx`, and the home photo sections. The home captions keep the species name.
- New page `src/app/credits/page.tsx`: "Photo credits", grouped by species, with the licence linked to its deed and the source linked. It is linked as "Photo credits" in the footer's "About our data" column and is in the sitemap. The footer's bottom line now says only "Boundaries: Natural Earth". Each profile keeps its "Photographs" list under Sources.
- `next.config.ts`: `devIndicators: false`, which removes the round "N" Next.js dev-tools badge (shown only in `next dev`).
- Terms and the staff media form now say where credits appear. Contracts regenerated.
- e2e: `content.spec.ts` checks there is no credit line and no "pending" text; the profile's credit is under Sources. `pages.spec.ts` has a new test for `/credits` and checks it is in the sitemap. `/credits` is added to the axe, CSP and reflow lists in `release.spec.ts` and `a11y-extra.spec.ts`.
- **Docs:** D-055; `ARCHITECTURE.md` (page and endpoint); `DATA_SOURCES.md` and `OWNER_REVIEW.md` questions 9–13 (no caption now; the pictures are still launch blockers).

**Commands run, with results:**
| Command | Result |
|---|---|
| backend `npm run typecheck`, `npm run lint`, `npm run build` | pass |
| backend `npm test` (Docker was not running, so through a scratch Jest config that points `.env.test` at `wild_test` on Postgres.app, port 5432) | **252/252 pass** (16 suites) |
| backend `npm run openapi:export`, frontend `npm run contracts:generate` | done |
| frontend `npm run typecheck`, `npm run lint` | pass |
| frontend `npm run test:e2e` with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` on 5432 | first run: the 2 new credits tests failed, because the footer had two "Photo credits" links (strict mode); the bottom-line link was removed. Second run: **47 passed, 3 skipped** |
| `GET :4010/api/v1/credits` on the owner's running dev API | 81 photos for 81 species; licences CC BY 2.0/2.5/3.0/4.0, CC BY-SA 2.0/2.5/3.0/4.0, PDM |
| Playwright screenshots of `:3000` `/`, `/about`, `/credits` and the footer at 1440 × 900 and 360 × 740 | no "pending" text, no "N" badge, 0 px horizontal overflow |

**Known gaps:** the five header pictures are still unlicensed launch blockers (OWNER_REVIEW 9–13). Credits are no longer next to each photo; whether a credits page is enough attribution is the owner's call (D-055).

## 2026-11-23: Hero typography, larger sizes and lime for each page's promise (owner request, D-054)

**What changed (frontend):**
- `src/app/globals.css`: larger `h-hero`, `h-page`, `h-section` with tighter tracking. `strong` inside headings and leads is lime.
- `src/app/page.tsx`: the home headline is three lines with lime verbs (Understand, see, help).
- `src/components/PageHeader.tsx`: over a photo, the title is larger and the lead white and larger.
- Lime key phrases in the leads of Explore, Map, Compare, About, Methodology, Privacy, Terms, Support, Sources and region pages. `InfoPage`'s `lead` accepts markup.
- `src/app/species/[slug]/page.tsx`: the scientific name is lime italic and larger; the common name a step larger.
- **Docs:** D-054.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck` | pass |
| frontend `npm run lint` | pass |
| frontend `npm run test:e2e` with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` on 5432 | **45 passed, 3 skipped** (as before) |
| Playwright screenshots at 1440 × 900 (home, Explore, Map, Compare, About, Methodology, Support, a profile) and 360 × 740 (home, About, a profile) | larger headings, lime phrases readable over photos and navy. 0 px horizontal overflow at 360 px. The home `h1` text is unchanged ("Understand a species, see where it lives, and find a credible way to help.") |
| weight 700 vs 800 on the home headline, measured and compared in screenshots | 800 left visible gaps before punctuation (the comma advance is 0.35 em), so 700 stays |

**Known gaps:** none found.

## 2026-11-23: Taller picture headers at full colour (owner request, D-053)

**What changed (frontend):**
- `src/components/PageHeader.tsx`: with an image the header is at least `max(34rem, 80svh)` tall, with the text anchored at the bottom. The navy wash and the `light` option are removed. Black gradients now cover only the text area (the bottom on phones; the bottom and left from `md`) and a soft band under the nav. The kicker, title and lead get a text shadow.
- `src/app/map/page.tsx`: `light: true` removed.
- **Docs:** D-053.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck` | pass |
| frontend `npm run lint` | pass |
| frontend `npm run test:e2e` with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` on 5432 | **45 passed, 3 skipped** (as before) |
| Playwright screenshots at 1440 × 900 (Explore, Map, Compare, About) and 360 × 740 (Map, Compare, About, Explore) | pictures at full colour, headers about 720 px tall on desktop. The first phone pass left the Map lead hard to read over the pale map; the phone gradient now reaches higher, and it reads |

**Known gaps:** the Map lead has less contrast than the others (pale picture); axe cannot check text over images. Upscaling softness shows more on the larger headers.

## 2026-11-23: The photo of turtle hatchlings behind the About page header (owner request, D-052)

**What changed (frontend):**
- `src/components/InfoPage.tsx`: optional `image` prop, passed to `PageHeader`.
- `src/app/about/page.tsx`: passes the photo, cropped at `object-[50%_55%]`, with an alt text and the caption "Header image: credit and licence pending".
- `public/hero/about-turtles.webp`: the owner's photo, converted once with sharp (1280 × 720, quality 82, 68 KB, metadata stripped).
- The owner first chose a flat illustration (740 × 493), then replaced it with this photo. Its file was deleted.
- **Docs:** D-052; a pending row in `DATA_SOURCES.md`; open question 13 in `docs/launch/OWNER_REVIEW.md`.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck` | pass |
| frontend `npm run lint` | pass |
| frontend `npm run test:e2e` with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` on 5432 | **45 passed, 3 skipped** (as before), with the illustration and again with the photo |
| Playwright screenshots of `:3000/about` at 1440 × 900, 2200 × 1000 and 360 × 780 | title, lead, nav and caption readable; the hatchlings show in the middle of the band |

**Known gaps:** the photo's creator and licence are unknown (OWNER_REVIEW question 13). On desktop the hatchlings sit partly behind the lead text.

## 2026-11-23: The painting of a robot and animals behind the Compare page header (owner request, D-051)

**What changed (frontend):**
- `src/app/compare/page.tsx`: passes the picture to `PageHeader`, cropped at `object-[50%_20%]`, with an alt text and the caption "Header image: credit and licence pending".
- `public/hero/compare-friends.webp`: the owner's picture, converted once with sharp (1260 × 720, quality 82, 121 KB, metadata stripped).
- **Docs:** D-051; a pending row in `DATA_SOURCES.md`; open question 12 in `docs/launch/OWNER_REVIEW.md`.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck` | pass |
| frontend `npm run lint` | pass |
| frontend `npm run test:e2e` with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` on 5432 | **45 passed, 3 skipped** (as before) |
| Playwright screenshots of `:3000/compare` at 1440 × 900, 2200 × 1000 and 360 × 780 | title, lead, nav and caption readable. Tried with the `light` shade (greyed the colours, dropped) and at a 35 % crop (cut off the bear's head, moved to 20 %) |

**Known gaps:** the picture's creator and licence are unknown (OWNER_REVIEW question 12). It is 1260 px wide, so it is upscaled and a little soft on wide screens.

## 2026-11-23: The illustrated world map behind the Map page header (owner request, D-050)

**What changed (frontend):**
- `src/app/map/page.tsx`: passes the picture to `PageHeader`, cropped at `object-[50%_45%]`, with an alt text, the `light` flag and the caption "Header image: credit and licence pending".
- `src/components/PageHeader.tsx`: optional `light` flag on `HeaderImage`, which adds an even 45 % navy shade for bright pictures.
- `public/hero/world-animals.webp`: the owner's picture, converted once with sharp (2000 × 1400, quality 80, 92 KB, metadata stripped).
- **Docs:** D-050; a pending row in `DATA_SOURCES.md`; open question 11 in `docs/launch/OWNER_REVIEW.md`.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck` | pass |
| frontend `npm run lint` | pass |
| frontend `npm run test:e2e` with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` on 5432 | **45 passed, 3 skipped** (as before) |
| Playwright screenshots of `:3000/map` at 1440 × 900, 2200 × 1000 and 360 × 780 | title, lead, nav and caption readable; the first try without the extra shade left the nav and caption on the pale right side, so `light` was added |

**Known gaps:** the picture's creator and licence are unknown. It is a launch blocker (OWNER_REVIEW question 11).

## 2026-11-23: The main navigation stays on top of every page (owner request, D-049)

**What changed (frontend):**
- New `src/components/shell/HeaderBar.tsx`: a sticky header, transparent at the top of the page and solid black with a rule once the page scrolls. `SiteHeader.tsx` wraps its unchanged markup in it.
- `NavLinks.tsx` and `CompareCounter.tsx`: unchanged in the end. The links look exactly as before, at the owner's request, after other versions were tried (D-049).
- `src/components/PageHeader.tsx` slides up under the bar like the home hero (`-mt-[var(--nav-h)]`), and its photo gets a dark band at the top.
- `src/app/globals.css`: `scroll-padding-top: var(--nav-h)` on `html`. `--nav-h` itself is unchanged.
- Sticky offsets moved below the bar: `species/[slug]/page.tsx` (in-page navigation), `InfoPage.tsx` (contents list), `page.tsx` (places photo).
- **Docs:** D-049.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck` | pass |
| frontend `npm run lint` | pass |
| frontend `npm run test:e2e` with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` on 5432 | intermediate versions: one run failed reflow at 320 px (a one-row phone bar), the others passed. Final version: **45 passed, 3 skipped** |
| Playwright at 320 px and 360 px on a profile | 0 px horizontal overflow |
| Playwright screenshots at 1440 px (home at the top, Explore scrolled) and 360 px (Explore) | transparent over the photo at the top, solid once scrolled; links as before |

**Known gaps:** on phones the solid bar is two rows (108 px). Link contrast over photos relies on the scrims (axe cannot check text over images).

## 2026-11-23: The savanna picture behind the Explore species header (owner request, D-048)

**What changed (frontend):**
- `src/components/PageHeader.tsx`: optional `image` prop. The photo replaces the lime arcs, under a navy scrim (an even wash on phones, a left-to-right fade from `md` up), with a caption at the bottom right. Other pages' headers are unchanged.
- `src/app/species/page.tsx`: passes the image, cropped low (`object-[50%_80%]`), with an alt text and the caption "Header image: credit and licence pending".
- `public/hero/savanna.webp`: the owner's picture, converted once with sharp (2400 × 1250, quality 78, 343 KB, metadata stripped).
- **Docs:** D-048; a pending row in `DATA_SOURCES.md`; open question 10 in `docs/launch/OWNER_REVIEW.md`.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck` | pass |
| frontend `npm run lint` | pass |
| frontend `npm run test:e2e` with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` on 5432 (includes `next build`, axe, CSP, reflow) | **45 passed, 3 skipped** (as before). The first try without `E2E_DATABASE_URL` failed at start-up, because the default points at Docker on 5433 |
| Playwright screenshots of `:3000/species` at 1440 × 900, 2200 × 1000 and 360 × 780 | kicker, title, lead, search and sort readable over the photo; caption shown; no overflow |

**Known gaps:**
- The image's creator and licence are unknown. It is a launch blocker (OWNER_REVIEW question 10).
- On very wide screens the lead text runs over the zebra's stripes. The scrim keeps it readable, but it is busier there than on a 1440 px screen.

## 2026-11-22/23: Catalogue batch 2, 40 more species with photos, places, habitats, diet and threats (owner request, D-047)

**What changed:**
- `catalogue/batch-2.json`: 40 real species, imported as **drafts**.
  - **By group:** 17 mammals, 8 birds, 4 reptiles, 2 amphibians, 4 fish, and one each of insect, arachnid, mollusc, coral and crustacean.
  - **Every profile has:** an overview in our own words, GBIF classification, the Wikidata-cited IUCN category, diet, our own habitat and threat codes, countries and/or seas with a cited note, and a cited population figure (21 species) or an explicit "Unknown" with a note (19).
- `catalogue/media/`: 40 photos **downloaded** from Wikimedia Commons (30 MB folder in total).
  - **Licences:** 3 public domain (PDM), 37 CC BY or CC BY-SA, each with a named creator.
  - **Checks:** each licence was re-read at download and compared with the file's embedded copyright fields. The agent looked at every photo on a contact sheet and fixed the alt texts to match.
- `scripts/publish-drafts.mjs`: new `--approve-media` option (D-047).
- **Docs:** D-047; the Wikipedia row in `DATA_SOURCES.md`.

**How the facts were checked:**
- **Countries:** a script showed the sentence where each country appears in the cited revision. Countries mentioned only in passing were left out. One example: the article says pillar coral is *absent* from Panama and Colombia, so they stay off its map.
- **Descriptions:** every descriptive claim was searched for in the text, and claims the source did not support were removed. For example, the golden frog's adult diet is not in the source, so only the tadpoles' algae diet is stated.
- **Species dropped while preparing:** giraffe (taxonomy split), olm (taxonomy split) and European eel (no range countries in the article). Spares took their places.

**Commands run, with results:**
| Command | Result |
|---|---|
| GBIF, Wikidata (SPARQL), Wikipedia and Commons APIs, through scratch scripts | 46 candidates gathered. Commons returned 429 for a long stretch; originals were throttled harder than resized copies, so photos narrower than 1280 px were fetched as a 960 px or slightly smaller copy |
| `npm run import -- catalogue/batch-2.json --dry-run` | 740 changes, 40 species, no notes |
| `--apply`, then `--apply` again | 740 changes, then **0 changes** |
| dev database | 40 new drafts, 40 images pending review |
| `npm run lint` | pass |

**Published (owner said "start preparing them, and publish them"):** `node scripts/publish-drafts.mjs --approve-media --only-file=catalogue/batch-2.json`, as the owner admin, through the staff API (checklist, audit and revalidation ran). Result: 40 published, 40 images approved, 0 failed. The admin password was typed in chat, so the owner should change it.
| Check | Result |
|---|---|
| `npm run validate:catalogue` | **PASS**: 81 published species, 153 cited numeric claims, 81 approved images, 3,240 compare pairs with zero mixed units |
| `GET :4010/api/v1/species` / `:3000/species` | total 81 / "81 species" |
| new profiles (`panthera-leo`, `latimeria-chalumnae`, `dendrogyra-cylindrus`) | 200 |
| Playwright screenshot of `/species/spheniscus-demersus` at 1400 px | photo, credit, licence link and CR badge shown; 0 broken images |

**Known gaps:**
- All facts are second-hand (Wikidata, Wikipedia revisions). Replace them with primary sources before any public launch.
- Trend is Unknown everywhere. Climate, measurements and conservation actions are empty.
- Maps are country and sea level only. Several country lists are partial, and their notes say so.
- Small places (Comoros, Singapore, Réunion, Mauritius, French Guiana, Cape Verde) are not on our 1:110m map.
- Three photos are smaller than 1280 px: helmeted hornbill 574 px, Sunda pangolin 799 px and coelacanth 963 px.
- `npm test` and `typecheck` were not run (no TypeScript changed). Only one new profile was checked in a browser.

## 2026-11-22: Species without a photo archived in the dev catalogue (owner request, D-046)

**What changed (dev database only, no code):** the 8 published species whose published revision has no photo were archived in one SQL transaction, with one `species.archive` audit row each: `acropora-palmata`, `dryococelus-australis` and the synthetic `fictus-captivus`, `fictus-exemplaris`, `fictus-marinus`, `fictus-occultus`, `fictus-regionalis`, `fictus-walkthrough`. The public catalogue went from 49 to 41 species, all with a photo. The frontend cache was revalidated (`catalogue`, `filters`, `map` and the 8 `species:` tags).

**Docs (backend):** D-046 in `DECISIONS.md`.

**Commands run, with results:**
| Command | Result |
|---|---|
| SQL on the dev database (Postgres.app `wild`) | 8 species archived, 8 audit rows; 41 published and not archived, 8 archived |
| `POST :3000/api/revalidate` | 200, 11 tags revalidated |
| `GET :4010/api/v1/species` | `total` 41; no card on the first page without `image` |
| `GET :4010/api/v1/species/fictus-captivus`, `/acropora-palmata` / `/acinonyx-jubatus` | 404 / 404 / 200 |
| `curl :3000/species` | "41 species"; no "No photo yet" and no fixture names. `/`, `/map`, `/compare` 200 |

**Known gaps:**
- No typecheck, lint or tests were run, because no code changed. The e2e database is untouched.
- The pages were checked with `curl`, not in a browser.
- `catalogue/batch-1.json` still holds the two real photoless profiles (see D-046).
- `docs/launch/status-check.csv` still lists those two. `npm run status:sheet` would drop them, because it only covers species that are not archived.

## 2026-11-22: Leaf mark as the tab icon (owner request, D-045)

**What changed (frontend):** new `src/app/icon.svg` (lime mark on a black rounded tile), `src/app/favicon.ico` (16/32/48 px) and `src/app/apple-icon.png` (180 px). Next.js adds the `<link rel="icon">` and `<link rel="apple-touch-icon">` tags to every page. Before this, `/favicon.ico` returned 404 and the tab showed a generic globe.

**Docs (backend):** D-045 in `DECISIONS.md`.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck`, `npm run lint`, `npm run build` | pass / pass / pass (the build includes `/icon.svg`, `/apple-icon.png` and `favicon.ico`) |
| frontend `npm run test:e2e` (Postgres.app `wild_e2e`) | **45 passed, 3 skipped** (as before) |
| `curl` on the dev server | `/map` links all three icons. `/favicon.ico`, `/icon.svg` and `/apple-icon.png` return 200 with the right content types |

**Known gaps:** checked only in headless Chrome and with `curl`. The icon in a real browser tab was not seen by the agent (browsers cache favicons, so a hard reload may be needed).

## 2026-11-22: Map page list scrolls in its own box on large screens (owner request, D-044)

**What changed (frontend):** `components/map/MapExplorer.tsx`: from `lg` up, the "Species in this view" list scrolls inside a box as tall as the map column (absolutely positioned in its grid cell, `overflow-y-auto`, a thin dark scrollbar, items pinned to the top), and the map column is no longer sticky. The page no longer grows with the list, so the footer and the filters are a few wheel steps away. Below `lg` nothing changed.

**Docs (backend):** D-044 in `DECISIONS.md`.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck`, `npm run lint` | pass / pass |
| frontend `npm run test:e2e` (Postgres.app `wild_e2e`) | **45 passed, 3 skipped** (as before; includes the map tests and axe on `/map`) |
| Playwright on `/map` at 1512×862 (dev server, 45 species) | page height 1,951 px, while the list's own content is 22,587 px. Four wheel steps over the legend reach the footer. Three wheel steps over the list scroll the list (scrollTop 1,200) and leave the page at the top |

**Known gaps:** a wheel over the map still zooms the map (MapLibre default), not the page (see D-044).

## 2026-11-22: Rounded wordmark with lime W's (owner request, D-043)

**What changed (frontend):**
- `package.json`: `@fontsource-variable/quicksand` 5.3.0 (SIL OFL 1.1), imported in `app/layout.tsx`.
- `globals.css`: a `--font-logo` token (Quicksand, used only for the wordmark).
- `components/shell/Mark.tsx`: a new `Wordmark` component. The name is set in Quicksand Bold, both W's are lime and the other letters white. `SiteHeader` (1.5rem) and `SiteFooter` (1.875rem) use it in place of the Plus Jakarta Sans text.

**Docs (backend):** D-043 in `DECISIONS.md` (including the font comparison); the font line in `DATA_SOURCES.md`.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck`, `npm run lint`, `npm run build` | pass / pass / pass (Quicksand files emitted under `.next/static/media`) |
| frontend `npm run test:e2e` (Postgres.app `wild_e2e` via `E2E_DATABASE_URL`) | **45 passed, 3 skipped** (as before; includes CSP and axe on public pages) |
| Playwright screenshots of the header (home, /about, 360 px) and footer (dev server) | rounded wordmark with lime W's; Quicksand loaded; the home link's name is still "Wildward"; 0 px horizontal overflow at 360 px |

**Known gaps:** the image the owner sent does not name its font. Quicksand is the closest free match found, but its capital "W" is wider than the one in the image.

## 2026-11-22: Home hero text and search sit lower (owner request)

**What changed (frontend):** `app/page.tsx`: the hero's headline, search box and "Explore all species" button are anchored to the bottom of the hero (`justify-end`), a fixed distance from the bottom instead of being centred. From 1024 px it is `curve − 2rem`: the button reaches into the dip in the middle of the U-shaped curve (the photo runs almost to the bottom there), stays clear of the curve's lime line, and sits beside the caption. From 640 px it is `curve + 3rem` and on phones `curve + 2.75rem`, where the button must stay above the caption. The animals' eyes in the collage now show above the headline. The dark radial shade behind the text moved down with it (centre at 67% instead of 45%).

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck`, `npm run lint` | pass / pass |
| Playwright measurements and screenshots of `/` (dev server), after two "lower it a bit more" requests | headline top moved from 185 to 371 px at 1512×862, 230 to 460 px at 1920×960, 205 to 355 px at 390×844. Below 1024 px the button ends above the "Header image" caption (19 px at 768 px, where the two would otherwise be 4 px apart side by side); from 1024 px it sits beside the caption, at least 108 px away, and a 1024×768 screenshot shows it inside the curve's dip without touching the lime line. On phones it ends 15 px above the caption |

**Known gaps:** `npm run test:e2e` was not run. Only spacing classes changed, and the hero check looks for the image and caption, not their position.

## 2026-11-22: The help panel's photo fills its curve, no blur (owner request, D-042)

**What changed (frontend):** `app/page.tsx`: the lime help panel shows its photo with `object-cover` (anchored at 50% 30%) instead of `WholePhoto`, so the blurred fill around it is gone. The photo column is 28rem on desktop, and the photo area has a fixed height on phones (`h-80`, `sm:h-96`). Other frames are unchanged (D-039).

**Docs (backend):** D-042 in `DECISIONS.md`.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck`, `npm run lint` | pass / pass |
| Playwright screenshots of the help panel at 1458, 1920 and 360 px (dev server) | the orangutan fills the curve without blur, and its face is fully in view at every width |

**Known gaps:** `npm run test:e2e` was not run, because no e2e test covers this panel. The 400 px source photo is enlarged to about 28rem, so it is slightly soft on high-density screens.

## 2026-11-22: The owner's collage as the home hero, credit and licence pending (owner request, D-041)

**What changed (frontend):**
- First the hero became seven vertical strips of catalogue photos, each credited, after the owner asked for "the animals' images in the main hero, no blurred edges". The owner then sent a collage of eight animal faces and asked for "the exact image". The agent found no creator or licence (none in the file, none from a web search) and said so. The owner answered "just put the image".
- `public/hero/wild-faces.webp`: the collage as WebP (2200 × 900, quality 80, 468 KB), made once with sharp. The original PNG is not stored.
- `app/page.tsx`: the hero is that one image, sharp and edge to edge (`unoptimized`, `priority`), with the existing scrims. Phones are centred on the spotted cat. The caption reads "Header image: credit and licence pending". The strip code is removed (`HERO_STRIPS`, `STRIP_VISIBILITY`, `stripCredits`), and the threatened fetch is back to 16.
- `globals.css`: `.strip-in` is renamed `.hero-in` (a 1.1 s fade from a slight zoom; reduced motion turns it off).
- `e2e/content.spec.ts`: the home check now looks for the hero image and its pending caption, and for the fixture photo and credit on a threatened card. The card is scrolled into view first, because its photo is lazy.

**Docs (backend):** D-041 in `DECISIONS.md`, including the conflict with PLAN §4 ("hero photograph with credit"); a **pending** row in `DATA_SOURCES.md`; open question 9 in `docs/launch/OWNER_REVIEW.md`.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck`, `npm run lint` | pass / pass |
| frontend `npm run test:e2e` (Postgres.app `wild_e2e` via `E2E_DATABASE_URL`) | first run: 44 passed, 1 failed (360 px: the home card's lazy photo had not loaded), 3 skipped. After scrolling the card into view: **45 passed, 3 skipped** |
| Playwright screenshots of `/` at 1440×900 and 390×844 | the collage fills the hero without blur. On phones the cat is centred. At 1440 px the lion and owl strips are partly cut off at the sides |

**Known gaps:**
- **Launch blocker:** the hero image's creator and licence are unknown (D-041). Before a public launch, confirm an allowed licence and credit it, or replace the image.
- On screens narrower than about 2.4 times the hero's height, the outer strips are cut off at the sides.

## 2026-11-22: Photos on a dark stage, tried and reverted (owner request, D-040)

**What happened:** the owner asked for every animal to look like the bumble bee profile (an animal on a dark background) and chose an edge-fade effect over cut-outs. It was built (a CSS mask, with photo width and height added to card images in the API), and backend tests (251/251) and e2e (45 passed, 3 skipped) passed. After seeing it the owner said "undo it, it is not looking good".

**Reverted:**
- Backend `src/`, `test/` and `openapi.json` are identical to the last commit (checked with `git diff`).
- The frontend's generated `api.d.ts` is identical to the last commit.
- `WholePhoto`, `Photo`, `SpeciesCard`, `GroupTile`, `app/page.tsx` and `globals.css` are back to their D-039 versions.

**Commands run after the revert, with results:**
| Command | Result |
|---|---|
| backend `npm run typecheck`, `npm run openapi:export` | pass; `openapi.json` unchanged from the last commit |
| frontend `npm run contracts:generate`, `npm run typecheck`, `npm run lint` | contracts unchanged; pass / pass |
| frontend `npm run test:e2e` (Postgres.app `wild_e2e`) | **45 passed, 3 skipped** (as before) |
| Playwright screenshots of `/species` and the bald eagle profile at 1512×861 | the D-039 look: whole photos with a blurred fill; 0 px overflow |

## 2026-11-22: Photos shown whole, never cropped (owner request, D-039)

**Problem (owner's screenshots):** the bald eagle and Atlantic puffin cards cut off the birds' heads, because every frame cropped its photo (`object-cover`).

**Frontend:**
- New `components/WholePhoto.tsx`: the whole photo (`object-contain`) over a blurred, darkened copy of itself that fills the rest of the frame. The photo is downloaded once.
- Used in `SpeciesCard`, `GroupTile` (photo pinned to the top; the scrim only behind the text), the home hero, the Compare banner (photo on the right, on top on phones), the help panel, the home section photos, and `Photo` without `fit`.
- The "Where they live" frame is now 4:3.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck` / `npm run lint` | pass / pass |
| frontend `npm run test:e2e` (Postgres.app `wild_e2e`) | **45 passed, 3 skipped** (as before) |
| Playwright screenshots of `/species` and `/` at 1512×861 | bald eagle and puffin shown head to feet; 0 px horizontal overflow |

**Known gaps:** portrait photos look narrower in landscape frames, with blurred sides. A per-image focal point would need an editorial field (not R1).

## 2026-11-22: Redesign in the layout of the owner's reference site, keeping our colours (owner request, D-038)

**Request:** seven screenshots of BirdLife DataZone's home page: "keep the colors of our website but make the website look like this one … work on every detail". Only the frontend's look changed. Routes, data, wording rules and the accessibility target are as before. No API change, so no `openapi:export` or `contracts:generate`.

**Frontend (`RedList-frontend`):**
- **Type:** one family, Plus Jakarta Sans (`@fontsource-variable/plus-jakarta-sans` 5.3.0, OFL, upright and italic), self-hosted. Anton, Space Mono and Inter uninstalled. Sentence-case bold headings; small bold uppercase buttons with a CSS chevron; body weight 450.
- **`globals.css`:** same colour tokens; new classes `h-hero`, `h-card`, `more`, `go`, `btn-soft`, `btn-dark`, `searchbox` (white box with the button inside), `tag`, `figures`; the load animation is now `rise` on the hero's headline, search and button.
- **Shell:**
  - lime announcement bar removed
  - header: logo; Map, Compare, About as text; Explore as the solid lime button (white on `/species`); the compare counter is an outlined button
  - footer: brand and statement, three link columns, then the rising lines (D-036) as a thin band above the bottom row. The giant wordmark is gone.
- **New components:** `PageHeader` (navy title band for inner pages), `shell/Curves.tsx` (hero curve and corner arcs), `shell/Icons.tsx`, `home/StatIcons.tsx` (four original line icons).
- **Home** (`app/page.tsx`), rebuilt in the reference's order:
  1. photo hero with the promise as h1, a white search box, "Explore all species" and a curved lower edge with lime arcs
  2. catalogue numbers: species, threatened, countries/seas/oceans and animal groups, each with an icon and "in this catalogue" wording
  3. "How we source facts": photo beside text
  4. three threatened species as article cards
  5. group photo tiles on navy
  6. a full-width photo banner for Compare
  7. "Where they live": environment rows and places beside a photo
  8. the lime help panel with a curved-edge photo
  Section photos come from the threatened list and never repeat on the page (`photoPicker`). Each one carries the species name and its credit.
- **Other pages:**
  - Explore, Compare, Map, regions, Support, Sources and the four information pages open with the `PageHeader` band; Explore's search is the same white search box, with the sort control beside it
  - profile: a breadcrumb, sentence-case headings, numbered sections with a hairline, and related species on a navy band
  - `SpeciesCard` is article-style: photo, status badge as tag, name, context line, credit
  - `GroupTile`: name, count and "See species" at the lower left; the caption is under the tile
  - 404, error and the staff area use the new type; the staff JSON editor and image ids keep system monospace
- `lib/labels.ts`: `GROUP_PLURAL`.

**Backend docs:** D-038 in DECISIONS; PLAN §4 "Style" points to it; DATA_SOURCES lists the new font; STITCH_PROMPT.md is marked as superseded for type and layout.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck` / `npm run lint` | pass / pass |
| frontend `npm run test:e2e`, `E2E_DATABASE_URL` → Postgres.app `wild_e2e` on 5432 (includes `next build`, axe, CSP, keyboard, reflow, desktop + 360px) | **45 passed, 3 skipped** (skips by design, as before) |
| Playwright screenshots of the dev site (`:3000`, real catalogue): every public page plus `/admin` and 404 at 1512×861; home at 1280×800, 768 and 360; Explore and a profile at 360; the header at 768, 900, 1024 and 1280 with the compare counter showing | 0 px horizontal overflow everywhere; the header stays one 88 px row from 768 px up |
| WCAG contrast of the new colour pairs, computed | see D-038 (lowest: muted on navy 6.7:1, placeholder on white 6.0:1) |
| Reduced motion and focus, Playwright | hero text fully visible at once with `reduce`; the search button shows a black inset ring inside the white box |

**Known gaps:**
- Checked in headless Chrome only, at device pixel ratio 1; not in Safari or Firefox, or on a Retina screen.
- The home page shows up to 16 photos. Below the first screen they lazy-load, but the page is heavier than before.
- Text over photos relies on dark scrims. axe cannot measure contrast over images, so the hero, banner and tiles were checked by eye on the current photos only.
- Section photos are cropped (`object-cover`) to fixed shapes; a portrait photo in the wide Compare banner can show only part of the animal.
- Nav order is now Map · Compare · About · Explore (PLAN lists Explore first); recorded in D-038.

## 2026-11-22: A photo on each home-page group tile (owner request, D-037)

**Backend (`RedList-backent`):**
- `GET /filters`: each group is now a `GroupFacetDto` with `example` (`slug`, `scientificName`, `commonName`, `image`) or `null`. Pick order:
  1. photos at least 800 px wide
  2. the group's most widespread species (most countries and seas; a location-sensitive species counts as none)
  3. name
- `catalogue-sql.ts`: the card photo choice is one shared fragment, `CARD_IMAGE`. Species cards and group tiles use it, so they always show the same photo, and a takedown removes it from both.
- New integration test: the tile gets the same photo as its species card, groups without a photo get `null`, and a rejected photo drops off the tile.
- `openapi.json` re-exported.

**Frontend (`RedList-frontend`):**
- `contracts:generate` run.
- New `components/GroupTile.tsx`:
  - the photo is full-bleed and decorative (`alt=""`) behind the group name and count, with dark scrims; the scrim starts higher below `lg`, where the credit wraps onto more lines
  - a caption names the species shown and gives its credit
  - the whole tile is the link, and the caption sits above the link overlay
  - without a photo the tile is the plain panel
- `app/page.tsx`: the grid is 2 columns, then 3 from `sm` (was 6 on desktop).

**Commands run, with results:**
| Command | Result |
|---|---|
| backend `npm run typecheck` / `npm run lint` | pass / pass |
| backend `npm test` (`.env.test` pointed at a new `wild_test` on Postgres.app 5432 for this run, then restored to 5433; Docker was not running) | **251/251 pass**, 16 suites (250 before + 1 new) |
| backend `npm run openapi:export`, frontend `npm run contracts:generate` | written |
| frontend `npm run typecheck` / `npm run lint` | pass / pass |
| frontend `npm run test:e2e` with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` (includes build, axe, reflow) | **45 passed, 3 skipped** (as before) |
| Playwright on the dev site (`/`) at 1512×861, 800×1000 and 360×780, after revalidating `catalogue` | 8 photos load (coral has none), 0 px horizontal overflow; names, counts and credits readable over the white-background frog and butterfly photos |

**Known gaps:**
- Editors cannot choose a tile photo; the rule picks it.
- No e2e test checks the tile photos; the synthetic e2e catalogue has only one photo.
- On phones a long credit takes four lines and covers the lower half of the photo.

## 2026-11-22: Footer "rising lines" decoration (owner request, D-036)

**Request:** add React Bits Pro's "Rising Lines" component to the footer. **Not installed:** React Bits Pro is paid and needs a licence key (none is configured). The frontend has no shadcn `components.json`. Its licence (v2.2 §2.4) forbids publishing the code in open-source repositories, and both repos are public. Written instead as our own component, without the Pro source (D-036).

**Frontend (`RedList-frontend`):**
- New `components/shell/RisingLines.tsx` (client component, 2D canvas, no dependency):
  - thin lime lines rise from a hairline horizon at the bottom edge, with a soft elliptical glow, brighter in the middle and fading as they climb
  - colour from `--color-lime`; device pixel ratio capped at 2
  - animates only while on screen; `prefers-reduced-motion` draws one still frame
  - `aria-hidden`, ignores the pointer
- `components/SiteFooter.tsx`: the canvas sits behind the cropped WILDWARD wordmark. The wordmark block gets `clamp(4rem, 9vw, 8rem)` top padding so the lines show above the letters, and they fade out before any text.
- No API change, so no `openapi:export` or `contracts:generate`. No new package, no CSP change.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck` / `npm run lint` | pass / pass |
| frontend `npm run test:e2e` with `E2E_DATABASE_URL` → Postgres.app `wild_e2e` on 5432 (includes `next build`, axe, CSP, reflow) | **45 passed, 3 skipped** (skips by design, as before). The first try without `E2E_DATABASE_URL` failed at start-up because the default points at Docker on 5433, which was not running. |
| Playwright on the dev site (`/about` footer) at 1512×861, 360×780, and 1280×800 with reduced motion | canvas draws at all three. The frames differ after 0.7 s with normal motion and are identical with reduced motion. 0 px horizontal overflow, no console errors from the footer. |

**Known gaps:**
- The look was checked in headless Chrome only (device pixel ratio 1), not on a Retina screen or in Safari/Firefox.
- One run logged a single unrelated 404 on `/about`, which did not happen again on a second load (the canvas makes no requests).

## 2026-11-22: Profile hero: name and whole photo on one screen (owner request, D-035)

**Problem (owner's screenshot, 1512×861 window):** the photo started below the fold, was cropped to 21:9 (a portrait orangutan became a blurry close-up), and the name scrolled away before the photo was in view.

**Frontend (`RedList-frontend`):**
- `components/Photo.tsx`: new optional `fit` (the photo's own width and height) and `className`. With `fit` the photo is drawn uncropped at its own aspect ratio, no wider than its column and no taller than `--photo-max-h`. Without it nothing changes, so cards and the home hero are unaffected.
- `app/species/[slug]/page.tsx`: the hero is a grid. From `lg`: name, scientific name, compare and key facts on the left (5fr), the photo on the right (7fr), right-aligned. Key facts become label/value rows there. Below `lg` it stacks (name, photo, facts) as before. Display name at most 5.5rem stacked and 6rem side by side (was 7.5rem). No-photo placeholder is capped to the same height.
- `globals.css`: `.profile-hero` sets `--photo-max-h`: `min(45svh, 40rem)` stacked; `max(18rem, 100svh − nav − 10rem)` from `lg`.
- No API change, so no `openapi:export` or `contracts:generate`.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck` / `npm run lint` | pass / pass |
| frontend `npm run test:e2e` (includes `next build`; Postgres.app `wild_e2e` on 5432) | **45 passed, 3 skipped** (skips by design, as before) |
| Playwright screenshots of the dev site (`:3000`) for orangutan, emperor penguin, whale shark, tiger and elkhorn coral (no photo), at 1512×861, 1280×680 and 390×750 | 0 px horizontal overflow everywhere. At 1512×861 and 1280×680 the name and the whole photo with its credit are inside the first screen for all five. At 390×750 the whole photo fits for 4 of 5; the orangutan (two-line name) overshoots by about 10 px. |

**Known gaps:**
- On small phones a two-line name plus a portrait photo can still need a short scroll to see the photo's bottom edge.
- Small source photos are enlarged somewhat (orangutan original 400×518, shown about 486 px wide on desktop). A larger licensed photo would fix that.

## 2026-11-22: "Signal" visual redesign of the web app (owner request, D-034)

**Scope:** the frontend's look, rebuilt from `docs/STITCH_PROMPT.md` and the owner's reference screenshot. Black canvas, navy panels, acid lime `#D9FE8F`, Anton display type, Space Mono UI text, Inter body text, square corners. Only the look changed: routes, data, wording rules and the accessibility target are as before. No API change, so no `openapi:export` or `contracts:generate`.

**Frontend (`RedList-frontend`):**
- `globals.css`: new tokens (`canvas`, `panel`, `raised`, `rule`, `lime`, `fog`, `muted`, `alert`), a `type-display` utility, and shared classes (`btn-*`, `field`, `panel`, `chip`, `notice`, `kicker`, `h-page`, `h-section`, `info-body`). MapLibre controls are restyled. One load animation: the hero's WILD / WARD rise in, and `prefers-reduced-motion` turns it off.
- **Fonts:** self-hosted from npm (`@fontsource/anton`, `@fontsource/space-mono`, `@fontsource-variable/inter` 5.3.0, OFL), imported in `layout.tsx`. The CSP is unchanged (`font-src 'self'`).
- **Shell:**
  - lime announcement bar linking to the methodology
  - header: an original line-art mark, the four nav links with the current page underlined (`aria-current`), and a "Comparing 2 of 3" counter while species are picked
  - footer: three columns and a cropped giant wordmark (decorative, `aria-hidden`)
- **Pages:**
  - home: full-bleed hero, where the catalogue's own licensed photo with its credit sits between giant WILD / WARD; the threatened grid now loads 5 cards so the large first card fills the grid
  - explore (sidebar filters with status swatches, sticky Apply), profile (sticky numbered list of the eight questions, 21:9 photo, key-facts strip, assessment rows with a status-coloured edge, population cards), compare (lime "not directly comparable" band, giant 0/3 empty state), map (dark basemap, lime country shading, white hatched ranges, sticky map on desktop)
  - regions, support, sources (numbered ledger), the four information pages (shared long-reading layout with an "On this page" list; methodology shows the nine badges), 404, error
  - staff: "Staff area" strip, sign-in panel, staff tabs, state chips, checklist ticks
- New components: `SectionHead`, `Pagination`, `shell/Mark`, `shell/NavLinks`, `shell/CompareCounter`.
- `e2e/release.spec.ts`: `tabTo()` reads `textContent` instead of `innerText`, because `innerText` applies CSS `text-transform` (nav and buttons are uppercase only in CSS).

**Backend docs:** D-034 in DECISIONS; PLAN §4 "Style" points to it; DATA_SOURCES lists the fonts.

**Commands run, with results:**
| Command | Result |
|---|---|
| frontend `npm run typecheck` / `npm run lint` | pass / pass |
| frontend `npm run test:e2e`, first run | **42 passed, 3 failed, 3 skipped.** Failures: axe `label-content-name-mismatch` on the header counter (its `aria-label` did not contain the visible "[2/3]"), on 11 pages in both projects; reflow on `/` at 320 px (9 px overflow: an environment row could not shrink). Both fixed. |
| frontend `npm run test:e2e`, second run (includes `next build`) | **45 passed, 3 skipped** (the skips are by design, as before) |
| Playwright screenshots of the dev site (`:3000`, real catalogue) at 1440, 640, 360 and 320 px | every public page and `/admin` at 0 px horizontal overflow; one earlier 1170 px overflow on the mobile profile (grid track widened by the section bar) was fixed with `minmax(0,1fr)` |
| WCAG contrast, computed | on black: body 15.3:1, secondary 8.3:1, lime 18.5:1, errors 9.2:1; secondary on navy 6.7:1 |

The e2e suite ran against Postgres.app (`E2E_DATABASE_URL` pointing at a new `wild_e2e` database on port 5432), not Docker, because Docker was not running. `e2e:prepare` creates and wipes only a database whose name contains `e2e`.

**Known gaps:**
- The signed-in staff screens were checked by axe (`a11y-extra`), not by eye; only the sign-in screen was screenshotted.
- No scroll-spy on the profile's section list: it shows all eight, not the one in view.
- The previous style exists only outside the repo (owner's copy) and in git history.
- Manual checks are still open: VoiceOver and zoom (`docs/launch/A11Y_MANUAL_CHECK.md`).

## 2026-11-22: Ecology and geography for all 40 batch-1 species (owner request, web search)

**Scope:** at the owner's request the agent searched the web (no approved-site list) for where each species lives, its habitat, diet, threats and a population figure, and loaded them as **drafts** through the normal import. Nothing was published; no IUCN page was read.
- `catalogue/batch-1.json`: per species a `facts-<slug>` source (URL of the page used, licence "not stated", facts restated in our own words), country or ocean rows, habitats, threats, `editorial.diet`, citations, and a population estimate where a source gave a clear figure. 7 species first got country rows with their own `range-*` sources earlier the same day.
- `src/cli/seed-vocab.ts` and `npm run db:seed:vocab`: our own habitat (21) and threat (18) lists, codes start with `w-`. **They are not the IUCN schemes** (licence still pending). Run it on every database before importing.
- Maps: no range polygons. The map shows country- and ocean-level presence from the region rows, labelled as such.
- Import dry-run then apply: 255 changes, 40 species, drafts only.
- `npm run typecheck` and `npm run lint` pass. `npm test`, `validate:catalogue` and the browser were not run.

**Second pass (same day, owner asked for no empty fields):** every one of the 40 drafts now has countries or oceans, habitats, threats, diet and at least one population estimate. Where sources disagree the estimate is a range of their lowest and highest figures (elephant, gorilla, red panda, condor, koala); where nobody publishes a count it is a `qualitative` estimate in words (sharks, bluefin, monarch, bumble bee, amphibians, coral, giant clam, coconut crab, sturgeon). Nothing was invented. `validate:catalogue` passes on the published records.

**Published (same day, owner said "yes publish"):** `scripts/publish-drafts.mjs --only=<the 40 batch-1 slugs>` submitted and published all 40 through the staff API as the owner admin (self-review): 40 published, 0 failed. `validate:catalogue` passes. Three older drafts not made in this task (ambystoma-mexicanum, eretmochelys-imbricata, panthera-uncia) were left unpublished for the owner to check. The admin password was typed in chat; the owner should change it.

**Known gaps / caveats**
- Facts are second-hand from web search and not checked against IUCN. Where sources disagree the list is partial and the source note says so (elephant, cheetah, black rhino, snowy owl). Unknown stays unknown: no population figure for elephant, gorilla, red panda, polar bear (existing), sharks, bluefin, monarch, bumble bee, condor and others.
- Nesting-female and breeding-pair figures use basis `other` or `breeding_pairs`, so compare may not mix them with whole-population counts.
- Climate is still empty for all 40. Replace web-search sources with primary ones before any public launch.

## 2026-11-21: R1-L Launch readiness
**Scope:** the R1 launch-readiness task (CLAUDE_TASKS "R1-L"): status-check sheet and import, CI, the manual accessibility checklist, the user-testing script, and the owner review list. **Nothing was deployed or pushed, and no IUCN page was read.** Decisions: D-032 (status check), D-033 (CI).

### What changed
**Backend:**
- **Status check** (`src/import/status-check.ts`, `src/cli/status-check.ts`):
  - `npm run status:sheet` builds `docs/launch/status-check.csv`. It keeps any values already filled in and refreshes the table in `STATUS_CHECK.md`.
  - `npm run status:import -- <csv> --dry-run | --apply` writes checked rows into **drafts only**, citing "IUCN Red List, checked by hand". The tool never fills in a value.
- `e2e:prepare` creates an e2e-only admin when `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD` are set. This happens only in a database named `*e2e*`.
- `.github/workflows/ci.yml`: job `checks` (install, typecheck, lint, openapi drift, tests against a PostGIS service, build) and job `e2e` (clones the frontend, runs its contracts drift check and Playwright).
- New test file `test/integration/status-check.spec.ts`: 9 tests.

**Frontend:**
- `.github/workflows/ci.yml`: one job. It clones the API, then runs install, typecheck, lint, the contracts drift check, build and Playwright.
- New `e2e/a11y-extra.spec.ts`:
  - reflow at 320 and 640 px
  - axe structure rules
  - keyboard sign-in, then axe on the five staff pages
- New `e2e/staff.ts` holds the test-only credentials; `playwright.config.ts` passes them to the e2e API.
- **Accessibility fix found by the new check:** the scrollable "Reference ids" list in the revision editor could not be reached by keyboard (axe `scrollable-region-focusable`, serious). It now takes focus and has a label.
- `/privacy`: staff sessions also store session times and the user-agent; the draft text omitted them.

**Docs:**
- New `docs/launch/`:
  - `STATUS_CHECK.md` and `status-check.csv`: **43 rows**, one per real published species, all with an IUCN taxon ID. Editions cited: 2022.2 ×34, 2021.3 ×7, 2025.2 ×1, not stated ×1 (emperor penguin). Owner columns are empty.
  - `A11Y_MANUAL_CHECK.md`, `USER_TASKS.md`, `OWNER_REVIEW.md`
- Updated: DECISIONS (D-032, D-033), TESTING, ARCHITECTURE, DATA_SOURCES, BACKLOG (CI removed), AGENTS.md commands, both READMEs.

### GitHub free-minutes check (D-033)
- **Source:** GitHub Docs, "GitHub Actions billing", read 2026-11-21.
- **Free for public repositories:** standard GitHub-hosted runners are free in public repositories. Larger runners are billed.
- **Without a payment method,** usage beyond the allowance is blocked, not charged.
- **Both repositories are public** (public GitHub API, same day).
- **Result:** no cost, so no need to stop and ask. If a repo becomes private, re-check.

### Commands run, with results
| Command | Result |
|---|---|
| backend `npm run typecheck` / `lint` / `build` | pass / pass / pass |
| backend `npm test` | **250/250 pass**, 16 suites (241 before + 9 new) |
| first `status-check.spec.ts` runs | failed twice, both on test setup: an estimate together with `population.unknown` failed the checklist; a raw `pg` date compared as a string. Fixed the tests; then 9/9 |
| backend `openapi:export` + `git diff --exit-code openapi.json` | no drift |
| frontend `contracts:generate` + `git diff --exit-code src/contracts/api.d.ts` | no drift |
| `npm run status:sheet` (local `wild` database; read-only) | 43 rows written, 0 filled in |
| `npm run validate:catalogue` (local `wild`) | **PASS**: 49 published (43 real + 6 fixtures), 78 cited numeric claims, 41 approved images, 1176 compare pairs |
| frontend `npm run typecheck` / `lint` | pass / pass |
| first `a11y-extra.spec.ts` run | 2 pass, 1 fail as intended (the scrollable list above); fixed, then 3/3 |
| frontend `npm run test:e2e` (full) | **45 passed, 3 skipped**. The skips are by design: `a11y-extra` sets its own viewports and runs only in the desktop project. |
| **CI rehearsal:** fresh `git clone` of both repos plus this session's uncommitted files, running the workflow commands in order | `npm ci`, typecheck, lint, test (250/250), build: pass (backend). `npm ci`, typecheck, lint, contracts drift, build, `test:e2e` (45 passed, 3 skipped): pass (frontend). The openapi drift step first failed with "DATABASE_URL undefined" because the rehearsal script did not set the job-level `DATABASE_URL` that the workflow sets; re-run with it: pass. |
| YAML parse of both workflows | ok (backend: 2 jobs; frontend: 1 job) |

**Gate status:**
- **CI on a pushed branch: not run.** The owner commits and pushes (AGENTS.md), and the agent has no `gh` CLI. The same commands pass in the local rehearsal above.
- **First real run:** on the owner's push to `develop`. Things that could still differ on GitHub:
  - pulling `imresamu/postgis:16-3.4` as a service
  - whether the runner image already has Google Chrome (the step installs it if not)
- The four launch documents exist, and the gate commands pass.

### Owner actions still open
1. **Status check:** fill in `docs/launch/status-check.csv` from the IUCN pages. Then run `status:import --dry-run`, then `--apply`. Review and publish each draft.
2. **Push both repos,** so CI runs for the first time. Report the result; it has not been recorded.
3. **Run `docs/launch/A11Y_MANUAL_CHECK.md`** (VoiceOver, zoom, reading order). Results are not recorded.
4. **Run `docs/launch/USER_TASKS.md`** with 3–5 testers. Results are not recorded. Preconditions:
   - task 5 needs at least one reviewed support link, and the local directory is **empty**
   - only the hawksbill sea turtle has country rows, so task 3 uses it
5. **Approve `docs/launch/OWNER_REVIEW.md`:**
   - the texts: support criteria, privacy, terms, about, methodology, status-check note
   - operator and contact (`NEXT_PUBLIC_CONTACT_URL`), name, domain and trademark check
   - jurisdiction and privacy law, log retention, licence of our own text, a corrections route, IUCN terms
   - rotating `REVALIDATE_SECRET`

### Known gaps
- 42 of 43 real species have no country or ocean rows, so "where does it live" shows nothing for them. Habitats, threats and ranges are still empty (licences pending).
- The `iucn_search_url` format is untested, because the agent cannot open iucnredlist.org. The owner pastes the real assessment URL they read.
- Admin editing and publishing are still not driven end to end in the browser; only accessibility and keyboard sign-in are.
- Restart any dev API that runs from `dist/`, because it was rebuilt.

**Next:** finish the owner actions above. Public deployment needs separate, explicit authorization. R2 starts only when asked.

## 2026-11-21: M5 Release verification (final R1 report)
**Scope:**
- accessibility pass: axe plus a keyboard-only walkthrough
- security headers and a nonce-based CSP
- production Docker stack with a private database network, Nginx and health checks
- backup and restore scripts for PostgreSQL and media, with a backup → wipe → restore rehearsal
- the PLAN §13 documents
- a fresh-clone check of both repos

SEO (metadata, sitemap, robots, canonical URLs, JSON-LD) was already done before M5 (D-028), and the suite re-verified it. Decisions: D-029 to D-031. **Nothing was deployed publicly.**

### What changed
**Frontend:**
- `src/proxy.ts`: a CSP with a per-request nonce (`script-src 'self' 'nonce-…' 'strict-dynamic'`). The root layout calls `connection()`, so every page renders per request.
- `next.config.ts`: adds `Cross-Origin-Opener-Policy` and a tighter `Permissions-Policy`.
- **Accessibility fixes found by axe:**
  - status badge year and scope text used `opacity-90`, which fell below AA contrast
  - citation markers `[n]` and region links on profiles were under the 24 px target size (WCAG 2.5.8)
- `e2e/release.spec.ts` (new):
  - axe on 18 core pages
  - CSP checks, including the map rendering under the policy
  - a keyboard-only journey
- `Dockerfile` (standalone output) and `.dockerignore`.
- `.env.example`:
  - **it held a 64-hex `REVALIDATE_SECRET` that equals the owner's local `.env.local`**; now a placeholder
  - `API_INTERNAL_URL` port 4010 → 4000, which the README needs
- New dev dependency `@axe-core/playwright` 4.14.0 (MPL-2.0, free).

**Backend:**
- `apiHelmetOptions()`: in production a deny-all CSP and `X-Frame-Options: DENY`; HSTS is removed from the API (Nginx owns it).
- `TRUST_PROXY` setting (keywords only, validated).
- `src/common/load-env.ts` replaces every direct dotenv call (D-031).
- `Dockerfile`, `.dockerignore`.
- `deploy/`: `docker-compose.prod.yml`, `compose.sh`, `.env.prod.example`, `nginx/` (`http.conf`, `https.conf`, shared snippets).
- `scripts/backup.sh` and `scripts/restore.sh`.
- `test/unit/security-headers.spec.ts` (8 tests).

**Docs:**
- new: `DEPLOYMENT.md` (with the restore runbook and migration rollback limits), `TESTING.md`, `ADMIN_GUIDE.md`, `METHODOLOGY.md`
- updated: README (both repos), AGENTS.md commands, ARCHITECTURE, DATABASE (M5 measurements), DECISIONS, BACKLOG, CLAUDE_TASKS
- every PLAN §13 document now exists: README, ARCHITECTURE, DATABASE, DATA_SOURCES, METHODOLOGY, ADMIN_GUIDE, DEPLOYMENT, TESTING, DECISIONS, COMPLETED_TASKS, BACKLOG, `.env.example` (plus `deploy/.env.prod.example`)

### Commands run, with results
Environment: macOS arm64, Docker Desktop 29.9.3, Node 24.19, Chrome stable.

**In the working repos:**
| Command | Result |
|---|---|
| backend `npm run typecheck` / `lint` / `build` | pass / pass / pass |
| backend `npm test` | **241/241 pass**, 15 suites |
| frontend `npm run typecheck` / `lint` | pass / pass |
| frontend `npm run test:e2e` (includes `npm run build`) | **42/42 pass** (21 tests × desktop and 360px) |
| first `release.spec.ts` run | failed, as intended: axe found serious contrast and target-size violations on 7 pages; fixed, then 6/6 pass |

**Production stack** (throwaway project `wildward-rehearsal` on `127.0.0.1:8088`, random secrets never printed):
| Command | Result |
|---|---|
| `./deploy/compose.sh build`, then `up -d --wait` | the first try failed: `migrate` could not read `drizzle/meta`, which is `0700` in the working copy. Fixed with `COPY --chmod=755`. A second issue was a wrong Nginx mount path. After both fixes, db, api, web and nginx were healthy and migrate exited 0. |
| network checks | `db_net` and `app_net` internal; db has no published port and no DNS or route out; the web container cannot resolve `db`; the api reaches it; only nginx publishes a port |
| through Nginx | `/`, `/species`, health, robots, sitemap 200; `/api/docs` and `/api/revalidate` 404; page CSP with nonce; API deny-all CSP; basemap gzip 573 kB → 198 kB |
| `nginx -t` with `https.conf` and a throwaway self-signed certificate | syntax ok (not tested with a real certificate) |
| content | in the container: `seed-regions` (177 + 29) and `admin-create`. Imported `catalogue/pilot.json` (45 changes) and `batch-1.json` (562). Over HTTP through Nginx: no CSRF → 403, foreign Origin → 403; 41 images approved and 43 drafts published (rehearsal data only, deleted afterwards). The first publish attempt hit Nginx's 429 at 20 r/s; the limits were raised and images exempted (D-030). |
| `validate-catalogue.js` in the container | **PASS**: 43 species, 64 numeric claims, 41 images, 903 compare pairs |

**Backup → wipe → restore rehearsal:**
| Step | Result |
|---|---|
| `scripts/backup.sh` | 2 s; `db.dump` 0.7 MB and `media.tar.gz` 15 MB, both verified; manifest: 43 published, 43 revisions, 41 media, 206 regions, 2 staff users, 474 audit events, 156 WebP files |
| `./deploy/compose.sh down -v` | both volumes removed; the fresh stack had 0 species and 0 files, and the snow leopard profile gave 404 |
| `scripts/restore.sh <dir>` without `--yes` | refused, exit 2 |
| `scripts/restore.sh <dir> --yes` | 30 s; checksums OK; every count equal to the manifest |
| after the restore | all services healthy; `validate-catalogue` PASS; `/species/panthera-uncia` renders and its photo is 200 `image/webp`; the API lists 43; staff login 200 |
| second restore | added `ANALYZE` after seeing the planner estimate 1 row per table; a re-run gave correct statistics (43 rows) and identical counts |
| teardown | rehearsal stack and volumes removed, `deploy/.env.rehearsal` deleted. The backup stays in this session's scratchpad. |

**Measurements:** p50/p95/p99 for 9 public endpoints on the 43-species catalogue. Every p95 is ≤ 10.1 ms, single client and no load. Conditions are in DATABASE.md "M5 measurements". This is not a load test.

**Fresh-clone check:**
- **Method:** `git clone` of both repos into the scratchpad, plus this session's uncommitted files, so it matches the commit the owner will make. Set up from the READMEs only.
- **Deviations:** a separate `wild_fresh` database, and ports 4020/3020, because 3000 and 4000 were already in use on this machine.

| Step | Result |
|---|---|
| backend: `npm install`, `db:up`, `db:migrate`, `db:check`, `db:seed:regions`, `db:seed:fixtures`, `admin:create`, `typecheck`, `lint`, `build` | all pass |
| backend `npm test`, first run | **51 failed**: the clone's `.env` leaked into the tests (D-031) |
| backend `npm test` after the fix | **241/241** |
| backend `openapi:export` | no drift |
| frontend: `npm install`, `contracts:generate` (no drift), `typecheck`, `lint`, `build` | all pass |
| `npm start` / `next start` | every page 200; fixture species listed |
| frontend `npm run test:e2e` from the clone | **42/42** |
| cleanup | `wild_fresh` dropped |

### Working features (R1)
- **Public site:**
  - home, Explore (search, filters, URL state), profiles (eight sections, Unknown states, citations, photo credits), compare (up to 3, no scores, "Not directly comparable")
  - map (list first, works without tiles), region pages, support directory
  - about, methodology, sources, privacy and terms pages
  - sitemap, robots, Open Graph, JSON-LD
- **Staff area:**
  - sign-in with sessions, CSRF, Origin checks and throttling
  - draft → submit → publish with the checklist and optimistic concurrency
  - rollback, source edits, media upload and review, support directory admin
- **Tools:** import CLI (idempotent, `--reconcile`), `links:check`, `validate:catalogue`.
- **Operations:** production compose, Nginx, health checks, CSP and headers, backup and restore (rehearsed).
- **Accessibility:** axe finds no serious or critical violations on 18 core pages, and the core journey works by keyboard, at desktop and 360px.

### Remaining issues
- **Owner actions:**
  - rotate the local `REVALIDATE_SECRET`. The old value is in the frontend repo's git history; it only ever protected local revalidation, but never reuse it.
  - confirm the `/support` review criteria (D-018) and the privacy and terms wording (D-028)
  - decide whether to name an operator
- **Content:**
  - the status of all 43 species comes second-hand from Wikidata (D-027)
  - some population figures come from Wikipedia
  - trend is Unknown everywhere
  - Replace these with checked primary sources before any launch.
- **Untested or missing:**
  - TLS has not served real traffic (only `nginx -t`)
  - no CI; every result above was run by hand
  - no admin end-to-end tests
  - no screen-reader or zoom pass by a person (TESTING.md "Manual checks")
  - no load test
- **Known limits:**
  - styles allow `'unsafe-inline'` (D-029)
  - the login throttle is in memory, which is fine with one API process
  - media lives on a local volume only (no S3 adapter)
- **Not built (open in ARCHITECTURE):** the form-based draft editor (D-011), staff invites and management, a screen for the audit log.
- **Editorial JSONB:** the migration hook exists, but there is no v2 yet, so the migration path itself is untested (TESTING.md).
- The local `dist/` was rebuilt; restart any dev API that runs from `dist/` (for example the one on :4010).

### Unavailable data or integrations
| Data | Status |
|---|---|
| IUCN Red List pages and API | not read by the agent (`robots.txt` disallows it; 403); permission pending |
| IUCN habitat and threat classification lists, IUCN range polygons | licences pending, so empty in production |
| Marine Regions | licence pending, not imported (D-020) |
| Paid services (tile providers, storage, monitoring) | none used; the owner's rule is free and legal only |

### Recommended next milestone
- **Before R2, an R1 launch-readiness task:**
  1. replace the second-hand status citations with hand-checked IUCN citations
  2. add a CI pipeline (BACKLOG)
  3. run the manual screen-reader pass and user tasks with 3–5 testers (PLAN §11)
  4. have the owner review the legal and policy texts
- **Only after that,** and with the owner's explicit authorization: a public deployment on a host following DEPLOYMENT.md.
- **R2** (accounts, collections) starts only when the owner explicitly asks (PLAN §12).

## 2026-11-21: Real catalogue batch 1 (40 species, owner request, after M4)
**Scope:** 40 more real species, gathered and published the same way as the pilot (`catalogue/batch-1.json`, photos in `catalogue/media/`).
- **Sources per species:**
  - GBIF Backbone: accepted name, taxonKey and rank
  - Wikidata: IUCN category from P141 with the edition it references; trend stays Unknown
  - WoRMS through GBIF: environments, where listed
  - Wikimedia Commons: one photo, with licence and creator checked through the API `extmetadata`
  - English Wikipedia: population figures, approved by the owner for this portfolio (see DATA_SOURCES)
  - Overviews are written in our own words.
- **Published:** 40 of 40 drafts submitted and published as the owner admin, through the normal workflow and checklist. 38 images were approved.
- **No photo:** Elkhorn coral (*Acropora palmata*) and Lord Howe Island stick insect (*Dryococelus australis*). No allow-listed Commons file names a creator.
- **Population figures (13):**
  - giant panda, eastern gorilla, red panda, polar bear, cheetah, black rhinoceros, vaquita
  - whooping crane, Philippine eagle (Philippines, breeding pairs), snowy owl, Atlantic puffin (Europe, qualitative)
  - Komodo dragon, kakapo
  - The other 27 species show population Unknown.
- **Other notes:**
  - The emperor penguin's Wikidata status statement has no reference; its source note says so.
  - The kakapo uses the GBIF accepted name *Strigops habroptila*.
  - Green turtle, tuatara, Atlantic bluefin tuna and monarch butterfly show Least Concern, because that is what Wikidata cites.
- **Commands run:**
  - `npm run import -- catalogue/batch-1.json --dry-run`: 562 changes
  - `--apply`: 562 changes; `--apply` again: **0 changes**
  - one-off approve/submit/publish script (deleted): 38 images approved, 40/40 published
  - `npm run validate:catalogue`: **PASS**. 49 published species, 78 cited numeric claims, 41 approved images, 1176 compare pairs with zero mixed units.
- **Known gaps:**
  - Population trend is Unknown everywhere.
  - Habitats, threats and range maps are empty (licences pending).
  - Wikidata and Wikipedia are second-hand citations, to be replaced by primary sources before any public launch.

## 2026-11-21: Information pages and SEO (owner request, after M4)
**Scope:** the five missing information pages and SEO (D-028).
- **Backend:** public `GET /api/v1/sources` and `GET /api/v1/sitemap`, published content only. Two new tests in `quality.spec.ts` check that drafts never appear and that a hidden species' region (Peru) is left out of the sitemap.
- **Frontend:**
  - `/about`, `/methodology`, `/sources`, `/privacy` and `/terms`, using a shared `InfoPage` layout
  - `sitemap.xml` and `robots.txt`
  - Open Graph and Twitter defaults; profiles use their licensed photo
  - JSON-LD `Taxon` and `BreadcrumbList` on profiles, `WebSite` + `SearchAction` on the home page
  - canonical link on the home page
- **Commands run:**
  - backend `npm run typecheck` / `lint` / `build`: pass; `npm test`: **233/233** (14 suites)
  - `openapi:export` → frontend `contracts:generate`
  - frontend `typecheck` / `lint`: pass; `npm run test:e2e`: **36/36** (new `pages.spec.ts`: 4 tests × desktop and 360px)
- **Known gaps:**
  - No operator name or contact: set `NEXT_PUBLIC_CONTACT_URL` for a contact link.
  - The privacy and terms texts are the agent's drafts for the owner to review before any public launch.
  - The dev API on :4010 runs `dist/`; restart it so `/sources` works locally.

## 2026-11-21: M4 Content operations (tooling and a 3-species real pilot)
**Scope:** media upload and review, import CLI, rollback, source editing, `links:check`, `validate:catalogue`, photos on public pages, and a real-catalogue pilot. Decisions D-022 to D-027.

**Owner decisions this session:**
- Build the tooling now and prove it with a 2–3 species real pilot; the 20–30 profile catalogue is the next session.
- IUCN pages could be summarized by hand. In practice the agent could not read them (below), so the owner chose Wikidata as a cited, second-hand source for the status.
- The standing rule still holds: nothing that costs money or risks the law.

**Backend:**
- **Migrations:**
  - `0004_media_import.sql` (generated): media sha256, variants, licence URL, modifications, uploader and reviewer; table `import_records`
  - `0005_media_rules.sql` (hand-written): an approved image must have a creator, a credit and an allow-listed licence
- **`src/media/`:**
  - `StorageAdapter` with local disk (`MEDIA_DIR`)
  - `sharp` pipeline: magic bytes, decoder agreement, pixel cap, auto-rotate, WebP variants, metadata stripped, original not kept
  - staff routes: upload (multipart), list, get, preview, edit, approve and reject (admin)
  - public `GET /media/:key/:width.webp`
  - rejected images disappear from profiles and cards at once (D-022)
- **Rollback:** `POST /staff/species/:id/rollback` (admin, optimistic check, audited, revalidates; D-024).
- **Source editing:** `PUT /staff/sources/:id`; a source cited by a non-draft revision becomes a new row (D-025).
- **`src/common/safe-fetch.ts`:** SSRF-safe fetcher (D-026), used by the import downloads and the link checker. Optional `FETCH_CONTACT` for the User-Agent.
- **`npm run import`** (`src/import/`): zod-validated JSON, drafts only, one transaction per file, Markdown report, idempotent per section, manual edits protected unless `--reconcile` (D-023). The `EditorialService` write methods now accept an outer transaction.
- **`npm run links:check`:** records status, retries HEAD with GET, never disables a link, one audit event per run.
- **`npm run validate:catalogue`** (`src/quality/`) checks:
  - no drafts reachable
  - the checklist re-run on every live revision
  - numeric claims cited
  - images approved, allow-listed and present on disk
  - compare units
  - no fixtures in production
- **Fixtures:** a generated CC0 test pattern (not a photograph) is uploaded and approved through the real media workflow and attached to *Fictus captivus*. `e2e:prepare` wipes its own `storage/media-e2e`.
- `openapi.json` re-exported; frontend contracts regenerated.

**Frontend:**
- `next/image` with a custom loader that only builds same-origin `/api/v1/media/…` URLs (no optimizer, no remote hosts).
- `Photo` component with credit, a licence deed link and a source link. Used on the profile hero, the cards (with a credit line) and the home hero (first threatened species with an approved photo).
- `/admin/media`:
  - upload form with an allow-list licence picker
  - review queue filtered by state, with staff previews
  - Approve / Reject (admins), and edit credit or licence (sends it back to review)
- `/admin/species/[id]`: "Make this version live again" (admin, asks for a reason). A "Media" link in the staff nav.
- `staff-api.ts`: multipart upload with the CSRF header, plus media, rollback and source-edit methods.

**Real-catalogue pilot** (`catalogue/pilot.json`, 3 species):
| Species | Status (cited) | Population | Environment | Photo (checked on Commons, 2026-11-21) |
|---|---|---|---|---|
| Snow leopard, *Panthera uncia* (GBIF accepts *Uncia uncia*; both names shown) | VU, via Wikidata Q30197 → IUCN Red List 2022.2 | Unknown | **not set**: no checked source | Bernard Landgraf, CC BY-SA 3.0, own work; EXIF artist matches |
| Axolotl, *Ambystoma mexicanum* | CR, via Wikidata Q22718 → IUCN 2022.2 | Unknown | freshwater (WoRMS via GBIF) | Monika Korzeniec, CC BY-SA 3.0, own work. "Axolotl Wild Type.jpg" was **rejected**: its EXIF says "Alle Rechte vorbehalten" against its CC BY-SA declaration |
| Hawksbill sea turtle, *Eretmochelys imbricata* | CR, via Wikidata Q203538 → IUCN 2022.2 | Unknown | marine (WoRMS via GBIF) | Diego Delso, CC BY-SA 4.0, own work; EXIF says CC-BY-SA |

- **Facts and their sources:** the classification comes from the GBIF Backbone Taxonomy (CC BY 4.0, DOI 10.15468/39omei, read from the GBIF API). The overviews are our own short sentences, built only from those cited facts.
- **Not verified, so left empty or Unknown:**
  - population for all three
  - trend for all three (Wikidata gives none)
  - assessment dates
  - countries and regions for all three
  - habitats and threats (IUCN classification licence pending)
  - diet and climate
  - the snow leopard's environment
- **Second-hand:** every status is cited via Wikidata, not IUCN. The IUCN taxon IDs (22732, 1095, 8005) also come from Wikidata.
- **Where it stands:**
  - In the dev database the pilot exists as **three drafts, not published**, each passing the publication checklist.
  - It was imported from a text-only copy because Wikimedia answered HTTP 429 to image downloads (see below).
  - Publishing is left to the owner: the agent would otherwise be recorded as an independent reviewer of its own work.

**Why IUCN was not read:** `www.iucnredlist.org` returned 403, and its `robots.txt` disallows `ClaudeBot`, `anthropic-ai` and `Claude-Web`. The agent did not try to get around it (D-027).

**Commands run, with results** (macOS arm64, Docker PostGIS 16.4 / 3.4, Node 24.19, Chrome stable):
| Command | Result |
|---|---|
| backend `npm install sharp --save-exact` (0.35.5) and `-D @types/multer` | installed; sharp loads (libvips 8.18.7) |
| backend `npm run db:generate` → `0004_media_import.sql` (renamed, SQL reviewed); `drizzle-kit generate --custom` → `0005_media_rules.sql`; `npm run db:migrate` (dev) | applied |
| backend `npm run typecheck` / `lint` / `build` | pass / pass / pass |
| backend `npm test` | **231/231 pass**, 14 suites. New: content-ops (14), import (12), quality (4), safe-fetch unit (53). Two older attribution tests changed, because the database now refuses an *approved* NC image. |
| backend `npm run openapi:export`; frontend `npm run contracts:generate` | written |
| frontend `npm run typecheck` / `lint` | pass / pass |
| frontend `npm run test:e2e` (includes `npm run build`) | **28/28 pass** (14 tests × desktop and 360px). New `content.spec.ts`: 3 tests, outbound network blocked. |
| `npm run import -- catalogue/pilot.json --dry-run` | **failed**: HTTP 429 from upload.wikimedia.org (`Retry-After: 120`), also after waiting and retrying |
| `npm run import -- <scratch text-only copy of pilot.json>` `--dry-run` → `--apply` → `--apply` | 38 changes (nothing written) → 38 changes → **0 changes** |
| pilot draft checklists (one-off script, deleted) | 3/3 PASS |
| `npm run validate:catalogue` (dev) | **PASS**: 6 published species; drafts 6, checklist 6, numeric claims 14, images 0, compare pairs 15 |
| `npm run links:check` (dev) | ran; the dev database has no support links (fixture links are only in fresh databases). Logic covered by `quality.spec.ts`. |

**Gate evidence:**
- **Re-importing produces no changes:**
  - `import.spec.ts`: a second run changes nothing, including after review and publication; the same rows and `updated_at`, no new audit events
  - a section edited by hand is skipped and reported; `--reconcile` overwrites it and lists it
  - against real data: the pilot re-apply made 0 changes
- **Rollback works and is audited:** `content-ops.spec.ts`:
  - v2 → v1 on the profile and in the catalogue
  - one `species.rollback` audit event with from, to and the reason
  - revalidation of `species:<slug>` and `catalogue`
  - editors get 403 and requests without CSRF 403; drafts, other species and stale views are refused; a draft started before the rollback cannot be published over it
- **Credits and licences survive edits:** after editing the image (licence → CC BY-SA, credit changed) and the source (a new edition), the published profile still shows the original credit, licence and source. The edited source became a new row. A new draft snapshots the new credit and cannot be published until the image is reviewed again.
- **Profiles render with outbound network blocked:**
  - backend: profile, list, search, filters, compare, map ×2, basemap, region, support and an image are served with `fetch`, `https.request`/`get` and DNS lookups all throwing, and none of them was called
  - Playwright: on every fixture profile, the home page and Explore, every request that left `localhost:3110` was aborted, nothing tried to leave, photos loaded from `/api/v1/media/…`, credits were visible, and there was no overflow at 360px
- **Uploads:** SVG, HTML renamed `.jpg`, fake JPEG bytes, files over 15 MB, and NC, ND and all-rights-reserved licences are all refused. EXIF and GPS are gone from the variants (checked with sharp). Pending images give 404 publicly, approved 200, rejected 404 and gone from profiles and cards.
- **`validate:catalogue` passes** (dev and test). It fails as designed when a live image goes back to pending or a variant file is missing.

**Known gaps:**
- **Pilot photos:** resolved later the same day. The three verified Commons files were downloaded unchanged (HTTP 200 once the rate limit had cleared) into `catalogue/media/`, and `pilot.json` now points at them with `path`. `--apply` made 6 changes (3 images, 3 drafts' photo sections); a re-apply made 0. The images are **pending review**: approve them in `/admin/media`, then review and publish the three drafts.
- **Pilot population figures** (added later the same day, at the owner's request, from pages read on 2026-11-21):
  - snow leopard: 2,710–3,386 mature individuals and 7,446–7,996 in total (IUCN/SSC Cat Specialist Group page; no year given)
  - axolotl: about 50–1,000 adults (Wikipedia, citing CITES; second-hand)
  - hawksbill: no global total found; females nesting per year in Australia (8,000–10,000), Mexico (about 700) and Indonesia (1,000), from the U.S. National Park Service page (updated 2025-02-18), plus those three countries as nesting regions. The Seychelles figure was left out because the country is not in the 1:110m data. WWF's page refused access (403) and was not used.
  - The snow leopard's figures went into draft **v2**, which an admin had created empty, using `--reconcile`. v1 is now a stale draft. Publish v2.
- **Pilot content is still second-hand in places:** no population, trend, countries, habitats, threats, diet or climate; status via Wikidata. A person should check each status against IUCN by hand before launch (D-027).
- **The remaining 17–27 real profiles** (the next session): they need a primary source for status and population that the agent may read, or the owner's hand-checked notes.
- No S3 storage adapter (M5, D-022). Back up `MEDIA_DIR` with the database.
- Not built: staff invites and staff management (ARCHITECTURE lists them as open), the species archive endpoint, the form-based draft editor (D-011), CSV import (BACKLOG).
- No admin end-to-end test: the e2e stack has no staff login. The admin pages are covered only by typecheck, lint and the API tests.
- Query plans not re-measured (DATABASE.md).

**Next:** finish the pilot photos (above), then the real catalogue, then M5 (docs/CLAUDE_TASKS.md).

## 2026-11-21: M3 Geography and support
**Scope:** `GeoRepository`, map API and basemap, region pages, range maps as revision content (antimeridian split, vertex caps), generalization for sensitive species, the support directory (public page and admin), and the profile map and help section. Decisions: D-016 to D-021.

**Owner constraint this session:** nothing may cost money or risk breaking the law.
- Boundaries come from Natural Earth only (public domain). Marine Regions is not imported; it has a pending row in DATA_SOURCES (D-020).
- MapLibre GL JS 6.19.0 (BSD-3-Clause). No tile provider, key or font server.
- Every new fixture is SYNTHETIC. Support links point to `example.org`, which is reserved for documentation.

**Backend:**
- `src/geography/`:
  - `GeoRepository` is now the only home of spatial SQL; the seed CLI's upsert moved there (D-019)
  - `GET /map?bbox&group&category&species`:
    - bbox is validated, and `west > east` crosses the antimeridian
    - a species is placed by its published range, or else by country-level presence
    - at most 200 species and 20,000 vertices, with `truncated` when a cap is hit
  - `GET /map/basemap`: Natural Earth, cached for one day
  - `GET /regions/:slug`: region, facets, and species with how they occur there; filters for group, status, origin and season
- **Ranges are revision content** (`RevisionContentDto.ranges`):
  - input is validated with zod and then `ST_IsValid` (422 `INVALID_GEOMETRY`, never echoing coordinates)
  - split at ±180 with `ST_WrapX`
  - at most 50,000 vertices per range and 20 ranges per revision
  - `hide_regions` species are refused (422 `SENSITIVE_RANGE`)
  - `generalize_country` species store the union of the whole countries covered, and the precise input is never stored (D-017)
- Migration `0003_geometry_bounds.sql`: stored geometry must lie inside ±180/±90.
- Profile DTO: `geography.ranges` (metadata only) and `geography.locationGeneralized`.
- `src/support-directory/`:
  - public `GET /support`
  - admin-only organization and link create, edit, approve and disable
  - any edit goes back to pending; disable is immediate, audited and creates no revision
  - revalidation of `support` and the affected `species:<slug>` tags (D-018)
- JSON body limit raised to 2 MB for range polygons (D-016).
- Fixtures:
  - an antimeridian range for *Fictus marinus* (closes the M1 gap)
  - new *Fictus generalis* (`generalize_country`, insect, Ethiopia) with a deliberately precise test polygon
  - an "Example Conservation Trust (fixture)" with one approved and one disabled link on *Fictus captivus*
  - catalogue test counts and orders updated for 6 species
- `openapi.json` re-exported; frontend contracts regenerated.

**Frontend:**
- `/map`:
  - the server renders the list first, then MapLibre loads in the browser
  - the list and the "N species in this catalogue match this view" status follow the viewport, and the bbox is kept in the URL (`replaceState`)
  - group and status filters
  - legend labelled "Country-level presence" (solid fill) and "Published range map" (hatched, dashed outline), and each result says which applies
  - if the basemap or WebGL fails, a notice appears and the list still works
  - "Near me": the browser's position is matched to a country inside the browser only, then opens `/regions/<country>`
- `/regions/[slug]`: filters, occurrence labels ("Present · Native · Breeding season"), "View on the map", empty state, 404.
- `/support`: reviewed organizations and links (destination domain, `rel="noopener noreferrer"`), the species each link appears on, the review criteria (**a draft for the owner to confirm**), and the "not a certification / not a donation" disclaimer. It renders per request.
- Profile:
  - small map with the matching legend
  - "Range maps" list with citations
  - generalized-location notice
  - region names link to region pages
  - help section links to `/support`
- `/admin/support`: organization and link editor with Approve and Disable; editors get read-only. A staff nav was added.
- Home page "Explore by country, sea or ocean" now links to region pages.
- MapLibre's worker is copied to `public/vendor/` by `predev` and `prebuild` (fix for "Worker failed to load" in production builds, D-016).
- The Playwright web command clears `.next-e2e/cache/fetch-cache` first (D-021).

**Commands run, with results** (macOS arm64, Docker PostGIS 16.4 / 3.4, Node 24.19, Chrome stable):
| Command | Result |
|---|---|
| backend `npx drizzle-kit generate --custom` → `0003_geometry_bounds.sql`, then `npm run db:migrate` (dev DB) | migration created and applied |
| backend `npm run typecheck` / `lint` / `build` | pass / pass / pass |
| backend `npm test` | **148/148 pass**, 10 suites. New: geography (32), support (8), bbox unit (17), and 1 integrity test (unsplit range rejected). Earlier suites pass with updated fixture counts. |
| backend `npm run openapi:export`; frontend `npm run contracts:generate` | written |
| frontend `npm install maplibre-gl@6.19.0 --save-exact` | 0 vulnerabilities reported |
| frontend `npm run typecheck` / `lint` / `build` | pass / pass / pass |
| frontend `npm run test:e2e` | **22/22 pass** (11 tests × desktop 1280 and mobile 360) |

**Gate evidence:**
- bbox validation: malformed boxes get 400 `BAD_BBOX` (3 values, NaN, exponent, lat 91, lon ±181, south ≥ north, west = east).
- Antimeridian:
  - `170,-25,-170,-10` returns *F. marinus* with both halves inside ±180
  - each side alone also finds it, and `0,-25,10,-10` does not
  - the stored range has 2 parts with xmin -180 and xmax 180
  - Fiji's region bbox comes back as `west > east`
- Sensitive geometry:
  - the stored *F. generalis* shape `ST_Equals` Ethiopia
  - its precise coordinates appear in none of 12 public responses (list, search, profile, filters, compare, map ×4, basemap, region, support)
  - copying it into a new draft does not grow the shape
  - `hide_regions` ranges are refused, and *F. occultus* never appears on `/map` or `/regions/peru`
- Playwright with `**/api/v1/map/basemap**` aborted: the notice is shown, the list shows 5 species, the Fish filter narrows it to 1, the layer labels are present, and there is no overflow at 360px.
- Screenshots of `/map` (1280 and 360), the antimeridian view and the *F. marinus* profile were checked by eye. The map renders country shading, the hatched generalized range and the split Fiji range.

**Known gaps:**
- The `/support` review criteria are a draft by the coding agent: **owner to confirm before launch** (D-018).
- The basemap is 1:110m: small islands and countries are missing (Near me tells the user), and the response is about 570 kB uncompressed (compression via Nginx in M5).
- Ranges split at ±180 show a thin seam on the map. The profile map frames its range a little off-centre.
- CSP for MapLibre (`worker-src 'self' blob:`) and shipping `public/` with the standalone build are M5 (D-016). The Next.js data cache must be cleared on deploy after API contract changes (D-021).
- No real range polygons: IUCN spatial data is pending, so only synthetic fixtures have ranges. Marine Regions is pending (D-020).
- There is no endpoint to change a species' sensitivity. If one is added, it must regenerate or drop its ranges (D-017).
- Nav and footer links to `/about`, `/methodology`, `/sources`, `/privacy` and `/terms` still 404 (unassigned). The form-based draft editor is still JSON (D-011).
- Query plans measured on 6 rows only (DATABASE.md).

**Next:** M4, Content operations and real catalogue (docs/CLAUDE_TASKS.md).

## 2026-11-21: M2 Discover and compare
**Scope:** public list API with search, filters, sort and paging; filter counts; compare; related species; Explore, home and compare pages; first Playwright suite. Decisions: D-014, D-015.

**Backend:**
- `GET /api/v1/species`:
  - `q`: prefix search over common names, synonyms and scientific name
  - filters `group`, `environment`, `category`, `region`, `habitat`, `trend` (OR within a filter, AND across)
  - `sort` by name, status or reviewed; there is no population sort
  - `page`, and `pageSize` up to 48 (400 above)
- `GET /api/v1/filters`: option counts, the catalogue total and the threatened count.
- `GET /api/v1/compare?species=a,b,c`:
  - 1 to 3 species (400 otherwise); 404 lists the missing slugs
  - returns the same profile DTOs as the profile endpoint, plus a population comparability statement (`same_basis`, `not_directly_comparable` or `unknown`)
- Profiles now include `related` (up to 4 species by shared group, threats or non-sensitive regions).
- Every query starts from one `PUBLISHED` SQL fragment (species joined to its published revision only). Location-sensitive species never match a region filter, are not counted in region facets, and are never related by region.
- Fixtures: a synthetic synonym (*Fictus antiquus*). *Fictus occultus* now counts all individuals, so compare has a "different units" case.
- `npm run e2e:prepare`: wipes and reloads `wild_e2e`, refusing other names. `npm run e2e:api` serves it for Playwright.
- Found while building: drizzle's `sql` template expands a bare JS array into `($1, $2)`. Array filters use `sql.param()` (comment in `catalogue-sql.ts`).

**Frontend:**
- `/species`:
  - GET form, so the URL holds everything and Back, Forward and shared links work
  - filter sidebar on desktop and a drawer on mobile (Escape closes; focus moves in and back)
  - chips that each remove one filter, plus "Reset all"
  - empty and error states, and pagination
- `/`: typographic hero with search, then "in this catalogue" counts, browse by group, environment and place, threatened species, and how we source facts. No hero photo, because none is licensed yet. The page renders per request, so a build never bakes in an API outage.
- `/compare`:
  - a table on desktop and stacked cards on mobile
  - rows: status (with date and scope), population (with unit, context, scope and year), group, habitats, diet, where it lives, threats
  - the comparability statement is always shown, with explicit Unknown and "Not directly comparable"
  - no score, no winner, no chart
- Profile: "Add to compare" (max 3, explains when full) and a Related species section.
- Shared `SpeciesCard`, showing group, names, status badge with year or "Not assessed", and one context line.
- Accessibility fix: the hero Search button used dark text on moss (about 3.9:1, below AA). It is now forest on paper.

**Commands run, with results** (macOS arm64, Docker PostGIS 16.4 / 3.4, Node 24.19, Chrome stable):
| Command | Result |
|---|---|
| backend `npm run typecheck` / `lint` / `build` | pass / pass / pass |
| backend `npm test` | **90/90 pass**, 7 suites. New: catalogue (16), compare unit (5). Earlier suites unchanged. |
| backend `e2e:prepare` against `wild` | refused (as designed) |
| backend `e2e:prepare` against `wild_e2e` | 5 synthetic species loaded |
| frontend `npm run typecheck` / `lint` / `build` | pass / pass / pass |
| frontend `npm run test:e2e` | **10/10 pass** (5 tests × desktop 1280 and mobile 360) |

**Gate evidence:**
- Playwright, at desktop and 360px: search → filter (Land) → profile → add → Back restores URL, results and the checked box → ×3 → compare → Back → Back restores the filtered list.
- Compare renders "Not directly comparable" for mixed units (mature individuals vs all individuals) and when a population is unknown; qualitative figures stay as words; "Not assessed" and withheld locations are shown.
- No horizontal overflow (`scrollWidth ≤ clientWidth`) on `/`, `/species`, two profiles and `/compare`, at 360px and 1280px.
- Screenshots of Explore, the mobile drawer, compare and home were checked by eye.

**Known gaps:**
- Filter counts are catalogue-wide, not narrowed by the other active filters.
- No photos on cards or hero (M4).
- `/map`, `/about` and the region pages are still 404 (M3, or unassigned).
- The JSON admin editor is unchanged (D-011).
- Query plans were measured on 5 rows only (DATABASE.md); re-check at catalogue scale in M4.
- No CI yet (backlog).

**Next:** M3, Geography and support (docs/CLAUDE_TASKS.md).

## 2026-11-21: M1 Working species slice
**Scope:** staff sign-in, the draft → submit → publish workflow with checklist and optimistic concurrency, the public profile with all eight sections, attribution snapshots and revalidation. Decisions: D-010 to D-013.

**Backend:**
- `identity`:
  - argon2id passwords
  - hashed opaque session tokens, with a 12-hour idle and 7-day absolute limit, revocable
  - `StaffGuard`: session, then Origin and double-submit CSRF on mutations, then role
  - login throttle per IP plus per-email lockout with backoff
  - `POST /staff/auth/login`, `POST /staff/auth/logout`, `GET /staff/auth/me`
- `editorial`:
  - versioned zod schema for editorial JSONB (v1, migration hook, served in OpenAPI)
  - staff routes for species, identifiers, drafts, revisions (save, submit, publish, request changes), sources and reference lists
  - publication checklist (PLAN §7), enforced at submit and at publish
  - one-transaction publish with the species row locked; 409 `PUBLISH_CONFLICT` when the base changed; 409 `STALE_DRAFT` on save
  - media credit and licence snapshots; audit events; revalidation of `species:<slug>` and `catalogue` after commit
- `catalogue`: `GET /api/v1/species/:slug`, through `PublishedSpeciesRepository` only. Location-sensitive species (`hide_regions`) return no regions.
- Error filter maps database integrity errors to 422/409 with the shared error shape.
- CLIs:
  - `npm run admin:create`: from env; refuses duplicates and weak or placeholder passwords
  - `npm run db:seed:fixtures`: five SYNTHETIC species covering every PLAN §7 fixture case except the antimeridian range polygon (needs the M3 GeoRepository; Fiji presence is used instead), published through the real workflow; refuses `NODE_ENV=production`
- New dependency: `argon2` 0.45. Its install script is blocked by npm's allow-scripts, but its prebuilt binary loads (verified).
- `openapi.json` re-exported; frontend `src/contracts/api.d.ts` regenerated. No hand-written API types.

**Frontend:**
- `/species/[slug]`: server-rendered with cache tag `species:<slug>`, in-page nav (sticky on mobile), and the eight sections in PLAN order. Shows explicit "Unknown", "Not assessed" and "Not yet documented" states, numbered citations linking to "How do we know?", and the reviewer role with self-review disclosure. Shows the neutral no-photo state for now.
- `/admin`: sign-in, species list, new species, identifiers, revisions, a validated-JSON draft editor with source and reference-id panels, checklist, and Submit / Publish / Request changes by role (D-011). Not indexed by search engines.
- `src/lib/api.ts` now takes path params; `src/lib/staff-api.ts` is the typed browser client and sends `x-csrf-token`.

**Commands run, with results** (macOS arm64, Docker PostGIS 16.4 / 3.4, Node 24.19):
| Command | Result |
|---|---|
| backend `npm run typecheck` / `lint` / `build` | pass / pass / pass |
| backend `npm test` | **69/69 pass**, 5 suites: auth (14), publication (17), unit (22), database integrity (13), health (3) |
| frontend `npm run typecheck` / `lint` / `build` | pass / pass / pass |
| `npm run db:seed:fixtures` ×2 (dev DB) | 5 created, then 0 created and 5 skipped |
| `npm run admin:create` | created; second run refused (exists); placeholder password refused |

**Gate tests** (all in `test/integration/`):
- draft edit leaves the public profile unchanged until publish (`publication.spec.ts`)
- the new revision is visible after publish
- every staff route answers 401 without a session (enumerated from the OpenAPI document)
- mutations without CSRF, with a mismatched token, or from a foreign Origin get 403
- an editor gets 403 on publish
- two concurrent publishes give exactly one 200 and one 409 `PUBLISH_CONFLICT`
- population CHECK constraints reject incoherent estimates both in SQL and through the API (422 `INTEGRITY_RULE`)

**Manual walkthrough** (curl through the Next.js proxy, isolated copy on :3100/:4100 against the dev DB):
| Step | Result |
|---|---|
| `GET /species/fictus-captivus` | 200, all 8 section headings present; wild and captive estimates separate |
| unknown slug | 404 |
| `fictus-occultus` | "Locations are withheld…" |
| `fictus-exemplaris` | "Unknown does not mean zero" |
| sign-in | wrong password 401; correct 200 with cookie |
| mutation without CSRF / from a foreign Origin | 403 / 403 |
| new species | 404 before publish; submit while incomplete 422; save, submit, publish 200; page shows "ONE" |
| draft v2 saved | page still "ONE"; stale save 409 |
| v2 published | page shows "TWO" (tag revalidation worked) |
| re-publishing v1 | 409 |
| logout | 200; `/me` then 401 |
| layout, via Chrome DevTools device emulation | at 360px and 1280px, `scrollWidth` equals viewport width on three profiles and `/admin` (no horizontal overflow). A plain `--window-size=360` screenshot is misleading on macOS because Chrome enforces a wider minimum window. |

**Dev database state left behind:** five `fictus-*` fixtures plus `fictus-walkthrough` (all synthetic), and two staff users without usable logins: `fixtures@example.invalid` (no password) and `walkthrough-admin@example.invalid` (disabled; password discarded). Wipe with `docker compose down -v` if you want a clean database.

**Known gaps:**
- Admin draft editing is JSON, not the form editor with live preview and diff (D-011).
- Photos are not shown: media serving and upload are M4. Credits and licences already flow through.
- Staff invites and staff management moved to M4 (ARCHITECTURE).
- Login throttle is in memory (D-010).
- No IUCN habitat or threat lists in production yet (licence pending); fixtures use synthetic `fx-*` codes.
- No range polygons yet, so no antimeridian range fixture: M3.
- No Playwright tests yet: they start in M2 per PLAN §12.

**Next:** M2, Discover and compare (docs/CLAUDE_TASKS.md).

## 2026-11-21: Docs and config consistency pass (no milestone; M1 not started)
**Scope:** Fixed the mismatches between the docs and the repo, and moved the agent workflow from Codex to Claude Code (DECISIONS D-008, D-009). No application code changed.

**Changed:**
- `docs/CODEX_TASKS.md` → `docs/CLAUDE_TASKS.md`, with the instructions rewritten for Claude Code. The M1 prompt no longer mentions `packages/contracts`, which does not exist (D-002). It now names `openapi:export` → `contracts:generate`.
- New `CLAUDE.md` in both repos. Each imports `AGENTS.md`.
- New `docs/ARCHITECTURE.md`: runtime diagram, page map, API map and module map, each with a milestone status. It was missing from M0.
- Every `CODEX_TASKS` reference updated (PLAN, README, this file).
- `docker-compose.yml`: image `postgis/postgis:16-3.4` (amd64-only) → `imresamu/postgis:16-3.4` (arm64 + amd64), as D-003 already said.
- `.env.example`: `DATABASE_URL` pointed at a user and database (`wildatlas`) that compose never creates. It is now `wild:wild@localhost:5433/wild`.
- `test.env.example` → `.env.test.example`, matching the README and `test/setup-env.ts`.
- `test-db.cjs` → `scripts/check-db.cjs`. New npm scripts `db:check` and `db:setup:local`, documented in the README and AGENTS.md.
- `package.json` description said Prisma; it now says Drizzle ORM.

**Commands run, with results:**
| Command | Result |
|---|---|
| `docker manifest inspect postgis/postgis:16-3.4` / `imresamu/postgis:16-3.4` | amd64 only / amd64 + arm64 |
| `grep -rni codex` (both repos, excluding node_modules) | no remaining references outside the decision log |
| `node -e JSON.parse(package.json)` | valid |
| backend `npm run typecheck` | pass |
| backend `npm run lint` | pass |

**Switched local development to Docker** (owner's choice; Postgres.app runs PostgreSQL 18, but the plan pins 16). `.env` `DATABASE_URL` now points at Docker on port 5433; the old Postgres.app URL is kept there as a comment. Results on the owner's Mac (Apple Silicon):
| Command | Result |
|---|---|
| `npm run db:up` | container healthy; `PostgreSQL 16.4 … aarch64`, `PostGIS 3.4` (native arm64, so the image fix works). This closes the M0 "docker compose not verified" gap. |
| `npm run db:migrate` | migrations applied |
| `npm run db:seed:regions` | 177 countries, 29 marine areas |
| `npm run db:check` | connected to PostgreSQL 16.4 |
| `CREATE DATABASE wild_test` + `.env.test` from `.env.test.example` | done |
| `npm test` | **16/16 pass** (2 suites) |

**Known gaps:**
- `RedList-frontend` has an untracked `yarn.lock` next to `package-lock.json`, which conflicts with npm (D-002). Left in place for the owner to delete.
- The folder-name typo `RedList-backent` is unchanged (owner's call, D-002).

## 2026-11-21: M0 Foundation
**Scope:** both projects scaffolded, database schema and integrity rules, region data, health check, web shell, docs. No catalogue features yet.

**Backend (`RedList-backent`):**
- NestJS 11 app under the `/api/v1` prefix:
  - validated env config (zod)
  - one error shape for all errors
  - request IDs
  - helmet security headers
  - `ValidationPipe` with whitelisting
  - bigint values serialized as strings
- Drizzle schema for all R1 tables (PLAN §6) plus three migrations, including hand-written integrity rules (DECISIONS D-005).
- `GET /api/v1/health/live` and `GET /api/v1/health/ready` (checks PostGIS).
- Swagger UI at `/api/docs` (non-production only). `npm run openapi:export` writes `openapi.json`.
- `npm run db:seed:regions` loads 177 countries and 29 marine areas from Natural Earth (idempotent).
- `docker-compose.yml` with multi-arch PostGIS, bound to 127.0.0.1:5433.

**Frontend (`RedList-frontend`):**
- Next.js 16 App Router with Tailwind 4 design tokens and system fonts (no font downloads).
- Layout with skip link, header nav and footer disclaimer. Not-found and error pages.
- `StatusBadge`: all 9 IUCN categories with text labels and AA-contrast colours.
- Typed server API client (`src/lib/api.ts`) generated from the OpenAPI contract, with cache tags.
- `/api/v1/*` rewrite to the API.
- `POST /api/revalidate`: secret-checked in constant time, tag allow-list.
- Security headers. Standalone output.
- The home page is a *foundation* system-check page. M2 replaces it.

**Commands run, with results** (Linux, PostgreSQL 16.x + PostGIS 3.4, Node 22):
| Command | Result |
|---|---|
| backend `npm run typecheck` | pass |
| backend `npm run lint` | pass |
| backend `npm test` | **16/16 pass** (2 suites: database integrity, health/HTTP) |
| backend `npm run build` + `node dist/main.js` | `/api/v1/health/ready` → `{"status":"ok","postgis":"3.4 …"}` |
| backend `npm run db:seed:regions` ×2 | 177 + 29 regions, no duplicates on the second run |
| frontend `npm run typecheck` | pass |
| frontend `npm run lint` | pass |
| frontend `npm run build` | pass |
| `next start` → `GET /` | "API and database connected (PostGIS 3.4)" |
| `GET :3000/api/v1/health/ready` (through the rewrite) | ok |
| `POST /api/revalidate` | wrong secret → 401; invalid tag → 400; valid → 200 |
| Headless Chrome screenshots at 1280px and 360px | layout correct, no horizontal overflow |

**Not verified:** `docker compose up` itself, because the database ran as a native PostgreSQL install in the build environment. Run `npm run db:up` and then the gate commands on your Mac.

**Known gaps:**
- Nav links (Explore, Map, Compare, About) and footer links go to the 404 page until M2/M3.
- No staff authentication yet (M1).
- No content yet: the database has regions only.

**Next:** M1, the working species slice (see docs/CLAUDE_TASKS.md).
