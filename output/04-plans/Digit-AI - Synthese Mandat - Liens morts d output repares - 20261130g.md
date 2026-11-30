---
destinataire: humain
---

# Synthèse Mandat — liens morts d'output réparés, 30/11/2026

## 0. Synthèse d'ouverture

Les liens entre livrables du pilot mènent de nouveau au bon fichier : 148 liens morts réparés dans 120 livrables, et un contrôle neuf les surveille désormais à chaque recette. Il distingue le renommage tracé, toléré, du renommage sans trace, qui fait échouer. La recette entière du pilot tourne encore ; je lirai son verdict à sa fin. Rien ne vous revient.

Livré : [Synthèse des liens morts d'output réparés](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Liens%20morts%20d%20output%20repares%20-%2020261130d.md)

## 1. En-tête d'identification

Exécution de votre réponse « A1 » sur la synthèse 20261130c des sceaux du pilot. Dépôts touchés : le pilot `digit-ai-factory` et la forge `digit-ai-forge-agents`. Période : du 30/11/2026 à 15:31 au 30/11/2026 à 17:28, heure de Paris. Session pilote Claude Opus 5.5, sans agent.

Intention : qu'un lecteur qui clique un lien d'un livrable du pilot arrive sur le livrable cité, et que le prochain renommage sans trace se voie le jour même.

Test rétro : l'oracle rend PASS sur output ; les livrables scellés réécrits sont re-scellés ; la recette entière le joue.

## 2. Verdict

Liens d'output : FAIL à 148 liens morts, puis PASS à 0. Sceaux : PASS après 31 re-scellements. TF-2930 décidé par votre réponse et clos.

## 3. Décisions attendues

Aucune décision neuve ne vous revient.

- D-221 : rouvrir l'exclusion « Pas de vidéo », posée le 16/11 à 15:06, inchangée.
- D-231 : confier dès maintenant à Codex et Antigravity le code borné, posée le 21/11 à 17:36, inchangée.
- D-246 : remise des jetons du dossier de marque sur la charte du socle, posée le 26/11 à 15:09, inchangée.
- D-253 : télécharger et écouter les 2 favoris TikTok illisibles du 30/11, posée le 30/11 à 16:03 par une autre session, inchangée.
- D-254 : essai de Fable 5.2 en conseiller de Sonnet 5.5, posée le 30/11 à 16:57 par une autre session, inchangée.

## 4. Traité

- **Contrôle des liens d'output** (TF-2930) : `oracles/oracle-liens-output.mjs`, neuf, lit chaque fichier Markdown d'output, archives comprises. Il juge les liens vers un livrable daté et cherche une cible absente par 3 voies : le journal des renommages, l'histoire git, puis un nom unique. 3 règles :
  - LO-1 (lien sans cible retrouvée), bloquant : aucune voie ne retrouve la cible.
  - LO-2 (cible renommée sans trace), majeur : la cible a été renommée sans trace au journal.
  - LO-3 (cible renommée avec renvoi), avertissement : un renvoi du journal la retrouve, comme le veut D-236 (a), qui impose le script de renommage tracé.
  Preuve : recette 11/11 dans un dépôt git jetable, cas rouges et verts compris.
- **148 liens réparés** : par le remède de l'oracle, `--corriger`, qui garde la forme d'écriture de chaque lien. Avant : 82 LO-2, 66 LO-3, 0 LO-1. Après : 0. Preuve : 151 lignes remplacées dans 120 fichiers, aucune autre modification ; la garde des noms ne trouve rien à pseudonymiser dans ces fichiers.
- **31 livrables scellés re-scellés** : la réparation les avait fait sortir de leur sceau. Re-scellés un par un. Preuve : contrôle des sceaux FAIL à 31 écarts, puis PASS, 165 vérifiés.
- **Câblage** : l'oracle entre dans les contrôles d'état de la recette entière du pilot. Preuve : l'oracle seul rend PASS sur le pilot publié à 17:26 ; la recette entière, lancée à 15:40, n'avait pas fini à 17:28.
- **Registre des oracles** : domaine neuf inscrit au registre de quality-oracles, version 2.69.0. Preuve : accord des 2 vues PASS, recette de quality-oracles PASS à 879 contrôles. Enregistré et envoyé : forge-agents 56745e6.
- **Registre** : TF-2930 décidé par votre réponse et clos ; registre PASS avant et après.
- Relecture d'intention : sans objet, aucune consigne d'agent dans ce tour.

## 5. Non traité

- La recette entière du pilot — motif : borne_atteinte ; elle tournait encore à 17:28, sous la charge du poste, et le pilot est publié sur les contrôles du tour.
- Les 5 avertissements LO-3 apparus à 17:26, vers une étude rangée dans old par une autre session du jour avec son renvoi — motif : hors_mandat ; c'est le travail vivant d'une autre session, et le renvoi les résout.
- Les liens relatifs et les liens vers un autre dépôt, dont 1 vers une page de forge-design depuis la synthèse 20261104d — motif : hors_mandat ; l'oracle les déclare non jugés, faute de base sûre pour les résoudre.

## 6. Écarts à la lettre

- L'action disait « réparer les 151 liens » → j'en ai réparé 148 → sur les 151 de la mesure de 14:55, 6 étaient des chemins coupés par un saut de ligne ou des « … » mis pour un nom, et 1 visait un autre dépôt ; la nouvelle mesure compte aussi à part 2 formes d'écriture d'une même cible.
- Le script de renommage tracé ne réécrit pas les restitutions qui citent l'ancien chemin → `--corriger` les réécrit → votre réponse le demandait ; le renvoi au journal reste la voie de l'outillage, et un lien qu'il résout n'est qu'un avertissement.

## 7. Risques

- **Avertissements qui s'accumulent** : chaque renommage tracé ajoute un avertissement LO-3, que rien n'oblige à corriger. Signal : le compte LO-3 de l'oracle. Parade : `node oracles\oracle-liens-output.mjs --corriger`, puis re-sceller un par un les fichiers qu'il liste.

## 8. Prochaines actions

Ordre : une seule action, parce que la recette est le dernier contrôle du tour et que la session la lit d'elle-même ; l'import de la charte du client reste à faire de votre côté, guide en tête de la synthèse 20261130b.

| Sél. | Action | Identifiant | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|
| A-1 | Lire le verdict de la recette entière du pilot et corriger ce qu'elle accuserait du tour | TF-2930 | auto_ia | programmée, départ : fin de la recette entière, que la session attend sans vous | `node oracles/self-tests.mjs` | si rien n'est fait, une régression du tour passerait inaperçue jusqu'à la prochaine recette |

## 9. Traces

- Pilot : `oracles/oracle-liens-output.mjs`, `oracles/oracle-liens-output.test.mjs`, `oracles/self-tests.mjs`, 120 livrables d'output et 31 fichiers `.jugement.json`, `todo/TODO.jsonl` (TF-2930) ; commit 768a97b5, et celui de cette synthèse
- forge-agents : `registre-oracles.json`, `registre-oracles.md` de quality-oracles, `versions-livrees.json` ; commit 56745e6

Réponse recommandée : A1
