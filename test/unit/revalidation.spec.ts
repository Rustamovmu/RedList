/**
 * Revalidation retries (DECISIONS D-071): a failed call to the web app's /api/revalidate is retried in the background
 * when it may pass later (network error, timeout, 429, 5xx), never when retrying cannot help (for example a wrong secret).
 * A local HTTP server stands in for the web app; the retry delays are shortened for the test.
 */
import { Logger } from '@nestjs/common';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { RevalidationService } from '../../src/editorial/revalidation.service';

const SECRET = 'test-secret-that-is-long-enough';

/** Answers each request with the next status in `statuses` (the last one repeats) and records the tags. */
function fakeWebApp(statuses: number[]) {
  const received: string[][] = [];
  const server: Server = createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      received.push(JSON.parse(body).tags);
      const status = statuses[Math.min(received.length - 1, statuses.length - 1)];
      res.writeHead(status, { 'content-type': 'application/json' }).end('{}');
    });
  });
  return { server, received };
}

async function listen(server: Server): Promise<string> {
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/revalidate`;
}

const until = async (check: () => boolean, ms = 2000) => {
  const end = Date.now() + ms;
  while (!check() && Date.now() < end) await new Promise((r) => setTimeout(r, 10));
};
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe('RevalidationService retries', () => {
  let server: Server | undefined;
  let service: RevalidationService;

  beforeAll(() => Logger.overrideLogger(false));
  afterAll(() => Logger.overrideLogger(['log', 'error', 'warn']));
  beforeEach(() => {
    process.env.REVALIDATE_SECRET = SECRET;
    service = new RevalidationService();
    service.retryDelays = [20, 20, 20];
  });
  afterEach(async () => {
    delete process.env.WEB_REVALIDATE_URL;
    delete process.env.REVALIDATE_SECRET;
    if (server?.listening) await new Promise((r) => server!.close(r));
    server = undefined;
  });

  async function start(statuses: number[]) {
    const fake = fakeWebApp(statuses);
    server = fake.server;
    process.env.WEB_REVALIDATE_URL = await listen(fake.server);
    return fake.received;
  }

  it('makes one call when the first succeeds', async () => {
    const received = await start([200]);
    expect(await service.revalidate(['species:fictus-a', 'catalogue'])).toBe(true);
    await pause(100);
    expect(received).toEqual([['species:fictus-a', 'catalogue']]);
  });

  it('retries a 503 in the background until the web app answers', async () => {
    const received = await start([503, 503, 200]);
    // The publish only waits for the first call, which failed.
    expect(await service.revalidate(['catalogue'])).toBe(false);
    await until(() => received.length >= 3);
    await pause(100);
    expect(received).toEqual([['catalogue'], ['catalogue'], ['catalogue']]);
  });

  it('retries a 429', async () => {
    const received = await start([429, 200]);
    expect(await service.revalidate(['catalogue'])).toBe(false);
    await until(() => received.length >= 2);
    expect(received).toHaveLength(2);
  });

  it('gives up after the last retry delay', async () => {
    const received = await start([500]);
    await service.revalidate(['catalogue']);
    await until(() => received.length >= 4);
    await pause(150);
    expect(received).toHaveLength(1 + service.retryDelays.length);
  });

  it.each([400, 401, 404])('does not retry HTTP %s, because retrying cannot help', async (status) => {
    const received = await start([status, 200]);
    expect(await service.revalidate(['catalogue'])).toBe(false);
    await pause(150);
    expect(received).toHaveLength(1);
  });

  it('retries when the web app is not reachable yet', async () => {
    // Reserve a port, then close it, so the first call is refused; the web app comes up on that port before the retry.
    const probe = createServer();
    const url = await listen(probe);
    await new Promise((r) => probe.close(r));
    process.env.WEB_REVALIDATE_URL = url;
    service.retryDelays = [300];
    expect(await service.revalidate(['catalogue'])).toBe(false);
    const fake = fakeWebApp([200]);
    server = fake.server;
    const port = Number(new URL(url).port);
    await new Promise<void>((r) => fake.server.listen(port, '127.0.0.1', r));
    await until(() => fake.received.length >= 1);
    expect(fake.received).toEqual([['catalogue']]);
  });

  it('skips without settings and makes no call', async () => {
    delete process.env.REVALIDATE_SECRET;
    expect(await service.revalidate(['catalogue'])).toBe(false);
  });
});
