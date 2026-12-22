---
role: résultat du second essai des skills storybrand-messaging et ux-heuristics de Wondel.ai sur la page d'accueil d'un second produit du parc, demandé par la réponse « A1 » du 22/12/2026 (seconde série) au tri des favoris TikTok
destinataire: humain
---

# Second essai des skills Wondel.ai sur une page critiquée — 20261222i

## Résultat sur le second cas et recommandation

Sur la page d'accueil de Produit-07, les 2 grilles rendent 15 constats. 2 étaient déjà rendus par le rapport de référence, 9 sont neufs et fondés, 4 sont neufs mais hors sujet.

| Grille | Constats | Déjà rendus | Neufs et fondés | Neufs hors sujet |
|---|---|---|---|---|
| storybrand-messaging | 7 | 0 | 5 | 2 |
| ux-heuristics | 8 | 2 | 4 | 2 |
| Total | 15 | 2 | 9 | 4 |

Un constat est commun aux 2 grilles : le jargon non défini (SB-1 et UX-1). Il y a donc 14 constats distincts, dont 8 fondés. Parmi ces 8, 6 ont une gravité de 2 ou plus sur l'échelle de la grille.

Les 3 contrôles que la première note recommandait ne ressortent pas sur ce cas. Le texte de chantier, la hiérarchie du bouton principal et le retour d'action loin du geste donnent 3 fois « non ». Chacun a donc ressorti sur 1 cas sur 2. Le détail est plus bas.

Recommandation sur 2 cas :

- **Texte de chantier visible** : verser, réduit à un oracle de motifs sur le HTML servi. Il a ressorti sur le premier cas, avec gravité 2. Il ne se déclenche pas à tort sur le second. Il est mécanisable, ce que les 2 autres contrôles ne sont pas.
- **Hiérarchie du bouton principal et retour d'action** : ne pas verser. Chacun repose sur un seul cas, et leur preuve passe par un rendu ou un script lu à la main.
- **storybrand-messaging** : ne rien verser, comme après le premier cas. Ses 5 constats fondés se répètent d'un cas à l'autre. Ils portent sur l'absence de résultat, de plan et de bouton final, et l'état actuel du second produit les traite déjà tous. Reste ouverte la décision de les proposer comme candidats à la conception d'une page B2B. Elle vous revient.

## Tableau cumulé des 2 cas

Le premier cas est dans la note `Digit-AI - Note - Essai des skills Wondel.ai sur une page critiquee - 20261222g.md`.

| Grille | Cas | Constats | Déjà rendus | Neufs et fondés | Neufs hors sujet |
|---|---|---|---|---|---|
| storybrand-messaging | 1 | 7 | 0 | 5 | 2 |
| storybrand-messaging | 2 | 7 | 0 | 5 | 2 |
| ux-heuristics | 1 | 8 | 0 | 6 | 2 |
| ux-heuristics | 2 | 8 | 2 | 4 | 2 |
| **Total** | 1 et 2 | **30** | **2** | **20** | **8** |

Après retrait des 2 constats comptés dans les deux grilles, il reste 28 constats distincts, dont 18 fondés. 12 de ces 18 ont une gravité de 2 ou plus.

Le constat le plus fragile du premier cas est UX-5, le doublon du bouton de réservation dans l'en-tête. Sans lui, le cumul tombe à 19 fondés.

## Les 3 contrôles recommandés sur le second cas

Le tableau reprend chacun des 3 contrôles et dit s'il ressort sur chaque cas, avec la ligne qui le prouve.

| Contrôle | Premier cas | Second cas |
|---|---|---|
| Texte de chantier visible | Oui : 12 notes de provenance et des textes à fournir (UX-1 et UX-2 du premier cas) | Non. La page servie par défaut n'en porte pas. Le seul marqueur interne, le badge de démonstration (base l.36), est derrière un drapeau et déjà rendu par le rapport (ligne 55) |
| Hiérarchie du bouton principal | Oui : le bouton de menu prend le style plein, celui de réservation le style pointillé | Non. Le bouton principal est plein (accueil l.27). L'autre action est un lien simple (l.94). Il n'y a pas d'inversion |
| Retour d'action loin du geste | Oui : un message unique dans le héros pour des liens du bas de page | Non, sans objet. Le bouton mène à une page de contact. Le seul script gère la bascule de thème, dont l'effet est immédiat (base l.58-73) |

