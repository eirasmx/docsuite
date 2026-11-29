import { resolveEditorUiTheme } from '../editor-theme';

/**
 * Default interface theme for the editor. The v9 loader picks `theme-white`
 * (flat white chrome) as the light default; we prefer the classic Office look
 * (`theme-classic-light`, per-app coloured toolbar header). The value goes
 * through `customization.uiTheme`, which api.js turns into the `uitheme=`
 * frame parameter -- and that parameter wins over the editor's own stored
 * choice at boot. So respect a theme the user has already picked in the
 * editor (same-origin `ui-theme-id`) and only fall back to classic when
 * there is none, otherwise every open would reset their preference.
 */
export const DEFAULT_UI_THEME = 'theme-classic-light';
export const UI_THEME_STORAGE_KEY = 'ui-theme-id';

export function resolveUiTheme(): string {
  // Classic light unless the user picked another theme inside the editor;
  // see lib/editor-theme.ts.
  return resolveEditorUiTheme(DEFAULT_UI_THEME);
}
