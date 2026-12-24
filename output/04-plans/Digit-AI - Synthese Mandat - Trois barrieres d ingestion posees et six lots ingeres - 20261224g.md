## Guide — Retirer 2 skills de page de votre compte claude.ai

Source officielle : `https://support.claude.com/fr/articles/12512180-getting-started-with-skills-on-claude-ai`, section « Supprimer les compétences personnalisées », lue le 24/12/2026. Les libellés sont vérifiés par recherche exacte dans le texte brut (`curl`, HTTP 200), le 24/12/2026.

1. Ouvrir la liste de vos compétences.
   - Dans le navigateur, ouvrir `https://claude.ai/customize/skills/yours`.
   - Résultat attendu : la liste s'affiche, avec `digit-ai-page-html` et `digit-ai-fiches-html`.
2. Supprimer `digit-ai-page-html`.
   - Cliquer sur la compétence pour afficher ses détails.
   - La désactiver par le bouton bascule, en haut à droite.
   - Cliquer sur le bouton « ... », à côté du bouton bascule, puis sur « Supprimer ».
   - Cliquer sur « Supprimer » dans l'invite de confirmation.
   - Résultat attendu : la compétence a quitté la liste.
3. Supprimer `digit-ai-fiches-html`.
   - Cliquer sur la compétence pour afficher ses détails.
   - La désactiver par le bouton bascule, en haut à droite.
   - Cliquer sur le bouton « ... », à côté du bouton bascule, puis sur « Supprimer ».
   - Cliquer sur « Supprimer » dans l'invite de confirmation.
   - Résultat attendu : la compétence a quitté la liste.
4. Vérifier sur le poste, 10 minutes plus tard.
   - Dans un terminal, lancer `claude plugin list`.
   - Résultat attendu : ni `digit-ai-page-html@synced` ni `digit-ai-fiches-html@synced` n'y figurent.

Retour arrière : la page d'aide dit qu'une compétence supprimée se rajoute en renvoyant son fichier. Les versions à jour vivent dans `digit-ai-forge-agents`.

## 0. Synthèse d'ouverture

Trois de vos 5 actions sont faites. Le pilot inscrit en forme bornée un produit dont le nom vit déjà sous une autre casse. Il envoie sa table de pseudonymes au canal confidentiel à chaque ingestion. Il relève à l'accueil un nom de dépôt privé cité par un lot.

Il vous reste le geste du guide ci-dessus : mesurées à 14:47, les 2 compétences sont encore à votre compte.

La vague B d'ISTO 3.2 n'est pas partie. La session du diagnostic joue sa recette entière depuis 13:12 et n'a pas fusionné ses lots. Je lance la vague B à son annonce, sans nouvelle réponse de votre part ; ses 8 lots sont découpés.

Pendant le tour, 6 lots sont arrivés au sas. Ils sont accueillis et ingérés : 9 sujets neufs attendent le tri. Mes barrières laissent 2 restes, inscrits au registre ; je vous propose de les lancer.

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 24/12/2026, de 12:47 à 14:51, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2, sans agent.

Demande, dans vos mots : « A1, A2, A3, A4, A5 », les 5 actions de la restitution de 12:41.

Usage : vous lancez ces 5 actions, et vous retrouvez chacune faite, ou ce qui la retient avec sa mesure.

## 2. Verdict en une ligne

3 barrières enregistrées et envoyées (`586476d3`, `c1df0c62`), 26 retraits de barrière vus sur 26 ; 6 lots ingérés, 9 sujets neufs ; les 2 compétences sont encore à votre compte à 14:47 ; la vague B attend une fusion absente de la branche principale à 14:49 ; la recette entière du pilot n'est pas rejouée par cette session.

## 3. Décisions attendues de l'humain

Rien n'attend de décision ; les 2 bloquants qui retiennent la suite :

- Le retrait des 2 compétences de votre compte attend votre geste ; d'ici là, elles restent chargées hors de ce poste.
- La vague B attend la fusion des lots des décisions 324 et 325, dont la recette entière tourne depuis 13:12 dans la session du diagnostic.

## 4. Traité — avec sa preuve

