// ── Design Tokens ──
// Earthy Neutrals & Greens: sage green (primary accent), warm taupe
// (secondary/Focus Room accent), soft sand (text). Token names kept as-is
// (teal/buf) to avoid touching every call site.
//
// Colors resolve to CSS custom properties defined in styles.css, so the dark
// and light palettes swap instantly without re-rendering any markup. Because
// a var() can't take a hex-alpha suffix, translucent variants go through
// tint() (CSS color-mix) instead of appending a hex-alpha suffix like "18".
export const V = {
  bg: 'var(--c-bg)', surface: 'var(--c-surface)', surfaceR: 'var(--c-surface-r)',
  border: 'var(--c-border)', borderH: 'var(--c-border-h)',
  text: 'var(--c-text)', textM: 'var(--c-text-m)', textD: 'var(--c-text-d)',
  accent: 'var(--c-accent)', accentM: 'var(--c-accent-m)', accentG: 'var(--c-accent-g)',
  teal: 'var(--c-teal)', tealM: 'var(--c-teal-m)',
  red: 'var(--c-red)', green: 'var(--c-green)',
  buf: 'var(--c-buf)', bufM: 'var(--c-buf-m)',
  onAccent: 'var(--c-on-accent)',
  // Neutral overlays: white-on-dark in the dark theme, ink-on-paper in light.
  ov1: 'var(--c-ov-1)', ov2: 'var(--c-ov-2)', ov3: 'var(--c-ov-3)',
  ov4: 'var(--c-ov-4)', ov5: 'var(--c-ov-5)', ov6: 'var(--c-ov-6)',
  mono: "'JetBrains Mono','Fira Code',monospace",
  sans: "'Sora',sans-serif",
};

// Translucent version of any color (token or hex): pct is 0–100 opacity.
export const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

// Stage colors stay as fixed hex: they're user data (saved in chains and
// backups) and read well on both themes.
export const SC = ['#9CAF88','#C2AC87','#C17A5A','#94A06A','#8FBF7A','#D08B62','#B08D5B','#A3AD97'];
