const { getDefaultConfig } = require('expo/metro-config');
const { withTamagui } = require('@tamagui/cli/metro');
const path = require('node:path');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(projectRoot);

config.resetCache = true;

// Only watch what the mobile app actually needs — avoids scanning Docker volumes
// owned by root (e.g. apps/backend/docker-data) which crash the FallbackWatcher.
config.watchFolders = [
  path.resolve(monorepoRoot, 'packages'),
  path.resolve(monorepoRoot, 'node_modules'),
];

config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
];

const { getTransformOptions } = config.transformer;
config.transformer.getTransformOptions = async (...transformArguments) => {
  const { transform, ...options } = await getTransformOptions(
    ...transformArguments,
  );
  return { ...options, transform: { ...transform, inlineRequires: true } };
};

module.exports = withTamagui(config);
