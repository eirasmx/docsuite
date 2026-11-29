import { readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { APP_TARGETS, editorBootstrapPath, parseAppTarget, unusedVendorFolders } from './app-targets.mjs';

const START_PAGE = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="refresh" content="0; url=/editor" />
    <title>{{name}}</title>
    <script>
      location.replace('/editor' + location.search);
    </script>
  </head>
  <body></body>
</html>
`;

export async function writeManifest(directory, targetId) {
  const path = join(directory, 'manifest.json');
  const { name, shortName, description, themeColor } = APP_TARGETS[targetId];
  const manifest = JSON.parse(await readFile(path, 'utf8'));
  const targetManifest = {
    ...manifest,
    name,
    short_name: shortName,
    description,
    theme_color: themeColor,
    start_url: './editor',
  };
  await writeFile(path, `${JSON.stringify(targetManifest, null, 2)}\n`);
}

export async function writeBrowserThemeColor(directory, targetId) {
  const lightThemeColor = /(<meta name="theme-color" media="\(prefers-color-scheme: light\)" content=")[^"]*(")/;
  for (const page of ['editor.html', 'history.html']) {
    const path = join(directory, page);
    const source = await readFile(path, 'utf8');
    if (!lightThemeColor.test(source)) throw new Error(`${page} has no light theme-color meta tag to recolor`);
    await writeFile(path, source.replace(lightThemeColor, `$1${APP_TARGETS[targetId].themeColor}$2`));
  }
}

export async function writeStartPage(directory, targetId) {
  await writeFile(join(directory, 'index.html'), START_PAGE.replace('{{name}}', APP_TARGETS[targetId].name));
}

export async function restrictServiceWorkerToTarget(directory, targetId) {
  const path = join(directory, 'sw.js');
  const source = await readFile(path, 'utf8');
  const bootstrapList = /const EDITOR_BOOTSTRAP_HTML = \[[\s\S]*?\];/;
  if (!bootstrapList.test(source)) throw new Error('sw.js has no EDITOR_BOOTSTRAP_HTML list to restrict');
  const restricted = `const EDITOR_BOOTSTRAP_HTML = [${JSON.stringify(editorBootstrapPath(targetId))}];`;
  await writeFile(path, source.replace(bootstrapList, () => restricted));
}

export async function removeOtherEditors(directory, targetId) {
  for (const folder of unusedVendorFolders(targetId)) {
    await rm(join(directory, folder), { recursive: true, force: true });
  }
}

export async function applyAppTarget(directory, targetId) {
  await writeManifest(directory, targetId);
  await writeBrowserThemeColor(directory, targetId);
  await writeStartPage(directory, targetId);
  await restrictServiceWorkerToTarget(directory, targetId);
  await removeOtherEditors(directory, targetId);
}

if (process.argv[1]?.endsWith('/apply-app-target.mjs')) {
  const [directory, targetId] = process.argv.slice(2);
  await applyAppTarget(directory, parseAppTarget(targetId));
}
