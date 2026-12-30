# Statuts de spécification

Les labels portent le statut de spécification d'une issue ouverte. Le champ Status du project Cityborn le reflète, pour les vues du project.

| Label dans mattpocock/skills | Label dans notre tracker | Status du project | Statut | Qui a la main |
|---|---|---|---|---|
| — | _aucun_ | `📥 Backlog` | Feature ou bug brut, pas encore priorisé | tout le monde |
| — | `needs-product-spec` | `🎯 Spec produit` | File du produit : à spécifier côté produit, ou question renvoyée par le dev | produit |
| — | `needs-tech-spec` | `🔧 Spec tech` | File du dev : brief produit prêt ou tâche technique, à spécifier côté tech | dev |
| `ready-for-agent` | `ready-for-agent` | `✅ Prêt à développer` | Spec complète, prête à développer | agent ou dev |

- Ces statuts ne concernent que les issues de Nature `DEV`.
- Une issue porte au plus un de ces labels : poser un statut retire les deux autres.
- Changer de statut met à jour le label et le Status du project dans la même opération ; un skill de spécification y ajoute un commentaire de journal (voir `docs/agents/issue-tracker.md`).
- Après `✅ Prêt à développer`, seul le Status avance (`💻 En développement`…) ; le label `ready-for-agent` reste. Le Sprint, posé par un humain, dit dans quelle itération l'issue se développe.
- Le label dit à qui c'est le tour ; l'assignee dit qui travaille dessus. Chaque skill de spécification s'assigne l'issue au démarrage et retire l'assignee quand il passe l'issue au statut suivant.
- Sortir du Backlog est une décision de priorisation, prise par un humain qui pose `needs-product-spec` et déplace la carte en `🎯 Spec produit`.
- Une tâche technique (label `Tech`) ne passe pas par le Backlog : elle est créée directement en `needs-tech-spec` et priorisée par les devs.
- Les allers-retours entre `needs-product-spec` et `needs-tech-spec` sont normaux ; la raison de chaque retour est écrite dans l'issue.

Quand un skill mentionne un rôle de triage (par exemple « the AFK-ready triage label »), utiliser le label correspondant de ce tableau.
