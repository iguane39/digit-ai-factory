# Retours forges — Produit-81 — 20261217a

- **Contexte** : autre (rédaction de la procédure de rotation des secrets, hors run)
- **Références hors run** : `forge/hors-run.jsonl` seq 7 ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

## pilot (`digit-ai-factory`)

Pour écrire une procédure de rotation sans valeurs, la session a dû lire la structure d'un document Markdown qui porte les secrets (valeurs avant et après rotation). Aucune voie masquée ne couvre ce cas.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| R1 | majeur | générique | Le 17/12/2026, la lecture du document de remédiation (Markdown, 254 lignes) n'a été arrêtée par aucun hook : le garde `fichiers-env` (D-106 (b)) ne vise que `.env`, `local.settings*.json`, `appsettings*.json`, `web.config`. Le masquage écrit par la session (expression régulière sur les jetons de 16 caractères et plus mêlant chiffres, majuscules et minuscules) a laissé passer des mots de passe à signes, une valeur coupée par un signe et une valeur neuve pas encore posée : elles sont dans la transcription. Preuve : `forge/hors-run.jsonl` seq 7. | Étendre `env-masque.mjs` aux tableaux et blocs de code Markdown (masquer toute cellule ou tout segment entre accents graves d'une ligne qui nomme une valeur), et faire garder par `fichiers-env` la lecture des documents dont le nom ou l'en-tête dit « secrets ». |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Deux valeurs neuves (compte Power BI, mot de passe SQL de Qualification) vues dans la transcription avant d'être posées | Le porteur est prévenu : tirer de nouvelles valeurs avant la rotation | oui | Remonté ci-dessus (R1) |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- Le garde `fichiers-env` a bien arrêté, le 15/12/2026, la lecture de `web.config` et proposé sa voie masquée.

## Ordre recommandé

R1 seul.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Classe proposée : `document-de-secrets-lu-sans-voie-masquee`, famille `secret-hors-perimetre`, libellé « Un document de secrets autre qu'un fichier de configuration (Markdown, notes de remédiation) se lit sans voie masquée ni garde : un masquage improvisé laisse passer des valeurs dans la transcription. »
