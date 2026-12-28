# Bilan du banc d'évaluation métier — jeu pilot-explorateur, rôle explorateur

Verdict du banc : PASS. le témoin privé de contexte perd contre chaque configuration complète : les écarts se lisent.

Passage ouvert le 2026-12-28T13:18:31.071Z. Jeu figé, empreinte `cec733fc9c24` : 30 cas, 3 rejeux par configuration, seuil d'écart déclaré 10 %. Appels consommés : 270 sur un plafond de 300. Réponse bornée à 8000 jetons par appel.

| Configuration | Modèle, version servie | Effort | Contexte | Réussite par rejeu | Moyenne | Étendue | Durée | Jetons lus, écrits | Prix de liste |
|---|---|---|---|---|---|---|---|---|---|
| en-place | haiku, claude-haiku-5-5 | non déclaré | fourni | 100 % · 100 % · 100 % | 100 % | 0 % | 2190 s | 5898202, 131766 | 0.3914 USD |
| superieur | sonnet, claude-haiku-5-5 + claude-sonnet-5-5 | medium | fourni | 93.3 % · 93.3 % · 93.3 % | 93.3 % | 0 % | 1591 s | 1903371, 75042 | 1.9992 USD |
| sans-contexte (témoin) | haiku, claude-haiku-5-5 | non déclaré | retiré | 0 % · 0 % · 0 % | 0 % | 0 % | 557 s | 317326, 51373 | 0.063 USD |

Le prix de liste est celui que la ligne de commande calcule ; sous l'abonnement, il n'est pas facturé.

| Comparaison | Écart moyen | Verdict |
|---|---|---|
| en-place contre superieur | 6.7 % | en-place à égalité |
| en-place contre sans-contexte | 100 % | en-place devant |
| superieur contre sans-contexte | 93.3 % | superieur devant |

Un verdict « devant » ou « derrière » tient pour tout couple de rejeux, au seuil déclaré. « Non départagé » : les rejeux se chevauchent.

Écart mesuré sur ce jeu de cas, pour ce rôle, à cette date. Ce n'est pas un classement général de modèles.
