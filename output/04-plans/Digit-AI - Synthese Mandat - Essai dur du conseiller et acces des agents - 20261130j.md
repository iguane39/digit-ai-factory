---
destinataire: humain
---

# Synthèse Mandat — essai dur du conseiller, accès des agents et référentiel des modèles (30/11/2026)

## 0. Synthèse d'ouverture

Sur des tâches réelles de la Factory, le conseil imposé de Fable 5.2 rattrape toutes les tâches que Sonnet 5.5 ratait seul, et n'en dégrade aucune : 5 rattrapées sur 36 comparées. Le prix est élevé : environ 31 dollars de crédits, soit 6 dollars par tâche rattrapée, et des sessions 5 fois plus longues. Le plafond de 30 dollars est dépassé d'environ 1,40 dollar, parce que les sessions en cours au moment du plafond ont fini. Le gain vient surtout des documents refusés par un oracle, que Sonnet seul rate 1 fois sur 2 ; sur le code et les contrôles à écrire, Sonnet seul suffit. Une part du gain peut venir du seul fait d'exposer un plan avant d'écrire : le séparer de l'avis de Fable demande un dernier essai, sans crédit, qui vous revient. Les 3 autres réponses sont faites et publiées : la clé « accès des agents » est proposée d'office aux produits à comptes, en avertissement ; les 2 produits qui consomment le socle des pages HTML passent leur recette ; Fable 5.2 et Haiku 5.5 sont datées au référentiel des modèles.

