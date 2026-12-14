# Deploying to your VPS, step by step (port 4555, no domain)

**For:** the owner, typing into an SSH session on their own server.

**Result:** the site at `http://<server IP>:4555` with the full catalogue (181 published species), plus daily log cleanup and backups.

**Checked:** every command below ran on a throwaway local stack on port 4555 on 2026-12-14 (D-093), and each "You should see" comes from that run. The real server is not deployed yet.

The settings follow DEPLOYMENT "Without a domain" (D-092). The general reference is `docs/DEPLOYMENT.md`; this page is the same procedure written out for this one server.

**How to follow it:**
- Paste one block at a time and wait for the prompt to come back. If nothing happens after a paste, press Enter.
- `203.0.113.10` and `you@example.com` are placeholders: use your server's address and your email.
- If the connection drops, reconnect and run `cd ~/wildward/RedList-backent` before going on. Steps 9 and 11 say which variables to set again.
- If a command prints an error, stop there and keep its output.

## 1. Look at the server (this changes nothing)
```bash
whoami; uname -m; grep PRETTY_NAME /etc/os-release
free -h; df -h ~
docker --version; docker compose version; git --version
```
```bash
sudo ss -ltnp | grep ':4555 ' || echo "port 4555 is free"
```
**What you want to see:**
- **`uname -m`:** `x86_64` or `aarch64`. Both work.
- **System:** Ubuntu or Debian. These commands are written for them. On another system, stop and ask first.
- **`free -h`:** if the `Mem` total is under 2 GB and `Swap` is 0, add swap in step 2.
- **`df -h ~`:** at least 8 GB under `Avail`. The images take about 2.2 GB and the build cache about 2 GB. Fourteen backups take about 1.2 GB.
- **`command not found`** for docker, compose or git: step 2 installs it.
- **`port 4555 is free`:** good. If a line with `:4555` appears instead, another program already uses that port.

## 2. Install what is missing
Skip anything step 1 showed is already there. If you are `root` and a command says `sudo: command not found`, run it without `sudo`.

**Tools.** Packages that are already installed are left alone. `cron` runs the daily jobs, and `perl` provides `shasum`, which the backup uses.
```bash
sudo apt-get update && sudo apt-get install -y git curl openssl cron perl
```

**Docker Engine with the Compose plugin,** from Docker's official install script:
```bash
curl -fsSL https://get.docker.com | sudo sh
```

**Docker without `sudo`.** Skip this if `whoami` printed `root`. Otherwise allow your user to run Docker, then log out:
```bash
sudo usermod -aG docker $USER
exit
```
SSH in again so the change applies. Then `docker compose version` should print a version, and `docker ps` an empty table, not "permission denied".

**Swap, only if the server has under 2 GB of memory and no swap.** Building the website needs more memory than that. With swap, the build uses the disk as slow extra memory instead of being killed.
```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile && echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
free -h
```
You should see `Swap:` with about `2.0Gi`.

## 3. Download the code
```bash
mkdir -p ~/wildward && cd ~/wildward
git clone --branch main https://github.com/Rustamovmu/RedList.git RedList-backent
git clone --branch main https://github.com/Rustamovmu/RedList-frontend.git RedList-frontend
git -C RedList-backent log --oneline -1; git -C RedList-frontend log --oneline -1
```
**You should see** `62066e8 chore(deploy): owner's launch decisions, …` and `e7e719a feat: GitHub as operator, …`. Newer commits are fine if you pushed more since.
- **`--branch main`:** on GitHub, the default branch of both repos is `develop`, which is behind `main`. A plain `git clone` would deploy older code.
- **Folder names:** the two folders must sit side by side with exactly these names. The build looks for `../RedList-frontend` next to the backend.

## 4. Optional: copy the detailed map (from your Mac)
The detailed basemap (56 MB) is not in git, and it is built into the web image. So copy it now, before step 7. Without it, the map draws plain land outlines.

