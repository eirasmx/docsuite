import { afterEach, describe, expect, it } from 'vitest';
import { resolveEditorUiTheme } from '../../lib/editor-theme';

const DEFAULT_THEME = 'theme-classic-light';

afterEach(() => {
  document.documentElement.removeAttribute('data-ran-theme');
  for (const key of ['ran-theme', 'ui-theme-id', 'ui-theme-site-driven']) window.localStorage.removeItem(key);
});

describe('resolveEditorUiTheme', () => {
  it('opens in the default theme even when the site is dark', () => {
    document.documentElement.setAttribute('data-ran-theme', 'dark');
    window.localStorage.setItem('ran-theme', 'dark');

    expect(resolveEditorUiTheme(DEFAULT_THEME)).toBe(DEFAULT_THEME);
  });

  it('keeps a theme the user picked inside the editor', () => {
    window.localStorage.setItem('ui-theme-id', 'theme-white');

    expect(resolveEditorUiTheme(DEFAULT_THEME)).toBe('theme-white');
  });

  it('clears a dark theme that an earlier build chose for the visitor', () => {
    window.localStorage.setItem('ui-theme-id', 'theme-dark');
    window.localStorage.setItem('ui-theme-site-driven', 'theme-dark');

    expect(resolveEditorUiTheme(DEFAULT_THEME)).toBe(DEFAULT_THEME);
    expect(window.localStorage.getItem('ui-theme-id')).toBeNull();
    expect(window.localStorage.getItem('ui-theme-site-driven')).toBeNull();
  });

  it('lets the visitor pick the theme an earlier build had chosen for them', () => {
    window.localStorage.setItem('ui-theme-id', 'theme-dark');
    window.localStorage.setItem('ui-theme-site-driven', 'theme-dark');
    resolveEditorUiTheme(DEFAULT_THEME);

    window.localStorage.setItem('ui-theme-id', 'theme-dark');

    expect(resolveEditorUiTheme(DEFAULT_THEME)).toBe('theme-dark');
  });
});
