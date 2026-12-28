import type { HistoryEntry, Stats } from './types';

/**
 * Works out one player's stats (spec F7 and F9).
 *
 * - `results` is ordered oldest first.
 * - A result counts only if this player confirmed it, and at least one other
 *   player with an account did too. With no other account players, it counts
 *   on this player's word.
 * - Place 1 is a win, tied or not. So is a cooperative result the table won.
 * - The streak is the number of wins in a row, ending at the newest counted result.
 * - `byTitle` groups by title id, because two titles can share a name. Any order.
 * - Do not change `results`.
 */
export function calculateStats(results: HistoryEntry[]): Stats {
  throw new Error('TODO(R): write calculateStats');
}
