import { type SpawnSyncReturns, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { reportForbiddenComments } from './check-comments/check-comments.mts';

const listGitPaths = (args: string[]): string[] => {
  const result: SpawnSyncReturns<string> = spawnSync('git', args, {
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    throw new Error(`git ${args.join(' ')} a échoué : ${result.stderr}`);
  }
  return result.stdout.split('\0');
};

const changedFiles: string[] = [
  ...new Set([
    ...listGitPaths(['diff', '--name-only', '-z', 'HEAD']),
    ...listGitPaths(['ls-files', '-z', '--others', '--exclude-standard']),
  ]),
].filter(
  (filePath: string): boolean => filePath !== '' && existsSync(filePath),
);

if (changedFiles.length > 0) {
  const biome: SpawnSyncReturns<Buffer> = spawnSync(
    'node_modules/.bin/biome',
    [
      'lint',
      '--diagnostic-level=error',
      '--no-errors-on-unmatched',
      '--files-ignore-unknown=true',
      '--',
      ...changedFiles,
    ],
    { stdio: 'inherit' },
  );
  const commentsPassed: boolean = reportForbiddenComments({
    filePaths: changedFiles,
  });
  if (biome.status !== 0 || !commentsPassed) process.exit(1);
}
