# Algo Arena

Algo Arena est une plateforme de duels d'algorithmique en temps réel pensée pour les lycéens, les étudiants de prépa et les étudiants en informatique de maniere générale. 
Le principe est simple, Deux ou plusieurs joueurs reçoivent le même problème, codent en C, Python ou OCaml, testent leur solution puis la soumettent, le plus rapide gagne.

## Ce que cette version contient

- 12 modes de jeu, dont Standard, Duel 1v1, Panique, Trouve le Bug, Battle Royale et 2 contre 2 
- 150 problèmes intégrés, 50 Lycée, 50 Bac NSI et 50 Prépa Sup/Spé 
- matchmaking ELO adaptatif, plus précis lorsqu'il y a du monde
- recherche de vrais joueurs avant remplissage des places libres par des bots 
- salons privés avec un hôte qui lance la partie
- Monaco Editor, panneaux redimensionnables, tchat de partie, tests visibles et soumission 
- écran final avec classement et consultation du dernier code soumis par chaque joueur
- profils, ELO, record ELO, calibration, statistiques et établissement
- classements des joueurs et des établissements 
- bibliothèque et proposition de problèmes par les utilisateurs 
- validation administrative obligatoire avant publication d'un problème communautaire 
- bannissement de compte
- tableau d'administration avec comptes, propositions, signalements et journal d'audit
- exécution C, Python et OCaml dans des conteneurs Docker limités et sans réseau 
  

## Installation locale

Prérequis : Node.js 20 ou plus récent et Docker.

```bash
cp .env.example .env
```

Génère trois mdp différents 

```bash
openssl rand -hex 48
openssl rand -hex 48
openssl rand -hex 48
```

Place-les dans `.env` pour `JWT_SECRET`, `ADMIN_SECRET` et `RUNNER_SHARED_SECRET`, puis lance :

```bash
npm install
npm run verify
npm run dev
```

Ouvre ensuite :

```text
http://localhost:5173
```


