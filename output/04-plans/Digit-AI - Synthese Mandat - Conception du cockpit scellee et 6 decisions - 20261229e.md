---
role: synthèse du mandat « A4 » : étape de conception du cockpit jouée chez digit-ai-cockpit par une session sans intervention, exigences scellées, 6 décisions posées au porteur
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

## 0. Synthèse d'ouverture

La conception du cockpit est finie : 139 exigences écrites et scellées, dont 121 pour le premier palier, et chacun de vos 15 éléments en porte au moins une. Rien n'est construit, rien n'est créé sur Railway, rien n'est envoyé hors du poste. La session a travaillé sans vous : une grande part des exigences reste donc en hypothèse, et 6 questions vous reviennent. Je les pose ci-dessous en entier ; une lettre par question suffit. Vos réponses lèvent les hypothèses avant que le design ne les dessine.

À lire chez le projet : Exigences du cockpit (C:\dev\digit-ai-cockpit\output\01-conception\digit-ai-cockpit - Spec - Exigences du cockpit - 20261229a.md) et Questions au porteur (C:\dev\digit-ai-cockpit\output\01-conception\digit-ai-cockpit - Décisions - Questions au porteur après la conception - 20261229b.md)

## 1. En-tête d'identification

Mandat au pilot `digit-ai-factory`, le 29/12/2026, lancé à 14:02 et rendu à 15:38, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 1 session sans intervention chez `digit-ai-cockpit`, même modèle, de 14:03 à 15:33, avec 1 agent `redacteur` et 1 agent `relecteur`.

Demande, dans vos mots : « A4 »

Usage : vous répondez aux 6 décisions, puis vous donnez la suite du run.

## 2. Verdict en une ligne

Conception scellée : 139 exigences recomptées (121 au premier palier, 8 et 10 aux 2 suivants), 7 oracles de conception PASS d'après le ledger du projet, conformité rejouée à 38 PASS et 2 FAIL, 0 projet Railway créé.

## 3. Décisions attendues de l'humain

Inventaire des bloquants, 1 entrée :

- L'étape de design de `digit-ai-cockpit` est arrêtée. Pour la lever : vos lettres aux décisions D-358 à D-363. Sans décision : chaque option (a) reste une hypothèse, et le design ne part pas.

Les décisions D-358 à D-363 se répondent par leur numéro et une lettre, par exemple « 358a, 359a ». Elles figurent aussi, sous d'autres numéros, dans le fichier des questions du projet (C:\dev\digit-ai-cockpit\forge\QUESTIONS.md). Elles sont réservées au registre du pilot : votre réponse donnée ici y est consignée, puis reportée au ledger du projet. Chaque recommandation est relue contre l'étude. Le coût se lit en complexité × durée.

> **D-358 — Cockpit : à quel niveau le cockpit affiche-t-il qui se connecte à un produit, par compte agrégé, par rôle ou par personne ?**
>
> - **De quoi s'agit-il** : la zone « qui se connecte » du tableau de bord d'un produit, alimentée par un compte de connexions que le produit tient lui-même.
> - **Le problème** : plus l'affichage est fin, plus il engage chaque produit envers ses utilisateurs. Le format commun des relevés exclut le nom d'un utilisateur. Aucun des 8 produits lus par l'étude ne tient de journal de connexion.
> - **Pourquoi vous** : c'est un arbitrage sur des données personnelles ; la réponse engage chaque produit raccordé.
> - **Recommandation : (a)** — c'est le seul niveau compatible avec le format commun, et il ne demande aucune déclaration nominative. Source consultée : [l'étude du cockpit, section « Qui se connecte »](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Cockpit%20des%20usages%20des%20produits%20-%2020261228t.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) par compte agrégé | Le cockpit affiche 2 nombres par période : les connexions et les comptes distincts. Il refuse tout envoi qui porte un nom | simple × court | Possible : une version suivante passe à (b) ou (c) |
| (b) par rôle | Le cockpit affiche un nombre de connexions par rôle. Un rôle tenu par 1 personne la désigne ; le produit déclare ce suivi à ses utilisateurs | moyen × moyen | Possible : la colonne se retire, les comptes reçus se suppriment |
| (c) par personne | Le cockpit lit un nom ou un identifiant. Chaque produit informe ses utilisateurs d'un suivi nominatif ; le format commun des relevés doit changer | complexe × long | Possible pour les données ; la déclaration faite aux utilisateurs reste |

