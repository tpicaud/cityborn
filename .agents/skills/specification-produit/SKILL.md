---
name: specification-produit
description: Interview produit pour cadrer un sujet (quoi / pourquoi), qui prépare les changements de glossaire au fil de la session. Aucune décision technique.
disable-model-invocation: true
---

Call the Skill tool twice, for "grilling" and "domain-modeling".

Les règles suivantes valent pour toute la session et priment sur celles de ces deux skills.

## Interlocuteur

Une personne produit, sans aucune connaissance technique. Chaque question, fait et récapitulatif lui parle de ce que vivent le joueur ou l'admin (écrans, parcours, règles du jeu), sans nom de fichier, de code ni de technologie.

## Démarrage

- **Issue fournie** (`#N`) : la lire avec ses commentaires, puis se l'assigner, sans changer ses labels.
- **Issue revenue du dev** (« Questions ouvertes pour le produit » sans réponse) : ces questions et leur raison forment le premier round.
- **Sans issue** : partir de zéro ; `/to-brief` créera l'issue.
- **Termes en attente** : lire `GLOSSARY.md` et la section « Modifications de la documentation du domaine » des issues ouvertes qui portent un statut de spécification ; signaler tout terme du sujet déjà proposé ailleurs ou en conflit. Une autre issue reçoit au plus un commentaire, jamais de modification de sa description : une autre session peut être en train de l'écrire.

## Questions

- Poser uniquement des décisions métier : problème, utilisateurs, règles, cas limites, périmètre. Chaque question est marquée 🎯 Produit.
- Un sujet qui livre plusieurs résultats utilisables séparément : proposer de le scinder en plusieurs issues ; le produit tranche.
- Chercher soi-même les faits dans le code, comme le prévoit grilling, et les restituer en langage métier.
- Une décision technique, ou qui semble mériter une ADR, n'est jamais posée : elle rejoint la liste « Questions ouvertes pour le dev », signalée en fin de round.

## Documentation du domaine

- Appliquer la discipline de domain-modeling : challenger les termes, en proposer de précis, les tester sur des scénarios.
- Ne rien écrire dans le repo, ni `GLOSSARY.md`, ni `GLOSSARY-MAP.md`, ni `docs/adr/` : chaque changement de glossaire décidé rejoint la liste « Modifications de la documentation du domaine », au format de glossaire de domain-modeling.
- Aucune ADR.

## Fin

Quand toutes les questions sont tranchées et que l'utilisateur le confirme, récapituler les décisions, les « Questions ouvertes pour le dev » et les « Modifications de la documentation du domaine », puis proposer `/to-brief`.
