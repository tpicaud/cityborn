import type { TestInfrastructure } from './infrastructure';
import { createTestInfrastructure } from './infrastructure';

const infrastructure: TestInfrastructure = createTestInfrastructure();

beforeEach(async () => {
  await infrastructure.reset();
});

afterAll(async () => {
  await infrastructure.close();
});