Ce qui ressort à la place sur le second cas : le jargon non défini (SB-1), l'absence de problème nommé (SB-3), de plan (SB-4) et de bouton final (SB-5), une promesse « consultable » sans lien (UX-2). Le rapport voit déjà la date en ISO (UX-5) et le pied de page sans contact (UX-6).

## Méthode du second essai

Même méthode que la première note, mêmes 2 grilles, même copie de travail, commit `a060189f9381540537d899f44761ed08e5e7fa53`, mêmes 3 classes, même sévérité.

- **Produit** : celui que la première note avait écarté. Son rapport porte bien des écarts sur l'accueil. L'écart 2 vise l'en-tête (ligne 47) et l'écart 7 la date (ligne 52). Les écarts 3, 9 et 10 touchent toutes les pages, accueil comprise (lignes 48, 54 et 55).
- **Rapport de référence** : un rapport de `critique-le-design` en mode aval, daté du 15/08/2026, verdict « Conforme ». Il porte 10 écarts : 4 mineurs et 6 acceptés.
- **Page jouée** : le gabarit d'accueil du produit, avec sa base, sa feuille de style et ses jetons. Ils sont lus par `git show` dans l'état que le rapport a revu, le commit `a0104ab` du 15/08/2026 à 12 h 52. Le commit suivant corrige la date, d'où ce choix. Aucune écriture chez le produit.
- **Fiche de voix** : lue au même commit. Elle sert à écarter les constats qui la contredisent, classés « hors sujet ».
- **État actuel** : la colonne « État actuel du produit » compare à la page d'aujourd'hui, refaite depuis. C'est une recherche de motifs dans son gabarit, pas un rendu.
- **Rendu** : aucune capture du rapport n'existe pour ce commit. Tout vient de la lecture du code.

Cette note ne cite pas de texte de la page qui identifie le produit.

## Constats du second cas

Chaque ligne est un constat. Les 7 premières viennent de storybrand-messaging (SB), les 8 suivantes de ux-heuristics (UX), chaque série dans l'ordre de ses numéros.

La colonne « Classement » donne l'une des 3 classes. La gravité suit l'échelle de 0 à 4 de ux-heuristics. Elle reste vide pour un constat hors sujet. La dernière colonne compare à la page d'aujourd'hui. Les lignes se notent « accueil l.N » pour le gabarit d'accueil, « base l.N », « css l.N » et « tokens l.N ». « Rapport l.N » renvoie au rapport de référence.

