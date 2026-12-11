import { type SpawnSyncReturns, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import ts from 'typescript';

export type ForbiddenComment = {
  line: number;
  text: string;
};

const deprecationBlockPattern: RegExp =
  /^@deprecated [^@\n][^\n]*(?:\n[^@\n][^\n]*)*\n@deprecatedSince \d{4}-\d{2}-\d{2}$/u;

const typeScriptFilePattern: RegExp = /\.[cm]?tsx?$/u;

const listRepositoryFiles = (): string[] => {
  const result: SpawnSyncReturns<string> = spawnSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { encoding: 'utf8' },
  );
  if (result.status !== 0) {
    throw new Error(`git ls-files a échoué : ${result.stderr}`);
  }
  return result.stdout.split('\0');
};

const isDeprecationBlock = (comment: string): boolean => {
  if (!comment.startsWith('/**')) return false;
  const content: string = comment
    .slice('/**'.length, -'*/'.length)
    .split('\n')
    .map((line: string): string => line.replace(/^\s*\*?/u, '').trim())
    .filter((line: string): boolean => line !== '')
    .join('\n');
  return deprecationBlockPattern.test(content);
};

const collectComments = ({
  sourceFile,
  node,
}: {
  sourceFile: ts.SourceFile;
  node: ts.Node;
}): ts.CommentRange[] => {
  const text: string = sourceFile.text;
  const ownComments: ts.CommentRange[] = ts.isJsxText(node)
    ? []
    : [
        ...(ts.getLeadingCommentRanges(text, node.pos) ?? []),
        ...(ts.getTrailingCommentRanges(text, node.end) ?? []),
      ];
  return [
    ...ownComments,
    ...node
      .getChildren(sourceFile)
      .flatMap((child: ts.Node): ts.CommentRange[] =>
        collectComments({ sourceFile, node: child }),
      ),
  ];
};

const listJsxTextRanges = ({
  sourceFile,
  node,
}: {
  sourceFile: ts.SourceFile;
  node: ts.Node;
}): ts.TextRange[] => {
  if (ts.isJsxText(node)) return [node];
  return node
    .getChildren(sourceFile)
    .flatMap((child: ts.Node): ts.TextRange[] =>
      listJsxTextRanges({ sourceFile, node: child }),
    );
};

export const findForbiddenComments = ({
  filePath,
  text,
}: {
  filePath: string;
  text: string;
}): ForbiddenComment[] => {
  if (!text.includes('//') && !text.includes('/*')) return [];
  const sourceFile: ts.SourceFile = ts.createSourceFile(
    filePath,
    text,
    ts.ScriptTarget.Latest,
    true,
    filePath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const jsxTextRanges: ts.TextRange[] = listJsxTextRanges({
    sourceFile,
    node: sourceFile,
  });
  const commentsByPosition: Map<number, ts.CommentRange> = new Map(
    collectComments({ sourceFile, node: sourceFile }).map(
      (range: ts.CommentRange): [number, ts.CommentRange] => [range.pos, range],
    ),
  );
  return [...commentsByPosition.values()]
    .filter(
      (range: ts.CommentRange): boolean =>
        !jsxTextRanges.some(
          (jsxText: ts.TextRange): boolean =>
            range.pos >= jsxText.pos && range.pos < jsxText.end,
        ),
    )
    .sort(
      (left: ts.CommentRange, right: ts.CommentRange): number =>
        left.pos - right.pos,
    )
    .map(
      (range: ts.CommentRange): ForbiddenComment => ({
        line: sourceFile.getLineAndCharacterOfPosition(range.pos).line + 1,
        text: sourceFile.text.slice(range.pos, range.end),
      }),
    )
    .filter(
      (comment: ForbiddenComment): boolean => !isDeprecationBlock(comment.text),
    );
};

export const reportForbiddenComments = ({
  filePaths,
}: {
  filePaths: string[];
}): boolean => {
  const errors: string[] = [...new Set(filePaths)]
    .filter(
      (filePath: string): boolean =>
        typeScriptFilePattern.test(filePath) && existsSync(filePath),
    )
    .flatMap((filePath: string): string[] =>
      findForbiddenComments({
        filePath,
        text: readFileSync(filePath, 'utf8'),
      }).map(
        (comment: ForbiddenComment): string =>
          `${filePath}:${comment.line}: commentaire interdit : ${comment.text.split('\n')[0]}`,
      ),
    );
  if (errors.length === 0) return true;
  console.error(errors.join('\n'));
  console.error(
    `\n${errors.length} commentaire(s) interdit(s) : seul un bloc @deprecated / @deprecatedSince conforme à conventions-api est accepté.`,
  );
  return false;
};

if (import.meta.main) {
  if (!reportForbiddenComments({ filePaths: listRepositoryFiles() })) {
    process.exit(1);
  }
}
