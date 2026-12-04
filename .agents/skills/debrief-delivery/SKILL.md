---
name: debrief-delivery
description: "Rétro d'une livraison deliver-issue : propose les checks, règles et consignes qui auraient évité ses difficultés."
disable-model-invocation: true
---

# Débriefer une livraison

La rétro améliore l'**environnement** des agents, jamais le code livré : pour chaque difficulté de la livraison, elle cherche ce qui l'a laissée passer et propose le garde-fou qui l'arrête la prochaine fois. Elle propose seulement ; rien ne change tant que le dev n'a pas retenu une proposition.

## Étapes

1. Charger le skill `agent-docs`.
2. Lire les [sources](#sources) de la livraison que le dev désigne par sa PR ou son issue.
3. Relever chaque [difficulté](#difficultés).
4. Pour chaque difficulté, rédiger une proposition selon les [règles](#propositions).
5. Présenter les propositions de la plus grave à la moins grave, puis attendre le choix du dev.

L'étape 4 est terminée quand chaque difficulté a sa proposition, ou la raison tirée des sources pour laquelle aucun garde-fou ne l'aurait arrêtée.

## Sources

- **Livraison** : l'issue, la PR et sa description, dont le verdict donne le nombre de tours et la tête relue au dernier tour.
- **Corrections en recette** : `git log -p --no-merges <tête relue>..origin/<branche>`, ou les commits de la PR après la tête relue si elle est mergée.
- **Orchestrateur** : le journal de session qui a lancé `deliver-issue` sur l'issue, retrouvé dans les journaux de session de la machine par l'URL de la PR. Il porte le rapport de chaque sous-agent : findings de chaque tour, sort donné par chaque correcteur, statuts `blocked`.
- **Sous-agents** : le transcript de chacun, retrouvé par l'identifiant que rend son lancement dans le journal de l'orchestrateur (sous-agent natif dans le dossier `subagents/` de la session, tâche déléguée par son thread). Les lire seulement là où une difficulté l'exige :
  - le dev, pour un défaut corrigé en review ou en recette, et pour un statut `blocked` ;
  - le correcteur et le reviewer suivant, pour un finding rejeté ;
  - le reviewer qui a relu le code fautif, pour un défaut raté jusqu'à la recette.

Terminé quand chaque finding a son sort, chaque correction en recette est lue et chaque transcript exigé est lu.

## Difficultés

Par gravité décroissante :

1. Un défaut corrigé à la main en recette : le dev et le reviewer l'ont raté.
2. Un finding resté ouvert au verdict, ou ouvert sur plusieurs tours.
3. Un finding corrigé en review : le dev l'a raté.
4. Un finding rejeté par le correcteur : le reviewer a fait du bruit.
5. Un sous-agent `blocked`, ou une décision du dev défaite en review ou en recette.
6. Une recherche longue, un appel d'outil coûteux ou une information hors de portée dans un transcript.

## Propositions

- Chaque proposition cite son **moment** : l'étape (dev, review ou correcteur du tour n, recette) et l'ID de finding, le sha ou l'extrait de transcript qui la justifie. Une proposition sans moment est écartée.
- Classer d'abord la règle en cause :
  - **mécanique** (motif syntaxique, API interdite, forme d'import, emplacement de fichier) : un check, même quand la règle existe déjà en prose dans `AGENTS.md` ou un skill, dont la phrase est alors retirée ;
  - **jugement** (cohérence entre fichiers, découpage, nommage) : une règle de review.
- Avant de proposer un check, lire ce que lance `pnpm verify`, `biome.json`, `lint-rules/` et la CI : un check existant mais débranché ou contourné fait la proposition.
- Une nouvelle règle de jugement va là où le reviewer la lit ; `AGENTS.md`, chargé dans chaque session, reçoit seulement des retraits et des pointeurs.
- Destination, d'après le constat :

| Constat | Destination |
|---|---|
| Erreur mécanique | un check lancé par `pnpm verify` : règle biome ou grit, test, script |
| Défaut de jugement transverse raté en review | la checklist de `review-pr` |
| Règle d'un périmètre manquante, floue ou contredite | le skill `conventions-*` de ce périmètre |
| Issue ambiguë, incomplète ou trop large | `manage-issue` |
| Consigne, transmission ou boucle qui égare un sous-agent | `deliver-issue` |
| Recherche longue d'un fichier ou d'une règle | un pointeur dans le document que l'agent lisait déjà |
| Appel d'outil coûteux, information hors de portée | un script du repo ou un accès en lecture |