> **Sans réponse** : (a) reste l'hypothèse, marquée comme telle.

> **D-359 — Cockpit : les 3 éléments proposés par l'étude (retard d'héritage, retours sans lot, décisions en attente) entrent-ils dans le cockpit, et à quel palier ?**
>
> - **De quoi s'agit-il** : 3 affichages par produit que vous n'avez pas demandés : le retard d'un produit sur les règles de la Factory, ses retours restés sans lot, ses décisions en attente.
> - **Le problème** : ils disent où un produit est bloqué, mais ils alourdissent un premier palier qui porte déjà 121 exigences.
> - **Pourquoi vous** : c'est le périmètre du produit ; le brief vous réserve ce choix.
> - **Recommandation : (a)** — ils servent votre lecture par produit sans retarder le premier palier. Source consultée : [l'étude du cockpit, tableau « Les usages possibles »](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Cockpit%20des%20usages%20des%20produits%20-%2020261228t.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) les 3 à la version suivante | Leurs 3 exigences restent au référentiel, hors du premier palier | moyen × court, à la version suivante | Possible : les 3 exigences se retirent |
| (b) les 3 dès le premier palier | Les connecteurs envoient 3 informations de plus par produit | moyen × moyen | Possible : retour à (a) avant le développement |
| (c) aucun | Les 3 exigences sont retirées | simple × court | Possible : de nouvelles exigences |

> **Sans réponse** : (a), les 3 exigences restent hors du premier palier.

> **D-360 — Cockpit : par quel fournisseur d'identité les lecteurs du cockpit se connectent-ils ?**
>
> - **De quoi s'agit-il** : le service de connexion du cockpit, qui affichera les vrais noms des produits et de leurs clients.
> - **Le problème** : une règle du pilot demande que tout accès humain passe par un fournisseur d'identité central avec un second facteur. Le choix dépend des comptes que vos créateurs ont déjà.
> - **Pourquoi vous** : c'est un arbitrage d'accès au produit ; vous seul savez quels comptes ont les créateurs.
> - **Recommandation : (a)** — un utilisateur de la Factory a déjà un compte GitHub. Réserve : personne n'a vérifié que le second facteur peut être exigé de chaque lecteur ; le design le vérifie. Source consultée : [les questions du projet, section du fournisseur d'identité](../digit-ai-cockpit/forge/QUESTIONS.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) GitHub | Chaque lecteur se connecte avec son compte GitHub. Service gratuit. Le second facteur dépend du réglage de chaque compte | simple × court | Possible : un autre fournisseur se branche |
| (b) Google | Chaque lecteur se connecte avec son compte Google. Service gratuit. Un créateur sans compte Google en ouvre un | simple × court | Possible, de la même façon |
| (c) comptes propres au cockpit | Le cockpit tient lui-même les mots de passe et un code à usage unique. Il s'écarte de la règle du pilot | moyen × moyen | Possible : les comptes migrent vers un fournisseur |

> **Sans réponse** : (a) reste l'hypothèse du design ; aucun compte ni aucune application n'est créé chez un fournisseur avant votre réponse.

