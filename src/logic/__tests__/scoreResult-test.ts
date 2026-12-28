import { scoreResult } from '../scoreResult';
import type { PlayerScores, Ruleset, ScoreMode, ScoredPlayer } from '../types';

const ruleset: Ruleset = {
  type: 'competitive',
  winnerRule: 'highest',
  categories: [
    { id: 'birds', name: 'Birds' },
    { id: 'eggs', name: 'Eggs' },
  ],
};

const overall = (total: number | null): PlayerScores => ({ total, points: null });
const category = (points: Record<string, number | null>): PlayerScores => ({ total: null, points });

/** Runs scoreResult and fails the test if it reports problems. */
function score(rules: Ruleset, mode: ScoreMode, players: PlayerScores[]): ScoredPlayer[] {
  const outcome = scoreResult(rules, mode, players);
  if (!outcome.ok) throw new Error(`unexpected problems: ${JSON.stringify(outcome.problems)}`);
  return outcome.players;
}

const places = (rules: Ruleset, totals: (number | null)[]) =>
  score(rules, 'overall', totals.map(overall)).map((p) => p.suggestedPlace);

describe('category scores', () => {
  test('are added up for each player, in the order given', () => {
    const players = [category({ birds: 10, eggs: 5 }), category({ birds: 30, eggs: 0 })];
    expect(score(ruleset, 'category', players)).toEqual([
      { total: 15, suggestedPlace: 2 },
      { total: 30, suggestedPlace: 1 },
    ]);
  });

  test('can be negative', () => {
    expect(score(ruleset, 'category', [category({ birds: -4, eggs: 1 })])[0]?.total).toBe(-3);
  });

  test.each<[string, Record<string, number | null>]>([
    ['blank', { birds: 10, eggs: null }],
    ['missing', { birds: 10 }],
    ['not in the ruleset', { birds: 10, eggs: 1, dragons: 99 }],
  ])('a category that is %s is a problem', (_name, points) => {
    const outcome = scoreResult(ruleset, 'category', [category({ birds: 1, eggs: 1 }), category(points)]);
    expect(outcome).toMatchObject({ ok: false, problems: [{ field: 'scores' }] });
  });
});

describe('suggested places', () => {
  test('highest score wins', () => {
    expect(places(ruleset, [50, 70, 60])).toEqual([3, 1, 2]);
  });

  test('lowest score wins', () => {
    expect(places({ ...ruleset, winnerRule: 'lowest' }, [50, 70, 60])).toEqual([1, 3, 2]);
  });

  test('compares scores as numbers, not as text', () => {
    expect(places(ruleset, [9, 100, 20])).toEqual([3, 1, 2]);
  });

  test('ties share a place and the next place is skipped', () => {
    expect(places(ruleset, [70, 50, 70])).toEqual([1, 3, 1]);
    expect(places(ruleset, [90, 60, 60, 10])).toEqual([1, 2, 2, 4]);
  });

  test('zero is a real score', () => {
    expect(places(ruleset, [0, -5])).toEqual([1, 2]);
  });

  test('a blank total means no suggestions, but the totals stay', () => {
    expect(score(ruleset, 'overall', [overall(70), overall(null)])).toEqual([
      { total: 70, suggestedPlace: null },
      { total: null, suggestedPlace: null },
    ]);
  });

  test('none for a ruleset with no scores, or a cooperative one', () => {
    expect(places({ ...ruleset, winnerRule: 'none' }, [1, 2])).toEqual([null, null]);
    expect(places({ ...ruleset, type: 'cooperative' }, [1, 2])).toEqual([null, null]);
  });
});

test('does not change its input', () => {
  const players = [overall(1), overall(3), overall(2)];
  const before = players.map((p) => ({ ...p }));
  scoreResult(ruleset, 'overall', players);
  expect(players).toEqual(before);
});
