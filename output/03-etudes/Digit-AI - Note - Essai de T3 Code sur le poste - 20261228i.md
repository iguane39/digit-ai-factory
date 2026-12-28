---
role: note d'essai de T3 Code 0.1.18 sur le poste, le 28/12/2026, qui rend 2 faits mesurés (hooks de Claude Code, Codex sur abonnement), ce qui est installé, les limites et la recommandation
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Essai de T3 Code sur le poste — 20261228i

Écrite pour le porteur de la Factory, qui a autorisé l'essai par l'action « A2 ». T3 Code est une application libre, sous licence MIT, qui pilote les agents de code installés sur un poste. Un hook est une commande que Claude Code lance à un moment fixé d'une session.

## Verdict

Les 2 faits sont « oui ». La règle du tri ouvre donc la question d'adopter T3 Code pour les campagnes à 3 agents.

| Fait | Verdict | Preuve |
|---|---|---|
| 1. Les hooks de Claude Code se déclenchent dans un fil T3 Code | Oui, au niveau projet et au niveau utilisateur | Le fichier témoin a reçu 8 lignes sur 2 fils. Le résumé de fin de tour des 2 transcripts liste le hook de `~\.claude\settings.json`. |
| 2. Une tâche part vers Codex sans clé d'API | Oui | Le fil Codex a créé `bonsoir.txt` en 16 s, code 0. T3 Code lit le compte comme « ChatGPT Plus Subscription ». |

## Fait 1 : les hooks

- Niveau projet, fil 1 : SessionStart, PreToolUse sur `Write` et Stop ont écrit chacun leur ligne (session `c5b4e976`).
- Même niveau, fil 3 : UserPromptSubmit et PostToolUse ajoutés au témoin, 5 événements sur 5 écrits (session `824a8663`).
- Côté utilisateur : l'entrée `stop_hook_summary` des 2 transcripts compte 3 hooks. Ce sont le hook Stop de `~\.claude\settings.json` (248 ms puis 394 ms), le témoin (226 ms puis 385 ms) et un hook interne de T3 Code. Le hook SessionStart d'une extension de l'utilisateur a aussi tourné, code 0. Les transcripts vivent sous `~\.claude\projects\C--Users-…-essai-t3code-depot\` et portent `entrypoint: t3-code`.
- Non vérifié : les hooks UserPromptSubmit et PreToolUse du niveau utilisateur sont muets quand ils acceptent. Leur déclenchement se déduit du niveau projet, il n'est pas observé.

## Fait 2 : Codex sur abonnement

- `agent-tiers.mjs etat` rend `PRET`, code 0 : Codex 0.171.0 est installé et connecté. Le script vit dans le skill `delegue-a-codex-et-gemini`, pas sous `scripts\` du pilot.
- Les variables `OPENAI_API_KEY`, `CODEX_API_KEY` et `ANTHROPIC_API_KEY` sont absentes de la session (3 « non »). `t3 thread configure` rend `{"instanceId":"codex","model":"gpt-5.6-luna"}` pour le fil 2.

## Ce qui est installé

- T3 Code 0.1.18, par la voie `npx -y t3@latest` du README. Le paquet npm `t3` pèse 9,6 Ko et télécharge `t3.exe` depuis la version v0.1.18 du dépôt `pingdotgg/t3code`, avec contrôle SHA-256.
- `t3.exe` porte une signature valide de « T3 Tools Inc », et le poste l'a lancé sans refus. Tout vit sous `%TEMP%\essai-t3code\t3home` (492 Mo), par la variable `T3CODE_HOME`. Rien n'est écrit dans `~\.t3`. L'application de bureau (`winget`) n'est pas installée. Télémétrie coupée par `T3CODE_TELEMETRY_TIER=off`. Sans ce réglage, le niveau par défaut « Minimal » envoie des événements d'usage.
- Retrait, dans PowerShell : `Remove-Item -Recurse -Force "$env:TEMP\essai-t3code"`. Il emporte l'application, le dépôt d'essai et les journaux. Restent les 2 transcripts sous `~\.claude\projects\`.

## Déroulé

Serveur lancé par `t3 serve --host 127.0.0.1 --port 47731`, puis `t3 project add .`. L'écoute relevée est `127.0.0.1:47731` seule. Aucune connexion ni compte demandé. `~\.claude\settings.json` garde la même empreinte avant et après.

| Voie sans main humaine | Commande | Code de retour |
|---|---|---|
| Ligne de commande | `t3 thread start . "<tâche>" --provider <id> --model <modèle> --wait --json` | 0, sur les 3 tâches |
| Navigateur piloté | Playwright pour Python, sans fenêtre, en lecture seule | 0 avec un jeton de `t3 pair` : les 3 fils et la zone de saisie s'affichent |
| API locale | `t3 mcp url --json` rend `http://127.0.0.1:47731/mcp` | 0 ; un appel sans jeton rend 401, connexion OAuth non tentée |

Les 3 tâches : Claude (`claude-haiku-4-5`, 21 s), Codex (`gpt-5.6-luna`, 16 s), Claude (16 s). Arrêt par `taskkill /PID 71164 /T /F`, code 0, 7 processus arrêtés. Vérifié ensuite : 0 processus `t3`, 0 écoute sur le port.

## Limites

- Les 3 tâches sont parties par la ligne de commande, pas par l'interface. Le plafond de 3 tâches était atteint quand le navigateur piloté a marché.
- Les fils ont tourné en `runtimeMode: full-access`, soit `permissionMode: bypassPermissions` dans les transcripts de Claude. C'est le réglage par défaut de `t3 thread`, que l'essai n'a pas changé.
- Le refus d'une action par un hook n'est pas mesuré. L'essai prouve que les hooks tournent, pas qu'un refus arrête l'agent.
- Non essayés : l'application de bureau, l'accès distant, le passage d'une tâche de Claude à Codex dans un même fil. La mise à jour de Claude Code que T3 Code propose n'est pas faite. Le jeton d'appairage affiché au démarrage a été refusé 5 minutes plus tard (« Invalid pairing token »). Un jeton neuf de `t3 pair` a passé.

## Recommandation

Ouvrir la question de l'adoption pour les campagnes à 3 agents, puisque les 2 faits sont « oui ». Il reste 2 mesures à faire avant de décider. La première : un refus de hook arrête-t-il bien l'agent ? La seconde : choisir un mode de permission au lieu du plein accès par défaut. Les contrôles du pilot reposent sur ses hooks : la première mesure pèse plus que la seconde.
