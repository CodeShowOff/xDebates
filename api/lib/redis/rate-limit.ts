import IORedis from "ioredis";

let redis: IORedis | undefined;

function getRedisClient(): IORedis | null {
  const redisUrl = process.env.REDIS_URL?.trim();
  if (!redisUrl || process.env.NODE_ENV === "test") {
    return null;
  }
  if (!redis) {
    redis = new IORedis(redisUrl, {
      maxRetriesPerRequest: 1,
      lazyConnect: true,
    });
  }
  return redis;
}

const RATE_LIMIT_SCRIPT = `
  local key = KEYS[1]
  local limit = tonumber(ARGV[1])
  local windowSeconds = tonumber(ARGV[2])

  local current = redis.call("INCR", key)
  if current == 1 then
    redis.call("EXPIRE", key, windowSeconds)
  end

  if current > limit then
    return 0
  else
    return 1
  end
`;

export async function checkRateLimit(
  identifier: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean }> {
  const client = getRedisClient();
  if (!client) {
    return { allowed: true };
  }

  const bucket = Math.floor(Date.now() / 1000 / windowSeconds);
  const key = `ratelimit:${identifier}:${bucket}`;

  try {
    const result = await client.eval(
      RATE_LIMIT_SCRIPT,
      1,
      key,
      limit.toString(),
      windowSeconds.toString()
    );
    return { allowed: result === 1 };
  } catch (error) {
    console.error("Rate limit check failed:", error);
    return { allowed: true };
  }
}
