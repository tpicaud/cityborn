# Documentation métier

Comment les skills lisent la documentation métier du repo, mono-contexte.

## Avant d'explorer

- Lire `GLOSSARY.md` à la racine.
- Lire les ADR de `docs/adr/` qui touchent la zone traitée.
- Un fichier absent se passe en silence : ni signalement, ni création anticipée. Le skill `domain-modeling`, appelé par `grill-with-docs`, prépare les mises à jour dans l'issue ; elles sont intégrées pendant le développement (process, règle 9).

## Vocabulaire

- Nommer une notion métier (titre d'issue, proposition, nom de test, texte joueur) avec le terme de `GLOSSARY.md`, jamais un synonyme de sa ligne `_Avoid_`.
- Une notion absente du glossaire signale soit un mot que le projet n'emploie pas, à reconsidérer, soit un manque, à noter pour `domain-modeling`.

## Conflit avec un ADR

Une proposition qui contredit un ADR le dit explicitement, sans le contourner en silence :

> _Contredit l'ADR 0007 (…), mais mérite d'être rouvert parce que…_