Chaque barrière a été écrite test d'abord, éprouvée par retrait de ses gardes, puis jouée sur le réel. Les lots arrivés pendant le tour ont servi de premier usage.

- **A-2 : un produit dont le nom vit déjà sous une autre casse s'inscrit en forme bornée.** À l'inscription, le pilot cherche le nom dans les fichiers suivis du pilot et des 13 forges publiques. Une autre graphie suffit : seul le nom à sa casse exacte, en mot entier, sera remplacé, et l'inscription le dit.
  - preuve : cas neuf vu en échec avant le correctif (4 échecs, dont « const Produit-02 = 1 », le dégât du matin), puis 16 cas sur 16 ; 6 retraits de garde vus sur 6 ; sonde sur le parc réel, 14 dépôts lus en 3 à 4 secondes par nom ; enregistrements `586476d3` et `c1df0c62`.
- **A-3 : la table des pseudonymes part au canal confidentiel à chaque ingestion et à chaque accueil.** Le pilot enregistre la seule table des produits, l'envoie, et dit à l'écran un envoi manqué. Une recette ou un essai ne publie jamais le canal réel.
  - preuve : recette neuve de 9 cas, vue en échec sur des ébauches (8 échecs) ; son câblage est prouvé par une ingestion lancée sur un canal jetable ; 7 retraits de garde vus sur 7 ; les 2 accueils et les 6 ingestions réels du tour ont rendu « à jour » ; enregistrement `c1df0c62`.
- **A-4 : l'accueil relève un nom de dépôt privé cité par un lot.** Il lit les dépôts clonés sur le poste, écarte les noms publics et ceux que les tables connaissent, et mesure la visibilité du dépôt chez l'hébergeur. Il avertit et accueille le lot : il ne refuse pas.
  - preuve : recette neuve de 10 cas ; 13 retraits de garde vus sur 13 ; les 3 lots du fait d'origine, rejoués sous la table d'avant ce matin, voient le nom relevé, dépôt mesuré privé ; 0 lot relevé à tort sur 615 déjà accueillis, après une première version qui en relevait 3.
- **La recette de l'accueil ne lit plus les dépôts du poste.** Elle cherchait 2 noms de son banc dans tous les dépôts réels. Elle désigne maintenant son parc jetable à chaque appel.
  - preuve : 270 secondes mesurées avant, 9 après, 14 cas sur 14 ; enregistrement `c1df0c62`.
- **6 lots accueillis et ingérés, enregistrements `64a6816f` et `af25204f`.** 2 viennent de Produit-12, 3 de Produit-68, 1 de Produit-94. Dans 2 lots, 2 noms de tiers d'un cabinet sont remplacés par leur rôle avant l'accueil, selon votre consigne permanente du 28/11 sur les noms de tiers.
  - preuve : 9 sujets entrés en candidat, 7 clés de classe proposées ; contrôle du registre PASS, boîte d'entrée PASS, compte des produits conforme à 40 ; sas vide à 14:24.
- **Registre à jour, enregistrement `b237b107`.** Les 3 sujets des barrières sont clos avec leur recette et leur limite. Leurs 2 restes sont inscrits : TF-3446 et TF-3447.
  - preuve : 13 événements écrits ; contrôle du registre PASS ; page jetable des 7 sujets touchés sans constat bloquant.
- **A-1 re-mesurée : les 2 compétences sont encore à votre compte.** Elles sont désactivées sur ce poste depuis ce matin, pas retirées du compte.
  - preuve : `claude plugin list` les liste à 14:47 ; le dernier tour de synchronisation du poste date de 12:29.
- **A-5 non lancée : la fusion attendue n'est pas dans la branche principale à 14:49.** La recette entière de la session du diagnostic tourne depuis 13:12:54 ; son processus vivait encore à 14:42. Cette session sait quels fichiers j'ai enregistrés pendant sa recette.
  - preuve : relevé des processus du poste à 14:42 ; la branche principale publiée s'arrête à mon enregistrement `af25204f`, et son gabarit de restitution est encore en 2.82.0.
- **Aucun rouge trouvé derrière ces enregistrements, sur ce que j'ai rejoué.** Les recettes voisines et 6 contrôles du pilot passent sur l'état final de l'arbre.
  - preuve : 18 recettes rejouées, 0 échec ; recette du registre à 64 PASS ; fraîcheur, empreintes, liens, pièges d'expression et noyau à PASS, hooks de la factory à 77/77, à 14:46.
