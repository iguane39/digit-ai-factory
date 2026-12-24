# Gabarit — Cascade du produit (intention, stratégie, tactique, opérationnel)

**Famille** `gd-cascade-produit` · **Version du gabarit** 2.0.0 · **Écrite le** 14/10/2026 ·
**Révisée le** 20/12/2026 (ISTO 3.0.0, D-308 (b) : la cascade passe en annexe, non bloquante)

> **Formats** Markdown, généré depuis une source JSON au format `pilot/cascade-isto@1`
> **Règles engagées** D6 D8 D9 D11 (`gabarits\documents\README.md`)
> **Provenance** la cascade écrite par `Produit-12` le 02/10/2026 (lot `Produit-12 - RETOURS -
> 20261002a`, RS-29 et RS-30, TF-1678 et TF-1679) : 1 intention, 5 stratégies, 14 tactiques puis 15,
> 99 exigences sur 99 rattachées, une vue générée depuis une source JSON par un script du produit. Sa
> fiche de conception a dû déclarer `famille: aucune — candidature remontée`. La forme est reprise,
> jamais la matière : l'instance est fictive.

## Version 2.0.0 : la cascade passe en annexe d'ISTO 3.0 (20/12/2026)

La cascade n'est plus un contrôle du cœur d'ISTO : `references\INTENTION.md` 3.0.0 (lisible dans l'historique git de ce fichier) la range en
**annexe**, pour la conception d'un produit seulement. Elle a 3 effets sur cette famille :

- la cinquième partie, « Test rétro », devient **« Orphelins et promesses non tenues »** : le test rétro
  joué par l'auteur sur sa propre chaîne est retiré (le test du lecteur le remplace, INTENTION.md,
  section 4), et ce que la machine voit encore se limite à 2 défauts de chaîne ;
- `oracle-cascade-isto` n'est plus bloquant : il **avertit** d'un orphelin et d'une promesse non tenue, et le
  code de sortie reste 0 (seuls un fichier illisible ou un format inconnu sortent en 2) ;
- une exigence peut servir **plusieurs tactiques** : le format `pilot/cascade-isto@1` reste lisible, une
  cascade écrite sous ISTO 2.x reste valide.

Une vue générée sous la version 1.0.0 du gabarit porte une partie « Test rétro » : `--verifier` la dit
en écart, et elle se régénère au prochain changement de sa source (antériorité : aucune vue d'avant le
20/12/2026 n'est rejugée par la partie neuve).

## La règle qui commande toutes les autres

**La vue ne s'écrit pas : elle se génère depuis la source de la cascade, et sa partie « Orphelins et
promesses non tenues » est lue de l'oracle.** La source fait foi (un produit qui tient une cascade l'emploie comme fil,
`references\INTENTION.md`, section 3) ; la vue est ce que lit le demandeur pour ratifier.
*Une vue rédigée à la main dérive de sa source à la première exigence ajoutée, et le demandeur ratifie
alors un document qui ne dit plus ce que le produit tient.*

## Quand l'employer

Tout produit tient sa cascade dès l'étape de conception de son run d'ouverture
(`references\ETAPES-RUN.md`, étape 2) et la met à jour à chaque run de version
(`references\RUN-VERSION.md`). La vue se génère :

- quand la cascade est soumise à la ratification du demandeur ;
- à chaque changement de la source, dans le même commit que lui ;
- avant la clôture d'un run, quand la porte R-60 a jugé la source.

Le livrable vit chez le produit sous `forge\etapes\conception\CASCADE.md`, à côté de sa source
`forge\etapes\conception\cascade\CASCADE.json`. Son nom résout cette famille (G8 : type
« cascade »).

**Frontière avec la fiche de conception** (`gabarits\documents\FICHE-CONCEPTION.md`). La fiche
conçoit UN document avant son écriture ; la cascade rattache TOUT le produit à son intention. Une
étude d'opportunité dont l'intention demande la stratégie et la tactique d'un produit produit sa
cascade (`gabarits\ETUDE-OPPORTUNITE.md`), pas une section d'étude.

## Structure — les six parties sont dues

