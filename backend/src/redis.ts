import Redis from 'ioredis';

/**
 * Optional Redis client (price/candle cache). Only created when REDIS_URL is set —
 * the market engine tolerates its absence, so prod can run without Redis.
 */
export const redis: Redis | null = process.env.REDIS_URL
  ? new Redis(process.env.REDIS_URL, {
      lazyConnect: false,
      maxRetriesPerRequest: 2,
      retryStrategy: (times) => Math.min(times * 200, 2000),
    })
  : null;

redis?.on('error', () => { /* swallow — the engine tolerates a missing cache */ });
