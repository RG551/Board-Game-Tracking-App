import type { PlayerScores, Ruleset, ScoreMode, ScoreOutcome } from './types';

/**
 * Adds up scores and suggests finishing places (spec F5).
 *
 * - Returns one entry per player, in the order given.
 * - Category mode: the total is the sum of the player's points. A blank or missing
 *   category, or one the ruleset does not have, is a problem with field 'scores'.
 *   Never read a blank as 0.
 * - Overall mode: the total is passed through, and may be null.
 * - Places are suggested only for a competitive ruleset with a winner rule, and
 *   only when every player has a total. Otherwise every suggestedPlace is null.
 * - A place is 1 plus the number of players who did better, so a tie for first
 *   gives 1, 1, 3.
 * - Do not change `players`.
 */
export function scoreResult(
  ruleset: Ruleset,
  mode: ScoreMode,
  players: PlayerScores[],
): ScoreOutcome {
  throw new Error('TODO(R): write scoreResult');
}
