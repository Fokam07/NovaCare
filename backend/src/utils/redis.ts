import Redis from 'ioredis';
import { config } from '../configs';
import logger from './logger';

const redis = new Redis(config.redis.url, {
  maxRetriesPerRequest: 3,
  lazyConnect: true,
});

redis.on('connect', () => logger.info('Redis connected'));
redis.on('error', (err) => logger.error('Redis error', { error: err }));

export default redis;
