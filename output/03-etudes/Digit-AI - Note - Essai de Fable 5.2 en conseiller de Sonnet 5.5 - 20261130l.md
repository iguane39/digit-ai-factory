---
role: résultat de l'essai D-254 (b) du 30/11/2026 — 50 tâches de code jouées par Sonnet 5.5 seul, puis par Sonnet 5.5 avec Fable 5.2 en conseiller
destinataire: humain
---

# Note — essai de Fable 5.2 en conseiller de Sonnet 5.5 — 20261130l

Sur 50 tâches de code jugées par 314 tests cachés, Sonnet 5.5 réussit tout, avec ou sans conseiller. Avec le conseiller disponible, Sonnet ne l'a consulté sur aucune des 50 tâches : l'essai n'a consommé aucun crédit Fable. Le banc est trop facile pour départager les deux conditions : il prouve que Sonnet suffit à cette classe de tâches, pas que le conseiller est inutile. Mesurer son apport demande un banc plus difficile et un conseil imposé, ce que pose la décision D-255.

Demande : « 254b, test complet de 50 tâches », le 30/11/2026, en réponse à D-254. L'option (b) disait : « Je mets Claude Code à jour, puis je joue Sonnet seul contre Sonnet conseillé par Fable 5.2 sur un même lot de tâches, défauts comptés par oracle ».

## Ce qui a été fait

- **Mise à jour.** Claude Code passe de 2.1.318 à 2.1.326, la version `stable` du registre npm le 30/11/2026 ; l'outil conseiller avec Fable 5.2 exige 2.1.321 ou plus.
- **Banc.** 50 tâches de code de difficulté moyenne, chacune une fonction JavaScript à écrire d'après une spécification en français : chiffres romains, IBAN, semaine ISO, jours ouvrés français, nombres en lettres selon l'orthographe de 1990, arrondi bancaire exact, diff minimal, sudoku, sac à dos. 314 tests cachés au total, de 3 à 18 par tâche.
- **Juge du banc.** Chaque tâche porte une solution de référence écrite à part ; les 50 références passent leurs 314 tests avant l'essai. Les valeurs attendues calculées à la main concordent avec ces références.
- **Conditions.** Même consigne, même modèle (`sonnet`, servi en `claude-sonnet-5-5`), même effort (`medium`), sans réglages du poste, sans MCP ni skills, outils Read, Write, Edit et `node`. La seule différence : `--advisor claude-fable-5-2` pour la seconde condition. Sessions sur l'abonnement (`apiKeySource: none`).
- **Incident.** 4 sessions sont restées figées 26 minutes, de 17:48 à 18:15, toutes au même moment, sans message du modèle : un arrêt du poste ou du réseau, pas du modèle. 2 n'ont rien produit ; elles ont été rejouées, et leurs durées sont écartées des médianes.

## Résultats

| Condition | Tests réussis | Tâches parfaites | Conseils demandés | Jetons Sonnet en entrée | Jetons en sortie | Durée médiane | Tours moyens |
|---|---|---|---|---|---|---|---|
| Sonnet seul | 314 / 314 | 50 / 50 | sans objet | 5 055 173 | 43 001 | 19 s | 3,1 |
| Sonnet avec conseiller Fable 5.2 | 314 / 314 | 50 / 50 | 0 | 5 419 936 | 49 715 | 22 s | 3,3 |

- **Qualité** : aucune différence, les deux conditions atteignent le plafond du banc.
- **Coût** : la seule présence de l'outil ajoute 7 % de jetons d'entrée et 16 % de jetons de sortie à Sonnet, sans un seul conseil.
- **Comportement** : sur une tâche bornée et testable, Sonnet 5.5 ne demande pas conseil de lui-même.

## Coût mesuré d'un conseil

2 sondes ont forcé un conseil par une consigne explicite, avec les mêmes options que l'essai :

- 61 312 jetons d'entrée et 1 337 de sortie pour Fable 5.2, la première, avec les réglages du poste ;
- 48 598 et 1 423, la seconde, sans réglages ni MCP : 0,45 dollar au prix catalogue que rend Claude Code.

Le conseiller reçoit tout le contexte de la session : le coût d'un conseil suit la longueur de la session, pas celle de la question. Dépense totale de Fable sur la journée : environ 1 dollar au prix catalogue, pour ces 2 sondes, contre 36 dollars estimés et acceptés au plus.

## Limites de l'essai

- Si le conseiller améliore Sonnet sur des tâches où Sonnet échoue : le banc n'en contient aucune.
- Si le résultat vaut pour l'écriture, la conception ou la revue : les 50 tâches sont du code.
- Quelle version l'alias `fable` désigne dans Claude Code 2.1.326 : l'essai a donné l'identifiant complet.

## Suites

- **D-255** : rejouer l'essai sur un banc plus difficile, fait de tâches réelles de la Factory (oracles à écrire, corrections de restitutions refusées, revues de code), avec un conseil imposé par tâche. Coût estimé à partir de la mesure : 50 × 0,45 = environ 23 dollars de crédits.
- **Référentiel des modèles** : `references/MODELES-EN-SERVICE.json` nomme encore Fable 5.1, et Fable 5.2 est désormais servie sur ce poste. Le relevé d'ouverture le signalera.

Traces, hors dépôt : banc, juge et lanceur dans `%TEMP%\essai-conseiller\banc\`, résultats ligne par ligne dans `%TEMP%\essai-conseiller\resultats.jsonl`, transcriptions dans `%TEMP%\essai-conseiller\runs\`. Sources lues le 30/11/2026 : https://code.claude.com/docs/en/advisor et https://www.anthropic.com/claude-fable-and-mythos-5-2.
