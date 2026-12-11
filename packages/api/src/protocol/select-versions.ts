import type { CompatPolicy, ManifestEntry } from './version-manifest.schema';

const DAY_MS: number = 24 * 60 * 60 * 1000;

export function deprecationFloor(
  versions: ManifestEntry[],
): number | undefined {
  const markedVersionNumbers: number[] = versions
    .filter((entry) => entry.deprecatedAt !== undefined)
    .map((entry) => entry.versionNumber);
  return markedVersionNumbers.length > 0
    ? Math.max(...markedVersionNumbers)
    : undefined;
}

export function isDeprecated(
  entry: ManifestEntry,
  floor: number | undefined,
): boolean {
  return floor !== undefined && entry.versionNumber <= floor;
}

export function selectVersionsToCheck(
  versions: ManifestEntry[],
  policy: CompatPolicy,
  now: Date,
): ManifestEntry[] {
  const floor: number | undefined = deprecationFloor(versions);
  const active: ManifestEntry[] = versions.filter(
    (entry) => !isDeprecated(entry, floor),
  );
  const sortedDesc: ManifestEntry[] = [...active].sort(
    (a, b) => b.versionNumber - a.versionNumber,
  );

  const cutoff: number = now.getTime() - policy.min_days_supported * DAY_MS;
  const withinWindow: ManifestEntry[] = sortedDesc.filter(
    (entry) => new Date(entry.releasedAt).getTime() >= cutoff,
  );

  const mostRecent: ManifestEntry[] = sortedDesc
    .filter((entry) => entry.draft !== true)
    .slice(0, policy.min_num_of_version_supported);

  const union: ManifestEntry[] = [...withinWindow, ...mostRecent].filter(
    (entry, index, entries) =>
      entries.findIndex(
        (candidate) => candidate.versionNumber === entry.versionNumber,
      ) === index,
  );

  return union.sort((a, b) => b.versionNumber - a.versionNumber);
}
