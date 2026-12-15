---
role: challenge du dispositif Trio par ses trois membres, liste priorisée des corrections et améliorations
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Challenge du Trio par le Trio — 20261215a

Écrite pour le porteur de la Factory, qui a demandé le 15/12/2026 : « Fais challenger le fonctionnement du Trio par le Trio et fournis une liste des améliorations / optimisations / corrections possibles pour le rendre encore meilleur. »

Le Trio désigne le travail commun de Claude, Codex et Gemini sur une même demande. Il repose sur le skill `delegue-a-codex-et-gemini` (version 1.12.0, source dans `digit-ai-forge-agents`) et sur son lanceur `agent-tiers.mjs`.

## Ce qui change pour vous

Le Trio fonctionne, mais son lanceur rend encore des verdicts faux dans 5 cas que Claude a rejoués par une sonde ou relus dans le code. Un relecteur qui n'a rien lu passe PASS s'il remplit son nom. Une relecture valide est jetée si un extrait contient un bloc de code. Une maquette dont un livrable manque, ou dont la page plante au chargement, passe PASS. Une image absente passe PASS.

La liste ci-dessous compte 30 propositions : 9 graves, 16 majeures et 5 mineures. Les 7 premières corrigent des verdicts faux ou des pertes de travail ; elles tiennent dans un lot de campagne de forge-agents.

Le challenge prouve aussi la valeur du Trio. Sur les 30 propositions, 17 viennent des seuls Codex et Gemini, dont 5 des 9 graves. Claude seul en aurait manqué plus de la moitié.

## Méthode

Chaque membre a travaillé de son côté sur la même question et le même dossier. Ce dossier copiait le skill complet, la règle du hook qui le déclenche et 16 incidents réels tirés du registre.

| Membre | Rôle | Durée | Propositions | Extraits vérifiés | Note donnée au Trio |
|---|---|---|---|---|---|
| Claude (Opus 5.5) | réponse écrite et scellée avant lecture des 2 autres, puis confrontation | non mesurée | 16 | 16 sur 16 | aucune, pour ne pas se noter |
| Codex (gpt-6.2-sol) | relecture à charge, lecture seule | 312 s | 25 | 25 sur 25 | 61 sur 100 |
| Gemini (gemini-4-neon-high, par Antigravity) | relecture à charge, lecture seule | 362 s | 21 | 21 sur 21 | 62 sur 100 |

Les 2 relectures tierces ont rendu PASS, la porte des noms a jugé les 11 fichiers envoyés sans nom interdit, et aucun fichier n'a été écrit dans les dossiers jetables. Le lanceur a comparé chaque extrait cité au fichier, à la ligne près ; les 16 extraits de Claude l'ont été par un script de même règle.

Claude a ensuite recompté à la source chaque constat grave et chaque constat vu par un seul membre. 3 défauts ont été rejoués par une sonde qui recopie le code en cause : l'analyse du JSON, la garde du JSON vide et le motif du hook, sur 6 phrases d'essai. Les autres ont été relus ligne à ligne.

La colonne « Vu par » utilise C pour Claude, X pour Codex et G pour Gemini.

## Liste priorisée

Le tableau range les 30 propositions par gravité recomptée par Claude, puis par ordre de passage conseillé. « Vu par » dit quels membres ont fait le constat chacun de son côté : un constat vu par 3 membres n'a pas besoin d'un autre regard, un constat vu par un seul a été recompté à la source. L'effort suit l'échelle de complexité de la Factory, jamais une durée.

