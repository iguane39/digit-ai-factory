# Bilan du banc d'évaluation métier — jeu pilot-relecteur, rôle relecteur

Verdict du banc : PASS. le témoin privé de contexte perd contre chaque configuration complète : les écarts se lisent.

Passage ouvert le 2026-12-29T11:18:47.522Z. Jeu figé, empreinte `cddcaaddb6d0` : 30 cas, 3 rejeux par configuration, seuil d'écart déclaré 10 %. Appels consommés : 270 sur un plafond de 300. Réponse bornée à 8000 jetons par appel.

| Configuration | Modèle, version servie | Effort | Contexte | Réussite par rejeu | Moyenne | Étendue | Durée | Jetons lus, écrits | Prix de liste |
|---|---|---|---|---|---|---|---|---|---|
| en-place | opus, claude-haiku-5-5 + claude-opus-5-5 | high | fourni | 100 % · 100 % · 96.7 % | 98.9 % | 3.3 % | 1397 s | 1153083, 119731 | 4.1007 USD |
| moins-cher | sonnet, claude-haiku-5-5 + claude-sonnet-5-5 | high | fourni | 93.3 % · 96.7 % · 96.7 % | 95.6 % | 3.3 % | 1021 s | 1140108, 118361 | 2.049 USD |
| sans-contexte (témoin) | opus, claude-haiku-5-5 + claude-opus-5-5 | high | retiré | 16.7 % · 6.7 % · 10 % | 11.1 % | 10 % | 976 s | 284929, 81779 | 2.3374 USD |

Le prix de liste est celui que la ligne de commande calcule ; sous l'abonnement, il n'est pas facturé.

| Comparaison | Écart moyen | Verdict |
|---|---|---|
| en-place contre moins-cher | 3.3 % | en-place à égalité |
| en-place contre sans-contexte | 87.8 % | en-place devant |
| moins-cher contre sans-contexte | 84.4 % | moins-cher devant |

Un verdict « devant » ou « derrière » tient pour tout couple de rejeux, au seuil déclaré. « Non départagé » : les rejeux se chevauchent.

Cas dont le verdict change d'un rejeu à l'autre :

- en-place : c05
- moins-cher : c21
- sans-contexte : c05, c12, c13, c20

Écart mesuré sur ce jeu de cas, pour ce rôle, à cette date. Ce n'est pas un classement général de modèles.
