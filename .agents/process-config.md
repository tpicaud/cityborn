# Réglages du process pour Cityborn

Le process est décrit dans `.agents/process.md`. Ce fichier porte ce que chaque projet définit (annexe A) ; les règles fixes de la section 8 ne changent pas ici.

## Rôles

- **Produit** : `CharlesDeshaies`.
- **Dev** : `tpicaud`.
- L'agent identifie son interlocuteur par l'attente du ticket ; sans attente, ou en cas de doute, il le lui demande.

## Étapes outillées

- Outillées : spécification (`/grill-with-docs`, puis `/to-spec`) et vérification, lancée par `/to-spec` dans la foulée ou à la main par `/verify-spec`, pour les issues `Feature` et `Bug`.
- Pas encore outillés : tri et décision. Le produit les fait à la main, comme décrit dans `.agents/process-tracker.md`.
- Une issue `Tech` reste hors du process : elle suit le skill `manage-issue`, puis `deliver-issue`.

## Sessions

Claude Code, dans un clone du repo, avec `gh` authentifié et le scope `project` (`gh auth refresh -s project`).

## Sujets sensibles

Liste du process (section 11), complétée pour Cityborn ; on y ajoute, on n'en retire jamais :

- authentification et droits d'accès, comptes admin compris ;
- paiements ;
- données personnelles ;
- suppression ou migration de données ;
- scores et classements, exposés à la triche ;
- compatibilité de l'API avec les versions mobiles déjà publiées.

## Parcours clés

Là où une erreur coûte cher (critère « Impactant ») :

- connexion et création de compte, touriste compris ;
- partie solo, de la première manche au score final ;
- lobby multijoueur : création, code du lobby, partie et résultats ;
- import et publication d'un pack dans le back-office.

## Correction locale

Un changement confiné à un domaine métier ou à une feature, sans migration Prisma, sans changement de contrat dans `@cityborn/api` et sans nouvelle version mobile requise.

## Priorité

Portée par le champ `Priority` du project.

| Priorité | Valeur dans le project |
|---|---|
| Haute | `P0` |
| Moyenne | `P1` |
| Basse | `P2` |

## Documentation du projet

`GLOSSARY.md` à la racine et `docs/adr/`, lus selon `.agents/domain.md`.

## Indicateurs

Pas encore mesurés.
