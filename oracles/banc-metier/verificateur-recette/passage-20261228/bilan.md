# Bilan du banc d'évaluation métier — jeu pilot-verificateur-recette, rôle verificateur

Verdict du banc : PASS. le témoin privé de contexte perd contre chaque configuration complète : les écarts se lisent.

Passage ouvert le 2026-12-28T15:56:32.609Z. Jeu figé, empreinte `1ac9f7b5e357` : 30 cas, 3 rejeux par configuration, seuil d'écart déclaré 10 %. Appels consommés : 270 sur un plafond de 300. Réponse bornée à 8000 jetons par appel.

| Configuration | Modèle, version servie | Effort | Contexte | Réussite par rejeu | Moyenne | Étendue | Durée | Jetons lus, écrits | Prix de liste |
|---|---|---|---|---|---|---|---|---|---|
| en-place | sonnet, claude-haiku-5-5 + claude-sonnet-5-5 | medium | fourni | 100 % · 100 % · 100 % | 100 % | 0 % | 2341 s | 1339731, 23689 | 0.7656 USD |
| moins-cher | haiku, claude-haiku-5-5 | non déclaré | fourni | 100 % · 100 % · 100 % | 100 % | 0 % | 2380 s | 1537303, 54171 | 0.0786 USD |
| sans-contexte (témoin) | sonnet, claude-haiku-5-5 + claude-sonnet-5-5 | medium | retiré | 6.7 % · 0 % · 0 % | 2.2 % | 6.7 % | 1228 s | 246208, 64137 | 0.9585 USD |

Le prix de liste est celui que la ligne de commande calcule ; sous l'abonnement, il n'est pas facturé.

| Comparaison | Écart moyen | Verdict |
|---|---|---|
| en-place contre moins-cher | 0 % | en-place à égalité |
| en-place contre sans-contexte | 97.8 % | en-place devant |
| moins-cher contre sans-contexte | 97.8 % | moins-cher devant |

Un verdict « devant » ou « derrière » tient pour tout couple de rejeux, au seuil déclaré. « Non départagé » : les rejeux se chevauchent.

Cas dont le verdict change d'un rejeu à l'autre :

- sans-contexte : c04, c08

Écart mesuré sur ce jeu de cas, pour ce rôle, à cette date. Ce n'est pas un classement général de modèles.
