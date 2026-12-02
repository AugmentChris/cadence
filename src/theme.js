// ── Theme preference: 'system' (follow the OS), 'dark', or 'light' ──
// The palettes live in styles.css. This module stores the choice, sets
// <html data-theme> for explicit choices, and keeps <meta name="theme-color">
// (the browser/OS chrome color) in step with whichever palette is showing.
export const LS_THEME = 'cft:theme';
export const THEMES = ['system', 'dark', 'light'];
export const THEME_COLORS = { dark: '#16140F', light: '#F5F0E6' };

export function loadThemePref() {
  try {
    const v = localStorage.getItem(LS_THEME);
    return THEMES.includes(v) ? v : 'system';
  } catch(e) { return 'system'; }
}

export function saveThemePref(pref) {
  if (!THEMES.includes(pref)) pref = 'system';
  try { localStorage.setItem(LS_THEME, pref); } catch(e) {}
  return pref;
}

export function resolveTheme(pref, systemPrefersLight) {
  if (pref === 'dark' || pref === 'light') return pref;
  return systemPrefersLight ? 'light' : 'dark';
}

const lightQuery = () =>
  (typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: light)') : null);

export function applyTheme(pref = loadThemePref()) {
  const root = document.documentElement;
  if (pref === 'system') delete root.dataset.theme;
  else root.dataset.theme = pref;
  const resolved = resolveTheme(pref, !!lightQuery()?.matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[resolved]);
  return resolved;
}

// Re-sync the browser chrome color when the OS theme flips while 'system' is on.
export function watchSystemTheme() {
  lightQuery()?.addEventListener?.('change', () => {
    if (loadThemePref() === 'system') applyTheme('system');
  });
}
