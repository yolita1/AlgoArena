# Algo Arena, tutoriel complet

Ce document explique comment fonctionne le projet, comment le lancer, comment l'administrer sans exposer le secret administrateur, comment le publier sur GitHub et comment le mettre en ligne derrière HTTPS.

## 1. Ce que fait le projet

Algo Arena est une plateforme de duel d'algorithmique en temps réel.

Un joueur choisit un mode et un niveau de problèmes. Il rejoint un salon public ou privé, reçoit le même exercice que les autres, code dans Monaco Editor, teste sa solution puis la soumet au juge. Le serveur compare les résultats sur des tests visibles et cachés, maintient le classement de la manche, calcule l'ELO quand la partie est classée, puis affiche le classement final et les codes soumis.

Le dépôt contient aussi une bibliothèque de 150 problèmes intégrés, 50 Lycée, 50 Bac NSI, 50 Prépa, ainsi qu'un système de propositions communautaires soumises à validation administrateur.

## 2. Architecture générale

```text
Navigateur
   |
   | HTTPS, HTTP, Socket.io
   v
API Express + Socket.io
   |
   | secret interne RUNNER_SHARED_SECRET
   v
Runner
   |
   | Docker local
   v
Conteneur éphémère C, Python ou OCaml
```

Le monorepo est organisé ainsi :

```text
areneducode-final/
├── apps/web/                  interface React, Vite, Monaco Editor
├── services/api/              API Express, Socket.io, comptes, ELO, admin
├── services/runner/           service d'exécution de code
├── sandboxes/                 images Docker C, Python, OCaml
├── scripts/                   scripts de développement et contrôle de release
├── .github/workflows/         CI, CodeQL, GitHub Pages
├── docker-compose.yml         lancement de production sur une machine
├── Caddyfile.example          exemple de reverse proxy HTTPS
├── SECURITY.md                politique et limites de sécurité
├── DEPLOIEMENT.md             rappel court de mise en ligne
└── TUTORIEL_COMPLET.md        ce document
```

### Frontend

Le frontend est dans `apps/web`.

Il utilise React, TypeScript, Vite, Monaco Editor et Socket.io Client. `App.tsx` contient la machine d'état principale et les écrans sont séparés dans `apps/web/src/components`.

### API

L'API est dans `services/api`.

Elle gère :

- inscription, connexion, profil et session ;
- matchmaking public et salons privés ;
- tchat de partie ;
- problèmes intégrés et problèmes proposés par les utilisateurs ;
- ELO, calibration et classement des établissements ;
- signalements ;
- bannissement par compte ;
- panneau administrateur ;
- appels vers le runner.

### Runner

Le runner est dans `services/runner`.

Il reçoit le code et les entrées de test depuis l'API. Il crée un dossier temporaire, lance un conteneur éphémère pour le langage choisi, récupère stdout, stderr, le code de sortie et le délai d'exécution, puis détruit le dossier temporaire.

Les conteneurs de soumission sont lancés sans réseau, avec filesystem principal en lecture seule, capacités Linux supprimées, `no-new-privileges`, limite mémoire, CPU, PID, fichiers ouverts, temps et taille de sortie.

## 3. Lancer le projet sur ton PC

### Prérequis

Tu as besoin de :

- Node.js 20 ou plus récent ;
- npm ;
- Docker Engine ;
- le plugin Docker Compose.

Vérifie :

```bash
node --version
npm --version
docker --version
docker compose version
```

### Installation

Dans le dossier du projet :

```bash
cp .env.example .env
```

Génère trois secrets indépendants :

```bash
openssl rand -hex 48
```

Copie les trois résultats dans `.env` :

```text
JWT_SECRET=...
ADMIN_SECRET=...
RUNNER_SHARED_SECRET=...
```

Pour le développement local, conserve :

```text
WEB_ORIGIN=http://localhost:5173
TRUST_PROXY=0
VITE_API_URL=http://localhost:3000
VITE_DEMO_MODE=false
```

Installe les dépendances :

```bash
npm install
```

Contrôle la release :

```bash
npm run release:check
```

Ce contrôle vérifie notamment :

- 150 problèmes intégrés ;
- exactement 50 problèmes pour chaque niveau ;
- aucun ID ou titre de problème dupliqué ;
- aucun tiret long dans les sources et les textes ;
- `.env` explicitement ignoré par Git.

Tu peux aussi faire la vérification complète :

```bash
npm run verify
```

Elle enchaîne le contrôle de release, le typecheck TypeScript et le build.

Lance ensuite :

```bash
npm run dev
```

Le script lance :

