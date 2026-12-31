---
name: to-brief
description: Transforme une session de spécification produit en brief publié dans l'issue tracker, en attente de la spécification technique. Pas d'interview, juste une synthèse.
disable-model-invocation: true
---

Synthétiser la conversation en brief, sans interviewer l'utilisateur : tout ce qu'il faut est déjà dans la conversation. La partie technique (exploration du code pour les tests, décisions d'implémentation et de test) revient à la spécification dev.

L'issue tracker et les labels de statut sont déclarés dans `AGENTS.md` ; s'ils manquent, demander à l'utilisateur de lancer `/setup-matt-pocock-skills`.

## Étapes

1. Rédiger le brief en français selon le [template](#template) et les règles de [rédaction](#rédaction), dans le langage du joueur ou de l'admin, sans jargon technique : un lecteur produit le comprend sans connaître le code.
   - Le texte emploie déjà les termes définis dans « Modifications de la documentation du domaine ».
   - Un changement de glossaire déjà proposé par le dev, dans la description ou en commentaire, reste dans la section ; ses ADR restent à sa charge.
2. Vérifier que l'utilisateur a validé chaque décision du brief, recommandations du dernier round comprises, et que chaque question de « Questions ouvertes pour le produit » a sa réponse ; sinon, lister ce qui reste à trancher et s'arrêter sans publier.
3. Publier :
   - session démarrée sur une issue (Backlog, `needs-product-spec` ou retour du dev) : remplacer sa description par le brief ; sinon créer l'issue (opération « Créer » de `docs/agents/issue-tracker.md`), titrée par le résultat attendu pour le joueur ou l'admin ;
   - passer l'issue en `needs-tech-spec`, en retirant `needs-product-spec` ;
   - publier le commentaire de journal (format dans `docs/agents/issue-tracker.md`) « 📝 Brief publié », ou « ✅ Réponse du produit » si l'issue revenait du dev ;
   - retirer l'assignee produit.
4. Donner l'URL de l'issue.

Ce template et cette publication priment sur les templates d'issue et les questions de publication du skill `manage-issue`.

Terminé quand l'issue porte le brief complet, le seul label de statut `needs-tech-spec` et aucun assignee.

## Rédaction

Le brief est lu par des humains qui veulent comprendre vite.

- Phrases courtes, une information par phrase, aucune redite d'une section à l'autre.
- Problème et Solution : quelques lignes chacune ; un tableau quand il remplace une liste de cas.
- Rien sur la session elle-même : qui a validé quoi, ce qui reste à confirmer, ce que l'agent a fait.

## Template

Les cinq premières sections traduisent celles de `to-spec` ; la spec reprend ces titres, emojis compris.

<brief-template>

## 🧩 Problème

Le problème que rencontre le joueur ou l'admin, de son point de vue.

## 💡 Solution

La solution, du point de vue du joueur ou de l'admin.

## 👤 User stories

Une LONGUE liste numérotée, qui couvre tous les aspects de la fonctionnalité, au format :

1. En tant que <acteur>, je veux <fonctionnalité>, afin de <bénéfice>

<user-story-example>
1. En tant que joueur, je veux voir le numéro de la manche en cours, afin de savoir combien il m'en reste
</user-story-example>

## 🚫 Hors périmètre

Ce que ce sujet ne couvre pas.

## 📝 Notes complémentaires

Toute autre remarque utile sur le sujet.

## ❓ Questions ouvertes pour le dev

Liste numérotée des décisions techniques mises de côté pendant la session, chacune avec le contexte produit utile pour la trancher. « Aucune. » si la liste est vide.

## 🔁 Questions ouvertes pour le produit

« Aucune. » si le dev n'a rien renvoyé. Sinon, chaque question renvoyée par le dev reste, avec sa raison, suivie de sa réponse :

1. <question> — _Raison_ : <raison donnée par le dev>
   **Résolu** : <décision du produit>

Une question tranchée n'est jamais supprimée.

## 📚 Modifications de la documentation du domaine

Checklist appliquée par la PR qui développe l'issue, au format de glossaire de `domain-modeling`. « Aucune. » si la session n'a rien changé.

### Glossaire

- [ ] Ajouter **<Terme>** : <définition>
  _Avoid_: <synonymes écartés>
- [ ] Modifier **<Terme>** : <changement de la définition>

### ADR (dev uniquement)

- [ ] Créer l'ADR « <titre> » :

  > <texte complet de l'ADR, au format ADR de `domain-modeling`, sans numéro>

</brief-template>
