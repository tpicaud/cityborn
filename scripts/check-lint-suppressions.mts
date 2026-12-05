import { type SpawnSyncReturns, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { extname } from 'node:path';

type Suppression = {
  location: string;
  comment: string;
};

const allowedSuppression: RegExp =
  /^biome-ignore lint\/plugin\/require-const-annotation:\s*\S/u;
const sourceComment: RegExp = /\/\*[\s\S]*?\*\/|\/\/[^\n]*/gu;
const suppressionDirective: RegExp = /biome-ignore[^\n]*/gu;
const lintedExtensions: string[] = [
  '.ts',
  '.tsx',
  '.mts',
  '.cts',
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

const readSuppressions = (file: string): Suppression[] => {
  const source: string = readFileSync(file, 'utf8');
  return Array.from(source.matchAll(sourceComment)).flatMap(
    (comment: RegExpExecArray): Suppression[] =>
      Array.from(comment[0].matchAll(suppressionDirective)).map(
        (directive: RegExpExecArray): Suppression => ({
          location: `${file}:${source.slice(0, comment.index + directive.index).split('\n').length}`,
          comment: directive[0].replace(/\*\/.*$/u, '').trim(),
        }),
      ),
  );
};

const isAllowed = (suppression: Suppression): boolean =>
  allowedSuppression.test(suppression.comment);

const rejectedSuppressions: Suppression[] = listRepositoryFiles()
  .filter(isLintedFile)
  .flatMap(readSuppressions)
  .filter((suppression: Suppression): boolean => !isAllowed(suppression));

rejectedSuppressions.forEach((suppression: Suppression): void => {
  process.stderr.write(
    `ERREUR: ${suppression.location}: "${suppression.comment}" : seule l'exception "biome-ignore lint/plugin/require-const-annotation: <raison>" est admise, avec sa raison.\n`,
  );
});

if (rejectedSuppressions.length > 0) {
  process.exitCode = 1;
}
