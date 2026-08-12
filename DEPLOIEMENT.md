# Déployer Algo Arena

Ce fichier donne la procédure courte. Pour les explications détaillées, utilise `TUTORIEL_COMPLET.md`.

## 1. Préparer les secrets

```bash
cp .env.example .env
openssl rand -hex 48
openssl rand -hex 48
openssl rand -hex 48
```

Place les trois valeurs différentes dans :

```text
JWT_SECRET=...
ADMIN_SECRET=...
RUNNER_SHARED_SECRET=...
```

Pour un vrai domaine, configure également :

```text
WEB_ORIGIN=https://arena.example.com
TRUST_PROXY=1
```

`TRUST_PROXY=1` doit être utilisé seulement si l'application se trouve réellement derrière un reverse proxy de confiance.

## 2. Vérifier le projet

```bash
npm install
npm run verify
```

Le script vérifie la release, le TypeScript et le build.

## 3. Démarrer avec Docker Compose

```bash
docker compose up --build -d
```

Vérifie :

```bash
docker compose ps
curl http://127.0.0.1:3000/health
```

L'application n'écoute sur l'hôte que sur `127.0.0.1:3000`. Le runner n'a pas de port publié.

## 4. Ajouter HTTPS avec Caddy

Un exemple est fourni dans `Caddyfile.example` :

```caddyfile
arena.example.com {
    encode zstd gzip
    reverse_proxy 127.0.0.1:3000
}
```

Remplace `arena.example.com` par ton domaine. Le DNS du domaine doit pointer vers l'adresse publique de ton serveur.

## 5. Pare-feu

Expose seulement ce dont tu as besoin, en pratique :

```text
22/tcp, SSH, à restreindre si possible
80/tcp, HTTP pour la redirection et la validation TLS
443/tcp, HTTPS
```

N'ouvre pas `3000` ni `4000` sur Internet.

## 6. Administration

Ouvre :

```text
https://arena.example.com/admin-panel
```

Entre `ADMIN_SECRET`. Il sert seulement à ouvrir une courte session admin en cookie sécurisé. Quand tu as terminé, utilise le bouton de fermeture de session.

## 7. Mise à jour

```bash
git pull --ff-only
npm install
npm run verify
docker compose up --build -d
```

Puis vérifie les logs :

```bash
docker compose logs --tail=100 app
docker compose logs --tail=100 runner
```

## 8. Sauvegarde

Sauvegarde régulièrement le volume `api_data`. Avant une migration ou une mise à jour importante, effectue une sauvegarde puis vérifie qu'elle peut être restaurée.

## 9. Recommandation pour une ouverture publique importante

Le runner utilise Docker pour exécuter du code utilisateur. Dans la version simple, il a accès au socket Docker de la machine. Pour réduire fortement l'impact d'une éventuelle faille, place le runner sur une VM ou un hôte séparé et laisse l'API et ses données sur une autre machine. Relie les deux uniquement par un réseau privé ou un tunnel sécurisé.
