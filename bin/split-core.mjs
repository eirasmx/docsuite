import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { APP_TARGETS } from './app-targets.mjs';

export const CORE_FOLDER = 'core';

async function listFiles(directory) {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  const files = entries.filter((entry) => entry.isFile());
  return files.map((entry) => relative(directory, join(entry.parentPath, entry.name)));
}

async function fingerprintFiles(directory) {
  const fingerprints = new Map();
  for (const file of await listFiles(directory)) {
    const contents = await readFile(join(directory, file));
    fingerprints.set(file, createHash('sha256').update(contents).digest('hex'));
  }
  return fingerprints;
}

function findSharedFiles(fingerprintsByApp) {
  const [firstApp, ...otherApps] = [...fingerprintsByApp.values()];
  return [...firstApp.keys()].filter((file) => otherApps.every((app) => app.get(file) === firstApp.get(file)));
}

async function copyFiles({ sourceDirectory, targetDirectory, files }) {
  for (const file of files) {
    const target = join(targetDirectory, file);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(join(sourceDirectory, file), target);
  }
}

/**
 * Splits the three app builds into one shared core and one thin folder per app.
 * A file is shared only when every app ships it at the same path with the same bytes,
 * so extracting `core` and one app folder into the same directory rebuilds that app exactly.
 */
export async function splitCore({ distDirectory, outputDirectory }) {
  const appIds = Object.keys(APP_TARGETS);
  const fingerprintsByApp = new Map();
  for (const appId of appIds) {
    fingerprintsByApp.set(appId, await fingerprintFiles(join(distDirectory, appId)));
  }

  const sharedFiles = findSharedFiles(fingerprintsByApp);
  await copyFiles({
    sourceDirectory: join(distDirectory, appIds[0]),
    targetDirectory: join(outputDirectory, CORE_FOLDER),
    files: sharedFiles,
  });

  const fileCounts = { [CORE_FOLDER]: sharedFiles.length };
  const sharedFileSet = new Set(sharedFiles);
  for (const appId of appIds) {
    const appFiles = [...fingerprintsByApp.get(appId).keys()].filter((file) => !sharedFileSet.has(file));
    const { releaseFolder } = APP_TARGETS[appId];
    await copyFiles({
      sourceDirectory: join(distDirectory, appId),
      targetDirectory: join(outputDirectory, releaseFolder),
      files: appFiles,
    });
    fileCounts[releaseFolder] = appFiles.length;
  }
  return fileCounts;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [distDirectory, outputDirectory] = process.argv.slice(2);
  if (!distDirectory || !outputDirectory) {
    throw new Error('Usage: node bin/split-core.mjs <dist directory holding word, excel, slides> <output directory>');
  }
  console.log(await splitCore({ distDirectory, outputDirectory }));
}