- **Capture enregistrée avant toute écriture.** Son critère de succès prévoyait les 2 issues de la vague B : partir de la branche réunie, ou dire son attente avec sa condition mesurée.
  - preuve : capture C-fef9d922-6, à 12:48, ordre « à l'heure ».

Mesuré sur : les journaux de recette du tour, le registre des travaux et l'histoire du dépôt, relus à 14:49, périmètre 18 recettes, 26 retraits de garde, 6 lots et 7 sujets du registre.

## 5. Non traité — avec son motif

- **Le retrait des 2 compétences de votre compte** — motif : dependance_externe, le client refuse ce retrait et aucun outil de navigateur n'est ouvert à cette session ; action A-1 et guide en tête.
- **La vague B** — motif : dependance_externe, la fusion qu'elle attend n'est pas dans la branche principale ; action A-5.
- **La recette entière du pilot sur ces enregistrements** — motif : hors_perimetre, la session du diagnostic la joue en ce moment sur ce poste ; la sienne porte `586476d3`, pas `c1df0c62`.
- **Le refus d'un lot qui cite un nom non qualifié** — motif : hors_perimetre, vous ne l'avez pas retenu à 12:47 ; l'accueil avertit seulement.
- **Le tri des 9 sujets entrés des lots** — motif : hors_perimetre, le tri des candidatures n'est pas dans votre réponse.
- **Les 2 restes des barrières** — motif : hors_perimetre, ils dépassent les 5 actions lancées ; actions A-6 et A-7.
- **La décision 329, réservée à 14:27 par la session du Trio** — motif : hors_perimetre, cette session ne l'a pas encore posée, et ses options ne sont dans aucun fichier ; elle vous la posera en entier.

## 6. Écarts à la lettre

- A-2 disait « à l'ingestion » : j'ai posé la mesure au point d'inscription, qui sert aussi l'accueil et les fiches d'agents.
- A-3 disait « quand une ingestion étend la table » : l'accueil publie aussi, et l'appel emporte une extension laissée en attente par un autre écrivain.
- A-4 : le sujet du registre proposait de refuser le lot. J'ai suivi le texte de l'action, qui dit « relever ».
- J'ai accueilli et ingéré 6 lots, hors de vos 5 sélecteurs : c'est votre mandat permanent du 23/12 sur les lots du sas.
- Le texte de l'enregistrement `64a6816f` compte 5 clés de classe proposées par ses 8 sujets. Le compte juste est 6 ; l'histoire publiée ne se réécrit pas.
- Je clos ce tour sans attendre la fusion. La vague B fera son propre tour, avec sa capture et sa restitution.

## 7. Risques

- **Une autre graphie déjà publiée reste publiée.** La forme bornée protège le code ; elle ne retire pas une vraie mention du produit écrite sous une autre casse.
  - signal : la ligne « [BORNÉ] » à l'inscription d'un produit neuf.
  - parade : la session lit ces occurrences et ajoute la graphie aux formes de l'entrée quand c'est une mention.
- **L'envoi du canal peut être refusé quand l'autre poste a étendu sa table.** La table reste alors enregistrée sur ce poste seul.
  - signal : la ligne « [CANAL NON ENVOYÉ] » à la fin d'une ingestion ou d'un accueil.
  - parade : tirer le canal, puis l'appel suivant envoie ce qui attend.
- **Le relevé des dépôts privés ne connaît que les dépôts clonés sur ce poste.** Un nom de dépôt privé absent du poste traverse encore l'accueil.
  - signal : aucun ; seul un lecteur le verrait dans le lot.
  - parade : aucune ici ; le refus d'un lot non qualifié, que vous n'avez pas retenu, ne le verrait pas davantage.
- **La vague B ne part pas si la session du diagnostic n'annonce pas sa fusion.** Son message est ce qui rouvre cette session.
  - signal : la fusion est dans la branche principale et cette session reste muette.
  - parade : m'écrire « A5 » ; je relève alors la branche principale et je lance.
