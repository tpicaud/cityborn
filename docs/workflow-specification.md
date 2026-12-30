# Process : de l'idée au développement

Comment une issue passe d'une idée brute à une spec prête à développer, puis à la production. Ce process ne concerne que les issues de Nature **DEV** ; les issues NON DEV ne le suivent pas.

```mermaid
flowchart LR
  B[📥 Backlog] -->|priorisation| P[🎯 Spec produit]
  P -->|/to-brief| T[🔧 Spec tech]
  T -->|renvoi au produit| P
  T -->|/to-spec| R[✅ Prêt à développer]
  R -->|PR liée| D[💻 En développement]
  D -->|merge| PP[🧪 En pré-production]
  PP -->|release| PR[🚀 En production]
```

Les tâches tech, priorisées par les devs, entrent directement en 🔧 Spec tech.

## Rôles

| Rôle | Ce qu'il décide | Ce qu'il ne décide pas |
|---|---|---|
| **Produit** | Le quoi et le pourquoi : problème, utilisateurs, règles du jeu, cas limites, périmètre. | Aucun choix technique. |
| **Dev** | Le comment : les arbitrages techniques, les ADR. | Aucune décision produit : il la renvoie au produit. |
| **Agent** | Rien. Il interroge, cherche les faits dans le code, rédige et publie ce que l'humain a validé. | — |

La priorisation (sortir une issue du Backlog, choisir son sprint) revient toujours à un humain ; celle des tâches tech, aux devs.

## Types d'issues

| Type | Label | Parcours |
|---|---|---|
| Nouvelle feature | `Feature` | 📥 Backlog, puis 🎯 Spec produit à la priorisation. |
| Bug | `Bug` | 📥 Backlog, puis 🎯 Spec produit à la priorisation : le produit décide du comportement attendu. |
| Tâche technique | `Tech` | Directement en 🔧 Spec tech, priorisée par les devs. |

## Statuts

Chaque statut de spécification est porté par un label sur l'issue et reflété par le Status du project. Les skills mettent les deux à jour ensemble.

| Status | Label | Au tour de | Ce qui s'y passe |
|---|---|---|---|
| 📥 Backlog | _aucun_ | tout le monde | Feature ou bug brut, en attente de priorisation. |
| 🎯 Spec produit | `needs-product-spec` | produit | Cadrage produit, ou réponse à une question renvoyée par le dev. |
| 🔧 Spec tech | `needs-tech-spec` | dev | Cadrage technique d'un brief ou d'une tâche tech. |
| ✅ Prêt à développer | `ready-for-agent` | agent ou dev | Spec complète. Le champ Sprint dit dans quelle itération la développer. |
| 💻 En développement | `ready-for-agent` | agent ou dev | Une PR est liée (automatique). |
| 🧪 En pré-production | `ready-for-agent` | — | Mergée, en recette (automatique). |
| 🚀 En production | `ready-for-agent` | — | Livrée aux joueurs. |

L'assignee dit qui travaille dessus en ce moment ; chaque skill de spécification s'assigne l'issue au démarrage et la libère en passant au statut suivant.

## Étapes

### 1. Créer l'issue

- Dans GitHub, avec un template, ou en demandant à un agent (« crée une issue pour… »).
- Quelques lignes suffisent : le besoin ou le problème. La spécification viendra ensuite.
- Une feature ou un bug entre au 📥 Backlog, avec sa Nature (DEV ou NON DEV).
- Une tâche tech entre directement en 🔧 Spec tech, priorisée par les devs.

### 2. Prioriser

Un humain pose le label `needs-product-spec` sur une feature ou un bug et déplace sa carte en 🎯 Spec produit.

### 3. Spécification produit

Le produit lance, dans une session d'agent :

1. `/specification-produit #N` : l'agent pose des questions métier, marquées 🎯 Produit, et recherche lui-même les faits dans le code.
   - Une question technique n'est pas posée au produit : elle est notée pour le dev.
   - Les termes du domaine sont challengés ; les changements de glossaire sont notés, pas appliqués.
   - Un sujet qui livre plusieurs résultats séparables : l'agent propose de le scinder, le produit tranche.
2. `/to-brief`, dans la même session : l'agent publie le brief dans la description de l'issue et la passe en 🔧 Spec tech. Il refuse de publier tant qu'une décision n'a pas été validée.

Sans issue au départ, `/specification-produit` puis `/to-brief` crée l'issue directement en 🔧 Spec tech.

### 4. Spécification technique

Le dev lance, dans une session d'agent :

1. `/specification-dev #N` : l'agent part du brief et ne pose que les vrais arbitrages techniques, marqués 🔧 Tech. Il prépare les ADR et complète les changements de glossaire.
2. `/to-spec`, dans la même session : l'agent remplace la description par la spec complète et passe l'issue en ✅ Prêt à développer.

**Renvoi au produit** : si une décision produit pose problème techniquement (coût, risque, contrainte), le dev ne la tranche pas. L'agent écrit la question et sa raison dans l'issue, la repasse en 🎯 Spec produit et arrête la session. Le produit y répond avec `/specification-produit #N` puis `/to-brief`, et l'issue revient en 🔧. Ces allers-retours sont normaux.

### 5. Planifier et développer

- Un humain choisit le Sprint de l'issue ; la vue Dev filtre dessus.
- Le développement part de la spec (aujourd'hui « Développe #N », skill `deliver-issue`).
- La PR de dev applique la checklist « Modifications de la documentation du domaine » de la spec : `GLOSSARY.md` et `docs/adr/` ne changent que dans cette PR.

## Lire une issue

- **La description** porte toujours le dernier état : idée brute, brief ou spec.
- **Les commentaires** racontent comment on y est arrivé : chaque changement de statut fait par un skill publie un commentaire de journal.

| Commentaire | Publié quand |
|---|---|
| 📝 Brief publié | Premier brief du produit. |
| 🔁 Renvoyée au produit | Le dev renvoie une question ; elle est en évidence avec sa raison. |
| ✅ Réponse du produit | Le produit a répondu ; chaque réponse et ce qu'elle change. |
| 🛠️ Spec publiée | La spec est prête ; ses décisions principales. |

L'essentiel se lit en trois lignes. La ligne en petit dit quel skill a publié, pour qui (`session de <login>`) et le changement de Status. La partie repliée « 🤖 Contexte pour l'agent » ne sert qu'à la session suivante.

## Vues du project

| Vue | Contenu |
|---|---|
| 🎯 Produit | Backlog et 🎯 Spec produit : ce qui attend une priorisation ou le produit. |
| 🔧 Dev | 🔧 Spec tech, ✅ Prêt à développer, 💻 En développement : ce qui attend le dev. |

## Pour aller plus loin

- Règles des statuts : `docs/agents/triage-labels.md`.
- Opérations sur les issues et format du journal : `docs/agents/issue-tracker.md`.
- Documentation du domaine : `docs/agents/domain.md`.
- Skills : `.agents/skills/specification-produit`, `specification-dev`, `to-brief`, `to-spec`.
