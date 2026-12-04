# Issue grillée

S'applique à chaque issue créée ou mise à jour à partir d'un grilling confirmé dans la conversation : l'issue seule, ou la parente et chaque sous-issue d'un découpage.

1. Si le grilling a créé, modifié ou supprimé `GLOSSARY.md` ou une ADR de `docs/adr/`, retenir la branche qui les reçoit :
   - pour un découpage, la branche d'intégration de la parente, retrouvée ou ouverte selon la [procédure](integration-branch.md) ;
   - sinon la branche liée de l'issue : celle de `gh issue develop <numéro> --list`, sinon créée par `gh issue develop <numéro> --base <base>`, avec pour base la branche d'intégration de sa parente si elle en a une, sinon `main`.
2. Y commiter ces seuls fichiers, puis pousser :
   - checkout courant sur cette branche : commit et push ordinaires ;
   - sinon, sans changer de branche, en un seul appel shell, `<fichiers>` listant chaque chemin créé, modifié ou supprimé :

     ```sh
     git fetch origin <branche> && (
       export GIT_INDEX_FILE="$(mktemp -u)"
       trap 'rm -f "$GIT_INDEX_FILE"' EXIT
       git read-tree origin/<branche> && git add -A -- <fichiers> &&
       commit="$(git commit-tree "$(git write-tree)" -p origin/<branche> -m 'docs: record glossary and ADRs for #<numéro>' -m "Co-Authored-By: <identité de l'agent>")" &&
       git push origin "${commit}:refs/heads/<branche>"
     )
     ```

     puis, une fois le push réussi, retirer ces `<fichiers>` des changements locaux du checkout courant.
3. Une fois le push réussi, ou sans fichier à pousser, marquer l'issue : label `Grillée`, et en première ligne de description la ligne `> 🟤 **Grillée** · <JJ/MM/AAAA>` à la date du grilling ; sur une issue déjà grillée, remplacer la date.

Terminé quand chaque changement du glossaire et des ADR est poussé sur sa branche, et que chaque issue nourrie par le grilling porte ensuite le label et la ligne `Grillée` à jour.
