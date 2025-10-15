# API de justification de texte

Cette application fournit une API REST (Node.js / TypeScript) permettant de justifier un texte sur 80 colonnes avec authentification par token et limite quotidienne de 80 000 mots par token.

## Endpoints

### `POST /api/token`

- Corps : `{"email": "utilisateur@example.com"}`
- Réponse : `{"token": "..."}`

### `POST /api/justify`

- Headers : `Authorization: Bearer <token>` et `Content-Type: text/plain`
- Corps : texte brut à justifier.
- Réponse : texte justifié (chaque ligne fait 80 caractères, espaces de fin compris).
- Si le quota journalier (80 000 mots) est dépassé, renvoie `402 Payment Required`.

## Démarrage local

```bash
npm run build
npm start
```

Le serveur écoute par défaut sur le port `3000` (configurable via la variable d’environnement `PORT`).

## Tests manuels

1. **Obtenir un token** :
   ```bash
   curl -X POST http://localhost:3000/api/token \
     -H "Content-Type: application/json" \
     -d '{"email":"utilisateur@example.com"}'
   ```
2. **Justifier un texte** :
   ```bash
   curl -X POST http://localhost:3000/api/justify \
     -H "Authorization: Bearer <TOKEN>" \
     -H "Content-Type: text/plain" \
     --data-binary @mon-texte.txt
   ```

## Déploiement

Le déploiement sur une URL publique n’a pas pu être réalisé dans cet environnement hors-ligne. Le projet est prêt à être déployé sur n’importe quelle plateforme Node.js (Render, Railway, Fly.io, etc.) après exécution de `npm run build` et configuration de la variable `PORT`.

## Limitations connues

- Les données (tokens, quotas) sont stockées en mémoire. Pour une mise en production, remplacer par un stockage persistant (Redis, base de données, etc.).

## Licence

MIT