- **Un rouge peut rester derrière `c1df0c62` à la recette entière.** Celle qui tourne ne le porte pas.
  - signal : un rouge neuf à la recette entière de la vague B, ou à celle d'une autre session.
  - parade : la vague B joue la recette entière sur la branche réunie avant de publier.

## 8. Prochaines actions

Ordre : A-1 d'abord, parce que les copies restent chargées ailleurs ; A-5 part seule à la fusion ; A-6 avant A-7, parce qu'elle protège du code.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Supprimer `digit-ai-page-html` et `digit-ai-fiches-html` des compétences de votre compte claude.ai | à lancer | TF-3291 | manuelle_utilisateur | acces : identité de la session, `claude plugin uninstall digit-ai-page-html@synced` rend exit 1 à 14:47, « cannot be uninstalled here » ; API de la plateforme, aucune clé d'API dans la session (test de `ANTHROPIC_API_KEY`, exit 1) ; automatisation du dépôt, aucun script n'ouvre la page des compétences (`git grep`, exit 1) ; navigateur, aucun outil de navigation n'est ouvert à cette session | guide en tête ; source : `https://support.claude.com/fr/articles/12512180-getting-started-with-skills-on-claude-ai`, lue le 24/12/2026 | si rien n'est fait : une session d'un autre poste juge encore une page avec l'ancien contrôle |
| A-5 | Lancer la vague B d'ISTO 3.2 après la fusion des lots des décisions 325 et 324 | à lancer | TF-3358 | auto_ia | dependance_externe : fusion de 2 lots d'une autre session du pilot ; reprise : à l'annonce de fusion de cette session, ou à votre « A5 » | projet validé le 23/12, tableau « La mise en œuvre » | si rien n'est fait : le fil et le test du lecteur en 5 étapes n'arrivent pas |
| A-6 | Laisser en place, dans du code, une forme bornée collée à un souligné, et la rendre aux refus | à lancer | TF-3447 | auto_ia | hors_mandat : constat du tour, hors des 5 actions | `todo/anonymiser-entrant.mjs` | si rien n'est fait : un nom borné réécrit un identifiant de code au prochain enregistrement qui le porte |
| A-7 | Compter en défaut, à l'ouverture du poste, une table du canal étendue et non envoyée | à lancer | TF-3446 | auto_ia | hors_mandat : reste de l'action A-3 | `bootstrap.mjs` | si rien n'est fait : une table étendue par une fiche d'agent reste sur un poste qui n'ingère pas |

## 9. Traces

- Barrières : `todo/anonymiser-entrant.mjs`, `scripts/lib-confidentiel.mjs`, `todo/depots-prives.mjs`, `todo/accueillir-lot.mjs`, `todo/ingerer-lot.mjs`, enregistrements `586476d3` et `c1df0c62`.
- Recettes neuves : `scripts/lib-confidentiel.test.mjs`, `todo/depots-prives.test.mjs`.
- Mode opératoire : `references/TODO-FORGE.md`, 3 passages ajoutés.
- Lots : 6 lots et leurs sidecars sous `input/00-retours/`, enregistrements `64a6816f` et `af25204f`.
- Registre des travaux : TF-3428, TF-3429 et TF-3430 clos ; TF-3446 et TF-3447 inscrits ; TF-3437 à TF-3444 et TF-3448 entrés des lots ; enregistrement `b237b107`.
- Capture du tour : C-fef9d922-6, dossier d'utilisateur du poste.
- Mémoire de la session : 2 notes reprises, sur les contrôles d'après ingestion et sur l'accueil des noms de tiers.
- Échange avec la session du diagnostic SWOT, à 14:00 : fichiers enregistrés pendant sa recette, demande d'annonce de sa fusion.
- Découpage de la vague B en 8 lots, brouillon de travail hors dépôt : `C:\Users\iguan\AppData\Local\Temp\claude\s\574484780552\scratchpad\isto32\vague-b\missions.md`.
- Restitution précédente : `output/04-plans/Digit-AI - Synthese Mandat - Controle du noyau leve apres la decision 303 - 20261224f.md`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Trois barrieres d ingestion posees et six lots ingeres - 20261224g.md`.

Réponse recommandée : A6, A7
