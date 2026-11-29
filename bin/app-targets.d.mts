export type AppTargetId = 'word' | 'excel' | 'slides';

export interface AppTarget {
  name: string;
  shortName: string;
  description: string;
  themeColor: string;
  newExtension: 'docx' | 'xlsx' | 'pptx';
  documentType: 'word' | 'cell' | 'slide';
  editorApp: string;
  sdkFolder: string;
  releaseFolder: string;
}

export const APP_TARGETS: Record<AppTargetId, AppTarget>;
export function parseAppTarget(targetId: string): AppTargetId;
export function editorBootstrapPath(targetId: AppTargetId): string;
export function unusedVendorFolders(targetId: AppTargetId): string[];
