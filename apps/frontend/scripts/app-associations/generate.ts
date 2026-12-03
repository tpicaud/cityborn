import { mkdir, writeFile } from 'node:fs/promises';
import { createAssociationFiles } from './associationFiles.ts';
import { readAppAssociationsConfig } from './configuration.ts';

const files: ReturnType<typeof createAssociationFiles> = createAssociationFiles(
  readAppAssociationsConfig(),
);
const directory: URL = new URL('../../public/.well-known/', import.meta.url);

await mkdir(directory, { recursive: true });
await Promise.all([
  writeFile(new URL('apple-app-site-association', directory), files.apple),
  writeFile(new URL('assetlinks.json', directory), files.android),
]);
