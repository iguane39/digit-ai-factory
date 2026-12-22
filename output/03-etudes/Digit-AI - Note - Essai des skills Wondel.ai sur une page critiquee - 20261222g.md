---
role: résultat de l'essai court des skills storybrand-messaging et ux-heuristics de Wondel.ai sur une page d'accueil déjà passée par critique-le-design, demandé par la réponse « A3 » du 22/12/2026 au tri des favoris TikTok
destinataire: humain
---

# Essai des skills Wondel.ai sur une page critiquée — 20261222g

## Le résultat et sa recommandation

Sur la page d'accueil d'un produit du parc, les 2 grilles rendent 15 constats. Aucun n'avait été rendu par le rapport de référence. 11 sont neufs et fondés, 4 sont neufs mais hors sujet.

| Grille | Constats | Déjà rendus | Neufs et fondés | Neufs hors sujet |
|---|---|---|---|---|
| storybrand-messaging | 7 | 0 | 5 | 2 |
| ux-heuristics | 8 | 0 | 6 | 2 |
| Total | 15 | 0 | 11 | 4 |

Un constat est commun aux 2 grilles : la hiérarchie des boutons (SB-2 et UX-3). Il y a donc 14 constats distincts, dont 10 fondés. Parmi ces 10, 6 ont une gravité de 2 ou plus sur l'échelle de la grille.

Lisez le zéro « déjà rendu » avec une réserve. Le rapport de référence ne porte aucun écart sur cette page. Il juge l'implémentation contre sa maquette, pas contre l'usage d'un visiteur. Le zéro tient donc à la construction de l'essai.

Au dernier état commité du produit, 8 des 10 constats fondés distincts subsistent tels quels. Un est corrigé et un l'est en partie. Cette lecture vient des commits, le produit n'a pas été relancé.

Recommandation :

- **ux-heuristics** : verser 3 contrôles, pas le skill entier, dans `critique-le-design`, aux dimensions D6 Interaction et D7 Contenu. Ce sont le texte de chantier visible du visiteur (UX-1, UX-2), la hiérarchie du bouton principal (UX-3) et le retour d'action loin du geste (UX-4). Chacun demande un oracle à écrire, car la règle cardinale du skill refuse un constat tiré de la seule lecture du code.
- **storybrand-messaging** : ne rien verser aujourd'hui. Des 5 constats fondés, 3 sont de gravité 2 et relèvent de la rédaction ou de données client absentes. Les règles de voix sont déjà tenues par `systeme-de-marque`. Rouvrir si un produit vend sur devis.
- **Avant de verser** : l'échantillon est une page d'un seul produit. Rejouer l'essai sur une page d'un second produit, dont le rapport porte des écarts sur l'accueil, donnerait un « déjà rendu » non nul. La décision vous revient.

## Méthode

Mesure demandée, mot pour mot : « Installer dans une copie de travail les skills `storybrand-messaging` et `ux-heuristics`, les jouer sur une page d'accueil d'un produit déjà passée par `critique-le-design`, puis compter les constats que ce skill n'avait pas rendus. »

- **Copie de travail** : le dépôt tiers est cloné en superficie dans un dossier neuf du bac à sable de la session, au commit `a060189f9381540537d899f44761ed08e5e7fa53` du 19/12/2026. Licence MIT, 3 705 étoiles relevées par le tri du 22/12. Rien n'est installé dans les skills du poste. Aucun script du dépôt n'est exécuté.
- **Consignes embarquées** : le dépôt est lu comme une donnée. Rien dans les 2 skills ne sort de « relire selon cette grille », sauf deux éléments. Les rubriques « Further Reading » portent des liens Amazon avec une balise d'affiliation du dépôt. Le `CLAUDE.md` du dépôt décrit des scripts de synchronisation pour ses contributeurs. Ni l'un ni l'autre n'est suivi.
- **Rapport de référence** : un rapport de `critique-le-design` en mode aval, daté du 15/08/2026 à 14 h 36, verdict « Renforcer ». Il porte 3 écarts : 1 bloquant, 1 majeur, 1 mineur. Aucun ne touche l'accueil. La version du skill alors en vigueur n'est pas relevée.
- **Page jouée** : le gabarit d'accueil du produit, avec son gabarit de base, sa feuille de style et son script. Ils sont lus dans l'état que le rapport a revu, celui d'une minute avant lui, par lecture de l'historique git sans rien retirer au produit. Deux captures de la revue servent de contrôle visuel.
- **Lecture des grilles** : les 2 `SKILL.md` en entier. Du reste, lus en entier : le gabarit de page de storybrand. Lus en partie : les principes de Krug (lignes 54 à 194), les heuristiques 2 et 8 de Nielsen, les sections 2.4 et 2.5 de la liste WCAG. Les autres références sont survolées par titres et par une recherche de consignes.
- **Classement** : 3 classes, « déjà rendu » (avec la ligne du rapport), « neuf et fondé » (règle, élément et ligne vérifiables) et « neuf mais hors sujet ». La gravité suit l'échelle 0 à 4 de ux-heuristics. Je l'estime sans test utilisateur.

