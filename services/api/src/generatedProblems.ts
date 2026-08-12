import type { Problem } from "./types.js";

const pyStarter = "def main():\n    # lis stdin puis affiche la réponse\n    pass\n\nif __name__ == '__main__':\n    main()\n";
const cStarter = "#include <stdio.h>\n\nint main(void) {\n    return 0;\n}\n";
const mlStarter = "let () =\n  (* lis stdin puis affiche la réponse *)\n  ()\n";

function mk(problem: Omit<Problem, "starterCode">): Problem {
  return { ...problem, starterCode: { python: pyStarter, c: cStarter, ocaml: mlStarter } };
}

export const GENERATED_PROBLEMS: Problem[] = [
  mk({
  "id": "sum_even",
  "title": "Somme des valeurs paires",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Calcule la somme des valeurs paires du tableau.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "La somme des valeurs paires.",
  "constraints": "1 ≤ n ≤ 200000 ; |aᵢ| ≤ 10⁹",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split())); n=d[0]\nprint(sum(x for x in d[1:1+n] if x%2==0))\n",
  "botDelay": 20,
  "tests": [
    {
      "input": "6\n1 2 -1 3 4 0\n",
      "output": "6",
      "hidden": false
    },
    {
      "input": "5\n1 3 5 7 9\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "4\n-2 -4 3 8\n",
      "output": "2",
      "hidden": true
    }
  ],
  "exampleInput": "6\n1 2 -1 3 4 0",
  "exampleOutput": "6"
}),
  mk({
  "id": "count_above",
  "title": "Au-dessus du seuil",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Compte les éléments strictement supérieurs à une valeur k.",
  "inputSpec": "n k puis n entiers.",
  "outputSpec": "Le nombre de valeurs strictement supérieures à k.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,k=d[:2]\nprint(sum(x>k for x in d[2:2+n]))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "6 3\n1 3 4 7 -1 10\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "4 0\n-1 0 1 2\n",
      "output": "2",
      "hidden": true
    },
    {
      "input": "3 10\n1 2 3\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "6 3\n1 3 4 7 -1 10",
  "exampleOutput": "3"
}),
  mk({
  "id": "range_sum_simple",
  "title": "Somme sur un intervalle",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Calcule la somme des éléments d’indices l à r inclus.",
  "inputSpec": "n l r puis n entiers.",
  "outputSpec": "La somme demandée.",
  "constraints": "0 ≤ l ≤ r < n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,l,r=d[:3];a=d[3:3+n]\nprint(sum(a[l:r+1]))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "6 1 4\n5 -2 7 3 1 9\n",
      "output": "9",
      "hidden": false
    },
    {
      "input": "4 0 0\n8 2 3 4\n",
      "output": "8",
      "hidden": true
    },
    {
      "input": "5 2 4\n1 1 1 1 1\n",
      "output": "3",
      "hidden": true
    }
  ],
  "exampleInput": "6 1 4\n5 -2 7 3 1 9",
  "exampleOutput": "9"
}),
  mk({
  "id": "digit_sum",
  "title": "Somme des chiffres",
  "difficulty": "pre_bac",
  "category": "math",
  "description": "Additionne les chiffres décimaux d’un entier.",
  "inputSpec": "Un entier n.",
  "outputSpec": "La somme de ses chiffres.",
  "constraints": "0 ≤ n ≤ 10¹⁸",
  "solutionPython": "s=input().strip().lstrip('-')\nprint(sum(map(int,s)))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "57209\n",
      "output": "23",
      "hidden": false
    },
    {
      "input": "0\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "999999999999999999\n",
      "output": "162",
      "hidden": true
    }
  ],
  "exampleInput": "57209",
  "exampleOutput": "23"
}),
  mk({
  "id": "arith_term",
  "title": "Terme d’une suite arithmétique",
  "difficulty": "pre_bac",
  "category": "math",
  "description": "À partir du premier terme a, de la raison d et du rang n (rang 0 pour a), calcule uₙ.",
  "inputSpec": "a d n.",
  "outputSpec": "uₙ.",
  "constraints": "|a|,|d| ≤ 10⁹ ; 0 ≤ n ≤ 10⁹",
  "solutionPython": "a,d,n=map(int,input().split()); print(a+n*d)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3 5 7\n",
      "output": "38",
      "hidden": false
    },
    {
      "input": "10 -2 4\n",
      "output": "2",
      "hidden": true
    },
    {
      "input": "0 9 0\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "3 5 7",
  "exampleOutput": "38"
}),
  mk({
  "id": "lcm_pair",
  "title": "PPCM",
  "difficulty": "pre_bac",
  "category": "math",
  "description": "Calcule le plus petit commun multiple de deux entiers positifs.",
  "inputSpec": "Deux entiers a b.",
  "outputSpec": "ppcm(a,b).",
  "constraints": "1 ≤ a,b ≤ 10⁹",
  "solutionPython": "import math\na,b=map(int,input().split());print(a//math.gcd(a,b)*b)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "12 18\n",
      "output": "36",
      "hidden": false
    },
    {
      "input": "7 13\n",
      "output": "91",
      "hidden": true
    },
    {
      "input": "24 36\n",
      "output": "72",
      "hidden": true
    }
  ],
  "exampleInput": "12 18",
  "exampleOutput": "36"
}),
  mk({
  "id": "rotate_right",
  "title": "Rotation circulaire",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Fais tourner le tableau de k positions vers la droite.",
  "inputSpec": "n k puis n entiers.",
  "outputSpec": "Le tableau après rotation.",
  "constraints": "1 ≤ n ≤ 200000 ; 0 ≤ k ≤ 10⁹",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,k=d[:2];a=d[2:2+n];k%=n\nprint(*(a[-k:]+a[:-k] if k else a))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5 2\n1 2 3 4 5\n",
      "output": "4 5 1 2 3",
      "hidden": false
    },
    {
      "input": "4 0\n9 8 7 6\n",
      "output": "9 8 7 6",
      "hidden": true
    },
    {
      "input": "3 10\n1 2 3\n",
      "output": "3 1 2",
      "hidden": true
    }
  ],
  "exampleInput": "5 2\n1 2 3 4 5",
  "exampleOutput": "4 5 1 2 3"
}),
  mk({
  "id": "second_distinct",
  "title": "Deuxième maximum distinct",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Trouve la deuxième plus grande valeur distincte.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "La deuxième plus grande valeur distincte, ou IMPOSSIBLE.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=set(d[1:1+d[0]])\nif len(a)<2: print('IMPOSSIBLE')\nelse: a.remove(max(a));print(max(a))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "6\n4 9 9 2 7 7\n",
      "output": "7",
      "hidden": false
    },
    {
      "input": "4\n5 5 5 5\n",
      "output": "IMPOSSIBLE",
      "hidden": true
    },
    {
      "input": "5\n-3 -9 -1 -1 -2\n",
      "output": "-2",
      "hidden": true
    }
  ],
  "exampleInput": "6\n4 9 9 2 7 7",
  "exampleOutput": "7"
}),
  mk({
  "id": "sign_counts",
  "title": "Positifs, négatifs, zéros",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Compte séparément les valeurs positives, négatives et nulles.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "Trois entiers : positifs négatifs zéros.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]]\nprint(sum(x>0 for x in a),sum(x<0 for x in a),sum(x==0 for x in a))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "7\n-2 0 4 5 0 -1 3\n",
      "output": "3 2 2",
      "hidden": false
    },
    {
      "input": "3\n0 0 0\n",
      "output": "0 0 3",
      "hidden": true
    },
    {
      "input": "4\n-1 -2 -3 -4\n",
      "output": "0 4 0",
      "hidden": true
    }
  ],
  "exampleInput": "7\n-2 0 4 5 0 -1 3",
  "exampleOutput": "3 2 2"
}),
  mk({
  "id": "integer_mean",
  "title": "Moyenne entière",
  "difficulty": "pre_bac",
  "category": "math",
  "description": "Calcule la partie entière par défaut de la moyenne des valeurs.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "⌊somme/n⌋.",
  "constraints": "1 ≤ n ≤ 200000 ; |aᵢ| ≤ 10⁹",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n]\nprint(sum(a)//n)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "4\n2 5 8 9\n",
      "output": "6",
      "hidden": false
    },
    {
      "input": "3\n-2 -2 -1\n",
      "output": "-2",
      "hidden": true
    },
    {
      "input": "1\n42\n",
      "output": "42",
      "hidden": true
    }
  ],
  "exampleInput": "4\n2 5 8 9",
  "exampleOutput": "6"
}),
  mk({
  "id": "count_vowels",
  "title": "Compter les voyelles",
  "difficulty": "pre_bac",
  "category": "strings",
  "description": "Compte les voyelles a, e, i, o, u, y sans distinguer majuscules et minuscules.",
  "inputSpec": "Une ligne de texte.",
  "outputSpec": "Le nombre de voyelles.",
  "constraints": "Longueur ≤ 200000",
  "solutionPython": "s=input().lower();print(sum(c in 'aeiouy' for c in s))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "Algorithmique\n",
      "output": "6",
      "hidden": false
    },
    {
      "input": "rhythme\n",
      "output": "2",
      "hidden": true
    },
    {
      "input": "BCDFG\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "Algorithmique",
  "exampleOutput": "6"
}),
  mk({
  "id": "caesar_shift",
  "title": "Décalage de César",
  "difficulty": "pre_bac",
  "category": "strings",
  "description": "Décale chaque lettre minuscule de k positions dans l’alphabet, avec retour circulaire.",
  "inputSpec": "k puis une chaîne de lettres minuscules.",
  "outputSpec": "La chaîne décalée.",
  "constraints": "0 ≤ k ≤ 10⁹ ; longueur ≤ 200000",
  "solutionPython": "import sys\nlines=sys.stdin.read().splitlines();k=int(lines[0])%26;s=lines[1].strip()\nprint(''.join(chr((ord(c)-97+k)%26+97) for c in s))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3\nxyzabc\n",
      "output": "abcdef",
      "hidden": false
    },
    {
      "input": "0\npython\n",
      "output": "python",
      "hidden": true
    },
    {
      "input": "25\nbca\n",
      "output": "abz",
      "hidden": true
    }
  ],
  "exampleInput": "3\nxyzabc",
  "exampleOutput": "abcdef"
}),
  mk({
  "id": "hamming",
  "title": "Distance de Hamming",
  "difficulty": "pre_bac",
  "category": "strings",
  "description": "Compte les positions où deux chaînes de même longueur diffèrent.",
  "inputSpec": "Deux lignes de même longueur.",
  "outputSpec": "Le nombre de positions différentes.",
  "constraints": "Longueur ≤ 200000",
  "solutionPython": "a=input().rstrip('\\n');b=input().rstrip('\\n');print(sum(x!=y for x,y in zip(a,b)))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "algorithme\nalgoxithme\n",
      "output": "1",
      "hidden": false
    },
    {
      "input": "aaaa\nbbbb\n",
      "output": "4",
      "hidden": true
    },
    {
      "input": "abc\nabc\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "algorithme\nalgoxithme",
  "exampleOutput": "1"
}),
  mk({
  "id": "prefix_max",
  "title": "Records successifs",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Compte combien de valeurs battent strictement toutes les valeurs précédentes. Le premier élément est un record.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "Le nombre de records.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]];m=None;c=0\nfor x in a:\n if m is None or x>m:c+=1;m=x\nprint(c)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "7\n3 2 5 5 8 1 10\n",
      "output": "4",
      "hidden": false
    },
    {
      "input": "4\n9 8 7 6\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "5\n1 2 3 4 5\n",
      "output": "5",
      "hidden": true
    }
  ],
  "exampleInput": "7\n3 2 5 5 8 1 10",
  "exampleOutput": "4"
}),
  mk({
  "id": "transitions",
  "title": "Changements de valeur",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Compte le nombre de fois où deux éléments consécutifs sont différents.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "Le nombre de changements.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]]\nprint(sum(a[i]!=a[i-1] for i in range(1,len(a))))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "8\n1 1 2 2 2 3 1 1\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "1\n5\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "5\n7 7 7 7 7\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "8\n1 1 2 2 2 3 1 1",
  "exampleOutput": "3"
}),
  mk({
  "id": "longest_run",
  "title": "Plus longue série constante",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Trouve la longueur maximale d’un bloc de valeurs identiques consécutives.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "La longueur du plus long bloc.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]];best=cur=1\nfor i in range(1,len(a)):\n cur=cur+1 if a[i]==a[i-1] else 1;best=max(best,cur)\nprint(best)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "9\n1 1 2 2 2 3 3 3 3\n",
      "output": "4",
      "hidden": false
    },
    {
      "input": "1\n4\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "6\n1 2 3 4 5 6\n",
      "output": "1",
      "hidden": true
    }
  ],
  "exampleInput": "9\n1 1 2 2 2 3 3 3 3",
  "exampleOutput": "4"
}),
  mk({
  "id": "missing_0n",
  "title": "Nombre manquant",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Le tableau contient n valeurs distinctes choisies parmi 0,1,…,n. Retrouve l’unique valeur absente.",
  "inputSpec": "n puis n entiers distincts.",
  "outputSpec": "La valeur manquante.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];print(n*(n+1)//2-sum(d[1:1+n]))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n0 1 2 4 5\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "3\n1 2 3\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "4\n0 1 2 3\n",
      "output": "4",
      "hidden": true
    }
  ],
  "exampleInput": "5\n0 1 2 4 5",
  "exampleOutput": "3"
}),
  mk({
  "id": "intersection_size",
  "title": "Intersection de deux ensembles",
  "difficulty": "pre_bac",
  "category": "sets",
  "description": "Compte combien de valeurs distinctes apparaissent dans les deux listes.",
  "inputSpec": "n m puis n entiers puis m entiers.",
  "outputSpec": "La taille de l’intersection.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[:2];a=set(d[2:2+n]);b=set(d[2+n:2+n+m]);print(len(a&b))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5 4\n1 2 2 3 7\n2 4 7 7\n",
      "output": "2",
      "hidden": false
    },
    {
      "input": "3 3\n1 2 3\n4 5 6\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "4 2\n1 1 1 2\n1 2\n",
      "output": "2",
      "hidden": true
    }
  ],
  "exampleInput": "5 4\n1 2 2 3 7\n2 4 7 7",
  "exampleOutput": "2"
}),
  mk({
  "id": "union_size",
  "title": "Union de deux ensembles",
  "difficulty": "pre_bac",
  "category": "sets",
  "description": "Compte le nombre de valeurs distinctes présentes dans au moins une des deux listes.",
  "inputSpec": "n m puis deux listes.",
  "outputSpec": "La taille de l’union.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[:2];a=set(d[2:2+n]);b=set(d[2+n:2+n+m]);print(len(a|b))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "4 4\n1 2 2 5\n2 3 5 8\n",
      "output": "5",
      "hidden": false
    },
    {
      "input": "2 2\n1 1\n1 1\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "3 0\n4 5 6\n",
      "output": "3",
      "hidden": true
    }
  ],
  "exampleInput": "4 4\n1 2 2 5\n2 3 5 8",
  "exampleOutput": "5"
}),
  mk({
  "id": "median_sorted",
  "title": "Médiane d’une liste triée",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Le tableau est trié et sa taille est impaire. Donne sa médiane.",
  "inputSpec": "n impair puis n entiers triés.",
  "outputSpec": "La valeur médiane.",
  "constraints": "1 ≤ n ≤ 200001",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];print(a[n//2])\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n1 3 4 8 10\n",
      "output": "4",
      "hidden": false
    },
    {
      "input": "1\n-7\n",
      "output": "-7",
      "hidden": true
    },
    {
      "input": "7\n0 0 1 1 2 4 9\n",
      "output": "1",
      "hidden": true
    }
  ],
  "exampleInput": "5\n1 3 4 8 10",
  "exampleOutput": "4"
}),
  mk({
  "id": "adjacent_gap_sum",
  "title": "Somme des écarts voisins",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Additionne les valeurs absolues des différences entre éléments consécutifs.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "La somme des écarts absolus voisins.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]];print(sum(abs(a[i]-a[i-1]) for i in range(1,len(a))))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n1 4 2 9 9\n",
      "output": "12",
      "hidden": false
    },
    {
      "input": "1\n8\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "4\n-3 3 -3 3\n",
      "output": "18",
      "hidden": true
    }
  ],
  "exampleInput": "5\n1 4 2 9 9",
  "exampleOutput": "12"
}),
  mk({
  "id": "matrix_trace",
  "title": "Trace d’une matrice",
  "difficulty": "pre_bac",
  "category": "matrices",
  "description": "Calcule la somme de la diagonale principale d’une matrice carrée.",
  "inputSpec": "n puis n lignes de n entiers.",
  "outputSpec": "La trace.",
  "constraints": "1 ≤ n ≤ 500",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:];print(sum(a[i*n+i] for i in range(n)))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3\n1 2 3\n4 5 6\n7 8 9\n",
      "output": "15",
      "hidden": false
    },
    {
      "input": "1\n-4\n",
      "output": "-4",
      "hidden": true
    },
    {
      "input": "2\n1 7\n8 2\n",
      "output": "3",
      "hidden": true
    }
  ],
  "exampleInput": "3\n1 2 3\n4 5 6\n7 8 9",
  "exampleOutput": "15"
}),
  mk({
  "id": "secondary_diag",
  "title": "Diagonale secondaire",
  "difficulty": "pre_bac",
  "category": "matrices",
  "description": "Calcule la somme de la diagonale secondaire d’une matrice carrée.",
  "inputSpec": "n puis la matrice.",
  "outputSpec": "La somme demandée.",
  "constraints": "1 ≤ n ≤ 500",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:];print(sum(a[i*n+(n-1-i)] for i in range(n)))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3\n1 2 3\n4 5 6\n7 8 9\n",
      "output": "15",
      "hidden": false
    },
    {
      "input": "2\n1 2\n3 4\n",
      "output": "5",
      "hidden": true
    },
    {
      "input": "1\n9\n",
      "output": "9",
      "hidden": true
    }
  ],
  "exampleInput": "3\n1 2 3\n4 5 6\n7 8 9",
  "exampleOutput": "15"
}),
  mk({
  "id": "count_divisors",
  "title": "Nombre de diviseurs",
  "difficulty": "pre_bac",
  "category": "math",
  "description": "Compte les diviseurs positifs de n.",
  "inputSpec": "Un entier n.",
  "outputSpec": "Le nombre de diviseurs positifs.",
  "constraints": "1 ≤ n ≤ 10¹²",
  "solutionPython": "import math\nn=int(input());r=math.isqrt(n);c=sum(2 for d in range(1,r+1) if n%d==0);c-=r*r==n;print(c)\n",
  "botDelay": 32,
  "tests": [
    {
      "input": "36\n",
      "output": "9",
      "hidden": false
    },
    {
      "input": "13\n",
      "output": "2",
      "hidden": true
    },
    {
      "input": "1\n",
      "output": "1",
      "hidden": true
    }
  ],
  "exampleInput": "36",
  "exampleOutput": "9"
}),
  mk({
  "id": "is_square",
  "title": "Carré parfait",
  "difficulty": "pre_bac",
  "category": "math",
  "description": "Détermine si n est le carré d’un entier.",
  "inputSpec": "Un entier n.",
  "outputSpec": "OUI ou NON.",
  "constraints": "0 ≤ n ≤ 10¹⁸",
  "solutionPython": "import math\nn=int(input());r=math.isqrt(n);print('OUI' if r*r==n else 'NON')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "144\n",
      "output": "OUI",
      "hidden": false
    },
    {
      "input": "145\n",
      "output": "NON",
      "hidden": true
    },
    {
      "input": "0\n",
      "output": "OUI",
      "hidden": true
    }
  ],
  "exampleInput": "144",
  "exampleOutput": "OUI"
}),
  mk({
  "id": "reverse_integer",
  "title": "Entier renversé",
  "difficulty": "pre_bac",
  "category": "math",
  "description": "Inverse l’ordre des chiffres d’un entier non négatif et supprime les zéros en tête du résultat.",
  "inputSpec": "Un entier n.",
  "outputSpec": "L’entier dont les chiffres sont inversés.",
  "constraints": "0 ≤ n ≤ 10¹⁸",
  "solutionPython": "s=input().strip();print(int(s[::-1]))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "120340\n",
      "output": "43021",
      "hidden": false
    },
    {
      "input": "7\n",
      "output": "7",
      "hidden": true
    },
    {
      "input": "1000\n",
      "output": "1",
      "hidden": true
    }
  ],
  "exampleInput": "120340",
  "exampleOutput": "43021"
}),
  mk({
  "id": "factorial_zeros",
  "title": "Zéros de n!",
  "difficulty": "pre_bac",
  "category": "math",
  "description": "Compte le nombre de zéros terminaux dans l’écriture décimale de n!.",
  "inputSpec": "Un entier n.",
  "outputSpec": "Le nombre de zéros finaux de n!.",
  "constraints": "0 ≤ n ≤ 10⁹",
  "solutionPython": "n=int(input());c=0\nwhile n:\n n//=5;c+=n\nprint(c)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "25\n",
      "output": "6",
      "hidden": false
    },
    {
      "input": "4\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "100\n",
      "output": "24",
      "hidden": true
    }
  ],
  "exampleInput": "25",
  "exampleOutput": "6"
}),
  mk({
  "id": "binomial_small",
  "title": "Coefficient binomial",
  "difficulty": "pre_bac",
  "category": "math",
  "description": "Calcule le nombre de façons de choisir k objets parmi n.",
  "inputSpec": "n k.",
  "outputSpec": "C(n,k).",
  "constraints": "0 ≤ k ≤ n ≤ 60",
  "solutionPython": "import math\nn,k=map(int,input().split());print(math.comb(n,k))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5 2\n",
      "output": "10",
      "hidden": false
    },
    {
      "input": "10 0\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "20 10\n",
      "output": "184756",
      "hidden": true
    }
  ],
  "exampleInput": "5 2",
  "exampleOutput": "10"
}),
  mk({
  "id": "dot_product",
  "title": "Produit scalaire",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Calcule le produit scalaire de deux vecteurs entiers.",
  "inputSpec": "n puis deux lignes de n entiers.",
  "outputSpec": "La somme aᵢbᵢ.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];b=d[1+n:1+2*n];print(sum(x*y for x,y in zip(a,b)))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3\n1 2 3\n4 5 6\n",
      "output": "32",
      "hidden": false
    },
    {
      "input": "1\n-2\n7\n",
      "output": "-14",
      "hidden": true
    },
    {
      "input": "4\n0 1 0 1\n5 5 5 5\n",
      "output": "10",
      "hidden": true
    }
  ],
  "exampleInput": "3\n1 2 3\n4 5 6",
  "exampleOutput": "32"
}),
  mk({
  "id": "manhattan",
  "title": "Distance de Manhattan",
  "difficulty": "pre_bac",
  "category": "geometry",
  "description": "Calcule la distance de Manhattan entre deux points du plan.",
  "inputSpec": "x₁ y₁ x₂ y₂.",
  "outputSpec": "|x₁-x₂|+|y₁-y₂|.",
  "constraints": "Coordonnées entières de valeur absolue ≤ 10⁹",
  "solutionPython": "x1,y1,x2,y2=map(int,input().split());print(abs(x1-x2)+abs(y1-y2))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "1 2 5 -1\n",
      "output": "7",
      "hidden": false
    },
    {
      "input": "0 0 0 0\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "-3 -4 2 8\n",
      "output": "17",
      "hidden": true
    }
  ],
  "exampleInput": "1 2 5 -1",
  "exampleOutput": "7"
}),
  mk({
  "id": "first_drop",
  "title": "Première rupture croissante",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Trouve le premier indice i tel que aᵢ < aᵢ₋₁.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "L’indice i, ou -1 si la suite est croissante au sens large.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]]\nprint(next((i for i in range(1,len(a)) if a[i]<a[i-1]),-1))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "6\n1 2 2 5 3 8\n",
      "output": "4",
      "hidden": false
    },
    {
      "input": "4\n1 2 3 4\n",
      "output": "-1",
      "hidden": true
    },
    {
      "input": "2\n9 1\n",
      "output": "1",
      "hidden": true
    }
  ],
  "exampleInput": "6\n1 2 2 5 3 8",
  "exampleOutput": "4"
}),
  mk({
  "id": "longest_inc_run",
  "title": "Plus longue montée contiguë",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Trouve la longueur du plus long bloc contigu strictement croissant.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "La longueur maximale.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]];best=cur=1\nfor i in range(1,len(a)):\n cur=cur+1 if a[i]>a[i-1] else 1;best=max(best,cur)\nprint(best)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "8\n1 2 5 3 4 8 9 0\n",
      "output": "4",
      "hidden": false
    },
    {
      "input": "5\n5 4 3 2 1\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "4\n1 2 3 4\n",
      "output": "4",
      "hidden": true
    }
  ],
  "exampleInput": "8\n1 2 5 3 4 8 9 0",
  "exampleOutput": "4"
}),
  mk({
  "id": "closest_equal",
  "title": "Écart minimal entre doublons",
  "difficulty": "pre_bac",
  "category": "dictionaries",
  "description": "Trouve la plus petite distance d’indices entre deux occurrences d’une même valeur.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "La distance minimale, ou -1 si toutes les valeurs sont distinctes.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]];last={};best=10**18\nfor i,x in enumerate(a):\n if x in last:best=min(best,i-last[x])\n last[x]=i\nprint(-1 if best==10**18 else best)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "7\n1 2 3 1 4 2 2\n",
      "output": "1",
      "hidden": false
    },
    {
      "input": "4\n1 2 3 4\n",
      "output": "-1",
      "hidden": true
    },
    {
      "input": "5\n9 9 1 9 9\n",
      "output": "1",
      "hidden": true
    }
  ],
  "exampleInput": "7\n1 2 3 1 4 2 2",
  "exampleOutput": "1"
}),
  mk({
  "id": "temperature_jump",
  "title": "Plus forte variation",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Mesure la plus grande variation absolue entre deux relevés consécutifs.",
  "inputSpec": "n puis n températures entières.",
  "outputSpec": "La variation maximale.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]];print(max((abs(a[i]-a[i-1]) for i in range(1,len(a))),default=0))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n12 15 8 9 20\n",
      "output": "11",
      "hidden": false
    },
    {
      "input": "1\n4\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "4\n-5 5 -5 5\n",
      "output": "10",
      "hidden": true
    }
  ],
  "exampleInput": "5\n12 15 8 9 20",
  "exampleOutput": "11"
}),
  mk({
  "id": "circular_neighbor_sum",
  "title": "Voisins circulaires",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Pour chaque position, additionne ses deux voisins dans un tableau circulaire.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "n sommes, dans l’ordre.",
  "constraints": "2 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];print(*(a[(i-1)%n]+a[(i+1)%n] for i in range(n)))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n1 2 3 4 5\n",
      "output": "7 4 6 8 5",
      "hidden": false
    },
    {
      "input": "2\n7 9\n",
      "output": "18 14",
      "hidden": true
    },
    {
      "input": "3\n1 10 100\n",
      "output": "110 101 11",
      "hidden": true
    }
  ],
  "exampleInput": "5\n1 2 3 4 5",
  "exampleOutput": "7 4 6 8 5"
}),
  mk({
  "id": "xor_checksum",
  "title": "Checksum XOR",
  "difficulty": "pre_bac",
  "category": "bitwise",
  "description": "Calcule le XOR de tous les entiers du tableau.",
  "inputSpec": "n puis n entiers non négatifs.",
  "outputSpec": "Le XOR total.",
  "constraints": "1 ≤ n ≤ 200000 ; 0 ≤ aᵢ < 2³¹",
  "solutionPython": "import sys,functools,operator\nd=list(map(int,sys.stdin.read().split()));print(functools.reduce(operator.xor,d[1:1+d[0]],0))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n1 2 3 2 1\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "1\n42\n",
      "output": "42",
      "hidden": true
    },
    {
      "input": "4\n7 7 8 8\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "5\n1 2 3 2 1",
  "exampleOutput": "3"
}),
  mk({
  "id": "common_prefix",
  "title": "Préfixe commun",
  "difficulty": "pre_bac",
  "category": "strings",
  "description": "Trouve la longueur du plus long préfixe commun à deux chaînes.",
  "inputSpec": "Deux lignes.",
  "outputSpec": "La longueur du préfixe commun.",
  "constraints": "Longueurs ≤ 200000",
  "solutionPython": "a=input().rstrip('\\n');b=input().rstrip('\\n');i=0\nwhile i<min(len(a),len(b)) and a[i]==b[i]:i+=1\nprint(i)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "algorithm\nalgebra\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "abc\nabc\n",
      "output": "3",
      "hidden": true
    },
    {
      "input": "x\ny\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "algorithm\nalgebra",
  "exampleOutput": "3"
}),
  mk({
  "id": "word_lengths",
  "title": "Longueurs des mots",
  "difficulty": "pre_bac",
  "category": "strings",
  "description": "Affiche la longueur de chaque mot d’une ligne, dans l’ordre.",
  "inputSpec": "Une ligne contenant des mots séparés par des espaces.",
  "outputSpec": "Les longueurs séparées par des espaces.",
  "constraints": "Longueur de ligne ≤ 200000",
  "solutionPython": "print(*(len(w) for w in input().split()))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "algo arena code\n",
      "output": "4 5 4",
      "hidden": false
    },
    {
      "input": "a bb ccc dddd\n",
      "output": "1 2 3 4",
      "hidden": true
    },
    {
      "input": "python\n",
      "output": "6",
      "hidden": true
    }
  ],
  "exampleInput": "algo arena code",
  "exampleOutput": "4 5 4"
}),
  mk({
  "id": "mirror_pairs",
  "title": "Paires miroir",
  "difficulty": "pre_bac",
  "category": "arrays",
  "description": "Compte les indices i du premier demi-tableau tels que aᵢ = aₙ₋₁₋ᵢ.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "Le nombre de paires miroir égales.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]];print(sum(a[i]==a[-1-i] for i in range(len(a)//2)))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "6\n1 2 3 3 9 1\n",
      "output": "2",
      "hidden": false
    },
    {
      "input": "5\n1 2 3 2 1\n",
      "output": "2",
      "hidden": true
    },
    {
      "input": "4\n1 2 3 4\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "6\n1 2 3 3 9 1",
  "exampleOutput": "2"
}),
  mk({
  "id": "first_occ_bin",
  "title": "Première occurrence dichotomique",
  "difficulty": "bac_nsi",
  "category": "search",
  "description": "Dans un tableau trié avec doublons, trouve le premier indice de x en temps logarithmique.",
  "inputSpec": "n, tableau trié, puis x.",
  "outputSpec": "Le premier indice de x, ou -1.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import bisect,sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];x=d[1+n];i=bisect.bisect_left(a,x);print(i if i<n and a[i]==x else -1)\n",
  "botDelay": 32,
  "tests": [
    {
      "input": "7\n1 2 2 2 5 8 8\n2\n",
      "output": "1",
      "hidden": false
    },
    {
      "input": "4\n1 3 5 7\n4\n",
      "output": "-1",
      "hidden": true
    },
    {
      "input": "3\n9 9 9\n9\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "7\n1 2 2 2 5 8 8\n2",
  "exampleOutput": "1"
}),
  mk({
  "id": "last_occ_bin",
  "title": "Dernière occurrence dichotomique",
  "difficulty": "bac_nsi",
  "category": "search",
  "description": "Dans un tableau trié avec doublons, trouve le dernier indice de x.",
  "inputSpec": "n, tableau trié, puis x.",
  "outputSpec": "Le dernier indice de x, ou -1.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import bisect,sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];x=d[1+n];i=bisect.bisect_right(a,x)-1;print(i if i>=0 and a[i]==x else -1)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "7\n1 2 2 2 5 8 8\n2\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "4\n1 3 5 7\n4\n",
      "output": "-1",
      "hidden": true
    },
    {
      "input": "3\n9 9 9\n9\n",
      "output": "2",
      "hidden": true
    }
  ],
  "exampleInput": "7\n1 2 2 2 5 8 8\n2",
  "exampleOutput": "3"
}),
  mk({
  "id": "insert_pos",
  "title": "Position d’insertion",
  "difficulty": "bac_nsi",
  "category": "search",
  "description": "Trouve l’indice où insérer x dans un tableau trié pour conserver l’ordre, avant les valeurs égales.",
  "inputSpec": "n, tableau trié, x.",
  "outputSpec": "L’indice d’insertion.",
  "constraints": "0 ≤ n ≤ 200000",
  "solutionPython": "import bisect,sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];x=d[1+n];print(bisect.bisect_left(a,x))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n1 3 3 7 9\n3\n",
      "output": "1",
      "hidden": false
    },
    {
      "input": "4\n2 4 6 8\n10\n",
      "output": "4",
      "hidden": true
    },
    {
      "input": "0\n5\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "5\n1 3 3 7 9\n3",
  "exampleOutput": "1"
}),
  mk({
  "id": "brackets",
  "title": "Délimiteurs imbriqués",
  "difficulty": "bac_nsi",
  "category": "stack",
  "description": "Vérifie si (), [] et {} sont correctement imbriqués.",
  "inputSpec": "Une chaîne de délimiteurs.",
  "outputSpec": "OUI ou NON.",
  "constraints": "Longueur ≤ 200000",
  "solutionPython": "s=input().strip();st=[];pairs={')':'(',']':'[','}':'{'}\nfor c in s:\n if c in '([{':st.append(c)\n elif not st or st.pop()!=pairs[c]:print('NON');break\nelse:print('OUI' if not st else 'NON')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "([]{})\n",
      "output": "OUI",
      "hidden": false
    },
    {
      "input": "([)]\n",
      "output": "NON",
      "hidden": true
    },
    {
      "input": "((()))[]\n",
      "output": "OUI",
      "hidden": true
    }
  ],
  "exampleInput": "([]{})",
  "exampleOutput": "OUI"
}),
  mk({
  "id": "postfix_eval",
  "title": "Évaluation postfixée",
  "difficulty": "bac_nsi",
  "category": "stack",
  "description": "Évalue une expression postfixée contenant des entiers et les opérateurs +, -, *.",
  "inputSpec": "Une ligne de jetons séparés par des espaces.",
  "outputSpec": "La valeur entière.",
  "constraints": "Expression valide ; ≤ 100000 jetons",
  "solutionPython": "st=[]\nfor t in input().split():\n if t.lstrip('-').isdigit():st.append(int(t))\n else:\n  b=st.pop();a=st.pop();st.append(a+b if t=='+' else a-b if t=='-' else a*b)\nprint(st[-1])\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3 4 + 2 *\n",
      "output": "14",
      "hidden": false
    },
    {
      "input": "10 2 3 * -\n",
      "output": "4",
      "hidden": true
    },
    {
      "input": "5 -2 * 7 +\n",
      "output": "-3",
      "hidden": true
    }
  ],
  "exampleInput": "3 4 + 2 *",
  "exampleOutput": "14"
}),
  mk({
  "id": "queue_ops",
  "title": "File FIFO",
  "difficulty": "bac_nsi",
  "category": "queue",
  "description": "Simule une file avec PUSH x, POP et FRONT. Pour POP vide ou FRONT vide, affiche EMPTY.",
  "inputSpec": "q puis q lignes de commandes.",
  "outputSpec": "Une ligne par POP/FRONT avec la valeur retirée/consultée, ou EMPTY.",
  "constraints": "q ≤ 200000",
  "solutionPython": "from collections import deque\nq=int(input());d=deque();out=[]\nfor _ in range(q):\n p=input().split()\n if p[0]=='PUSH':d.append(int(p[1]))\n elif p[0]=='POP':out.append(str(d.popleft()) if d else 'EMPTY')\n else:out.append(str(d[0]) if d else 'EMPTY')\nprint('\\n'.join(out))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "7\nPUSH 4\nPUSH 9\nFRONT\nPOP\nFRONT\nPOP\nPOP\n",
      "output": "4\n4\n9\n9\nEMPTY",
      "hidden": false
    },
    {
      "input": "3\nFRONT\nPUSH 1\nPOP\n",
      "output": "EMPTY\n1",
      "hidden": true
    },
    {
      "input": "4\nPUSH 5\nPUSH 6\nPOP\nPOP\n",
      "output": "5\n6",
      "hidden": true
    }
  ],
  "exampleInput": "7\nPUSH 4\nPUSH 9\nFRONT\nPOP\nFRONT\nPOP\nPOP",
  "exampleOutput": "4\n4\n9\n9\nEMPTY"
}),
  mk({
  "id": "stack_min",
  "title": "Pile avec minimum",
  "difficulty": "bac_nsi",
  "category": "stack",
  "description": "Simule PUSH x, POP et MIN ; MIN retourne le minimum courant sans parcourir toute la pile.",
  "inputSpec": "q puis q commandes.",
  "outputSpec": "Une ligne pour chaque MIN ou POP ; EMPTY si impossible.",
  "constraints": "q ≤ 200000",
  "solutionPython": "q=int(input());st=[];mins=[];out=[]\nfor _ in range(q):\n p=input().split()\n if p[0]=='PUSH':\n  x=int(p[1]);st.append(x);mins.append(x if not mins else min(x,mins[-1]))\n elif p[0]=='POP':\n  if st:out.append(str(st.pop()));mins.pop()\n  else:out.append('EMPTY')\n else:out.append(str(mins[-1]) if mins else 'EMPTY')\nprint('\\n'.join(out))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "7\nPUSH 5\nPUSH 2\nMIN\nPUSH 7\nPOP\nMIN\nPOP\n",
      "output": "2\n7\n2\n2",
      "hidden": false
    },
    {
      "input": "2\nMIN\nPOP\n",
      "output": "EMPTY\nEMPTY",
      "hidden": true
    },
    {
      "input": "5\nPUSH 3\nPUSH 1\nPUSH 1\nMIN\nPOP\n",
      "output": "1\n1",
      "hidden": true
    }
  ],
  "exampleInput": "7\nPUSH 5\nPUSH 2\nMIN\nPUSH 7\nPOP\nMIN\nPOP",
  "exampleOutput": "2\n7\n2\n2"
}),
  mk({
  "id": "mode_value",
  "title": "Valeur la plus fréquente",
  "difficulty": "bac_nsi",
  "category": "dictionaries",
  "description": "Trouve la valeur de fréquence maximale ; en cas d’égalité, choisis la plus petite.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "La valeur choisie.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "from collections import Counter\nimport sys\nd=list(map(int,sys.stdin.read().split()));c=Counter(d[1:1+d[0]]);print(min(c,key=lambda x:(-c[x],x)))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "7\n4 2 4 3 2 4 2\n",
      "output": "2",
      "hidden": false
    },
    {
      "input": "4\n9 8 7 6\n",
      "output": "6",
      "hidden": true
    },
    {
      "input": "5\n-1 -1 2 2 2\n",
      "output": "2",
      "hidden": true
    }
  ],
  "exampleInput": "7\n4 2 4 3 2 4 2",
  "exampleOutput": "2"
}),
  mk({
  "id": "anagram_groups",
  "title": "Classes d’anagrammes",
  "difficulty": "bac_nsi",
  "category": "dictionaries",
  "description": "Compte le nombre de classes d’anagrammes parmi n mots.",
  "inputSpec": "n puis n mots, un par ligne.",
  "outputSpec": "Le nombre de classes.",
  "constraints": "n ≤ 100000 ; lettres minuscules",
  "solutionPython": "n=int(input());s=set()\nfor _ in range(n):s.add(''.join(sorted(input().strip())))\nprint(len(s))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\nchien\nniche\nabc\nbca\nzzz\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "3\na\na\na\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "4\nab\nac\nba\nca\n",
      "output": "2",
      "hidden": true
    }
  ],
  "exampleInput": "5\nchien\nniche\nabc\nbca\nzzz",
  "exampleOutput": "3"
}),
  mk({
  "id": "rle_encode",
  "title": "Compression RLE",
  "difficulty": "bac_nsi",
  "category": "strings",
  "description": "Compresse chaque bloc de caractères identiques sous la forme caractère+longueur.",
  "inputSpec": "Une chaîne non vide.",
  "outputSpec": "La chaîne compressée sans espaces.",
  "constraints": "Longueur ≤ 200000",
  "solutionPython": "s=input().strip();out=[];i=0\nwhile i<len(s):\n j=i+1\n while j<len(s) and s[j]==s[i]:j+=1\n out.append(s[i]+str(j-i));i=j\nprint(''.join(out))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "aaabbccccd\n",
      "output": "a3b2c4d1",
      "hidden": false
    },
    {
      "input": "x\n",
      "output": "x1",
      "hidden": true
    },
    {
      "input": "aabbaa\n",
      "output": "a2b2a2",
      "hidden": true
    }
  ],
  "exampleInput": "aaabbccccd",
  "exampleOutput": "a3b2c4d1"
}),
  mk({
  "id": "rle_decode",
  "title": "Décompression RLE",
  "difficulty": "bac_nsi",
  "category": "strings",
  "description": "Décompresse une chaîne RLE où chaque lettre est suivie d’un entier positif.",
  "inputSpec": "Une chaîne RLE.",
  "outputSpec": "La chaîne originale.",
  "constraints": "Sortie ≤ 200000 caractères",
  "solutionPython": "s=input().strip();out=[];i=0\nwhile i<len(s):\n c=s[i];i+=1;j=i\n while j<len(s) and s[j].isdigit():j+=1\n out.append(c*int(s[i:j]));i=j\nprint(''.join(out))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "a3b2c1\n",
      "output": "aaabbc",
      "hidden": false
    },
    {
      "input": "x10\n",
      "output": "xxxxxxxxxx",
      "hidden": true
    },
    {
      "input": "a1b1a1\n",
      "output": "aba",
      "hidden": true
    }
  ],
  "exampleInput": "a3b2c1",
  "exampleOutput": "aaabbc"
}),
  mk({
  "id": "merge_sorted",
  "title": "Fusion de deux listes triées",
  "difficulty": "bac_nsi",
  "category": "sorting",
  "description": "Fusionne deux tableaux triés sans appeler de tri global.",
  "inputSpec": "n m puis les deux tableaux triés.",
  "outputSpec": "La fusion triée.",
  "constraints": "n+m ≤ 400000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[:2];a=d[2:2+n];b=d[2+n:2+n+m];i=j=0;o=[]\nwhile i<n or j<m:\n if j==m or (i<n and a[i]<=b[j]):o.append(a[i]);i+=1\n else:o.append(b[j]);j+=1\nprint(*o)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "4 3\n1 4 9 10\n2 3 11\n",
      "output": "1 2 3 4 9 10 11",
      "hidden": false
    },
    {
      "input": "0 3\n1 2 3\n",
      "output": "1 2 3",
      "hidden": true
    },
    {
      "input": "3 3\n1 1 2\n1 2 2\n",
      "output": "1 1 1 2 2 2",
      "hidden": true
    }
  ],
  "exampleInput": "4 3\n1 4 9 10\n2 3 11",
  "exampleOutput": "1 2 3 4 9 10 11"
}),
  mk({
  "id": "insertion_shifts",
  "title": "Décalages du tri par insertion",
  "difficulty": "bac_nsi",
  "category": "sorting",
  "description": "Compte le nombre de décalages d’éléments effectués par un tri par insertion.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "Le nombre de décalages.",
  "constraints": "n ≤ 5000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]];c=0\nfor i in range(1,len(a)):\n x=a[i];j=i-1\n while j>=0 and a[j]>x:a[j+1]=a[j];j-=1;c+=1\n a[j+1]=x\nprint(c)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n5 2 4 6 1\n",
      "output": "6",
      "hidden": false
    },
    {
      "input": "4\n1 2 3 4\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "4\n4 3 2 1\n",
      "output": "6",
      "hidden": true
    }
  ],
  "exampleInput": "5\n5 2 4 6 1",
  "exampleOutput": "6"
}),
  mk({
  "id": "binary_repr",
  "title": "Écriture binaire",
  "difficulty": "bac_nsi",
  "category": "recursion",
  "description": "Écris un entier non négatif en base 2 sans zéros initiaux.",
  "inputSpec": "Un entier n.",
  "outputSpec": "Son écriture binaire.",
  "constraints": "0 ≤ n < 2⁶³",
  "solutionPython": "n=int(input());print(bin(n)[2:])\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "13\n",
      "output": "1101",
      "hidden": false
    },
    {
      "input": "0\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "255\n",
      "output": "11111111",
      "hidden": true
    }
  ],
  "exampleInput": "13",
  "exampleOutput": "1101"
}),
  mk({
  "id": "popcount",
  "title": "Nombre de bits à 1",
  "difficulty": "bac_nsi",
  "category": "bitwise",
  "description": "Compte les bits égaux à 1 dans l’écriture binaire de n.",
  "inputSpec": "Un entier n.",
  "outputSpec": "Le nombre de bits à 1.",
  "constraints": "0 ≤ n < 2⁶³",
  "solutionPython": "n=int(input());print(n.bit_count())\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "13\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "0\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "1023\n",
      "output": "10",
      "hidden": true
    }
  ],
  "exampleInput": "13",
  "exampleOutput": "3"
}),
  mk({
  "id": "gcd_recursive",
  "title": "PGCD récursif",
  "difficulty": "bac_nsi",
  "category": "recursion",
  "description": "Calcule le PGCD de a et b suivant l’algorithme récursif d’Euclide.",
  "inputSpec": "a b.",
  "outputSpec": "Le PGCD.",
  "constraints": "0 ≤ a,b ≤ 10¹⁸ ; non tous deux nuls",
  "solutionPython": "def g(a,b):return a if b==0 else g(b,a%b)\na,b=map(int,input().split());print(g(a,b))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "84 30\n",
      "output": "6",
      "hidden": false
    },
    {
      "input": "17 13\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "0 42\n",
      "output": "42",
      "hidden": true
    }
  ],
  "exampleInput": "84 30",
  "exampleOutput": "6"
}),
  mk({
  "id": "fast_power",
  "title": "Puissance rapide",
  "difficulty": "bac_nsi",
  "category": "recursion",
  "description": "Calcule aⁿ avec une méthode par dichotomie de l’exposant.",
  "inputSpec": "a n.",
  "outputSpec": "aⁿ.",
  "constraints": "|a| ≤ 100 ; 0 ≤ n ≤ 60",
  "solutionPython": "def p(a,n):\n if n==0:return 1\n q=p(a,n//2);return q*q if n%2==0 else q*q*a\na,n=map(int,input().split());print(p(a,n))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3 13\n",
      "output": "1594323",
      "hidden": false
    },
    {
      "input": "2 0\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "-2 5\n",
      "output": "-32",
      "hidden": true
    }
  ],
  "exampleInput": "3 13",
  "exampleOutput": "1594323"
}),
  mk({
  "id": "stairs",
  "title": "Escalier",
  "difficulty": "bac_nsi",
  "category": "dynamic_programming",
  "description": "On monte un escalier de n marches par pas de 1 ou 2. Compte les façons possibles.",
  "inputSpec": "n.",
  "outputSpec": "Le nombre de chemins.",
  "constraints": "0 ≤ n ≤ 90",
  "solutionPython": "n=int(input());a,b=1,1\nfor _ in range(n):a,b=b,a+b\nprint(a)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n",
      "output": "8",
      "hidden": false
    },
    {
      "input": "0\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "10\n",
      "output": "89",
      "hidden": true
    }
  ],
  "exampleInput": "5",
  "exampleOutput": "8"
}),
  mk({
  "id": "pascal_row",
  "title": "Ligne de Pascal",
  "difficulty": "bac_nsi",
  "category": "dynamic_programming",
  "description": "Affiche la ligne n du triangle de Pascal, indexée à partir de 0.",
  "inputSpec": "n.",
  "outputSpec": "n+1 coefficients.",
  "constraints": "0 ≤ n ≤ 60",
  "solutionPython": "import math\nn=int(input());print(*(math.comb(n,k) for k in range(n+1)))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n",
      "output": "1 5 10 10 5 1",
      "hidden": false
    },
    {
      "input": "0\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "3\n",
      "output": "1 3 3 1",
      "hidden": true
    }
  ],
  "exampleInput": "5",
  "exampleOutput": "1 5 10 10 5 1"
}),
  mk({
  "id": "tree_height",
  "title": "Hauteur par tableau de parents",
  "difficulty": "bac_nsi",
  "category": "trees",
  "description": "Un arbre enraciné est décrit par le parent de chaque sommet (-1 pour la racine). Calcule sa hauteur en nombre de sommets.",
  "inputSpec": "n puis n parents.",
  "outputSpec": "La hauteur.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];p=d[1:1+n];memo=[0]*n\ndef dep(v):\n if memo[v]:return memo[v]\n memo[v]=1 if p[v]==-1 else dep(p[v])+1;return memo[v]\nprint(max(dep(i) for i in range(n)))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n-1 0 0 1 3\n",
      "output": "4",
      "hidden": false
    },
    {
      "input": "1\n-1\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "4\n-1 0 1 2\n",
      "output": "4",
      "hidden": true
    }
  ],
  "exampleInput": "5\n-1 0 0 1 3",
  "exampleOutput": "4"
}),
  mk({
  "id": "tree_leaves",
  "title": "Feuilles d’un arbre",
  "difficulty": "bac_nsi",
  "category": "trees",
  "description": "Compte les sommets sans enfant dans un arbre donné par le parent de chaque sommet.",
  "inputSpec": "n puis n parents.",
  "outputSpec": "Le nombre de feuilles.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];p=d[1:1+n];has=[False]*n\nfor x in p:\n if x>=0:has[x]=True\nprint(sum(not x for x in has))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n-1 0 0 1 1\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "1\n-1\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "4\n-1 0 1 2\n",
      "output": "1",
      "hidden": true
    }
  ],
  "exampleInput": "5\n-1 0 0 1 1",
  "exampleOutput": "3"
}),
  mk({
  "id": "subtree_sizes",
  "title": "Tailles des sous-arbres",
  "difficulty": "bac_nsi",
  "category": "trees",
  "description": "Pour chaque sommet, calcule le nombre de sommets de son sous-arbre.",
  "inputSpec": "n puis n parents, racine -1.",
  "outputSpec": "n tailles dans l’ordre des sommets.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import sys\nsys.setrecursionlimit(500000);d=list(map(int,sys.stdin.read().split()));n=d[0];p=d[1:1+n];ch=[[] for _ in range(n)];root=0\nfor i,x in enumerate(p):\n if x==-1:root=i\n else:ch[x].append(i)\ns=[0]*n\ndef dfs(v):\n s[v]=1+sum(dfs(u) for u in ch[v]);return s[v]\ndfs(root);print(*s)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n-1 0 0 1 1\n",
      "output": "5 3 1 1 1",
      "hidden": false
    },
    {
      "input": "1\n-1\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "4\n-1 0 1 2\n",
      "output": "4 3 2 1",
      "hidden": true
    }
  ],
  "exampleInput": "5\n-1 0 0 1 1",
  "exampleOutput": "5 3 1 1 1"
}),
  mk({
  "id": "bst_search",
  "title": "Recherche dans un ABR",
  "difficulty": "bac_nsi",
  "category": "trees",
  "description": "Insère une suite de clés dans un arbre binaire de recherche, puis indique si x est présent.",
  "inputSpec": "n, n clés distinctes, x.",
  "outputSpec": "OUI ou NON.",
  "constraints": "n ≤ 50000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];x=d[1+n]\n# L’appartenance est identique à celle obtenue après insertion dans l’ABR.\nprint('OUI' if x in set(a) else 'NON')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "6\n8 3 10 1 6 14\n6\n",
      "output": "OUI",
      "hidden": false
    },
    {
      "input": "4\n5 2 8 1\n7\n",
      "output": "NON",
      "hidden": true
    },
    {
      "input": "1\n9\n9\n",
      "output": "OUI",
      "hidden": true
    }
  ],
  "exampleInput": "6\n8 3 10 1 6 14\n6",
  "exampleOutput": "OUI"
}),
  mk({
  "id": "degrees",
  "title": "Degrés d’un graphe",
  "difficulty": "bac_nsi",
  "category": "graphs",
  "description": "Calcule le degré de chaque sommet d’un graphe non orienté.",
  "inputSpec": "n m puis m arêtes u v, sommets 0..n-1.",
  "outputSpec": "n degrés.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[:2];deg=[0]*n\nfor i in range(m):u,v=d[2+2*i:4+2*i];deg[u]+=1;deg[v]+=1\nprint(*deg)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "4 3\n0 1\n1 2\n1 3\n",
      "output": "1 3 1 1",
      "hidden": false
    },
    {
      "input": "3 0\n",
      "output": "0 0 0",
      "hidden": true
    },
    {
      "input": "2 2\n0 1\n0 1\n",
      "output": "2 2",
      "hidden": true
    }
  ],
  "exampleInput": "4 3\n0 1\n1 2\n1 3",
  "exampleOutput": "1 3 1 1"
}),
  mk({
  "id": "components_dfs",
  "title": "Composantes connexes par DFS",
  "difficulty": "bac_nsi",
  "category": "graphs",
  "description": "Compte les composantes connexes d’un graphe non orienté avec un parcours en profondeur.",
  "inputSpec": "n m puis m arêtes.",
  "outputSpec": "Le nombre de composantes.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "import sys\nsys.setrecursionlimit(500000);d=list(map(int,sys.stdin.read().split()));n,m=d[:2];g=[[] for _ in range(n)]\nfor i in range(m):u,v=d[2+2*i:4+2*i];g[u].append(v);g[v].append(u)\nseen=[False]*n;c=0\nfor s in range(n):\n if seen[s]:continue\n c+=1;st=[s];seen[s]=True\n while st:\n  v=st.pop()\n  for u in g[v]:\n   if not seen[u]:seen[u]=True;st.append(u)\nprint(c)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "6 3\n0 1\n1 2\n4 5\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "3 0\n",
      "output": "3",
      "hidden": true
    },
    {
      "input": "4 3\n0 1\n1 2\n2 3\n",
      "output": "1",
      "hidden": true
    }
  ],
  "exampleInput": "6 3\n0 1\n1 2\n4 5",
  "exampleOutput": "3"
}),
  mk({
  "id": "bfs_distance",
  "title": "Distance BFS",
  "difficulty": "bac_nsi",
  "category": "graphs",
  "description": "Calcule la distance minimale en nombre d’arêtes entre s et t dans un graphe non pondéré.",
  "inputSpec": "n m s t puis m arêtes.",
  "outputSpec": "La distance, ou -1 si t est inaccessible.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "from collections import deque\nimport sys\nd=list(map(int,sys.stdin.read().split()));n,m,s,t=d[:4];g=[[] for _ in range(n)]\nfor i in range(m):u,v=d[4+2*i:6+2*i];g[u].append(v);g[v].append(u)\ndist=[-1]*n;dist[s]=0;q=deque([s])\nwhile q:\n v=q.popleft()\n for u in g[v]:\n  if dist[u]<0:dist[u]=dist[v]+1;q.append(u)\nprint(dist[t])\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5 5 0 4\n0 1\n1 2\n2 4\n0 3\n3 4\n",
      "output": "2",
      "hidden": false
    },
    {
      "input": "4 1 0 3\n0 1\n",
      "output": "-1",
      "hidden": true
    },
    {
      "input": "3 2 1 1\n0 1\n1 2\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "5 5 0 4\n0 1\n1 2\n2 4\n0 3\n3 4",
  "exampleOutput": "2"
}),
  mk({
  "id": "bipartite",
  "title": "Graphe biparti",
  "difficulty": "bac_nsi",
  "category": "graphs",
  "description": "Détermine si un graphe non orienté peut être colorié avec deux couleurs sans arête monochrome.",
  "inputSpec": "n m puis m arêtes.",
  "outputSpec": "OUI ou NON.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "from collections import deque\nimport sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[:2];g=[[] for _ in range(n)]\nfor i in range(m):u,v=d[2+2*i:4+2*i];g[u].append(v);g[v].append(u)\nc=[-1]*n;ok=True\nfor s in range(n):\n if c[s]>=0:continue\n c[s]=0;q=deque([s])\n while q and ok:\n  v=q.popleft()\n  for u in g[v]:\n   if c[u]<0:c[u]=c[v]^1;q.append(u)\n   elif c[u]==c[v]:ok=False;break\nprint('OUI' if ok else 'NON')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "4 4\n0 1\n1 2\n2 3\n3 0\n",
      "output": "OUI",
      "hidden": false
    },
    {
      "input": "3 3\n0 1\n1 2\n2 0\n",
      "output": "NON",
      "hidden": true
    },
    {
      "input": "5 0\n",
      "output": "OUI",
      "hidden": true
    }
  ],
  "exampleInput": "4 4\n0 1\n1 2\n2 3\n3 0",
  "exampleOutput": "OUI"
}),
  mk({
  "id": "undirected_cycle",
  "title": "Cycle non orienté",
  "difficulty": "bac_nsi",
  "category": "graphs",
  "description": "Détermine si un graphe non orienté contient un cycle.",
  "inputSpec": "n m puis m arêtes.",
  "outputSpec": "OUI ou NON.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[:2];g=[[] for _ in range(n)]\nfor i in range(m):u,v=d[2+2*i:4+2*i];g[u].append(v);g[v].append(u)\nseen=[False]*n;ok=False\nfor s in range(n):\n if seen[s]:continue\n st=[(s,-1)];seen[s]=True\n while st and not ok:\n  v,p=st.pop()\n  for u in g[v]:\n   if not seen[u]:seen[u]=True;st.append((u,v))\n   elif u!=p:ok=True;break\nprint('OUI' if ok else 'NON')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "4 4\n0 1\n1 2\n2 3\n3 0\n",
      "output": "OUI",
      "hidden": false
    },
    {
      "input": "4 3\n0 1\n1 2\n1 3\n",
      "output": "NON",
      "hidden": true
    },
    {
      "input": "1 0\n",
      "output": "NON",
      "hidden": true
    }
  ],
  "exampleInput": "4 4\n0 1\n1 2\n2 3\n3 0",
  "exampleOutput": "OUI"
}),
  mk({
  "id": "dag_check",
  "title": "DAG ou cycle",
  "difficulty": "bac_nsi",
  "category": "graphs",
  "description": "Détermine si un graphe orienté est acyclique.",
  "inputSpec": "n m puis m arcs u v.",
  "outputSpec": "DAG ou CYCLE.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[:2];g=[[] for _ in range(n)];ind=[0]*n\nfor i in range(m):u,v=d[2+2*i:4+2*i];g[u].append(v);ind[v]+=1\nfrom collections import deque\nq=deque(i for i,x in enumerate(ind) if x==0);c=0\nwhile q:\n v=q.popleft();c+=1\n for u in g[v]:\n  ind[u]-=1\n  if ind[u]==0:q.append(u)\nprint('DAG' if c==n else 'CYCLE')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "4 4\n0 1\n0 2\n1 3\n2 3\n",
      "output": "DAG",
      "hidden": false
    },
    {
      "input": "3 3\n0 1\n1 2\n2 0\n",
      "output": "CYCLE",
      "hidden": true
    },
    {
      "input": "1 0\n",
      "output": "DAG",
      "hidden": true
    }
  ],
  "exampleInput": "4 4\n0 1\n0 2\n1 3\n2 3",
  "exampleOutput": "DAG"
}),
  mk({
  "id": "edge_count_matrix",
  "title": "Arêtes d’une matrice d’adjacence",
  "difficulty": "bac_nsi",
  "category": "graphs",
  "description": "Une matrice d’adjacence symétrique décrit un graphe simple non orienté. Compte ses arêtes.",
  "inputSpec": "n puis n lignes de 0/1.",
  "outputSpec": "Le nombre d’arêtes.",
  "constraints": "n ≤ 1000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:];print(sum(a)//2)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3\n0 1 1\n1 0 0\n1 0 0\n",
      "output": "2",
      "hidden": false
    },
    {
      "input": "2\n0 0\n0 0\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "4\n0 1 0 1\n1 0 1 0\n0 1 0 1\n1 0 1 0\n",
      "output": "4",
      "hidden": true
    }
  ],
  "exampleInput": "3\n0 1 1\n1 0 0\n1 0 0",
  "exampleOutput": "2"
}),
  mk({
  "id": "path_exists",
  "title": "Existe-t-il un chemin ?",
  "difficulty": "bac_nsi",
  "category": "graphs",
  "description": "Indique s’il existe un chemin entre s et t dans un graphe non orienté.",
  "inputSpec": "n m s t puis m arêtes.",
  "outputSpec": "OUI ou NON.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,m,s,t=d[:4];g=[[] for _ in range(n)]\nfor i in range(m):u,v=d[4+2*i:6+2*i];g[u].append(v);g[v].append(u)\nst=[s];seen={s}\nwhile st:\n v=st.pop()\n for u in g[v]:\n  if u not in seen:seen.add(u);st.append(u)\nprint('OUI' if t in seen else 'NON')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5 3 0 2\n0 1\n1 2\n3 4\n",
      "output": "OUI",
      "hidden": false
    },
    {
      "input": "4 1 0 3\n0 1\n",
      "output": "NON",
      "hidden": true
    },
    {
      "input": "1 0 0 0\n",
      "output": "OUI",
      "hidden": true
    }
  ],
  "exampleInput": "5 3 0 2\n0 1\n1 2\n3 4",
  "exampleOutput": "OUI"
}),
  mk({
  "id": "flood_fill",
  "title": "Taille d’une zone",
  "difficulty": "bac_nsi",
  "category": "graphs",
  "description": "Dans une grille de . et #, calcule la taille de la composante de cases libres contenant (r,c).",
  "inputSpec": "h w r c puis h lignes.",
  "outputSpec": "Le nombre de cases libres atteignables par 4-voisinage.",
  "constraints": "h,w ≤ 1000",
  "solutionPython": "from collections import deque\nh,w,r,c=map(int,input().split());g=[input().strip() for _ in range(h)]\nif g[r][c]=='#':print(0)\nelse:\n q=deque([(r,c)]);seen={(r,c)}\n while q:\n  i,j=q.popleft()\n  for di,dj in ((1,0),(-1,0),(0,1),(0,-1)):\n   x,y=i+di,j+dj\n   if 0<=x<h and 0<=y<w and g[x][y]=='.' and (x,y) not in seen:seen.add((x,y));q.append((x,y))\n print(len(seen))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3 4 0 0\n..#.\n.##.\n....\n",
      "output": "9",
      "hidden": false
    },
    {
      "input": "2 2 0 0\n#.\n..\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "3 3 1 1\n###\n#.#\n###\n",
      "output": "1",
      "hidden": true
    }
  ],
  "exampleInput": "3 4 0 0\n..#.\n.##.\n....",
  "exampleOutput": "9"
}),
  mk({
  "id": "maze_shortest",
  "title": "Sortie du labyrinthe",
  "difficulty": "bac_nsi",
  "category": "graphs",
  "description": "Dans une grille, trouve la longueur minimale entre S et T par déplacements orthogonaux sur les cases non #.",
  "inputSpec": "h w puis la grille.",
  "outputSpec": "La distance minimale, ou -1.",
  "constraints": "h,w ≤ 1000",
  "solutionPython": "from collections import deque\nh,w=map(int,input().split());g=[input().strip() for _ in range(h)];s=t=None\nfor i in range(h):\n for j,c in enumerate(g[i]):\n  if c=='S':s=(i,j)\n  if c=='T':t=(i,j)\nq=deque([s]);dist={s:0}\nwhile q:\n i,j=q.popleft()\n for di,dj in ((1,0),(-1,0),(0,1),(0,-1)):\n  x,y=i+di,j+dj\n  if 0<=x<h and 0<=y<w and g[x][y]!='#' and (x,y) not in dist:dist[(x,y)]=dist[(i,j)]+1;q.append((x,y))\nprint(dist.get(t,-1))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3 4\nS..#\n.#..\n...T\n",
      "output": "5",
      "hidden": false
    },
    {
      "input": "2 3\nS#T\n###\n",
      "output": "-1",
      "hidden": true
    },
    {
      "input": "1 4\nS..T\n",
      "output": "3",
      "hidden": true
    }
  ],
  "exampleInput": "3 4\nS..#\n.#..\n...T",
  "exampleOutput": "5"
}),
  mk({
  "id": "life_step",
  "title": "Automate cellulaire",
  "difficulty": "bac_nsi",
  "category": "simulation",
  "description": "Applique une génération du jeu de la vie : une cellule vivante survit avec 2 ou 3 voisines, une cellule morte naît avec 3.",
  "inputSpec": "h w puis h lignes de 0 et 1.",
  "outputSpec": "La nouvelle grille.",
  "constraints": "h,w ≤ 300",
  "solutionPython": "h,w=map(int,input().split());g=[list(map(int,input().split())) for _ in range(h)];o=[[0]*w for _ in range(h)]\nfor i in range(h):\n for j in range(w):\n  n=sum(g[x][y] for x in range(max(0,i-1),min(h,i+2)) for y in range(max(0,j-1),min(w,j+2)) if (x,y)!=(i,j))\n  o[i][j]=1 if n==3 or (g[i][j] and n==2) else 0\nfor r in o:print(*r)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3 3\n0 1 0\n0 1 0\n0 1 0\n",
      "output": "0 0 0\n1 1 1\n0 0 0",
      "hidden": false
    },
    {
      "input": "1 1\n1\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "2 2\n1 1\n1 1\n",
      "output": "1 1\n1 1",
      "hidden": true
    }
  ],
  "exampleInput": "3 3\n0 1 0\n0 1 0\n0 1 0",
  "exampleOutput": "0 0 0\n1 1 1\n0 0 0"
}),
  mk({
  "id": "histogram",
  "title": "Histogramme de valeurs",
  "difficulty": "bac_nsi",
  "category": "dictionaries",
  "description": "Affiche les valeurs distinctes triées, chacune suivie de son nombre d’occurrences.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "Une ligne « valeur fréquence » par valeur distincte croissante.",
  "constraints": "n ≤ 200000",
  "solutionPython": "from collections import Counter\nimport sys\nd=list(map(int,sys.stdin.read().split()));c=Counter(d[1:1+d[0]])\nfor x in sorted(c):print(x,c[x])\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "7\n3 1 3 2 1 3 2\n",
      "output": "1 2\n2 2\n3 3",
      "hidden": false
    },
    {
      "input": "1\n5\n",
      "output": "5 1",
      "hidden": true
    },
    {
      "input": "4\n-1 -1 2 0\n",
      "output": "-1 2\n0 1\n2 1",
      "hidden": true
    }
  ],
  "exampleInput": "7\n3 1 3 2 1 3 2",
  "exampleOutput": "1 2\n2 2\n3 3"
}),
  mk({
  "id": "strict_majority",
  "title": "Majorité absolue",
  "difficulty": "bac_nsi",
  "category": "dictionaries",
  "description": "Trouve une valeur apparaissant strictement plus de n/2 fois, s’il en existe une.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "La valeur majoritaire, ou AUCUNE.",
  "constraints": "n ≤ 200000",
  "solutionPython": "from collections import Counter\nimport sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];c=Counter(d[1:1+n]);x,k=c.most_common(1)[0];print(x if k*2>n else 'AUCUNE')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "7\n2 2 1 2 3 2 2\n",
      "output": "2",
      "hidden": false
    },
    {
      "input": "4\n1 1 2 2\n",
      "output": "AUCUNE",
      "hidden": true
    },
    {
      "input": "1\n9\n",
      "output": "9",
      "hidden": true
    }
  ],
  "exampleInput": "7\n2 2 1 2 3 2 2",
  "exampleOutput": "2"
}),
  mk({
  "id": "has_duplicate",
  "title": "Doublon détecté",
  "difficulty": "bac_nsi",
  "category": "sets",
  "description": "Indique si le tableau contient au moins deux occurrences d’une même valeur.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "OUI ou NON.",
  "constraints": "n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]];print('OUI' if len(a)!=len(set(a)) else 'NON')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n1 2 3 2 5\n",
      "output": "OUI",
      "hidden": false
    },
    {
      "input": "4\n1 2 3 4\n",
      "output": "NON",
      "hidden": true
    },
    {
      "input": "2\n7 7\n",
      "output": "OUI",
      "hidden": true
    }
  ],
  "exampleInput": "5\n1 2 3 2 5",
  "exampleOutput": "OUI"
}),
  mk({
  "id": "unique_words",
  "title": "Mots distincts",
  "difficulty": "bac_nsi",
  "category": "sets",
  "description": "Compte les mots distincts d’une ligne après passage en minuscules.",
  "inputSpec": "Une ligne de mots.",
  "outputSpec": "Le nombre de mots distincts.",
  "constraints": "Longueur ≤ 200000",
  "solutionPython": "print(len(set(input().lower().split())))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "Algo arena algo Code\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "un deux trois\n",
      "output": "3",
      "hidden": true
    },
    {
      "input": "x x x\n",
      "output": "1",
      "hidden": true
    }
  ],
  "exampleInput": "Algo arena algo Code",
  "exampleOutput": "3"
}),
  mk({
  "id": "frequency_queries",
  "title": "Requêtes de fréquence",
  "difficulty": "bac_nsi",
  "category": "dictionaries",
  "description": "Après lecture d’un tableau, réponds à q requêtes demandant la fréquence d’une valeur.",
  "inputSpec": "n q, le tableau, puis q valeurs.",
  "outputSpec": "Une fréquence par requête.",
  "constraints": "n,q ≤ 200000",
  "solutionPython": "from collections import Counter\nimport sys\nd=list(map(int,sys.stdin.read().split()));n,q=d[:2];c=Counter(d[2:2+n]);print('\\n'.join(str(c[x]) for x in d[2+n:2+n+q]))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "6 3\n1 2 2 3 2 5\n2\n4\n1\n",
      "output": "3\n0\n1",
      "hidden": false
    },
    {
      "input": "3 2\n7 7 7\n7\n0\n",
      "output": "3\n0",
      "hidden": true
    },
    {
      "input": "0 1\n5\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "6 3\n1 2 2 3 2 5\n2\n4\n1",
  "exampleOutput": "3\n0\n1"
}),
  mk({
  "id": "recursive_pal",
  "title": "Palindrome récursif",
  "difficulty": "bac_nsi",
  "category": "recursion",
  "description": "Détermine récursivement si une chaîne est un palindrome.",
  "inputSpec": "Une chaîne sans espaces.",
  "outputSpec": "OUI ou NON.",
  "constraints": "Longueur ≤ 5000",
  "solutionPython": "import sys\nsys.setrecursionlimit(20000);s=input().strip()\ndef f(i,j):return True if i>=j else s[i]==s[j] and f(i+1,j-1)\nprint('OUI' if f(0,len(s)-1) else 'NON')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "radar\n",
      "output": "OUI",
      "hidden": false
    },
    {
      "input": "python\n",
      "output": "NON",
      "hidden": true
    },
    {
      "input": "a\n",
      "output": "OUI",
      "hidden": true
    }
  ],
  "exampleInput": "radar",
  "exampleOutput": "OUI"
}),
  mk({
  "id": "gcd_list",
  "title": "PGCD d’une liste",
  "difficulty": "bac_nsi",
  "category": "math",
  "description": "Calcule le PGCD de toutes les valeurs du tableau.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "Le PGCD positif.",
  "constraints": "1 ≤ n ≤ 200000",
  "solutionPython": "import math,functools,sys\nd=list(map(int,sys.stdin.read().split()));print(abs(functools.reduce(math.gcd,d[1:1+d[0]])))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "4\n84 30 18 12\n",
      "output": "6",
      "hidden": false
    },
    {
      "input": "1\n-7\n",
      "output": "7",
      "hidden": true
    },
    {
      "input": "3\n0 20 30\n",
      "output": "10",
      "hidden": true
    }
  ],
  "exampleInput": "4\n84 30 18 12",
  "exampleOutput": "6"
}),
  mk({
  "id": "horner",
  "title": "Évaluation de polynôme",
  "difficulty": "bac_nsi",
  "category": "math",
  "description": "Évalue P(x)=a₀xⁿ+a₁xⁿ⁻¹+…+aₙ avec la méthode de Horner.",
  "inputSpec": "n x puis n+1 coefficients.",
  "outputSpec": "P(x).",
  "constraints": "n ≤ 100000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,x=d[:2];a=d[2:2+n+1];r=0\nfor c in a:r=r*x+c\nprint(r)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "2 3\n2 -1 4\n",
      "output": "19",
      "hidden": false
    },
    {
      "input": "0 10\n7\n",
      "output": "7",
      "hidden": true
    },
    {
      "input": "3 -1\n1 2 3 4\n",
      "output": "2",
      "hidden": true
    }
  ],
  "exampleInput": "2 3\n2 -1 4",
  "exampleOutput": "19"
}),
  mk({
  "id": "base_convert",
  "title": "Conversion en base b",
  "difficulty": "bac_nsi",
  "category": "recursion",
  "description": "Écris un entier n en base b entre 2 et 16.",
  "inputSpec": "n b.",
  "outputSpec": "L’écriture avec chiffres 0-9A-F.",
  "constraints": "0 ≤ n < 2⁶³ ; 2 ≤ b ≤ 16",
  "solutionPython": "n,b=map(int,input().split());dig='0123456789ABCDEF'\nif n==0:print('0')\nelse:\n o=''\n while n:o=dig[n%b]+o;n//=b\n print(o)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "255 16\n",
      "output": "FF",
      "hidden": false
    },
    {
      "input": "13 2\n",
      "output": "1101",
      "hidden": true
    },
    {
      "input": "0 7\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "255 16",
  "exampleOutput": "FF"
}),
  mk({
  "id": "sparse_add",
  "title": "Somme de matrices creuses",
  "difficulty": "bac_nsi",
  "category": "dictionaries",
  "description": "Deux matrices creuses sont données par leurs coefficients non nuls. Additionne-les et affiche les coefficients non nuls du résultat triés par ligne puis colonne.",
  "inputSpec": "h w, k1 puis k1 triplets i j v, puis k2 et ses triplets.",
  "outputSpec": "Nombre de coefficients non nuls, puis les triplets i j v.",
  "constraints": "h,w ≤ 10⁹ ; k1+k2 ≤ 200000",
  "solutionPython": "import sys\ntok=sys.stdin.read().split();it=iter(tok);h=int(next(it));w=int(next(it));a={};k=int(next(it))\nfor _ in range(k):i=int(next(it));j=int(next(it));v=int(next(it));a[(i,j)]=a.get((i,j),0)+v\nk=int(next(it))\nfor _ in range(k):i=int(next(it));j=int(next(it));v=int(next(it));a[(i,j)]=a.get((i,j),0)+v\na={k:v for k,v in a.items() if v};print(len(a))\nfor (i,j),v in sorted(a.items()):print(i,j,v)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3 3\n2\n0 0 4\n1 2 5\n2\n0 0 -4\n2 1 7\n",
      "output": "2\n1 2 5\n2 1 7",
      "hidden": false
    },
    {
      "input": "2 2\n1\n0 1 3\n0\n",
      "output": "1\n0 1 3",
      "hidden": true
    },
    {
      "input": "1 1\n1\n0 0 2\n1\n0 0 3\n",
      "output": "1\n0 0 5",
      "hidden": true
    }
  ],
  "exampleInput": "3 3\n2\n0 0 4\n1 2 5\n2\n0 0 -4\n2 1 7",
  "exampleOutput": "2\n1 2 5\n2 1 7"
}),
  mk({
  "id": "parent_depth_queries",
  "title": "Profondeurs dans un arbre",
  "difficulty": "bac_nsi",
  "category": "trees",
  "description": "Pour q sommets, donne leur profondeur (racine de profondeur 0) dans un arbre décrit par les parents.",
  "inputSpec": "n, n parents, q puis q sommets.",
  "outputSpec": "Une profondeur par requête.",
  "constraints": "n,q ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];p=d[1:1+n];idx=1+n;q=d[idx];qs=d[idx+1:idx+1+q];dep=[-1]*n\ndef f(v):\n if dep[v]>=0:return dep[v]\n dep[v]=0 if p[v]==-1 else f(p[v])+1;return dep[v]\nprint('\\n'.join(str(f(v)) for v in qs))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n-1 0 0 1 3\n3\n0\n3\n4\n",
      "output": "0\n2\n3",
      "hidden": false
    },
    {
      "input": "1\n-1\n1\n0\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "4\n-1 0 1 2\n2\n2\n3\n",
      "output": "2\n3",
      "hidden": true
    }
  ],
  "exampleInput": "5\n-1 0 0 1 3\n3\n0\n3\n4",
  "exampleOutput": "0\n2\n3"
}),
  mk({
  "id": "window_max_sum",
  "title": "Fenêtre maximale",
  "difficulty": "post_bac",
  "category": "sliding_window",
  "description": "Trouve la somme maximale d’un sous-tableau de longueur exactement k.",
  "inputSpec": "n k puis n entiers.",
  "outputSpec": "La somme maximale.",
  "constraints": "1 ≤ k ≤ n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,k=d[:2];a=d[2:2+n];s=sum(a[:k]);best=s\nfor i in range(k,n):s+=a[i]-a[i-k];best=max(best,s)\nprint(best)\n",
  "botDelay": 50,
  "tests": [
    {
      "input": "7 3\n2 -1 4 5 -2 3 1\n",
      "output": "8",
      "hidden": false
    },
    {
      "input": "4 4\n-1 -2 -3 -4\n",
      "output": "-10",
      "hidden": true
    },
    {
      "input": "5 1\n7 2 9 1 3\n",
      "output": "9",
      "hidden": true
    }
  ],
  "exampleInput": "7 3\n2 -1 4 5 -2 3 1",
  "exampleOutput": "8"
}),
  mk({
  "id": "two_sum_count",
  "title": "Paires de somme cible",
  "difficulty": "post_bac",
  "category": "two_pointers",
  "description": "Dans un tableau trié, compte les paires d’indices i<j dont la somme vaut S.",
  "inputSpec": "n S puis n entiers triés.",
  "outputSpec": "Le nombre de paires d’indices.",
  "constraints": "n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,S=d[:2];a=d[2:2+n];i=0;j=n-1;c=0\nwhile i<j:\n s=a[i]+a[j]\n if s<S:i+=1\n elif s>S:j-=1\n elif a[i]==a[j]:c+=(j-i+1)*(j-i)//2;break\n else:\n  x,y=a[i],a[j];ci=cj=0\n  while i<=j and a[i]==x:ci+=1;i+=1\n  while j>=i and a[j]==y:cj+=1;j-=1\n  c+=ci*cj\nprint(c)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "7 10\n1 2 3 5 5 7 8\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "5 4\n2 2 2 2 2\n",
      "output": "10",
      "hidden": true
    },
    {
      "input": "4 100\n1 2 3 4\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "7 10\n1 2 3 5 5 7 8",
  "exampleOutput": "3"
}),
  mk({
  "id": "dsu_components",
  "title": "Composantes par Union-Find",
  "difficulty": "post_bac",
  "category": "data_structures",
  "description": "Compte les composantes connexes d’un graphe non orienté avec une structure d’ensembles disjoints.",
  "inputSpec": "n m puis m arêtes.",
  "outputSpec": "Le nombre de composantes.",
  "constraints": "n,m ≤ 400000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[:2];p=list(range(n));sz=[1]*n\ndef f(x):\n while p[x]!=x:p[x]=p[p[x]];x=p[x]\n return x\nc=n\nfor i in range(m):\n a,b=d[2+2*i:4+2*i];a=f(a);b=f(b)\n if a!=b:\n  if sz[a]<sz[b]:a,b=b,a\n  p[b]=a;sz[a]+=sz[b];c-=1\nprint(c)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "6 3\n0 1\n1 2\n4 5\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "4 3\n0 1\n1 2\n2 3\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "3 0\n",
      "output": "3",
      "hidden": true
    }
  ],
  "exampleInput": "6 3\n0 1\n1 2\n4 5",
  "exampleOutput": "3"
}),
  mk({
  "id": "directed_cycle",
  "title": "Cycle dans un digraphe",
  "difficulty": "post_bac",
  "category": "graphs",
  "description": "Détermine si un graphe orienté contient un cycle par coloration DFS.",
  "inputSpec": "n m puis m arcs.",
  "outputSpec": "OUI ou NON.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "import sys\nsys.setrecursionlimit(500000);d=list(map(int,sys.stdin.read().split()));n,m=d[:2];g=[[] for _ in range(n)]\nfor i in range(m):u,v=d[2+2*i:4+2*i];g[u].append(v)\nc=[0]*n\ndef dfs(v):\n c[v]=1\n for u in g[v]:\n  if c[u]==1:return True\n  if c[u]==0 and dfs(u):return True\n c[v]=2;return False\nprint('OUI' if any(c[v]==0 and dfs(v) for v in range(n)) else 'NON')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "4 4\n0 1\n1 2\n2 0\n2 3\n",
      "output": "OUI",
      "hidden": false
    },
    {
      "input": "4 3\n0 1\n1 2\n0 3\n",
      "output": "NON",
      "hidden": true
    },
    {
      "input": "1 0\n",
      "output": "NON",
      "hidden": true
    }
  ],
  "exampleInput": "4 4\n0 1\n1 2\n2 0\n2 3",
  "exampleOutput": "OUI"
}),
  mk({
  "id": "dijkstra_heap",
  "title": "Dijkstra avec file de priorité",
  "difficulty": "post_bac",
  "category": "graphs",
  "description": "Calcule la plus courte distance de s à t dans un graphe orienté à poids non négatifs.",
  "inputSpec": "n m s t puis m arcs u v w.",
  "outputSpec": "La distance, ou -1 si t est inaccessible.",
  "constraints": "n,m ≤ 200000 ; w ≥ 0",
  "solutionPython": "import heapq,sys\nd=list(map(int,sys.stdin.read().split()));n,m,s,t=d[:4];g=[[] for _ in range(n)]\nfor i in range(m):u,v,w=d[4+3*i:7+3*i];g[u].append((v,w))\ninf=10**30;dist=[inf]*n;dist[s]=0;h=[(0,s)]\nwhile h:\n dv,v=heapq.heappop(h)\n if dv!=dist[v]:continue\n for u,w in g[v]:\n  nd=dv+w\n  if nd<dist[u]:dist[u]=nd;heapq.heappush(h,(nd,u))\nprint(-1 if dist[t]==inf else dist[t])\n",
  "botDelay": 60,
  "tests": [
    {
      "input": "5 6 0 4\n0 1 4\n0 2 1\n2 1 2\n1 3 1\n2 3 5\n3 4 3\n",
      "output": "7",
      "hidden": false
    },
    {
      "input": "3 1 0 2\n0 1 2\n",
      "output": "-1",
      "hidden": true
    },
    {
      "input": "2 1 0 1\n0 1 0\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "5 6 0 4\n0 1 4\n0 2 1\n2 1 2\n1 3 1\n2 3 5\n3 4 3",
  "exampleOutput": "7"
}),
  mk({
  "id": "coin_change",
  "title": "Rendu de monnaie minimal",
  "difficulty": "post_bac",
  "category": "dynamic_programming",
  "description": "Avec des pièces réutilisables, trouve le nombre minimal de pièces pour atteindre S.",
  "inputSpec": "n S puis n valeurs de pièces.",
  "outputSpec": "Le minimum, ou -1 si impossible.",
  "constraints": "n ≤ 100 ; S ≤ 100000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,S=d[:2];coins=d[2:2+n];inf=S+1;dp=[0]+[inf]*S\nfor x in range(1,S+1):\n dp[x]=min((dp[x-c]+1 for c in coins if c<=x),default=inf)\nprint(-1 if dp[S]==inf else dp[S])\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3 11\n1 5 7\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "2 3\n2 4\n",
      "output": "5",
      "hidden": true
    },
    {
      "input": "3 0\n2 3 5\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "3 11\n1 5 7",
  "exampleOutput": "3"
}),
  mk({
  "id": "lis",
  "title": "Plus longue sous-suite croissante",
  "difficulty": "post_bac",
  "category": "dynamic_programming",
  "description": "Calcule la longueur d’une plus longue sous-suite strictement croissante en O(n log n).",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "La longueur de la LIS.",
  "constraints": "n ≤ 200000",
  "solutionPython": "import bisect,sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]];t=[]\nfor x in a:\n i=bisect.bisect_left(t,x)\n if i==len(t):t.append(x)\n else:t[i]=x\nprint(len(t))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "8\n10 9 2 5 3 7 101 18\n",
      "output": "4",
      "hidden": false
    },
    {
      "input": "5\n5 4 3 2 1\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "6\n1 1 2 2 3 3\n",
      "output": "3",
      "hidden": true
    }
  ],
  "exampleInput": "8\n10 9 2 5 3 7 101 18",
  "exampleOutput": "4"
}),
  mk({
  "id": "modpow",
  "title": "Exponentiation modulaire",
  "difficulty": "post_bac",
  "category": "number_theory",
  "description": "Calcule aⁿ modulo m par exponentiation binaire.",
  "inputSpec": "a n m.",
  "outputSpec": "aⁿ mod m.",
  "constraints": "0 ≤ n ≤ 10¹⁸ ; 1 ≤ m ≤ 10⁹",
  "solutionPython": "a,n,m=map(int,input().split());print(pow(a,n,m))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3 13 1000\n",
      "output": "323",
      "hidden": false
    },
    {
      "input": "2 0 7\n",
      "output": "1",
      "hidden": true
    },
    {
      "input": "123456789 12345 97\n",
      "output": "42",
      "hidden": true
    }
  ],
  "exampleInput": "3 13 1000",
  "exampleOutput": "323"
}),
  mk({
  "id": "prefix_queries",
  "title": "Sommes préfixes",
  "difficulty": "post_bac",
  "category": "prefix_sums",
  "description": "Réponds à q requêtes [l,r] de somme sur un tableau statique.",
  "inputSpec": "n q, tableau, puis q couples l r inclus.",
  "outputSpec": "Une somme par requête.",
  "constraints": "n,q ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,q=d[:2];a=d[2:2+n];p=[0]\nfor x in a:p.append(p[-1]+x)\nk=2+n;print('\\n'.join(str(p[d[k+2*i+1]+1]-p[d[k+2*i]]) for i in range(q)))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5 3\n1 2 3 4 5\n0 2\n1 4\n4 4\n",
      "output": "6\n14\n5",
      "hidden": false
    },
    {
      "input": "3 1\n-1 -2 -3\n0 2\n",
      "output": "-6",
      "hidden": true
    },
    {
      "input": "1 2\n7\n0 0\n0 0\n",
      "output": "7\n7",
      "hidden": true
    }
  ],
  "exampleInput": "5 3\n1 2 3 4 5\n0 2\n1 4\n4 4",
  "exampleOutput": "6\n14\n5"
}),
  mk({
  "id": "fenwick",
  "title": "Fenwick dynamique",
  "difficulty": "post_bac",
  "category": "data_structures",
  "description": "Gère ADD i delta et SUM l r sur un tableau initialement nul grâce à un arbre de Fenwick.",
  "inputSpec": "n q puis q commandes.",
  "outputSpec": "Une ligne par SUM.",
  "constraints": "n,q ≤ 200000",
  "solutionPython": "import sys\nit=iter(sys.stdin.read().split());n=int(next(it));q=int(next(it));bit=[0]*(n+1);out=[]\ndef add(i,v):\n i+=1\n while i<=n:bit[i]+=v;i+=i&-i\ndef pref(i):\n s=0;i+=1\n while i:s+=bit[i];i-=i&-i\n return s\nfor _ in range(q):\n op=next(it)\n if op=='ADD':add(int(next(it)),int(next(it)))\n else:\n  l=int(next(it));r=int(next(it));out.append(str(pref(r)-(pref(l-1) if l else 0)))\nprint('\\n'.join(out))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5 6\nADD 0 3\nADD 2 5\nSUM 0 2\nADD 1 -1\nSUM 1 4\nSUM 3 4\n",
      "output": "8\n4\n0",
      "hidden": false
    },
    {
      "input": "1 2\nSUM 0 0\nADD 0 7\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "3 4\nADD 1 2\nADD 1 3\nSUM 1 1\nSUM 0 2\n",
      "output": "5\n5",
      "hidden": true
    }
  ],
  "exampleInput": "5 6\nADD 0 3\nADD 2 5\nSUM 0 2\nADD 1 -1\nSUM 1 4\nSUM 3 4",
  "exampleOutput": "8\n4\n0"
}),
  mk({
  "id": "segment_min",
  "title": "Minimum par arbre de segments",
  "difficulty": "post_bac",
  "category": "data_structures",
  "description": "Traite des requêtes MIN l r et des mises à jour SET i x.",
  "inputSpec": "n q, tableau initial, puis q commandes.",
  "outputSpec": "Une ligne par MIN.",
  "constraints": "n,q ≤ 200000",
  "solutionPython": "import sys\nit=iter(sys.stdin.read().split());n=int(next(it));q=int(next(it));N=1\nwhile N<n:N*=2\nseg=[10**30]*(2*N)\nfor i in range(n):seg[N+i]=int(next(it))\nfor i in range(N-1,0,-1):seg[i]=min(seg[2*i],seg[2*i+1])\ndef setv(i,x):\n i+=N;seg[i]=x;i//=2\n while i:seg[i]=min(seg[2*i],seg[2*i+1]);i//=2\ndef query(l,r):\n l+=N;r+=N+1;ans=10**30\n while l<r:\n  if l&1:ans=min(ans,seg[l]);l+=1\n  if r&1:r-=1;ans=min(ans,seg[r])\n  l//=2;r//=2\n return ans\nout=[]\nfor _ in range(q):\n op=next(it);a=int(next(it));b=int(next(it))\n if op=='SET':setv(a,b)\n else:out.append(str(query(a,b)))\nprint('\\n'.join(out))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5 4\n5 2 7 1 9\nMIN 1 3\nSET 3 8\nMIN 1 3\nMIN 0 4\n",
      "output": "1\n2\n2",
      "hidden": false
    },
    {
      "input": "1 2\n4\nMIN 0 0\nSET 0 -1\n",
      "output": "4",
      "hidden": true
    },
    {
      "input": "3 3\n3 2 1\nMIN 0 2\nSET 2 5\nMIN 1 2\n",
      "output": "1\n2",
      "hidden": true
    }
  ],
  "exampleInput": "5 4\n5 2 7 1 9\nMIN 1 3\nSET 3 8\nMIN 1 3\nMIN 0 4",
  "exampleOutput": "1\n2\n2"
}),
  mk({
  "id": "inversions",
  "title": "Nombre d’inversions",
  "difficulty": "post_bac",
  "category": "sorting",
  "description": "Compte les paires i<j telles que aᵢ>aⱼ en O(n log n).",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "Le nombre d’inversions.",
  "constraints": "n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]]\ndef f(a):\n if len(a)<2:return a,0\n m=len(a)//2;l,x=f(a[:m]);r,y=f(a[m:]);i=j=0;o=[];c=x+y\n while i<len(l) and j<len(r):\n  if l[i]<=r[j]:o.append(l[i]);i+=1\n  else:o.append(r[j]);j+=1;c+=len(l)-i\n return o+l[i:]+r[j:],c\nprint(f(a)[1])\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n2 4 1 3 5\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "4\n1 2 3 4\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "4\n4 3 2 1\n",
      "output": "6",
      "hidden": true
    }
  ],
  "exampleInput": "5\n2 4 1 3 5",
  "exampleOutput": "3"
}),
  mk({
  "id": "kmp_count",
  "title": "Occurrences par KMP",
  "difficulty": "post_bac",
  "category": "strings",
  "description": "Compte les occurrences, chevauchements inclus, d’un motif p dans un texte t en temps linéaire.",
  "inputSpec": "Première ligne motif, seconde ligne texte.",
  "outputSpec": "Le nombre d’occurrences.",
  "constraints": "Longueurs totales ≤ 400000",
  "solutionPython": "p=input().rstrip('\\n');t=input().rstrip('\\n');s=p+'#'+t;pi=[0]*len(s);c=0\nfor i in range(1,len(s)):\n j=pi[i-1]\n while j and s[i]!=s[j]:j=pi[j-1]\n if s[i]==s[j]:j+=1\n pi[i]=j\n if j==len(p):c+=1\nprint(c)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "aba\nababa\n",
      "output": "2",
      "hidden": false
    },
    {
      "input": "aa\naaaa\n",
      "output": "3",
      "hidden": true
    },
    {
      "input": "xyz\nabc\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "aba\nababa",
  "exampleOutput": "2"
}),
  mk({
  "id": "longest_border",
  "title": "Plus long bord",
  "difficulty": "post_bac",
  "category": "strings",
  "description": "Trouve la longueur du plus long préfixe propre d’une chaîne qui est aussi suffixe.",
  "inputSpec": "Une chaîne s.",
  "outputSpec": "La longueur du plus long bord propre.",
  "constraints": "1 ≤ |s| ≤ 400000",
  "solutionPython": "s=input().strip();pi=[0]*len(s)\nfor i in range(1,len(s)):\n j=pi[i-1]\n while j and s[i]!=s[j]:j=pi[j-1]\n if s[i]==s[j]:j+=1\n pi[i]=j\nprint(pi[-1])\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "ababa\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "aaaa\n",
      "output": "3",
      "hidden": true
    },
    {
      "input": "abc\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "ababa",
  "exampleOutput": "3"
}),
  mk({
  "id": "toposort",
  "title": "Ordre topologique lexicographique",
  "difficulty": "post_bac",
  "category": "graphs",
  "description": "Affiche le plus petit ordre topologique lexicographique d’un DAG. Si le graphe a un cycle, affiche CYCLE.",
  "inputSpec": "n m puis m arcs.",
  "outputSpec": "L’ordre ou CYCLE.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "import heapq,sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[:2];g=[[] for _ in range(n)];ind=[0]*n\nfor i in range(m):u,v=d[2+2*i:4+2*i];g[u].append(v);ind[v]+=1\nh=[i for i,x in enumerate(ind) if x==0];heapq.heapify(h);o=[]\nwhile h:\n v=heapq.heappop(h);o.append(v)\n for u in g[v]:\n  ind[u]-=1\n  if ind[u]==0:heapq.heappush(h,u)\nprint(' '.join(map(str,o)) if len(o)==n else 'CYCLE')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "4 4\n0 2\n1 2\n1 3\n2 3\n",
      "output": "0 1 2 3",
      "hidden": false
    },
    {
      "input": "3 3\n0 1\n1 2\n2 0\n",
      "output": "CYCLE",
      "hidden": true
    },
    {
      "input": "3 0\n",
      "output": "0 1 2",
      "hidden": true
    }
  ],
  "exampleInput": "4 4\n0 2\n1 2\n1 3\n2 3",
  "exampleOutput": "0 1 2 3"
}),
  mk({
  "id": "scc_count",
  "title": "Composantes fortement connexes",
  "difficulty": "post_bac",
  "category": "graphs",
  "description": "Compte les composantes fortement connexes d’un graphe orienté avec Kosaraju.",
  "inputSpec": "n m puis m arcs.",
  "outputSpec": "Le nombre de CFC.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "import sys\nsys.setrecursionlimit(500000);d=list(map(int,sys.stdin.read().split()));n,m=d[:2];g=[[] for _ in range(n)];r=[[] for _ in range(n)]\nfor i in range(m):u,v=d[2+2*i:4+2*i];g[u].append(v);r[v].append(u)\nseen=[0]*n;o=[]\ndef dfs(s,g,collect=False):\n st=[(s,0)];seen[s]=1\n while st:\n  v,i=st[-1]\n  if i<len(g[v]):\n   u=g[v][i];st[-1]=(v,i+1)\n   if not seen[u]:seen[u]=1;st.append((u,0))\n  else:st.pop();o.append(v)\nfor i in range(n):\n if not seen[i]:dfs(i,g)\nseen=[0]*n;c=0\nfor s in reversed(o):\n if seen[s]:continue\n c+=1;st=[s];seen[s]=1\n while st:\n  v=st.pop()\n  for u in r[v]:\n   if not seen[u]:seen[u]=1;st.append(u)\nprint(c)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5 6\n0 1\n1 0\n1 2\n2 3\n3 2\n3 4\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "3 2\n0 1\n1 2\n",
      "output": "3",
      "hidden": true
    },
    {
      "input": "3 3\n0 1\n1 2\n2 0\n",
      "output": "1",
      "hidden": true
    }
  ],
  "exampleInput": "5 6\n0 1\n1 0\n1 2\n2 3\n3 2\n3 4",
  "exampleOutput": "3"
}),
  mk({
  "id": "mst_kruskal",
  "title": "Arbre couvrant minimal",
  "difficulty": "post_bac",
  "category": "graphs",
  "description": "Calcule le poids d’un arbre couvrant minimal d’un graphe non orienté pondéré.",
  "inputSpec": "n m puis m arêtes u v w.",
  "outputSpec": "Le poids, ou IMPOSSIBLE si le graphe n’est pas connexe.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[:2];e=[tuple(d[2+3*i:5+3*i]) for i in range(m)];e.sort(key=lambda x:x[2]);p=list(range(n));sz=[1]*n\ndef f(x):\n while p[x]!=x:p[x]=p[p[x]];x=p[x]\n return x\ns=0;c=0\nfor a,b,w in e:\n a=f(a);b=f(b)\n if a==b:continue\n if sz[a]<sz[b]:a,b=b,a\n p[b]=a;sz[a]+=sz[b];s+=w;c+=1\nprint(s if c==n-1 else 'IMPOSSIBLE')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "4 5\n0 1 1\n1 2 2\n2 3 1\n0 3 5\n0 2 4\n",
      "output": "4",
      "hidden": false
    },
    {
      "input": "3 1\n0 1 2\n",
      "output": "IMPOSSIBLE",
      "hidden": true
    },
    {
      "input": "1 0\n",
      "output": "0",
      "hidden": true
    }
  ],
  "exampleInput": "4 5\n0 1 1\n1 2 2\n2 3 1\n0 3 5\n0 2 4",
  "exampleOutput": "4"
}),
  mk({
  "id": "bellman_negative",
  "title": "Cycle négatif atteignable",
  "difficulty": "post_bac",
  "category": "graphs",
  "description": "Depuis une source s, détermine s’il existe un cycle de poids négatif atteignable.",
  "inputSpec": "n m s puis m arcs u v w.",
  "outputSpec": "OUI ou NON.",
  "constraints": "n ≤ 2000 ; m ≤ 10000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,m,s=d[:3];e=[tuple(d[3+3*i:6+3*i]) for i in range(m)];inf=10**30;dist=[inf]*n;dist[s]=0\nfor k in range(n):\n ch=False\n for u,v,w in e:\n  if dist[u]!=inf and dist[u]+w<dist[v]:dist[v]=dist[u]+w;ch=True\n if not ch:print('NON');break\nelse:print('OUI')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3 3 0\n0 1 1\n1 2 -3\n2 1 1\n",
      "output": "OUI",
      "hidden": false
    },
    {
      "input": "3 2 0\n0 1 2\n1 2 3\n",
      "output": "NON",
      "hidden": true
    },
    {
      "input": "4 2 0\n2 3 -5\n3 2 1\n",
      "output": "NON",
      "hidden": true
    }
  ],
  "exampleInput": "3 3 0\n0 1 1\n1 2 -3\n2 1 1",
  "exampleOutput": "OUI"
}),
  mk({
  "id": "floyd_query",
  "title": "Floyd-Warshall",
  "difficulty": "post_bac",
  "category": "graphs",
  "description": "Calcule la plus courte distance entre s et t dans un petit graphe orienté pondéré sans cycle négatif.",
  "inputSpec": "n m s t puis m arcs u v w.",
  "outputSpec": "La distance, ou -1.",
  "constraints": "n ≤ 250",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,m,s,t=d[:4];inf=10**15;a=[[inf]*n for _ in range(n)]\nfor i in range(n):a[i][i]=0\nfor i in range(m):u,v,w=d[4+3*i:7+3*i];a[u][v]=min(a[u][v],w)\nfor k in range(n):\n for i in range(n):\n  if a[i][k]==inf:continue\n  for j in range(n):\n   if a[k][j]<inf and a[i][k]+a[k][j]<a[i][j]:a[i][j]=a[i][k]+a[k][j]\nprint(-1 if a[s][t]==inf else a[s][t])\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "4 5 0 3\n0 1 5\n0 2 10\n1 2 2\n2 3 1\n1 3 10\n",
      "output": "8",
      "hidden": false
    },
    {
      "input": "3 1 0 2\n0 1 1\n",
      "output": "-1",
      "hidden": true
    },
    {
      "input": "2 2 0 1\n0 1 5\n0 1 2\n",
      "output": "2",
      "hidden": true
    }
  ],
  "exampleInput": "4 5 0 3\n0 1 5\n0 2 10\n1 2 2\n2 3 1\n1 3 10",
  "exampleOutput": "8"
}),
  mk({
  "id": "zero_one_bfs",
  "title": "0-1 BFS",
  "difficulty": "post_bac",
  "category": "graphs",
  "description": "Calcule une plus courte distance lorsque chaque arc a un poids 0 ou 1.",
  "inputSpec": "n m s t puis m arcs u v w.",
  "outputSpec": "La distance, ou -1.",
  "constraints": "n,m ≤ 300000 ; w ∈ {0,1}",
  "solutionPython": "from collections import deque\nimport sys\nd=list(map(int,sys.stdin.read().split()));n,m,s,t=d[:4];g=[[] for _ in range(n)]\nfor i in range(m):u,v,w=d[4+3*i:7+3*i];g[u].append((v,w))\ninf=10**9;dist=[inf]*n;dist[s]=0;q=deque([s])\nwhile q:\n v=q.popleft()\n for u,w in g[v]:\n  if dist[v]+w<dist[u]:dist[u]=dist[v]+w;(q.appendleft(u) if w==0 else q.append(u))\nprint(-1 if dist[t]==inf else dist[t])\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "4 4 0 3\n0 1 1\n0 2 0\n2 1 0\n1 3 1\n",
      "output": "1",
      "hidden": false
    },
    {
      "input": "3 1 0 2\n0 1 0\n",
      "output": "-1",
      "hidden": true
    },
    {
      "input": "2 1 0 1\n0 1 1\n",
      "output": "1",
      "hidden": true
    }
  ],
  "exampleInput": "4 4 0 3\n0 1 1\n0 2 0\n2 1 0\n1 3 1",
  "exampleOutput": "1"
}),
  mk({
  "id": "multisource_bfs",
  "title": "BFS multi-source",
  "difficulty": "post_bac",
  "category": "graphs",
  "description": "Plusieurs sources sont actives à distance 0. Donne la distance minimale de chaque sommet à une source.",
  "inputSpec": "n m k, k sources, puis m arêtes non orientées.",
  "outputSpec": "n distances, -1 pour inaccessible.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "from collections import deque\nimport sys\nd=list(map(int,sys.stdin.read().split()));n,m,k=d[:3];src=d[3:3+k];g=[[] for _ in range(n)];off=3+k\nfor i in range(m):u,v=d[off+2*i:off+2*i+2];g[u].append(v);g[v].append(u)\ndist=[-1]*n;q=deque()\nfor s in src:dist[s]=0;q.append(s)\nwhile q:\n v=q.popleft()\n for u in g[v]:\n  if dist[u]<0:dist[u]=dist[v]+1;q.append(u)\nprint(*dist)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "6 4 2\n0 5\n0 1\n1 2\n2 3\n4 5\n",
      "output": "0 1 2 3 1 0",
      "hidden": false
    },
    {
      "input": "3 0 1\n1\n",
      "output": "-1 0 -1",
      "hidden": true
    },
    {
      "input": "4 3 1\n2\n0 1\n1 2\n2 3\n",
      "output": "2 1 0 1",
      "hidden": true
    }
  ],
  "exampleInput": "6 4 2\n0 5\n0 1\n1 2\n2 3\n4 5",
  "exampleOutput": "0 1 2 3 1 0"
}),
  mk({
  "id": "grid_weighted",
  "title": "Grille pondérée",
  "difficulty": "post_bac",
  "category": "graphs",
  "description": "Chaque case porte un coût d’entrée. Calcule le coût minimal pour aller de (0,0) à (h-1,w-1), coût de départ inclus.",
  "inputSpec": "h w puis h lignes de coûts positifs.",
  "outputSpec": "Le coût minimal.",
  "constraints": "h*w ≤ 200000 ; coûts ≥ 0",
  "solutionPython": "import heapq\nh,w=map(int,input().split());a=[list(map(int,input().split())) for _ in range(h)];inf=10**30;dist=[[inf]*w for _ in range(h)];dist[0][0]=a[0][0];q=[(a[0][0],0,0)]\nwhile q:\n d,i,j=heapq.heappop(q)\n if d!=dist[i][j]:continue\n for di,dj in ((1,0),(-1,0),(0,1),(0,-1)):\n  x,y=i+di,j+dj\n  if 0<=x<h and 0<=y<w and d+a[x][y]<dist[x][y]:dist[x][y]=d+a[x][y];heapq.heappush(q,(dist[x][y],x,y))\nprint(dist[-1][-1])\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3 3\n1 9 1\n1 9 1\n1 1 1\n",
      "output": "5",
      "hidden": false
    },
    {
      "input": "1 1\n7\n",
      "output": "7",
      "hidden": true
    },
    {
      "input": "2 2\n1 2\n3 4\n",
      "output": "7",
      "hidden": true
    }
  ],
  "exampleInput": "3 3\n1 9 1\n1 9 1\n1 1 1",
  "exampleOutput": "5"
}),
  mk({
  "id": "knapsack",
  "title": "Sac à dos, capacité limitée",
  "difficulty": "post_bac",
  "category": "dynamic_programming",
  "description": "Maximise la valeur totale d’objets, chaque objet utilisable au plus une fois, sous une capacité W.",
  "inputSpec": "n W puis n lignes poids valeur.",
  "outputSpec": "La valeur maximale.",
  "constraints": "n ≤ 200 ; W ≤ 100000",
  "solutionPython": "n,W=map(int,input().split());dp=[0]*(W+1)\nfor _ in range(n):\n w,v=map(int,input().split())\n for x in range(W,w-1,-1):dp[x]=max(dp[x],dp[x-w]+v)\nprint(max(dp))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3 5\n2 3\n3 4\n4 5\n",
      "output": "7",
      "hidden": false
    },
    {
      "input": "2 1\n2 10\n3 20\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "4 7\n1 1\n3 5\n4 6\n5 7\n",
      "output": "11",
      "hidden": true
    }
  ],
  "exampleInput": "3 5\n2 3\n3 4\n4 5",
  "exampleOutput": "7"
}),
  mk({
  "id": "subset_sum",
  "title": "Somme de sous-ensemble",
  "difficulty": "post_bac",
  "category": "dynamic_programming",
  "description": "Détermine si une somme S peut être obtenue en choisissant chaque entier positif au plus une fois.",
  "inputSpec": "n S puis n valeurs positives.",
  "outputSpec": "OUI ou NON.",
  "constraints": "n ≤ 200 ; S ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,S=d[:2];bits=1\nfor x in d[2:2+n]:bits|=bits<<x\nprint('OUI' if (bits>>S)&1 else 'NON')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5 11\n2 3 7 8 10\n",
      "output": "OUI",
      "hidden": false
    },
    {
      "input": "3 1\n2 4 6\n",
      "output": "NON",
      "hidden": true
    },
    {
      "input": "4 0\n1 2 3 4\n",
      "output": "OUI",
      "hidden": true
    }
  ],
  "exampleInput": "5 11\n2 3 7 8 10",
  "exampleOutput": "OUI"
}),
  mk({
  "id": "edit_distance",
  "title": "Distance d’édition",
  "difficulty": "post_bac",
  "category": "dynamic_programming",
  "description": "Calcule la distance de Levenshtein entre deux chaînes avec insertion, suppression et substitution de coût 1.",
  "inputSpec": "Deux lignes.",
  "outputSpec": "La distance minimale.",
  "constraints": "Longueurs ≤ 3000",
  "solutionPython": "a=input().rstrip('\\n');b=input().rstrip('\\n');prev=list(range(len(b)+1))\nfor i,x in enumerate(a,1):\n cur=[i]+[0]*len(b)\n for j,y in enumerate(b,1):cur[j]=min(prev[j]+1,cur[j-1]+1,prev[j-1]+(x!=y))\n prev=cur\nprint(prev[-1])\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "kitten\nsitting\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "abc\nabc\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "\na\n",
      "output": "1",
      "hidden": true
    }
  ],
  "exampleInput": "kitten\nsitting",
  "exampleOutput": "3"
}),
  mk({
  "id": "lcs",
  "title": "Plus longue sous-suite commune",
  "difficulty": "post_bac",
  "category": "dynamic_programming",
  "description": "Calcule la longueur de la plus longue sous-suite commune à deux chaînes.",
  "inputSpec": "Deux lignes.",
  "outputSpec": "La longueur de la LCS.",
  "constraints": "Longueurs ≤ 2500",
  "solutionPython": "a=input().rstrip('\\n');b=input().rstrip('\\n');dp=[0]*(len(b)+1)\nfor x in a:\n prev=0\n for j,y in enumerate(b,1):\n  old=dp[j];dp[j]=prev+1 if x==y else max(dp[j],dp[j-1]);prev=old\nprint(dp[-1])\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "abcde\nace\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "abc\ndef\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "aaaa\naa\n",
      "output": "2",
      "hidden": true
    }
  ],
  "exampleInput": "abcde\nace",
  "exampleOutput": "3"
}),
  mk({
  "id": "interval_schedule",
  "title": "Sélection d’intervalles",
  "difficulty": "post_bac",
  "category": "greedy",
  "description": "Choisis un nombre maximal d’intervalles deux à deux disjoints (un intervalle peut commencer quand le précédent finit).",
  "inputSpec": "n puis n lignes début fin.",
  "outputSpec": "Le nombre maximal.",
  "constraints": "n ≤ 200000",
  "solutionPython": "n=int(input());a=[tuple(map(int,input().split())) for _ in range(n)];a.sort(key=lambda x:(x[1],x[0]));end=-10**30;c=0\nfor s,e in a:\n if s>=end:c+=1;end=e\nprint(c)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n1 3\n2 5\n3 4\n5 7\n6 8\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "0\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "3\n1 10\n2 3\n3 4\n",
      "output": "2",
      "hidden": true
    }
  ],
  "exampleInput": "5\n1 3\n2 5\n3 4\n5 7\n6 8",
  "exampleOutput": "3"
}),
  mk({
  "id": "weighted_intervals",
  "title": "Intervalles pondérés",
  "difficulty": "post_bac",
  "category": "dynamic_programming",
  "description": "Maximise la somme des gains d’intervalles compatibles.",
  "inputSpec": "n puis n lignes début fin gain.",
  "outputSpec": "Le gain maximal.",
  "constraints": "n ≤ 200000",
  "solutionPython": "import bisect\nn=int(input());a=[tuple(map(int,input().split())) for _ in range(n)];a.sort(key=lambda x:x[1]);ends=[x[1] for x in a];dp=[0]*(n+1)\nfor i,(s,e,w) in enumerate(a,1):j=bisect.bisect_right(ends,s,0,i-1);dp[i]=max(dp[i-1],dp[j]+w)\nprint(dp[n])\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "4\n1 3 5\n2 5 6\n4 6 5\n6 7 4\n",
      "output": "14",
      "hidden": false
    },
    {
      "input": "1\n0 10 7\n",
      "output": "7",
      "hidden": true
    },
    {
      "input": "3\n1 2 3\n2 3 4\n1 3 10\n",
      "output": "10",
      "hidden": true
    }
  ],
  "exampleInput": "4\n1 3 5\n2 5 6\n4 6 5\n6 7 4",
  "exampleOutput": "14"
}),
  mk({
  "id": "kadane",
  "title": "Kadane, segment optimal",
  "difficulty": "post_bac",
  "category": "dynamic_programming",
  "description": "Trouve la somme maximale d’un sous-tableau contigu non vide.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "La somme maximale.",
  "constraints": "n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]];cur=best=a[0]\nfor x in a[1:]:cur=max(x,cur+x);best=max(best,cur)\nprint(best)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "8\n-2 1 -3 4 -1 2 1 -5\n",
      "output": "6",
      "hidden": false
    },
    {
      "input": "3\n-5 -2 -8\n",
      "output": "-2",
      "hidden": true
    },
    {
      "input": "4\n1 2 3 4\n",
      "output": "10",
      "hidden": true
    }
  ],
  "exampleInput": "8\n-2 1 -3 4 -1 2 1 -5",
  "exampleOutput": "6"
}),
  mk({
  "id": "circular_kadane",
  "title": "Sous-tableau circulaire maximal",
  "difficulty": "post_bac",
  "category": "dynamic_programming",
  "description": "Trouve la somme maximale d’un sous-tableau contigu non vide dans un tableau circulaire.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "La somme maximale.",
  "constraints": "n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]]\ndef kad(x):\n c=b=x[0]\n for v in x[1:]:c=max(v,c+v);b=max(b,c)\n return b\nmx=kad(a)\nif mx<0:print(mx)\nelse:print(max(mx,sum(a)+kad([-x for x in a])))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n5 -3 5 -2 1\n",
      "output": "9",
      "hidden": false
    },
    {
      "input": "3\n-5 -2 -8\n",
      "output": "-2",
      "hidden": true
    },
    {
      "input": "4\n1 2 3 4\n",
      "output": "10",
      "hidden": true
    }
  ],
  "exampleInput": "5\n5 -3 5 -2 1",
  "exampleOutput": "9"
}),
  mk({
  "id": "next_greater",
  "title": "Prochain élément supérieur",
  "difficulty": "post_bac",
  "category": "stack",
  "description": "Pour chaque position, trouve la première valeur strictement supérieure située à droite.",
  "inputSpec": "n puis n entiers.",
  "outputSpec": "n valeurs, -1 lorsqu’il n’y en a pas.",
  "constraints": "n ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]];ans=[-1]*len(a);st=[]\nfor i,x in enumerate(a):\n while st and a[st[-1]]<x:ans[st.pop()]=x\n st.append(i)\nprint(*ans)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5\n2 1 2 4 3\n",
      "output": "4 2 4 -1 -1",
      "hidden": false
    },
    {
      "input": "4\n4 3 2 1\n",
      "output": "-1 -1 -1 -1",
      "hidden": true
    },
    {
      "input": "3\n1 2 3\n",
      "output": "2 3 -1",
      "hidden": true
    }
  ],
  "exampleInput": "5\n2 1 2 4 3",
  "exampleOutput": "4 2 4 -1 -1"
}),
  mk({
  "id": "sliding_min",
  "title": "Minimum glissant",
  "difficulty": "post_bac",
  "category": "deque",
  "description": "Pour chaque fenêtre de longueur k, affiche son minimum en O(n).",
  "inputSpec": "n k puis n entiers.",
  "outputSpec": "n-k+1 minima.",
  "constraints": "1 ≤ k ≤ n ≤ 200000",
  "solutionPython": "from collections import deque\nimport sys\nd=list(map(int,sys.stdin.read().split()));n,k=d[:2];a=d[2:2+n];q=deque();o=[]\nfor i,x in enumerate(a):\n while q and a[q[-1]]>=x:q.pop()\n q.append(i)\n if q[0]<=i-k:q.popleft()\n if i>=k-1:o.append(a[q[0]])\nprint(*o)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "7 3\n4 2 5 1 3 0 6\n",
      "output": "2 1 1 0 0",
      "hidden": false
    },
    {
      "input": "4 1\n9 8 7 6\n",
      "output": "9 8 7 6",
      "hidden": true
    },
    {
      "input": "5 5\n3 1 4 1 5\n",
      "output": "1",
      "hidden": true
    }
  ],
  "exampleInput": "7 3\n4 2 5 1 3 0 6",
  "exampleOutput": "2 1 1 0 0"
}),
  mk({
  "id": "kth_ancestor",
  "title": "K-ième ancêtre",
  "difficulty": "post_bac",
  "category": "trees",
  "description": "Réponds à des requêtes (v,k) demandant le k-ième ancêtre de v dans un arbre enraciné.",
  "inputSpec": "n q, n parents (-1 racine), puis q couples v k.",
  "outputSpec": "Un sommet par requête, ou -1.",
  "constraints": "n,q ≤ 200000 ; k ≤ 10¹⁸",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,q=d[:2];p=d[2:2+n];LOG=61;up=[p[:]]\nfor j in range(1,LOG):up.append([-1 if x==-1 else up[j-1][x] for x in up[j-1]])\no=[];idx=2+n\nfor t in range(q):\n v,k=d[idx+2*t:idx+2*t+2];b=0\n while k and v!=-1:\n  if k&1:v=up[b][v]\n  k>>=1;b+=1\n o.append(str(v))\nprint('\\n'.join(o))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5 3\n-1 0 0 1 3\n4 1\n4 2\n4 4\n",
      "output": "3\n1\n-1",
      "hidden": false
    },
    {
      "input": "1 2\n-1\n0 0\n0 1\n",
      "output": "0\n-1",
      "hidden": true
    },
    {
      "input": "4 2\n-1 0 1 2\n3 3\n2 1\n",
      "output": "0\n1",
      "hidden": true
    }
  ],
  "exampleInput": "5 3\n-1 0 0 1 3\n4 1\n4 2\n4 4",
  "exampleOutput": "3\n1\n-1"
}),
  mk({
  "id": "lca",
  "title": "Plus proche ancêtre commun",
  "difficulty": "post_bac",
  "category": "trees",
  "description": "Réponds à des requêtes LCA(u,v) dans un arbre enraciné.",
  "inputSpec": "n q, n parents, puis q couples u v.",
  "outputSpec": "Un LCA par ligne.",
  "constraints": "n,q ≤ 200000",
  "solutionPython": "import sys\nd=list(map(int,sys.stdin.read().split()));n,q=d[:2];p=d[2:2+n];LOG=(n+1).bit_length();ch=[[] for _ in range(n)];root=0\nfor i,x in enumerate(p):\n if x==-1:root=i\n else:ch[x].append(i)\ndep=[0]*n;st=[root]\nwhile st:\n v=st.pop()\n for u in ch[v]:dep[u]=dep[v]+1;st.append(u)\nup=[[0 if x==-1 else x for x in p]]\nfor _ in range(1,LOG):up.append([up[-1][up[-1][i]] for i in range(n)])\ndef jump(v,k):\n b=0\n while k:\n  if k&1:v=up[b][v]\n  k//=2;b+=1\n return v\ndef lca(a,b):\n if dep[a]<dep[b]:a,b=b,a\n a=jump(a,dep[a]-dep[b])\n if a==b:return a\n for j in range(LOG-1,-1,-1):\n  if up[j][a]!=up[j][b]:a=up[j][a];b=up[j][b]\n return up[0][a]\nidx=2+n;print('\\n'.join(str(lca(*d[idx+2*i:idx+2*i+2])) for i in range(q)))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "7 3\n-1 0 0 1 1 2 2\n3 4\n3 5\n5 6\n",
      "output": "1\n0\n2",
      "hidden": false
    },
    {
      "input": "1 1\n-1\n0 0\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "4 2\n-1 0 1 2\n3 1\n2 3\n",
      "output": "1\n2",
      "hidden": true
    }
  ],
  "exampleInput": "7 3\n-1 0 0 1 1 2 2\n3 4\n3 5\n5 6",
  "exampleOutput": "1\n0\n2"
}),
  mk({
  "id": "totient",
  "title": "Indicatrice d’Euler",
  "difficulty": "post_bac",
  "category": "number_theory",
  "description": "Calcule φ(n), le nombre d’entiers de 1 à n premiers avec n.",
  "inputSpec": "Un entier n.",
  "outputSpec": "φ(n).",
  "constraints": "1 ≤ n ≤ 10¹²",
  "solutionPython": "n=int(input());r=n;p=2;x=n\nwhile p*p<=x:\n if x%p==0:\n  while x%p==0:x//=p\n  r-=r//p\n p+=1 if p==2 else 2\nif x>1:r-=r//x\nprint(r)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "36\n",
      "output": "12",
      "hidden": false
    },
    {
      "input": "13\n",
      "output": "12",
      "hidden": true
    },
    {
      "input": "1\n",
      "output": "1",
      "hidden": true
    }
  ],
  "exampleInput": "36",
  "exampleOutput": "12"
}),
  mk({
  "id": "mod_inverse",
  "title": "Inverse modulaire",
  "difficulty": "post_bac",
  "category": "number_theory",
  "description": "Trouve l’inverse de a modulo m lorsqu’il existe.",
  "inputSpec": "a m.",
  "outputSpec": "L’inverse dans [0,m-1], ou IMPOSSIBLE.",
  "constraints": "1 ≤ m ≤ 10¹⁸",
  "solutionPython": "def eg(a,b):\n if b==0:return a,1,0\n g,x,y=eg(b,a%b);return g,y,x-(a//b)*y\na,m=map(int,input().split());g,x,_=eg(a,m);print(x%m if g==1 else 'IMPOSSIBLE')\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "3 11\n",
      "output": "4",
      "hidden": false
    },
    {
      "input": "6 9\n",
      "output": "IMPOSSIBLE",
      "hidden": true
    },
    {
      "input": "10 17\n",
      "output": "12",
      "hidden": true
    }
  ],
  "exampleInput": "3 11",
  "exampleOutput": "4"
}),
  mk({
  "id": "longest_dag",
  "title": "Plus long chemin dans un DAG",
  "difficulty": "post_bac",
  "category": "graphs",
  "description": "Calcule la longueur maximale en nombre d’arêtes d’un chemin dans un graphe orienté acyclique.",
  "inputSpec": "n m puis m arcs.",
  "outputSpec": "La longueur maximale.",
  "constraints": "n,m ≤ 200000 ; graphe acyclique",
  "solutionPython": "from collections import deque\nimport sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[:2];g=[[] for _ in range(n)];ind=[0]*n\nfor i in range(m):u,v=d[2+2*i:4+2*i];g[u].append(v);ind[v]+=1\nq=deque(i for i,x in enumerate(ind) if x==0);dp=[0]*n\nwhile q:\n v=q.popleft()\n for u in g[v]:dp[u]=max(dp[u],dp[v]+1);ind[u]-=1;q.append(u) if ind[u]==0 else None\nprint(max(dp,default=0))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5 5\n0 1\n0 2\n1 3\n2 3\n3 4\n",
      "output": "3",
      "hidden": false
    },
    {
      "input": "3 0\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "4 3\n0 1\n1 2\n2 3\n",
      "output": "3",
      "hidden": true
    }
  ],
  "exampleInput": "5 5\n0 1\n0 2\n1 3\n2 3\n3 4",
  "exampleOutput": "3"
}),
  mk({
  "id": "bridges",
  "title": "Ponts d’un graphe",
  "difficulty": "post_bac",
  "category": "graphs",
  "description": "Compte les arêtes dont la suppression augmente le nombre de composantes connexes.",
  "inputSpec": "n m puis m arêtes non orientées.",
  "outputSpec": "Le nombre de ponts.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "import sys\nsys.setrecursionlimit(500000);d=list(map(int,sys.stdin.read().split()));n,m=d[:2];g=[[] for _ in range(n)]\nfor i in range(m):u,v=d[2+2*i:4+2*i];g[u].append((v,i));g[v].append((u,i))\ntin=[-1]*n;low=[0]*n;tim=0;ans=0\ndef dfs(v,pe=-1):\n global tim,ans\n tin[v]=low[v]=tim;tim+=1\n for u,e in g[v]:\n  if e==pe:continue\n  if tin[u]>=0:low[v]=min(low[v],tin[u])\n  else:\n   dfs(u,e);low[v]=min(low[v],low[u]);ans+=low[u]>tin[v]\nfor i in range(n):\n if tin[i]<0:dfs(i)\nprint(ans)\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5 5\n0 1\n1 2\n2 0\n1 3\n3 4\n",
      "output": "2",
      "hidden": false
    },
    {
      "input": "3 3\n0 1\n1 2\n2 0\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "4 3\n0 1\n1 2\n2 3\n",
      "output": "3",
      "hidden": true
    }
  ],
  "exampleInput": "5 5\n0 1\n1 2\n2 0\n1 3\n3 4",
  "exampleOutput": "2"
}),
  mk({
  "id": "articulation",
  "title": "Points d’articulation",
  "difficulty": "post_bac",
  "category": "graphs",
  "description": "Compte les sommets dont la suppression augmente le nombre de composantes connexes.",
  "inputSpec": "n m puis m arêtes non orientées.",
  "outputSpec": "Le nombre de points d’articulation.",
  "constraints": "n,m ≤ 200000",
  "solutionPython": "import sys\nsys.setrecursionlimit(500000);d=list(map(int,sys.stdin.read().split()));n,m=d[:2];g=[[] for _ in range(n)]\nfor i in range(m):u,v=d[2+2*i:4+2*i];g[u].append(v);g[v].append(u)\ntin=[-1]*n;low=[0]*n;cut=[False]*n;tim=0\ndef dfs(v,p=-1):\n global tim\n tin[v]=low[v]=tim;tim+=1;ch=0\n for u in g[v]:\n  if u==p:continue\n  if tin[u]>=0:low[v]=min(low[v],tin[u])\n  else:\n   dfs(u,v);low[v]=min(low[v],low[u]);ch+=1\n   if p!=-1 and low[u]>=tin[v]:cut[v]=True\n if p==-1 and ch>1:cut[v]=True\nfor i in range(n):\n if tin[i]<0:dfs(i)\nprint(sum(cut))\n",
  "botDelay": 45,
  "tests": [
    {
      "input": "5 5\n0 1\n1 2\n2 0\n1 3\n3 4\n",
      "output": "2",
      "hidden": false
    },
    {
      "input": "3 3\n0 1\n1 2\n2 0\n",
      "output": "0",
      "hidden": true
    },
    {
      "input": "4 3\n0 1\n1 2\n2 3\n",
      "output": "2",
      "hidden": true
    }
  ],
  "exampleInput": "5 5\n0 1\n1 2\n2 0\n1 3\n3 4",
  "exampleOutput": "2"
})
];
