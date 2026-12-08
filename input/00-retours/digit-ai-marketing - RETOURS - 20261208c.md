# Retours forges — digit-ai-marketing — 20261208c

- **Contexte** : rectification du lot 20261208b, remis le 08/12/2026 avec un tableau de rattachement écrit avant la mesure. Les commandes rejouées rendent d'autres comptes, et RP-253 double un item déjà au registre.
- **Références ledger** : `forge\ledger.jsonl` seq 1308 (entrée `type: rectification_retour`, sur le retour seq 1307), retours seq 1305 et 1306.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 3 comptes de rattachement faux sur 3 dans le lot 20261208b ; 1 retour sur 3 en doublon d'un item candidat.

---

## Pilot (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-254 | `oracle-lot.mjs` accepte un tableau de rattachement dont les comptes ne sortent pas de la commande citée : le lot 20261208b a été remis avec 3 comptes faux sur 3. | 08/12/2026 : `grep -c "lecteurs_executants"` rend 1 et non 3 ; `grep -c "profil isol"` rend 1 et non 0 ; `grep -c "TF-2663"` rend 6 et non 4, dont TF-3008 qui couvre RP-253 (ledger seq 1308). | Que `oracle-lot.mjs` rejoue chaque commande de rattachement sur le registre du pilot et compare le compte écrit. Recette : un compte faux fait échouer le lot avant la remise. |

## Rattachement

Registre interrogé le 08/12/2026, dans `C:\dev\_stable\stable-20261203a\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-251 | `grep -c "lecteurs_executants" todo/TODO.jsonl` → 1 ligne(s) trouvée(s) | 1 | TF-1886, corrigé, ne vise pas le métier de formateur |
| RP-252 | `grep -c "profil isol" todo/TODO.jsonl` → 1 ligne(s) trouvée(s) | 1 | TF-1284 traite d'un profil d'outil d'authentification, sans rapport avec une mesure par `claude -p` |
| RP-253 | `grep -c "TF-2663" todo/TODO.jsonl` → 6 ligne(s) trouvée(s) | 6 | TF-3008, candidat, couvre déjà ce retour : RP-253 est un doublon |
| RP-254 | `grep -c "rattachement" todo/TODO.jsonl` → 60 ligne(s) trouvée(s) | 60 | TF-0911, corrigé, pose le rattachement ; aucune ligne relevée ne fait rejouer la commande par le juge du lot |

## Remarques restées au produit

- Les 4 comptes de ce tableau ont été rejoués avant la remise. Généralisable : non.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot dans ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le registre du pilot a permis de voir le doublon de RP-253 en une commande.

## Ordre recommandé

RP-254 seul ; RP-253 se ferme sur TF-3008.

## La règle qui aurait évité le retour

- `rattachement-non-rejoue` : un compte de rattachement écrit dans un lot sort de la commande qu'il cite, rejouée par le juge du lot.
