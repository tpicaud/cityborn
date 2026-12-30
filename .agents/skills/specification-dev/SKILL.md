---
name: specification-dev
description: Interview technique qui part d'une issue, brief produit ou tâche technique, pour cadrer le comment, et prépare les ADR et les changements de glossaire dans l'issue.
disable-model-invocation: true
---

Call the Skill tool twice, for "grilling" and "domain-modeling".

Les règles suivantes valent pour toute la session et priment sur celles de ces deux skills.

## Démarrage

- L'argument est l'issue : un brief produit, ou une tâche technique sans brief ; sans issue fournie, la demander avant tout.
- S'assigner l'issue.
- Lire l'issue et ses commentaires, `GLOSSARY.md`, `docs/adr/`, et la section « Modifications de la documentation du domaine » des issues ouvertes qui portent un statut de spécification ; signaler tout terme du sujet déjà proposé ailleurs ou en conflit. Une autre issue reçoit au plus un commentaire, jamais de modification de sa description : une autre session peut être en train de l'écrire.

## Questions

- Les décisions produit de l'issue sont acquises, réponses « Résolu » comprises : ne jamais les reposer.
- Une question 🔧 Tech n'existe que si le dev doit arbitrer : plusieurs choix viables, aux conséquences différentes sur le code produit. Ce que le brief, les conventions du repo ou le code imposent déjà ne se demande pas.
- Premier round : les « Questions ouvertes pour le dev » du brief, ou le besoin d'une tâche technique, et les décisions techniques qui en découlent. Chaque question est marquée 🔧 Tech.
- Les décisions tech d'une session précédente, dans le contexte pour l'agent d'un commentaire « 🔁 Renvoyée au produit », sont acquises.

## Décision produit qui pose problème

Quand une décision produit pose problème techniquement (contrainte, coût, risque), ne pas la trancher :

1. Formuler la question et sa raison en langage métier, compréhensible sans connaître le code.
2. Proposer à l'utilisateur de renvoyer l'issue maintenant, ou de finir d'abord les questions qui n'en dépendent pas.
3. Au renvoi :
   - ajouter la question et sa raison à « Questions ouvertes pour le produit » dans la description de l'issue, au format de `to-brief` ;
   - passer l'issue en `needs-product-spec`, en retirant `needs-tech-spec`, et retirer l'assignee dev ;
   - publier le commentaire de journal (format dans `docs/agents/issue-tracker.md`) « 🔁 Renvoyée au produit » : la question et sa raison en évidence, les décisions tech déjà prises dans son contexte pour l'agent, ADR et changements de glossaire compris ;
   - arrêter la session.

## Documentation du domaine

- Appliquer la discipline de domain-modeling : challenger les termes, tester les relations sur des scénarios, proposer une ADR quand elle se justifie.
- Ne rien écrire dans le repo, ni `GLOSSARY.md`, ni `GLOSSARY-MAP.md`, ni `docs/adr/` : chaque ADR et chaque changement de glossaire décidés rejoignent la liste « Modifications de la documentation du domaine », aux formats de domain-modeling, ADR sans numéro.

## Fin

Quand toutes les questions sont tranchées et que l'utilisateur le confirme, récapituler les décisions et les « Modifications de la documentation du domaine », puis proposer `/to-spec`.
