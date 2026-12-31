---
name: manage-issue
description: "Issues GitHub Cityborn. À utiliser pour rédiger, publier, modifier, commenter ou abandonner une issue, la rattacher au project Cityborn ou à une branche d'intégration, ou répondre à une question sur une issue."
---

# Gérer une issue

## Templates

Le template d'une issue fixe son registre, pour tout ce qui s'en écrit ou s'en dit : description, commentaires, réponses.

| Template | Label posé | Registre |
|---|---|---|
| `nouvelle-feature.md` | `Feature` | produit |
| `bug.md` | `Bug` | produit |
| `tâche-technique.md` | `Tech` | technique |

- Les templates vivent dans `.github/ISSUE_TEMPLATE/`.
- Une issue existante se rattache au template dont elle porte le label ; une issue à rédiger, au template du besoin.
- Une issue sans label de template suit le registre produit.
- Le label `Tech` l'emporte : une issue qui le porte suit le registre technique, quel que soit son template.
- **Registre produit** : lisible sans connaître le code ; il parle de ce que vivent le joueur ou l'admin : écrans, parcours, règles du jeu.
- **Registre technique** : le vocabulaire du code et de l'architecture, pour un lecteur dev.
- Développer, reviewer ou livrer une issue reste technique, quel que soit son template.

## Étapes

1. Étudier, planifier ou challenger un besoin relève de la spécification, après priorisation (voir `docs/agents/triage-labels.md`) : proposer `/specification-produit`, ou `/specification-dev` pour une tâche technique, et s'arrêter.
2. Rédiger l'issue en français dans son template : le besoin ou le problème, en quelques lignes, avec son label de template.
3. « Rédige », « reformule », « prépare » : présenter le brouillon et s'arrêter. « Crée », « publie » ou une confirmation après relecture : continuer sans redemander de relecture.
4. Poser les [questions de publication](#questions-de-publication), attendre les réponses et réécrire le brouillon dans le template répondu s'il diffère.
5. Créer l'issue et l'ajouter au project Cityborn (n° 1) avec sa Nature : en `📥 Backlog` ; une tâche technique directement en `🔧 Spec tech`, avec le label `needs-tech-spec` et la Nature `DEV`.

## Questions de publication

Poser en une seule saisie, via l'outil de question du harness s'il en expose un, chaque question dont la demande ne donne pas explicitement la réponse :

1. Quelle Nature ?
2. Quel template ?

- Chaque question propose ses options, lues dans `.github/ISSUE_TEMPLATE/` et `gh project field-list 1 --owner tpicaud --format json`.
- Le template n'est explicite que si la demande nomme une nouvelle feature, un bug ou une tâche technique.
- Une réponse qui ne tranche pas une question la repose.

## Branche d'intégration

La **branche d'intégration** d'une parente est sa branche liée, où chaque sous-issue livre sa propre PR. Sa PR draft, liée à la parente, vise `main`, ou la branche d'intégration de la parente de la parente. Pour la retrouver depuis une sous-issue, l'ouvrir, y rattacher une issue ou fermer une sous-issue livrée, lire la [procédure](references/integration-branch.md).

Une issue qui dépend de code présent seulement dans une branche d'intégration se crée comme sous-issue de la parente de cette branche.

## Lien d'une PR à son issue

Chaque PR est liée explicitement à l'issue qu'elle livre, quelle que soit sa base : `Closes #<numéro>` dans sa description ne crée ce lien que vers `main`. `<PR>` désigne la PR par son numéro, son URL ou sa branche de tête.

```sh
gh api graphql -f issue="$(gh issue view <numéro> --json id -q .id)" -f pr="$(gh pr view <PR> --json id -q .id)" \
  -f query='mutation($issue:ID!,$pr:ID!){addCloseIssueReferences(input:{issueId:$issue,pullRequestIds:[$pr]}){clientMutationId}}'
```

## Garde-fous

- Réassigner, fermer ou modifier une issue seulement à la demande de l'utilisateur.
- Une issue abandonnée est supprimée (`gh issue delete`) après confirmation, jamais fermée : le project range toute issue fermée dans « 🧪 En pré-production ».

## Critère de fin

Chaque issue publiée porte son label de template et suit son template ; son item de project a sa Nature et est en `📥 Backlog`, ou en `🔧 Spec tech` pour une tâche technique. Une sous-issue est rattachée à sa parente ; une branche d'intégration ouverte a sa PR draft, liée à la parente.
