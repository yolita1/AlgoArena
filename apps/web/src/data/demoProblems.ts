import type { ProblemSummary } from "../types";

export const DEMO_PROBLEMS: ProblemSummary[] = [
  {
    id: "somme_tableau",
    title: "Somme d'un tableau",
    description: "On te donne une suite d'entiers. Calcule la somme de tous ses termes.",
    inputSpec: "Première ligne : n. Deuxième ligne : n entiers.",
    outputSpec: "Un entier : la somme.",
    constraints: "1 ≤ n ≤ 100000",
    exampleInput: "5\n3 -1 7 2 4",
    exampleOutput: "15",
    difficulty: "pre_bac",
    category: "math"
  },
  {
    id: "recherche_dichotomique",
    title: "Recherche dichotomique",
    description: "Un tableau est trié. Retrouve la position d'une valeur sans tout parcourir.",
    inputSpec: "n, puis le tableau trié, puis la valeur x.",
    outputSpec: "Indice de x, ou -1 si x est absent.",
    constraints: "1 ≤ n ≤ 200000",
    exampleInput: "6\n1 4 7 9 15 22\n9",
    exampleOutput: "3",
    difficulty: "bac_nsi",
    category: "search"
  },
  {
    id: "parentheses_equilibrees",
    title: "Parenthèses équilibrées",
    description: "Décide si une expression ne contenant que (), [] et {} est correctement imbriquée.",
    inputSpec: "Une chaîne sans espaces.",
    outputSpec: "OUI ou NON.",
    constraints: "Longueur ≤ 200000",
    exampleInput: "{[()()]}",
    exampleOutput: "OUI",
    difficulty: "post_bac",
    category: "stacks"
  },
  {
    id: "dijkstra",
    title: "Dijkstra, plus court chemin",
    description: "Dans un graphe pondéré à poids positifs, calcule la distance minimale entre deux sommets.",
    inputSpec: "n m s t, puis m arêtes u v w.",
    outputSpec: "Distance minimale, ou -1 si t est inaccessible.",
    constraints: "1 ≤ n ≤ 100000",
    exampleInput: "4 4 1 4\n1 2 2\n2 4 4\n1 3 7\n3 4 1",
    exampleOutput: "6",
    difficulty: "post_bac",
    category: "graphs"
  },
  {
    id: "tri_fusion_inversions",
    title: "Tri fusion, compter les inversions",
    description: "Compte les couples (i, j) avec i < j mais a[i] > a[j]. Un tri fusion permet d'éviter le temps quadratique.",
    inputSpec: "n puis n entiers.",
    outputSpec: "Le nombre d'inversions.",
    constraints: "1 ≤ n ≤ 200000",
    exampleInput: "5\n2 4 1 3 5",
    exampleOutput: "3",
    difficulty: "post_bac",
    category: "sorting"
  },
  {
    id: "bug_recherche_binaire",
    title: "Corrige la recherche binaire",
    description: "Une recherche dichotomique presque correcte échoue sur certains cas limites. Repère l'erreur et corrige-la.",
    inputSpec: "n, tableau trié, x.",
    outputSpec: "Indice de x, ou -1.",
    constraints: "1 ≤ n ≤ 100000",
    exampleInput: "5\n1 3 5 7 9\n9",
    exampleOutput: "4",
    difficulty: "pre_bac",
    category: "search"
  }
];
