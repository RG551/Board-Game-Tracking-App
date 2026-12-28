import { calculateStats } from '../calculateStats';
import type { HistoryEntry, Outcome } from '../types';

const place = (n: number): Outcome => ({ type: 'competitive', place: n });
const coop = (won: boolean): Outcome => ({ type: 'cooperative', won });

/** A result that counts, unless `changes` says otherwise. */
function entry(outcome: Outcome, changes: Partial<HistoryEntry> = {}): HistoryEntry {
  return {
    titleId: 'wingspan',
    titleName: 'Wingspan',
    outcome,
    state: 'confirmed',
    otherStates: ['confirmed'],
    ...changes,
  };
}

test('matches the worked example in the spec', () => {
  const stats = calculateStats([
    entry(place(1)),
    entry(place(2)),
    entry(place(1)), // tied for first
    entry(coop(true)),
    entry(place(1), { otherStates: ['waiting'] }), // does not count yet
  ]);
  expect(stats).toMatchObject({ played: 4, wins: 3, winRate: 0.75, currentStreak: 2 });
});

test('no results gives a null win rate, not 0 or NaN', () => {
  expect(calculateStats([])).toEqual({
    played: 0,
    wins: 0,
    winRate: null,
    currentStreak: 0,
    byTitle: [],
  });
});

test('results that do not count are the same as no results', () => {
  const stats = calculateStats([entry(place(1), { otherStates: ['waiting'] })]);
  expect(stats).toEqual(calculateStats([]));
});

describe('which results count', () => {
  test.each<[string, Partial<HistoryEntry>, number]>([
    ['solo or guests only', { otherStates: [] }, 1],
    ['one of several others confirmed', { otherStates: ['waiting', 'declined', 'confirmed'] }, 1],
    ['nobody else has confirmed', { otherStates: ['waiting', 'waiting'] }, 0],
    ['everyone else declined', { otherStates: ['declined'] }, 0],
    ['this player is waiting', { state: 'waiting' }, 0],
    ['this player declined', { state: 'declined' }, 0],
    ['solo, but this player left it', { state: 'declined', otherStates: [] }, 0],
  ])('%s', (_name, changes, played) => {
    expect(calculateStats([entry(place(1), changes)]).played).toBe(played);
  });
});

describe('current streak', () => {
  test('is 0 when the newest result is a loss', () => {
    expect(calculateStats([entry(place(1)), entry(place(1)), entry(place(3))]).currentStreak).toBe(0);
  });

  test('is broken by a cooperative loss', () => {
    expect(calculateStats([entry(place(1)), entry(coop(false)), entry(place(1))]).currentStreak).toBe(1);
  });

  test('covers every result when all are wins', () => {
    expect(calculateStats([entry(place(1)), entry(coop(true))]).currentStreak).toBe(2);
  });

  test('skips a loss that does not count', () => {
    const stats = calculateStats([
      entry(place(1)),
      entry(place(4), { otherStates: ['waiting'] }),
      entry(place(1)),
    ]);
    expect(stats.currentStreak).toBe(2);
  });
});

test('breaks stats down by title id', () => {
  const stats = calculateStats([
    entry(place(1)),
    entry(place(2)),
    entry(coop(true), { titleId: 'pandemic', titleName: 'Pandemic' }),
    // A different title that happens to share a name.
    entry(place(2), { titleId: 'wingspan-2', titleName: 'Wingspan' }),
    // Does not count, so this title must not appear.
    entry(place(1), { titleId: 'azul', titleName: 'Azul', state: 'waiting' }),
  ]);
  const byId = [...stats.byTitle].sort((a, b) => a.titleId.localeCompare(b.titleId));
  expect(byId).toEqual([
    { titleId: 'pandemic', titleName: 'Pandemic', played: 1, wins: 1, winRate: 1 },
    { titleId: 'wingspan', titleName: 'Wingspan', played: 2, wins: 1, winRate: 0.5 },
    { titleId: 'wingspan-2', titleName: 'Wingspan', played: 1, wins: 0, winRate: 0 },
  ]);
});

test('does not change its input', () => {
  const results = [entry(place(1)), entry(place(2)), entry(coop(true))];
  const before = results.map((r) => ({ ...r }));
  calculateStats(results);
  expect(results).toEqual(before);
});
