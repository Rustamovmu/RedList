import { Injectable, Logger } from '@nestjs/common';
import { loadConfig } from '../config';

const TIMEOUT_MS = 3000;

/**
 * Waits before each background retry of a failed call (DECISIONS D-071). The web app may be restarting, or, in
 * development, still compiling the route. After the last one the web app's hourly cache backstop takes over.
 */
export const RETRY_DELAYS_MS: readonly number[] = [5_000, 30_000, 120_000];

/** 'ok'; 'retry' when a later call may pass (network error, timeout, 429, 5xx); 'fail' when retrying cannot help (e.g. a wrong secret). */
type Attempt = 'ok' | 'retry' | 'fail';

/**
 * Tells the web app to drop cached pages after a publication change (PLAN §3 "Caching").
 * A failure never undoes a publish: it is logged (without the secret). The publish waits for the first call only;
 * a call that may pass later is retried in the background (D-071).
 */
@Injectable()
export class RevalidationService {
  private readonly logger = new Logger('Revalidation');
  /** Delays before each retry. Tests shorten them. */
  retryDelays: readonly number[] = RETRY_DELAYS_MS;

  async revalidate(tags: string[]): Promise<boolean> {
    const { WEB_REVALIDATE_URL, REVALIDATE_SECRET } = loadConfig();
    if (!WEB_REVALIDATE_URL || !REVALIDATE_SECRET) {
      this.logger.warn('WEB_REVALIDATE_URL or REVALIDATE_SECRET not set; skipping revalidation');
      return false;
    }
    const result = await this.attempt(WEB_REVALIDATE_URL, REVALIDATE_SECRET, tags);
    if (result === 'retry') this.retryLater(WEB_REVALIDATE_URL, REVALIDATE_SECRET, tags, 0);
    return result === 'ok';
  }

  /** Schedules retry number `n` (0-based). The timer is unref'd, so it never keeps the process alive on shutdown. */
  private retryLater(url: string, secret: string, tags: string[], n: number) {
    const delay = this.retryDelays[n];
    if (delay === undefined) {
      this.logger.warn(`revalidation gave up after ${n} retries for ${tags.join(',')}; cached pages expire within an hour`);
      return;
    }
    setTimeout(() => {
      void this.attempt(url, secret, tags).then((result) => {
        if (result === 'ok') this.logger.log(`revalidation succeeded on retry ${n + 1} for ${tags.join(',')}`);
        else if (result === 'retry') this.retryLater(url, secret, tags, n + 1);
      });
    }, delay).unref();
  }

  private async attempt(url: string, secret: string, tags: string[]): Promise<Attempt> {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-revalidate-secret': secret },
        body: JSON.stringify({ tags }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (res.ok) return 'ok';
      this.logger.warn(`revalidation returned HTTP ${res.status} for ${tags.join(',')}`);
      return res.status === 429 || res.status >= 500 ? 'retry' : 'fail';
    } catch (e) {
      this.logger.warn(`revalidation failed for ${tags.join(',')}: ${e instanceof Error ? e.name : 'error'}`);
      return 'retry';
    }
  }
}
