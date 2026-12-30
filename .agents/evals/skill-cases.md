# Cas de déclenchement des skills

Pour chaque prompt, vérifier que seuls les skills attendus se déclenchent.

| Prompt représentatif | Skills attendus |
|---|---|
| « Ajoute un champ optionnel `nickname` au profil public. » | `conventions-api`, puis les skills de conventions des consommateurs modifiés |
| « Déprécie la route `endSoloGame`. » | `conventions-api` |
| « Ajoute un schéma Zod interne au module backend de recherche. » | `conventions-backend` seulement |
| « Corrige l'exception retournée quand une session est absente. » | `conventions-backend`, et `conventions-api` seulement si le contrat change |
| « Ajoute un repository Prisma au domaine game. » | `conventions-backend`, `conventions-testing` |
| « Renomme le champ `durationMs` des wide events. » | `conventions-backend` seulement |
| « Ajoute un dashboard Axiom des connexions WebSocket. » | `conventions-backend`, `axiom-building-dashboards` |
| « Ajoute un test pour `isHostOf` dans `@cityborn/client`. » | `conventions-testing` |
| « Ajoute à `@cityborn/client` le chargement du classement. » | `conventions-client` |
| « Ajoute l'écran de classement au frontend et au mobile. » | `conventions-client-apps`, `conventions-client` |
| « Ajoute au frontend une page publique `/player/<username>`. » | `conventions-client-apps` |
| « Ajoute un composant `Card` au design system. » | `conventions-client-apps` |
| « Ajoute la variable `SENTRY_DSN` au backend. » | `conventions-environment` |
| « Ajoute un message quand le lobby est plein. » | `conventions-player-text`, puis les skills de conventions des périmètres modifiés |
| « Rédige une issue pour renommer les boutons de fin de partie. » | `manage-issue`, `conventions-player-text` |
| « Rédige une issue pour le bug de reconnexion. » | `manage-issue` |
| « J'aimerais étudier un mode multijoueur et en faire une issue, aide-moi à planifier. » | `manage-issue`, qui crée la demande d'origine et renvoie vers `/grill-with-docs`, sans `grilling` |
| « Étudie avec moi le passage du cache à Redis et fais-en une tâche technique. » | `manage-issue`, puis `grilling` avant le brouillon |
| « Ajoute le terme « Parfait » au glossaire. » | `domain-modeling` |
| « Explique-moi ce que demande l'issue #400. » | `manage-issue` |
| « Découpe l'issue #600 en sous-issues. » | `manage-issue`, sans `deliver-issue` |
| « Ouvre une branche d'intégration pour #500 et rattaches-y #501 et #502. » | `manage-issue`, sans `deliver-issue` |
| « Développe-moi l'issue #123. » | `deliver-issue` |
| « Développe #501. », sous-issue de #500 sans PR d'intégration | `deliver-issue`, `manage-issue` pour ouvrir l'intégration de #500 |
| « Fais la review de la PR #300. » | `review-pr`, puis les skills de conventions des périmètres du diff |
| « Challenge-moi sur mon plan de découpage du domaine session. » | `grilling` |
| « Vérifie les dépréciations de l'API. » | `remove-deprecations` |
| « Nettoie toutes les dépréciations éligibles. » | `remove-deprecations` |
| « Ajoute au skill client une règle de nommage des hooks. » | `agent-docs`, puis `writing-for-agents` |
| « Corrige l'issue #123 ici. » quand le correctif change une règle d'un skill | `deliver-issue`, `agent-docs` |
| « Corrige l'issue #123 ici. » quand le correctif déplace un provider dans un sous-dossier | `deliver-issue` et le skill de conventions du périmètre, sans `agent-docs` |