- le frontend sur `http://localhost:5173` ;
- l'API sur `http://localhost:3000` ;
- le runner sur `http://127.0.0.1:4000`.

Au premier lancement, les images Docker `algoarena-c`, `algoarena-python` et `algoarena-ocaml` sont construites automatiquement si elles n'existent pas.

## 4. Déroulement d'une partie

### Matchmaking public

Quand un joueur cherche une partie, le serveur cherche d'abord une salle compatible avec le mode choisi.

L'ELO influence le choix de la salle. Plus il y a de joueurs actifs, plus la recherche essaie de rester précise. Quand la population est faible, la fenêtre de recherche s'élargit fortement afin d'éviter des temps d'attente inutiles.

Le niveau choisi sert surtout à sélectionner le problème. Il ne crée pas une file totalement isolée.

Une salle publique peut démarrer de deux façons :

1. la salle est prête naturellement ;
2. tous les vrais joueurs présents demandent un lancement immédiat, les places encore libres sont alors remplies par des bots.

Après la durée maximale de recherche configurée, 60 secondes par défaut, les places restantes sont complétées par des bots.

### Salon privé

Le joueur qui crée le salon devient hôte. Il peut lancer la partie sans attendre. Si le mode demande plus de joueurs que ceux actuellement présents, le serveur complète avec des bots.

### Bots

Les bots disposent de la solution de référence, mais ils ne doivent pas voler une victoire à un humain.

Ils attendent que les humains aient terminé, ou la fin de la manche, avant de valider. Ils sont classés derrière les humains et ne rendent pas une partie classée à eux seuls.

Une partie avec un seul vrai compte et uniquement des bots ne modifie pas l'ELO.

### Tester et soumettre

`Tester` exécute seulement les tests visibles.

`Soumettre` exécute les tests complets, y compris les tests cachés.

Le code passe par l'API, puis par le runner, puis par un conteneur éphémère isolé pour C, Python ou OCaml.

### Fin de partie

L'écran final affiche le classement et permet d'ouvrir la dernière réponse enregistrée de chaque joueur. Pour un bot, la réponse affichée correspond à la solution de référence qu'il a utilisée.

## 5. ELO

Un nouveau compte commence à 1000 ELO.

Les premières parties ont un coefficient de calibration plus élevé. Le coefficient diminue ensuite progressivement. Le projet garde aussi le meilleur ELO atteint et le nombre de parties classées.

Une partie est classée seulement si :

- elle vient du matchmaking public ;
- elle contient au moins deux vrais comptes enregistrés ;
- elle n'est pas un salon privé ;
- elle n'est pas un entraînement ;
- pour le mode 2 contre 2, les quatre places doivent être occupées par de vrais comptes.

Le serveur réduit aussi l'intérêt de jouer volontairement contre les mêmes personnes en boucle. Plusieurs affrontements répétés dans une courte période finissent par peser moins ou ne plus modifier l'ELO.

## 6. Problèmes et modération

Les problèmes intégrés sont définis dans :

```text
services/api/src/problems.ts
services/api/src/generatedProblems.ts
```

Les utilisateurs connectés peuvent proposer un nouveau problème depuis l'interface.

Une proposition contient notamment :

- titre ;
- énoncé ;
- niveau ;
- catégorie ;
- format d'entrée ;
- format de sortie ;
- contraintes ;
- exemple ;
- tests ;
- solution Python de référence.

La proposition reste dans l'état `pending` et n'est jamais utilisée en matchmaking avant validation.

Dans le panneau admin, tu peux corriger la proposition, l'accepter ou la refuser. Lors de l'acceptation, la solution de référence est réellement envoyée au juge et doit réussir les tests du problème.

## 7. Base de données

Le projet utilise actuellement un fichier JSON local.

En lancement Node direct :

```text
services/api/data/db.json
```

Avec Docker Compose, ce fichier vit dans le volume Docker `api_data`.

La base contient :

- utilisateurs ;
- statistiques ELO ;
- établissement ;
- bannissements ;
- historique anti-farming ELO ;
- problèmes communautaires ;
- signalements ;
- journal des actions administrateur.

Les écritures sont sérialisées et passent par un fichier temporaire avant renommage, ce qui évite un grand nombre de corruptions liées à une écriture interrompue.

Pour une plateforme avec beaucoup de trafic ou plusieurs instances API, il faudra remplacer cette base par PostgreSQL ou une autre base transactionnelle partagée.

## 8. Sécurité des comptes

Les mots de passe sont hachés avec bcrypt et ne sont jamais renvoyés au frontend.

La session utilisateur est un JWT signé côté serveur. En production, il est stocké dans un cookie `__Host-algoarena_session` avec :