| N° | Règle de la grille | Élément de la page | Classement | Gravité | État actuel du produit |
|---|---|---|---|---|---|
| SB-1 | SB, voix : employer les mots du client, éviter le jargon | Le surtitre, le titre et le chapeau (accueil l.23-25) emploient « oracle » sans le définir. Le titre parle aussi de « staging ». Le registre est un JSON brut (l.39). La fiche de voix exige la définition à la première occurrence | Neuf et fondé | 2 | Traité : le terme est défini dans le chapeau (HEAD l.22) |
| SB-2 | SB §7 et erreurs courantes : mener par le résultat, pas par la liste des fonctions | Sous le héros : un tableau de modules (l.53-97), une preuve interne (l.99-108) et 6 libellés d'un mot (l.110-123). Aucun résultat pour le client : délai, coût ou taux | Neuf et fondé | 2 | Non tranché : le titre nomme un résultat (HEAD l.21), la suite n'est pas lue |
| SB-3 | SB §2 et §3 : problème externe nommé, empathie | Aucune phrase ne nomme le problème du décideur. Le titre commence par l'offre (l.24) | Neuf et fondé | 2 | Traité : le titre pose le constat (HEAD l.21) |
| SB-4 | SB §4 : plan en 3 ou 4 étapes, engagement | 5 étapes en prose dans le chapeau (l.25). Pas de plan numéroté, rien sur la suite du rendez-vous de 30 minutes (l.28) | Neuf et fondé | 2 | Traité : un parcours en 4 moments (HEAD l.107) |
| SB-5 | SB §5 : le bouton direct se répète, dont en fin de page | Le bouton de rendez-vous n'existe qu'en haut : en-tête (base l.37) et héros (l.27). Rien après les services, le pied de page n'a pas de bouton (base l.48-56) | Neuf et fondé | 2 | Traité : un bouton de clôture (HEAD l.164-168) |
| SB-6 | SB §2 : niveaux interne et philosophique du problème | Aucun langage d'émotion | Neuf, hors sujet : la fiche de voix demande un ton factuel, sans emphase | | |
| SB-7 | SB §6 : scénario d'échec si le client n'agit pas | Aucun scénario | Neuf, hors sujet : la voix veut une mesure ou une source par affirmation, un scénario sans mesure la contredirait | | |
| UX-1 | Mêmes lignes que SB-1 ; Krug, termes inconnus | Voir SB-1 | Neuf et fondé, déjà compté sous SB-1 | 2 | Traité (HEAD l.22) |
| UX-2 | Krug, bonne volonté : une promesse porte son moyen | Deux phrases promettent que le registre du run est consultable (l.48 et l.104), sans aucun lien vers lui. Même famille que l'écart 6 (rapport l.51), sur un autre élément | Neuf et fondé | 2 | Mot conservé (HEAD l.89), lien non vérifié |
| UX-3 | Nielsen 4, cohérence ; Krug, chaque clic évident | Section des services : 6 libellés sans description ni lien (l.110-123). La section précédente a un lien « tout voir » (l.94) | Neuf et fondé | 1 | Traité : un lien vers la page des accompagnements (HEAD l.125) |
| UX-4 | Krug, mobile : 16 px au minimum pour le texte | La cible et la durée du rendez-vous sont en 12 px gris pâle (l.28 ; css l.155 ; tokens l.59). Légendes en 12 px (css l.319), cartouches en 11 px (tokens l.58), corps en 15 px (tokens l.61) | Neuf et fondé | 1 | Non vérifié |
| UX-5 | Grille culturelle, dates : afficher au format local | Bandeau de preuve : la date du catalogue s'affiche en ISO (l.105) | Déjà rendu : rapport l.52, écart 7 | 1 | Traité (HEAD l.30, date en français) |
| UX-6 | Krug, bonne volonté : ne pas cacher le moyen de joindre | Pied de page sans courriel ni téléphone (base l.50-54) | Déjà rendu : rapport l.54, écart 9, vu par le message d'erreur 500 | 1 | Non vérifié |
| UX-7 | Nielsen 8, redondance et décor | Le chiffre 15 revient dans la règle (l.13) et le bandeau (l.103). Une légende nomme un statut « déclaré » jamais affiché (l.92) | Neuf, hors sujet : signature voulue et vocabulaire de marque, que le rapport juge conformes (lignes 30 à 40) | | |
| UX-8 | Krug, test du coffre : où est la recherche ? | Aucune recherche | Neuf, hors sujet : site de 6 pages | | |

Divergence non comptée : le bouton principal figure 2 fois sur le premier écran, en-tête (base l.37) et héros (l.27). Le rapport l'a examiné et accepté, même libellé et même cible (ligne 26). La grille y voit un doublon de gravité 1.

## Limites

- **Échantillon de 2 cas.** Un restaurant de quartier et un site B2B d'un dispositif de fabrication. Rien ne dit que 2 cas suffisent à fixer une règle.
- **Auteur et juge à la fois.** Même réserve que la première note : les constats et leur classement viennent de la même session.
- **Lecture de code, pas de rendu.** Aucune capture de la revue n'existe pour ce commit, et le produit n'a pas été relancé.
- **Page refaite depuis.** La colonne « État actuel du produit » repose sur une recherche de motifs dans le gabarit d'aujourd'hui. Les cas « non vérifié » et « non tranché » n'ont pas été lus plus loin.
- **Données de la base non lues.** Les 6 libellés des services et le catalogue viennent de la base ou d'un fichier de contenu. Seuls leurs noms sont lus.
- **Lien de cause non prouvé.** L'état actuel traite 5 des 8 constats fondés distincts. Rien ne prouve que ces corrections viennent de ces grilles.
- **Gravités estimées.** Aucun test auprès de visiteurs.
- **Absence d'oracle non prouvée à l'exécution.** La recherche faite pour la première note sur les oracles de forge-design n'a pas été rejouée pour le jargon, la promesse sans lien ni le texte de 12 px.
