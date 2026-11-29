/**
 * Editor interface theme.
 *
 * The editor opens in the app's default theme (classic light) whatever the site or the OS
 * prefers. A theme the user picked inside the editor wins and is kept.
 *
 * Earlier builds followed the site's dark mode and recorded the theme they had chosen in
 * `ui-theme-site-driven`. Visitors who never picked a theme still hold that value in
 * `ui-theme-id`, so it is cleared once instead of being mistaken for their choice.
 */

export const EDITOR_THEME_STORAGE_KEY = 'ui-theme-id';
export const LEGACY_SITE_DRIVEN_THEME_STORAGE_KEY = 'ui-theme-site-driven';

function storageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Storage can be unavailable (privacy mode / sandboxed frame): the default applies on every open.
  }
}

function forgetLegacySiteDrivenTheme(): void {
  const storedTheme = storageGet(EDITOR_THEME_STORAGE_KEY)?.trim();
  if (!storedTheme || storedTheme !== storageGet(LEGACY_SITE_DRIVEN_THEME_STORAGE_KEY)) return;
  storageRemove(EDITOR_THEME_STORAGE_KEY);
  storageRemove(LEGACY_SITE_DRIVEN_THEME_STORAGE_KEY);
}

/** Theme to mount the editor with: the user's own pick, else the default. */
export function resolveEditorUiTheme(defaultTheme: string): string {
  forgetLegacySiteDrivenTheme();
  return storageGet(EDITOR_THEME_STORAGE_KEY)?.trim() || defaultTheme;
}