> **D-361 — Cockpit : quels candidats de la surface attendue d'office écartez-vous du cockpit ?**
>
> - **De quoi s'agit-il** : 5 éléments proposés d'office, non demandés : déclaration d'accessibilité, accès pour des programmes d'IA, arborescence par produit, lien de partage, comparaison de 2 produits.
> - **Le problème** : la règle de la Factory veut qu'un tel élément soit gardé ou écarté par une décision humaine, jamais oublié. Les garder coûte 10 exigences après le premier palier.
> - **Pourquoi vous** : c'est le périmètre du produit ; un écart fixe ce que le cockpit n'aura pas.
> - **Recommandation : (a)** — les 3 éléments écartés n'ont pas d'objet pour un outil interne fermé ; le lien de partage et la comparaison servent dès que le cockpit a d'autres lecteurs que vous. Source consultée : [la surface du cockpit, section 3](../digit-ai-cockpit/forge/etapes/conception/SURFACE.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) écarter 3 éléments | La déclaration d'accessibilité, l'accès des programmes d'IA et l'arborescence sortent : 8 exigences retirées. Le lien de partage et la comparaison restent, 2 versions après le premier palier | simple × court | Possible : une nouvelle exigence |
| (b) écarter les 5 | Les 10 exigences sont retirées | simple × court | Possible, de la même façon |
| (c) n'en écarter aucun | Les 10 exigences restent, 2 versions après le premier palier | simple × court | Possible : un écart se décide plus tard |

> **Sans réponse** : rien n'est écarté, ce qui revient à (c).

> **D-362 — Cockpit : que doit montrer la zone « comment » d'un produit, le point d'entrée des actions ou leurs enchaînements ?**
>
> - **De quoi s'agit-il** : la zone « comment » du tableau de bord d'un produit, alimentée par les événements d'action que l'application envoie.
> - **Le problème** : le point d'entrée d'une action (un écran, une tâche) se compte sans rien suivre. Un enchaînement demande à l'application de relier les actions d'une même visite, ce que 1 produit sur 8 lus par l'étude sait faire.
> - **Pourquoi vous** : c'est un arbitrage entre 2 lectures de votre mot « comment », qui change le produit.
> - **Recommandation : (a)** — le premier palier répond tout de suite, les enchaînements arrivent quand des produits envoient de quoi les calculer. Source consultée : [les questions du projet, section du sens de « comment »](../digit-ai-cockpit/forge/QUESTIONS.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) le point d'entrée d'abord, les enchaînements ensuite | Le premier palier compte les actions par point d'entrée ; les enchaînements viennent à la version suivante | simple × court | Possible : la suite se retire ou s'avance |
| (b) les enchaînements dès le premier palier | Le connecteur d'application envoie un identifiant de visite, sans identité. Le premier palier s'alourdit | complexe × moyen | Possible : retour à (a) avant le développement |
| (c) le point d'entrée, jamais les enchaînements | L'exigence des enchaînements est retirée | simple × court | Possible : une nouvelle exigence |

> **Sans réponse** : (a) reste l'hypothèse.

> **D-363 — Cockpit : validez-vous la capture de l'usage du cockpit, vous l'ouvrez pour décider du sort de chaque produit et les créateurs viennent ensuite ?**
>
> - **De quoi s'agit-il** : la phrase dont les exigences découlent. Vous lisez l'état de chaque produit pour décider de le continuer, de le corriger ou de l'arrêter.
> - **Le problème** : cette phrase a été écrite sans vous. Les créateurs, chacun pour ses produits, n'y viennent qu'ensuite. Aujourd'hui, chaque question « où en est ce produit ? » vous coûte une lecture de son dépôt.
> - **Pourquoi vous** : c'est le produit lui-même ; vous seul savez qui ouvrira le cockpit chaque jour, et pour quoi faire.
> - **Recommandation : (a)** — elle suit votre demande du 28/12/2026 et l'étude. Source consultée : [la capture de l'usage du projet](../digit-ai-cockpit/forge/CAPTURE.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) oui, c'est juste | Votre accord entre au ledger du projet, et le design part de cette capture | sans coût | Possible : une révision datée de la capture |
| (b) non, à corriger | Vous dites qui s'en sert chaque jour et pour quoi faire ; la capture et les exigences touchées sont révisées avant le design | moyen × court | Sans objet |

> **Sans réponse** : (a) reste une hypothèse, l'accord reste dû.

## 4. Traité — avec sa preuve

