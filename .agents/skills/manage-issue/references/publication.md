# Questions de publication

Au moment de créer l'issue sur GitHub, poser en une seule saisie, via l'outil de question du harness s'il en expose un, chaque question dont la demande ne donne pas explicitement la réponse :

1. Quelle Nature ?
2. Quel template ?
3. Quel Status ?
4. Pour une `Feature` ou un `Bug` au Status `À spécifier` : spécification automatique (`spec-auto`) ou collaborative (`spec-collab`) ?

- Chaque question propose ses options, lues dans `.github/ISSUE_TEMPLATE/` et `gh project field-list 1 --owner tpicaud --format json` ; pour le Status, jusqu'à `A faire dans l'itération` incluse pour une issue `Tech`, jusqu'à `À spécifier` incluse pour une `Feature` ou un `Bug`, qui n'atteint `Prêt à développer` que par la vérification du process.
- Le template n'est explicite que si la demande nomme une nouvelle feature, un bug ou une tâche technique.
- Le Sprint se demande ensuite, dans une seconde saisie, seulement pour un Status à partir de `A faire dans l'itération` : la valeur par défaut du champ n'est pas le sprint courant.
- Une réponse qui ne tranche pas une question la repose.
- Une série de questions vaut pour une parente et ses sous-issues.
