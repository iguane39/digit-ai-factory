---
role: résultat de l'essai court du prompt ambitieux sur un script lent du pilot, demandé par la réponse « A2 » du 22/12/2026 (seconde série) au tri des favoris TikTok
destinataire: humain
---

# Essai du prompt ambitieux sur un script du pilot — 20261222j

## Le résultat et sa recommandation

Sur ce cas, la demande chiffrée gagne nettement. Deux agents identiques ont reçu le même script et la même consigne, à une phrase près.

| Demande | Temps médian | Gain | Fichiers modifiés |
|---|---|---|---|
| Script d'origine | 10 362 ms | — | — |
| « Rends ce script plus rapide » | 1 979 ms | 5,2 fois | 1 |
| « Rends ce script 10 fois plus rapide » | 761 ms | 13,6 fois | 2 |

Les 3 versions rendent la même sortie, à l'octet près, et leur contrôle interne reste à 57 cas réussis sur 57.

Les 2 agents ont trouvé la même cause. Celui de la demande ordinaire s'est arrêté au premier remède et a rangé le second dans « un autre périmètre ». Celui de la demande chiffrée a mesuré que le premier remède plafonnait à 6 ou 7 fois, puis il a appliqué le second.

Recommandation : pour une demande d'accélération, écrire la cible en chiffre. Cela ne coûte rien et ne demande ni outil ni skill. L'essai ne dit rien d'une demande sans mesure, comme « 100 fois meilleur ». Ne pas en tirer de règle écrite : c'est un seul essai, 1 agent par demande.

## La mesure

Mesure demandée, mot pour mot : « Sur un script lent et mesuré du pilot, le hook d'ouverture par exemple, demander dans un arbre de travail un gain de 10, puis comparer le temps obtenu à celui d'une demande ordinaire d'accélération. »

- **Script** : `oracles/oracle-boite-entree.mjs`, que le hook d'ouverture lance à chaque session. Il prenait 9 à 10,6 secondes sur ce poste.
- **Données** : une copie figée de la boîte des retours (14 Mo, 41 lots au sas) et du registre, hors du dépôt.
- **Agents** : 2 agents `campagne`, même modèle (Sonnet 5.5), chacun dans son arbre de travail créé par `git worktree add` au commit `fbd91081`.
- **Consigne** : identique mot pour mot, sauf la phrase d'objectif. Les mêmes bornes pour les 2 : sortie identique à l'octet, contrôle interne à 57 sur 57, pas de cache sur disque, un second fichier permis « si c'est indispensable ».
- **Chronométrage** : par la session, après les 2 commits. 5 tours en alternance origine, demande ordinaire, demande chiffrée, sur le même poste et à la même charge.

| Tour | Origine | Demande ordinaire | Demande chiffrée |
|---|---|---|---|
| 1 | 10 362 ms | 1 979 ms | 761 ms |
| 2 | 9 982 ms | 1 726 ms | 729 ms |
| 3 | 11 058 ms | 1 878 ms | 723 ms |
| 4 | 10 837 ms | 2 051 ms | 824 ms |
| 5 | 9 780 ms | 2 102 ms | 836 ms |

Les 15 sorties portent la même empreinte, `5dce2a50727a`, et le code de sortie 0.

## Les 2 remèdes

La cause est la même pour les 2 agents : 98 % du temps part dans le contrôle de forme des 41 lots du sas. Ce contrôle relit le registre de 9,8 Mo et refait la pseudonymisation des lots voisins à chaque lot.

- **Demande ordinaire**, commit `2ff02c6c` de son arbre : les lots sont jugés en parallèle sur 12 fils. L'agent nomme la vraie cause dans son rapport, puis écrit que la corriger « serait un autre périmètre, à décider par la session ».
- **Demande chiffrée**, commit `29ec03f3` de son arbre : les lots sont jugés sur 6 fils, et le registre n'est analysé qu'une fois pour toute la série. Ce second remède touche un fichier importé, `gabarits/oracle-lot-retours.mjs`, par une option absente par défaut. L'agent a mesuré les fils seuls à 6 ou 7 fois avant d'y toucher.

## Limites de l'essai

- **Un agent par demande.** L'écart peut tenir au hasard d'une exécution. Un essai solide demanderait plusieurs agents par demande.
- **Une cible atteignable.** Le script avait une cause unique et grosse. Sur un script déjà serré, la demande chiffrée pourrait pousser à un remède risqué.
- **Le gain a un prix.** La demande chiffrée modifie 2 fichiers au lieu d'un, dont un gabarit propagé chez les produits. L'agent déclare ne pas avoir vérifié l'effet sur cette propagation.
- **La version de la vidéo est plus forte.** Son auteur demande « 100 fois » et dit qu'un tiers a déjà trouvé le gain. L'essai n'a posé que la cible de 10, sans affirmation inventée.
- **La recette entière du pilot n'est pas jouée.** Chaque agent a rejoué les recettes des fichiers qui emploient le script, toutes réussies. La recette entière dure 109 minutes selon leur rapport.
- **Le chemin parallèle n'a pas de cas au contrôle interne.** Les 2 agents l'ont éprouvé hors dépôt, par des pannes injectées.

## La suite possible

Rien n'est fusionné : les 2 commits restent dans leurs arbres de travail, `C:\dev\_wt-essai-prompt-a` et `C:\dev\_wt-essai-prompt-b`. Le second ferait passer l'ouverture de chaque session du pilot de 10 secondes à moins d'une pour ce contrôle. Le reprendre demande la recette entière et une vérification du gabarit propagé.

Source de la technique : [vidéo de @chase_ai_](https://www.tiktok.com/@chase_ai_/video/7720452883120016653), écoutée le 22/12/2026 ; ses gains sont selon l'auteur.
