# Retours forges — digit-ai-marketing — 20261205c

- **Contexte** : le porteur demande pourquoi la session a transcrit ses enregistrements par l'API Gemini, alors que ses comptes Codex et Google sont connectés.
- **Références ledger** : `forge\ledger.jsonl` seq 1152 (entrée `type: retour`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 9 h 36 d'audio transcrites par l'API Gemini, environ 2 $ engagés sans accord, 0 essai de la voie par abonnement. Ce lot remonte 1 retour, tiré de 1 entrée du ledger, au pilot.

---

## Délégation aux modèles tiers (`digit-ai-forge-agents`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-231 | `delegue-a-codex-et-gemini` n'ouvre que 3 gestes (relire, concevoir, image) : aucune transcription d'audio sur l'abonnement du porteur. La session est passée à la clé API du pilot sans essayer Antigravity. | 05/12/2026 : 4 enregistrements Plaud, 33 tranches transcrites par `generateContent` (gemini-3.8-flash), 870 000 jetons en entrée, 281 000 en sortie. Question du porteur : « Pourquoi tu utilises les APIs alors que j'ai mes comptes Google & Codex connectés ? » | Mesurer d'abord si Antigravity transcrit un fichier audio de 18 min ; si oui, ajouter un geste `transcrire` au lanceur ; dans tous les cas, écrire au skill qu'une clé API ne sert qu'après refus mesuré de l'abonnement et accord du porteur sur la dépense. |

## Rattachement

Registre interrogé le 05/12/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-231 | `grep -ci "plaud\|whisper" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) | 0 | aucun item sur la transcription d'audio |

## Remarques restées au produit

- La règle « abonnement avant API » est notée dans la mémoire de session du produit. Généralisable : oui, d'où RP-231.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce tour : le tour répond à une question.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Les gestes concevoir et relire du Trio sont bien passés par les abonnements, sans clé API.

## Ordre recommandé

RP-231 seul : la mesure d'Antigravity d'abord, le geste ensuite.

## La règle qui aurait évité le retour

- `type-livrable-sans-voie-de-production` : un geste qu'un modèle tiers sait faire a une voie outillée sur l'abonnement du porteur avant toute clé API.
