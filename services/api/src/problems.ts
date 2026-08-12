import type { LevelFilter, Problem, PublicProblem } from "./types.js";
import { GENERATED_PROBLEMS } from "./generatedProblems.js";

const pyStarter = "def main():\n    # lis stdin puis affiche la réponse\n    pass\n\nif __name__ == '__main__':\n    main()\n";
const cStarter = "#include <stdio.h>\n\nint main(void) {\n    return 0;\n}\n";
const mlStarter = "let () =\n  (* lis stdin puis affiche la réponse *)\n  ()\n";

function base(problem: Omit<Problem, "starterCode">): Problem {
  return { ...problem, starterCode: { python: pyStarter, c: cStarter, ocaml: mlStarter } };
}

export const CORE_PROBLEMS: Problem[] = [
  base({
    id: "somme_tableau", title: "Somme d'un tableau", difficulty: "pre_bac", category: "math",
    description: "On te donne une suite d'entiers. Calcule la somme de tous ses termes.",
    inputSpec: "Première ligne : n. Deuxième ligne : n entiers.", outputSpec: "Un entier : la somme.", constraints: "1 ≤ n ≤ 100000 ; |aᵢ| ≤ 10⁹",
    exampleInput: "5\n3 -1 7 2 4", exampleOutput: "15",
    tests: [{ input: "5\n3 -1 7 2 4\n", output: "15" }, { input: "1\n-8\n", output: "-8", hidden: true }, { input: "6\n0 0 0 0 0 0\n", output: "0", hidden: true }],
    solutionPython: "import sys\na=list(map(int,sys.stdin.read().split()))\nprint(sum(a[1:1+a[0]]))\n", botDelay: 18
  }),
  base({
    id: "minimum_maximum", title: "Minimum et maximum", difficulty: "pre_bac", category: "math",
    description: "Trouve en un seul parcours la plus petite et la plus grande valeur d'un tableau.",
    inputSpec: "n puis n entiers.", outputSpec: "Le minimum puis le maximum, séparés par un espace.", constraints: "1 ≤ n ≤ 100000",
    exampleInput: "6\n8 2 9 -4 9 3", exampleOutput: "-4 9",
    tests: [{ input: "6\n8 2 9 -4 9 3\n", output: "-4 9" }, { input: "1\n42\n", output: "42 42", hidden: true }, { input: "4\n-5 -2 -9 -3\n", output: "-9 -2", hidden: true }],
    solutionPython: "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]]\nprint(min(a),max(a))\n", botDelay: 20
  }),
  base({
    id: "compter_occurrences", title: "Compter les occurrences", difficulty: "pre_bac", category: "search",
    description: "Compte combien de fois une valeur x apparaît dans un tableau.",
    inputSpec: "n, puis n entiers, puis x.", outputSpec: "Le nombre d'occurrences de x.", constraints: "1 ≤ n ≤ 200000",
    exampleInput: "7\n2 4 2 9 2 5 4\n2", exampleOutput: "3",
    tests: [{ input: "7\n2 4 2 9 2 5 4\n2\n", output: "3" }, { input: "4\n1 2 3 4\n9\n", output: "0", hidden: true }, { input: "5\n6 6 6 6 6\n6\n", output: "5", hidden: true }],
    solutionPython: "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];x=d[1+n]\nprint(a.count(x))\n", botDelay: 22
  }),
  base({
    id: "pgcd_euclide", title: "PGCD par l'algorithme d'Euclide", difficulty: "pre_bac", category: "math",
    description: "Calcule le plus grand diviseur commun de deux entiers avec l'algorithme d'Euclide.",
    inputSpec: "Deux entiers a et b.", outputSpec: "pgcd(a, b).", constraints: "0 ≤ a,b ≤ 10¹⁸ ; au moins l'un est non nul",
    exampleInput: "84 30", exampleOutput: "6",
    tests: [{ input: "84 30\n", output: "6" }, { input: "17 13\n", output: "1", hidden: true }, { input: "0 42\n", output: "42", hidden: true }],
    solutionPython: "import math,sys\na,b=map(int,sys.stdin.read().split())\nprint(math.gcd(a,b))\n", botDelay: 26
  }),
  base({
    id: "nombres_premiers", title: "Nombres premiers", difficulty: "pre_bac", category: "math",
    description: "Détermine si l'entier n est premier. Une réponse en racine de n suffit.",
    inputSpec: "Un entier n.", outputSpec: "OUI si n est premier, sinon NON.", constraints: "0 ≤ n ≤ 10⁹",
    exampleInput: "97", exampleOutput: "OUI",
    tests: [{ input: "97\n", output: "OUI" }, { input: "1\n", output: "NON", hidden: true }, { input: "221\n", output: "NON", hidden: true }],
    solutionPython: "import sys,math\nn=int(sys.stdin.read())\nok=n>=2 and all(n%d for d in range(2,int(math.isqrt(n))+1))\nprint('OUI' if ok else 'NON')\n", botDelay: 31
  }),
  base({
    id: "fibonacci_iteratif", title: "Suite de Fibonacci", difficulty: "pre_bac", category: "dynamic_programming",
    description: "Calcule Fₙ avec F₀=0 et F₁=1, sans récursion exponentielle.",
    inputSpec: "Un entier n.", outputSpec: "Fₙ.", constraints: "0 ≤ n ≤ 90",
    exampleInput: "10", exampleOutput: "55",
    tests: [{ input: "10\n", output: "55" }, { input: "0\n", output: "0", hidden: true }, { input: "50\n", output: "12586269025", hidden: true }],
    solutionPython: "n=int(input());a,b=0,1\nfor _ in range(n):a,b=b,a+b\nprint(a)\n", botDelay: 24
  }),
  base({
    id: "palindrome", title: "Palindrome", difficulty: "pre_bac", category: "strings",
    description: "Dis si un mot se lit de la même façon de gauche à droite et de droite à gauche.",
    inputSpec: "Une chaîne sans espaces.", outputSpec: "OUI ou NON.", constraints: "1 ≤ longueur ≤ 200000",
    exampleInput: "ressasser", exampleOutput: "OUI",
    tests: [{ input: "ressasser\n", output: "OUI" }, { input: "algorithme\n", output: "NON", hidden: true }, { input: "a\n", output: "OUI", hidden: true }],
    solutionPython: "s=input().strip()\nprint('OUI' if s==s[::-1] else 'NON')\n", botDelay: 17
  }),
  base({
    id: "inverser_chaine", title: "Inverser une chaîne", difficulty: "pre_bac", category: "strings",
    description: "Affiche les caractères d'une chaîne dans l'ordre inverse.",
    inputSpec: "Une ligne de texte.", outputSpec: "La ligne inversée.", constraints: "Longueur ≤ 200000",
    exampleInput: "terminal", exampleOutput: "lanimret",
    tests: [{ input: "terminal\n", output: "lanimret" }, { input: "abcba\n", output: "abcba", hidden: true }],
    solutionPython: "print(input()[::-1])\n", botDelay: 16
  }),
  base({
    id: "recherche_lineaire", title: "Recherche linéaire", difficulty: "pre_bac", category: "search",
    description: "Retrouve la première position d'une valeur x dans un tableau non trié.",
    inputSpec: "n, puis n entiers, puis x.", outputSpec: "Premier indice de x, ou -1.", constraints: "1 ≤ n ≤ 200000",
    exampleInput: "5\n8 4 7 4 1\n4", exampleOutput: "1",
    tests: [{ input: "5\n8 4 7 4 1\n4\n", output: "1" }, { input: "3\n1 2 3\n7\n", output: "-1", hidden: true }],
    solutionPython: "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];x=d[1+n]\nprint(a.index(x) if x in a else -1)\n", botDelay: 19
  }),
  base({
    id: "recherche_dichotomique", title: "Recherche dichotomique", difficulty: "bac_nsi", category: "search",
    description: "Un tableau est trié. Retrouve la position d'une valeur en divisant la zone de recherche par deux.",
    inputSpec: "n, puis le tableau trié, puis x.", outputSpec: "Indice de x, ou -1.", constraints: "1 ≤ n ≤ 200000",
    exampleInput: "6\n1 4 7 9 15 22\n9", exampleOutput: "3",
    tests: [{ input: "6\n1 4 7 9 15 22\n9\n", output: "3" }, { input: "5\n2 4 6 8 10\n2\n", output: "0", hidden: true }, { input: "5\n2 4 6 8 10\n11\n", output: "-1", hidden: true }],
    solutionPython: "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];x=d[1+n]\nl,r=0,n-1\nwhile l<=r:\n m=(l+r)//2\n if a[m]==x: print(m);break\n if a[m]<x:l=m+1\n else:r=m-1\nelse:print(-1)\n", botDelay: 34
  }),
  base({
    id: "tri_insertion", title: "Tri par insertion", difficulty: "bac_nsi", category: "sorting",
    description: "Trie un tableau par insertion, comme si tu insérais chaque carte à sa place dans une main déjà triée.",
    inputSpec: "n puis n entiers.", outputSpec: "Le tableau trié croissant.", constraints: "1 ≤ n ≤ 5000",
    exampleInput: "6\n7 2 9 1 5 3", exampleOutput: "1 2 3 5 7 9",
    tests: [{ input: "6\n7 2 9 1 5 3\n", output: "1 2 3 5 7 9" }, { input: "4\n4 3 2 1\n", output: "1 2 3 4", hidden: true }],
    solutionPython: "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:]\nfor i in range(1,len(a)):\n x=a[i];j=i-1\n while j>=0 and a[j]>x:a[j+1]=a[j];j-=1\n a[j+1]=x\nprint(*a)\n", botDelay: 38
  }),
  base({
    id: "anagrammes", title: "Anagrammes", difficulty: "bac_nsi", category: "strings",
    description: "Deux mots sont anagrammes s'ils contiennent exactement les mêmes lettres avec les mêmes multiplicités.",
    inputSpec: "Deux lignes, une chaîne par ligne.", outputSpec: "OUI ou NON.", constraints: "Lettres minuscules ; longueur ≤ 200000",
    exampleInput: "chien\nniche", exampleOutput: "OUI",
    tests: [{ input: "chien\nniche\n", output: "OUI" }, { input: "python\ntyphonx\n", output: "NON", hidden: true }],
    solutionPython: "from collections import Counter\na=input().strip();b=input().strip();print('OUI' if Counter(a)==Counter(b) else 'NON')\n", botDelay: 28
  }),
  base({
    id: "maximum_indice", title: "Maximum et son indice", difficulty: "bac_nsi", category: "search",
    description: "Affiche la valeur maximale d'un tableau ainsi que l'indice de sa première occurrence.",
    inputSpec: "n puis n entiers.", outputSpec: "maximum puis indice.", constraints: "1 ≤ n ≤ 100000",
    exampleInput: "5\n2 9 3 9 1", exampleOutput: "9 1",
    tests: [{ input: "5\n2 9 3 9 1\n", output: "9 1" }, { input: "3\n-4 -2 -8\n", output: "-2 1", hidden: true }],
    solutionPython: "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:];m=max(a);print(m,a.index(m))\n", botDelay: 24
  }),
  base({
    id: "crible_eratosthene", title: "Crible d'Ératosthène", difficulty: "bac_nsi", category: "math",
    description: "Compte combien de nombres premiers sont inférieurs ou égaux à n avec un crible.",
    inputSpec: "Un entier n.", outputSpec: "Le nombre de nombres premiers ≤ n.", constraints: "0 ≤ n ≤ 2 000 000",
    exampleInput: "20", exampleOutput: "8",
    tests: [{ input: "20\n", output: "8" }, { input: "1\n", output: "0", hidden: true }, { input: "100\n", output: "25", hidden: true }],
    solutionPython: "n=int(input());s=[True]*(n+1);\nif n>=0:s[0]=False\nif n>=1:s[1]=False\np=2\nwhile p*p<=n:\n if s[p]:s[p*p:n+1:p]=[False]*(((n-p*p)//p)+1)\n p+=1\nprint(sum(s))\n", botDelay: 42
  }),
  base({
    id: "parentheses_equilibrees", title: "Parenthèses équilibrées", difficulty: "post_bac", category: "stacks",
    description: "Décide si une expression ne contenant que (), [] et {} est correctement imbriquée.",
    inputSpec: "Une chaîne sans espaces.", outputSpec: "OUI ou NON.", constraints: "Longueur ≤ 200000",
    exampleInput: "{[()()]}", exampleOutput: "OUI",
    tests: [{ input: "{[()()]}\n", output: "OUI" }, { input: "([)]\n", output: "NON", hidden: true }, { input: "\n", output: "OUI", hidden: true }],
    solutionPython: "s=input().strip();st=[];m={')':'(',']':'[','}':'{'}\nok=True\nfor c in s:\n if c in '([{':st.append(c)\n elif not st or st.pop()!=m[c]:ok=False;break\nprint('OUI' if ok and not st else 'NON')\n", botDelay: 36
  }),
  base({
    id: "sous_tableau_max", title: "Sous-tableau de somme maximale", difficulty: "post_bac", category: "dynamic_programming",
    description: "Trouve la plus grande somme obtenue par un sous-tableau contigu non vide.",
    inputSpec: "n puis n entiers.", outputSpec: "La somme maximale.", constraints: "1 ≤ n ≤ 200000",
    exampleInput: "8\n-2 1 -3 4 -1 2 1 -5", exampleOutput: "6",
    tests: [{ input: "8\n-2 1 -3 4 -1 2 1 -5\n", output: "6" }, { input: "4\n-8 -3 -6 -2\n", output: "-2", hidden: true }],
    solutionPython: "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:];cur=best=a[0]\nfor x in a[1:]:cur=max(x,cur+x);best=max(best,cur)\nprint(best)\n", botDelay: 40
  }),
  base({
    id: "distance_edition", title: "Distance d'édition", difficulty: "post_bac", category: "dynamic_programming",
    description: "Calcule le nombre minimal d'insertions, suppressions et substitutions pour transformer une chaîne en une autre.",
    inputSpec: "Deux lignes contenant les deux chaînes.", outputSpec: "La distance de Levenshtein.", constraints: "Longueurs ≤ 1200",
    exampleInput: "chat\nchut", exampleOutput: "1",
    tests: [{ input: "chat\nchut\n", output: "1" }, { input: "kitten\nsitting\n", output: "3", hidden: true }, { input: "abc\nabc\n", output: "0", hidden: true }],
    solutionPython: "a=input().rstrip();b=input().rstrip();dp=list(range(len(b)+1))\nfor i,x in enumerate(a,1):\n nd=[i]+[0]*len(b)\n for j,y in enumerate(b,1):nd[j]=min(dp[j]+1,nd[j-1]+1,dp[j-1]+(x!=y))\n dp=nd\nprint(dp[-1])\n", botDelay: 55
  }),
  base({
    id: "rendu_monnaie", title: "Rendu de monnaie", difficulty: "post_bac", category: "dynamic_programming",
    description: "Avec un ensemble de pièces utilisables autant de fois que nécessaire, trouve le nombre minimal de pièces pour former une somme S.",
    inputSpec: "n S, puis n valeurs de pièces.", outputSpec: "Nombre minimal, ou -1 si impossible.", constraints: "1 ≤ n ≤ 100 ; 0 ≤ S ≤ 100000",
    exampleInput: "3 11\n1 5 7", exampleOutput: "3",
    tests: [{ input: "3 11\n1 5 7\n", output: "3" }, { input: "2 3\n2 4\n", output: "-1", hidden: true }, { input: "2 0\n2 5\n", output: "0", hidden: true }],
    solutionPython: "import sys\nd=list(map(int,sys.stdin.read().split()));n,S=d[:2];c=d[2:];INF=S+1;dp=[0]+[INF]*S\nfor x in range(1,S+1):\n for coin in c:\n  if coin<=x:dp[x]=min(dp[x],dp[x-coin]+1)\nprint(-1 if dp[S]>=INF else dp[S])\n", botDelay: 58
  }),
  base({
    id: "sac_a_dos", title: "Sac à dos 0/1", difficulty: "post_bac", category: "dynamic_programming",
    description: "Chaque objet a un poids et une valeur et ne peut être pris qu'une fois. Maximise la valeur totale sans dépasser la capacité.",
    inputSpec: "n C, puis n lignes poids valeur.", outputSpec: "Valeur maximale.", constraints: "n ≤ 200 ; C ≤ 20000",
    exampleInput: "3 7\n3 4\n4 5\n2 3", exampleOutput: "9",
    tests: [{ input: "3 7\n3 4\n4 5\n2 3\n", output: "9" }, { input: "2 1\n2 10\n3 20\n", output: "0", hidden: true }],
    solutionPython: "import sys\nd=list(map(int,sys.stdin.read().split()));n,C=d[:2];it=iter(d[2:]);items=list(zip(it,it));dp=[0]*(C+1)\nfor w,v in items:\n for c in range(C,w-1,-1):dp[c]=max(dp[c],dp[c-w]+v)\nprint(max(dp))\n", botDelay: 64
  }),
  base({
    id: "tri_fusion_inversions", title: "Tri fusion, compter les inversions", difficulty: "post_bac", category: "sorting",
    description: "Compte les couples (i, j) avec i < j mais a[i] > a[j]. Exploite le tri fusion pour rester en O(n log n).",
    inputSpec: "n puis n entiers.", outputSpec: "Le nombre d'inversions.", constraints: "1 ≤ n ≤ 200000",
    exampleInput: "5\n2 4 1 3 5", exampleOutput: "3",
    tests: [{ input: "5\n2 4 1 3 5\n", output: "3" }, { input: "4\n4 3 2 1\n", output: "6", hidden: true }, { input: "5\n1 2 3 4 5\n", output: "0", hidden: true }],
    solutionPython: "import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:]\ndef f(a):\n if len(a)<2:return a,0\n m=len(a)//2;l,x=f(a[:m]);r,y=f(a[m:]);i=j=0;o=[];z=x+y\n while i<len(l) and j<len(r):\n  if l[i]<=r[j]:o.append(l[i]);i+=1\n  else:o.append(r[j]);j+=1;z+=len(l)-i\n return o+l[i:]+r[j:],z\nprint(f(a)[1])\n", botDelay: 70
  }),
  base({
    id: "composantes_connexes", title: "Composantes connexes", difficulty: "post_bac", category: "graphs",
    description: "Dans un graphe non orienté, compte le nombre de composantes connexes.",
    inputSpec: "n m puis m arêtes u v, sommets numérotés de 1 à n.", outputSpec: "Le nombre de composantes.", constraints: "n,m ≤ 200000",
    exampleInput: "5 3\n1 2\n2 3\n4 5", exampleOutput: "2",
    tests: [{ input: "5 3\n1 2\n2 3\n4 5\n", output: "2" }, { input: "4 0\n", output: "4", hidden: true }, { input: "3 3\n1 2\n2 3\n1 3\n", output: "1", hidden: true }],
    solutionPython: "import sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[:2];g=[[] for _ in range(n)];k=2\nfor _ in range(m):u,v=d[k]-1,d[k+1]-1;k+=2;g[u].append(v);g[v].append(u)\nseen=[0]*n;c=0\nfor s in range(n):\n if not seen[s]:\n  c+=1;seen[s]=1;st=[s]\n  while st:\n   u=st.pop()\n   for v in g[u]:\n    if not seen[v]:seen[v]=1;st.append(v)\nprint(c)\n", botDelay: 58
  }),
  base({
    id: "graphe_biparti", title: "Graphe biparti ?", difficulty: "post_bac", category: "graphs",
    description: "Décide si les sommets d'un graphe non orienté peuvent être séparés en deux groupes sans arête à l'intérieur d'un même groupe.",
    inputSpec: "n m puis m arêtes u v.", outputSpec: "OUI ou NON.", constraints: "n,m ≤ 200000",
    exampleInput: "4 4\n1 2\n2 3\n3 4\n4 1", exampleOutput: "OUI",
    tests: [{ input: "4 4\n1 2\n2 3\n3 4\n4 1\n", output: "OUI" }, { input: "3 3\n1 2\n2 3\n3 1\n", output: "NON", hidden: true }],
    solutionPython: "import sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[:2];g=[[] for _ in range(n)];k=2\nfor _ in range(m):u,v=d[k]-1,d[k+1]-1;k+=2;g[u].append(v);g[v].append(u)\nc=[-1]*n;ok=True\nfrom collections import deque\nfor s in range(n):\n if c[s]<0:\n  c[s]=0;q=deque([s])\n  while q and ok:\n   u=q.popleft()\n   for v in g[u]:\n    if c[v]<0:c[v]=c[u]^1;q.append(v)\n    elif c[v]==c[u]:ok=False;break\nprint('OUI' if ok else 'NON')\n", botDelay: 63
  }),
  base({
    id: "dijkstra", title: "Dijkstra, plus court chemin", difficulty: "post_bac", category: "graphs",
    description: "Dans un graphe orienté pondéré à poids positifs, calcule la distance minimale entre deux sommets.",
    inputSpec: "n m s t, puis m arêtes u v w.", outputSpec: "Distance minimale, ou -1 si t est inaccessible.", constraints: "n,m ≤ 200000 ; poids > 0",
    exampleInput: "4 4 1 4\n1 2 2\n2 4 4\n1 3 7\n3 4 1", exampleOutput: "6",
    tests: [{ input: "4 4 1 4\n1 2 2\n2 4 4\n1 3 7\n3 4 1\n", output: "6" }, { input: "3 1 1 3\n1 2 5\n", output: "-1", hidden: true }, { input: "2 1 1 2\n1 2 9\n", output: "9", hidden: true }],
    solutionPython: "import sys,heapq\nd=list(map(int,sys.stdin.read().split()));n,m,s,t=d[:4];s-=1;t-=1;g=[[] for _ in range(n)];k=4\nfor _ in range(m):u,v,w=d[k]-1,d[k+1]-1,d[k+2];k+=3;g[u].append((v,w))\nINF=10**30;dist=[INF]*n;dist[s]=0;q=[(0,s)]\nwhile q:\n du,u=heapq.heappop(q)\n if du!=dist[u]:continue\n for v,w in g[u]:\n  nd=du+w\n  if nd<dist[v]:dist[v]=nd;heapq.heappush(q,(nd,v))\nprint(-1 if dist[t]==INF else dist[t])\n", botDelay: 78
  }),
  base({
    id: "exponentiation_rapide", title: "Exponentiation rapide", difficulty: "post_bac", category: "math",
    description: "Calcule aⁿ modulo m en logarithmique en n.",
    inputSpec: "Trois entiers a n m.", outputSpec: "aⁿ mod m.", constraints: "0 ≤ a ≤ 10¹⁸ ; 0 ≤ n ≤ 10¹⁸ ; 1 ≤ m ≤ 10¹⁸",
    exampleInput: "3 13 1000", exampleOutput: "323",
    tests: [{ input: "3 13 1000\n", output: "323" }, { input: "2 0 7\n", output: "1", hidden: true }, { input: "123456789 12345 97\n", output: "42", hidden: true }],
    solutionPython: "a,n,m=map(int,input().split());print(pow(a,n,m))\n", botDelay: 46
  }),
  base({
    id: "k_plus_grands", title: "K plus grands éléments", difficulty: "post_bac", category: "data_structures",
    description: "Affiche les k plus grandes valeurs d'un tableau dans l'ordre décroissant.",
    inputSpec: "n k puis n entiers.", outputSpec: "k entiers décroissants.", constraints: "1 ≤ k ≤ n ≤ 200000",
    exampleInput: "6 3\n9 1 7 3 8 2", exampleOutput: "9 8 7",
    tests: [{ input: "6 3\n9 1 7 3 8 2\n", output: "9 8 7" }, { input: "4 4\n2 2 1 3\n", output: "3 2 2 1", hidden: true }],
    solutionPython: "import sys\nd=list(map(int,sys.stdin.read().split()));n,k=d[:2];a=d[2:];print(*sorted(a,reverse=True)[:k])\n", botDelay: 43
  }),
  {
    ...base({
      id: "bug_recherche_binaire", title: "Corrige la recherche binaire", difficulty: "pre_bac", category: "search",
      description: "Une recherche dichotomique presque correcte échoue sur certains cas limites. Le code bogué est déjà placé dans l'éditeur : corrige-le.",
      inputSpec: "n, tableau trié, x.", outputSpec: "Indice de x, ou -1.", constraints: "1 ≤ n ≤ 100000",
      exampleInput: "5\n1 3 5 7 9\n9", exampleOutput: "4",
      tests: [{ input: "5\n1 3 5 7 9\n9\n", output: "4" }, { input: "1\n7\n7\n", output: "0", hidden: true }, { input: "5\n1 2 3 4 5\n1\n", output: "0", hidden: true }],
      solutionPython: "import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];x=d[1+n];l,r=0,n-1\nwhile l<=r:\n m=(l+r)//2\n if a[m]==x:print(m);break\n if a[m]<x:l=m+1\n else:r=m-1\nelse:print(-1)\n", botDelay: 44,
      isBuggyCode: true,
      buggyCode: {
        python: "import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; x=d[1+n]\nl, r = 0, n-1\nwhile l < r:  # BUG\n    m=(l+r)//2\n    if a[m] == x:\n        print(m); break\n    if a[m] < x: l=m+1\n    else: r=m-1\nelse:\n    print(-1)\n",
        c: "#include <stdio.h>\nint main(void){int n,x;scanf(\"%d\",&n);int a[n];for(int i=0;i<n;i++)scanf(\"%d\",&a[i]);scanf(\"%d\",&x);int l=0,r=n-1;while(l<r){int m=(l+r)/2;if(a[m]==x){printf(\"%d\\n\",m);return 0;}if(a[m]<x)l=m+1;else r=m-1;}puts(\"-1\");}\n"
      }
    })
  },
  {
    ...base({
      id: "bug_fibonacci", title: "Corrige le Fibonacci récursif", difficulty: "pre_bac", category: "dynamic_programming",
      description: "Le programme préchargé donne une mauvaise valeur de base. Corrige-le sans changer le format d'entrée-sortie.",
      inputSpec: "Un entier n.", outputSpec: "Fₙ avec F₀=0, F₁=1.", constraints: "0 ≤ n ≤ 30",
      exampleInput: "8", exampleOutput: "21",
      tests: [{ input: "8\n", output: "21" }, { input: "0\n", output: "0", hidden: true }, { input: "1\n", output: "1", hidden: true }],
      solutionPython: "def f(n):return n if n<2 else f(n-1)+f(n-2)\nprint(f(int(input())))\n", botDelay: 35,
      isBuggyCode: true,
      buggyCode: { python: "def f(n):\n    if n < 2:\n        return 1  # BUG\n    return f(n-1) + f(n-2)\n\nprint(f(int(input())))\n" }
    })
  }
];

