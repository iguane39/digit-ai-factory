---
role: un prompt de run de version par produit, à coller à l'ouverture d'une session chez lui, pour y jouer les corrections que le passage d'ISTO 3.0 lui a trouvées (D-313 (a) du 22/12/2026)
destinataire: humain
lecteur: porteur de la Factory, qui colle chaque prompt dans une session ouverte chez le produit concerné
sources_de_verite: [output/03-etudes/Digit-AI - Etude - ISTO 3.0 passe sur le parc des produits - 20261222a.md (section 3) ; references/INTENTION.md 3.1.0 ; état de chaque dépôt relevé le 22/12/2026 entre 08:11 et 09:09]
verifie_le: 2026-12-22
---

# Corrections ISTO par produit — prompts de run de version — 20261222c

Ce fichier porte 12 prompts, un par produit passé au crible le 22/12/2026. Chacun se colle tel quel à l'ouverture d'une
session chez le produit qu'il nomme. Il s'appuie sur la fiche de ce produit dans l'étude du 22/12 (section 3) et sur
ISTO 3.1.0, adopté par D-312 (a). Votre réponse à D-313 (a) ajoute une condition : le produit vérifie d'abord qu'il a sa
dernière version, et toute correction que cette version contredit devient caduque. Chaque prompt la porte en étape 1.

## Comment s'en servir

Ouvrez une session dans le dossier du produit, laissez finir son ouverture, puis collez le bloc de ce produit. Un chemin dit « du pilot » part du dossier `digit-ai-factory`, voisin du produit (ou de `$FORGE_ROOT` quand il est posé). Le prompt
ne tranche rien à votre place : chaque correction marquée « vous » se pose en décision au ledger du produit, et la
session attend votre lettre. Les corrections sans code viennent en tête. Le pseudonyme du produit se résout par le canal
confidentiel ; aucun nom réel n'est écrit ici.

