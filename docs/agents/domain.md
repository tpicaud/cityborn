# Documentation du domaine

Comment les skills lisent et modifient la documentation du domaine de ce repo.

## Structure

Un seul contexte : `GLOSSARY.md` et `docs/adr/` à la racine, créés au premier terme ou à la première ADR.

```
/
├── GLOSSARY.md
└── docs/adr/
    ├── 0001-<slug>.md
    └── 0002-<slug>.md
```

## Avant d'explorer, lire

- `GLOSSARY.md` ;
- les ADR de `docs/adr/` qui touchent la zone de travail.

Un fichier absent se passe sans le signaler ni proposer de le créer.

## Employer le vocabulaire du glossaire

Un concept du domaine nommé dans une issue, un test, un nom de code ou une proposition prend le terme de `GLOSSARY.md`, jamais un synonyme listé en `_Avoid_`. Un concept absent du glossaire signale soit un vocabulaire inventé, soit un manque à noter pour le skill `domain-modeling`.

## Signaler les conflits d'ADR

Une proposition qui contredit une ADR existante le dit explicitement :

> _Contredit l'ADR-0007 (commandes event-sourcées), mais mérite d'être rouverte parce que…_

## Quand la documentation change

- **Pendant une spécification** (`/specification-produit`, `/specification-dev`) : rien n'est écrit dans `GLOSSARY.md`, `GLOSSARY-MAP.md` ni `docs/adr/`. Chaque changement décidé va dans la section « Modifications de la documentation du domaine » de l'issue, en checklist.
- **Au développement** : la PR qui développe l'issue applique toute cette checklist, avec le code. Une ADR prend alors son numéro, le plus grand de `docs/adr/` + 1.
- Un terme proposé par une issue pas encore développée est **en attente** : absent de `GLOSSARY.md` sur `main`, il se lit dans la section de son issue.
