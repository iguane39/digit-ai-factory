# Retours forges — Produit-91 — 20261207c

- **Contexte** : autre — exécution du prompt de comparaison des carnets avec et sans la Factory (revue 20261207d), sans run ouvert
- **Références hors run** : `forge/hors-run.jsonl` seq 14, 15, 16 ;
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : a_remettre

---

## Pilot (`digit-ai-factory`)

Deux défauts de mesure et de garde, vus pendant la comparaison des deux carnets.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-3 | majeur | générique | Le hook `fichiers-env` refuse `tail`, `cat` et `xargs` sur `.env`, mais pas un script maison qui lit `.env` et imprime. Le 07/12/2026 à 11:56, un script écrit par la session pour lire les identifiants d'un carnet « sans les afficher » a imprimé en clair un mot de passe rangé en commentaire : sa regex ne masquait que les lignes `clé: valeur`. Erreur de la session, que le hook n'a pas vue. | Faire masquer par le hook PostToolUse toute sortie d'outil qui contient une valeur présente dans un `.env` du produit, quelle que soit la commande ; à défaut, interdire l'impression de lignes de `.env` hors de `env-masque.mjs`. Règle qui aurait évité le retour : aucune ne juge la sortie, seule la commande l'est. |
| RP-4 | majeur | générique | Un journal Claude Code répète l'usage d'une réponse de l'API sur chacune de ses lignes de contenu. La revue L99 20261207a annonçait 99 903 jetons de sortie pour une session qui en a produit 45 361 (53 réponses sur 104 lignes, dédupliquées par `message.id`), et ce chiffre est entré dans une décision posée au porteur (D-1). Corrigé à l'indice d de la revue. | Fournir au pilot un lecteur de journal qui compte les jetons une fois par réponse, et le citer partout où un temps ou un coût de session se mesure. Règle qui aurait évité le retour : aucune. |

## forge-agents (`digit-ai-forge-agents`, skill `digit-ai-pptx`)

Le diaporama passait l'export et la charte, puis échouait à la loi de qualité sur une police.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-2 | mineur | générique | `exporter-pptx.mjs` rend LIVRE et `oracle-charte-pptx-semantique` PASS, puis `run-oracles.mjs` rend FAIL sur deux oracles (« Rendu PPTX », « parité de format ») : `ppt/theme/theme2.xml`, ajouté par l'export PowerPoint, porte Calibri et Calibri Light. Le deck brut de pptxgenjs n'en contient pas. Corrigé à la main en remplaçant les deux faces par les jetons de titre et de corps. | Poser les polices de la marque sur tous les thèmes du fichier exporté dans `exporter-pptx.mjs`, ou jouer la règle des polices du profil à l'étape 8 du skill. Règle qui aurait évité le retour : la règle existe dans `run-oracles`, mais le skill ne l'appelle pas. |

## Rattachement

Registre interrogé le 07/12/2026 : `grep -i -E "fichiers-env|sortie d.outil.*secret|secret.*sortie d.outil" todo/TODO.jsonl todo/TODO-ARCHIVE.jsonl` → 10 ligne(s) trouvée(s).
Items recoupés : TF-2408, TF-2666, TF-2844 et TF-2861 portent sur le hook `fichiers-env` (présence, voie masquée, faux refus, passage d'une clé) ; aucun ne juge la sortie d'un script, sujet de RP-3.

Registre interrogé le 07/12/2026 : `grep -i -E "message\.id|jetons.*journal|journal.*jetons|usage.*double" todo/TODO.jsonl todo/TODO-ARCHIVE.jsonl` → 19 ligne(s) trouvée(s).
Items recoupés : aucun sur le comptage des jetons d'un journal de session ; les lignes trouvées (TF-0394, TF-0969, TF-1771, TF-2022…) portent sur d'autres « jetons » ou « journaux » (RP-4).

Registre interrogé le 07/12/2026 : `grep -i -E "theme2|Calibri" todo/TODO.jsonl todo/TODO-ARCHIVE.jsonl` → 2 ligne(s) trouvée(s).
Items recoupés : TF-2354 (police non vérifiée au poste de rendu) et TF-2372 (profil sans polices déclarées), voisins de RT-2 ; aucun ne vise le thème de notes ajouté par l'export.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| `render_page.py` refuse une session sur une adresse distante | pages connectées jugées sur des instantanés HTML, feuille de style embarquée | non | refus voulu par l'oracle (une page distante est une donnée tierce) ; contournement déclaré au relevé |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `oracle-exposition` de forge-websec a départagé les deux carnets sur les en-têtes de sécurité, preuve que le kit seul ne voit pas.
- `renommer-livrable.mjs` a déplacé deux versions de la revue sous `output/old/` avec leur sceau, sans ledger de run.

## Ordre recommandé

1. RP-3 : un secret affiché entre dans la transcription, et aucun contrôle ne le voit après coup.
2. RP-4 : tout chiffre de coût ou de volume tiré d'un journal de session est faux du simple au double.
3. RT-2 : il coûte un aller-retour par diaporama exporté par PowerPoint.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Aucun retour de ce lot ne suit un retour humain : les trois viennent de mesures de la session.
