export type Language = "python" | "c" | "ocaml";
export type LevelFilter = "pre_bac" | "post_bac" | "bac_nsi" | "all";
export type GameMode =
  | "normal"
  | "best_of_5"
  | "panic"
  | "buggy_code"
  | "sudden_death"
  | "hyper_rush"
  | "battle_royale"
  | "team_2v2"
  | "king_of_hill"
  | "duel_1v1"
  | "optimization"
  | "duel_streak";

export type ProblemSummary = {
  id: string;
  title: string;
  description: string;
  inputSpec: string;
  outputSpec: string;
  constraints: string;
  exampleInput: string;
  exampleOutput: string;
  difficulty: Exclude<LevelFilter, "all">;
  category: string;
  starterCode?: Partial<Record<Language, string>>;
  buggyCode?: Partial<Record<Language, string>>;
  visibleTests?: Array<{ input: string; output: string }>;
};

export type ProblemProposal = {
  title: string;
  description: string;
  inputSpec: string;
  outputSpec: string;
  constraints: string;
  exampleInput: string;
  exampleOutput: string;
  difficulty: Exclude<LevelFilter, "all">;
  category: string;
  solutionPython: string;
  tests: Array<{ input: string; output: string }>;
};

export type ProblemSubmission = {
  id: string;
  userId: string;
  username: string;
  status: "pending" | "approved" | "rejected";
  problem: ProblemSummary;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
};

export type Player = {
  id: string;
  name: string;
  avatar?: string;
  ready?: boolean;
  solved?: boolean;
  rank?: number;
  score?: number;
  isBot?: boolean;
  team?: "A" | "B";
  lp?: number;
  launchRequested?: boolean;
};

export type LobbyState = {
  roomId: string;
  mode: GameMode;
  levelFilter: LevelFilter;
  players: Player[];
  countdown?: number;
  matchmakingEndsAt?: number;
  botsFilled?: boolean;
  privateRoom?: boolean;
  hostPlayerId?: string;
  state: "lobby" | "countdown" | "playing" | "finished";
};

export type GameStartPayload = {
  problem: ProblemSummary;
  players: Player[];
  startTime: number;
  durationSeconds: number;
  mode: GameMode;
  round: number;
  totalRounds: number;
};

export type RunResult = {
  results: Array<{ i: number; passed: boolean; stdout: string; stderr: string; timedOut: boolean }>;
  totalTests: number;
  passedTests: number;
  timeMs: number;
  error?: string;
};

export type SubmitResult = RunResult & {
  passed: boolean;
  rank?: number;
  pointsEarned?: number;
  error?: string;
  complexity?: string;
};

export type GameEndPayload = {
  players: Player[];
  codes: Record<string, { code: string; language: Language }>;
  round: number;
  totalRounds: number;
  modeOver: boolean;
  rated?: boolean;
};

export type ChatMessage = {
  id: string;
  socketId: string;
  name: string;
  text: string;
  timestamp: number;
};

export type User = {
  id: string;
  username: string;
  email?: string;
  totalLp: number;
  weeklyLp: number;
  peakLp: number;
  ratingGames: number;
  gamesPlayed: number;
  gamesWon: number;
  streak: number;
  level: "pre_bac" | "post_bac";
  institution?: string;
};

export type InstitutionRanking = {
  institution: string;
  score: number;
  players: number;
  averageLp: number;
  wins: number;
};
