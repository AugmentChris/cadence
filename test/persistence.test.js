import './setup.js';
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  dateKey, loadChains, saveChains, recordFocusSession, currentStreak,
  todaysFocusSessions, exportAllData, importAllData, clearAllData, storedDataSummary,
} from '../src/persistence.js';

const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return dateKey(d); };

beforeEach(() => localStorage.clear());

test('dateKey produces zero-padded YYYY-MM-DD', () => {
  assert.equal(dateKey(new Date(2026, 0, 5)), '2026-01-05');
});

test('loadChains drops invalid chains from tampered storage', () => {
  localStorage.setItem('cft:chains', JSON.stringify([
    { name: 'Laundry', stages: [{ label: 'Wash', minutes: 35 }] },
    { name: 'Broken', stages: [] },
    { name: 'Bad minutes', stages: [{ label: 'x', minutes: -1 }] },
    null,
  ]));
  assert.deepEqual(loadChains().map(c => c.name), ['Laundry']);
});

test('loadChains survives corrupt JSON', () => {
  localStorage.setItem('cft:chains', '{not json');
  assert.deepEqual(loadChains(), []);
});

test('saveChains round-trips through loadChains', () => {
  const chains = [{ name: 'Morning', stages: [{ label: 'Stretch', minutes: 10 }] }];
  saveChains(chains);
  assert.deepEqual(loadChains(), chains);
});

test('recordFocusSession increments today', () => {
  recordFocusSession();
  recordFocusSession();
  assert.equal(todaysFocusSessions(), 2);
});

test('currentStreak counts consecutive days ending today', () => {
  const h = { [daysAgo(0)]: 1, [daysAgo(1)]: 2, [daysAgo(2)]: 1, [daysAgo(4)]: 1 };
  assert.equal(currentStreak(h), 3);
});

test('currentStreak is not broken before today\'s first session', () => {
  const h = { [daysAgo(1)]: 1, [daysAgo(2)]: 1 };
  assert.equal(currentStreak(h), 2);
});

test('currentStreak is zero after a missed day', () => {
  assert.equal(currentStreak({ [daysAgo(2)]: 1 }), 0);
});

test('export then import restores the same data', () => {
  saveChains([{ name: 'Deep work', stages: [{ label: 'Focus', minutes: 50 }] }]);
  recordFocusSession();
  const backup = exportAllData();
  clearAllData();
  assert.equal(storedDataSummary().chains, 0);
  assert.deepEqual(importAllData(backup), { ok: true });
  assert.equal(storedDataSummary().chains, 1);
  assert.equal(todaysFocusSessions(), 1);
});

test('importAllData rejects non-objects and filters invalid entries', () => {
  assert.equal(importAllData(null).ok, false);
  assert.equal(importAllData('nope').ok, false);
  importAllData({ chains: [{ name: 'ok', stages: [{ label: 'a', minutes: 1 }] }, { bogus: true }], focusLog: [{ at: 'x' }] });
  assert.equal(storedDataSummary().chains, 1);
  assert.equal(storedDataSummary().logEntries, 0);
});