Open a **second terminal window on your Mac**, not on the server:
```bash
scp -r ~/Developer/RedList-frontend/public/basemap USER@203.0.113.10:wildward/RedList-frontend/public/
```
Use the same user, address and options as in your `ssh` command:
- a key file `-i key.pem` stays `-i key.pem`;
- a port `-p 2222` becomes `-P 2222`.

Then check on the server:
```bash
ls ~/wildward/RedList-frontend/public/basemap
```
You should see `NOTICE.txt  fonts  sprites  world.pmtiles`.

## 5. Write the settings file
Type your server's public IP address, the one you use with `ssh`:
```bash
cd ~/wildward/RedList-backent
SERVER_IP=203.0.113.10
```
Then paste this block as it is:
```bash
cat > deploy/.env.prod <<EOF
COMPOSE_PROJECT_NAME=wildward
SITE_URL=http://$SERVER_IP:4555
CONTACT_URL=https://github.com/Rustamovmu
POSTGRES_USER=wildward
POSTGRES_PASSWORD=$(openssl rand -hex 24)
POSTGRES_DB=wildward
REVALIDATE_SECRET=$(openssl rand -hex 32)
COOKIE_SECURE=false
HTTP_BIND=0.0.0.0
HTTP_PORT=4555
NGINX_SITE_CONF=./nginx/http.conf
BACKUP_DIR=$HOME/wildward/backups
BACKUP_KEEP=14
EOF
chmod 600 deploy/.env.prod
grep -v -E 'PASSWORD|SECRET' deploy/.env.prod
```
The last command prints the file without its two secrets. Check that it says `SITE_URL=http://<your IP>:4555`. If it says `http://:4555`, `SERVER_IP` was empty: set it and paste the block again.

**What the settings mean:**
- **`SITE_URL`:** the exact address visitors type. It is built into the pages (links, sitemap), and the API accepts staff actions only from this address.
- **`COOKIE_SECURE=false`:** needed without HTTPS. With `true`, browsers drop the sign-in cookies on `http://` pages, and nobody can sign in.
- **`HTTP_BIND=0.0.0.0` and `HTTP_PORT=4555`:** Nginx listens on port 4555 on all of the server's addresses. The default, `127.0.0.1`, would answer only the server itself.
- **The database password and the revalidation secret:** random, and made on the server. You never need to type them.
- **`BACKUP_DIR`:** backups go to `~/wildward/backups`, outside the code folders.

**After step 7, never paste this block again.** It would make a new database password that no longer matches the database.

## 6. Open port 4555
- **Your provider's web panel:** if it has a firewall (it may be called "Firewall", "Security group" or "Network rules"), add an inbound rule that allows TCP port 4555 from anywhere.
- **On the server:**
  ```bash
  sudo ufw status
  ```
  - `Status: active`: run `sudo ufw allow 4555/tcp`.
  - `inactive`, or `command not found`: leave it alone. Turning ufw on now, without allowing SSH, could lock you out.

## 7. Build and start
```bash
./deploy/compose.sh up -d --build --wait
```
This command:
- downloads the base images;
- builds the API and the website;
- creates the database;
- starts the containers.

The first time, that can take 5 to 20 minutes on a small server. It is done when the last line says `Container wildward-nginx-1  Healthy`. If the connection drops during the build, reconnect, `cd ~/wildward/RedList-backent`, and run the same command again. It goes on from what is already built.

Then check:
```bash
./deploy/compose.sh ps -a
curl -fsS http://127.0.0.1:4555/api/v1/health/ready; echo
```
**You should see:**
- `db`, `api`, `web` and `nginx` as `Up … (healthy)`;
- `migrate` as `Exited (0)` (it created the tables and stopped, as intended);
- `{"status":"ok","postgis":"3.4 …"}`.

**What runs:**
- `db`: PostgreSQL with PostGIS, reachable only from inside the stack;
- `api`: the backend;
- `web`: the Next.js site;
- `nginx`: the only part reachable from outside, on port 4555.

