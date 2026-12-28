# Bilan du banc d'évaluation métier — jeu pilot-verificateur, rôle verificateur

Verdict du banc : PASS. le témoin privé de contexte perd contre chaque configuration complète : les écarts se lisent.

Passage ouvert le 2026-12-28T13:18:39.142Z. Jeu figé, empreinte `c0479c18f9be` : 30 cas, 3 rejeux par configuration, seuil d'écart déclaré 10 %. Appels consommés : 270 sur un plafond de 300. Réponse bornée à 8000 jetons par appel.

| Configuration | Modèle, version servie | Effort | Contexte | Réussite par rejeu | Moyenne | Étendue | Durée | Jetons lus, écrits | Prix de liste |
|---|---|---|---|---|---|---|---|---|---|
| en-place | sonnet, claude-haiku-5-5 + claude-sonnet-5-5 | medium | fourni | 100 % · 100 % · 100 % | 100 % | 0 % | 2138 s | 2325731, 91952 | 2.7893 USD |
| moins-cher | haiku, claude-haiku-5-5 | non déclaré | fourni | 100 % · 100 % · 100 % | 100 % | 0 % | 3362 s | 7027411, 201357 | 0.4894 USD |
| sans-contexte (témoin) | sonnet, claude-haiku-5-5 + claude-sonnet-5-5 | medium | retiré | 13.3 % · 6.7 % · 3.3 % | 7.8 % | 10 % | 757 s | 244524, 61082 | 0.9301 USD |

Le prix de liste est celui que la ligne de commande calcule ; sous l'abonnement, il n'est pas facturé.

| Comparaison | Écart moyen | Verdict |
|---|---|---|
| en-place contre moins-cher | 0 % | en-place à égalité |
| en-place contre sans-contexte | 92.2 % | en-place devant |
| moins-cher contre sans-contexte | 92.2 % | moins-cher devant |

Un verdict « devant » ou « derrière » tient pour tout couple de rejeux, au seuil déclaré. « Non départagé » : les rejeux se chevauchent.

Cas dont le verdict change d'un rejeu à l'autre :

- sans-contexte : c02, c04, c22, c24, c26

Écart mesuré sur ce jeu de cas, pour ce rôle, à cette date. Ce n'est pas un classement général de modèles.
