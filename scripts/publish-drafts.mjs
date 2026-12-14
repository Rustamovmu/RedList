#!/usr/bin/env node
/**
 * Submits and publishes every species whose newest revision is an unpublished draft, through the normal
 * staff API (checklist, audit log and revalidation all run). Use it after an import.
 *
 *   ADMIN_PASSWORD='…' node scripts/publish-drafts.mjs            # do it
 *   ADMIN_PASSWORD='…' node scripts/publish-drafts.mjs --dry-run  # only list what would be published
 *   … --only=slug-a,slug-b                                         # limit to these species
 *   … --only-file=catalogue/batch-2.json                           # limit to the species in an import file
 *   node scripts/publish-drafts.mjs …                               # without ADMIN_PASSWORD: asks for it (hidden)
 *   … --skip=slug-a,slug-b                                         # never publish these species
 *   … --approve-media                                              # also approve the draft's pending images first
 *
 * --approve-media is an admin review decision: use it only after the images' licences and creators were checked
 * (for an import, in the import file and its report). It approves only images attached to the drafts it publishes.
 * Reads ADMIN_EMAIL, WEB_ORIGIN and PORT from .env when that file exists; the environment wins. API_URL defaults to
 * http://localhost:4000/api/v1. On a production host (no .env) set API_URL, WEB_ORIGIN and ADMIN_EMAIL, for example
 * API_URL=http://127.0.0.1:8080/api/v1 WEB_ORIGIN=https://your.site (docs/DEPLOYMENT.md "Content").
 * The password is only read from the environment or the terminal and never written anywhere.
 */
import { existsSync, readFileSync } from 'node:fs';

const envFile = new URL('../.env', import.meta.url);
const env = existsSync(envFile)
  ? Object.fromEntries(
      readFileSync(envFile, 'utf8')
        .split('\n')
        .filter((l) => /^[A-Z_]+=/.test(l))
        .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).replace(/^["']|["']$/g, '')]),
    )
  : {};
const API = process.env.API_URL ?? `http://localhost:${env.PORT ?? 4000}/api/v1`;
const ORIGIN = process.env.WEB_ORIGIN ?? env.WEB_ORIGIN;
const EMAIL = process.env.ADMIN_EMAIL ?? env.ADMIN_EMAIL;
const DRY = process.argv.includes('--dry-run');
const fromFile = process.argv.find((a) => a.startsWith('--only-file='))?.slice(12);
const ONLY = fromFile
  ? JSON.parse(readFileSync(fromFile, 'utf8')).species.map((s) => s.slug)
  : process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const SKIP = process.argv.find((a) => a.startsWith('--skip='))?.slice(7).split(',') ?? [];
const APPROVE = process.argv.includes('--approve-media');
if (!ORIGIN || !EMAIL) {
  console.error('Set WEB_ORIGIN (the site origin) and ADMIN_EMAIL, in .env or in the environment.');
  process.exit(1);
}

/** Reads the password from the terminal without echoing it. */
function askHidden(prompt) {
  return new Promise((resolve, reject) => {
    const { stdin, stdout } = process;
    if (!stdin.isTTY) return reject(new Error('no terminal to ask for the password'));
    stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let value = '';
    const onData = (ch) => {
      if (ch === '\r' || ch === '\n' || ch === '\u0004') {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.off('data', onData);
        stdout.write('\n');
        resolve(value);
      } else if (ch === '\u0003') {
        stdin.setRawMode(false);
        process.exit(130);
      } else if (ch === '\u007f') value = value.slice(0, -1);
      else value += ch;
    };
    stdin.on('data', onData);
  });
}

let PASSWORD = process.env.ADMIN_PASSWORD;
if (!PASSWORD) {
  try {
    PASSWORD = await askHidden(`Admin password for ${EMAIL}: `);
  } catch {
    console.error('Set ADMIN_PASSWORD in the environment, or run this in a terminal to be asked for it (it is not stored anywhere).');
    process.exit(1);
  }
}

let cookie = '';
let csrf = '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function call(method, path, body) {
  let res;
  // Through Nginx the API allows 30 requests a second with a burst of 120 (D-030). This script sends about five
  // per species, so a whole catalogue goes over it: on 429, wait and send the same request again (D-091). Never for
  // the sign-in itself, whose 429 is the sign-in limit and should not spend more of it.
  const retries = path === '/staff/auth/login' ? 0 : 8;
  for (let attempt = 0; ; attempt++) {
    res = await fetch(API + path, {
      method,
      headers: { 'content-type': 'application/json', origin: ORIGIN, cookie, ...(csrf ? { 'x-csrf-token': csrf } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status !== 429 || attempt >= retries) break;
    await res.arrayBuffer();
    await sleep(Math.max(Number(res.headers.get('retry-after')) * 1000 || 0, 500 * 2 ** Math.min(attempt, 4)));
  }
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${text.slice(0, 300)}`);
  return { res, json: text ? JSON.parse(text) : null };
}

const login = await call('POST', '/staff/auth/login', { email: EMAIL, password: PASSWORD });
cookie = login.res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
csrf = login.json.csrfToken;

const species = (await call('GET', '/staff/species')).json;
let published = 0;
let approved = 0;
const failed = [];
for (const s of species) {
  const newest = [...s.revisions].sort((a, b) => b.version - a.version)[0];
  if ((ONLY && !ONLY.includes(s.slug)) || SKIP.includes(s.slug)) continue;
  if (!newest || newest.isPublished || !['draft', 'submitted'].includes(newest.state)) continue;
  console.log(`${DRY ? 'would publish' : 'publishing'} ${s.slug} v${newest.version}`);
  if (DRY) continue;
  try {
    if (APPROVE) {
      const rev = (await call('GET', `/staff/revisions/${newest.id}`)).json;
      for (const m of rev.content.media) {
        const asset = (await call('GET', `/staff/media/${m.mediaId}`)).json;
        if (asset.reviewState !== 'pending') continue;
        await call('POST', `/staff/media/${m.mediaId}/approve`);
        approved++;
      }
    }
    if (newest.state === 'draft') await call('POST', `/staff/revisions/${newest.id}/submit`);
    await call('POST', `/staff/revisions/${newest.id}/publish`);
    published++;
  } catch (e) {
    failed.push(`${s.slug}: ${e.message}`);
  }
}
await call('POST', '/staff/auth/logout').catch(() => {});
console.log(DRY ? 'dry run: nothing changed' : `published ${published}; images approved ${approved}; failed ${failed.length}`);
for (const f of failed) console.log('  ' + f);
if (failed.length) process.exitCode = 1;
