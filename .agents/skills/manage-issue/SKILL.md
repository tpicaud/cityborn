---
name: manage-issue
description: "Issues GitHub Cityborn. À utiliser pour planifier ou découper une tâche ou une feature, rédiger, publier, modifier, commenter ou abandonner une issue, la rattacher au project Cityborn ou à une branche d'intégration, ou répondre à une question sur une issue."
---

# Gérer une issue

## Templates

Le template d'une issue fixe son lecteur et son registre, pour tout ce qui s'en écrit ou s'en dit : description, commentaires, réponses.

| Template | Label posé | Lecteur | Registre |
|---|---|---|---|
| `nouvelle-feature.md` | `Feature` | produit | produit |
| `bug.md` | `Bug` | produit | produit |
| `tâche-technique.md` | `Tech` | dev | technique |

- Les templates vivent dans `.github/ISSUE_TEMPLATE/`.
- Une issue existante se rattache au template dont elle porte le label ; une issue à rédiger, au template du besoin.
- Une issue sans label de template suit le registre produit.
- Le label `Tech` l'emporte : une issue qui le porte suit le registre technique, quel que soit son template.
- **Registre produit** : lisible sans connaître le code ; il parle de ce que vivent le joueur ou l'admin : écrans, parcours, règles du jeu. Le détail technique se décide au développement.
- **Registre technique** : le vocabulaire du code et de l'architecture, pour un lecteur dev.
- Développer, reviewer ou livrer une issue reste technique, quel que soit son template.

## Étapes

1. Après un grilling confirmé dans la conversation, partir de ses décisions, pour une nouvelle issue comme pour mettre à jour l'issue grillée.
2. Délimiter le besoin selon la [taille](#taille-et-contenu) : une issue, ou une parente et ses sous-issues.
3. Rédiger chaque issue en français en remplissant chaque section de son template, selon les [règles de contenu](#taille-et-contenu), tout dans la description, aussi court que le besoin le permet et en 60 lignes au plus, avec les labels adaptés.
4. « Rédige », « reformule », « prépare » : présenter le brouillon et s'arrêter. « Crée », « publie » ou une confirmation après relecture : continuer sans redemander de relecture.
5. Poser les [questions de publication](references/publication.md), attendre les réponses et réécrire le brouillon dans le template répondu s'il diffère.
6. Créer chaque issue, assignée au compte authentifié (`@me`) ; pour un découpage, la parente d'abord, puis chaque sous-issue après ses prérequis, dont les numéros remplacent les titres dans son `Bloquée par #…`, et la rattacher à la parente selon la [procédure](references/integration-branch.md).
7. Après un grilling confirmé, appliquer la [procédure de l'issue grillée](references/grilled-issue.md) à chaque issue qu'il a nourrie, une fois créée ou mise à jour.
8. Ajouter chaque issue créée au project Cityborn (n° 1) avec les champs répondus.

## Taille et contenu

- **Taille** : une issue à développer livre un seul résultat, constatable par le joueur, l'admin ou une commande, et vérifiable seul ; repère indicatif : un diff d'environ 400 lignes et 20 fichiers, hors tests, fichiers générés et lockfiles.
- **Découpage** : un besoin qui livre plusieurs résultats, ou dont le diff estimé dépasse nettement le repère, devient une parente, qui porte le besoin d'ensemble, et des sous-issues livrées dans sa [branche d'intégration](#branche-dintégration) :
  - chaque sous-issue est une tranche verticale à travers les couches dont son résultat a besoin ;
  - ses prérequis parmi ses sœurs ouvrent sa description, sous l'éventuelle ligne `Grillée` : `Bloquée par #…` ;
  - une sous-issue qui excède elle-même la taille se découpe en sœurs, sous la même parente.
- **Critères** : chacun se prouve par un test ou une commande ; un critère qui exige l'app lancée, un appareil ou un compte tiers est suivi de « (vérification manuelle) ».
- **Références** : chaque commande, skill ou fichier présenté comme existant est vérifié dans le repo dès la rédaction.
- **Citations** : une issue cite par son numéro seulement sa parente, ses sous-issues et ses sœurs ; le contexte utile d'une autre issue est repris en clair. Un lien de parenté sert seulement au découpage.

## Branche d'intégration

La **branche d'intégration** d'une parente est sa branche liée, où chaque sous-issue livre sa propre PR. Sa PR draft, liée à la parente, vise `main`, ou la branche d'intégration de la parente de la parente. Pour la retrouver depuis une sous-issue, l'ouvrir, y rattacher une issue ou fermer une sous-issue livrée, lire la [procédure](references/integration-branch.md).

## Lien d'une PR à son issue

Chaque PR est liée explicitement à l'issue qu'elle livre, quelle que soit sa base : `Closes #<numéro>` dans sa description ne crée ce lien que vers `main`. `<PR>` désigne la PR par son numéro, son URL ou sa branche de tête.

```sh
gh api graphql -f issue="$(gh issue view <numéro> --json id -q .id)" -f pr="$(gh pr view <PR> --json id -q .id)" \
  -f query='mutation($issue:ID!,$pr:ID!){addCloseIssueReferences(input:{issueId:$issue,pullRequestIds:[$pr]}){clientMutationId}}'
```

## Garde-fous

- Réassigner, fermer ou modifier une issue seulement à la demande de l'utilisateur.
- Une issue de Nature `DEV` entre en `A faire dans l'itération` ou au-delà seulement grillée, par son label `Grillée` ou un grilling confirmé dans la conversation ; sinon proposer `/grill-with-docs`.
- Une issue abandonnée est supprimée (`gh issue delete`) après confirmation, jamais fermée : le project range toute issue fermée dans « En pré-production ».

## Critère de fin

Chaque issue publiée porte ses labels, suit son template et les règles de [taille et contenu](#taille-et-contenu) ; son item de project porte sa Nature, son Status et, à partir de `A faire dans l'itération`, son Sprint. Chaque sous-issue est rattachée à sa parente ; une branche d'intégration ouverte a sa PR draft, liée à la parente. Après un grilling confirmé, la procédure de l'issue grillée est terminée.
