import type { ValidationContext, ValidationOutcome } from './types';

/**
 * Checks a result sent by a client before the server saves it (spec F5).
 *
 * `input` can be anything at all, because an attacker will not use our app.
 * Return problems for bad input. Never throw.
 *
 * On success, `value` holds only the fields in NewResult. Build a new object
 * instead of returning `input`, so extra fields a client sends are dropped.
 *
 * Problem fields:
 * - 'input': not an object, or scoreMode is not one of the two modes.
 * - 'datePlayed': not a real YYYY-MM-DD date, or after context.today.
 * - 'players': not 1 to MAX_PLAYERS players, a user who is neither the recorder
 *   nor a friend, the same user twice, or a guest name that is blank or longer
 *   than MAX_GUEST_NAME_LENGTH.
 * - 'places': competitive places must be 1 plus the number of players who did
 *   better (1, 1, 3 is fine, 1, 1, 2 is not). Cooperative places must be null.
 * - 'tableWon': true or false when cooperative, null when competitive.
 * - 'scores': scores must be whole numbers, and may be negative.
 *   Overall mode: total may be null, and points must be null.
 *   Category mode: only if the ruleset has categories. Exactly those categories,
 *   none blank, and total must be null because the server adds it up.
 */
export function validateResult(input: unknown, context: ValidationContext): ValidationOutcome {
  throw new Error('TODO(R): write validateResult');
}
