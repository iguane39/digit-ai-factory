# Retours forges — digit-ai-marketing — 20261205d

- **Contexte** : sur décision du porteur (D-238, option a), la session a testé la transcription d'un extrait audio par Gemini sur l'abonnement du porteur, par Antigravity, au lieu de l'API payée ce matin.
- **Références ledger** : `forge\ledger.jsonl` seq 1157 (entrée `type: retour`), mesure au seq 1156.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 1 extrait de 18 min 45 s transcrit en 503 s sur abonnement ; 88,4 % des mots du transcript API retrouvés en séquence. Ce lot remonte 1 retour, tiré de 1 entrée du ledger, au pilot.

---

## Délégation aux modèles tiers (`digit-ai-forge-agents`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-232 | Complément mesuré de RP-231 (lot 20261205c) : Antigravity transcrit un fichier audio sur l'abonnement du porteur. Le seul moyen de le lui demander est de détourner le geste `concevoir`, qui joint à la consigne les règles de maquette HTML. | 05/12/2026, MP3 de 4 500 036 octets (18 min 45 s) de l'atelier du 02/12 : `agent-tiers.mjs concevoir --agent antigravity --livrables transcript.json`, PASS en 503 s, 111 tours, 3 229 mots, dernier horodatage 18:44. Transcript API du même extrait : 100 tours, 3 343 mots, 18:44. Mots communs en séquence (difflib) : 2 955, soit 88,4 % du transcript API. | Ajouter au lanceur un geste `transcrire` (entrée audio, sortie JSON de tours horodatés), sans les règles de maquette ; découper l'audio en tranches d'au plus 20 min ; écrire au skill que la transcription passe par l'abonnement avant toute clé API. Recette : rejouer cet extrait et retrouver au moins 85 % des mots du transcript de référence. |

## Rattachement

Registre interrogé le 05/12/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-232 | `grep -ci "plaud\|whisper" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) | 0 | aucun item ; RP-231 du lot 20261205c, encore au sas, porte le même sujet |

## Remarques restées au produit

- La règle « abonnement avant API » de la mémoire de session est complétée par la mesure. Généralisable : oui, d'où RP-232.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce tour : le tour mesure une voie de transcription.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le geste `concevoir` d'Antigravity a tenu un livrable non HTML : contrôle des emplacements PASS, aucun fichier parasite écrit.

## Ordre recommandé

RP-232 avec RP-231, dans le même item : la mesure fonde le geste.

## La règle qui aurait évité le retour

- `type-livrable-sans-voie-de-production` : un geste qu'un modèle tiers sait faire a une voie outillée sur l'abonnement du porteur avant toute clé API.
