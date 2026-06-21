import Redis from 'ioredis';

/** Shared Redis client (price/candle cache). Lazy so the app still boots if Redis is briefly down. */
export const redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6380', {
  lazyConnect: false,
  maxRetriesPerRequest: 2,
  retryStrategy: (times) => Math.min(times * 200, 2000),
});

redis.on('error', () => { /* swallow — the engine tolerates a missing cache */ });