const APPROVED_PROBLEMS = new Map<string, Problem>();

export function setApprovedProblems(problems: Problem[]) {
  APPROVED_PROBLEMS.clear();
  for (const problem of problems) {
    if (problem?.id && !CORE_PROBLEMS.some((p) => p.id === problem.id) && !GENERATED_PROBLEMS.some((p) => p.id === problem.id)) {
      APPROVED_PROBLEMS.set(problem.id, problem);
    }
  }
}

export function upsertApprovedProblem(problem: Problem) {
  if (!CORE_PROBLEMS.some((p) => p.id === problem.id) && !GENERATED_PROBLEMS.some((p) => p.id === problem.id)) {
    APPROVED_PROBLEMS.set(problem.id, problem);
  }
}

export function removeApprovedProblem(id: string) {
  APPROVED_PROBLEMS.delete(id);
}

export function allProblems() {
  return [...CORE_PROBLEMS, ...GENERATED_PROBLEMS, ...APPROVED_PROBLEMS.values()];
}

export function publicProblem(p: Problem): PublicProblem {
  const { tests, solutionPython, botDelay, ...rest } = p;
  return { ...rest, visibleTests: tests.filter((t) => !t.hidden) };
}

export function listProblems(level: LevelFilter = "all") {
  return allProblems().filter((p) => level === "all" || p.difficulty === level).map(publicProblem);
}

export function getProblem(id: string) {
  return allProblems().find((p) => p.id === id);
}

export function randomProblem(level: LevelFilter, buggyOnly = false, exclude: string[] = []) {
  const catalog = allProblems();
  let choices = catalog.filter((p) => (level === "all" || p.difficulty === level) && (!buggyOnly || p.isBuggyCode) && !exclude.includes(p.id));
  if (!choices.length) choices = catalog.filter((p) => !buggyOnly || p.isBuggyCode);
  return choices[Math.floor(Math.random() * choices.length)];
}
