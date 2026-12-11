import { type SpawnSyncReturns, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { extname } from 'node:path';

type Suppression = {
  location: string;
  comment: string;
};

const allowedSuppression: RegExp =
  /^biome-ignore lint\/plugin\/require-const-annotation:\s*\S/u;
const suppressionDirective: string = 'biome-ignore';
const lintedExtensions: string[] = [
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.json',
  '.jsonc',
  '.css',
];

const listRepositoryFiles = (): string[] => {
  const result: SpawnSyncReturns<string> = spawnSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { encoding: 'utf8' },
  );
  if (result.status !== 0) {
    throw new Error(`git ls-files a échoué : ${result.stderr}`);
  }
  return result.stdout
    .split('\0')
    .filter((file: string): boolean => file !== '');
};

const isLintedFile = (file: string): boolean =>
  lintedExtensions.includes(extname(file)) && existsSync(file);

const readSuppressions = (file: string): Suppression[] =>
  readFileSync(file, 'utf8')
    .split('\n')
    .flatMap((line: string, lineIndex: number): Suppression[] =>
      line
        .split(suppressionDirective)
        .slice(1)
        .map(
          (directiveRest: string): Suppression => ({
            location: `${file}:${lineIndex + 1}`,
            comment:
              `${suppressionDirective}${directiveRest.replace(/\*\/.*$/u, '')}`.trim(),
          }),
        ),
    );

export const isAllowedSuppression = (directive: string): boolean =>
  allowedSuppression.test(directive);

if (import.meta.main) {
  const rejectedSuppressions: Suppression[] = listRepositoryFiles()
    .filter(isLintedFile)
    .flatMap(readSuppressions)
    .filter(
      (suppression: Suppression): boolean =>
        !isAllowedSuppression(suppression.comment),
    );

  rejectedSuppressions.forEach((suppression: Suppression): void => {
    process.stderr.write(
      `ERREUR: ${suppression.location}: "${suppression.comment}" : seule l'exception "biome-ignore lint/plugin/require-const-annotation: <raison>" est admise, avec sa raison.\n`,
    );
  });

  if (rejectedSuppressions.length > 0) {
    process.exitCode = 1;
  }
}
