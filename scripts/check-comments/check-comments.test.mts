import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  type ForbiddenComment,
  findForbiddenComments,
} from './check-comments.mts';

describe('findForbiddenComments', () => {
  it('reports a line comment with its line', () => {
    const text: string =
      'const a: number = 1;\n// note\nconst b: number = 2;\n';

    const comments: ForbiddenComment[] = findForbiddenComments({
      filePath: 'file.ts',
      text,
    });

    assert.deepEqual(comments, [{ line: 2, text: '// note' }]);
  });

  it('reports a biome-ignore comment', () => {
    const text: string =
      '// biome-ignore lint/suspicious/noExplicitAny: reason\nconst a: number = 1;\n';

    const comments: ForbiddenComment[] = findForbiddenComments({
      filePath: 'file.ts',
      text,
    });

    assert.deepEqual(comments, [
      {
        line: 1,
        text: '// biome-ignore lint/suspicious/noExplicitAny: reason',
      },
    ]);
  });

  it('accepts the require-const-annotation suppression with a reason', () => {
    const text: string =
      "// biome-ignore lint/plugin/require-const-annotation: reason\nconst a = 'a';\n";

    const comments: ForbiddenComment[] = findForbiddenComments({
      filePath: 'file.ts',
      text,
    });

    assert.deepEqual(comments, []);
  });

  it('reports the require-const-annotation suppression without a reason', () => {
    const text: string =
      "// biome-ignore lint/plugin/require-const-annotation:\nconst a = 'a';\n";

    const comments: ForbiddenComment[] = findForbiddenComments({
      filePath: 'file.ts',
      text,
    });

    assert.equal(comments.length, 1);
  });

  it('reports a comment between two statements once', () => {
    const text: string =
      'const a: number = 1; /* note */ const b: number = 2;\n';

    const comments: ForbiddenComment[] = findForbiddenComments({
      filePath: 'file.ts',
      text,
    });

    assert.deepEqual(comments, [{ line: 1, text: '/* note */' }]);
  });

  it('accepts a deprecation block with a reason and a date', () => {
    const text: string =
      '/**\n * @deprecated Use `b` instead.\n * @deprecatedSince 2026-01-15\n */\nexport const a: number = 1;\n';

    const comments: ForbiddenComment[] = findForbiddenComments({
      filePath: 'file.ts',
      text,
    });

    assert.deepEqual(comments, []);
  });

  it('reports a deprecation block carrying another tag', () => {
    const text: string =
      '/**\n * @deprecated Use `b` instead.\n * @deprecatedSince 2026-01-15\n * @see b\n */\nexport const a: number = 1;\n';

    const comments: ForbiddenComment[] = findForbiddenComments({
      filePath: 'file.ts',
      text,
    });

    assert.equal(comments.length, 1);
  });

  it('ignores comment markers inside a string, a template and a regex', () => {
    const text: string =
      "const url: string = 'https://a.b';\nconst path: string = `//a.b`;\nconst pattern: RegExp = /\\/\\/ x/u;\n";

    const comments: ForbiddenComment[] = findForbiddenComments({
      filePath: 'file.ts',
      text,
    });

    assert.deepEqual(comments, []);
  });

  it('ignores comment markers inside JSX text', () => {
    const text: string =
      'export const A = (): JSX.Element => <p>// text /* text */</p>;\n';

    const comments: ForbiddenComment[] = findForbiddenComments({
      filePath: 'file.tsx',
      text,
    });

    assert.deepEqual(comments, []);
  });

  it('reports a comment inside a JSX expression', () => {
    const text: string =
      'export const A = (): JSX.Element => <p>{/* note */}</p>;\n';

    const comments: ForbiddenComment[] = findForbiddenComments({
      filePath: 'file.tsx',
      text,
    });

    assert.deepEqual(comments, [{ line: 1, text: '/* note */' }]);
  });
});
