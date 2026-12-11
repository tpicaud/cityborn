import type { TestInfrastructure } from './infrastructure';
import { createTestInfrastructure } from './infrastructure';

export default async function globalTeardown() {
  const infrastructure: TestInfrastructure = createTestInfrastructure();

  try {
    await infrastructure.reset();
  } finally {
    await infrastructure.close();
  }
}
