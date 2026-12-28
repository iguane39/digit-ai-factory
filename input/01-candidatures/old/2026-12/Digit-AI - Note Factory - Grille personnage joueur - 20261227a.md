# Note de cadrage — la grille « personnage / joueur » appliquée à la Factory

V0a · 27 décembre 2026 · destinataire : Sébastien · statut : proposition, rien n'est appliqué.

Source lue : dépôt `iguane39/digit-ai-factory`, commit `2d85591` du 25/12/2026, clone superficiel. Toute mesure citée renvoie à un fichier du dépôt. Les fichiers sont listés en section 7.

## 1. Verdict

La Factory n'aura pas de conscience. Elle peut avoir un niveau qui juge ses propres règles, et ce niveau est déjà à moitié construit.

Mes quatre propositions du tour précédent étaient mal informées. Trois existent déjà au dépôt, la quatrième est déjà instruite. Le détail est en section 2.

La grille de la vidéo garde un seul apport utile. Elle donne un critère pour juger la revue de soi, que le diagnostic du 23/12 ne porte pas encore. Ce critère est en section 4.

## 2. Ce que le dépôt contient déjà

| Proposition du tour précédent | État au dépôt | Source |
|---|---|---|
| Carte de soi | Relevé ponctuel de 15 mécanismes d'observation. Fiches des dépôts : 1 à jour sur 14, régénération proposée (ACT-16) | Diagnostic SWOT 20261223e, section 6 et ligne ACT-16 |
| Mémoire des traces | Registre de 2 540 sujets, fiche mesurée par agent, journal de frictions | Diagnostic SWOT 20261223e, M-27 et tableau des mécanismes |
| Détecteur de boucles | Vue des récidives, revue des classes, barrière dès la 2e fois (règle R17) | `BOUCLE-AMELIORATION.md`, sections « Tri des retours » et « Revue des classes » |
| Droit de suppression | Proposé le 29/10 : au moins une suppression par exécution. Statut non retrouvé, à vérifier | Fiche « Œil critique ce qu'il fait et ne fait pas » 20261029b, préconisation 2 |

Le diagnostic du 23/12 a aussi nommé le manque. Aucun des 15 mécanismes n'écrit un sujet sans demande du porteur (M-37). Il propose une revue de soi hebdomadaire : ACT-15 pour le script, ACT-17 pour la cadence.

## 3. Ce que la grille révèle

La vidéo décrit un script qui tourne en boucle : se protéger, répéter le passé, éviter l'inconnu. Les mesures du 23/12 montrent ce script dans la Factory.

| Script | Mesure | Source |
|---|---|---|
| Se protéger | 1 tour sur 3 est refusé en fin de tour. La classe de défaut la plus fréquente sur 90 jours est « oracle-faux-positif », 192 sujets : un contrôle de la Factory qui refuse à tort | M-05, M-33 |
| Répéter le passé | 339 sujets sur 501 viennent d'un retour de produit, soit 67,7 %. 133 sur 501 sont des récidives, soit 26,5 % | M-28, M-32 |
| Éviter l'inconnu | 19 sujets sur 501 sont des opportunités. Le dernier dépôt de veille a 64 jours | M-30, section 6 point 4 |

La lecture est la suivante. La boucle corrective est rapide : un sujet est corrigé en 1 jour médian (M-31). Mais elle répond à chaque défaut par un contrôle de plus. Ces contrôles deviennent la première source de défauts. La boucle travaille dur et reste au même niveau.

## 4. Trois niveaux, un critère

Le schéma joint montre les trois niveaux.

1. **Personnage.** Il exécute et contrôle le livrable : forges, oracles, hooks. Il est complet.
2. **Observateur.** Il relève les faits : récidives, frictions, indicateurs. Il existe, mais rien ne lit ses relevés ensemble (section 6 du diagnostic, point 2).
3. **Joueur.** Il juge les règles elles-mêmes. L'œil critique en est l'amorce, sur demande. La revue de soi en serait la cadence.

Le critère est celui-ci. Un joueur ne se mesure pas au nombre de sujets qu'il crée. Il se mesure au script qui change.

Or la mesure de succès écrite pour la revue de soi est la part des sujets nés d'elle, 2,2 % au départ (stratégie WO.1). Cette mesure récompense le volume. Une revue de soi qui ajoute 30 sujets par mois sans faire baisser les refus ni les récidives rejoue le script à un étage plus haut.

## 5. Trois ajouts proposés à ACT-15

Ce sont des hypothèses. Chacune se vérifie par la preuve de fin de son action.

**A. Une contre-mesure de succès.** À côté de la part des sujets nés de la revue, suivre trois grandeurs déjà relevées : taux de refus de fin de tour (M-05), part des récidives (M-32), nombre de sujets « oracle-faux-positif » (M-33). La revue est reconduite si au moins une baisse. Seuil à fixer par le porteur.

**B. La question du script.** Chaque revue répond d'abord à une question fermée : quelle règle a produit le plus de sujets cette semaine ? Sa première proposition porte sur cette règle : la modifier ou la retirer. Une proposition d'ajout vient ensuite, jamais seule.

**C. Le retrait obligatoire.** Chaque revue propose au moins un retrait, ou écrit le motif de son absence. C'est la préconisation 2 du 29/10, reprise telle quelle.

Un quatrième point est déjà couvert. La liste des 15 mécanismes vient d'un relevé d'agent ponctuel (M-37). ACT-16 régénère les fiches par script. Étendre ACT-16 à cette liste suffit, sans action nouvelle.

## 6. Limites

- Aucune conscience n'est visée. Un modèle qui déclare s'observer ne prouve rien. Seules les traces comptent.
- La première étude d'œil critique a été rejetée le 20/10 comme trop bas niveau. Cette note est une grille de lecture, pas un nouveau diagnostic.
- Les réponses aux décisions ne sont pas lisibles dans `decisions/REGISTRE.jsonl`, qui ne porte que la numérotation. Le statut d'ACT-15, d'ACT-17 et de la règle anti-inflation reste à vérifier.
- Le classement des origines de sujets est approché, selon le diagnostic lui-même.
- Les trois lignes de la section 3 sont une lecture. Le lien de cause entre contrôles ajoutés et faux positifs n'est pas mesuré.
- Le dépôt a pu bouger depuis le 25/12.

## 7. Sources

Toutes au dépôt `digit-ai-factory`, commit `2d85591`.

- `output/03-etudes/Digit-AI - Diagnostic - SWOT Actions de la Factory - 20261223e.md` : sections 2, 3, 6 et 7 (M-05, M-27, M-28, M-30, M-31, M-32, M-33, M-37).
- `output/03-etudes/Digit-AI - Fiche - Oeil critique ce qu il fait et ne fait pas - 20261029b.md`.
- `output/04-plans/Digit-AI - Synthese Mandat - Oeil critique et architecture etat au 26-10 - 20261026a.md`.
- `BOUCLE-AMELIORATION.md` : sections « Tri des retours en 3 voies » et « Revue des classes ».
- Entrant : vidéo TikTok @adammawson1, « Life is like a video game », vue le 27/12/2026.

## 8. Décisions attendues

Répondre par lettres.

- a. Verser les ajouts A, B et C en candidature au registre, rattachée à ACT-15 — **recommandé**.
- b. Ne retenir que A, la contre-mesure.
- c. Garder la note comme grille de lecture, sans candidature — **défaut**.
- d. Vérifier d'abord le statut d'ACT-15 et de la règle anti-inflation par une session Claude Code au pilot.
