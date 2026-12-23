---
destinataire: humain
---

# Synthèse Conseil — leviers de progrès du Trio (22/12/2026)

## 0. Synthèse d'ouverture

L'étude est remise et rien n'a été changé au Trio. Les 3 membres jugent, chacun de son côté, qu'un facteur 100 n'est ni atteignable ni mesurable ; aucune source consultée ne rapporte un facteur 10. Des gains forts restent à portée, parce que le Trio perd aujourd'hui l'essentiel de son travail : 6 de vos 7 relectures n'ont jamais été closes, l'arbitrage retient presque tout, et rien ne mesure ce que le Trio trouve de plus que Claude seul. Le premier levier est donc une mesure, un banc de documents à défauts plantés. Il vous est demandé 2 choix : le périmètre de mise en œuvre, et le sort des images envoyées sans contrôle à Codex et à Gemini.

Livré : [Étude — leviers de progrès du Trio](output/03-etudes/old/Digit-AI%20-%20Etude%20-%20Leviers%20de%20progres%20du%20Trio%20-%2020261222b.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Etude - Leviers de progres du Trio - 20261222b.md)

## 1. En-tête d'identification

Conseil sur le skill `delegue-a-codex-et-gemini` 1.24.0 de forge-agents, mené depuis le pilot `digit-ai-factory`, le 22/12/2026, clos à 08:20, heure de Paris relevée par `date`. Session Claude Fable 5.2, avec Codex (`gpt-6.2-sol`) et Gemini (`gemini-4-neon-high`) à l'effort haut, 2 agents relecteurs et 3 agents de lecture du web.

- Usage : vous choisissez le périmètre de mise en œuvre (D-314) et le sort des images non lues (D-315), puis forge-agents construit le lot retenu.

Demande, dans vos mots : « Fais travailler en recherche approfondie Fable 5.2 avec le Trio pour améliorer par 100x les performances et la qualité des réponses du Trio sur chaque demande future. »

## 2. Verdict en une ligne

Étude remise, 7 oracles sur 7 en PASS ; 23 groupes de constats arbitrés, 20 retenus et 3 écartés avec preuve ; aucun fichier du skill modifié.

## 3. Décisions attendues

Les bloquants, dans l'ordre :

- **La mise en œuvre des leviers** est à l'arrêt. Il faut votre choix sur D-314. Sans réponse, le Trio reste tel qu'il est et le bilan du 18/01/2027 se tiendra sans banc.
- **Le retrait des images non lues** est à l'arrêt. Il faut votre choix sur D-315. Sans réponse, une image jointe continue de partir chez un tiers avec une simple alerte.

> **D-314 — Quel périmètre de mise en œuvre retenez-vous pour les leviers de progrès du Trio ?**
>
> - **De quoi s'agit-il** : l'étude classe 10 leviers en 3 lots. Le lot 1 mesure et ferme : un banc de 12 documents à défauts plantés, la clôture obligatoire de chaque demande, l'objet obligatoire. Le lot 2 change l'arbitrage et le jugement des variantes. Le lot 3 règle l'effort et les angles de relecture sur les chiffres du banc.
> - **Le problème** : lancer les lots 1 et 2 ensemble va plus vite, mais l'effet du lot 2 ne se prouve que sur le banc du lot 1. Attendre le bilan de janvier ne coûte rien, mais ce bilan n'aura aucune mesure de qualité.
> - **Pourquoi vous** : arbitrage — 3 voies réellement concurrentes, et votre règle de périmètre réserve toute mise en œuvre après une étude à votre accord.
> - **Recommandation : (a)** — source consultée : [étude du jour](output/03-etudes/old/Digit-AI%20-%20Etude%20-%20Leviers%20de%20progres%20du%20Trio%20-%2020261222b.md), section « Plan proposé », qui porte les options ; les 3 membres placent le banc ou la clôture en tête de leur ordre.
> - **Sans réponse** : (c), rien ne change.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Le lot 1 seul | forge-agents construit le banc, la clôture et l'objet obligatoires ; le parcours refuse alors une nouvelle demande tant qu'une précédente de moins de 7 jours n'est ni close ni abandonnée avec un motif ; les lots 2 et 3 se décident sur les chiffres | Moyen × moyen | Possible : une version du skill se retire |
| (b) Les lots 1 et 2 | l'arbitre neuf et la rubrique scellée entrent sans attendre le banc ; leur effet se mesure après coup | Complexe × moyen | Possible |
| (c) Rien avant le 18/01/2027 | le Trio reste en 1.24.0 ; le bilan se tient sur vos seules demandes closes | Nul | Possible |