| N° | Proposition | Catégorie | Gravité | Vu par | Effort |
|---|---|---|---|---|---|
| T1 | La garde du JSON vide exige une preuve de lecture | correction | grave | C X G | simple |
| T2 | L'analyse `--json` tente d'abord le JSON brut | correction | grave | G | simple |
| T3 | `concevoir` et `image` refusent PASS sans leurs livrables | correction | grave | X G | simple |
| T4 | Le contrôle des extraits juge l'extrait entier et dégrade le verdict | correction | grave | C X G | simple |
| T5 | Un plantage du banc de chargement n'est plus un PASS | correction | grave | G | simple |
| T6 | La porte des noms refuse l'envoi sur panne technique | correction | grave | X G | simple |
| T7 | Une relance de tranche ne détruit plus le transcript acquis | correction | grave | X G | simple |
| T8 | Le Trio arbitre à l'aveugle et trace ses écarts | amélioration | grave | C X G | moyen |
| T9 | La consigne passe par un fichier, plus par la ligne de commande | correction | grave | C G | simple |
| T10 | Le hook du Trio rate « au Trio d'améliorer » | correction | majeur | X G | simple |
| T11 | Un tour de transcript sans texte ne compte plus | correction | majeur | X G | simple |
| T12 | La pseudonymisation outillée est documentée et fiabilisée | correction | majeur | C X G | moyen |
| T13 | Une commande `trio` orchestre copie, lancement, relance et fusion | amélioration | majeur | C X G | complexe |
| T14 | Un journal des gestes mesure l'apport de chaque membre | amélioration | majeur | C G | moyen |
| T15 | `etat` distingue configuré et réellement disponible | correction | majeur | C X G | moyen |
| T16 | Antigravity reçoit le moindre privilège, et la doc du bac à sable ne se contredit plus | correction | majeur | X G | simple |
| T17 | La consigne de relecture liste les fichiers du dossier | amélioration | majeur | G | simple |
| T18 | Les règles de `concevoir` dérivent des oracles, joués côté pilote | amélioration | majeur | X G | moyen |
| T19 | Modèles dans un référentiel, effort par geste | optimisation | majeur | C X G | simple |
| T20 | Une option inconnue ou sans valeur est refusée | correction | majeur | G | simple |
| T21 | Le délai tue l'arbre de processus, pas seulement son chef | correction | majeur | C | simple |
| T22 | Une relecture qui écrit des fichiers n'est plus PASS | correction | majeur | C | simple |
| T23 | Une enveloppe Antigravity illisible n'est plus PASS | correction | majeur | X | simple |
| T24 | La transcription d'une réunion travaille en parallèle borné | optimisation | majeur | C X G | moyen |
| T25 | Le banc qui exécute les maquettes tierces est isolé | correction | majeur | X | moyen |
| T26 | `SKILL.md` passe sous 12 Ko et compte 4 gestes partout | optimisation | mineur | C G | simple |
| T27 | Les sorties de la chaîne audio ne recopient plus le contexte | correction | mineur | X G | simple |
| T28 | La version corrigée d'un document suit le mandat du tour | correction | mineur | X | simple |
| T29 | La procédure d'installation cite l'exception de l'API de transcription | correction | mineur | X | simple |
| T30 | La fidélité des transcriptions se mesure sur un corpus annoté | amélioration | mineur | X | complexe |

## Détail des propositions graves

### T1 — La garde du JSON vide exige une preuve de lecture

`jsonSansValeur` (`scripts/agent-tiers.mjs:482-488`) déclare un JSON vide seulement si toutes ses valeurs le sont. Un seul champ de forme renseigné suffit à passer. La sonde le rejoue : `{"relecteur":"Codex","note_sur_100":0,"propositions":[]}` rend PASS, et le même JSON avec `"erreur":"sans commande"` rend PASS aussi. C'est la troisième variante du défaut de TF-3047 et TF-3053, et le schéma de ce challenge en portait un, le champ `relecteur`.

Correction : PASS exige au moins un extrait vérifié, ou une liste `fichiers_lus` recoupée avec le dossier. Une clé `erreur` sans constat substantiel rend FAIL. Mesure : 3 fixtures rouges (nom seul, nom plus erreur, note seule) et une verte (relecture sans défaut mais étayée).

### T2 — L'analyse `--json` tente d'abord le JSON brut

`scripts/agent-tiers.mjs:354` cherche un bloc de code avant d'essayer le JSON brut. Un JSON pur dont un extrait contient trois accents graves est donc coupé au milieu d'une chaîne. La sonde le rejoue : « json illisible », donc FAIL, et 3 à 7 minutes de relecture jetées. Les relectures de Markdown et de code citent souvent ces blocs.

Correction : `JSON.parse` sur la réponse entière d'abord, l'extraction d'un bloc seulement en repli. Mesure : une fixture dont un extrait porte un bloc de code rend PASS.

### T3 — `concevoir` et `image` refusent PASS sans leurs livrables

Sur un agent qui sort en 0, `scripts/agent-tiers.mjs:410` retire de la liste à contrôler les livrables déclarés absents, puis rend PASS si le reste passe. Un agent qui n'écrit rien obtient PASS. `SKILL.md:127` promet l'inverse. Le geste `image` ne vérifie jamais le fichier demandé.

Correction : un livrable déclaré manquant rend FAIL, ou PARTIEL si d'autres sont exploitables. Pour `image`, le lanceur vérifie la présence, la signature PNG et lit les dimensions dans l'en-tête. Mesure : 4 fixtures (aucun fichier, fichier vide, texte nommé .png, PNG valide).

### T4 — Le contrôle des extraits juge l'extrait entier et dégrade le verdict