## 8. Load the reference data
The countries and oceans for the map, and the habitat and threat lists that the catalogue uses:
```bash
for s in seed-regions seed-vocab; do ./deploy/compose.sh exec -T api node dist/cli/$s.js; done
```
You should see `regions: 177 countries, 29 marine areas` and `vocab: 21 habitats, 18 threats`.

## 9. Create your admin account
Type your sign-in email and your name. Nothing is sent to the email, and the name shows only in the staff area:
```bash
ADMIN_EMAIL=you@example.com
ADMIN_NAME="Your name"
```
Then choose the password. Paste this line **on its own**: it asks twice, and nothing appears while you type.
```bash
read -rsp 'Admin password: ' ADMIN_PASSWORD; echo; read -rsp 'Same again: ' P2; echo; [ "$ADMIN_PASSWORD" = "$P2" ] && echo "OK, they match" || echo "Not the same: run this line again"; unset P2; export ADMIN_PASSWORD
```
**Password rules:**
- at least 12 characters;
- not starting with `password`, `admin`, `changeme`, `qwerty` or `1234567890`;
- not one character repeated.

Use a password you use nowhere else. Without HTTPS, it crosses the network unencrypted each time you sign in.
```bash
./deploy/compose.sh exec -T -e ADMIN_EMAIL="$ADMIN_EMAIL" -e ADMIN_NAME="$ADMIN_NAME" -e ADMIN_PASSWORD api node dist/cli/admin-create.js
```
You should see `admin created: <id>`. Ignore its second line, about `.env`. Your password is in no file: it lives only in this terminal session until step 12 clears it.

## 10. Import the catalogue as drafts
**A dry run first,** which only checks and reports:
```bash
for f in pilot batch-1 batch-2 batch-3; do ./deploy/compose.sh exec -T api node dist/cli/import.js catalogue/$f.json --dry-run | tail -1; done
```
You should see four lines that start with `dry-run:` and end in `3 species`, `40 species`, `40 species` and `100 species`.

**Then for real,** which takes about a minute:
```bash
for f in pilot batch-1 batch-2 batch-3; do ./deploy/compose.sh exec -T api node dist/cli/import.js catalogue/$f.json --apply | tail -1; done
```
You should see the same four lines, starting with `apply:`. The 183 species and their photos are now in the database as drafts. Nothing is public yet.

## 11. Approve the photos and publish
**Read the site address back from the settings file, and copy the publishing script into the API container:**
```bash
SITE_URL=$(grep '^SITE_URL=' deploy/.env.prod | cut -d= -f2-); echo "$SITE_URL"
./deploy/compose.sh cp scripts/publish-drafts.mjs api:/tmp/publish-drafts.mjs
```
You should see your address, then `Copied scripts/publish-drafts.mjs …`.

**What the script does.** It signs in as you, then:
- approves each imported photo (their licences and creators were checked when the catalogue was made);
- submits and publishes each draft through the normal staff workflow, so the publication checklist and the audit log apply.

It runs inside the API container, so the server needs no Node. It leaves out the two species that have no photo; they stay drafts.

