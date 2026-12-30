# Outil de tickets : GitHub

Les tickets du process sont les issues GitHub de `tpicaud/cityborn`, manipulées avec `gh` depuis le repo.

- **Lire un ticket** : `gh issue view <numéro> --json number,title,body,labels,comments`.
- **Lister les tickets** : `gh issue list --state open --json number,title,body,labels` avec les filtres `--label` et `--state` adaptés.
- **Réécrire la description** : `gh issue edit <numéro> --body-file <fichier>`, à partir de la description lue juste avant.
- **Commenter** : `gh issue comment <numéro> --body-file <fichier>`.
- **Poser ou retirer un label** : `gh issue edit <numéro> --add-label "…"` / `--remove-label "…"`.
- **Créer, découper, rattacher une issue** : suivre le skill `manage-issue`.

Les PR externes ne sont pas une source de demandes : **PRs as a request surface: no.**