## Les constats

Les lignes de la page se notent « accueil l.N » pour le gabarit d'accueil, « base l.N » pour son gabarit de base, « css l.N » et « js l.N ». « Après la revue » compare à l'état de fin de journée du 15/08/2026.

| N° | Règle de la grille | Élément de la page | Classement | Gravité | Après la revue |
|---|---|---|---|---|---|
| SB-1 | Wireframe, premier écran : le titre dit ce que le client veut | accueil l.28 : le titre dit les valeurs de la maison, tradition et gourmandise. Le surtitre (l.25) et la promesse (l.29) disent déjà quoi | Neuf et fondé | 1 | Inchangé |
| SB-2 | SB7 §5 : le bouton direct est le plus visible, celui de transition l'est moins | accueil l.166-167 : « Voir le menu complet » prend le style plein, « Réserver une table » le style papier pointillé (css l.112-127) | Neuf et fondé | 2 | Inchangé |
| SB-3 | SB7 §3 et liste de la page d'accueil : preuve client, avis ou citation | Aucun avis, note ou citation de client. L'autorité repose sur 4 producteurs nommés (accueil l.88-96). Les liens de réseaux manquent aussi (base l.125) | Neuf et fondé | 2 | Inchangé. Dépend de données client : la page s'interdit d'inventer |
| SB-4 | SB7 §4 : plan en étapes et engagement qui retire le risque | Bloc traiteur, accueil l.209-222 : « nous construisons le menu avec vous » sans étapes ni délai de réponse au devis | Neuf et fondé | 2 | Inchangé |
| SB-5 | Erreurs courantes : être le héros, parler de soi | accueil l.84-85 : « On préfère les nommer… » et « Leurs noms sont sur cette page parce qu'ils sont la seule preuve… » parlent du choix de la maison, pas de l'apport au convive | Neuf et fondé | 1 | Inchangé |
| SB-6 | SB7 §6 : enjeux, ce qui arrive si le client n'agit pas | Aucune section d'enjeux. Seul indice : « Les tables partent vite » (accueil l.44) | Neuf, hors sujet : réserver une table n'évite aucun échec à peindre, la grille vise une vente à enjeu | | |
| SB-7 | SB7 §5 : bouton de transition qui capte un e-mail | Aucune capture d'e-mail | Neuf, hors sujet : rien ne demande une liste de diffusion, et l'ajouter crée un traitement de données non demandé. « Voir le menu complet » tient déjà ce rôle | | |
| UX-1 | Krug, « get rid of half the words » et capital de bonne volonté ; Nielsen 8, texte redondant | 12 notes de provenance visibles : « Source : … à vérifier avec le restaurant avant mise en ligne » (accueil l.73, 105, 144, 164, 200, 222 ; base l.125, 131) et 4 légendes « reprise du site actuel » (l.59, 110, 154, 227). Visibles sur la capture à 1280 px | Neuf et fondé | 2 | Corrigé le jour même |
| UX-2 | Nielsen 2, termes du système ; Krug, erreurs d'amateur | Langage de chantier lu par le visiteur : « [PHOTO À FOURNIR] » (l.189), « Intitulés à récupérer auprès du chef » (l.140), « Le site actuel n'en affiche aucune » (l.161), « à écrire avec eux » (l.180), « Plan d'accès à ajouter » (l.252). L'encart de la formule du midi prend les couleurs d'erreur (l.158 ; css l.289-297) sans être une erreur | Neuf et fondé | 2 | Corrigé en grande partie. L'encart garde les couleurs d'erreur |
| UX-3 | Nielsen 8, un seul bouton principal ; diagnostic « l'action principale est-elle évidente ? » | Même élément que SB-2 : accueil l.166-167 | Neuf et fondé, déjà compté sous SB-2 | 2 | Inchangé |
| UX-4 | Nielsen 1, visibilité du statut : le retour est proche du geste | Un seul élément de retour, dans le héros (accueil l.37, bloc de base vidé à l.271). Le script y écrit pour les liens du bas de page : téléphone l.161, 219, 258 et devis l.217 (js l.42-65). Le message s'affiche hors écran | Neuf et fondé | 2 | Inchangé |
| UX-5 | Nielsen 8, redondance | Dès 768 px, « Réserver une table » figure 2 fois côte à côte dans l'en-tête : entrée de navigation (main l.57) et bouton (base l.71). Le commentaire css l.106-109 écarte ce doublon sous 768 px | Neuf et fondé | 1 | Inchangé |
| UX-6 | Krug, mobile : 16 px au minimum pour le texte | 11,5 px (0,72 rem) pour les sources, légendes, détail de prix et en-têtes d'horaires (css l.189-194, 209-215, 287, 353-355). Texte des cartes à 14,7 et 15,2 px (l.228, 278) | Neuf et fondé | 1 | Inchangé |
| UX-7 | Nielsen 4, cohérence interne | La durée de service (l.43) et « 21 h 30 » (l.52) sont écrites à la main, le tableau d'horaires (l.245) vient de la base. Les deux concordent aujourd'hui | Neuf, hors sujet : c'est un risque de donnée volatile (loi 4), la grille n'a pas de règle pour cela | | |
| UX-8 | Krug, test du coffre : où est la recherche ? | Aucune recherche | Neuf, hors sujet : site de 7 pages, dont l'accueil porte déjà les 4 entrées | | |

