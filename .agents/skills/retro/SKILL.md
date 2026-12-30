---
name: retro
description: "Rétro d'une livraison deliver-issue : propose les checks, règles et consignes qui auraient évité ses difficultés."
disable-model-invocation: true
---

# Débriefer une livraison

La rétro améliore l'**environnement** des agents à partir d'une livraison `deliver-issue` : pour chaque difficulté, elle cherche ce qui l'a laissée passer et propose le garde-fou qui l'arrête la prochaine fois.

## Étapes

1. Lire les [sources](#sources) de la livraison que le dev désigne par sa PR ou son issue.
2. Relever chaque [difficulté](#difficultés).
3. Pour chaque difficulté, rédiger une proposition selon les [règles](#propositions).
4. Présenter les propositions dans l'ordre de gravité de leurs difficultés, puis s'arrêter : le dev retient celles à appliquer.

L'étape 2 est terminée quand chaque correction en recette et chaque finding transmis à un correcteur figurent parmi les difficultés ; l'étape 3 quand chaque difficulté a sa proposition, ou la raison tirée des sources pour laquelle aucun garde-fou ne l'aurait arrêtée.

## Sources

- **Livraison** : l'issue, la PR et sa description, dont le verdict donne le nombre de tours et la tête relue.
- **Corrections en recette** : `git log -p --no-merges <tête relue>..origin/<branche>`, ou les commits de la PR après la tête relue si elle est mergée.
- **Orchestrateur** : le journal de session qui a lancé `deliver-issue` sur l'issue, retrouvé par l'URL de la PR dans tous les `~/.claude*/projects/*/`, d'abord dans les dossiers dont le nom contient le chemin encodé du repo ; à défaut, dans le thread T3 de l'issue. Il porte le rapport de chaque sous-agent : findings de chaque tour, sort donné par chaque correcteur, statuts `blocked`.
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
5. Un check ou une règle qui a bloqué ou détourné un changement correct : le garde-fou a fait du bruit.
6. Un sous-agent `blocked`, ou une décision du dev défaite en review ou en recette.
7. Une recherche longue, un appel d'outil coûteux ou une information hors de portée dans un transcript.

## Propositions

- Chaque proposition cite son **moment** : l'étape (dev, review ou correcteur du tour n, recette) et l'ID de finding, le sha ou l'extrait de transcript qui la justifie. Une proposition sans moment est écartée.
- Chaque proposition prend sa destination dans le tableau, en testant d'abord si la règle en cause est **mécanique** (motif syntaxique, API interdite, forme d'import, emplacement de fichier) : un check peut échouer, une phrase jamais.
- Avant de proposer un check, lire ce que lancent `pnpm verify` et la CI : un check existant mais débranché, contourné ou inopérant fait la proposition, plutôt qu'un nouveau.
- Avant de proposer une règle, lire sa destination : une règle existante qui couvre le cas se clarifie ou devient un check.
- Une règle de jugement va là où le dev et le reviewer la lisent tous les deux.

| Constat | Destination |
|---|---|
| Règle **mécanique** enfreinte, même déjà écrite en prose | un check lancé par `pnpm verify`, sur le support le moins cher parmi règle biome ou grit, test et script, et la phrase en prose retirée |
| Check ou règle qui bloque ou détourne un changement correct | son assouplissement ou son retrait |
| Règle de **jugement** transverse manquante, floue ou contredite | `AGENTS.md` |
| Règle de **jugement** d'un périmètre manquante, floue ou contredite | le skill `conventions-*` de ce périmètre |
| Règle existante que le reviewer n'a pas appliquée | la checklist ou les étapes de `review-pr` |
| Issue trop large, ou issue `Tech` ambiguë ou incomplète | `manage-issue` |
| Spécification d'une `Feature` ou d'un `Bug` ambiguë ou incomplète malgré sa vérification | une amélioration du process (annexe C de `.agents/process.md`), à porter dans le repo `tpicaud/dev-process` puis réimportée |
| Consigne, transmission ou boucle qui égare un sous-agent | `deliver-issue` |
| Recherche longue d'un fichier ou d'une règle, changement couplé oublié dans un autre fichier | un pointeur dans le document que l'agent lisait déjà |
| Appel d'outil coûteux, information hors de portée | un script du repo ou un accès en lecture |