- `HttpOnly` ;
- `Secure` ;
- `SameSite=Lax` ;
- `Path=/` ;
- aucune propriété `Domain`.

Le JavaScript du navigateur ne peut donc pas lire directement la valeur du cookie.

Le serveur vérifie également une version de session stockée en base. Lors d'une déconnexion ou d'un bannissement, cette version change et les anciens jetons deviennent inutilisables.

## 9. Protection HTTP et Socket.io

L'API applique :

- contrôle d'origine HTTP ;
- contrôle d'origine lors du handshake Socket.io ;
- CORS limité à `WEB_ORIGIN` ;
- en-têtes CSP ;
- `X-Content-Type-Options: nosniff` ;
- refus d'être intégré dans une frame ;
- politique de référent restrictive ;
- HSTS en production ;
- validation et normalisation NFKC des champs ;
- limites de taille ;
- limites de débit globales et par opération ;
- limites spécifiques pour authentification, tchat, matchmaking, tests, soumissions, propositions et administration.

Les requêtes d'écriture classiques de l'application demandent aussi un en-tête personnalisé, ce qui ajoute une barrière contre des requêtes cross-site simples.

## 10. Sécurité du runner

Chaque soumission est exécutée dans un conteneur dédié avec :

```text
--network none
--read-only
--cap-drop ALL
--security-opt no-new-privileges
--memory 128m
--memory-swap 128m
--cpus 0.60
--pids-limit 64
--ulimit nofile=64:64
--user 65534:65534
```

Un `/tmp` limité est créé en mémoire et le dossier contenant le code est monté en lecture seule.

Le runner lui-même est protégé par `RUNNER_SHARED_SECRET` et son port n'est pas publié par `docker-compose.yml`.

### Limite importante

Dans la configuration Compose sur une seule machine, le runner doit accéder au socket Docker afin de créer les conteneurs de soumission. Un accès au socket Docker est extrêmement sensible, car il donne pratiquement le contrôle du démon Docker de l'hôte.

Pour une petite démonstration ou un projet personnel, la configuration fournie est utilisable avec le runner non exposé et le système maintenu à jour.

Pour une vraie ouverture publique avec trafic non fiable, la meilleure évolution est de placer le runner sur une machine ou une VM séparée de l'API et de la base. Le lien API vers runner doit alors passer uniquement par un réseau privé ou un tunnel chiffré, jamais par un port 4000 ouvert à tout Internet.

## 11. Comment être administrateur en sécurité

L'administration n'utilise pas un compte utilisateur spécial. Elle utilise un secret séparé :

```text
ADMIN_SECRET
```

Génère-le avec :

```bash
openssl rand -hex 48
```

Ne réutilise jamais :

- ton mot de passe GitHub ;
- ton mot de passe e-mail ;
- `JWT_SECRET` ;
- `RUNNER_SHARED_SECRET`.

### Connexion administrateur

Ouvre :

```text
https://ton-domaine.fr/admin-panel
```

Entre `ADMIN_SECRET`.

Le secret est envoyé une seule fois à `/admin-api/session`. Si le secret est correct, le serveur crée une session administrateur de 30 minutes dans un cookie `HttpOnly`, `SameSite=Strict` et `Secure` en production. Les requêtes suivantes n'envoient donc plus le secret brut dans un en-tête à chaque action.

Le panneau possède un bouton `fermer` qui détruit la session administrateur.

### Ce que tu peux faire

Le panneau permet de :

- voir les comptes ;
- voir leur ELO et leur établissement ;
- bannir un compte ;
- réactiver un compte ;
- consulter les problèmes proposés ;
- corriger une proposition ;
- accepter une proposition ;
- refuser une proposition ;
- traiter les signalements ;
- consulter le journal des actions administrateur.

Le bannissement est lié au compte. Le projet ne maintient pas de blacklist IP permanente.

### Bonnes pratiques administrateur

1. Garde `ADMIN_SECRET` dans un gestionnaire de mots de passe.
2. N'envoie jamais ce secret par message ou dans un dépôt Git.
3. Utilise uniquement l'URL HTTPS de ton site pour l'administration.
4. Ferme la session admin quand tu as terminé.
5. Si tu penses que le secret a fuité, remplace `ADMIN_SECRET` dans `.env` puis redémarre le service. Les anciennes sessions admin ne seront plus valides, car leur signature dépend de ce secret.
6. Pour un site public important, ajoute une couche réseau supplémentaire autour de `/admin-panel`, par exemple VPN, accès privé ou contrôle d'accès devant le reverse proxy.

## 12. Secrets de production