| Produit | Dernier commit lu | Lignes du ledger lues | Corrections |
|---|---|---|---|
| Produit-12 | c20026e, 18/12/2026 | 881 | 9 (C1 à C9 de l'étude du 20/12) |
| Produit-02 | b41bb462, 22/12/2026 | 780 | 7 |
| Produit-79 | 6a839b2, 22/12/2026 | 1 353 | 6 |
| Produit-61 | a665aba, 09/09/2026 | 126 | 4 |
| Produit-85 | d98e5ca, 23/11/2026 | 212 | 6 |
| Produit-89 | d4db1fd, 19/12/2026 | 77 | 6 |
| Produit-68 | b894580, 20/09/2026 | 314 | 3 |
| Produit-69 | aucun commit | 48 | 3 |
| Produit-90 | aucun commit | 112 (journal hors run) | 3 |
| H1 | 2a668aa, 06/09/2026 | 42 | 3 |
| H2 | 49845e4, 15/11/2026 | 406 | 5 |
| H4 | 8549581, 06/09/2026 | 76 | 3 |

Produit-02 et Produit-79 ont reçu des commits le 22/12, après ou pendant la lecture : pour eux, l'étape 1 relit d'abord ces commits et les entrées de ledger qui suivent l'état lu.
H3 n'a pas de prompt : il n'a ni dépôt git ni ledger, et ses 2 corrections sont des gestes à vous (vérifier, puis faire
tourner 2 fichiers d'identifiants ; décider s'il entre à la Factory).

## Les étapes communes

Chaque prompt suit les mêmes 5 étapes. Elles sont recopiées dans chaque bloc, pour qu'un bloc collé seul suffise.

1. **Vérifier la dernière version.** Mettre le dépôt à jour s'il a un distant (`git fetch`, puis `git pull --ff-only`) ;
   relever le dernier commit et le nombre de lignes du ledger, et les comparer à l'état lu le 22/12/2026. Avant chaque
   correction, la confronter à cette version : si elle est déjà faite, si une décision postérieure l'écarte, ou si les
   faits qui la fondaient ont changé, la correction est **caduque**. Elle ne s'applique pas ; elle se consigne au ledger
   comme caduque, avec sa raison et sa preuve. Un pull qui échoue ne se force pas : la session le dit et attend.
2. **Ouvrir un run de version** au mode de `references\RUN-VERSION.md` du pilot, ou reprendre le run de conseil ouvert, et
   vérifier que `forge\INTENTION.md` porte la version 3.1.0 d'ISTO. Tant que la 3.1.0 n'est pas publiée au canal stable,
   le produit garde la 3.0.0 : la session lit alors le référentiel du pilot.
3. **Remplir `forge\CAPTURE.md`**, né à l'ouverture, à partir de la fiche du produit ; la faire valider au porteur.
4. **Jouer les corrections** dans l'ordre du bloc. « vous » désigne le porteur : une correction marquée ainsi se pose en
   décision au ledger, et la session attend la réponse sans l'inventer ; celles qui n'en dépendent pas avancent.
5. **Clore** par un lot de retours au pilot, qui nomme chaque correction faite, posée ou caduque.

## Les prompts

### Produit-12

```text
Run de version « corrections vues d'ISTO 3.1 » sur Produit-12.
Source : étude du pilot output/03-etudes/Digit-AI - Etude - Test ISTO 3.0 sur Produit-12 - 20261220c.md (sections 3 et 4), reprise par output/03-etudes/Digit-AI - Etude - ISTO 3.0 passe sur le parc des produits - 20261222a.md (section 3). Le porteur a répondu (d) à D-310 le 20/12 (« le produit continue sans changement ») : ce run ne se lance que s'il le confirme en ouvrant la session.
1. Vérifie que tu as la dernière version : git fetch puis git pull --ff-only ; compare au commit c20026e et aux 881 lignes de forge/ledger.jsonl lus le 22/12/2026. Avant chaque correction, confronte-la à la version à jour : si elle est déjà faite, si une décision postérieure l'écarte ou si ses faits ont changé, elle est caduque ; ne l'applique pas et consigne-la caduque au ledger, avec sa raison et sa preuve. Si le pull échoue (arbre modifié, historique divergent), ne force rien : dis-le au porteur et attends sa réponse. Si l'état diffère de celui lu, relis d'abord les entrées du ledger postérieures à l'état lu.
2. Ouvre le run de version (references\RUN-VERSION.md du pilot) ; vérifie que forge/INTENTION.md porte ISTO 3.1.0. Si elle porte encore la 3.0.0 après l'ouverture, la 3.1.0 n'est pas encore publiée au canal stable : dis-le dans le lot de retours, et lis references\INTENTION.md du pilot à sa place.
3. Remplis forge/CAPTURE.md : usage chez la gestionnaire qui reçoit le brouillon, critère « temps rendu au cabinet », contre-exemple « brouillon protocolaire qui cite la loi ». Fais-la valider au porteur.
4. Corrections, dans l'ordre. « vous » désigne le porteur : une correction marquée (vous) se pose en décision au ledger (question_humain, au format B), puis tu attends sa lettre sans l'inventer ; les corrections qui n'en dépendent pas avancent pendant ce temps : C1 mesurer le temps rendu (avant et après, et délai médian de réponse en lecture seule) ; C2 entretien d'usage de 30 minutes avec les 3 gestionnaires et le gérant (vous) ; C3 arbitrage écrit du ton (vous, avec le gérant) ; C4 tableau d'usage par type de mail, un type à 0 envoi sur 10 tranchés cesse d'être brouillonné sur décision (vous) ; C5 corriger l'indicateur faux à sa source et le recalculer par script ; C6 carte d'impact d'une page dans forge/CAPTURE.md ; C7 trancher les 4 demandes partielles du brief (vous) ; C8 purger forge/QUESTIONS.md ; C9 geler les capacités neuves jusqu'au premier bilan (vous).
5. Clos par un lot de retours au pilot qui nomme chaque correction faite, posée ou caduque.
```

### Produit-02

```text
Run de version « corrections vues d'ISTO 3.1 » sur Produit-02.
Source : étude du pilot output/03-etudes/Digit-AI - Etude - ISTO 3.0 passe sur le parc des produits - 20261222a.md, section 3, fiche Produit-02.
1. Vérifie que tu as la dernière version : git fetch puis git pull --ff-only ; compare au commit b41bb462 et aux 780 lignes de forge/ledger.jsonl relevés le 22/12/2026 (la lecture de l'étude s'est arrêtée au 25/11 sur main et au 21/12 sur origin/main). Avant chaque correction, confronte-la à la version à jour : si elle est déjà faite, si une décision postérieure l'écarte ou si ses faits ont changé, elle est caduque ; ne l'applique pas et consigne-la caduque au ledger, avec sa raison et sa preuve. Si le pull échoue (arbre modifié, historique divergent), ne force rien : dis-le au porteur et attends sa réponse. Si l'état diffère de celui lu, relis d'abord les entrées du ledger postérieures à l'état lu.
2. Ouvre le run de version (references\RUN-VERSION.md du pilot) ; vérifie que forge/INTENTION.md porte ISTO 3.1.0. Si elle porte encore la 3.0.0 après l'ouverture, la 3.1.0 n'est pas encore publiée au canal stable : dis-le dans le lot de retours, et lis references\INTENTION.md du pilot à sa place.
3. Remplis forge/CAPTURE.md, une ligne par rôle : exploitant, visiteur (proxy), voyageur reparti (proxy), personne de confiance, produit frère. Critère : part des réservations directes et occupation hors saison. Fais-la valider au porteur.
4. Corrections, dans l'ordre. « vous » désigne le porteur : une correction marquée (vous) se pose en décision au ledger (question_humain, au format B), puis tu attends sa lettre sans l'inventer ; les corrections qui n'en dépendent pas avancent pendant ce temps : C1 faire une réservation de test et vérifier que la page de remerciement et l'événement remontent, et suspendre le critère d'arrêt de la publicité (D-153 a) tant que ce n'est pas prouvé (exploitant) ; C2 poser la part directe et l'occupation hors saison comme indicateurs, avec leur valeur de départ et un relevé trimestriel par provenance (vous) ; C3 trancher le périmètre : piscine, notices, QR, affiches, chaque élément gardé nommant l'usage qu'il sert (vous) ; C4 capture des 4 pièces (étape 3) ; C5 inscrire au profil du produit les refus qui reviennent (automatiser d'abord, aucune publication hébergée, procédure détaillée en tête, infobulles qui complètent) (vous) ; C6 répondre à D-913 et purger les décisions sans réponse, en les vérifiant d'abord au ledger (vous) ; C7 versionner les feuilles de style par empreinte de contenu, si ce n'est pas déjà fait.
5. Clos par un lot de retours au pilot qui nomme chaque correction faite, posée ou caduque.
```

### Produit-79

```text
Run de version « corrections vues d'ISTO 3.1 » sur Produit-79.
Source : étude du pilot output/03-etudes/Digit-AI - Etude - ISTO 3.0 passe sur le parc des produits - 20261222a.md, section 3, fiche Produit-79.
1. Vérifie que tu as la dernière version : git fetch puis git pull --ff-only ; compare au commit 6a839b2 et aux 1 353 lignes de forge/ledger.jsonl relevés le 22/12/2026 (l'étude en a lu 1 349). Avant chaque correction, confronte-la à la version à jour : si elle est déjà faite, si une décision postérieure l'écarte ou si ses faits ont changé, elle est caduque ; ne l'applique pas et consigne-la caduque au ledger, avec sa raison et sa preuve. Si le pull échoue (arbre modifié, historique divergent), ne force rien : dis-le au porteur et attends sa réponse. Si l'état diffère de celui lu, relis d'abord les entrées du ledger postérieures à l'état lu.
2. Ouvre le run de version (references\RUN-VERSION.md du pilot) ; vérifie que forge/INTENTION.md porte ISTO 3.1.0. Si elle porte encore la 3.0.0 après l'ouverture, la 3.1.0 n'est pas encore publiée au canal stable : dis-le dans le lot de retours, et lis references\INTENTION.md du pilot à sa place.
3. Remplis forge/CAPTURE.md : porteur-exploitant, voyageur (proxy), visiteur (proxy) ; déclare la nature actuelle du produit (exploitation, non plus fiche). Fais-la valider au porteur.
4. Corrections, dans l'ordre. « vous » désigne le porteur : une correction marquée (vous) se pose en décision au ledger (question_humain, au format B), puis tu attends sa lettre sans l'inventer ; les corrections qui n'en dépendent pas avancent pendant ce temps : C1 répondre à D-998 (modèle de caution) avant tout nouvel envoi automatique de solde, puis aux autres décisions sans réponse, vérifiées au ledger (vous) ; C2 déclarer le statut du produit et son critère de succès chiffré (vous) ; C3 vérifier en rôle public ce que voient les tiers : publications Facebook, courriel de réservation relu comme un voyageur (vous, avec la session) ; C4 tenir la revue du 04/01/2027 avec ses seuils et ajouter la part non attribuée à chaque relevé (vous) ; C5 donner un seuil d'arrêt et une date de revue à toute dépense, dès sa création (vous) ; C6 retirer le paramètre guest des adresses envoyées à Analytics et choisir l'une des 2 propriétés (vous, puis la session).
5. Clos par un lot de retours au pilot qui nomme chaque correction faite, posée ou caduque.
```

### Produit-61

```text
Run de version « corrections vues d'ISTO 3.1 » sur Produit-61.
Source : étude du pilot output/03-etudes/Digit-AI - Etude - ISTO 3.0 passe sur le parc des produits - 20261222a.md, section 3, fiche Produit-61.
1. Vérifie que tu as la dernière version : git fetch puis git pull --ff-only s'il existe un distant ; compare au commit a665aba et aux 126 lignes de forge/ledger.jsonl lus le 22/12/2026. Avant chaque correction, confronte-la à la version à jour : si elle est déjà faite, si une décision postérieure l'écarte ou si ses faits ont changé, elle est caduque ; ne l'applique pas et consigne-la caduque au ledger, avec sa raison et sa preuve. Si le pull échoue (arbre modifié, historique divergent), ne force rien : dis-le au porteur et attends sa réponse. Si l'état diffère de celui lu, relis d'abord les entrées du ledger postérieures à l'état lu.
2. Ouvre le run de version (references\RUN-VERSION.md du pilot) ; vérifie que forge/INTENTION.md porte ISTO 3.1.0. Si elle porte encore la 3.0.0 après l'ouverture, la 3.1.0 n'est pas encore publiée au canal stable : dis-le dans le lot de retours, et lis references\INTENTION.md du pilot à sa place.
3. Remplis forge/CAPTURE.md : restaurateur (administrateur), client final, commanditaire ; dis que l'usage observé du commanditaire est de démontrer. Fais-la valider au porteur.
4. Corrections, dans l'ordre. « vous » désigne le porteur : une correction marquée (vous) se pose en décision au ledger (question_humain, au format B), puis tu attends sa lettre sans l'inventer ; les corrections qui n'en dépendent pas avancent pendant ce temps : C1 décider du sort du produit, mis de côté recommandé, ou relance sous condition de C2 et C3 (vous) ; C2 montrer la qualification à 2 ou 3 restaurateurs réels et noter leur usage (vous) ; C3 poser en un seul lot le GO de production, le choix de direction Q-02 et les hypothèses sur la création d'un restaurant et sur Wero (vous, et le commanditaire) ; C4 décider du sort de la qualification publique et de ses comptes de démonstration (vous).
5. Clos par un lot de retours au pilot qui nomme chaque correction faite, posée ou caduque.
```

### Produit-85

```text
Run de version « corrections vues d'ISTO 3.1 » sur Produit-85.
Source : étude du pilot output/03-etudes/Digit-AI - Etude - ISTO 3.0 passe sur le parc des produits - 20261222a.md, section 3, fiche Produit-85.
1. Vérifie que tu as la dernière version : git fetch puis git pull --ff-only s'il existe un distant ; compare au commit d98e5ca et aux 212 lignes de forge/ledger.jsonl lus le 22/12/2026 ; une quinzaine de fichiers étaient modifiés sans être commités. Avant chaque correction, confronte-la à la version à jour : si elle est déjà faite, si une décision postérieure l'écarte ou si ses faits ont changé, elle est caduque ; ne l'applique pas et consigne-la caduque au ledger, avec sa raison et sa preuve. Si le pull échoue (arbre modifié, historique divergent), ne force rien : dis-le au porteur et attends sa réponse. Si l'état diffère de celui lu, relis d'abord les entrées du ledger postérieures à l'état lu.
2. Ouvre le run de version (references\RUN-VERSION.md du pilot) ; vérifie que forge/INTENTION.md porte ISTO 3.1.0. Si elle porte encore la 3.0.0 après l'ouverture, la 3.1.0 n'est pas encore publiée au canal stable : dis-le dans le lot de retours, et lis references\INTENTION.md du pilot à sa place.
3. Remplis forge/CAPTURE.md et la phrase d'identité de CLAUDE.md : qui regarde la visite 3D et pour quoi faire. Fais-la valider au porteur.
4. Corrections, dans l'ordre. « vous » désigne le porteur : une correction marquée (vous) se pose en décision au ledger (question_humain, au format B), puis tu attends sa lettre sans l'inventer ; les corrections qui n'en dépendent pas avancent pendant ce temps : C1 la phrase d'usage (étape 3, vous) ; C2 choisir une visionneuse parmi les 9 variantes et archiver les autres (vous) ; C3 trancher la cible de 24 dB : la garder avec un plan, ou fixer un seuil tenable (vous) ; C4 ouvrir la page retenue sur l'appareil réel de l'usage et noter les échecs (vous) ; C5 séparer l'outil personnel de l'offre de services, et geler l'offre tant que l'outil n'a pas d'usage mesuré (vous) ; C6 faire d'un essai sur la radiocommande le critère de fin de chaque envoi de parcours.
5. Clos par un lot de retours au pilot qui nomme chaque correction faite, posée ou caduque.
```

### Produit-89

```text
Run de version « corrections vues d'ISTO 3.1 » sur Produit-89.
Source : étude du pilot output/03-etudes/Digit-AI - Etude - ISTO 3.0 passe sur le parc des produits - 20261222a.md, section 3, fiche Produit-89.
1. Vérifie que tu as la dernière version : git fetch puis git pull --ff-only s'il existe un distant ; compare au commit d4db1fd et aux 77 lignes de forge/ledger.jsonl lus le 22/12/2026. Avant chaque correction, confronte-la à la version à jour : si elle est déjà faite, si une décision postérieure l'écarte ou si ses faits ont changé, elle est caduque ; ne l'applique pas et consigne-la caduque au ledger, avec sa raison et sa preuve. Si le pull échoue (arbre modifié, historique divergent), ne force rien : dis-le au porteur et attends sa réponse. Si l'état diffère de celui lu, relis d'abord les entrées du ledger postérieures à l'état lu.
2. Ouvre le run de version (references\RUN-VERSION.md du pilot) ; vérifie que forge/INTENTION.md porte ISTO 3.1.0. Si elle porte encore la 3.0.0 après l'ouverture, la 3.1.0 n'est pas encore publiée au canal stable : dis-le dans le lot de retours, et lis references\INTENTION.md du pilot à sa place.
3. Remplis forge/CAPTURE.md : porteur, recruteur (proxy : sa réponse reçue), plateformes ; critère : missions obtenues. Fais-la valider au porteur. N'y recopie aucune donnée personnelle.
4. Corrections, dans l'ordre. « vous » désigne le porteur : une correction marquée (vous) se pose en décision au ledger (question_humain, au format B), puis tu attends sa lettre sans l'inventer ; les corrections qui n'en dépendent pas avancent pendant ce temps : C1 compter les réponses et entretiens reçus depuis le 13/12, par type d'offre et par note (vous) ; C2 définir « pertinent » et mettre le profil à jour avec le dernier CV (vous) ; C3 écrire le mandat d'envoi : règle, plafond par jour, échantillon relu avant envoi, arrêt sous une note seuil (vous) ; tant que C3 n'a pas de réponse, aucun envoi à volume ; C4 décider si le CV reste versionné dans le dépôt (vous) ; C5 ajouter aux journaux les colonnes reponse et date_reponse (vous, pour l'accès en lecture à la messagerie) ; C6 contrôler la véracité des messages avant envoi.
5. Clos par un lot de retours au pilot qui nomme chaque correction faite, posée ou caduque.
```

### Produit-68

```text
Run de conseil repris, « corrections vues d'ISTO 3.1 », sur Produit-68.
Source : étude du pilot output/03-etudes/Digit-AI - Etude - ISTO 3.0 passe sur le parc des produits - 20261222a.md, section 3, fiche Produit-68.
1. Vérifie que tu as la dernière version : git fetch puis git pull --ff-only s'il existe un distant ; compare au commit b894580 et aux 314 lignes de forge/ledger.jsonl lus le 22/12/2026 ; 181 fichiers étaient en attente d'enregistrement. Avant chaque correction, confronte-la à la version à jour : si elle est déjà faite, si une décision postérieure l'écarte ou si ses faits ont changé, elle est caduque ; ne l'applique pas et consigne-la caduque au ledger, avec sa raison et sa preuve. Si le pull échoue (arbre modifié, historique divergent), ne force rien : dis-le au porteur et attends sa réponse. Si l'état diffère de celui lu, relis d'abord les entrées du ledger postérieures à l'état lu.
2. Reprends le run de conseil ouvert (references\RUN-CONSEIL.md du pilot) plutôt que d'en ouvrir un neuf ; vérifie que forge/INTENTION.md porte ISTO 3.1.0. Si elle porte encore la 3.0.0 après l'ouverture, la 3.1.0 n'est pas encore publiée au canal stable : dis-le dans le lot de retours, et lis references\INTENTION.md du pilot à sa place.
3. Remplis forge/CAPTURE.md, une ligne par lecteur : commanditaire, éditeur de la plateforme, décideurs non techniques. Fais-la valider au porteur.
4. Corrections, dans l'ordre. « vous » désigne le porteur : une correction marquée (vous) se pose en décision au ledger (question_humain, au format B), puis tu attends sa lettre sans l'inventer ; les corrections qui n'en dépendent pas avancent pendant ce temps : C1 poser Q-08, Q-10, Q-11, Q-12 et D-2 en un seul lot ; sinon, déclarer le plan mis de côté, avec sa date (vous) ; C2 la capture (étape 3) ; C3 enregistrer localement les fichiers en attente et clore le run de conseil (vous, pour l'enregistrement).
5. Clos par un lot de retours au pilot qui nomme chaque correction faite, posée ou caduque.
```

### Produit-69

```text
Run de conseil repris, « corrections vues d'ISTO 3.1 », sur Produit-69. URGENT : la correction C1 ferme un risque ouvert chez le client.
Source : étude du pilot output/03-etudes/Digit-AI - Etude - ISTO 3.0 passe sur le parc des produits - 20261222a.md, section 3, fiche Produit-69.
1. Vérifie que tu as la dernière version : le dossier n'a aucun commit ; compare aux 48 lignes de forge/ledger.jsonl lues le 22/12/2026 et à l'état de l'assistant étudié, dont le dépôt est désigné par le README du dossier (son git log, en lecture seule). Avant chaque correction, confronte-la à la version à jour : si l'interface a déjà été fermée, si une décision postérieure l'écarte ou si ses faits ont changé, elle est caduque ; ne l'applique pas et consigne-la caduque au ledger, avec sa raison et sa preuve. Si l'état diffère de celui lu, relis d'abord les entrées du ledger postérieures à l'état lu.
2. Reprends le run de conseil ouvert (references\RUN-CONSEIL.md du pilot) ; vérifie que forge/INTENTION.md porte ISTO 3.1.0. Si elle porte encore la 3.0.0 après l'ouverture, la 3.1.0 n'est pas encore publiée au canal stable : dis-le dans le lot de retours, et lis references\INTENTION.md du pilot à sa place.
3. Remplis forge/CAPTURE.md : client (demande relayée, sans ses mots d'origine), chef de projet, utilisateurs, experts métier. Fais-la valider au porteur.
4. Corrections, dans l'ordre. « vous » désigne le porteur : une correction marquée (vous) se pose en décision au ledger (question_humain, au format B), puis tu attends sa lettre sans l'inventer ; les corrections qui n'en dépendent pas avancent pendant ce temps : C1 reposer D-9 en entier, au minimum fermer l'interface ouverte et faire tourner la clé du modèle ; c'est un geste chez le client (vous) ; C2 obtenir le message d'origine du client et fixer des critères chiffrés pour la lenteur, la mémoire et les experts (vous, avec le chef de projet) ; C3 répondre à D-7 (enregistrement local) et D-8, puis clore le run et replanifier ou mettre de côté les 7 lots aux jalons échus (vous).
5. Clos par un lot de retours au pilot qui nomme chaque correction faite, posée ou caduque.
```

### Produit-90

```text
Travail hors run, « corrections vues d'ISTO 3.1 », sur Produit-90.
Source : étude du pilot output/03-etudes/Digit-AI - Etude - ISTO 3.0 passe sur le parc des produits - 20261222a.md, section 3, fiche Produit-90.
1. Vérifie que tu as la dernière version : le dossier n'a aucun commit ; compare aux 112 lignes de forge/hors-run.jsonl lues le 22/12/2026 et aux rapports d'output/ datés jusqu'au 20/12. Avant chaque correction, confronte-la à la version à jour : si elle est déjà faite, si une décision postérieure l'écarte ou si ses faits ont changé, elle est caduque ; ne l'applique pas et consigne-la caduque au journal, avec sa raison et sa preuve. Si l'état diffère de celui lu, relis d'abord les entrées du journal postérieures à l'état lu.
2. Garde le mode hors run du produit ; vérifie que forge/INTENTION.md porte ISTO 3.1.0. Si elle porte encore la 3.0.0 après l'ouverture, la 3.1.0 n'est pas encore publiée au canal stable : dis-le dans le lot de retours, et lis references\INTENTION.md du pilot à sa place.
3. Remplis forge/CAPTURE.md, le fichier daté de la capture, avec le critère courant (gagner un prix visé avant le 25/06/2027, ou prouver qu'il est hors de portée) et le jury en proxy. Fais-la valider au porteur.
4. Corrections, dans l'ordre. « vous » désigne le porteur : une correction marquée (vous) se pose en décision au ledger (question_humain, au format B), puis tu attends sa lettre sans l'inventer ; les corrections qui n'en dépendent pas avancent pendant ce temps : C1 fixer un seuil d'arrêt par une décision écrite : segments ou heures de calcul sans lettre nouvelle avant d'arrêter (vous) ; C2 décider du dossier du prix mensuel avant le 31/12 : soumettre, ou le mettre de côté (vous) ; C3 premier enregistrement local, avec l'accord du porteur (vous), et consigner désormais le motif des réponses d'une lettre.
5. Clos par un lot de retours au pilot qui nomme chaque correction faite, posée ou caduque.
```

### H1

```text
Run de version « corrections vues d'ISTO 3.1 » sur ce produit, désigné H1 dans l'étude du pilot.
Source : étude du pilot output/03-etudes/Digit-AI - Etude - ISTO 3.0 passe sur le parc des produits - 20261222a.md, section 3, fiche H1.
1. Vérifie que tu as la dernière version : git fetch puis git pull --ff-only s'il existe un distant ; compare au commit 2a668aa et aux 42 lignes de forge/ledger.jsonl lus le 22/12/2026. Avant chaque correction, confronte-la à la version à jour : si elle est déjà faite, si une décision postérieure l'écarte ou si ses faits ont changé, elle est caduque ; ne l'applique pas et consigne-la caduque au ledger, avec sa raison et sa preuve. Si le pull échoue (arbre modifié, historique divergent), ne force rien : dis-le au porteur et attends sa réponse. Si l'état diffère de celui lu, relis d'abord les entrées du ledger postérieures à l'état lu.
2. Ouvre le run de version (references\RUN-VERSION.md du pilot) ; vérifie que forge/INTENTION.md porte ISTO 3.1.0. Si elle porte encore la 3.0.0 après l'ouverture, la 3.1.0 n'est pas encore publiée au canal stable : dis-le dans le lot de retours, et lis references\INTENTION.md du pilot à sa place.
3. Remplis forge/CAPTURE.md : propriétaire, visiteur prospect (proxy : les contacts reçus). Fais-la valider au porteur.
4. Corrections, dans l'ordre. « vous » désigne le porteur : une correction marquée (vous) se pose en décision au ledger (question_humain, au format B), puis tu attends sa lettre sans l'inventer ; les corrections qui n'en dépendent pas avancent pendant ce temps : C1 vérifier l'état réel : domaine basculé, message de test reçu (le propriétaire, et vous) ; C2 obtenir les 3 saisies manquantes (serveur d'envoi, mentions légales, tarif TTC ou HT) et vérifier les disponibilités affichées, datées de 2022 (le propriétaire) ; C3 poser l'indicateur des contacts reçus par mois, avec sa valeur de départ (vous).
5. Clos par un lot de retours au pilot qui nomme chaque correction faite, posée ou caduque.
```

### H2

```text
Run de version « corrections vues d'ISTO 3.1 » sur ce produit, désigné H2 dans l'étude du pilot.
Source : étude du pilot output/03-etudes/Digit-AI - Etude - ISTO 3.0 passe sur le parc des produits - 20261222a.md, section 3, fiche H2.
1. Vérifie que tu as la dernière version : git fetch puis git pull --ff-only ; compare au commit 49845e4 et aux 406 lignes de forge/ledger.jsonl lus le 22/12/2026. Avant chaque correction, confronte-la à la version à jour : si elle est déjà faite (par exemple la v2 déjà en ligne), si une décision postérieure l'écarte ou si ses faits ont changé, elle est caduque ; ne l'applique pas et consigne-la caduque au ledger, avec sa raison et sa preuve. Si le pull échoue (arbre modifié, historique divergent), ne force rien : dis-le au porteur et attends sa réponse. Si l'état diffère de celui lu, relis d'abord les entrées du ledger postérieures à l'état lu.
2. Ouvre le run de version (references\RUN-VERSION.md du pilot) ; vérifie que forge/INTENTION.md porte ISTO 3.1.0. Si elle porte encore la 3.0.0 après l'ouverture, la 3.1.0 n'est pas encore publiée au canal stable : dis-le dans le lot de retours, et lis references\INTENTION.md du pilot à sa place.
3. Remplis forge/CAPTURE.md : porteur, prospect (proxy : demandes de rendez-vous), visiteur de la campagne LinkedIn (proxy), exploitant. Fais-la valider au porteur.
4. Corrections, dans l'ordre. « vous » désigne le porteur : une correction marquée (vous) se pose en décision au ledger (question_humain, au format B), puis tu attends sa lettre sans l'inventer ; les corrections qui n'en dépendent pas avancent pendant ce temps : C1 reposer D-231 (GO de la v2), ou la déclarer abandonnée (vous) ; C2 poser un critère chiffré (demandes de rendez-vous par mois, part qualifiée) et relever les demandes reçues depuis août (vous) ; C3 faire valider les 2 profils de lecteur par 3 à 5 prospects réels (vous) ; C4 rouvrir ou non l'exigence « aucune mesure d'audience » (vous) ; C5 fusionner ou écarter la branche run/page-agents-security (vous).
5. Clos par un lot de retours au pilot qui nomme chaque correction faite, posée ou caduque.
```

### H4

```text
Run de version « corrections vues d'ISTO 3.1 » sur ce produit, désigné H4 dans l'étude du pilot.
Source : étude du pilot output/03-etudes/Digit-AI - Etude - ISTO 3.0 passe sur le parc des produits - 20261222a.md, section 3, fiche H4.
1. Vérifie que tu as la dernière version : git fetch puis git pull --ff-only s'il existe un distant ; compare au commit 8549581 et aux 76 lignes de forge/ledger.jsonl lus le 22/12/2026. Avant chaque correction, confronte-la à la version à jour : si elle est déjà faite, si une décision postérieure l'écarte ou si ses faits ont changé, elle est caduque ; ne l'applique pas et consigne-la caduque au ledger, avec sa raison et sa preuve. Si le pull échoue (arbre modifié, historique divergent), ne force rien : dis-le au porteur et attends sa réponse. Si l'état diffère de celui lu, relis d'abord les entrées du ledger postérieures à l'état lu.
2. Ouvre le run de version (references\RUN-VERSION.md du pilot) ; vérifie que forge/INTENTION.md porte ISTO 3.1.0. Si elle porte encore la 3.0.0 après l'ouverture, la 3.1.0 n'est pas encore publiée au canal stable : dis-le dans le lot de retours, et lis references\INTENTION.md du pilot à sa place.
3. Remplis forge/CAPTURE.md : visiteurs (proxy), équipe du restaurant qui reçoit les demandes, client propriétaire de l'identité, porteur. Fais-la valider au porteur.
4. Corrections, dans l'ordre. « vous » désigne le porteur : une correction marquée (vous) se pose en décision au ledger (question_humain, au format B), puis tu attends sa lettre sans l'inventer ; les corrections qui n'en dépendent pas avancent pendant ce temps : C1 demander à l'équipe comment elle traite aujourd'hui une demande : qui la lit, par quel canal, en combien de temps (vous, avec le client) ; C2 configurer le serveur d'envoi et une adresse de réception, ou retirer la promesse « nous vous rappelons » : une affordance non câblée n'existe pas (vous, avec le client) ; C3 faire valider la direction visuelle et obtenir les 6 contenus manquants, puis un run de version court (le client).
5. Clos par un lot de retours au pilot qui nomme chaque correction faite, posée ou caduque.
```
