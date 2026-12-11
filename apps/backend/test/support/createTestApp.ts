import type { NestExpressApplication } from '@nestjs/platform-express';
import {
  Test,
  TestingModule,
  type TestingModuleBuilder,
} from '@nestjs/testing';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/configure-app';

export async function createTestApp(
  customize?: (builder: TestingModuleBuilder) => void,
): Promise<NestExpressApplication> {
  const builder: TestingModuleBuilder = Test.createTestingModule({
    imports: [AppModule],
  });
  customize?.(builder);
  const module: TestingModule = await builder.compile();
  const app: NestExpressApplication =
    module.createNestApplication<NestExpressApplication>({
      bufferLogs: true,
    });

  let initialized: boolean = false;
  try {
    await configureApp(app);
    await app.init();
    initialized = true;
    return app;
  } finally {
    if (!initialized) await app.close();
  }
}
