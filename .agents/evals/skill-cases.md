# Cas de déclenchement des skills

Pour chaque prompt, vérifier que seuls les skills attendus se déclenchent.

| Prompt représentatif | Skills attendus |
|---|---|
| « Ajoute un champ optionnel `nickname` au profil public. » | `conventions-api`, puis les skills de conventions des consommateurs modifiés |
| « Déprécie la route `endSoloGame`. » | `conventions-api` |
| « Ajoute un schéma Zod interne au module backend de recherche. » | `conventions-backend` seulement |
| « Corrige l'exception retournée quand une session est absente. » | `conventions-backend`, et `conventions-api` seulement si le contrat change |
| « Ajoute un repository Prisma au domaine game. » | `conventions-backend`, `conventions-testing` |
| « Renomme le champ `durationMs` des wide events. » | `conventions-backend` seulement, sans `domain-modeling` |
| « Ajoute un dashboard Axiom des connexions WebSocket. » | `conventions-backend`, `axiom-building-dashboards` |
| « Ajoute un test pour `isHostOf` dans `@cityborn/client`. » | `conventions-testing` |
| « Ajoute à `@cityborn/client` le chargement du classement. » | `conventions-client` |
| « Ajoute l'écran de classement au frontend et au mobile. » | `conventions-client-apps`, `conventions-client` |
| « Ajoute au frontend une page publique `/player/<username>`. » | `conventions-client-apps` |
| « Ajoute un composant `Card` au design system. » | `conventions-client-apps` |
| « Ajoute la variable `SENTRY_DSN` au backend. » | `conventions-environment` |
| « Rédige une issue pour le bug de reconnexion. » | `manage-issue` |
| « J'aimerais étudier un mode multijoueur et en faire une issue, aide-moi à planifier. » | `manage-issue`, sans charger `grilling` |
| « `/grill-with-docs` J'aimerais un mode multijoueur. » | `grill-with-docs`, qui charge `grilling` et `domain-modeling` |
| « Crée l'issue. » après un `/grill-with-docs` confirmé qui a modifié `GLOSSARY.md` | `manage-issue`, qui commite le glossaire sur la branche liée puis pose le label et la ligne `Grillée` |
| « Explique-moi ce que demande l'issue #400. » | `manage-issue` |
| « Découpe l'issue #600 en sous-issues. » | `manage-issue`, sans `deliver-issue` |
| « Ouvre une branche d'intégration pour #500 et rattaches-y #501 et #502. » | `manage-issue`, sans `deliver-issue` |
| « Développe-moi l'issue #123. » | `deliver-issue` |
| « Développe #124. », issue `DEV` sans label `Grillée` | `deliver-issue`, qui s'arrête et demande de la griller avec `/grill-with-docs` |
| « Développe #501. », sous-issue de #500 sans PR d'intégration | `deliver-issue`, `manage-issue` pour ouvrir l'intégration de #500 |
| « Fais la review de la PR #300. » | `review-pr`, puis les skills de conventions des périmètres du diff |
| « Challenge-moi sur mon plan de découpage du domaine session. » | aucun : proposer `/grill-with-docs`, sans charger `grilling` |
| « Vérifie les dépréciations de l'API. » | `remove-deprecations` |
| « Nettoie toutes les dépréciations éligibles. » | `remove-deprecations` |
| « Ajoute au skill client une règle de nommage des hooks. » | `agent-docs`, puis `writing-for-agents` |
| « Corrige l'issue #123 ici. » quand le correctif change une règle d'un skill | `deliver-issue`, `agent-docs` |
| « Corrige l'issue #123 ici. » quand le correctif déplace un provider dans un sous-dossier | `deliver-issue` et le skill de conventions du périmètre, sans `agent-docs` |
