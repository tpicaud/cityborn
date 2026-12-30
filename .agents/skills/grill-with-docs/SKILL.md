---
name: grill-with-docs
description: A relentless interview to sharpen a plan or design, which also drafts docs (ADR's and glossary) as we go. On a ticket of the dev process, runs one leg of the collaborative specification relay between product and dev.
disable-model-invocation: true
---

Load and apply the "grilling" and "domain-modeling" skills: with the Skill tool, or by reading their `SKILL.md` when the tool cannot load them.

## On a ticket: the relay between product and dev

When the session is about a ticket of the dev process, follow "Le relais entre produit et dev" in `.agents/process.md`. Product and dev never share a session: each one runs their own, and the ticket carries the state from one session to the next. The ticket's description always shows its latest state; comments keep the history. How statuses and waits are represented in the tracker is in `.agents/process-tracker.md`.

1. **Start from the ticket.** Before the first round, read the description (original request, `État de la spécification` section if any), the triage note, the latest verification comment listing gaps, if any, and every comment posted since the latest state: an answer given there counts as given in a session. Treat everything under "Décidé" as settled: don't re-ask it. Back from a failed verification, the description holds `Spécifications` instead of a state: treat its "Décisions prises" as settled, and start from the blocking gaps. Work out whether you are talking to the product or the dev (the ticket's wait tells you; ask if unsure), and start from the questions open for that role.

2. **Park the other role's questions.** When the person says a question belongs to the other role, or it is a decision only the other role can take, park it under "Ouvert, pour le dev" or "Ouvert, pour le produit", with its context, a recommended answer and the risk if it's wrong. Keep going on every question that doesn't depend on it: the goal is to go as far as possible, so the ticket changes hands as few times as possible. The session is done when the frontier holds only parked questions.

3. **Write the state at the end**, or as soon as the person stops, even mid-session. In the ticket's description, under the original request (never edit that one), write or replace this section:

   ```markdown
   ## État de la spécification

   **Décidé :**

   - …

   **Ouvert, pour le dev :**

   - question, context, recommended answer, risk if wrong

   **Ouvert, pour le produit :**

   - …
   ```

   Back from a failed verification, keep the `Spécifications` and write the state below them, holding only what this session settled or left open: `/to-spec` folds it into the specification.

   Then post a short comment for the history: whose session it was, what got decided, who is next. The next session starts from the description and from nothing else.

4. **Hand over.** Add the wait of whoever has open questions. If nothing is open, remove the waits and tell the person to run `/to-spec`.

If the product decides to abandon the ticket, post the reason and close it.
