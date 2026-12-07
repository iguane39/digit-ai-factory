# Retours forges — digit-ai-marketing — 20261207c

- **Contexte** : proposition d'un deuxième exercice Claude Code après l'exercice Claude Code et Railway ; la première proposition, jugée « pas terrible » par le porteur, est remplacée par 3 exercices distincts.
- **Références ledger** : `forge\ledger.jsonl` seq 1273 (entrée `type: retour`), réponse du porteur seq 1272.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 1 retour tiré de 1 entrée du ledger ; 1 tour de plus demandé par le porteur ; 1 proposition jugée « sert » par la relecture d'intention puis refusée par le porteur ; 0 fonction de Claude Code nouvelle dans la première proposition, au moins 4 par exercice dans la seconde.

---

## Pilot (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-245 | Une proposition d'exercice de suite n'est jugée sur rien qui la rapporte à l'exercice précédent : la relecture d'intention a dit « sert » sur une proposition qui n'ajoutait aucune capacité de l'outil, et une demande « propose des contenus » a rendu une seule option développée. | 07/12/2026 : première proposition, un traitement de tableur sans skill, hook, sous-agent ni automatisation ; restitution « Relecture d'intention : sert », `--prejuger` affichable ; le porteur : « Pas terrible. Propose 3 exercices différents, qui permettent d'aller plus loin avec Claude Code » (ledger seq 1272 et 1273). | Pour une suite de formation, la doctrine des formations du pilot demande un tableau « acquis de l'exercice précédent, ajouté ici », et la relecture d'intention vérifie qu'il n'est pas vide ; une demande de proposition rend au moins 2 options distinctes et développées. Recette : une proposition de suite sans capacité ajoutée est relevée avant l'affichage. |

## Rattachement

Registre interrogé le 07/12/2026, dans `C:\dev\_stable\stable-20261203a\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-245 | `grep -c "exercice" todo/TODO.jsonl` → 14 ligne(s) trouvée(s) | 14 | TF-2315, TF-2316 et TF-2606 traitent des pièces et des exemples d'une formation ; aucun ne juge la progression d'un exercice de suite |

## Remarques restées au produit

- Le choix du sujet de la première proposition, un tableur des fonctions support, est un jugement de la session : non généralisable.
- Seconde occurrence de RP-244 (lot 20261207b) : le retour seq 1273, écrit pour lever FRICTIONS, a de nouveau déclenché l'obligation de lot.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot dans ce lot. Les 2 notes de proposition sont des Markdown écrits en session, jugés par `check_markdown.py`.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `renommer-livrable.mjs` a rangé la proposition remplacée sous `old\` avec sa trace, et le ledger a gardé la réponse du porteur qui retire D-266 et D-267.

## Ordre recommandé

RP-245 seul.

## La règle qui aurait évité le retour

- `suite-de-formation-sans-progression` : un exercice de suite nomme les capacités qu'il ajoute au précédent, et une proposition offre plusieurs options développées.
