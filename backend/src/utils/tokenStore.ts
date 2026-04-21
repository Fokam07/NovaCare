import { createHash } from 'crypto';
import redis from './redis';

const key = (userId: string, hash: string) => `refresh:${userId}:${hash}`;

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function saveRefreshToken(
  userId: string,
  token: string,
  ttlSeconds: number,
): Promise<void> {
  await redis.set(key(userId, hashToken(token)), '1', 'EX', ttlSeconds);
}

export async function hasRefreshToken(
  userId: string,
  token: string,
): Promise<boolean> {
  const result = await redis.exists(key(userId, hashToken(token)));
  return result === 1;
}

export async function revokeRefreshToken(
  userId: string,
  token: string,
): Promise<void> {
  await redis.del(key(userId, hashToken(token)));
}

export async function revokeAllUserTokens(userId: string): Promise<void> {
  const pattern = `refresh:${userId}:*`;
  let cursor = '0';

  do {
    const [next, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
    cursor = next;
    if (keys.length > 0) await redis.del(...keys);
  } while (cursor !== '0');
}
