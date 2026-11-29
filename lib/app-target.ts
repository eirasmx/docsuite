import { DOCUMENT_TYPE_MAP } from '@ranuts/shared/document-utils';

import { APP_TARGETS } from '../bin/app-targets.mjs';

export const APP_TARGET = APP_TARGETS[__APP_TARGET__];

const openableExtensions = Object.keys(DOCUMENT_TYPE_MAP).filter(
  (extension) => DOCUMENT_TYPE_MAP[extension] === APP_TARGET.documentType || DOCUMENT_TYPE_MAP[extension] === 'pdf',
);

export const FILE_PICKER_ACCEPT = openableExtensions.map((extension) => `.${extension}`).join(',');

export const assertOpenableInApp = (fileName: string): void => {
  const extension = fileName.split('.').pop()?.toLowerCase() ?? '';
  if (openableExtensions.includes(extension)) return;
  throw new Error(`${APP_TARGET.name} cannot open ${fileName}. Supported formats: ${openableExtensions.join(', ')}`);
};
