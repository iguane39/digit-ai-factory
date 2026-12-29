# Bilan du banc d'évaluation métier — jeu pilot-relecteur, rôle relecteur

Verdict du banc : PASS. le témoin privé de contexte perd contre chaque configuration complète : les écarts se lisent.

Passage ouvert le 2026-12-29T11:42:54.159Z. Jeu figé, empreinte `42fa863f4d12` : 30 cas, 3 rejeux par configuration, seuil d'écart déclaré 10 %. Appels consommés : 270 sur un plafond de 300. Réponse bornée à 8000 jetons par appel.

| Configuration | Modèle, version servie | Effort | Contexte | Réussite par rejeu | Moyenne | Étendue | Durée | Jetons lus, écrits | Prix de liste |
|---|---|---|---|---|---|---|---|---|---|
| en-place | opus, claude-haiku-5-5 + claude-opus-5-5 | high | fourni | 100 % · 100 % · 100 % | 100 % | 0 % | 1333 s | 1154292, 110630 | 3.9546 USD |
| moins-cher | sonnet, claude-haiku-5-5 + claude-sonnet-5-5 | high | fourni | 96.7 % · 96.7 % · 100 % | 97.8 % | 3.3 % | 986 s | 1141380, 111959 | 2.0037 USD |
| sans-contexte (témoin) | opus, claude-haiku-5-5 + claude-opus-5-5 | high | retiré | 6.7 % · 6.7 % · 13.3 % | 8.9 % | 6.7 % | 1008 s | 284931, 83847 | 2.4036 USD |

Le prix de liste est celui que la ligne de commande calcule ; sous l'abonnement, il n'est pas facturé.

| Comparaison | Écart moyen | Verdict |
|---|---|---|
| en-place contre moins-cher | 2.2 % | en-place à égalité |
| en-place contre sans-contexte | 91.1 % | en-place devant |
| moins-cher contre sans-contexte | 88.9 % | moins-cher devant |

Un verdict « devant » ou « derrière » tient pour tout couple de rejeux, au seuil déclaré. « Non départagé » : les rejeux se chevauchent.

Cas dont le verdict change d'un rejeu à l'autre :

- moins-cher : c12
- sans-contexte : c05, c06, c13, c20

Écart mesuré sur ce jeu de cas, pour ce rôle, à cette date. Ce n'est pas un classement général de modèles.
