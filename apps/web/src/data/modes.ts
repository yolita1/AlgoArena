import type { GameMode, LevelFilter } from "../types";

export const MODE_CARDS: Array<{
  id: GameMode;
  name: string;
  glyph: string;
  description: string;
  detail: string;
}> = [
  { id: "normal", name: "Standard", glyph: "01", description: "Le duel classique.", detail: "14 min  1 manche" },
  { id: "duel_1v1", name: "Duel 1v1", glyph: "02", description: "Face à face, sans bruit autour.", detail: "2 joueurs" },
  { id: "panic", name: "Panique !", glyph: "03", description: "Réfléchir vite, coder juste.", detail: "30 s  une seule idée" },
  { id: "best_of_5", name: "5 Manches", glyph: "04", description: "La régularité gagne.", detail: "jusqu'à 5 manches" },
  { id: "buggy_code", name: "Trouve le Bug", glyph: "05", description: "Le code existe déjà. Il ment quelque part.", detail: "code préchargé" },
  { id: "sudden_death", name: "Mort Subite", glyph: "06", description: "Une soumission. Pas de seconde chance.", detail: "1 tentative" },
  { id: "hyper_rush", name: "Sprint", glyph: "07", description: "Trois manches courtes.", detail: "3 manches rapides" },
  { id: "battle_royale", name: "Battle Royale", glyph: "08", description: "Jusqu'à dix joueurs. Un seul sommet.", detail: "2 à 10 joueurs" },
  { id: "team_2v2", name: "2 contre 2", glyph: "09", description: "Deux binômes, un score commun.", detail: "4 joueurs" },
  { id: "king_of_hill", name: "Sur le Trône", glyph: "10", description: "Le champion tient sa place.", detail: "duel continu" },
  { id: "optimization", name: "Au Plus Malin", glyph: "11", description: "Une solution correcte ne suffit pas.", detail: "complexité estimée" },
  { id: "duel_streak", name: "Série de Duels", glyph: "12", description: "Best of 3 nerveux.", detail: "3 manches" }
];

export const LEVELS: Array<{ id: LevelFilter; name: string; description: string }> = [
  { id: "pre_bac", name: "Lycée", description: "Fondamentaux d'algorithmique" },
  { id: "bac_nsi", name: "Bac NSI", description: "Python  niveau programme NSI" },
  { id: "post_bac", name: "Prépa Sup/Spé", description: "Structures, graphes, complexité" },
  { id: "all", name: "Tous", description: "Mélange complet" }
];

export const categoryLabel = (category: string) => ({
  math: "Mathématiques",
  strings: "Chaînes",
  arrays: "Tableaux",
  sorting: "Tri",
  search: "Recherche",
  graphs: "Graphes",
  trees: "Arbres",
  dynamic_programming: "Prog. dynamique",
  data_structures: "Structures de données",
  dictionaries: "Dictionnaires",
  prefix_sums: "Sommes préfixes",
  two_pointers: "Deux pointeurs",
  recursion: "Récursivité",
  stack: "Pile",
  stacks: "Piles",
  queue: "File",
  deque: "File double",
  sets: "Ensembles",
  matrices: "Matrices",
  geometry: "Géométrie",
  bitwise: "Bits",
  number_theory: "Arithmétique",
  sliding_window: "Fenêtre glissante",
  simulation: "Simulation",
  greedy: "Glouton",
  other: "Divers"
}[category] ?? category);

export const levelLabel = (level: LevelFilter) => ({
  pre_bac: "Lycée",
  post_bac: "Prépa Sup/Spé",
  bac_nsi: "Bac NSI",
  all: "Tous"
}[level]);