- Session de conception : 58 minutes, 300 appels d'outils, fin en succès à 15:33 ; sa restitution est relue en entier.
- Exigences recomptées par moi dans `EXIGENCES.json` : 139, soit 121, 8 et 10 par palier. Les 92 hypothèses annoncées par la session ne sont pas recomptées.
- Oracles de conception : 7 PASS sur 7 à la troisième passe, d'après le ledger du projet, 44 entrées. Je ne les ai pas rejoués.
- Conformité du projet, rejouée par moi depuis le pilot : 38 PASS, 13 sans objet, 2 FAIL. Elle était à 13 FAIL avant l'étape.
- Railway : `railway list --json` rend 49 projets et 0 au nom du cockpit, comme à 14:03.
- Dépôt du projet : 3 commits de plus, 0 dépôt distant. 13 appels refusés par la liste d'outils, non contournés.
- Lot de retours du projet : présent au sas du pilot, 8 retours.
- Les 6 décisions sont réservées au registre du pilot, numéros 358 à 363.

Test du lecteur : sans objet, ce tour n'écrit aucun livrable au pilot autre que cette synthèse.

Mesuré sur : `C:\dev\digit-ai-cockpit\forge\etapes\conception\EXIGENCES.json`, relu à 15:35, périmètre 139 exigences.

## 5. Non traité — avec son motif

- L'étape de design — motif : dependance_bloc_3, elle part de vos réponses.
- L'accueil au pilot du lot de retours du projet — motif : hors_mandat de « A4 » ; 13 autres lots attendent au même sas, d'après la session.
- Les 2 FAIL de conformité — motif : hors_mandat. Le premier vise le message du commit de naissance, écrit par moi sans le préfixe attendu ; le second, des hooks en retard sur la version de travail du pilot.

## 6. Écarts à la lettre

- Les numéros de décision diffèrent entre le projet (6 à 11) et le pilot (358 à 363). Le hook du pilot refuse un numéro déjà pris ici par une autre question.
- Le brief demandait de vous poser le niveau d'affichage de « qui se connecte » avant de sceller. Ma consigne a fait sceller avec l'hypothèse (a) : votre réponse autre que (a) produit un nouveau référentiel.

## 7. Risques

- Le premier palier porte 121 exigences : c'est large. Signal : un développement qui dépasse sa borne de tests. Parade : faire passer des exigences à la version suivante avant le design ; je peux vous en proposer la liste.
- Le cockpit peut naître vide : aucun produit ne tient de relevé au format commun. Parade : les états vides nomment ce que le produit doit envoyer.

## 8. Prochaines actions

Ordre : A-7 d'abord, parce qu'elle fait avancer le produit ; A-8 ne dépend de rien et peut partir en même temps.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-7 | Reporter vos réponses au ledger du projet, puis lancer l'étape de design par une session sans intervention, sans rien créer sur Railway | à lancer | `neuve` | auto_ia | dependance_bloc_3 : attend vos lettres aux décisions 358 à 363 | `claude -p` dans `C:\dev\digit-ai-cockpit`, « reprends le run », borné au design | si rien n'est fait : le run reste arrêté à la conception |
| A-8 | Accueillir au pilot le lot de retours du cockpit, 8 retours | à lancer | `neuve` | auto_ia | hors_mandat : « A4 » ne couvrait que la conception | `node todo/accueillir-lot.mjs`, au pilot | si rien n'est fait : les 8 retours restent sans numéro au registre |

## 9. Traces

- Restitution de la session de conception : `C:\Users\iguan\AppData\Local\Temp\claude\s\949869526082\scratchpad\conception-resultat.md`.
- Projet : `C:\dev\digit-ai-cockpit`, dernier commit `a98ef6d`, ledger `forge\ledger.jsonl`.
- Questions du projet : `C:\dev\digit-ai-cockpit\forge\QUESTIONS.md`.
- Décisions 358 à 363 : `decisions/REGISTRE.jsonl`.
- Capture de la demande : message M-c8ac8d16-4.

Réponse recommandée : 358a, 359a, 360a, 361a, 362a, 363a, A7, A8