| # | Partie | Porte | Type de contenu |
|---|---|---|---|
| 1 | **Intention** | Les citations du demandeur avec leur source, la reformulation, la validation tracée, les parties prenantes et leur arbitrage, les contraintes, les non-objectifs | fait |
| 2 | **Stratégie** | Un tableau : effet attendu, manque qui le fonde, indicateur avec sa formule, valeur actuelle datée, cible | principe |
| 3 | **Tactique** | Un tableau : moyen retenu, alternative écartée et pourquoi, source, statut de la justification | classification |
| 4 | **Opérationnel** | Un tableau par tactique : les exigences qui la réalisent (une exigence peut figurer sous plusieurs tactiques), combien un test en cite, les autres éléments | reference |
| 5 | **Orphelins et promesses non tenues** | Les avertissements d'`oracle-cascade-isto` rejoué à la génération : les orphelins (O1), les promesses non tenues (T3, S3), puis des informations (rattachements multiples, exigences sans test, utilisateur final) | fait |
| 6 | **Tenir la cascade à jour** | La procédure, les deux commandes, l'historique des versions avec le niveau touché | procedure |

L'ordre suit la remontée qu'on demande au lecteur : il ratifie l'intention, puis les effets, puis
les moyens ; l'opérationnel et les orphelins lui montrent ce qui n'est pas rattaché ou pas réalisé.

## Le générateur et ses deux commandes

Le générateur vit dans la famille : `generateur\generer-vue-cascade.mjs`.

```
node <PILOT_ROOT>/gabarits/documents/cascade-produit/generateur/generer-vue-cascade.mjs <CASCADE.json> --exigences <EXIGENCES.json> --tests <dossier des tests> --sortie <CASCADE.md>
node <PILOT_ROOT>/gabarits/documents/cascade-produit/generateur/generer-vue-cascade.mjs <CASCADE.json> --exigences <EXIGENCES.json> --tests <dossier des tests> --sortie <CASCADE.md> --verifier
```

La première écrit la vue, la seconde refuse une vue retouchée à la main ou restée en retard sur sa
source (exit 1). La vue ne porte aucune date de génération : deux générations de la même source
rendent le même fichier. Le squelette et l'instance de cette famille sont eux-mêmes des sorties du
générateur, et sa recette le vérifie (`--self-test`).

## La carte d'impact d'une page, forme cible

