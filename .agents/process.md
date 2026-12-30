# Process de développement avec l'IA

Ce document explique comment un ticket passe de « demande brute » à « prêt à développer », en faisant travailler ensemble des agents IA et l'équipe.

**Comment le lire**

- **[Partie 1 — Comprendre](#partie-1)** : à lire en entier, dans l'ordre. À la fin, vous savez comment le process fonctionne et ce qu'on attend de vous.
- **[Partie 2 — Appliquer](#partie-2)** : les règles précises, à consulter quand on en a besoin.
- **[Annexes](#annexes)** : adapter le process à un projet, l'outiller avec des skills, l'améliorer, et le [glossaire](#glossaire).

---

<a id="partie-1"></a>

# Partie 1 — Comprendre

<a id="pourquoi"></a>

## 1. Pourquoi ce process

Un agent IA fait ce qu'on lui demande. Si la demande est floue, il comble les trous à sa façon, et le résultat devient imprévisible.

**L'objectif : que l'agent développe exactement ce qu'on veut, correctement et du premier coup.**

Pour y arriver, le process agit à deux moments :

1. **Avant le code** : lever toutes les ambiguïtés, pour que l'agent sache exactement quoi faire. *C'est ce que décrit ce document.*
2. **Pendant le code** : encadrer le développement, pour que l'agent le fasse correctement. *(à venir)*

<a id="perimetre"></a>

## 2. Ce qu'il couvre

À terme, le process ira de la création d'un ticket à sa mise en production.

- ✅ **Défini aujourd'hui** : de la création du ticket jusqu'à « prêt à développer ».
- 🔜 **À venir** : conception technique détaillée, développement, mise en production (colonne « … » du schéma).
- ❌ **Hors périmètre** : incidents de production et tickets techniques, gérés directement par le dev.

<a id="roles"></a>

## 3. Qui fait quoi

Trois rôles interviennent. Un rôle n'est pas une personne : quelqu'un peut être à la fois produit et dev.

| Rôle | Décide | Ne fait jamais |
|---|---|---|
| 🧑 **Produit** | Le quoi, le pourquoi, la priorité, la façon de spécifier | Répondre à une question technique, modifier un fichier du projet |
| 🧑 **Dev** | Le comment, quand le code ne donne pas la réponse | Bloquer une décision produit (il en donne le coût) |
| 🤖 **Agent** | Ce qui découle du code, de la [documentation du projet](#documentation) ou d'une décision déjà prise. La validation d'un [bug évident](#bug-evident), l'archivage d'un [doublon](#doublons) | Répondre lui-même à une question à trancher, abandonner un ticket |

Un **agent** est une IA qui a accès au code du projet et aux tickets. Il fait l'essentiel du travail : analyser, rédiger, vérifier.

Une **question à trancher** est un choix que l'agent ne peut pas faire seul, parce qu'il est métier, technique et difficile à défaire, ou sensible. L'agent ne la tranche jamais : il la pose à un humain.

> **Le principe de tout le process : au moindre doute, un humain décide. Le reste du temps, les agents avancent seuls.**

<a id="parcours"></a>

## 4. Le parcours d'un ticket

Un **ticket** est une idée, un besoin ou un bug. Il peut tenir en une phrase ou être déjà détaillé, et être créé par un humain ou par un agent. Au départ, c'est une **demande brute** : rien ne garantit encore qu'elle soit complète et sans ambiguïté. C'est le rôle du process.

Pour devenir « prêt à développer », il passe par quatre étapes :

| Étape | La question posée | Qui y répond |
|---|---|---|
| **1. Tri** | Que demande ce ticket ? Existe-t-il déjà ? Est-il encore d'actualité ? | 🤖 Agent |
| **2. Décision** | Est-ce qu'on le fait ? Avec quelle priorité ? Spécification automatique ou collaborative ? | 🧑 Produit |
| **3. Spécification** | Quel est exactement le résultat attendu ? | 🤖 Agent, avec 🧑 le produit et le dev si besoin |
| **4. Vérification** | Manque-t-il l'essentiel ? | 🤖 Un autre agent, dans la foulée de la spécification |

**Spécifier**, c'est rédiger les **spécifications** : la description exacte du résultat attendu, dans un [format commun à tous les tickets](#specifications) (problème, comportement attendu, critères d'acceptation…).

![Le parcours d'un ticket : une colonne par statut ; en haut, le côté humain ; en bas, le côté agent](flow.svg)

**Comment lire le schéma**

- Chaque colonne est un **statut** du ticket. Le ticket avance de gauche à droite.
- En haut (orange), ce que font les humains. En bas (bleu), ce que font les agents.
- Les flèches pleines montrent le parcours normal, les pointillés les retours en arrière.
- La colonne « … » représente le développement, pas encore décrit ici.

**Deux raccourcis**, sans passer par le produit :

- **Bug évident** : l'agent le valide lui-même et passe directement à la spécification automatique.
- **Doublon** : l'agent l'archive.

**Les retours en arrière** : si la vérification trouve un manque bloquant, il est complété dans la même session quand c'est possible, sinon le ticket attend celui qui doit y répondre ; seul ce manque est vérifié à nouveau. Le détail est en [section 10](#retours).

**Les abandons** : le produit peut abandonner un ticket à la décision, ou plus tard pendant la spécification, par exemple quand le coût annoncé par le dev est trop élevé.

<a id="deux-facons"></a>

## 5. Deux façons de spécifier

À l'étape 3, la spécification se fait de l'une de ces deux façons :

| | 🤖 Spécification automatique | 🧑 Spécification collaborative |
|---|---|---|
| **Quand** | Le besoin est clair et sans risque particulier | Le besoin est ambigu, ou une erreur coûterait cher |
| **L'agent** | Rédige seul | Pose ses questions en session, puis rédige |
| **L'humain** | N'intervient pas | Le produit, et le dev si besoin, mènent chacun une session avec l'agent. Le produit valide le résultat |

Une **session** est un échange en direct entre une personne et l'agent, sur un ticket. L'agent pose ses questions, chacune avec une réponse recommandée, et la personne répond au fil de l'eau.

Le produit et le dev n'ont **jamais besoin d'être disponibles en même temps** : chacun fait sa session de son côté, et ils se passent le relais par le ticket ([détail](#relais)).

L'agent conseille une façon au tri, le produit choisit à la décision. Les critères précis sont en [section 11](#criteres). **Au moindre doute, la spécification est collaborative.**

Si une spécification automatique bloque, elle passe en collaborative. **Ce passage est définitif** : le ticket ne revient jamais en automatique.

<a id="humains"></a>

## 6. Comment les humains interviennent

Personne n'a besoin de suivre tous les tickets. Chaque ticket porte deux informations :

- **son statut** : l'étape où il en est (À trier, À décider, À spécifier, Prêt à développer, Archivé). La vérification n'a pas de statut : elle se fait dans la foulée de la spécification ;
- **s'il est en attente** : quel humain doit agir. Sinon, c'est à l'agent d'agir.

Être en attente veut dire l'une de ces deux choses :

| Situation | Ce que fait l'humain |
|---|---|
| **Une demande dans le ticket** : décider d'un ticket trié, répondre à une question, valider un texte | Il répond dans le ticket, quand il veut |
| **Une spécification collaborative** | Il ouvre une session sur le ticket avec l'agent |

Pour une demande dans le ticket :

1. 🤖 l'agent écrit dans le ticket **une seule demande**, qui donne le contexte et une réponse recommandée ;
2. 🤖 il met le ticket **en attente** de cette personne ;
3. 🧑 la personne répond. C'est tout ce qu'elle a à faire ;
4. 🤖 l'agent retire l'attente et reprend.

Chaque humain a une **vue** qui ne montre que les tickets qui l'attendent : d'abord les tickets à spécifier, par priorité, puis les tickets à décider.

**Concrètement, le produit :**

- décide des tickets triés : il les valide (avec une priorité et une façon de spécifier) ou les abandonne ;
- mène les sessions de spécification collaborative, et valide les spécifications ;
- peut abandonner un ticket en cours de spécification ;
- valide les découpages proposés et les mises à jour de la documentation liées à ses décisions.

**Concrètement, le dev :**

- répond aux questions techniques quand le code ne donne pas la réponse, dans le ticket ou en session ;
- passe en premier sur les sujets sensibles et structurants, et tranche les sujets structurants (voir [section 11](#criteres)) ;
- donne le coût d'une option, sans bloquer la décision du produit.

<a id="exemple"></a>

## 7. Un exemple complet

Dans une boutique en ligne fictive, quelqu'un écrit :

> « Ce serait bien de pouvoir filtrer les commandes par date. »

| Étape | Statut du ticket | Ce qui se passe |
|---|---|---|
| 🤖 **1. Tri** | À trier | Aucun doublon. Mais « date » est ambigu : commande ou livraison ? L'agent conseille une spécification collaborative. Le dev n'est pas requis : rien de sensible ni de structurant. |
| 🧑 **2. Décision** | À décider, en attente du produit | Le produit valide, suit ce conseil et fixe une priorité moyenne. |
| 🧑 **3. Session du produit** | À spécifier, en attente du produit | Le produit ouvre une session sur le ticket.<br/>**Agent** : « Quelle date ? Je recommande celle de la commande, déjà affichée dans la liste. »<br/>**Produit** : « Oui. »<br/>**Agent** : « Faut-il limiter la période, par exemple à un an ? Ça dépend du coût technique. »<br/>**Produit** : « Ça, c'est pour le dev. » La question est mise de côté, et la session règle tout le reste. |
| 🧑 **Relais au dev** | À spécifier, en attente du dev | Le dev répond dans le ticket : « Pas besoin de limite, aucun surcoût. » Rien ne change côté métier. |
| 🤖 **Rédaction** | À spécifier, puis en attente du produit | L'agent rédige les spécifications. Le produit valide le texte dans le ticket, sans nouvelle session. |
| 🤖 **4. Vérification** | À spécifier | Dès la validation : ❌ aucun critère ne dit ce qui s'affiche si aucune commande ne correspond. |
| 🧑 **Complément** | À spécifier, en attente du produit | Courte session : l'agent propose un message, le produit le valide. |
| 🤖 **4. Vérification** | À spécifier | Seul ce manque est revérifié : ✅ réglé. |
| | **Prêt à développer**, spec vérifiée | Le ticket peut partir en développement. |

**L'état de la spécification**, à la fin de la session du produit :

> - **Décidé** : le filtre porte sur la date de commande. On choisit une date de début et une date de fin, incluses.
> - **Ouvert, pour le dev** : faut-il limiter la période filtrable ? *Contexte* : la liste contient tout l'historique des commandes. *Réponse recommandée* : pas de limite, si les performances le permettent. *Risque en cas d'erreur* : une liste lente pour tout le monde.
> - **Ouvert, pour le produit** : rien.

<a id="exemple-ticket"></a>

**Le ticket obtenu :**

> **Demande d'origine** : « Ce serait bien de pouvoir filtrer les commandes par date. »
>
> **Problème** : pour retrouver les commandes d'une période, il faut parcourir toute la liste.
>
> **Comportement attendu** : on choisit une date de début et une date de fin. La liste ne montre que les commandes passées entre ces deux dates, incluses.
>
> **Critères d'acceptation**
> - Étant donné des commandes passées les 1er, 10 et 20 mars, quand je filtre du 1er au 10 mars, alors je vois celles du 1er et du 10 mars.
> - Étant donné une période sans commande, quand je filtre sur cette période, alors je vois « Aucune commande sur cette période ».
>
> **Décisions prises**
> - Le filtre porte sur la date de commande, pas sur la date de livraison.
> - La période filtrable n'est pas limitée.
>
> **Hors périmètre** : l'export et l'ordre de tri de la liste ne changent pas.
>
> **Référence visuelle** : même présentation que le filtre par statut existant.

<a id="regles-fixes"></a>

## 8. Les règles qui ne changent jamais

Si vous ne deviez retenir que ça :

1. Les quatre étapes, leur ordre et les statuts sont toujours les mêmes.
2. Le produit décide de tout ticket, sauf bug évident et doublon.
3. Au moindre doute, un humain décide.
4. Tout ce qui compte est écrit dans le ticket. Ce qui n'y est pas écrit n'existe pas pour la suite.
5. Le passage de la spécification automatique à la collaborative est définitif.
6. La vérification est faite par un agent indépendant, qui n'a pas rédigé le ticket. Elle ne bloque que sur l'essentiel.
7. La demande d'origine n'est jamais modifiée.
8. Toute demande à un humain donne son contexte et une réponse recommandée, sauf pour la priorité.
9. La documentation du projet change avec le code, pendant le développement.

---

<a id="partie-2"></a>

# Partie 2 — Appliquer

<a id="etapes"></a>

## 9. Les étapes une par une

Les tickets validés sont traités par ordre de priorité. Les bugs évidents n'ont pas de priorité : ils passent avant les autres.

### Étape 1 : Tri 🤖

**But :** comprendre le ticket et préparer la décision du produit.

L'agent :

- recopie la demande d'origine en tête du ticket, telle quelle ;
- vérifie la clarté, les doublons, l'existant et les anciens refus ;
- vérifie que le ticket est encore d'actualité : ni déjà traité, ni devenu inutile. Sinon, il le signale et le produit décide ;
- archive les [doublons](#doublons) ;
- reproduit les bugs, et repère les [bugs évidents](#bug-evident) ;
- conseille une spécification automatique ou collaborative, selon les [critères](#criteres) ;
- signale si le dev est requis, c'est-à-dire si le sujet est sensible ou structurant ;
- propose un [découpage](#decoupage) si le besoin est trop gros.

**Livrable : la note de tri.** Elle décrit le problème, jamais la solution. Elle contient :

- le besoin compris et les vérifications faites ;
- les questions ouvertes ;
- l'avis de l'agent, la spécification conseillée, si le dev est requis, et le découpage éventuel.

**Ensuite :** le ticket passe à **À décider**, sauf s'il est archivé comme doublon, ou s'il est un bug évident (il passe alors directement à **À spécifier**).

### Étape 2 : Décision 🧑

**But :** décider si on fait le ticket, et comment le spécifier.

| Le produit… | Résultat |
|---|---|
| **Valide** | Il fixe la priorité et choisit la spécification automatique ou collaborative. Le ticket passe à **À spécifier** |
| **Abandonne** | Il écrit la raison, et le ticket est **archivé** |

### Étape 3 : Spécification 🤖 ou 🧑

**But :** décrire exactement le résultat attendu.

| Automatique | Collaborative |
|---|---|
| L'agent rédige seul.<br/>S'il rencontre une question à trancher, il écrit l'[état de la spécification](#relais) et le ticket passe en collaborative ([section 10](#retours)) | 1. Si le dev est requis, il passe en premier : faisabilité, contraintes, options et leur coût<br/>2. Le produit mène sa session<br/>3. Le relais continue entre produit et dev tant qu'une question reste ouverte<br/>4. L'agent rédige<br/>5. Le produit valide<br/>6. L'agent lance la vérification |

À tout moment, le produit peut **abandonner** le ticket. Il écrit la raison, et le ticket est archivé.

**Livrable :** les [spécifications](#specifications), publiées dans le ticket. Dès qu'elles sont validées par le produit (en collaborative) ou rédigées (en automatique), l'agent lance la vérification (étape 4), sans changer de statut.

<a id="relais"></a>

#### Le relais entre produit et dev

Le produit et le dev ne font jamais de session ensemble. Ils se passent le relais par le ticket, dont la description contient un bloc **État de la spécification** :

| Rubrique | Contenu |
|---|---|
| **Décidé** | Ce qui est réglé |
| **Ouvert, pour le dev** | Les questions que seul le dev peut trancher, au [format d'une demande](#demandes) |
| **Ouvert, pour le produit** | Les questions que seul le produit peut trancher, au même format |

**Pendant une session :**

- l'agent cherche lui-même dans le code ce qui s'y trouve, sans le demander ;
- une question qui revient à l'autre rôle est mise de côté, et la session continue sur tout ce qui n'en dépend pas ;
- la personne va le plus loin possible, pour limiter le nombre de relais.

**À la fin d'une session**, ou si elle est interrompue, l'agent met à jour l'état de la spécification. S'il reste une question ouverte, le ticket passe en attente de celui qui doit y répondre. La session suivante repart de cet état, et de rien d'autre.

**Quand le dev a répondu :**

- il répond dans le ticket pour une ou deux questions simples, ou en session s'il y en a beaucoup ou si elles sont liées entre elles. Quand plusieurs options sont possibles, il donne leur coût ;
- si ses réponses rouvrent une question métier, le produit fait une nouvelle session ;
- sinon, l'agent rédige les spécifications et le produit valide le texte dans le ticket, sans nouvelle session.

Une réponse ou une validation donnée dans un commentaire compte comme si elle avait été donnée en session : l'agent qui reprend le ticket lit les commentaires postés depuis le dernier état.

Une fois les spécifications rédigées, les décisions passent dans la rubrique « Décisions prises » des spécifications, et l'état de la spécification disparaît.

<a id="verification"></a>

### Étape 4 : Vérification 🤖

**But :** s'assurer que l'essentiel est là, sans refaire la spécification. La spécification est déjà le fruit des sessions : la vérification attrape les oublis graves, elle ne cherche pas la perfection.

**Quand :** dans la foulée de la spécification, dès que le texte est validé par le produit (en collaborative) ou rédigé (en automatique). L'agent qui a rédigé la lance ; elle n'a pas de statut à elle.

L'agent qui vérifie n'est jamais celui qui a rédigé : c'est un **agent indépendant**, qui démarre avec un contexte neuf.

- **Il voit** : la description du ticket (sa demande d'origine et ses spécifications), la documentation et le code du projet.
- **Il ne voit pas** : les sessions de rédaction, ni les commentaires du ticket.

Il est donc dans la situation de celui qui développera : ce qui n'est pas écrit dans le ticket n'existe pas pour lui.

**Il bloque seulement si :**

- [ ] une question reste ouverte ;
- [ ] un critère d'acceptation n'est pas un scénario observable, ou en contredit un autre ;
- [ ] les spécifications ne répondent pas à la demande d'origine, ou contredisent le code existant ou la documentation du projet sur ce qu'elles décrivent, sans que le changement soit voulu et écrit ;
- [ ] les décisions prises ne sont pas écrites.

**Il signale, sans bloquer :** un terme métier absent de la documentation, un hors périmètre ou une référence visuelle qui manquerait, une contradiction avec un autre ticket en cours, un cas limite non couvert, un détail d'aspect laissé au développement. Ces remarques sont écrites dans le ticket ; le développement en tient compte.

**Une nouvelle vérification** ne contrôle que les manques bloquants listés par la précédente, et ce qui a changé pour les régler. Elle n'en cherche pas de nouveaux.

**Livrable :** un ticket **prêt à développer**, marqué **spec vérifiée**. S'il reste un manque bloquant, il est réglé tout de suite si celui qui doit répondre est dans la session ; sinon le ticket revient en arrière (section suivante).

<a id="retours"></a>

## 10. Quand un ticket revient en arrière

Un ticket repart en arrière dans trois situations.

**1. La vérification trouve un manque bloquant.**
Le ticket reste à l'étape 3, dans la même façon de spécifier, avec la liste des manques. En collaborative, si celui qui doit y répondre est dans la session, il les règle aussitôt ; sinon le ticket passe en attente de lui, et il fait une courte session sur ces manques. En automatique, l'agent complète lui-même ce qui découle du code, de la demande ou d'une décision déjà prise.

**2. La spécification automatique bloque.**
C'est le cas si l'agent rencontre une question à trancher, ou si la vérification a échoué deux fois. L'agent écrit l'[état de la spécification](#relais) : ce qu'il a établi, et ce qui le bloque. Un humain doit alors s'en mêler :

| Type de ticket | Où il repart |
|---|---|
| Ticket validé par le produit | Étape 3, en spécification **collaborative**, définitivement |
| Bug évident, validé par l'agent seul | Étape 2, **décision du produit** |

**3. Le développement renvoie le ticket.**
Il repart à l'étape 3, en spécification **collaborative** s'il contient une question à trancher, y compris pour un bug évident.

**Dans tous les cas :**

- tout ticket corrigé repasse la vérification, sur les seuls manques corrigés ;
- toute modification des spécifications retire l'indicateur **spec vérifiée** ;
- en spécification collaborative, l'agent ne montre que ce qui change, et rien n'est modifié sans l'accord du produit.

<a id="criteres"></a>

## 11. Automatique ou collaborative : les critères

L'agent conseille au tri, le produit choisit à la décision.

La spécification est **collaborative si au moins un point est vrai** :

| Critère | Quand | Avec le dev |
|---|---|---|
| **Ambigu** | Le besoin se comprend de plusieurs façons | |
| **Métier** | Une règle ou une notion métier change | |
| **Impactant** | Une erreur coûterait cher : parcours clé, nombreux utilisateurs, difficile à défaire | |
| **Sensible** | Authentification et droits d'accès, paiements, données personnelles, suppression ou migration de données | Oui, il passe en premier |
| **Structurant** | Nouvelle façon de construire le code, nouvelle dépendance ou intégration, changement du modèle de données | Oui, il passe en premier et tranche |

Si aucun point n'est vrai, elle est automatique.

Pour les autres tickets, le dev n'intervient que si une question technique surgit en session : elle lui est transmise par le [relais](#relais).

> **Au moindre doute → spécification collaborative.**

<a id="bug-evident"></a>

## 12. Les bugs évidents

Pour un bug évident, l'agent valide seul le ticket et passe à la spécification automatique. Un bug évident n'a pas de priorité : il est traité tout de suite.

Un bug est évident si **tous les points sont vrais** :

| Critère | Quand |
|---|---|
| **Vrai bug** | Un comportement attendu, qui existe déjà, n'est plus respecté : régression, erreur, crash, affichage cassé, faute de texte |
| **Reproduit** | L'agent l'a reproduit, ou les journaux techniques le prouvent |
| **Correction évidente** | Le comportement attendu est défini par la documentation, les tests ou l'usage, ou ne se discute pas. On le rétablit, on n'invente rien |
| **Ni sensible, ni impactant** | Au sens de la [section 11](#criteres) |
| **Correction locale** | Le changement est petit et facile à défaire |

« Ça marche comme prévu, mais on préférerait autrement » n'est pas un bug.

> **Au moindre doute → décision du produit.**

<a id="doublons"></a>

## 13. Doublons et découpage

### Doublons

| Cas | Ce que fait l'agent |
|---|---|
| **Doublon** : même besoin qu'un ticket encore ouvert, sans aucune différence | Il l'archive seul, avec un lien vers l'autre ticket |
| **Simple ressemblance, ou doute** | Il la signale dans la note de tri, le produit décide |

<a id="decoupage"></a>

### Découpage

Quand un besoin est trop gros pour un seul ticket :

1. 🤖 La note de tri propose des tickets **séparés et indépendants**, pas des sous-tickets.
2. 🧑 Le produit valide.
3. 🤖 Le ticket d'origine est archivé comme abandon, avec la raison « découpé en #X, #Y ».
4. 🤖 Les nouveaux tickets repartent du tri.

<a id="specifications"></a>

## 14. Le contenu des spécifications

Le format est le même pour tous les tickets. Voir le [ticket d'exemple](#exemple-ticket).

| Élément | Contenu | Présence |
|---|---|---|
| **Demande d'origine** | Le texte soumis, jamais modifié | Toujours |
| **Problème** | Ce qui gêne aujourd'hui, en mots métier | Toujours |
| **Comportement attendu** | Ce qui doit se passer, en mots métier | Toujours |
| **Critères d'acceptation** | Des scénarios vérifiables : « Étant donné… quand… alors… » | Toujours |
| **Décisions prises** | Les choix faits pendant la spécification | Toujours |
| **Hors périmètre** | Ce que le ticket ne doit pas changer | S'il y a un risque de déborder |
| **Référence visuelle** | Une maquette, une capture ou un écran existant | Si pertinent |

<a id="statuts"></a>

## 15. Statuts et mises en attente

### Les statuts

| Statut | Étape | Peut être en attente de |
|---|---|---|
| **À trier** | 1. Tri | — |
| **À décider** | 2. Décision | Produit, dès la fin du tri |
| **À spécifier** | 3. Spécification | Produit, dev ou les deux, si elle est collaborative |
| **Prêt à développer** | — | — |
| **Archivé** | — | — |

- Un ticket n'a qu'un statut à la fois. Il change quand l'étape est terminée.
- La vérification n'a pas de statut : un ticket spécifié reste **À spécifier** jusqu'à ce qu'elle passe, puis il devient **Prêt à développer** avec l'indicateur **spec vérifiée**.
- Un ticket qui revient à une étape en reprend le statut.
- Un bug évident passe directement de **À trier** à **À spécifier**.
- Un ticket peut être archivé depuis **À décider** ou **À spécifier**, sur décision du produit.
- Un ticket archivé ne sera pas développé. La raison y est écrite : abandon ou doublon.

### La mise en attente

« En attente » s'ajoute au statut, sans le remplacer.

1. 🤖 L'agent écrit sa [demande](#demandes) dans le ticket, ou met à jour l'[état de la spécification](#relais), et met le ticket en attente.
2. 🧑 L'humain répond dans le ticket, ou fait sa session. Il n'a rien d'autre à faire.
3. 🤖 L'agent reporte la réponse dans le ticket si elle a été donnée ailleurs, retire l'attente et reprend.

| Cas particulier | Ce que fait l'agent |
|---|---|
| Réponse incomplète | Il précise ce qui manque, le ticket reste en attente |
| Produit et dev attendus | Il retire chacun dès sa réponse, et reprend quand plus personne n'est attendu |

### La description et les commentaires

La **description** du ticket montre toujours son dernier état ; les **commentaires** gardent l'historique.

| Moment | Description du ticket |
|---|---|
| Création | Le texte soumis |
| Après le tri | La **demande d'origine**, recopiée telle quelle, sous un titre qu'on ne modifie plus jamais |
| Pendant la spécification collaborative | La demande d'origine, puis l'**état de la spécification** |
| Après la rédaction | La demande d'origine, puis les **spécifications** (l'état disparaît) |

La note de tri, l'historique des sessions et les résultats de vérification sont des commentaires. Ainsi, en ouvrant un ticket, on a tout devant soi sans lire les commentaires.

### La vue de chaque rôle

Le produit et le dev ne voient que les tickets qui les attendent, dans cet ordre :

1. les tickets **à spécifier**, par priorité ;
2. les tickets **à décider**.

<a id="demandes"></a>

## 16. Bien demander à un humain

Hors session, l'agent regroupe ses questions en **une seule demande par ticket**, adressée à celui qui décide. En session, et dans l'état de la spécification, chaque question suit le même format :

| Élément | Pourquoi |
|---|---|
| **Le contexte** | Répondre sans chercher ailleurs |
| **Ce qui est attendu** | Savoir s'il faut décider, répondre ou valider |
| **Une réponse recommandée** | N'avoir qu'à valider ou corriger |
| **Ce qu'on risque en cas d'erreur** | Savoir où porter son attention |

Seule exception : l'agent ne recommande jamais de priorité, c'est au produit de la fixer.

<a id="documentation"></a>

## 17. La documentation du projet

Elle contient le **glossaire métier** et les **décisions durables**, avec leur contexte et leur raison. Elle est conservée avec le code.

Une décision est durable si **tous les points sont vrais** :

- elle est difficile à défaire ;
- elle surprendrait quelqu'un qui n'en connaît pas le contexte ;
- elle vient d'un vrai arbitrage entre plusieurs options.

Les autres décisions restent simplement écrites dans le ticket.

**Pour ajouter un terme métier ou une décision durable :**

1. 🤖 L'agent rédige la mise à jour et la joint au ticket.
2. 🧑 Celui qui a pris la décision la valide.
3. 🤖 Elle est relue à la vérification.
4. Elle est intégrée **pendant le développement**, avec le code correspondant, jamais avant.

---

<a id="annexes"></a>

# Annexes

<a id="adapter"></a>

## A. Adapter le process à un projet

**Ce qui ne change pas** : les [règles de la section 8](#regles-fixes).

**Ce que chaque projet définit**

- [ ] Qui tient le rôle de produit et celui de dev
- [ ] Les outils, l'affichage du statut et de l'attente, la mise en forme des demandes
- [ ] L'outil avec lequel le produit et le dev font leurs sessions
- [ ] Les sujets sensibles et les parcours clés
- [ ] Ce qui compte comme une correction locale
- [ ] L'échelle de priorité
- [ ] La forme de la documentation, par exemple un glossaire et des ADR (courtes fiches de décision)
- [ ] La façon de mesurer les indicateurs

<a id="outiller"></a>

## B. Outiller le process

Cette annexe dit avec quels skills appliquer le process. Elle n'est pas nécessaire pour le comprendre.

Un **skill** est un ensemble d'instructions qu'un agent charge pour faire une tâche précise. La plupart viennent du repo [mattpocock/skills](https://github.com/mattpocock/skills). On les modifie le moins possible : chaque modification cite la règle du process qui la justifie, dans le fichier `FORK.md` du skill. Un skill modifié applique les règles de ce process : il vit avec lui, dans le dossier `skills/`. Le README dit comment les installer dans un projet.

| Étape | Skill | Origine | Modification, et la règle qui la justifie |
|---|---|---|---|
| Installation | `setup-matt-pocock-skills` | Matt Pocock, modifié | Configure la représentation des statuts, attentes et indicateurs du process dans l'outil de tickets, au lieu des labels de Matt ([section 15](#statuts)), et les réglages du projet ([annexe A](#adapter)). Tout est rangé dans `.agents/` |
| 1. Tri | `triage` | Matt Pocock, modifié | Produit la note de tri et s'arrête là, au lieu de rédiger un brief et de déclarer le ticket prêt (étape 2 : le produit décide). Ajoute la recherche de doublons parmi les tickets ouverts, le contrôle « encore d'actualité », les bugs évidents, le conseil automatique ou collaborative et le signalement du dev requis ([étape 1](#etapes)). Applique la décision du produit (étape 2) |
| 2. Décision | — | — | Étape humaine, sans skill |
| 3. Spécification collaborative | `grill-with-docs` | Matt Pocock, modifié | Au début, lit l'état de la spécification. Pendant, met de côté les questions de l'autre rôle. À la fin, écrit l'état de la spécification ([relais](#relais)) |
| | `grilling` | Matt Pocock, inchangé | Mène l'interrogatoire, appelé par `grill-with-docs` |
| | `domain-modeling` | Matt Pocock, modifié | Joint les mises à jour du glossaire et des décisions durables au ticket, au lieu de les écrire tout de suite dans le projet (règle 9) |
| 3. Rédaction | `to-spec` | Matt Pocock, modifié | Utilise le format de la [section 14](#specifications), sans décisions d'implémentation (conception technique hors périmètre). Fait valider le texte par le produit avant publication. Lance la vérification (étape 4) au lieu de déclarer le ticket « prêt ». En automatique, s'arrête sur une question à trancher et écrit l'état de la spécification ([section 10](#retours)) |
| 4. Vérification | `verify-spec` | Propre à ce process | Lancé par `to-spec`, ou à la main. Confie la vérification à un agent au contexte neuf, qui applique la checklist de l'[étape 4](#verification) sans voir les sessions de rédaction, et ne revérifie que les manques déjà listés |

<a id="ameliorer"></a>

## C. Améliorer le process

L'agent propose une correction du process quand :

- les spécifications se révèlent incomplètes en développement ;
- une vérification échoue ;
- une question a été posée inutilement à un humain ;
- une spécification automatique est devenue collaborative ;
- un bug évident ne l'était pas.

Un problème répété devient un test ou un contrôle automatique.

| Indicateur | Mesure | Ce qu'il montre |
|---|---|---|
| **Sollicitations humaines** | Nombre moyen de mises en attente par ticket | L'attention humaine consommée |
| **Temps en attente** | Part du temps passée en attente, entre le tri et « prêt à développer » | Si l'attention humaine ralentit le flux |
| **Relais** | Nombre moyen de passages entre produit et dev, par ticket collaboratif | Si chacun va assez loin dans sa session |
| **Répartition des tickets** | Automatique ou collaborative, décidé par le produit ou par l'agent | Si les critères sont bien réglés |
| **Retours en spécification** | Part des tickets prêts renvoyés au moins une fois par le développement | La qualité des spécifications |

<a id="glossaire"></a>

## D. Glossaire

| Terme | Définition |
|---|---|
| **Agent** | IA qui a accès au code du projet et aux tickets. Elle trie, rédige et vérifie les tickets |
| **Agent indépendant** | Agent qui démarre avec un contexte neuf : il ne connaît que ce qui est écrit dans le ticket et le projet |
| **Bug évident** | Bug que l'agent peut valider sans le produit, car il remplit [tous les critères](#bug-evident) |
| **Décision durable** | Décision difficile à défaire, surprenante sans son contexte, et issue d'un vrai arbitrage. Elle va dans la [documentation du projet](#documentation) |
| **Demande d'origine** | Le texte du ticket tel qu'il a été soumis. Recopié en tête du ticket, il n'est jamais modifié |
| **Documentation du projet** | [Glossaire métier et décisions durables](#documentation), conservés avec le code |
| **Doublon** | Ticket qui demande [la même chose](#doublons) qu'un autre ticket encore ouvert, sans aucune différence |
| **En attente** | Se dit d'un ticket qui attend un humain : une réponse dans le ticket, ou une session. S'ajoute au statut, sans le remplacer |
| **État de la spécification** | Bloc du ticket qui dit ce qui est décidé et ce qui reste ouvert, pour le produit ou pour le dev. Il permet de reprendre une spécification collaborative d'une session à l'autre ([détail](#relais)) |
| **Note de tri** | Livrable du tri : besoin compris, vérifications faites, questions ouvertes, avis de l'agent. Elle décrit le problème, jamais la solution |
| **Prêt à développer** | Statut d'un ticket validé, spécifié, vérifié et sans question ouverte |
| **Spec vérifiée** | Indicateur posé quand la vérification passe, retiré si les spécifications changent ensuite |
| **Question à trancher** | Choix que l'agent ne peut pas faire seul : métier, technique difficile à défaire, ou sensible |
| **Relais** | Passage d'une spécification collaborative du produit au dev, ou l'inverse, par l'état de la spécification |
| **Session** | Échange en direct entre une personne et l'agent sur un ticket, en spécification collaborative |
| **Skill** | Ensemble d'instructions qu'un agent charge pour faire une tâche précise ([annexe B](#outiller)) |
| **Spécification automatique** | L'agent rédige seul les spécifications |
| **Spécification collaborative** | Le produit, et le dev si besoin, répondent à l'agent en session, chacun de son côté. L'agent rédige, le produit valide |
| **Spécifications** | [Contenu final du ticket](#specifications), qui décrit exactement le résultat attendu |
| **Statut** | Ce qu'il reste à faire sur un ticket. Un ticket n'en a qu'un à la fois |
| **Ticket** | Une idée, un besoin ou un bug, plus ou moins détaillé, créé par un humain ou par un agent. Tant qu'il n'est pas passé par le process, c'est une demande brute |
