import type { Config } from 'jest';

const esmOnlyDependencies: string[] = [
  'cookie',
  'jose',
  'nanoid',
  'p-limit',
  'uuid',
  'yocto-queue',
];

const swcOptions = {
  module: { type: 'commonjs' },
  jsc: {
    target: 'es2023',
    transform: { legacyDecorator: true, decoratorMetadata: true },
  },
};

const baseProject = {
  rootDir: '.',
  setupFiles: ['<rootDir>/test/support/setupEnvironment.ts'],
  transform: {
    '^.+\\.ts$': [
      '@swc/jest',
      {
        ...swcOptions,
        jsc: {
          ...swcOptions.jsc,
          parser: { syntax: 'typescript', decorators: true },
        },
      },
    ],
    '^.+\\.m?js$': [
      '@swc/jest',
      {
        ...swcOptions,
        jsc: { ...swcOptions.jsc, parser: { syntax: 'ecmascript' } },
      },
    ],
  },
  transformIgnorePatterns: [
    `/node_modules/(?!(${esmOnlyDependencies.join('|')})/)`,
  ],
} satisfies Config;

const infrastructureProject = {
  ...baseProject,
  globalSetup: '<rootDir>/test/support/globalSetup.ts',
  globalTeardown: '<rootDir>/test/support/globalTeardown.ts',
  setupFilesAfterEnv: ['<rootDir>/test/support/setupAfterEnv.ts'],
} satisfies Config;

const databaseRestoreSpec: string =
  '<rootDir>/test/integration/database-restore.integration.spec.ts';

const config: Config = {
  passWithNoTests: true,
  maxWorkers: 1,
  clearMocks: true,
  restoreMocks: true,
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.module.ts',
    '!src/main.ts',
    '!src/**/*.d.ts',
    '!src/**/*.spec.ts',
    '!src/**/dto/**',
    '!src/**/*.dto.ts',
    '!src/**/index.ts',
  ],
  coverageProvider: 'v8',
  coverageDirectory: 'coverage',
  projects: [
    {
      ...baseProject,
      displayName: 'unit',
      testMatch: ['<rootDir>/**/*.unit.spec.ts'],
    },
    {
      ...infrastructureProject,
      displayName: 'integration',
      testMatch: ['<rootDir>/**/*.integration.spec.ts'],
      testPathIgnorePatterns: ['/node_modules/', databaseRestoreSpec],
    },
    {
      ...infrastructureProject,
      displayName: 'database-restore',
      testMatch: [databaseRestoreSpec],
    },
    {
      ...infrastructureProject,
      displayName: 'e2e',
      testMatch: ['<rootDir>/**/*.e2e.spec.ts'],
    },
  ],
};

export default config;