`scripts/agent-tiers.mjs:792` accepte un extrait dès qu'un passage entre « » de 4 caractères se retrouve : une citation inventée autour de « node » passe. Un extrait sans fichier ni ligne devient « non vérifiable » sans conséquence (ligne 786). Le verdict reste PASS même quand aucun extrait ne se retrouve (ligne 425).

Correction : comparer l'extrait entier, ses fragments séparés par « … » dans l'ordre ; tester fichier et ligne explicites avant la recherche générique. Rendre PARTIEL au-delà de 20 % d'extraits introuvables ou non vérifiables. Mesure : un extrait composite rejeté, 3 introuvables sur 3 donnent PARTIEL.

### T5 — Un plantage du banc de chargement n'est plus un PASS

`scripts/charger-page.py:63-66` entoure `page.goto` d'un `try`/`finally` sans `except`. Une page qui boucle ou dépasse 20 s fait sortir Python sans JSON. Le lanceur classe alors le chargement « non vérifié », interrompt le contrôle des pages suivantes (ligne 581) et rend PASS.

Correction : attraper l'exception, la rendre comme erreur de chargement, ne s'arrêter que sur prérequis absent (code 3). Mesure : faux banc qui plante sans JSON, attendu PARTIEL et seconde page contrôlée.

### T6 — La porte des noms refuse l'envoi sur panne technique

`controlerNoms` (`scripts/agent-tiers.mjs:508-551`) rend NON_VERIFIE et laisse partir l'envoi quand la porte manque, quand git échoue ou quand sa sortie est illisible. Les fichiers binaires et ceux de plus de 5 Mo ne sont pas lus, et le verdict reste PASS.

Le cas « table absente du poste » est un choix documenté : il permet au Trio de servir sur un poste sans canal confidentiel. La correction le garde, en le rendant visible, et ferme le reste. Panne de la porte, de git ou sortie illisible : REFUS. Fichiers non lus : verdict `PARTIEL` qui les compte. Le texte final, règles jointes comprises, passe la porte au lieu de la seule consigne de l'appelant (ligne 257 contre 305). Mesure : 3 fixtures rouges, une par panne.

### T7 — Une relance de tranche ne détruit plus le transcript acquis

`scripts/transcrire-reunion.mjs:165` efface le transcript d'une tranche avant le nouvel appel. Si l'appel échoue, le transcript PARTIEL d'origine est perdu. La ligne 139 écrit aussi `reunion.json` avant la garde des contextes de la ligne 155 : une reprise lancée avec le contexte d'un autre client corrompt ce fichier avant d'échouer.

Correction : chaque essai écrit dans son propre fichier, promu après validation ; `reunion.json` s'écrit après la garde. Mesure : PASS initial, puis relance simulée en échec, l'ancien transcript reste lisible.

### T8 — Le Trio arbitre à l'aveugle et trace ses écarts

`SKILL.md:227` cite le biais relevé par Gemini le 23/11/2026 : « un juge Claude notait seul Claude face aux 2 autres modèles ». La doctrine ne le corrige pas. En conception, Claude connaît l'auteur de chaque variante et tranche seul faute de skill appelant. En relecture, il retient ou écarte les défauts sans trace.

Correction : les variantes se présentent sous les étiquettes A, B, C, révélées après notation. Un tableau d'arbitrage trace les défauts graves et majeurs : source, retenu ou écarté, preuve. Le contrôle des extraits s'applique aussi à la réponse de Claude. Un défaut grave écarté par Claude remonte au porteur. Les 3 membres ont fait ce constat ; Codex et Gemini le jugent grave, Claude aussi.

### T9 — La consigne passe par un fichier, plus par la ligne de commande

Toute la consigne assemblée part en argument (`scripts/agent-tiers.mjs:317` pour Codex, 326 pour Antigravity). Windows refuse une ligne de commande de plus de 32 767 caractères. Le lanceur ne recopie alors que la sortie d'erreur de l'agent, vide, et jamais `r.error` (ligne 367) : l'échec reste sans cause.

Correction : écrire la consigne dans un fichier réservé du dossier jetable et passer une invite courte qui la nomme ; recopier `r.error` dans la sortie. Mesure : une consigne de 40 000 caractères aboutit.

## Détail des propositions majeures