Ton `.env` de production doit ressembler à ceci :

```text
PORT=3000
RUNNER_URL=http://runner:4000
WEB_ORIGIN=https://arena.example.com
TRUST_PROXY=1

JWT_SECRET=une_valeur_unique
ADMIN_SECRET=une_autre_valeur_unique
RUNNER_SHARED_SECRET=une_troisieme_valeur_unique

RUNNER_MAX_CONCURRENT=4
ADC_MATCHMAKING_BOT_DELAY_MS=60000
```

Le fichier `.env` est ignoré par Git. Ne le copie jamais dans README, GitHub Actions, une capture d'écran ou un ticket public.

## 13. Publier le code sur GitHub

### Vérification avant le premier push

Depuis le dossier du projet :

```bash
npm run release:check
npm run typecheck
npm run build
```

Vérifie aussi :

```bash
git status
```

Le fichier `.env` ne doit pas être ajouté.

### Créer le dépôt avec GitHub CLI

Si `gh` est installé et connecté :

```bash
git init
git add .
git commit -m "Initial release of Algo Arena"
git branch -M main
gh repo create AlgoArena --public --source=. --remote=origin --push
```

### Méthode Git classique

Crée d'abord un dépôt vide sur GitHub, sans README ni `.gitignore` généré par GitHub, puis :

```bash
git init
git add .
git commit -m "Initial release of Algo Arena"
git branch -M main
git remote add origin https://github.com/TON-COMPTE/AlgoArena.git
git push -u origin main
```

Le dépôt contient déjà :

- CI ;
- CodeQL ;
- Dependabot ;
- workflow GitHub Pages ;
- documentation de sécurité.

## 14. GitHub Pages

GitHub Pages peut publier la vitrine statique du frontend. Il ne peut pas faire tourner l'API Express, Socket.io, la base ou le juge Docker.

Le workflow `.github/workflows/pages.yml` construit le frontend avec `VITE_DEMO_MODE=true`.

Après avoir poussé sur GitHub :

1. ouvre le dépôt ;
2. ouvre `Settings` ;
3. ouvre `Pages` ;
4. dans `Source`, choisis `GitHub Actions`.

Chaque push sur `main` peut alors republier la vitrine.

## 15. Publier la vraie application sur Internet

La manière la plus simple à comprendre pour ce projet est un VPS Linux avec Docker Compose et Caddy.

### Étape 1, obtenir un serveur

Prends un VPS Ubuntu 24.04 LTS ou une version Ubuntu supportée par Docker.

Tu dois connaître :

- son adresse IP publique ;
- un accès SSH ;
- ton nom de domaine.

### Étape 2, configurer le DNS

Chez ton registrar, crée un enregistrement `A` :

```text
arena.example.com -> IP_DE_TON_VPS
```

Si tu utilises IPv6, ajoute aussi un enregistrement `AAAA`.

### Étape 3, installer Docker

Sur Ubuntu, utilise le dépôt officiel Docker. Les commandes actuelles sont documentées par Docker, mais le principe est : ajouter la clé officielle, ajouter le dépôt apt puis installer Docker Engine et le plugin Compose.

Une fois installé :

```bash
sudo systemctl status docker
sudo docker run hello-world
sudo docker compose version
```

### Étape 4, récupérer le projet

```bash
sudo mkdir -p /opt/algoarena
sudo chown "$USER":"$USER" /opt/algoarena
cd /opt/algoarena
git clone https://github.com/TON-COMPTE/AlgoArena.git .
```

### Étape 5, créer les secrets

```bash
cp .env.example .env
openssl rand -hex 48
```

Dans `.env` :

```text
WEB_ORIGIN=https://arena.example.com
TRUST_PROXY=1
JWT_SECRET=...
ADMIN_SECRET=...
RUNNER_SHARED_SECRET=...
```

### Étape 6, vérifier avant lancement

```bash
npm install
npm run release:check
npm run typecheck
npm run build
```

### Étape 7, lancer les conteneurs

```bash
mkdir -p .runner-work
docker compose up --build -d
```

Vérifie :

```bash
docker compose ps
docker compose logs --tail=100 app
docker compose logs --tail=100 runner
curl http://127.0.0.1:3000/health
```

Le `docker-compose.yml` publie l'application uniquement sur `127.0.0.1:3000`, pas directement sur l'interface publique. Le runner n'a aucun port publié sur l'hôte.

### Étape 8, installer Caddy

Installe Caddy depuis son dépôt officiel pour Ubuntu puis remplace son Caddyfile par :

```caddyfile
arena.example.com {
    encode zstd gzip
    reverse_proxy 127.0.0.1:3000
}
```