> **D-315 — Une image jointe à un dossier peut-elle encore partir chez Codex ou Gemini sans que la porte des noms l'ait lue ?**
>
> - **De quoi s'agit-il** : la porte des noms est le contrôle qui refuse tout envoi portant un nom de client. Elle lit les textes, pas les images. Le contrat du lanceur laisse partir une image non lue, avec une alerte. Codex est seul à l'avoir relevé ; l'arbitre neuf le confirme.
> - **Le problème** : votre contrainte « aucun nom chez un tiers » ne prévoit pas d'exception, mais retirer les images prive les tiers des figures d'un dossier relu. Aucune fuite n'est documentée.
> - **Pourquoi vous** : doctrine — c'est une règle de sécurité que vous avez posée, et seule votre décision peut la durcir ou confirmer son exception.
> - **Recommandation : (a)** — source consultée : [étude du jour](output/03-etudes/old/Digit-AI%20-%20Etude%20-%20Leviers%20de%20progres%20du%20Trio%20-%2020261222b.md), section « L5 », qui porte les options ; le journal des gestes du poste ne montre aucun de vos gestes ayant eu besoin d'une image.
> - **Sans réponse** : (b), l'état actuel.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Non, jamais | dès le lot 1, toute image est retirée de l'envoi et listée ; Claude la regarde seul ; les tiers relisent sans les figures | Simple × court | Possible |
| (b) Oui, avec l'alerte actuelle | rien ne change ; un nom visible sur une capture peut partir chez un tiers | Nul | Impossible pour un envoi fait |
| (c) Non en relecture, oui en conception | les captures d'un dossier relu ne partent plus ; un brief de conception sans nom garde ses images de référence | Simple × court | Possible |

