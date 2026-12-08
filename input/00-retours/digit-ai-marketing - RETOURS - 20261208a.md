# Retours forges — digit-ai-marketing — 20261208a

- **Contexte** : production de la formation « Les standards de Claude Code » (support, guide du participant, fiche du formateur) et de l'exercice A par 2 agents lancés en parallèle, sur les décisions D-269 (a) et D-268 (a) du porteur.
- **Références ledger** : `forge\ledger.jsonl` seq 1292, 1293, 1294, 1295 et 1296 (entrées `type: retour`), conflit de règles seq 1297, réponse du porteur seq 1289.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 5 retours tirés de 5 entrées du ledger ; 1 forme qui rend un PPTX illisible par PowerPoint jugée PASS par `oracle-pptx` ; 61 balises de paragraphe parasites retirées par une post-passe ; 1 contraste mesuré 1,00:1 sur le PPTX contre 4,24:1 sur le PDF ; 7 radicaux réindexés après un échec R-4.

---

## Skill digit-ai-pptx (`digit-ai-forge-agents`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-246 | La constante `FOLDED_CORNER` de pptxgenjs 4.0.1 écrit `prst="folderCorner"`, une forme que PowerPoint ne connaît pas : il refuse d'ouvrir tout le fichier, et `oracle-pptx` juge ce fichier PASS. | 08/12/2026, deck des standards de Claude Code, passe de l'agent constructeur (ledger seq 1292). | Une règle d'`oracle-pptx` qui refuse toute géométrie prédéfinie hors de la liste OOXML, et un garde dans les générateurs du skill qui interdit `FOLDED_CORNER`. Recette : un PPTX portant `folderCorner` sort FAIL. |
| RP-247 | pptxgenjs écrit un `<a:pPr>` à chaque passage de texte au milieu d'un paragraphe, ce qui casse l'alignement et l'interligne hérités. | 08/12/2026 : la post-passe `finir-deck.py` du deck des standards en a retiré 61 (ledger seq 1293). | Intégrer cette post-passe au skill, ou une règle d'oracle qui compte les `<a:pPr>` hors du premier passage d'un paragraphe. Recette : un deck à paragraphes mixtes sort sans `<a:pPr>` intermédiaire. |

## Forge-design (`digit-ai-forge-design`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-248 | DP2 de `run-oracles-design` lit la couleur d'un aplat PPTX sans sa transparence, et mesure un contraste faux. | 08/12/2026 : 1,00:1 mesuré sur le PPTX du deck des standards quand son PDF montre 4,24:1 pour le même bandeau (ledger seq 1294). | Composer l'aplat avec sa transparence sur le fond de la diapositive avant le calcul. Recette : un bandeau à 20 % de transparence donne sur le PPTX le contraste mesuré sur le PDF, à 0,1 près. |

## Pilot (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-249 | EC-7 d'`oracle-ecriture` et S5 de la charte cherchent le lexique du destinataire depuis le dossier de lancement : lancés hors de la racine du produit, ils répondent « aucun lexique » et passent. | 08/12/2026, relevé par l'agent du support en lançant les oracles depuis son dossier de travail (ledger seq 1295). | Résoudre le lexique depuis le fichier jugé, en remontant jusqu'au produit, et sortir SKIP quand aucun produit n'est trouvé. Recette : le même fichier donne le même verdict lancé de 2 dossiers. |
| RP-250 | Une consigne d'agent peut imposer des noms datés sans indice réservé : 2 agents parallèles ont reçu l'indice « a » du jour, déjà pris dans le dossier, et R-4 a échoué à leur retour. | 08/12/2026 : 7 radicaux réindexés par `allouer-indice.mjs --reserver`, et le support reconstruit (ledger seq 1296 et 1297). | Le contrat d'agent de campagne exige que tout nom de livrable imposé par une consigne porte un indice réservé par `allouer-indice --reserver` avant le lancement ; la relecture d'intention de la consigne le vérifie. Recette : une consigne qui impose un nom daté sans réservation est relevée avant le lancement. |

## Rattachement

Registre interrogé le 08/12/2026, dans `C:\dev\_stable\stable-20261203a\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-246 | `grep -c "folderCorner\|FOLDED_CORNER" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) | 0 | aucun |
| RP-247 | `grep -c "a:pPr" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) | 0 | aucun |
| RP-248 | `grep -c "transparence" todo/TODO.jsonl` → 32 ligne(s) trouvée(s) | 32 | aucune ligne ne cite DP2 avec la transparence d'un aplat |
| RP-249 | `grep -c "lexique" todo/TODO.jsonl` → 98 ligne(s) trouvée(s) | 98 | aucune ligne ne lie EC-7 au dossier de lancement |
| RP-250 | `grep -c "allouer-indice" todo/TODO.jsonl` → 39 ligne(s) trouvée(s) | 39 | aucune ligne ne vise un nom imposé par une consigne d'agent |

## Remarques restées au produit

- Le chemin d'avancement par défaut du contrat d'agent sortait du scratchpad imposé par la consigne : l'agent a suivi la consigne, sans défaut de forge démontré. Généralisable : non.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot dans ce lot. Le support sort de la chaîne `forge\oracles\deck-standards-claude-code-20261208a\`, reprise du deck du 06/12/2026.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `oracle-programme-formation` a tenu les 3 pièces d'une même source : 40 minutes recalculées, aucune réponse du contrôle dans le guide du participant.
- `allouer-indice.mjs --reserver` a rendu 7 lettres libres en une passe, réservées au registre des sessions.

## Ordre recommandé

RP-246, qui laisse passer un fichier illisible ; puis RP-250 ; puis RP-249, RP-248 et RP-247.

## La règle qui aurait évité le retour

- `forme-pptx-hors-ooxml` : une géométrie inconnue de PowerPoint fait échouer l'oracle du PPTX.
- `nom-impose-sans-reservation` : un nom de livrable daté imposé à un agent porte un indice réservé.
- `contraste-sans-transparence` : un oracle de contraste compose l'aplat avec sa transparence avant le calcul.
- `lexique-resolu-par-le-dossier-de-lancement` : un oracle lexical trouve le lexique depuis le fichier jugé.
