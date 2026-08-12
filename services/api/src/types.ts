export type Language = "python" | "c" | "ocaml";
export type LevelFilter = "pre_bac" | "post_bac" | "bac_nsi" | "all";
export type GameMode = "normal" | "best_of_5" | "panic" | "buggy_code" | "sudden_death" | "hyper_rush" | "battle_royale" | "team_2v2" | "king_of_hill" | "duel_1v1" | "optimization" | "duel_streak";
export type TestCase = { input: string; output: string; hidden?: boolean };
export type Problem = {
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
  tests: TestCase[];
  starterCode?: Partial<Record<Language, string>>;
  solutionPython: string;
  botDelay: number;
  isBuggyCode?: boolean;
  buggyCode?: Partial<Record<Language, string>>;
};

export type PublicProblem = Omit<Problem, "tests" | "solutionPython" | "botDelay"> & { visibleTests: TestCase[] };

export type Player = {
  id: string;
  socketId?: string;
  userId?: string;
  name: string;
  ready: boolean;
  isBot?: boolean;
  solved?: boolean;
  rank?: number;
  score: number;
  team?: "A" | "B";
  lp?: number;
  launchRequested?: boolean;
  preferredLevel?: LevelFilter;
  submittedOnce?: boolean;
  code?: string;
  language?: Language;
  complexityScore?: number;
  finishedAt?: number;
};
