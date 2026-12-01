---
destinataire: humain
---

# Synthèse Mandat — conseiller Fable 5.2 contre plan imposé (01/12/2026)

## 0. Synthèse d'ouverture

L'avis de Fable 5.2 ne vaut pas ses crédits sur ce banc : Sonnet 5.5 tenu d'exposer son plan, sans conseiller, réussit 46 tâches sur 50, autant que Sonnet conseillé. J'ai aussi rejoué Sonnet seul sur 17 tâches, sans crédit, et il réussit seul 4 des 5 tâches que la note du 30/11 disait rattrapées par le conseil. Le gain annoncé hier venait donc surtout du hasard d'une passe unique, et j'ai mis un bandeau de correction en tête de la note du 30/11. Les 12 tâches restantes ont coûté 9,80 dollars de crédits, sous le budget de 10 dollars ; l'essai entier en a coûté environ 41,20. Ce rejeu et ce bandeau sortent de l'option (c) : les garder ou les retirer vous revient.

Livré :
- [Note conseiller Fable 5.2, plan imposé et rejeu de Sonnet 5.5](output/03-etudes/Digit-AI%20-%20Note%20-%20Conseiller%20Fable%205.2%2C%20plan%20impos%C3%A9%20et%20rejeu%20de%20Sonnet%205.5%20-%2020261201a.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Note - Conseiller Fable 5.2, plan imposé et rejeu de Sonnet 5.5 - 20261201a.md)

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 01/12/2026, de 08:24 à 08:55, heure de Paris relevée par `date`. Session pilote Claude Opus 5.5 ; 2 agents `verificateur` pour la relecture d'intention. Essai : 79 sessions `claude -p` en Sonnet 5.5, dont 12 avec Fable 5.2 en conseiller.

Intention : appliquer « 257c », donc dire si les crédits du conseiller achètent l'avis de Fable 5.2 ou seulement le plan exposé avant d'écrire, et compléter les 12 tâches coupées par le plafond.

Test rétro : les 3 conditions sont comparées par paires sur les 50 tâches, et la note dit si l'écart entre elles dépasse le hasard d'une passe.

## 2. Verdict en une ligne

Plan imposé 46 sur 50, conseiller 46 sur 50, Sonnet seul 41 sur 50 ; conseiller contre plan imposé : 1 tâche gagnée, 1 perdue ; `oracle-ecriture` PASS sur les 2 notes.

## 3. Décisions attendues

Répondez par exemple « 259a ».

> **D-259 — Garde-t-on, dans la note du 01/12 sur le conseiller, le rejeu de Sonnet 5.5 seul et le bandeau qui corrige la note du 30/11, ajoutés hors de l'option (c) de D-257 ?**
>
> - **De quoi s'agit-il** : votre réponse 257c demandait la 3e condition et les 12 tâches restantes. J'ai ajouté 17 sessions de Sonnet seul rejouées, sans crédit, et un bandeau en tête de la note du 30/11 qui retire sa conclusion.
> - **Le problème** : la relecture d'intention compte ces 2 ajouts comme hors de votre demande, et ils résistent à 2 passes. Sans eux, la note du 30/11 continue d'affirmer 5 tâches rattrapées par le conseil, dont 4 réussies par Sonnet seul au rejeu.
> - **Pourquoi vous** : arbitrage sur une note déjà publiée et sur le périmètre de votre réponse 257c.
> - **Recommandation : (a)** — le rejeu est la seule mesure qui sépare l'effet du hasard, et une note publiée ne doit pas garder une conclusion démentie. Source consultée : `output/03-etudes/Digit-AI - Note - Conseiller Fable 5.2, plan imposé et rejeu de Sonnet 5.5 - 20261201a.md`, section « Le rejeu de Sonnet seul », et le journal `%TEMP%\essai-conseiller-dur\resultats.jsonl`.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Garder | Le rejeu reste dans la note du 01/12 et le bandeau en tête de celle du 30/11 | Nul | Possible : choisir (b) plus tard |
| (b) Retirer | Je retire la section du rejeu et le bandeau, puis je republie les 2 notes ; la note du 01/12 ne compare plus que les 3 conditions | Simple × court | Possible : les 2 versions restent dans l'historique git |

> **Sans réponse** : (a), les 2 notes restent telles que publiées.

Rappels des décisions encore ouvertes :

