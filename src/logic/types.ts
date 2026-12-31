// Shapes shared by the scoring and stats functions. See docs/spec.md, sections 5 and 7.

export type GameType = 'competitive' | 'cooperative';
export type WinnerRule = 'highest' | 'lowest' | 'none';
export type ScoreMode = 'overall' | 'category';
export type PlayerState = 'waiting' | 'confirmed' | 'declined';

export type ScoreCategory = { id: string; name: string };

export type Ruleset = {
  type: GameType;
  winnerRule: WinnerRule;
  categories: ScoreCategory[];
};

/** Something wrong with the input. `field` says where, `message` is for the person. */
export type Problem = {
  field: 'input' | 'datePlayed' | 'players' | 'places' | 'tableWon' | 'scores';
  message: string;
};

// ---- calculateStats ----

export type Outcome =
  | { type: 'competitive'; place: number }
  | { type: 'cooperative'; won: boolean };

/** One result, seen from the player whose stats we want. */
export type HistoryEntry = {
  titleId: string;
  titleName: string;
  outcome: Outcome;
  /** That player's own state. */
  state: PlayerState;
  /** States of the other players who have accounts. Empty for solo or guests only. */
  otherStates: PlayerState[];
};

export type TitleStats = {
  titleId: string;
  titleName: string;
  played: number;
  wins: number;
  /** From 0 to 1, so 0.75 means 75%. */
  winRate: number;
};

export type Stats = {
  played: number;
  wins: number;
  /** From 0 to 1, or null when no results count. The screen then shows "No results yet". */
  winRate: number | null;
  currentStreak: number;
  byTitle: TitleStats[];
};

// ---- scoreResult ----

export type PlayerScores = {
  /** Used in overall mode. null means left blank, which is not the same as 0. */
  total: number | null;
  /** Used in category mode: category id to points. null in overall mode. */
  points: Record<string, number | null> | null;
};

export type ScoredPlayer = {
  total: number | null;
  suggestedPlace: number | null;
};

export type ScoreOutcome =
  | { ok: true; players: ScoredPlayer[] }
  | { ok: false; problems: Problem[] };

// ---- validateResult ----

export type PlayerRef =
  | { kind: 'user'; userId: string }
  | { kind: 'guest'; name: string };

export type NewResultPlayer = PlayerScores & {
  ref: PlayerRef;
  /** Competitive only. null in a cooperative result. */
  place: number | null;
};

export type NewResult = {
  /** YYYY-MM-DD */
  datePlayed: string;
  scoreMode: ScoreMode;
  /** Cooperative only. null in a competitive result. */
  tableWon: boolean | null;
  players: NewResultPlayer[];
};

/** Facts the server looks up itself. None of this may come from the client. */
export type ValidationContext = {
  ruleset: Ruleset;
  /** YYYY-MM-DD */
  today: string;
  recorderId: string;
  /** Accepted friends of the recorder. */
  friendIds: string[];
};

export type ValidationOutcome =
  | { ok: true; value: NewResult }
  | { ok: false; problems: Problem[] };

export const MAX_PLAYERS = 12;
export const MAX_GUEST_NAME_LENGTH = 40;
