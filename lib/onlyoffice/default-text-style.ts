import { captureSavePoint, commitSavePoint } from './save-point';
import { getSdkEditorApi } from './sdk-api';

const DEFAULT_FONT_FAMILY = 'Arial';
// The SDK counts font sizes in half points: 24 is 12 pt.
const DEFAULT_FONT_SIZE_HALF_POINTS = 24;

/** Gives a blank Word document Arial 12 as its default text style. */
export function applyBlankDocumentTextDefaults(): void {
  const defaultTextStyle = getSdkEditorApi()?.GetDocument?.()?.GetDefaultTextPr?.();
  if (!defaultTextStyle) return;

  const untouchedDocument = captureSavePoint();
  defaultTextStyle.SetFontFamily(DEFAULT_FONT_FAMILY);
  defaultTextStyle.SetFontSize(DEFAULT_FONT_SIZE_HALF_POINTS);
  // The change is part of opening, so a blank document must not count as edited.
  commitSavePoint(untouchedDocument);
}