ISTO 3.0.0 (annexe, lisible dans l'historique git de `references\INTENTION.md`) visait pour la cascade une forme plus courte : la **carte d'impact**
d'une page (Impact Mapping). Elle n'est **pas obligatoire** : aucune partie de la vue ne la porte, aucun
contrôle ne la juge, et une cascade qui ne l'a pas reste valide. Elle se pose en tête de la conception d'une
page, avant les exigences, quand l'auteur veut cadrer le sujet sur ce que la page change chez ceux qui s'en
servent.

| Niveau de la carte | La question | Contenu | Équivalent dans la cascade |
|---|---|---|---|
| **But** | Pourquoi cette page existe-t-elle ? | 1 phrase, dans les mots du demandeur, avec ce qu'on mesurera | intention, première stratégie |
| **Acteurs** | Qui peut faire réussir ou échouer le but ? | les personnes et les rôles, l'utilisateur final en premier | parties prenantes |
| **Impacts** | Que fait chaque acteur de différent si la page réussit, et comment le voit-on ? | un impact par acteur, et sa **mesure** : formule, source, valeur de départ si on l'a | stratégies, avec leur indicateur |
| **Capacités** | Que doit offrir la page pour produire cet impact ? | une capacité par impact, nommée par ce que l'acteur peut faire | tactiques, puis exigences |

Exemple, page de réservation de salles du produit fictif de l'instance :

| But | Acteur | Impact attendu | Mesure | Capacité |
|---|---|---|---|---|
| Une équipe réserve une salle libre en moins de 1 minute | équipe qui réserve (utilisateur final) | cherche dans 1 vue, plus dans 3 calendriers | réservations faites en moins de 60 s ÷ réservations, journal des réservations | vue unique des salles libres, réservable en 1 geste |
| | services généraux | voient les salles inoccupées se libérer seules | salles libérées ÷ réservations sans présence à 15 min | confirmation de présence, libération à 15 min |

La carte se lit de gauche à droite pour **concevoir** (but, puis acteurs, puis impacts, puis capacités) et de
droite à gauche pour **vérifier** : une capacité qu'aucun impact n'appelle est une promesse sans demande, un
impact sans capacité est une promesse non tenue, au sens de la partie « Orphelins et promesses non tenues ».
Quand l'auteur la tient, il en reporte les lignes dans la source : un impact devient une stratégie, une
capacité une tactique, et la vue reste générée comme avant. **Ce que la carte ne remplace pas** : le test du
lecteur (`references\INTENTION.md`, section 4), qui dit si le livrable sert.

## Les vocabulaires fermés

Ils sont ceux du format commun, **documentés et plus jugés** depuis ISTO 3.0.0 :
statut de justification `sourcée` ou `reconstruite` ; niveau touché `I`, `S`, `T` ou `O` ; type d'un
autre élément dans le jeu `TYPES_ELEMENTS`. La vue ne les traduit pas : le lecteur les lit au glossaire
de la vue, en tête.

## Les refus de ce gabarit

- **Une vue éditée à la main.** Elle se corrige dans la source, puis se régénère.
- **Une partie « Orphelins et promesses non tenues » rédigée.** Elle est lue de l'oracle ; une liste
  écrite par l'auteur dit ce que l'auteur croit, pas ce que la chaîne tient.
- **Une stratégie sans indicateur chiffrable.** Le gabarit le propose et la vue le montre ; l'oracle ne le
  juge plus (S1 est retirée), c'est un conseil de rédaction, pas une porte.
- **Un élément retiré effacé.** Il reste, marqué retiré avec son motif : la vue le rend en clair.

## Le lecteur se déclare

La vue porte son lecteur dans son en-tête (`role` et `sources_de_verite`) ; pour la ratification,
la restitution qui l'accompagne le déclare :

```
role_destinataire: {le demandeur qui ratifie l'intention, les stratégies et les tactiques, puis les sessions qui ajoutent une exigence}
```

## Avant de remettre

1. `oracle-cascade-isto.mjs` est joué sur la source, avec `--exigences` et `--tests` : chaque avertissement
   (orphelin, promesse non tenue) est corrigé dans la source ou dit à la restitution. Aucun ne bloque.
2. La vue est régénérée et `--verifier` rend exit 0.
3. La source et la vue partent dans le même commit.

## Document d'auteur — ce qui ne va pas au lecteur

Le lecteur de ce document est celui que déclare `role_destinataire`. Tout ce qui n'entre pas
dans ses décisions sort d'ici et vit dans le **document d'auteur** : un fichier distinct, tenu par
celui qui produit, cité en renvoi et jamais recopié :

- la **fiche de conception** de la cascade, et les hypothèses de rédaction ;
- les **notes de reconstruction** : d'où vient une alternative écartée qu'aucune source n'écrivait ;
- le **journal des générations** et des verdicts successifs, qui vit au ledger du produit.

**La frontière est un critère d'ACTION, pas de confort.** Ce qui casse la chaîne (orphelin, promesse non
tenue, justification reconstruite, exigence sans test) reste chez le lecteur : c'est ce qu'il ratifie ou
tranche. Ce qui ne change que le travail de l'AUTEUR part au document d'auteur.

**Un document long se découpe en VUES d'un fichier unique, pas en fichiers**, sauf demande
contraire de son lecteur.

*Règle D11 (`gabarits\documents\README.md`), jugée par G10 d'`oracle-gabarits-documents.mjs`.*

## Oracles

- `oracles\oracle-cascade-isto.mjs` du pilot : la source, en avertissement (O1 orphelin, T3 et S3
  promesse non tenue), exit 0 ; les mesures M3, M5, M6 et M7 sont de l'information ;
- `generateur\generer-vue-cascade.mjs --verifier` : la vue tient sa source, à l'octet ;
- `oracles\oracle-conformite-projet.mjs` du pilot, règle R-60 : la source est rejouée avant la clôture
  d'un run, en avertissement (`REGLES-PROJET.md`) ;
- `oracle-gabarits-documents.mjs` du pilot : G1, G2, G4, G7, G8, G10, G13 sur la famille.

## Limites du jugement

**Le fond de la chaîne.** Que l'intention citée soit la vraie, qu'une tactique serve réellement sa
stratégie : aucun contrôle ne le juge, seul le test du lecteur (`references\INTENTION.md`, section 4)
dit si le livrable sert. **La couverture par les tests** : la vue compte les exigences qu'un test CITE,
citée n'est pas testée.

## Boucle de retour

La vue porte `gabarit: gd-cascade-produit` et sa version, en tête et en pied. Un retour sur la
**forme** se remet au pilot, par la section « Retours sur les documents produits » du lot
(`gabarits\RETOURS-FORGES.md`) ; un retour sur le **format de la source** vise
`gabarits\CASCADE-ISTO.json` et son oracle.