- T10 — Le motif de `oracles/hook-lexique.mjs:50` exclut « Trio » suivi de « d' ». La sonde : « Demande au Trio d'améliorer ce document » ne déclenche pas, « Trio gagnant pour le lancement » déclenche. Une demande qui nomme Codex et Gemini sans dire « Trio », cause de TF-2907, ne déclenche rien non plus. Correction : exclure les seules locutions (« trio de », « trio d'options »), ajouter une règle quand Codex et Gemini sont nommés ensemble hors API ; 10 phrases vertes et 10 rouges en recette.
- T11 — `controlerTranscript` (`scripts/agent-tiers.mjs:454-479`) accepte un tour sans texte ni locuteur. Selon la sonde de Codex, un seul tour à 18:00 donne 96 % de couverture pour 1 125 s. `secondes()` de `scripts/assembler.py:45-52` lit « 05:10.500 » comme 5 h 18 min et compresse toute la tranche. Correction : un validateur commun aux deux scripts, texte et locuteur obligatoires, motif d'horodatage strict.
- T12 — `--pseudonymes` existe dans le lanceur (TF-3135) et `SKILL.md` ne le nomme nulle part ; sa ligne 192 prescrit encore le remplacement à la main. La frontière de mot traite « _ » comme une lettre : `client_Acme_v2` échappe au remplacement et au contrôle des résidus (ligne 628). Le remplacement efface les originaux avant d'écrire les cibles (ligne 690), et la table de correspondance s'écrit avant la porte des noms (ligne 252). Correction : documenter l'option, frontière sans « _ », écriture en 2 temps sur une copie, table écrite après la porte.
- T13 — `SKILL.md:117` laisse Claude copier, lancer en parallèle, attendre, relancer et fusionner à chaque demande, à la main. Une commande `agent-tiers.mjs trio relire|concevoir --entree <dossier>` ferait copie par agent, pseudonymisation, lancement parallèle, une relance automatique sur JSON vide, nettoyage et sortie fusionnée avec la matrice « vu par 1, 2 ou 3 ». Codex demande qu'elle soit reprenable après interruption, ce qui répond aussi à TF-2642.
- T14 — Aucun geste n'est consigné : la table des durées de `SKILL.md:218` repose sur 1 essai par case. Un journal `~/.digit-ai/agents-tiers-journal.jsonl` (geste, agent, modèle, durée, verdict, extraits vérifiés, constats retenus par Claude) donnerait le taux de constats retenus par membre, sans aucun contenu client.
- T15 — « Connecté » veut dire qu'un fichier existe (`scripts/agent-tiers.mjs:142-143`). Une session expirée ou une connexion par clé d'API payante passe pour prête. Codex installé hors du chemin npm par défaut passe pour absent. Correction : recherche dans le PATH en repli, `etat --verifier` borné à 60 s qui refuse une clé d'API, date du dernier geste réussi gardée en cache.
- T16 — Antigravity reçoit `command(*)` pour `image` et `transcrire`, qui n'en ont pas besoin (ligne 324). L'en-tête du lanceur dit que son bac à sable « ne confine pas l'écriture » (lignes 9-10), `SKILL.md:328` dit l'inverse pour le même essai A-6. Correction : commandes pour `concevoir` seul, essai A-6 rejoué en banc, les 2 textes alignés sur sa mesure.
- T17 — En relecture, Antigravity ne peut lancer aucune commande, donc ne peut pas lister le dossier. Le lanceur connaît la liste (`lister`, ligne 333) : l'ajouter à la consigne, avec taille et nombre de lignes, met Gemini à parité avec Codex et retire une cause de TF-2915.
- T18 — `references/regles-jugees-concevoir.md` se tient à la main et a déjà dérivé 2 fois (TF-2908, TF-3186). Correction : le dériver des oracles en recette, et jouer `render_page.py` et `run-oracles-design.mjs` côté pilote dans le lanceur plutôt que de les demander aux agents, ce qui retire aussi la cause de TF-2856.
- T19 — `scripts/agent-tiers.mjs:88` écrit les modèles en dur, absents de `references/MODELES-EN-SERVICE.json` : la loi transverse 4 veut une donnée datée. L'effort est `high` pour tous les gestes (ligne 263). Correction : modèles lus au référentiel ; effort `medium` pour `image` et `transcrire`, à mesurer avant bascule.
- T20 — `opt()` (ligne 119) ignore toute option inconnue : `--pseudo` au lieu de `--pseudonymes` lance le geste sans la protection. Correction : `util.parseArgs` en mode strict, refus en code 2.
- T21 — Le délai coupe le processus lancé (ligne 337) ; sous Windows, le binaire que lance `codex.js` peut survivre, famille de TF-3094. Non mesuré. Correction : lancement asynchrone et `taskkill /T /F` au délai.
- T22 — `fichiers_ecrits` d'une relecture n'entre pas dans le verdict (ligne 349), alors que le bac à sable d'Antigravity laisse écrire sous %TEMP%, où vivent souvent les dossiers jetables. Correction : avertissement, et FAIL si une empreinte d'entrée a changé.
- T23 — Une enveloppe JSON d'Antigravity illisible garde le statut « ok » (ligne 342) : sans `--json`, le geste rend PASS. Correction : valider l'enveloppe avant tout, erreur de protocole distincte.
- T24 — `transcrire-reunion.mjs` enchaîne les tranches une à une (ligne 161) : 9 h 36 d'audio font environ 31 tranches et 2 à 4 heures. Correction : `--parallele 2`, à mesurer d'abord sur le quota ; réutiliser à la reprise les tranches intactes au lieu de tout redécouper ; option de chevauchement de 10 s entre tranches.
- T25 — `scripts/charger-page.py:63` ouvre une page produite par un modèle tiers dans le Chromium du poste et ne bloque que HTTP et HTTPS. Correction : profil vierge, réseau coupé, lecture limitée aux fichiers du livrable. Non mesuré.

## Propositions mineures

- T26 — `SKILL.md` pèse 28 Ko et 331 lignes, dont 7 paragraphes de récits d'incidents chargés à chaque appel. Les garder dans `references/historique.md`, ne laisser qu'une table « verdict, cause, geste de Claude ». L'en-tête du lanceur (ligne 3), l'annonce (ligne 160) et la procédure d'installation parlent encore de 3 gestes.
- T27 — Les sorties de `transcrire-reunion.mjs` recopient titre, participants et 120 caractères du contexte (ligne 140), même sur refus de la porte des noms. Rendre une empreinte et les numéros de tranche.
- T28 — `SKILL.md:70` impose une version corrigée dans le même tour, même quand le porteur ne demande qu'une liste de constats. La condition du mandat se dit.
- T29 — `references/installer-codex-et-gemini.md:9` interdit toute API payante hors Claude ; `SKILL.md` admet une exception après FAIL mesuré et accord sur la dépense. Une seule formulation.
- T30 — Le contrôle de transcription mesure la structure, pas la fidélité. Un petit corpus annoté à l'écoute, avec fin silencieuse et parole aux frontières, donnerait omissions, erreurs de mots et de locuteur.

## Constats écartés

- Codex demande une autorisation par fichier audio avant tout envoi de voix à Google. Écarté : le porteur a déjà choisi la voie de l'abonnement Gemini pour la transcription le 05/12/2026 (RP-231), après une transcription par API faite sans son accord. Rouvrir ce choix revient au porteur, et rien dans les incidents ne le demande.
- Codex juge grave le contrôle de la consigne avant l'ajout des règles jointes. Ramené dans T6 : le texte ajouté est un fichier fixe du skill et un texte du lanceur, sans donnée client.

## Désaccords entre les membres

Codex et Gemini notent le Trio 61 et 62 sur 100. Ils s'accordent sur l'essentiel et divergent sur 2 points. Codex insiste sur la confidentialité des données sources (voix, journaux, isolation du navigateur) ; Gemini sur la fiabilité des verdicts et sur sa propre cécité en lecture seule. Claude a été le seul à relever l'arbre de processus, la relecture qui écrit et les modèles écrits en dur ; ce sont 3 constats non mesurés ou de moindre gravité.

Les 2 tiers ont dit quand un constat les concernait. Gemini reconnaît être à l'origine de la citation recomposée de TF-3098 et réclame l'inventaire des fichiers pour lui-même ; Codex rappelle ses 2 JSON vides de TF-3047 et TF-3053.

## Ce qui tient

- Les gardes de construction : refus d'un dossier sous git, aucun drapeau qui lève un bac à sable, entrée standard fermée (`scripts/agent-tiers.mjs:190-193`, 328-329, 337).
- « Configuré ou rien » : un agent absent laisse Claude travailler sans erreur (`scripts/agent-tiers.mjs:149-185`).
- La recette de 89 cas, nourrie des 16 incidents, sans aucun appel réel.
- Le rappel d'outil propre à chaque agent, posé en dernier, et le PARTIEL qui garde les livrables écrits avant un délai.
- Le compte des livrables avant le premier fichier (`SKILL.md:86-92`) et la version corrigée sous nouvel indice.

## Suite proposée

Les corrections T1 à T7, T9 à T12, T16, T17, T20 et T22 à T23 sont des corrections de code dans `digit-ai-forge-agents`, chacune avec sa fixture rouge et verte. Elles relèvent du mandat permanent d'écriture des forges et tiennent dans une campagne. T8, T13, T14, T18 et T24 changent la façon de travailler du Trio : elles demandent une conception avant le code. T21, T25 et T30 demandent d'abord une mesure.