Concordances sans constat : le lien d'évitement (base l.49), le focus visible (css l.28-32) et les cibles de 44 px (css l.82, 101, 350) passent sous les 2 lectures. Le rapport de référence les couvre par ses oracles de rendu et d'accessibilité, tous PASS (lignes 47 à 50).

## Les angles de chaque grille

- **storybrand-messaging** voit l'ordre des gestes d'une offre : preuve client, plan et engagement, hiérarchie du bouton direct. La Factory ne le voit pas, son rapport juge la voix contre sa fiche. Elle ne voit ni le rendu, ni les états, ni un parcours qui échoue, et ses sections d'enjeux et de capture d'e-mail supposent une vente à tunnel.
- **ux-heuristics** voit ce que le visiteur lit et fait : texte de chantier, bouton principal mal hiérarchisé, retour d'action loin du geste. La Factory ne le voit pas, elle juge la conformité à la promesse. Lue sur le code, elle ne mesure rien : ni contraste, ni débordement, ni la page de réservation qui ne répond pas (écart bloquant du rapport, lignes 107 à 124).
- **La Factory** voit ce que les 2 grilles ne peuvent pas voir sur du code : fidélité à la maquette, rendu mesuré sur 2 thèmes et 3 largeurs, accessibilité exécutée.

## Limites

- **Un échantillon d'un.** Une page, un produit, un rapport. Le zéro « déjà rendu » vient de ce que le rapport est muet sur l'accueil.
- **Auteur et juge à la fois.** Les constats et leur classement viennent de la même session, sans arbitre aveugle. Cela penche vers « fondé ».
- **Lecture de code, pas de rendu.** Le produit n'a pas été relancé. Les 2 captures de la revue sont lues ; sur celle à 1280 px, des cadres de photo vides tiennent au chargement différé et ne sont pas comptés.
- **Données de la base non lues.** Horaires, producteurs et carte viennent de la base. Le texte rendu peut différer du gabarit, sauf sur les passages visibles des captures.
- **Gravités estimées.** Aucun test auprès de visiteurs, alors que Krug en demande quelques-uns.
- **Absence d'oracle non prouvée à l'exécution.** Une recherche de motifs dans les oracles de forge-design ne trouve rien sur le texte de chantier visible ni sur la hiérarchie des boutons. Aucun oracle n'a été rejoué pour le confirmer.
- **Langue des grilles.** Les formules de rédaction de storybrand sont anglaises. Elles ne sont pas transposées au français.
- **Étoiles et licence.** Les 3 705 étoiles sont reprises du tri du 22/12, non relevées de nouveau.
- **Références survolées.** Les séquences d'e-mails, conversations de vente, un-liners, cultural-ux, dark-patterns, heuristic-conflicts et audit-template ne sont lus que par titres et recherche de consignes.
