---
destinataire: humain
---

# Synthèse Mandat — sceaux du pilot tranchés, 30/11/2026

## 0. Synthèse d'ouverture

Le contrôle des sceaux du pilot repasse au vert : 165 livrables scellés vérifiés, aucun modifié en douce. Les 8 écarts venaient tous de modifications voulues, et j'ai retrouvé la cause de 7 sur 8 à l'octet près avant de re-sceller. Le passage a fait voir un défaut plus large, 151 liens morts dans 126 livrables, qui attend votre choix au bloc 8.

Livré : [Synthèse des sceaux du pilot tranchés](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Sceaux%20du%20pilot%20tranches%20-%2020261130c.md)

## 1. En-tête d'identification

Exécution de votre réponse « A2 » sur la synthèse 20261130b des actions A-1 et A-2. Dépôt touché : le pilot `digit-ai-factory`. Période : du 30/11/2026 à 14:44 au 30/11/2026 à 15:05, heure de Paris. Session pilote Claude Opus 5.5, sans agent.

Intention : rendre au contrôle des sceaux un vert qui veuille dire quelque chose, sans effacer la trace d'un écrasement réel.

Test rétro : chaque re-scellement repose sur une cause mesurée ou sur une version jamais diffusée ; les anciennes empreintes restent lisibles ; le contrôle rend PASS.

## 2. Verdict

Contrôle des sceaux : FAIL à 8 écarts à 14:44, PASS à 0 écart à 14:55. 1 sujet créé et clos (TF-2929), 1 candidat neuf (TF-2930).

## 3. Décisions attendues

Aucune décision neuve ne vous revient ; un choix vous revient au bloc 8, A-1.

- D-221 : rouvrir l'exclusion « Pas de vidéo », posée le 16/11 à 15:06, inchangée.
- D-231 : confier dès maintenant à Codex et Antigravity le code borné, posée le 21/11 à 17:36, inchangée.
- D-246 : remise des jetons du dossier de marque sur la charte du socle, posée le 26/11 à 15:09, inchangée.

## 4. Traité

- **Cause de chaque écart, mesurée** (TF-2929) : j'ai recalculé l'empreinte de chaque version enregistrée ou mise de côté de chaque livrable, pour retrouver celle que le sceau portait. Preuve, livrable par livrable :
  - 20261121f, i, m et h : la renumérotation de D-224 en D-228 avant la fusion des 2 postes, le 21/11 ; retrouvée à l'octet près.
  - 20261102d : une correction annotée « Corrigé le 02/11/2026 », voulue et signée dans le texte.
  - 20261113f : le nom réel d'un lot de retours remplacé par son pseudonyme ; la version scellée dort dans une remise de côté du 15/11.
  - 20261130a : la passe 3 de la boucle L99 (relecture d'un prompt en 8 couches, notée sur 100), écrite par la même session après le sceau de la passe 1, avant tout enregistrement.
  - 20261121a : cause non retrouvée ; sa version scellée n'a jamais été enregistrée ni diffusée, sceau et fichier sont nés au même commit.
- **Re-scellement des 8** : un par un, par la commande du contrôle, jamais sur le dossier entier. Un nouvel indice aurait doublé 8 fichiers pour un numéro ou un nom. Les 8 anciennes empreintes sont au registre, TF-2929. Preuve : `verifier-jugement.mjs output` rend PASS, 165 vérifiés, 0 écart, 411 non scellés déclarés.
- **3 sceaux jamais enregistrés** (20261130a, 20261102d, 20261113f) : ils entrent au dépôt, comme les 102 autres sceaux du dossier des plans. Enregistré et envoyé : 6d78c0b6.
- **Registre** : TF-2929 créé, décidé par votre réponse et clos ; TF-2930 créé en candidat ; registre PASS avant et après.
- Relecture d'intention : sans objet, aucune consigne d'agent dans ce tour.

## 5. Non traité

- Les 151 liens morts vers des livrables d'output, dans 126 fichiers sur 743 lus, dont celui du livrable 20261121a vers une revue réindexée le 21/11 — motif : hors_mandat ; votre réponse visait les sceaux, et réparer ces liens modifierait des livrables scellés.

## 6. Écarts à la lettre

- L'action disait « trancher les 7 sceaux » → j'en ai tranché 8 → la revue du 30/11 d'une autre session était devenue rouge depuis la mesure du matin, pour la même raison.

## 7. Risques

- **Écart sans cause** : le livrable 20261121a est re-scellé sans que l'on sache ce qui a changé entre son sceau et son premier enregistrement. Signal : aucun, puisque la version scellée n'a jamais été diffusée. Parade : son ancienne empreinte, 16123a28955a, reste au registre.

## 8. Prochaines actions

Ordre : une seule action, parce que l'import de la charte du client reste à faire de votre côté et que son guide est déjà en tête de la synthèse 20261130b.

| Sél. | Action | Identifiant | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|
| A-1 | Construire l'oracle des liens morts d'output et réparer les 151 liens, re-scellement compris | TF-2930 | auto_ia | hors_mandat | `todo/TODO.jsonl`, entrée TF-2930 | si rien n'est fait, 151 liens mènent le lecteur à un fichier absent |

## 9. Traces

- Pilot : 8 fichiers `.jugement.json` sous `output/03-etudes/` et `output/04-plans/`, `todo/TODO.jsonl` (TF-2929, TF-2930) ; commit 6d78c0b6, et celui de cette synthèse

Réponse recommandée : A1
