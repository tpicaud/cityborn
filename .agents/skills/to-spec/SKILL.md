---
name: to-spec
description: "Turn the current conversation and the ticket into the ticket's specification, publish it and run its verification: no interview, just synthesis of what has already been decided. Also writes automatic specifications, and hands over to a human when one blocks."
disable-model-invocation: true
---

This skill takes the current conversation context, the ticket and codebase understanding, and produces the ticket's specification, as defined in `.agents/process.md` (step 3 and section 14). Do NOT interview the user; just synthesize what you already know.

The issue tracker and how the process is represented in it should have been provided to you (`.agents/issue-tracker.md`, `.agents/process-tracker.md`). If not, tell the user to run `/setup-matt-pocock-skills`.

The ticket's description always shows its latest state; comments keep the history.

## Process

1. Read the ticket: its description (original request, `État de la spécification` or `Spécifications`, `Mise à jour de la documentation`), the triage note, the latest `## Vérification` comment, and every comment posted since the latest state or verification: an answer or a validation given there counts as given in this conversation. Explore the repo to understand the current state of the codebase, if you haven't already. Use the project's domain glossary vocabulary throughout the spec, and respect any ADRs in the area you're touching.

2. Check that nothing is left open: no unanswered question in the state, no unsettled blocking gap from the verification. A gap that the code, the original request or a decision already made settles is not open: settle it in the spec. In an **automatic** specification, also stop on any question that must be decided by a human (a business choice, a technical choice that is hard to undo, or a sensitive one), and when the ticket has already failed verification twice. If anything is open, don't write the spec: go to "When the specification blocks" below.

3. Write the spec using the template below. It is written in domain words: no implementation decisions, no file paths, no code. Technical design is out of the process's current scope.

4. **Collaborative specification:** if the person in this conversation is the product, show them the spec and get their approval before publishing; in a fix after a failed verification, show only what changed. Otherwise (the dev ended the relay, or no one is in the conversation), publish it (step 5), add `en attente du produit` asking the product to validate the text on the ticket, and stop there: the verification runs once the product has validated, at the next `/to-spec` or `/verify-spec` on the ticket.

5. Publish: in the ticket's description, replace the `État de la spécification` section, or the previous `Spécifications`, with the spec. Leave the original request untouched at the top, and keep the `Mise à jour de la documentation` section if there is one. Remove `spec vérifiée` if the ticket carries it. Post a short comment for the history. The status stays `À spécifier`.

6. Verify, as soon as the text is validated by the product (collaborative) or written (automatic): run the `verify-spec` skill on the ticket. It dispatches a fresh sub-agent; this conversation never verifies its own spec. If it returns blocking gaps:
   - **the product is in this conversation:** go through the gaps with them right away, show what changes, publish (step 5) and run the verification again; it checks only those gaps;
   - **automatic:** settle what the code, the request or a decision already made answers, publish and verify again; anything else blocks (below).

## When the specification blocks

Write the `État de la spécification` section in the ticket's description (format in the `grill-with-docs` skill): what you established under "Décidé", and what blocks you under "Ouvert". Post a short comment for the history. Then:

- **Collaborative specification:** add the wait of whoever must answer.
- **Automatic specification, ticket validated by the product:** switch the ticket to `collaborative` for good, and add `en attente du produit` (or `en attente du dev` if only the dev can answer).
- **Automatic specification, obvious bug validated by the agent alone:** set the status back to `À décider` and add `en attente du produit`.

<spec-template>

## Spécifications

**Problème :** what gets in the way today, in domain words.

**Comportement attendu :** what must happen, in domain words.

**Critères d'acceptation :**

- Étant donné …, quand …, alors …
- One verifiable scenario per criterion. Cover the edge cases decided during specification.

**Décisions prises :**

- Every choice made during specification (everything under "Décidé" in the state).

**Hors périmètre :** what the ticket must not change. Only when there is a risk of overreach.

**Référence visuelle :** a mockup, a screenshot or an existing screen. Only when relevant.

</spec-template>

The original request, which the process counts as part of the spec, stays in its own section at the top of the description.