If you reconnected since step 9, set `ADMIN_EMAIL` and the password again (step 9's first two blocks), and the `SITE_URL` line above.

**A dry run first:**
```bash
./deploy/compose.sh exec -T -e API_URL=http://127.0.0.1:4000/api/v1 -e WEB_ORIGIN="$SITE_URL" -e ADMIN_EMAIL="$ADMIN_EMAIL" -e ADMIN_PASSWORD api node /tmp/publish-drafts.mjs --dry-run --skip=acropora-palmata,dryococelus-australis | grep -c 'would publish'
```
You should see `181`.

**Then publish,** which takes a few seconds:
```bash
./deploy/compose.sh exec -T -e API_URL=http://127.0.0.1:4000/api/v1 -e WEB_ORIGIN="$SITE_URL" -e ADMIN_EMAIL="$ADMIN_EMAIL" -e ADMIN_PASSWORD api node /tmp/publish-drafts.mjs --approve-media --skip=acropora-palmata,dryococelus-australis | grep -v '^publishing '
```
You should see `published 181; images approved 181; failed 0`.

## 12. Check the catalogue
```bash
unset ADMIN_PASSWORD
./deploy/compose.sh exec -T api node dist/cli/validate-catalogue.js | head -12
```
The first line should say `# Catalogue validation: PASS`. The table below it should show:
- 181 species;
- 303 cited numbers;
- 181 licensed, approved images;
- `pass` on every line.

## 13. Open the site
On your Mac, go to `http://203.0.113.10:4555`, with your server's address.
- The browser shows "Not secure" next to the address. That is expected without HTTPS.
- `/species` lists 181 species, and `/map` draws the map.
- Sign in at `/sign-in` with your admin email and password. You land on `/admin`, which lists 183 species: 181 published and 2 drafts without a photo.

If the page does not open from your Mac, but step 7's `curl` worked on the server, a firewall is blocking port 4555 (step 6).

## 14. Daily log cleanup and backups
**Run both once by hand:**
```bash
scripts/rotate-logs.sh && scripts/backup.sh
```
**You should see:**
- `rotated at …; kept: … files`;
- `[backup] done: …/wildward/backups/wildward-…`, followed by row counts that include `species_published=181`.

**Then schedule them.** Paste this block **once**: pasting it again adds the lines twice.
```bash
( crontab -l 2>/dev/null
  echo "0 0 * * * cd $HOME/wildward/RedList-backent && scripts/rotate-logs.sh >> $HOME/wildward/rotate.log 2>&1"
  echo "15 3 * * * cd $HOME/wildward/RedList-backent && scripts/backup.sh >> $HOME/wildward/backup.log 2>&1"
) | crontab -
crontab -l
```
`crontab -l` should list both lines. What they do, in the server's time zone:
- **At midnight:** the request logs, which hold visitors' IP addresses, start new files, and files older than 14 days are deleted. That is the 14 days your privacy page promises.
- **At 03:15:** a backup of the database and the photos, about 82 MB each. The newest 14 are kept.

A backup on the server does not survive losing the server. Copy the backups to your Mac now and then, from a Mac terminal:
```bash
scp -r USER@203.0.113.10:wildward/backups ~/wildward-backups
```

## Later
**Update to new commits** after you push to `main`. This stops at the first step that fails:
```bash
cd ~/wildward/RedList-backent &&
  git -C ../RedList-frontend pull && git pull &&
  scripts/backup.sh &&
  ./deploy/compose.sh up -d --build --wait &&
  ./deploy/compose.sh exec -T api node dist/cli/validate-catalogue.js | head -1
```

**Everyday commands,** run in `~/wildward/RedList-backent`:
- **Status:** `./deploy/compose.sh ps`
- **Live logs:** `./deploy/compose.sh logs -f api web`. Ctrl+C stops watching; the site keeps running.
- **Stop the site, keeping the data:** `./deploy/compose.sh down`. Start it again with `./deploy/compose.sh up -d --wait`.
- **Never add `-v` to `down`:** it deletes the database and the photos.
- **Forgot the admin password:** `./deploy/compose.sh exec api node dist/cli/staff-link.js you@example.com` prints a one-time link to set a new one. Anyone who has the link can use it, so do not share it.
- **Disk filling up after many updates:** `docker builder prune -f` deletes Docker's build cache; the next build only takes longer. Run it only if nothing else on the server uses Docker.

**If something goes wrong:**
- **`Killed` or `exit code: 137` during the build:** the server ran out of memory. Add swap (step 2) and run the same command again.
- **`permission denied` with `docker.sock`:** log out and back in after step 2.
- **`port is already allocated`:** another program uses port 4555.
- **Sign-in fails with "Request origin is not allowed":** the API accepts sign-ins only from the exact `SITE_URL` address. Open the site at that address: the same IP, with `:4555`.
- **Anything else:** keep the command and its whole output.
