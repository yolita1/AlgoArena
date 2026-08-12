# Sécurité d'Algo Arena

Algo Arena accepte des entrées utilisateur, maintient des connexions temps réel et exécute du code non fiable. Le niveau de risque est donc supérieur à celui d'un site statique. La sécurité doit être considérée comme une combinaison du code, de Docker, du serveur, du reverse proxy, des mises à jour et de la surveillance.

## Sessions utilisateurs

La session est signée côté serveur et stockée dans un cookie inaccessible au JavaScript du navigateur.

En production, le cookie utilise le préfixe `__Host-` et les propriétés suivantes :

```text
HttpOnly
Secure
SameSite=Lax
Path=/
pas de Domain
```

Le serveur vérifie aussi une version de session enregistrée en base. Une déconnexion ou un bannissement invalide les sessions précédentes.

## Administration

`ADMIN_SECRET` doit être différent de tous les autres secrets et contenir une valeur aléatoire longue.

Le panneau `/admin-panel` envoie ce secret une seule fois à l'API d'ouverture de session. Une session admin courte est alors créée dans un cookie `HttpOnly`, `SameSite=Strict` et `Secure` en production. Le secret brut n'est ni placé dans l'URL ni renvoyé avec chaque requête.

Le panneau admin permet de modifier des données importantes. En production, utilise toujours HTTPS et, pour un site réellement public, ajoute si possible une protection réseau supplémentaire, par exemple un VPN, une liste d'accès au niveau du reverse proxy ou une authentification forte devant le panneau.

## Protection HTTP et Socket.io

Le serveur applique notamment :

- validation et normalisation des champs utilisateur ;
- limites de taille ;
- contrôles d'origine HTTP et WebSocket ;
- CORS limité aux origines configurées ;
- limites de débit globales et par opération ;
- politique CSP ;
- HSTS en production ;
- protection contre l'intégration dans une frame ;
- `X-Content-Type-Options: nosniff` ;
- politique de référent restrictive ;
- journalisation des actions administrateur ;
- révocation des sessions lors d'un bannissement.

## Runner et code arbitraire

Les programmes soumis sont exécutés dans des conteneurs éphémères avec réseau coupé, système de fichiers principal en lecture seule, capacités Linux supprimées, `no-new-privileges`, utilisateur non-root, limites CPU, mémoire, PID, fichiers, durée et volume de sortie.

Le runner n'est pas publié sur l'hôte par Docker Compose et communique avec l'API sur un réseau Docker interne.

### Point sensible à connaître

Dans la configuration fournie pour une seule machine, le runner monte le socket Docker pour créer les conteneurs de soumission. Ce socket est une ressource très privilégiée. Pour une démonstration et un petit projet, garde le runner inaccessible depuis Internet et maintiens l'hôte à jour. Pour une ouverture publique importante, place idéalement le runner sur une machine ou une VM distincte de l'API et de la base.

## Secrets

Ne mets jamais les fichiers `.env`, clés, mots de passe ou secrets dans Git.

Génération recommandée :

```bash
openssl rand -hex 48
```

Utilise une valeur différente pour :

```text
JWT_SECRET
ADMIN_SECRET
RUNNER_SHARED_SECRET
```

Si un secret a pu fuiter, remplace-le et redémarre les services concernés.

## Mises à jour et dépendances

Le dépôt contient CI, CodeQL et Dependabot. Cela aide à détecter des erreurs et des dépendances vulnérables, mais ne remplace pas une mise à jour régulière de l'hôte, de Docker, de Node.js et des images utilisées par les sandboxes.

## Données et sauvegardes

Avec Docker Compose, les données sont enregistrées dans le volume `api_data`. Fais des sauvegardes régulières et teste leur restauration. La base actuelle convient à une instance unique, mais une plateforme avec plusieurs instances ou beaucoup de trafic devrait migrer vers une base transactionnelle partagée, par exemple PostgreSQL.

## Limites assumées

Aucune application qui exécute du code arbitraire ne peut être décrite comme invulnérable. Avant une ouverture à grande échelle, il reste pertinent d'ajouter une revue de sécurité indépendante, une séparation physique ou virtuelle du runner, une vraie supervision, une stratégie de sauvegarde testée, une protection DDoS en amont et, selon le niveau de risque, une authentification renforcée pour l'administration.

## Signaler une vulnérabilité

N'ouvre pas publiquement un ticket contenant un secret, des données utilisateur ou une méthode d'exploitation active.

Contact : `algo.arena.fr@gmail.com`
