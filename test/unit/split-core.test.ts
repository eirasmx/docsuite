import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CORE_FOLDER, splitCore } from '../../bin/split-core.mjs';

const SHARED_FILE = 'fonts/001';
const APP_ENGINES: Record<string, string> = {
  word: 'web-apps/apps/documenteditor/app.js',
  excel: 'web-apps/apps/spreadsheeteditor/app.js',
  slides: 'web-apps/apps/presentationeditor/app.js',
};
const RELEASE_FOLDERS = { word: 'word', excel: 'excel', slides: 'powerpoint' };

let workDirectory: string;

async function writeBuildFile(appId: string, file: string, contents: string): Promise<void> {
  const target = join(workDirectory, 'dist', appId, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, contents);
}

async function listFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  const files = entries.filter((entry) => entry.isFile());
  return files.map((entry) => join(entry.parentPath, entry.name).slice(directory.length + 1));
}

beforeEach(async () => {
  workDirectory = await mkdtemp(join(tmpdir(), 'split-core-'));
  for (const appId of Object.keys(APP_ENGINES)) {
    await writeBuildFile(appId, SHARED_FILE, 'shared font bytes');
    await writeBuildFile(appId, 'sw.js', `service worker for ${appId}`);
    await writeBuildFile(appId, APP_ENGINES[appId], `engine of ${appId}`);
  }
});

afterEach(async () => {
  await rm(workDirectory, { recursive: true, force: true });
});

describe('splitCore', () => {
  it('moves only byte identical files into core', async () => {
    await splitCore({ distDirectory: join(workDirectory, 'dist'), outputDirectory: join(workDirectory, 'out') });

    expect(await listFiles(join(workDirectory, 'out', CORE_FOLDER))).toEqual([SHARED_FILE]);
  });

  it('keeps files that differ between apps in that app folder', async () => {
    await splitCore({ distDirectory: join(workDirectory, 'dist'), outputDirectory: join(workDirectory, 'out') });

    expect((await listFiles(join(workDirectory, 'out', 'powerpoint'))).sort()).toEqual(
      ['sw.js', APP_ENGINES.slides].sort(),
    );
    expect(await readFile(join(workDirectory, 'out', 'word', 'sw.js'), 'utf8')).toBe('service worker for word');
  });

  it('rebuilds every app exactly when core and the app folder are merged', async () => {
    const outputDirectory = join(workDirectory, 'out');
    await splitCore({ distDirectory: join(workDirectory, 'dist'), outputDirectory });

    for (const [appId, releaseFolder] of Object.entries(RELEASE_FOLDERS)) {
      const mergedDirectory = join(workDirectory, 'merged', appId);
      await cp(join(outputDirectory, CORE_FOLDER), mergedDirectory, { recursive: true });
      await cp(join(outputDirectory, releaseFolder), mergedDirectory, { recursive: true });

      const originalFiles = (await listFiles(join(workDirectory, 'dist', appId))).sort();
      expect((await listFiles(mergedDirectory)).sort()).toEqual(originalFiles);
      for (const file of originalFiles) {
        expect(await readFile(join(mergedDirectory, file), 'utf8')).toBe(
          await readFile(join(workDirectory, 'dist', appId, file), 'utf8'),
        );
      }
    }
  });

  it('keeps a shared path in the app folder when one app ships different bytes', async () => {
    await writeBuildFile('excel', SHARED_FILE, 'patched font bytes');
    const outputDirectory = join(workDirectory, 'out');

    await splitCore({ distDirectory: join(workDirectory, 'dist'), outputDirectory });

    expect(await listFiles(join(outputDirectory, CORE_FOLDER))).toEqual([]);
    expect(await readFile(join(outputDirectory, 'excel', SHARED_FILE), 'utf8')).toBe('patched font bytes');
  });
});
