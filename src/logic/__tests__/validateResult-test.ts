import { MAX_GUEST_NAME_LENGTH, MAX_PLAYERS } from '../types';
import type { NewResult, NewResultPlayer, Problem, Ruleset, ValidationContext } from '../types';
import { validateResult } from '../validateResult';

const ruleset: Ruleset = {
  type: 'competitive',
  winnerRule: 'highest',
  categories: [
    { id: 'birds', name: 'Birds' },
    { id: 'eggs', name: 'Eggs' },
  ],
};

const context: ValidationContext = {
  ruleset,
  today: '2026-12-28',
  recorderId: 'r',
  friendIds: ['dana'],
};
const coopContext: ValidationContext = { ...context, ruleset: { ...ruleset, type: 'cooperative' } };

const user = (userId: string, changes: Partial<NewResultPlayer> = {}): NewResultPlayer => ({
  ref: { kind: 'user', userId },
  place: 1,
  total: null,
  points: null,
  ...changes,
});
const guest = (name: string, changes: Partial<NewResultPlayer> = {}): NewResultPlayer => ({
  ...user('unused', changes),
  ref: { kind: 'guest', name },
});

/** Each test changes one thing in one of these valid results. */
const valid: NewResult = {
  datePlayed: '2026-12-28',
  scoreMode: 'overall',
  tableWon: null,
  players: [user('r', { total: 80 }), user('dana', { place: 2, total: 0 }), guest('Sam', { place: 3 })],
};
const validCategory: NewResult = {
  ...valid,
  scoreMode: 'category',
  players: [
    user('r', { points: { birds: 10, eggs: 0 } }),
    guest('Sam', { place: 2, points: { birds: -2, eggs: 3 } }),
  ],
};
const validCoop: NewResult = {
  ...valid,
  tableWon: false,
  players: [user('r', { place: null }), user('dana', { place: null })],
};

function expectProblem(input: unknown, field: Problem['field'], ctx = context) {
  expect(validateResult(input, ctx)).toMatchObject({
    ok: false,
    problems: expect.arrayContaining([expect.objectContaining({ field })]),
  });
}

describe('accepts', () => {
  test.each<[string, NewResult, ValidationContext]>([
    ['overall scores, with a zero and a blank', valid, context],
    ['category scores, with a zero and a negative', validCategory, context],
    ['a cooperative loss', validCoop, coopContext],
    ['a solo play', { ...valid, players: [user('r')] }, context],
    ['a leap day', { ...valid, datePlayed: '2024-02-29' }, context],
    [
      'the most players allowed, all tied',
      { ...valid, players: Array.from({ length: MAX_PLAYERS }, (_, i) => guest(`Guest ${i}`)) },
      context,
    ],
    ['the longest guest name', { ...valid, players: [guest('x'.repeat(MAX_GUEST_NAME_LENGTH))] }, context],
  ])('%s', (_name, input, ctx) => {
    expect(validateResult(input, ctx)).toEqual({ ok: true, value: input });
  });
});

describe('input that is not a result', () => {
  test.each([[null], [undefined], ['text'], [42], [[]], [{}]])('%j is refused without throwing', (input) => {
    expect(validateResult(input, context).ok).toBe(false);
  });

  test('an unknown score mode', () => {
    expectProblem({ ...valid, scoreMode: 'both' }, 'input');
  });

  test('fields the client should not send are dropped', () => {
    const [first, ...rest] = valid.players;
    const input = {
      ...valid,
      recorderId: 'dana',
      players: [{ ...first, state: 'confirmed' }, ...rest],
    };
    expect(validateResult(input, context)).toEqual({ ok: true, value: valid });
  });
});

describe('date', () => {
  test.each([['2026-12-29'], ['2026-02-30'], ['2025-02-29'], ['12/28/2026'], ['2026-1-5'], [''], [20261228], [null]])(
    'refuses %j',
    (datePlayed) => expectProblem({ ...valid, datePlayed }, 'datePlayed'),
  );
});

describe('players', () => {
  test.each<[string, unknown]>([
    ['nobody', []],
    ['not a list', 'r'],
    ['too many', Array.from({ length: MAX_PLAYERS + 1 }, (_, i) => guest(`Guest ${i}`))],
    ['someone who is not a friend', [user('r'), user('stranger')]],
    ['the same user twice', [user('r'), user('r')]],
    ['a blank guest name', [guest('   ')]],
    ['a guest name that is too long', [guest('x'.repeat(MAX_GUEST_NAME_LENGTH + 1))]],
    ['a guest name that is not text', [{ ...guest('Sam'), ref: { kind: 'guest', name: 7 } }]],
    ['an unknown kind of player', [{ ...user('r'), ref: { kind: 'admin', userId: 'r' } }]],
    ['an entry that is not a player', [null]],
  ])('refuses %s', (_name, players) => expectProblem({ ...valid, players }, 'players'));
});

describe('places and outcome', () => {
  const withPlaces = (...places: unknown[]) => ({
    ...valid,
    players: places.map((place, i) => ({ ...guest(`Guest ${i}`), place })),
  });

  test('a tie for first followed by third is fine', () => {
    expect(validateResult(withPlaces(1, 1, 3), context).ok).toBe(true);
  });

  test.each([[[0, 1]], [[1, 1.5]], [[1, 3]], [[2, 2]], [[1, 1, 2]], [[1, null]], [[1, '2']]])(
    'refuses places %j',
    (places) => expectProblem(withPlaces(...places), 'places'),
  );

  test('a cooperative result has no places', () => {
    expectProblem({ ...validCoop, players: [user('r', { place: 1 })] }, 'places', coopContext);
  });

  test('a cooperative result needs a win or a loss', () => {
    expectProblem({ ...validCoop, tableWon: null }, 'tableWon', coopContext);
    expectProblem({ ...validCoop, tableWon: 'yes' }, 'tableWon', coopContext);
  });

  test('a competitive result has no table win', () => {
    expectProblem({ ...valid, tableWon: true }, 'tableWon');
  });
});

describe('scores', () => {
  test.each([[NaN], [Infinity], [1.5], ['80'], [undefined]])('refuses an overall total of %p', (total) => {
    expectProblem({ ...valid, players: [{ ...user('r'), total }] }, 'scores');
  });

  test('refuses category points in overall mode', () => {
    expectProblem({ ...valid, players: [user('r', { points: { birds: 1, eggs: 1 } })] }, 'scores');
  });

  test.each<[string, unknown]>([
    ['a blank category', { birds: 1, eggs: null }],
    ['a missing category', { birds: 1 }],
    ['a category the ruleset does not have', { birds: 1, eggs: 1, dragons: 99 }],
    ['points that are not whole', { birds: 1, eggs: 0.5 }],
    ['points sent as text', { birds: 1, eggs: '2' }],
    ['no points at all', null],
  ])('refuses %s in category mode', (_name, points) => {
    expectProblem({ ...validCategory, players: [{ ...user('r'), points }] }, 'scores');
  });

  test('refuses a total sent by the client in category mode', () => {
    expectProblem(
      { ...validCategory, players: [user('r', { points: { birds: 1, eggs: 1 }, total: 999 })] },
      'scores',
    );
  });

  test('refuses category mode when the ruleset has no categories', () => {
    const input = { ...validCategory, players: [user('r', { points: {} })] };
    expectProblem(input, 'scores', { ...context, ruleset: { ...ruleset, categories: [] } });
  });
});
