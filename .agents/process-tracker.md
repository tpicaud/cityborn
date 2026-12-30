# Le process dans l'outil de tickets

Les skills parlent en statuts, attentes et indicateurs du process (`.agents/process.md`). Ce fichier dit comment chacun est représenté dans le project Cityborn (`tpicaud`, n° 1).

## Statuts

Un ticket a un seul statut, porté par le champ `Status` du project.

| Statut du process | Valeur dans le project |
|---|---|
| `À trier` | `Backlog` |
| `À décider` | `Backlog` |
| `À spécifier` | `À spécifier` |
| `Prêt à développer` | `Prêt à développer` |
| `Archivé` | issue fermée comme `not planned` et retirée du project, avec la raison en commentaire |

- Le tri et la décision ne sont pas outillés : le produit fait entrer un ticket à l'étape 3 en le passant à `À spécifier` et en posant `spec-auto` ou `spec-collab` ; sans l'un des deux, la spécification est collaborative.
- En collaborative, il pose aussi l'attente de qui ouvre la première session : `attente-produit`, ou `attente-dev` avec `dev-requis` quand le sujet est sensible ou structurant.
- La vérification n'a pas de statut : un ticket spécifié reste `À spécifier` jusqu'à ce qu'elle passe.
- Après `Prêt à développer`, le ticket suit les statuts de développement du project, à partir de `A faire dans l'itération`.
- **Ajouter au project** : `gh project item-add 1 --owner tpicaud --url <url de l'issue>`.
- **Trouver les ids** : `gh project field-list 1 --owner tpicaud --format json` (champ et options), `gh project item-list 1 --owner tpicaud --format json --limit 500` (item d'une issue).
- **Changer le statut** : `gh project item-edit --project-id <id du project> --id <id de l'item> --field-id <id du champ Status> --single-select-option-id <id de l'option>`.
- **Archiver** : commenter la raison, `gh issue close <numéro> --reason "not planned"`, puis `gh project item-delete 1 --owner tpicaud --id <id de l'item>` : le project range toute issue fermée qui y reste dans `En pré-production`.

## Attentes et indicateurs

Ils s'ajoutent au statut, sans le remplacer. Ce sont des labels.

| Dans le process | Label |
|---|---|
| `en attente du produit` | `attente-produit` |
| `en attente du dev` | `attente-dev` |
| `automatique` | `spec-auto` |
| `collaborative` | `spec-collab` |
| `dev requis` | `dev-requis` |
| `spec vérifiée` | `spec-vérifiée` |
| catégorie `bug` | `Bug` |
| catégorie `enhancement` | `Feature` |

La priorité est définie dans `.agents/process-config.md`.

Quand un skill dit « passer le statut à `Prêt à développer` » ou « ajouter `en attente du produit` », appliquer la représentation de ce fichier.
