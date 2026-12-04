import { Module } from '@nestjs/common';
import { Bucket } from '@upstash/blob';
import { BLOB_CONFIG, type BlobConfig } from '../config/config.module';

@Module({
  providers: [
    {
      provide: Bucket,
      inject: [BLOB_CONFIG],
      useFactory: (blobConfig: BlobConfig): Bucket =>
        new Bucket({ token: blobConfig.token }),
    },
  ],
  exports: [Bucket],
})
export class BlobModule {}
