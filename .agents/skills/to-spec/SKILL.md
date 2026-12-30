---
name: to-spec
description: "Turn the current conversation into a spec and publish it to the project issue tracker: no interview, just synthesis of what you've already discussed."
disable-model-invocation: true
---

This skill takes the current conversation context and codebase understanding and produces a spec. Do NOT interview the user; just synthesize what you already know.

The issue tracker and triage label vocabulary should have been provided to you. If not, tell the user to run `/setup-matt-pocock-skills`.

## Process

1. Explore the repo to understand the current state of the codebase, if you haven't already. Use the project's domain glossary vocabulary throughout the spec, and respect any ADRs in the area you're touching.

2. Sketch out the seams at which you're going to test the feature. Existing seams should be preferred to new ones. Use the highest seam possible. If new seams are needed, propose them at the highest point you can. The fewer seams across the codebase, the better - the ideal number is one.

Check with the user that these seams match their expectations.

3. Write the spec using the template below, then publish it to the project issue tracker. Apply the `ready-for-agent` triage label - no need for additional triage.

<!-- PATCH LOCAL : début -->
**Langue et titres** : la spec est rédigée en français, avec les titres de sections du template du skill `to-brief`, emojis compris. Implementation Decisions devient « 🛠️ Décisions d'implémentation » et Testing Decisions « 🧪 Décisions de test », à leur place dans le template ci-dessous.

**Rédaction** : la spec suit les règles de rédaction du skill `to-brief`. Décisions d'implémentation et de test : celles tranchées pendant la spécification dev, une ligne par décision, sans option écartée ni justification, sans donnée que l'agent de développement retrouve seul.

**Spec d'une issue existante** : quand la conversation a démarré sur une issue existante, ces règles priment sur l'étape 3.

- Mettre à jour cette issue au lieu d'en créer une : sa description devient la spec.
- Problème, Solution, User stories, Hors périmètre, Notes complémentaires : quand l'issue est un brief, reprendre ses sections et les compléter sans contredire une décision produit.
- Modifications de la documentation du domaine : reprendre la section du brief s'il y en a un, telle quelle et au même format, la compléter des ADR et des termes du domaine apparus côté tech, et la placer après Notes complémentaires comme checklist pour le développement.
- Questions ouvertes pour le dev et Questions ouvertes pour le produit : absentes de la spec. Si l'une contient encore une question non tranchée dans l'issue ou la conversation, prévenir l'utilisateur au lieu de publier.
- Statut : retirer `needs-tech-spec`, poser `ready-for-agent`, publier le commentaire de journal « 🛠️ Spec publiée » (format dans `docs/agents/issue-tracker.md`), puis retirer l'assignee.
<!-- PATCH LOCAL : fin -->

<spec-template>

## Problem Statement

The problem that the user is facing, from the user's perspective.

## Solution

The solution to the problem, from the user's perspective.

## User Stories

A LONG, numbered list of user stories. Each user story should be in the format of:

1. As an <actor>, I want a <feature>, so that <benefit>

<user-story-example>
1. As a mobile bank customer, I want to see balance on my accounts, so that I can make better informed decisions about my spending
</user-story-example>

This list of user stories should be extremely extensive and cover all aspects of the feature.

## Implementation Decisions

A list of implementation decisions that were made. This can include:

- The modules that will be built/modified
- The interfaces of those modules that will be modified
- Technical clarifications from the developer
- Architectural decisions
- Schema changes
- API contracts
- Specific interactions

Do NOT include specific file paths or code snippets. They may end up being outdated very quickly.

Exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, schema, type shape), inline it within the relevant decision and note briefly that it came from a prototype. Trim to the decision-rich parts, not a working demo, just the important bits.

## Testing Decisions

A list of testing decisions that were made. Include:

- A description of what makes a good test (only test external behavior, not implementation details)
- Which modules will be tested
- Prior art for the tests (i.e. similar types of tests in the codebase)

## Out of Scope

A description of the things that are out of scope for this spec.

## Further Notes

Any further notes about the feature.

</spec-template>
