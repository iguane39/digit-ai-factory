---
role: note de mesure de la règle de tri du Trio, version 1.27.0 du skill delegue-a-codex-et-gemini, rejouée au banc le 24/12/2026 sur les relectures du matin ; chiffres avant et après, coût de la règle, suite proposée
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Mesure de la règle de tri du Trio — 20261224l

Écrite pour le porteur de la Factory, qui a répondu « A8 » le 24/12/2026 : écrire une règle de tri qui garde un constat tant qu'aucune preuve relue à la source ne le dément.

Le Trio désigne Claude, Codex et Gemini relisant un même document. Le tri est le moment où Claude décide, pour chaque constat des relecteurs, s'il le retient ou l'écarte. Le banc est un jeu de 12 documents où 60 défauts ont été plantés. Un faux constat est un constat qui ne vise aucun défaut planté.

## L'essentiel

La règle fait ce que vous avez demandé : le tri ne perd plus aucun vrai défaut. Sur les mêmes relectures, 12 tris du matin en écartaient 23 ; 8 tris du soir en écartent 0.

Elle a un coût : le tri ne filtre presque plus rien. Il retenait 6,5 faux constats par passage de 12 documents, il en retient 11,75. Les 5 de plus sont tous marqués « sous réserve ».

La réserve, elle, est mal réglée. Claude y range 18 constats par passage, et 7 sur 10 visent un vrai défaut. Elle ne sépare donc pas le vrai du faux.

## La règle

Depuis la version 1.27.0, un tri qui écarte un constat dit son motif : la source le dément, ou il sort de la consigne. Un constat dont les faits tiennent se retient ; si Claude conteste sa portée, il le marque sous réserve. La restitution liste les constats sous réserve à part.

## Les chiffres

Chaque colonne est une moyenne par tri de 12 documents, sur 2 attelages, Claude avec Gemini et le Trio, et 2 tirages de relectures. Les relectures sont les mêmes avant et après : seul le tri change.

| Mesure, sur 60 défauts plantés | Règle d'avant, 12 tris | Règle neuve, 8 tris |
|---|---|---|
| Vrais défauts tenus avant le tri | 53,5 | 53,5 |
| Vrais défauts retenus après le tri | 51,6 | 53,5 |
| Vrais défauts écartés, en tout | 23 | 0 |
| Faux constats retenus | 6,5 | 11,75 |
| Faux constats écartés | 5,1 | 0,1 |
| Constats sous réserve | sans objet | 18,4 |
| Vrais défauts retenus sans réserve | 51,6 | 41,6 |
| Faux constats retenus sans réserve | 6,5 | 6,6 |

Les 8 tris du soir écartent 1 constat en tout, sur 908 groupes jugés.

## Lecture

- Le rappel monte de 51,6 à 53,5 défauts sur 60 : le tri rend tout ce que les relecteurs ont vu.
- La liste sans réserve n'est pas plus propre qu'avant : 6,6 faux constats contre 6,5. Elle porte 10 vrais défauts de moins.
- La liste sous réserve porte 11,9 vrais défauts pour 5,1 faux par tri. La lire comme une liste de doutes ferait perdre plus qu'avant.

## Limites

- 8 tris par 8 agents, contre 12 le matin : un ordre de grandeur.
- Le banc ne mesure pas la correction. Un faux constat retenu de plus peut devenir une correction de trop ; ce passage ne le dit pas.
- La consigne du banc ne donne pas à l'arbitre la consigne de relecture d'origine : le motif « hors de la consigne » n'a pas pu servir.

## Suite proposée

La règle reste en place : elle tient votre demande, et un constat sous réserve n'est pas appliqué d'office. Un sujet entre au registre pour régler la réserve : la borner aux constats dont un fait reste à vérifier, et mesurer de nouveau. Sur votre mot, la règle se retire par un retour à la version 1.26.1.

## Méthode

2 copies du dossier du banc du matin, sans leurs tris. La version 1.27.0 a écrit 96 consignes de tri, remises à 8 agents Claude neufs ; les 96 fichiers ont été acceptés par le banc sans retouche. La notation reprend les 49 décisions de rapprochement du matin ; elle rend 0 rapprochement douteux. Les chiffres complets sont dans le fichier de mesures posé à côté de cette note. La mesure du matin est dans la [note du second passage](Digit-AI%20-%20Note%20-%20Second%20passage%20du%20banc%20du%20Trio%20-%2020261224g.md).
