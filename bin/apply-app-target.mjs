import { readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { APP_TARGETS, editorBootstrapPath, parseAppTarget, unusedVendorFolders } from './app-targets.mjs';

const LIGHT_THEME_COLOR_TAG = /(<meta name="theme-color" media="\(prefers-color-scheme: light\)" content=")[^"]*(")/;
const BOOTSTRAP_LIST = /const EDITOR_BOOTSTRAP_HTML = \[[\s\S]*?\];/;

// The editor names its theme variables after the document kind, not after the app.
const EDITOR_THEME_VARIABLE_KIND = { word: 'document', cell: 'spreadsheet', slide: 'presentation' };

const START_PAGE_LINES = [
  '<!doctype html>',
  '<html lang="en">',
  '  <head>',
  '    <meta charset="UTF-8" />',
  '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
  '    <meta http-equiv="refresh" content="0; url=/editor" />',
  '    <title>{{name}}</title>',
  '    <script>',
  "      location.replace('/editor' + location.search);",
  '    </script>',
  '  </head>',
  '  <body></body>',
  '</html>',
  '',
];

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
  await writeFile(path, JSON.stringify(targetManifest, null, 2) + '\n');
}

export async function writeBrowserThemeColor(directory, targetId) {
  const { themeColor } = APP_TARGETS[targetId];
  for (const page of ['editor.html', 'history.html']) {
    const path = join(directory, page);
    const source = await readFile(path, 'utf8');
    if (!LIGHT_THEME_COLOR_TAG.test(source)) {
      throw new Error(`${page} has no light theme-color meta tag to recolor`);
    }
    await writeFile(path, source.replace(LIGHT_THEME_COLOR_TAG, `$1${themeColor}$2`));
  }
}

export async function writeStartPage(directory, targetId) {
  const html = START_PAGE_LINES.join('\n').replace('{{name}}', APP_TARGETS[targetId].name);
  await writeFile(join(directory, 'index.html'), html);
}

export async function restrictServiceWorkerToTarget(directory, targetId) {
  const path = join(directory, 'sw.js');
  const source = await readFile(path, 'utf8');
  if (!BOOTSTRAP_LIST.test(source)) {
    throw new Error('sw.js has no EDITOR_BOOTSTRAP_HTML list to restrict');
  }
  const bootstrapPath = JSON.stringify(editorBootstrapPath(targetId));
  const restricted = `const EDITOR_BOOTSTRAP_HTML = [${bootstrapPath}];`;
  await writeFile(path, source.replace(BOOTSTRAP_LIST, () => restricted));
}

/**
 * The editor's dark theme sets one grey header for every app. Its index.html also injects
 * `:root .theme-dark` at runtime, after app.css has loaded, so the override needs the extra
 * element selector to win. Light themes already colour the header per app and are left alone.
 */
export async function writeEditorAccent(directory, targetId) {
  const { themeColor, documentType, editorApp } = APP_TARGETS[targetId];
  const kind = EDITOR_THEME_VARIABLE_KIND[documentType];
  const path = join(directory, 'web-apps', 'apps', editorApp, 'main', 'resources', 'css', 'app.css');
  const accentRule = [
    `:root body.theme-dark,:root body.theme-type-dark{`,
    `--toolbar-header-${kind}:${themeColor};`,
    `--highlight-toolbar-tab-underline-${kind}:color-mix(in srgb,${themeColor} 55%,#fff);`,
    `--background-accent-button:${themeColor};`,
    `}`,
  ].join('');
  const source = await readFile(path, 'utf8');
  await writeFile(path, `${source}\n${accentRule}\n`);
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
  await writeEditorAccent(directory, targetId);
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [directory, targetId] = process.argv.slice(2);
  await applyAppTarget(directory, parseAppTarget(targetId));
}
