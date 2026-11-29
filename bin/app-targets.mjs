/** Single source of truth for the standalone apps: one build, manifest and PWA each. */
export const APP_TARGETS = {
  word: {
    name: 'Word Editor',
    shortName: 'Word',
    description: 'Open, edit and save Word documents locally in your browser.',
    themeColor: '#2b579a',
    newExtension: 'docx',
    documentType: 'word',
    editorApp: 'documenteditor',
    sdkFolder: 'word',
    releaseFolder: 'word',
  },
  excel: {
    name: 'Excel Editor',
    shortName: 'Excel',
    description: 'Open, edit and save Excel spreadsheets locally in your browser.',
    themeColor: '#217346',
    newExtension: 'xlsx',
    documentType: 'cell',
    editorApp: 'spreadsheeteditor',
    sdkFolder: 'cell',
    releaseFolder: 'excel',
  },
  slides: {
    name: 'Slides Editor',
    shortName: 'Slides',
    description: 'Open, edit and save PowerPoint presentations locally in your browser.',
    themeColor: '#d24726',
    newExtension: 'pptx',
    documentType: 'slide',
    editorApp: 'presentationeditor',
    sdkFolder: 'slide',
    releaseFolder: 'powerpoint',
  },
};

// The PDF viewer ships inside every app and loads the word SDK.
const PDF_SDK_FOLDER = 'word';

export function parseAppTarget(targetId) {
  if (!Object.hasOwn(APP_TARGETS, targetId)) {
    throw new Error(`Unknown app target "${targetId}". Use one of: ${Object.keys(APP_TARGETS).join(', ')}`);
  }
  return targetId;
}

export function editorBootstrapPath(targetId) {
  return `/web-apps/apps/${APP_TARGETS[targetId].editorApp}/main/index.html`;
}

/** Vendor folders (relative to the output directory) that belong to the other apps. */
export function unusedVendorFolders(targetId) {
  const otherTargets = Object.entries(APP_TARGETS)
    .filter(([id]) => id !== targetId)
    .map(([, target]) => target);
  return [
    ...otherTargets.map((target) => `web-apps/apps/${target.editorApp}`),
    ...otherTargets
      .filter((target) => target.sdkFolder !== PDF_SDK_FOLDER)
      .map((target) => `sdkjs/${target.sdkFolder}`),
  ];
}
