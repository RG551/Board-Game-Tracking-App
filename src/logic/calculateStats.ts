import type { HistoryEntry, Stats, TitleStats } from './types';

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
export function calculateStats(results: HistoryEntry[]): Stats 
{
  // Hashmap to store all TitleStats to keep calculating stats O(n)
  const titles = new Map<string, TitleStats>();

  const titleArray: TitleStats[] = [];
  const stats: Stats = {
    played: 0,
    wins: 0,
    winRate: null,
    currentStreak: 0,
    byTitle: titleArray
  }

  // Loop through results to calculate stats
  for (const result of results) {
    // Check that this player and one other player have confirmed the result
    if (result.state === 'confirmed') {
      if (!result.otherStates.some((h) => h === 'confirmed') && result.otherStates.length > 0) {
        continue;
      }
      // Set up variables for each result
      const id = result.titleId;
      // Number to simplify logic later on with adding
      let isWin = 0;
      if (result.outcome.type === 'competitive' && result.outcome.place === 1) {
        isWin = 1;
      } else if (result.outcome.type === 'cooperative' && result.outcome.won === true) {
        isWin = 1;
      }

      if (!titles.has(id)) {
        // if titleId not found in titles, then add it
        const newTitle = {
          titleId: id,
          titleName: result.titleName,
          played: 0,
          wins: 0,
          winRate: 0
        }
        titles.set(id, newTitle);
        stats.byTitle.push(newTitle);
      }
      // Change title's stats
      const title = titles.get(id);
      if (typeof title !== 'undefined') {
        title.played++;
        title.wins += isWin;
        title.winRate = title.wins / title.played;
      }
      

      // Change overall stats
      stats.played++;
      stats.wins += isWin;
      stats.winRate = stats.wins / stats.played;
      if (isWin) {
        stats.currentStreak++;
      } else {
        stats.currentStreak = 0;
      }
    }
  }

  return stats;
}
