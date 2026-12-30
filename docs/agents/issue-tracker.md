# Issue tracker : GitHub

Les issues et les specs de ce repo sont des issues GitHub, gérées avec la CLI `gh`, qui déduit le repo de `git remote -v`.

## Opérations

- **Créer** : `gh issue create --title "..." --body-file <fichier>`, puis [renseigner](#renseigner-un-champ-du-project) sa Nature à `DEV`.
- **Lire** : `gh issue view <n> --json number,title,body,labels,assignees,comments`.
- **Remplacer la description** : `gh issue edit <n> --body-file <fichier>`.
- **Commenter** : `gh issue comment <n> --body-file <fichier>`.
- **Changer de statut** : poser le label avec `gh issue edit <n> --add-label <statut> --remove-label <autre-statut>,<autre-statut>`, puis [renseigner](#renseigner-un-champ-du-project) le Status correspondant, avec les valeurs de `docs/agents/triage-labels.md`, et la Nature `DEV`.
- **S'assigner / retirer l'assignee** : `gh issue edit <n> --add-assignee @me` / `--remove-assignee @me`.
- **Termes en attente** : la section « Modifications de la documentation du domaine » des issues ouvertes qui portent un statut de spécification :

  ```sh
  gh issue list --state open --limit 200 --search 'label:needs-product-spec,needs-tech-spec,ready-for-agent' --json number,title,body
  ```

## Renseigner un champ du project

`item-add` ajoute l'issue au project Cityborn si besoin et renvoie son item :

```sh
item=$(gh project item-add 1 --owner tpicaud --url <url-de-l-issue> --format json --jq .id)
gh project item-edit --project-id <id-du-project> --id "$item" --field-id <id-du-champ> --single-select-option-id <id-de-l-option>
```

Les ID se lisent avec `gh project view 1 --owner tpicaud --format json --jq .id` et `gh project field-list 1 --owner tpicaud --format json`.

## Journal de l'issue

La description porte le dernier état valide ; les commentaires racontent, dans l'ordre, comment on y est arrivé. Chaque changement de statut fait par un skill de spécification publie un commentaire de journal, au format :

```markdown
### <emoji> <événement>

<L'essentiel, en trois lignes au plus.>

<sub>🤖 `<skill>` · session de <login> · <Status avant> → <Status après></sub>

<details>
<summary>🤖 Contexte pour l'agent</summary>

<Ce qui ne sert qu'à la session suivante.>

</details>
```

| Événement | Publié par | L'essentiel | Contexte pour l'agent |
|---|---|---|---|
| 📝 Brief publié | `to-brief`, à la première publication | le besoin, en une phrase | aucun |
| 🔁 Renvoyée au produit | `specification-dev` | chaque question et sa raison, en langage métier | décisions tech déjà prises, ADR et changements de glossaire compris |
| ✅ Réponse du produit | `to-brief`, au retour du dev | chaque question renvoyée, sa réponse et ce qu'elle change | aucun |
| 🛠️ Spec publiée | `to-spec` | les décisions principales, en trois points au plus | aucun |

- Le titre et le changement de statut disent ce qui s'est passé et à qui c'est le tour : ni prochaine étape, ni commande à lancer.
- L'essentiel ne porte que des faits de l'événement : ni commentaire sur la session, ni renvoi vers la description.
- Sans contexte pour l'agent, le bloc `<details>` est omis.
- Le login vient de `gh api user --jq .login`, écrit sans `@` pour ne notifier personne.

Créer une issue seulement dans ce repo, jamais dans `mattpocock/skills`.

## Quand un skill dit « publish to the issue tracker »

Créer une issue GitHub comme dans **Créer** ci-dessus.

## Quand un skill dit « fetch the relevant ticket »

La lire comme dans **Lire** ci-dessus.