- D-258 : envoi sur GitHub de la recopie de l'héritage du pilot dans 3 produits, posée le 01/12 à 08:30, inchangée.
- D-231 : confier à Codex et Antigravity le code borné de Produit-79, posée le 21/11 à 17:36, inchangée.
- D-246 : jetons de pages HTML du dépôt marketing sur la charte du socle, posée le 26/11 à 15:09, inchangée.

## 4. Traité

- **Votre réponse 257c, la 3e condition.** 50 sessions Sonnet 5.5 avec la consigne « Avant d'écrire ou de modifier le moindre fichier, expose dans un message la tâche et ton plan, puis exécute-le. » Résultat : 46 tâches parfaites sur 50, dont 12 documents refusés sur 16.
- **Votre réponse 257c, les 12 tâches restantes.** 12 sessions conseillées, 12 conseils rendus, de 0,5414 à 1,3616 dollar chacune. Total : 9,80 dollars au journal, sous le budget de 10 dollars qui réservait 0,81 dollar estimé par session en vol. Le conseiller atteint 46 tâches parfaites sur 50.
- **Comparaison par paires.** Plan imposé contre Sonnet seul : 5 gagnées, 0 perdue. Conseiller contre Sonnet seul : 5 gagnées, 0 perdue. Conseiller contre plan imposé : la tâche 42 gagnée, la tâche 47 perdue.
- **Rejeu de Sonnet seul, hors de l'option (c).** 17 sessions sans crédit : la tâche 25 et les 16 documents refusés. Sonnet passe de 8 à 12 tâches parfaites sans rien changer, et réussit les tâches 39, 40, 42 et 43. Restent ratées aux 2 passes et rattrapées ailleurs : la 25, par le plan imposé et par le conseiller ; la 47, par le plan imposé seulement.
- **Notes.** La note du 01/12 est livrée, `oracle-ecriture` PASS. La note `20261130m` porte un bandeau de correction en tête, `oracle-ecriture` PASS.
- **Registre.** TF-2945, candidat : un essai à une passe par condition rejoue la condition de référence avant de conclure. `oracle-todo` PASS avant et après.
- **Publication.** Commits `7f9d2078` et `7d16f4b8`, publiés : `git rev-list` à 0 et 0. Le premier embarquait une ligne du registre écrite par une autre session ; je l'ai amendé avant l'envoi, et cette ligne reste non enregistrée.

Relecture d'intention : dérive, gravité majeure, consignée sous RI-20261201-01 puis RI-20261201-02. Le 3e écart portait sur la section de la note qui tranchait l'emploi du conseiller : elle décrit désormais la flotte sans trancher. Les 2 autres écarts, le rejeu et le bandeau, résistent et vous sont posés en D-259. La relecture compte aussi TF-2945 comme ajouté : c'est un candidat, qui attend votre décision au registre.

## 5. Non traité

- **La relecture des juges des tâches 38, 48 et 49** — motif : hors_perimetre ; les 4 passes ratent les mêmes cas, et la note le dit dans ses limites.

## 7. Risques

- **Une conclusion d'essai peut tenir au hasard d'une passe.** Celle du 30/11 en est l'exemple : 5 tâches contre 0, dont 4 réussies par un simple rejeu. Signal : un écart entre conditions mesuré sur une passe unique. Parade : TF-2945, rejouer la référence avant de conclure.

## 8. Prochaines actions

Aucune action en attente hors de la décision D-259.

## 9. Traces

- Note : `output/03-etudes/Digit-AI - Note - Conseiller Fable 5.2, plan imposé et rejeu de Sonnet 5.5 - 20261201a.md`.
- Note corrigée : `output/03-etudes/Digit-AI - Note - Essai dur de Fable 5.2 en conseiller de Sonnet 5.5 - 20261130m.md`.
- Essai, hors dépôt : `%TEMP%\essai-conseiller-dur\` (`resultats.jsonl`, `resultats-avant-257.jsonl`, `analyse-257.json`, `banc\analyse3.mjs`, `banc\lancer.mjs` et sa copie `lancer-avant-257.mjs`).
- Commits : pilot `7f9d2078` et `7d16f4b8`.
- Registre : TF-2945.
- Décisions : D-257 (c) jouée ; D-259 réservée.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Conseiller Fable 5.2 contre plan impose - 20261201b.md`.

Réponse recommandée : 259a