Un modèle est déjà fourni dans `Caddyfile.example`.

Recharge Caddy :

```bash
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
sudo systemctl status caddy
```

Avec un domaine correctement pointé vers le serveur, Caddy peut obtenir et renouveler automatiquement le certificat HTTPS.

### Étape 9, pare-feu

Le principe est de laisser publiquement ouverts seulement :

- SSH ;
- TCP 80 ;
- TCP 443 ;
- éventuellement UDP 443 pour HTTP/3.

N'ouvre jamais 3000 ou 4000 publiquement dans cette architecture. Le port 3000 reste en loopback et le port 4000 reste interne à Docker.

### Étape 10, tester le site

```bash
curl https://arena.example.com/health
```

Puis ouvre :

```text
https://arena.example.com
https://arena.example.com/admin-panel
```

## 16. Mise à jour du site

Quand tu as poussé une nouvelle version sur GitHub :

```bash
cd /opt/algoarena
git pull --ff-only
npm install
npm run release:check
npm run typecheck
npm run build
docker compose up --build -d
```

Puis :

```bash
docker compose ps
docker compose logs --tail=100 app
```

Évite `git reset --hard` sur un serveur sans savoir exactement pourquoi tu l'utilises.

## 17. Sauvegarder les données

Crée un dossier :

```bash
mkdir -p backups
```

Copie la base depuis le conteneur :

```bash
docker compose exec -T app cat /app/services/api/data/db.json > "backups/db-$(date +%F-%H%M%S).json"
```

Protège les sauvegardes, car elles contiennent des e-mails, des statistiques et des informations de modération.

Teste régulièrement que tu sais relire une sauvegarde. Une sauvegarde jamais testée ne doit pas être considérée comme fiable.

## 18. Ce qu'il faut surveiller en production

Au minimum :

```bash
docker compose ps
docker compose logs -f app
docker compose logs -f runner
sudo journalctl -u caddy -f
```

Surveille :

- redémarrages anormaux ;
- nombreuses erreurs 401, 403, 429 ou 500 ;
- saturation du runner ;
- espace disque ;
- mémoire ;
- croissance de la base ;
- problèmes Docker ;
- échecs de CI et alertes Dependabot ou CodeQL.

## 19. Limites de sécurité à connaître

Le projet est nettement plus durci qu'un prototype, mais il ne faut pas le présenter comme invulnérable.

Les principales limites sont :

1. Le runner exécute du code arbitraire. Le conteneur réduit les risques, mais une vulnérabilité du noyau ou du moteur de conteneurs reste possible.
2. Le runner Compose possède un accès au socket Docker pour créer les sandboxes. C'est la principale raison de recommander une machine de runner séparée pour une grosse ouverture publique.
3. La base JSON convient à une seule instance et à une charge raisonnable. Elle n'est pas conçue pour une architecture distribuée.
4. Le projet ne fournit pas encore un système complet de récupération de mot de passe par e-mail, de vérification d'adresse e-mail ou de MFA utilisateur.
5. Le rate limiting applicatif réduit les abus, mais ne remplace pas une protection réseau ou anti-DDoS si le site devient très populaire.

## 20. Avant une vraie ouverture publique

Checklist recommandée :

- `npm run verify` passe ;
- `.env` absent de Git ;
- secrets différents et aléatoires ;
- HTTPS fonctionnel ;
- `WEB_ORIGIN` contient uniquement ton domaine ;
- `TRUST_PROXY=1` seulement parce qu'il y a exactement le reverse proxy prévu devant l'application ;
- port 3000 non public ;
- port 4000 non public ;
- Docker à jour ;
- système Linux à jour ;
- sauvegarde testée ;
- CodeQL et Dependabot actifs ;
- règles du site et politique de confidentialité écrites ;
- adresse de contact sécurité disponible ;
- runner séparé sur une autre machine si tu attends réellement du code hostile ou beaucoup d'utilisateurs.

## 21. Sources officielles utiles

GitHub, ajouter un projet local :

```text
https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github
```

GitHub Pages, choisir GitHub Actions comme source :

```text
https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
```

Docker Engine sur Ubuntu :

```text
https://docs.docker.com/engine/install/ubuntu/
```

Caddy, installation :

```text
https://caddyserver.com/docs/install
```

Caddy, reverse proxy :

```text
https://caddyserver.com/docs/quick-starts/reverse-proxy
```

Caddy, HTTPS automatique :

```text
https://caddyserver.com/docs/automatic-https
```

OWASP, gestion des sessions :

```text
https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
```

OWASP, sécurité Docker :

```text
https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html
```

