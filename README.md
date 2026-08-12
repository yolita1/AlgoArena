# Algo Arena

Algo Arena est une plateforme de duels d'algorithmique en temps réel pensée pour les lycéens, les étudiants en NSI et les étudiants de prépa. Deux ou plusieurs joueurs reçoivent le même problème, codent en C, Python ou OCaml, testent leur solution puis la soumettent à un juge isolé.

## Ce que contient la version finale

- 12 modes de jeu, dont Standard, Duel 1v1, Panique, Trouve le Bug, Battle Royale et 2 contre 2 ;
- 150 problèmes intégrés, 50 Lycée, 50 Bac NSI et 50 Prépa Sup/Spé ;
- matchmaking ELO adaptatif, plus précis lorsqu'il y a du monde, plus permissif lorsque la population est faible ;
- recherche de vrais joueurs avant remplissage des places libres par des bots ;
- lancement immédiat possible si les joueurs présents le demandent ;
- salons privés avec un hôte qui choisit le moment du départ ;
- bots non classés, une partie avec un seul vrai compte et des bots ne rapporte pas d'ELO ;
- Monaco Editor, panneaux redimensionnables, tchat de partie, tests visibles et soumission complète ;
- écran final avec classement et consultation du dernier code soumis par chaque joueur ;
- profils, ELO, record ELO, calibration, statistiques et établissement ;
- classements des joueurs et des établissements ;
- bibliothèque et proposition de problèmes par les utilisateurs ;
- validation administrative obligatoire avant publication d'un problème communautaire ;
- bannissement de compte, sans liste noire IP persistante ;
- tableau d'administration avec comptes, propositions, signalements et journal d'audit ;
- exécution C, Python et OCaml dans des conteneurs Docker limités et sans réseau ;
- CI GitHub Actions, CodeQL, Dependabot et vitrine GitHub Pages.

Les problèmes intégrés sont des exercices originaux. Ils reprennent des notions usuelles des programmes et des épreuves de référence, sans recopier les énoncés d'annales.

## Installation locale

Prérequis : Node.js 20 ou plus récent et Docker.

```bash
cp .env.example .env
```

Génère trois secrets différents :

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

Au premier démarrage, les images de sandbox nécessaires à C, Python et OCaml sont construites automatiquement si elles sont absentes.

## Administration

En production comme en local avec Docker Compose, le panneau est disponible sur :

```text
http://localhost:3000/admin-panel
```

ou sur ton domaine public :

```text
https://ton-domaine.fr/admin-panel
```

Le secret administrateur n'est jamais placé dans l'URL. Tu le saisis une fois. Le serveur crée ensuite une courte session administrateur dans un cookie `HttpOnly`, `SameSite=Strict` et `Secure` en production. Le panneau permet de bannir ou réactiver un compte, relire et modifier une proposition de problème, l'accepter ou la refuser, traiter les signalements et consulter le journal d'audit.

## Vérification avant publication

```bash
npm run release:check
npm run typecheck
npm run build
```

Ou simplement :

```bash
npm run verify
```

Le contrôle de release vérifie notamment les 150 problèmes, les répartitions par niveau, les doublons, l'absence de `.env` et l'absence de tirets longs dans les textes du projet.

## Déploiement

La vraie application nécessite l'API et le runner, GitHub Pages ne suffit donc pas pour le multijoueur ou l'exécution de code. Le dépôt contient toutefois une vitrine statique déployable par GitHub Actions.

Pour une installation complète sur une machine Linux :

```bash
cp .env.example .env
# configure les secrets et le domaine
docker compose up --build -d
```

L'application est liée localement à `127.0.0.1:3000`. Place ensuite Caddy ou un autre reverse proxy HTTPS devant ce port. Le runner n'est pas publié sur Internet.

## Structure

```text
algoarena/
├── apps/web/                    # React, Vite, TypeScript, Monaco
├── services/api/                # Express, Socket.io, auth, jeu, ELO, admin
├── services/runner/             # orchestration des exécutions de code
├── services/api/src/problems.ts
├── services/api/src/generatedProblems.ts
├── sandboxes/                   # images C, Python et OCaml
├── scripts/release-check.mjs    # contrôle de release
├── .github/workflows/           # CI, CodeQL, Pages
├── Caddyfile.example            # exemple de reverse proxy
├── SECURITY.md
├── DEPLOIEMENT.md
└── TUTORIEL_COMPLET.md
```

## Documentation

Pour l'architecture, l'ELO, le matchmaking, la sécurité, l'administration, GitHub, les sauvegardes et la mise en ligne, lis **`TUTORIEL_COMPLET.md`**.

GitHub : `github.com/yolita1/AlgoArena`  
Contact : `algo.arena.fr@gmail.com`
