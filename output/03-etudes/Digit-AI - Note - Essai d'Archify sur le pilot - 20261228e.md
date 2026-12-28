---
role: note d'essai autorisée par l'action « A3 » du porteur, le 28/12/2026 ; elle dit si le diagnostic d'architecture d'Archify nomme, sur le dépôt du pilot, un défaut de structure qu'aucun contrôle du pilot ne signale
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Essai d'Archify sur le pilot — 20261228e

## Verdict

Oui. Archify nomme des défauts réels que le pilot ne contrôle pas. L'essai a porté sur une copie du pilot au commit `148aa554`, dont viennent les numéros de ligne.

| Mesure | Résultat |
|---|---|
| Fichiers lus | 589 fichiers `.mjs`, `.js` et `.cjs` ; 345 jugés, 244 écartés (243 tests, 1 code tiers) |
| Boucles de dépendances entre fichiers | 0 |
| Boucles de dépendances entre dossiers | 1, sur 4 dossiers : `catalogues`, `scripts`, `oracles`, `todo` |
| Fonctions trop complexes | 512 sur 14 203 mesurées : 220 en alerte, 292 en information |
| Fichiers de plus de 1 500 lignes | 9, tous dans `oracles/` |
| Durée, réseau, clé | 69 s, aucun appel réseau, aucune clé |
| Part du script, part de ma lecture | tout vient du script d'Archify, qui lit le Node du pilot sans réglage ; ma lecture a vérifié les 5 exemples |

## Les 5 exemples vérifiés à la main

1. La boucle entre dossiers existe, par 3 imports : `catalogues/generer-vues.mjs:18` vers `scripts/lib-empreinte.mjs`, `scripts/adopter-projet-existant.mjs:77` vers `oracles/lib-calendrier.mjs`, `oracles/oracle-catalogues.mjs:30` vers `catalogues/generer-vues.mjs`.
2. `oracles/oracle-synthese.mjs:1234`, fonction `juger` : elle se ferme ligne 5865, soit 4 632 lignes. Aucune autre fonction de premier niveau ne s'ouvre entre les deux. Archify lui compte 922 chemins.
3. `oracles/oracle-ecriture.mjs:567`, fonction `juger` : 939 lignes, jusqu'à la ligne 1505, et 254 chemins.
4. `oracles/lib-garde-arbre-suivi.mjs:98`, fonction `jouer` : 52 lignes, 8 blocs emboîtés à la ligne 138. Je les ai comptés : 4 `if`, 1 `try`, 1 `if`, 1 `for`, 1 `if`.
5. `oracles/hook-fichiers-env.mjs:437`, fonction `fautesCommande` : 132 lignes, jusqu'à la ligne 568. La ligne 522 est sous 5 blocs ouverts ; Archify en annonce 7 au plus profond.

## Aucun contrôle du pilot ne les voit

J'ai cherché dans `oracles/`, `scripts/`, `gabarits/`, `todo/` et `catalogues/` les mots « cycl », « complexit », « madge », « circular », « dépendance », « imbrication » et « eslint ». Les 262 occurrences parlent d'autre chose : le coût d'une option en « complexité × durée », le cycle de vie d'un sujet, l'imbrication de puces. Aucun script ne lit les imports pour y chercher une boucle. Aucun ne mesure la longueur ni l'imbrication d'une fonction. Le dépôt n'a ni `package.json` ni réglage de lint.

## Faux positifs et constats faibles

- La boucle est classée « erreur », alors qu'aucun fichier ne boucle. C'est un fait d'organisation des dossiers, sans risque à l'exécution.
- 31 constats visent des fonctions `selfTest`. Ce sont des batteries de tests à plat, logées dans le fichier de l'oracle. Leur compte de chemins est élevé, leur imbrication reste à 2.
- Le compte de chemins ajoute 1 par `&&`, `||`, `??` et condition ternaire. Une fonction de validation dense monte vite : `lireReferentiel` (`oracles/oracle-modeles-tiers.mjs:138`) atteint 79 en 63 lignes.
- Le seuil d'information (15 chemins) donne 292 constats. Seuls les 48 constats à 50 chemins ou plus et les 8 à 6 niveaux ou plus méritent une lecture.

## Angles morts de l'outil

- Les 12 fichiers Python, laissés de côté par le réglage `--language ts`, et tout script PowerShell ou shell.
- 69 imports dont le chemin est calculé à l'exécution, et les fichiers de test, écartés du jugement par défaut.
- La recherche de code dupliqué, éteinte par défaut : elle demande l'outil `jscpd`, que je n'ai pas installé.

## Version et conditions de l'essai

Archify 3.5.0, commit `4bf3d33a` du 27/12/2026, licence Apache-2.0. J'ai lu les scripts du chemin `code-analysis prepare` avant de les lancer. Ils écrivent seulement dans le dossier de sortie et appellent `git` en lecture. Le seul appel réseau du module vit dans `lib/pull-request.mjs:36` et ne part qu'avec l'option `--pr`, non utilisée. Rien n'est installé dans `~\.claude\skills`.

La page produite pèse 19 Mo et contient le code source du pilot. Elle ne charge aucune ressource distante. Je ne l'ai pas ouverte dans un navigateur : les comptes viennent de `findings.json`, écrit à côté d'elle. Son chemin : `C:\Users\iguan\AppData\Local\Temp\essai-archify\sortie\analysis\repo.analysis.html`

## Recommandation

Faire le second essai sur un produit. La règle du tri demande un seul constat fondé ; l'essai en donne 5. Viser un produit en TypeScript à plusieurs paquets : les boucles entre fichiers y sont plus probables qu'au pilot, fait de scripts autonomes.

Pour les boucles, un contrôle maison fait aussi bien. Un script jetable de 70 lignes, écrit pendant l'essai, lit les imports relatifs par expression régulière. Il rend le même résultat en 1,2 s : 0 boucle entre fichiers, 1 entre dossiers. Il y ajoute `gabarits`, parce qu'il regroupe par dossier de tête, quand Archify sépare `gabarits/documents`. Un oracle de boucles d'import tient donc en un fichier, sans dépendance.

Pour la complexité, Archify apporte plus. La mesure demande un analyseur de syntaxe, et Archify embarque celui de TypeScript. Un contrôle maison simple saurait compter la longueur d'une fonction ; il compterait mal les blocs emboîtés.
