// Believable demo data for README captures. Deterministic (seeded PRNG) so
// re-runs produce the same heatmap.
export function buildSeed(now = new Date()) {
  let s = 42;
  const rand = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const key = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

  const focusHistory = {};
  const DAYS = 150;
  for (let i = DAYS; i >= 1; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i);
    // Ramp up over time, weekends lighter, a couple of gaps; last 16 days unbroken.
    const ramp = 0.35 + 0.55 * (1 - i / DAYS);
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    const p = weekend ? ramp * 0.55 : ramp;
    if (i <= 16 || rand() < p) {
      focusHistory[key(d)] = 1 + Math.floor(rand() * (weekend ? 2 : 4));
    }
  }
  focusHistory[key(now)] = 2;

  const chains = [
    { name: 'Laundry', buffer: true, stages: [
      { label: 'Wash', minutes: 35, color: '#9CAF88' }, { label: 'Transfer', minutes: 5, color: '#C2AC87' }, { label: 'Dry', minutes: 60, color: '#D08B62' } ] },
    { name: 'Morning Workout', buffer: false, stages: [
      { label: 'Warm-up', minutes: 10, color: '#9CAF88' }, { label: 'Strength', minutes: 30, color: '#C2AC87' }, { label: 'Cool-down', minutes: 8, color: '#C17A5A' } ] },
  ];

  const t = now.getTime();
  const focusLog = [
    { at: t - 2*3600e3, minutes: 50, intention: 'Ship the auth middleware', reflection: 'Done, tests green.' },
    { at: t - 26*3600e3, minutes: 25, intention: 'Review PR feedback', reflection: '' },
    { at: t - 50*3600e3, minutes: 50, intention: 'Write API docs', reflection: 'Got halfway — finish tomorrow.' },
  ];
  return { chains, focusHistory, focusLog };
}
