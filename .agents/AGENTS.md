# Cityborn — guide pour agents

Monorepo pnpm/turbo, TypeScript partout. Ce fichier ne porte que le contexte transverse au monorepo ; les conventions propres à un domaine, une app ou un workflow vivent dans les skills de `.agents/skills/`.

## Règles prioritaires

### Type-safe

- Aucun `any`.
- Corriger un type en amont (narrowing, generics, schéma zod), sans cast `as`.
- Identifiants métier : types brandés de `@cityborn/api`, validés une fois à l'entrée du domaine puis propagés.

### Architecture

- Chaque package ou app suit l'axe d'organisation que lui attribue la [vue d'ensemble](#vue-densemble).
- Un domaine métier porte le même nom dans chaque package ou app organisé par domaine métier.
- Une feature compose un ou plusieurs domaines et n'existe que dans les packages et apps organisés par feature.
- Les dépendances vont toujours du spécifique vers le partagé, sans cycle :
  - app → package
  - feature → domaine métier → socle technique
- Un écart à ces règles est corrigé dans le périmètre de la tâche ; hors périmètre, il est signalé en fin de réponse avec une piste, sans refacto.

#### Découpage

S'applique à l'intérieur d'un domaine métier, d'une feature ou du socle technique.

- **Simplicité** : les règles de découpage servent la lisibilité ; à architecture respectée, la solution la plus simple l'emporte.
- **Module profond** : un module (service, hook, sous-dossier) couvre une responsabilité entière derrière une surface publique courte ; ses étapes, dépendances et configuration restent privées.
  - Symptôme : l'appelant transmet un secret, un client d'infrastructure ou une option interne.
  - Symptôme : un export que seul son propre fichier lit.
- **Variantes** : quand une même responsabilité a deux implémentations ou plus, un seul module porte le commun et reçoit la partie variable (port, stratégie, fonction injectée).
  - Symptômes : le même discriminant testé à plusieurs endroits ; des classes sœurs qui ne diffèrent que d'une méthode ; des factories recopiées.
- **Cohésion** : une notion a une seule maison, dans le domaine, la feature ou le socle qui la possède.
  - Symptôme : modifier une notion oblige à toucher plusieurs fichiers qui n'en portent chacun qu'un morceau.
- **Duplication** : un fragment identique entre responsabilités distinctes se factorise au troisième usage réel.
- **Rangement** :
  - dès deux fichiers, une responsabilité a son sous-dossier nommé d'après elle ;
  - un fichier seul va chez son unique consommateur, sinon à la racine de son propriétaire ;
  - un dossier ou un fichier nomme une responsabilité, jamais une forme technique.
  - Symptômes : un fichier à la racine utilisé par un seul dossier ; deux fichiers jumeaux pour des fournisseurs différents rangés séparément ; un dossier `utils`, `helpers` ou `constants`.

## Vue d'ensemble

| Package / app | Rôle | Organisé par |
|---|---|---|
| `apps/backend` | Serveur NestJS + Prisma : implémente les contrats HTTP et WebSocket, porte les règles métier et la persistance. | domaine métier |
| `packages/api` | Source de vérité des contrats entre le backend et les clients : routes ts-rest, events WebSocket, schémas zod, codes d'erreur. | domaine métier |
| `packages/core` | Logique métier pure, sans I/O ni framework, partagée par le backend et les clients. | domaine métier |
| `packages/client` | Accès à l'API, état serveur et comportement headless des apps clientes ; agnostique de Next, Expo et du rendu. | feature, sur une couche domaine |
| `apps/frontend` | App web joueur, Next.js (App Router) : routing, rendu, implémentation des ports plateforme. | feature |
| `apps/mobile` | App mobile joueur, Expo / React Native : routing, rendu, implémentation des ports plateforme. | feature |
| `apps/back-office` | App web d'administration du contenu, Next.js (App Router) : routing, rendu, implémentation des ports plateforme. | feature |
| `packages/design-system` | Tokens et composants UI des apps clientes. | socle technique |

| Axe | Définition | Exemples |
|---|---|---|
| domaine métier | Une notion métier avec ses règles et ses données. | `user`, `pack`, `session` |
| feature | Un parcours produit, composé de domaines. | `play`, `profile`, `admin` |
| socle technique | Ce qui ne connaît aucun domaine ni feature. | protocole HTTP, persistance, ports plateforme |


## Style de code

- **Langue** : code en anglais, sauf les textes vus par l'utilisateur final, en français.
- **Naming exact** : chaque nom dit précisément ce que la chose est ou fait, dans le vocabulaire du domaine et sans collision avec un autre domaine.
- **`type` par défaut** : `interface` seulement pour un contrat à plusieurs implémentations ou une augmentation de déclaration.
- **Paramètre objet** : dès deux valeurs, un seul objet déstructuré dans la signature, typé en ligne sauf s'il est exporté ou partagé ; une signature imposée par un framework reste positionnelle.
- **Itération** : méthodes de tableau et `Promise.all`, récursion pour l'asynchrone séquentiel.

## Issues, commits & PR

- **Issue** : la rédiger, la commenter ou l'expliquer suit le skill `manage-issue`, dont le template de l'issue fixe la façon d'en parler.
- **Commit** : une seule ligne courte, en anglais, au format Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`…), sans corps ; un commit écrit par une IA se termine par son trailer `Co-Authored-By`.
- **PR** : publiée en draft, titre au format `#<num_issue> - <titre_issue>`.

## Agent skills

Le process de l'idée au développement (rôles, types d'issues, statuts, skills à lancer) est décrit pour les humains dans `docs/workflow-specification.md` : s'y appuyer pour l'expliquer.

### Issue tracker

Issues GitHub de ce repo, via `gh`. Voir `docs/agents/issue-tracker.md`.

### Triage labels

Statuts de spécification portés par des labels : Backlog sans label, puis `needs-product-spec`, `needs-tech-spec`, `ready-for-agent`. Chaque changement de statut met aussi à jour le Status du project. Voir `docs/agents/triage-labels.md`.

### Domain docs

Un seul contexte : `GLOSSARY.md` et `docs/adr/` à la racine, modifiés seulement par la PR qui développe une issue, qui applique toute la checklist « Modifications de la documentation du domaine » de l'issue. Voir `docs/agents/domain.md`.

## Garde-fous

- Créer une nouvelle migration Prisma (`pnpm db:dev:migrate`) plutôt que modifier une migration appliquée ou mergée.
- Laisser intacts les `overrides` de `pnpm-workspace.yaml` : la plupart corrigent des CVE.
- Pousser sur `main` ou y merger une PR revient à un humain, même sur demande : l'agent s'arrête à sa PR.

## Maintenir ce guide

- La doc agents porte des règles réutilisables, jamais l'implémentation d'un changement : une règle n'entre que si elle s'applique à du code que le changement ne touche pas.
- Une convention modifiée met à jour, dans le même lot, ce fichier si elle est transverse, sinon le skill concerné ; jamais les deux.
- Créer ou modifier un document dans `docs/` uniquement sur demande explicite de l'utilisateur.
- Le `README.md` racine se limite à la présentation, l’installation, le lancement des apps et tests, et l’architecture générale.
- Actualiser les informations obsolètes du `README.md` dans le même lot ; tout nouveau sujet nécessite une demande explicite.