Livré :
- [Note de l'essai dur de Fable 5.2 en conseiller](output/03-etudes/Digit-AI%20-%20Note%20-%20Essai%20dur%20de%20Fable%205.2%20en%20conseiller%20de%20Sonnet%205.5%20-%2020261130m.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Note - Essai dur de Fable 5.2 en conseiller de Sonnet 5.5 - 20261130m.md)

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory` et la forge `digit-ai-forge-conception`, le 30/11/2026, de 21:34 à 22:37, heure de Paris relevée par `date`. Session pilote Claude Opus 5.5. Agents : 3 génériques en Opus pour écrire le banc, dérogation à la flotte faute d'effort déclaré ; 1 `campagne` pour D-256 ; 1 `relecteur` d'équité ; 1 `verificateur` de relecture d'intention. Essai : 88 sessions `claude -p` en Sonnet 5.5, dont 38 avec Fable 5.2 en conseiller.

Intention : appliquer « 255b, 256b, A1, A2 », donc mesurer ce que vaut Fable 5.2 en conseiller sur des tâches où Sonnet peut échouer, élargir la surface implicite, vérifier le socle chez ses consommateurs et dater les modèles servis.

Test rétro : l'essai départage les 2 conditions ou dit pourquoi il ne le peut pas, la clé est enregistrée avec ses fixtures, et chaque action finit publiée avec la sortie de son contrôle.

## 2. Verdict en une ligne

Essai : 5 paires rattrapées par le conseil, 0 dégradée, sur 36 où un conseil a été rendu, pour 31,40 dollars de crédits environ, dont 29,02 mesurés ; clé `acces-agents` : recette de l'oracle de surface verte, 13 cas sur 13 ; consommateurs du socle : 2 recettes à exit 0 ; référentiel des modèles : `oracle-modeles-en-service` PASS.

## 3. Décisions attendues

Répondez par exemple « 257b ».

> **D-257 — Sépare-t-on l'avis de Fable 5.2 du simple plan imposé, en rejouant les 38 tâches comparées avec une 3e condition, Sonnet 5.5 tenu d'exposer son plan sans conseiller, dans les limites du forfait et sans crédit ?**
>
> - **De quoi s'agit-il** : la suite de l'essai du conseiller que vous avez lancé, où Fable 5.2 relit la tâche et le plan de Sonnet 5.5 avant que celui-ci écrive le moindre fichier. Le conseil rattrape 5 tâches sur 36, mais la même consigne imposait aussi à Sonnet d'exposer son plan avant d'écrire, ce que Sonnet seul ne faisait pas.
> - **Le problème** : sans 3e condition, on ne sait pas si les 31 dollars ont acheté l'avis de Fable ou seulement le plan. Si le plan suffit, le même gain s'obtient sans crédit, par une phrase de consigne. Le modèle est Claude Fable 5.2, à 8 dollars par million de jetons en entrée et 40 en sortie selon Anthropic le 09/11/2026. Volume mesuré par Claude Code le 30/11 sur les 36 sessions conseillées de l'essai : 52 566 jetons en entrée et 9 642 en sortie par conseil, 0,8062 dollar.
> - **Pourquoi vous** : dépense, des crédits d'usage hors du forfait pour l'option (c), et arbitrage sur l'emploi du conseiller dans la flotte.
> - **Recommandation : (b)** — l'essai ne coûte aucun crédit et dit si une consigne gratuite remplace un conseil à 0,8062 dollar par session. Source consultée : la note livrée ci-dessus, section « Limites de l'essai », et https://www.anthropic.com/claude-fable-and-mythos-5-2, lue le 30/11/2026.

| Modèle et scénario, volume par conseil mesuré | Conseils | Entrée | Sortie | Crédits au prix catalogue |
|---|---|---|---|---|
| Sonnet 5.5, plan imposé sans conseiller, 38 tâches | 0 | sur le forfait | sur le forfait | 0, compté dans les limites du forfait |
| Fable 5.2, 12 tâches restantes | 12 | 0,63 million de jetons | 0,12 million | 9,70 dollars |

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) S'arrêter là | La note reste la mesure ; le conseiller n'est routé nulle part | Nul | Possible : choisir (b) plus tard |
| (b) 3e condition, plan imposé sans conseiller | Je rejoue les 38 tâches comparées, Sonnet seul tenu d'exposer son plan, puis je compare les 3 conditions par paires | Simple × court, sans crédit, sur le forfait | Possible : rien n'est dépensé hors forfait |
| (c) 3e condition et 12 tâches restantes avec conseiller | Comme (b), plus les 12 tâches que le plafond a coupées, avec Fable 5.2 | Moyen × court, environ 9,70 dollars de crédits (12 × 0,8062 dollar mesuré par session) | Possible pour le banc ; les crédits consommés ne reviennent pas |

> **Sans réponse** : (a), rien n'est lancé.

Rappels des décisions encore ouvertes :

- D-231 : confier à Codex et Antigravity le code borné de Produit-79, posée le 21/11 à 17:36, inchangée.
- D-246 : jetons de pages HTML du dépôt marketing sur la charte du socle, posée le 26/11 à 15:09, inchangée.

## 4. Traité

- **Votre réponse 255b, le banc.** 50 tâches réelles en 3 familles : 17 contrôles à écrire d'après des règles d'oracles du pilot, 17 modules du pilot à revoir et corriger, 16 documents refusés par 8 oracles réels. `verifier.mjs` : 50 tâches saines sur 50. Chaque défaut injecté, laissé seul, fait échouer un cas. Un `relecteur` a relu 7 tâches : aucun cas injuste.
- **Votre réponse 255b, l'essai.** 88 sessions, 4 à la fois. Sur les 38 tâches jouées dans les 2 conditions : seul, 32 parfaites ; avec conseil, 37. 2 sessions ont reçu l'erreur `too_many_requests` de l'outil conseiller et n'ont eu aucun avis : la tâche 38, ratée dans les 2 conditions, et la tâche 27, réussie. Sonnet seul sur les 50 : contrôles 17 parfaites sur 17, modules 16 sur 17, documents 8 sur 16. Durée médiane 22,5 s seul, 122,5 s conseillé.
- **Coût de l'essai.** 42 conseils sur 38 sessions, de 0,6196 à 1,2727 dollar par session. 29,02 dollars au journal, plus environ 2,40 dollars estimés pour 3 sessions arrêtées au premier lancement. Le premier lancement prenait les tâches dans l'ordre, et le plafond aurait retiré toute la famille des documents ; je l'ai arrêté par son numéro de processus et relancé en alternant les familles, plafond ramené à 27,6 dollars. Les 4 sessions en vol au plafond ont fini, d'où le dépassement d'environ 1,40 dollar.
- **Votre réponse 256b.** Dans `digit-ai-forge-conception` : clé `acces-agents`, règle S8 de l'oracle de surface en avertissement, les 5 critères de l'étude, raisons d'écart attendues, sortie après 3 écarts, revue le 15/04/2027 ; `enumere-la-surface` 1.7.0, `redige-les-exigences` 1.13.0. Recette de l'oracle : « SELF-TEST VERT », exit 0, branche neuve 13 cas sur 13, 11 sur 13 en échec sous l'ancien oracle. Recette de `quality-oracles` : 880 contrôles, exit 0. Commits `54c3f58` et `29872e3`, publiés.
- **Votre réponse A1.** La copie installée porte la version 1.59.0. `digit-ai-forge-tests` : `uv run pytest -q`, exit 0 ; `digit-ai-forge-design` : « Tout vert — 90 oracles, 207 règles verrouillées », exit 0. `oracle-skills --rejouer-consommateurs` a levé le rouge ouvert depuis le 28/11 : « restent » vide.
- **Votre réponse A2.** Fable 5.2 courante depuis le 30/11, première réponse servie en conseiller ; Haiku 5.5 courante depuis le 29/10, 3 517 réponses relevées, que l'oracle des modèles refusait. `oracle-modeles-en-service` PASS, recette 31 sur 31. Commit `00a89ad9`, publié.
- **Registre.** TF-2937 à TF-2940 : 4 angles morts de 3 oracles du pilot, trouvés en construisant le banc ; 2 relus dans le code, 2 à confirmer. `oracle-todo` PASS, commit `28be3ada`, publié.
- **Note.** `oracle-ecriture` PASS sur la note livrée.

Relecture d'intention : sert, consignée sous RI-20261130-12, gravité mineure, 3 écarts. Deux touchent votre décision : le plafond dépassé d'environ 1,40 dollar, et 12 tâches non comparées ; les deux sont dits au bloc 0 et au bloc 5, et D-257 (c) reprend les 12 tâches. Le troisième : les 4 candidats au registre n'étaient pas demandés, ce sont des traces internes.

## 5. Non traité

- **12 tâches jouées sans conseiller, dont 3 documents ratés par Sonnet seul** — motif : borne_atteinte, le plafond de 30 dollars ; la décision D-257 (c) les reprend.
- **La propagation de `enumere-la-surface` et `redige-les-exigences` vers la copie installée** — motif : hors_perimetre, le prochain `bootstrap --pull` du poste la fait d'office.

## 7. Risques

- **Un conseil peut échouer en silence.** L'outil conseiller a répondu `too_many_requests` à 2 sessions sur 38, et Sonnet a continué sans avis. Signal : l'erreur `advisor_tool_result_error` dans la transcription. Parade : tout emploi du conseiller compte ses avis rendus, pas ses appels.

## 8. Prochaines actions

Aucune action en attente hors de la décision D-257.

## 9. Traces

- Note : `output/03-etudes/Digit-AI - Note - Essai dur de Fable 5.2 en conseiller de Sonnet 5.5 - 20261130m.md`.
- Essai, hors dépôt : `%TEMP%\essai-conseiller-dur\` (banc, `resultats.jsonl`, `resultats-avant-reprise.jsonl`, `ordre-reprise.txt`, transcriptions).
- Commits : pilot `00a89ad9`, `28be3ada` et `958c37c7` ; `digit-ai-forge-conception` `54c3f58` et `29872e3`.
- Registre : TF-2937, TF-2938, TF-2939, TF-2940.
- Décisions : D-255 (b) et D-256 (b) jouées ; D-257 réservée.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Essai dur du conseiller et acces des agents - 20261130j.md`.

Réponse recommandée : 257b