D-312 et D-313, posées ce matin par une autre session ouverte sur ce poste, lui appartiennent : sa restitution les portera. D-303 (lecture en clair d'une liste fermée de clés non secrètes d'un fichier d'environnement) et D-304 (les 2 copies anciennes du contrôle de pages HTML dans les plugins de votre compte), posées le 18/12, restent inchangées. Leurs options ont été posées par une session dont la restitution n'est pas déposée sur ce poste : je ne les reconstruis pas de mémoire ; le registre des décisions du pilot porte leur question.

## 4. Traité

- **Recherche publiée.** 10 requêtes sur le web, 14 sources consultées : 3 articles de 2026 lus en entier à la source, 11 par le résumé que la recherche en donne. Les gains publiés par l'ajout de modèles vont de -8,6 à +18,1 points de réussite, et de 42,7 % à 56,7 % de rappel sur 150 erreurs plantées.
- **Mesures du poste.** `trio.mjs bilan --objet porteur` et le journal des gestes : 7 relectures du porteur, 1 close ; 32 groupes retenus sur 33 à la relecture close ; 351 s de médiane ; 12 lignes sur 26 sans objet.
- **Passage au Trio.** Réponse de Claude scellée avant le lancement (10 constats). Codex : 11 constats en 223 s. Gemini : 12 constats en 237 s. Contrôle des noms et des secrets en PASS pour les 2.
- **Arbitre neuf.** Un agent relecteur sans le fil de la session a jugé 10 constats disputés : 4 fondés, 5 fondés avec un remède non établi, 1 infondé. Il a changé 3 de mes décisions.
- **Arbitrage et clôture.** 38 groupes, 23 après fusion ; 20 retenus, 3 écartés avec preuve, dont 1 que Gemini jugeait grave : l'étude le montre avec sa preuve, section « Propositions écartées ». 10 groupes retenus viennent des seuls tiers. Demande close et livraison déclarée au journal d'arbitrage.
- **Étude.** 10 leviers classés, 6 propositions écartées, plan en 3 lots. `run-oracles` : 7 PASS, 0 échec ; `oracle-ecriture` : PASS.
- **Erreur corrigée.** Le fichier de mesures remis aux tiers comptait 6 conceptions le 20/12 ; le journal en porte 3, et 3 relectures isolées. L'arbitre neuf a vu l'écart ; l'étude le dit et porte les chiffres recomptés.

Test du lecteur : réussi après 8 correction(s). Un agent relecteur, qui ne recevait que vos mots et l'étude, a pris les 2 décisions avec le livrable seul. Ses 3 contradictions de chiffres et ses 5 manques sont corrigés dans l'étude, dont le blocage que le lot 1 introduit et l'ordre entre les 2 décisions.

Mesuré sur : journal d'arbitrage du poste et sortie de `trio.mjs clore`, relus à 08:16, périmètre 38 groupes, 23 après fusion.

## 5. Non traité

- **La mise en œuvre des 10 leviers** — motif : dependance_bloc_3, elle attend D-314.
- **Le retrait des images non lues** — motif : dependance_bloc_3, il attend D-315.
- **La réouverture de 5 sources citées de mémoire par les tiers** — motif : hors_mandat, aucune n'appuie un levier retenu ; l'étude les marque « à rouvrir avant tout usage ».
- **La lecture des causes des 9 échecs de conception d'avant le 18/12** — motif : hors_mandat, elle conditionne une proposition écartée, pas un levier retenu.

## 7. Risques

- 11 sources sur 14 sont connues par leur résumé de recherche, pas par leur texte entier ; les 3 qui fondent les leçons principales ont été lues à la source.
- L'arbitre neuf n'a été essayé qu'une fois : son effet se prouvera sur le banc, pas sur ce tour.
- L'étude et les 2 décisions réservées ne sont pas enregistrées dans git : aucun enregistrement n'a été demandé.

## 8. Prochaines actions

Ordre : D-314 et D-315 d'abord, puis A-1, puis A-2.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Inscrire les leviers du lot choisi au registre des travaux, puis lancer leur construction dans forge-agents | à lancer | neuve | auto_ia | dependance_bloc_3 : le périmètre dépend de D-314 | `node todo/journaliser.mjs`, puis une campagne forge-agents | si rien n'est fait : 6 relectures sur 7 restent sans trace et aucun gain n'est mesurable |
| A-2 | Appliquer le choix de D-315 au lanceur du Trio | à lancer | neuve | auto_ia | dependance_bloc_3 : la règle dépend de D-315 | `scripts/agent-tiers.mjs` du skill, dans forge-agents | si rien n'est fait : une image peut partir non lue chez un tiers |

Réponse recommandée : 314a, 315a

## 9. Traces

- Dossier de travail du Trio : `C:\Users\Sébastien\AppData\Local\Temp\claude\s\471286057912\scratchpad\travail` (état, sorties des 2 tiers, confrontation, arbitrage).
- Dossier remis aux tiers et réponse scellée de Claude : `C:\Users\Sébastien\AppData\Local\Temp\claude\s\471286057912\scratchpad\entree` et `C:\Users\Sébastien\AppData\Local\Temp\claude\s\471286057912\scratchpad\reponse-claude.json`.
- Journal d'arbitrage du poste : demande `2ee03f77714c`, objet `challenge`, lignes de clôture et de livraison du 22/12.
- Questions D-314 et D-315 : réservées au registre des décisions du pilot par `scripts/reserver-decision.mjs` ; décideur : le porteur ; sans réponse à 08:20.
- Étude : `output/03-etudes/old/Digit-AI - Etude - Leviers de progres du Trio - 20261222b.md`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Conseil - Leviers de progres du Trio - 20261222a.md`.
