import './setup.js';
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { V, tint } from '../src/tokens.js';
import {
  LS_THEME, THEME_COLORS, loadThemePref, saveThemePref, resolveTheme, applyTheme,
} from '../src/theme.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

beforeEach(() => localStorage.clear());

// ── Preference storage ──
test('theme preference defaults to system', () => {
  assert.equal(loadThemePref(), 'system');
});

test('theme preference round-trips valid values', () => {
  for (const t of ['system', 'dark', 'light']) {
    assert.equal(saveThemePref(t), t);
    assert.equal(loadThemePref(), t);
  }
});

test('invalid or tampered theme values fall back to system', () => {
  localStorage.setItem(LS_THEME, 'neon');
  assert.equal(loadThemePref(), 'system');
  assert.equal(saveThemePref('<script>'), 'system');
  assert.equal(localStorage.getItem(LS_THEME), 'system');
});

test('resolveTheme: explicit choice wins, system follows the OS', () => {
  assert.equal(resolveTheme('dark', true), 'dark');
  assert.equal(resolveTheme('light', false), 'light');
  assert.equal(resolveTheme('system', true), 'light');
  assert.equal(resolveTheme('system', false), 'dark');
});

// ── applyTheme against a minimal fake DOM ──
function fakeDom(prefersLight) {
  const meta = { content: '', setAttribute(k, v) { this[k] = v; } };
  globalThis.document = {
    documentElement: { dataset: {} },
    querySelector: (sel) => (sel === 'meta[name="theme-color"]' ? meta : null),
  };
  globalThis.matchMedia = () => ({ matches: prefersLight, addEventListener() {} });
  return { root: globalThis.document.documentElement, meta };
}

test('applyTheme sets data-theme for explicit choices and clears it for system', () => {
  const { root, meta } = fakeDom(true);
  assert.equal(applyTheme('dark'), 'dark');
  assert.equal(root.dataset.theme, 'dark');
  assert.equal(meta.content, THEME_COLORS.dark);

  assert.equal(applyTheme('system'), 'light');
  assert.equal(root.dataset.theme, undefined);
  assert.equal(meta.content, THEME_COLORS.light);
});

test('applyTheme with no argument uses the saved preference', () => {
  const { root } = fakeDom(false);
  saveThemePref('light');
  assert.equal(applyTheme(), 'light');
  assert.equal(root.dataset.theme, 'light');
});

// ── Palette completeness: every token exists in dark and both light blocks ──
function varsIn(block) {
  return new Set([...block.matchAll(/(--c-[\w-]+)\s*:/g)].map(m => m[1]));
}

test('every color token is defined in the dark and light palettes', () => {
  const css = read('styles.css');
  const dark = css.match(/:root \{([^}]*)\}/)[1];
  const lightMedia = css.match(/:root:not\(\[data-theme="dark"\]\) \{([^}]*)\}/)[1];
  const lightForced = css.match(/:root\[data-theme="light"\] \{([^}]*)\}/)[1];

  const used = new Set();
  for (const v of Object.values(V)) for (const m of v.matchAll(/var\((--c-[\w-]+)\)/g)) used.add(m[1]);
  for (const m of css.matchAll(/var\((--c-[\w-]+)\)/g)) used.add(m[1]);
  assert.ok(used.size > 10);

  for (const [name, block] of [['dark', dark], ['light (system)', lightMedia], ['light (forced)', lightForced]]) {
    const defined = varsIn(block);
    for (const u of used) assert.ok(defined.has(u), `${u} missing from ${name} palette`);
  }
  // The two light blocks must stay identical so System and Light never drift apart.
  assert.equal(lightMedia.replace(/\s+/g, ' ').trim(), lightForced.replace(/\s+/g, ' ').trim());
  assert.equal(THEME_COLORS.dark, dark.match(/--c-bg:\s*(#\w+)/)[1]);
  assert.equal(THEME_COLORS.light, lightForced.match(/--c-bg:\s*(#\w+)/)[1]);
});

// ── Guards against regressions that would break the light theme ──
test('no hex-alpha suffixes appended to theme tokens (use tint())', () => {
  for (const f of readdirSync(new URL('../src', import.meta.url))) {
    const src = read(`src/${f}`);
    const bad = src.match(/\$\{V\.\w+\}[0-9A-Fa-f]{2}\b/);
    assert.equal(bad, null, `${f}: ${bad?.[0]} — a var() can't take a hex-alpha suffix`);
  }
});

test('tint() builds a color-mix expression', () => {
  assert.equal(tint(V.accent, 9), 'color-mix(in srgb, var(--c-accent) 9%, transparent)');
});

test('service worker precaches every app module', () => {
  const sw = read('sw.js');
  for (const f of readdirSync(new URL('../src', import.meta.url))) {
    assert.ok(sw.includes(`'./src/${f}'`), `sw.js is missing ./src/${f}`);
  }
});

test('index.html loads the theme-init script before first paint', () => {
  const html = read('index.html');
  const head = html.slice(0, html.indexOf('</head>'));
  assert.match(head, /<script src="src\/theme-init\.js"><\/script>/);
});
