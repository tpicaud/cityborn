import { Inject, Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';
import type { Lock } from 'redlock';
import Redlock from 'redlock';
import { WideEventService } from '../common/wide-event/wide-event.service';
import { REDIS_CLIENT } from '../redis/redis.module';

@Injectable()
export class LockService {
  private redlock: Redlock;

  constructor(
    @Inject(REDIS_CLIENT) private readonly redisClient: Redis,
    private readonly wideEventService: WideEventService,
  ) {
    this.redlock = new Redlock([this.redisClient], {
      retryCount: 3,
      retryDelay: 100,
    });

    this.redlock.on('clientError', (err) => {
      this.wideEventService.recordOperationError(err, {
        domain: 'infrastructure',
        operation: 'redlock.client',
      });
    });
  }

  private resourceKey(resource: string): string {
    return `lock:${resource}`;
  }

  async withLock<T>(
    resource: string,
    ttl: number,
    callback: () => Promise<T>,
  ): Promise<T> {
    const resourceKey: string = this.resourceKey(resource);
    const lock: Lock = await this.redlock.acquire([resourceKey], ttl);

    try {
      return await callback();
    } finally {
      await lock.release();
    }
  }
}
