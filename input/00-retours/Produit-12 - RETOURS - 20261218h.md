# Retours forges — Produit-12 — 20261218h

> Annoté par le pilot le 23/12/2026 (D-247 (a), appliquée à sa récidive) : les noms de tiers du cabinet servi par le produit (correspondants, sociétés, propriétaires, locataire, gestionnaire, adresse de boîte) sont remplacés par leur rôle ; le dépôt du pilot est public.

- **Contexte** : run Produit-12-20260906a — question du porteur du 18/12/2026 : la restitution de sa conversation précédente posait les décisions D-300 à D-305, et la zone de saisie de Claude Code ne proposait pas la réponse recommandée, alors qu'elle le fait dans d'autres conversations
- **Références ledger** : `forge\ledger.jsonl` seq 871 (1 retour, destinataire pilot)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-18

---

La restitution de la session du produit close à 13:47 UTC se terminait bien par « Réponse recommandée : 300a 301a 302a 303a 304a 305a », et la zone de saisie n'a rien proposé. Le texte grisé de Claude Code n'est pas une copie de cette ligne : un appel au modèle le prédit après chaque réponse, et la documentation de Claude Code liste des cas où cet appel est sauté. La règle S175 du pilot présente pourtant la reprise comme acquise. Au poste, `CLAUDE_CODE_ENABLE_PROMPT_SUGGESTION=true` lève la pause liée au quota ; les autres cas restent hors de portée d'un réglage. Le retour va au pilot.

## pilot (`digit-ai-factory`)

Le pilot a rendu la ligne « Réponse recommandée » obligatoire le 30/11/2026 (TF-2928) en promettant sa reprise dans la zone de saisie ; la promesse dépend d'une prédiction que l'outil hôte peut sauter.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-70 | mineur | générique | La restitution de la session 8913cb2e du produit (transcription locale, dernier message de 16 883 caractères, 13:47 UTC) se clôt par « Réponse recommandée : 300a 301a 302a 303a 304a 305a » ; la zone de saisie n'a rien proposé (capture du porteur, 18/12/2026). La page [Prompt suggestions](https://code.claude.com/docs/en/interactive-mode.md#prompt-suggestions) de Claude Code, lue le 18/12/2026, dit que la suggestion est sautée avec un cache froid, dans certaines sessions après le premier tour, après une erreur, en mode plan, près de la limite du quota et après des suggestions ignorées à la suite. Aucun hook documenté ne fixe son texte. Les journaux de l'extension VS Code n'en tracent rien : 0 ligne « suggest » dans 6 fenêtres. Le relevé d'ouverture (`oracles/hook-ouverture.mjs`) écrit pourtant que la ligne est « reprise par Claude Code dans la zone de saisie ». | règle qui aurait évité le retour : S175 elle-même (`gabarits/RESTITUTION.md`, TF-2928), à corriger sur 3 points : écrire que la reprise est probable et non garantie ; faire poser au poste `CLAUDE_CODE_ENABLE_PROMPT_SUGGESTION=true` par le bootstrap ; étudier un repli déterministe que le porteur déclenche lui-même, compatible avec sa préférence du 26/10 qui exige la lettre de chaque décision |

## Rattachement

Registre interrogé le 18/12/2026 : `grep -c "S175\|suggestion\|zone de saisie" todo/TODO.jsonl` → 6 ligne(s) trouvée(s).
Items recoupés : TF-2928 (création de la ligne « Réponse recommandée », corrigé le 30/11/2026) ; TF-2936 (actions renumérotées d'une restitution à l'autre) ; TF-2977 (S175 exigée pour une action non lançable, corrigé le 01/12/2026). RS-70 complète TF-2928 sans le rouvrir : la ligne est écrite, c'est sa reprise par l'outil hôte qui n'est pas garantie.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le réglage du poste ne levait pas la pause des suggestions liée au quota | `CLAUDE_CODE_ENABLE_PROMPT_SUGGESTION=true` ajouté à la clé `env` de `~/.claude/settings.json` le 18/12/2026, JSON relu valide | oui | remonté avec RS-70, parce que tout poste de la Factory a le même réglage par défaut |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict ; aucun document neuf sur ce lot.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres Correspondant-A | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres Correspondant-B | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees Correspondant-A | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees Correspondant-B | 5 | reste au produit, pour la même raison |
| Dashboard tests | 7 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

La règle S175 tient côté texte : la restitution du 18/12 portait sa ligne « Réponse recommandée », et le préjugement de `hook-restitution --prejuger` l'avait vérifiée avant l'affichage.

## Ordre recommandé

1. RS-70, point 1 : corriger la promesse dans `gabarits/RESTITUTION.md` et le relevé d'ouverture, simple et court.
2. RS-70, point 2 : poser la variable au bootstrap du poste, simple et court.
3. RS-70, point 3 : étudier le repli déterministe, moyen et moyen.

## La règle qui aurait évité le retour

S175 (`gabarits/RESTITUTION.md`, TF-2928) : elle couvre l'écriture de la ligne, pas sa reprise par l'outil hôte. Aucune règle ne demande de vérifier dans la documentation de Claude Code qu'un comportement promis est garanti.
