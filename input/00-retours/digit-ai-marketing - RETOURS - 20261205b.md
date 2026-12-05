# Retours forges — digit-ai-marketing — 20261205b

- **Contexte** : une session du produit transcrit 4 enregistrements Plaud de deux séances clients, fait concevoir un gabarit de compte rendu Word par Claude, Codex et Gemini, puis rédige 2 comptes rendus relus à l'aveugle par Codex et Gemini.
- **Références ledger** : `forge\ledger.jsonl` seq 1148 et seq 1149 (entrées `type: retour`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 4 relectures tierces lancées, 1 rendue PASS sans lecture ; 3 documents Word rendus hors de `digit-ai-docx`, par un script du run. Ce lot remonte 2 retours, tirés de 2 entrées du ledger, au pilot.

---

## Délégation et rendu Word (`digit-ai-forge-agents`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-229 | Nouvelle occurrence de TF-3047 : `relire` chez Codex, sous une consigne qui interdit les commandes, rend PASS sur un JSON sans lecture. | 05/12/2026, compte rendu du 02/12 : 32 s, `{"defauts":[],"verdict":null,"erreur":"…sans exécuter de commande."}` classé PASS. Relancé avec les commandes de lecture permises : 325 s, 3 défauts graves et 18 majeurs, dont 2 graves confirmés au transcript. | Celle de TF-3047, décidée le 05/12/2026 (lot fa2). Ajouter à sa recette ce cas : un JSON qui porte une clé `erreur` et un verdict nul rend FAIL. |
| RP-230 | `digit-ai-docx` ne rend pas un compte rendu à la marque : ni marges réglables, ni en-tête ou pied avec logo et pagination « page x / y », ni aplat de cellule ou encadré. Le gabarit `gd-compte-rendu` n'existe qu'en md et html. | Demande du porteur du 05/12/2026 : un gabarit de compte rendu Word « au format Digit-AI avec bords étroits ». Rendu fait par `forge\oracles\cr-plaud-20261205a\rendre_cr.py` (python-docx) : oracle-docx PASS, 3 documents. Le plan JSON de `rendre-docx.mjs` ne porte que titre, sections, paragraphes, puces et tableaux. | Ouvrir au plan JSON `page.marges`, `entete` et `pied` (logo, texte, champs PAGE et NUMPAGES), l'aplat d'une cellule et un encadré ; ajouter le format docx à `gd-compte-rendu`. Recette : rendre le contenu `gabarit.json` du run et retrouver marges de 12,7 mm, logo et pagination dans le PDF exporté. |

## Rattachement

Registre interrogé le 05/12/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-229 | `grep -ci "agent-tiers" todo/TODO.jsonl` → 7 ligne(s) trouvée(s) | 7 | TF-3047 (même défaut, décidé le 05/12/2026) ; TF-2915 (consigne sans commande pour Antigravity) |
| RP-230 | `grep -ci "docx" todo/TODO.jsonl` → 32 ligne(s) trouvée(s) | 32 | TF-1027 (rendu DOCX), TF-2032 (PDF à trame), TF-2369 (D4) ; aucun item ne traite marges, en-tête ou pied à la marque |

## Remarques restées au produit

- Plaud n'avait produit aucun transcript pour les 4 enregistrements ; la transcription est passée par l'API Gemini de la clé du pilot, décision consignée au ledger seq 1147. Généralisable : non, c'est un choix de voie de ce run.

## Retours sur les documents produits

- Le contrat de `gd-compte-rendu` (cadre, décisions, actions, points ouverts) a tenu sur 2 comptes rendus réels. Ajouts retenus par le Trio : « L'essentiel » en tête, actions avant décisions, « Points à confirmer » avec repère audio et personne qui confirme.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La relecture aveugle par Codex et Gemini a trouvé des défauts graves réels sur les 2 comptes rendus : 7 corrigés après recompte au transcript.

## Ordre recommandé

RP-229 d'abord, il complète une correction en cours ; RP-230 ensuite, une extension du plan JSON.

## La règle qui aurait évité le retour

- `relecteur-tiers-sans-consigne-d-outil` : une consigne de relecture dit à chaque agent par quel outil il lit.
- `type-livrable-sans-voie-de-production` : un type de livrable au registre a un rendu outillé dans chacun de ses formats.
