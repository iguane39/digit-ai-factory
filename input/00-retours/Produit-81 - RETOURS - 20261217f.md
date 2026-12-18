# Retours forges — Produit-81 — 20261217f

- **Contexte** : autre (cahier de recette illustré « Bascule Produit-09 » refait en un seul fichier au socle HTML de la Factory, hors run)
- **Références hors run** : forge/hors-run.jsonl seq 12, 13, 14 ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

Le porteur a refusé le cahier HTML livré le matin : hors des formats HTML de la Factory, pas autoportant, découpé en 4 fichiers. Les trois causes mesurées touchent le pilot, le socle de page et la critique de forge-design.

## Pilot (`digit-ai-factory`)

Le correctif TF-3230 n'atteint pas le produit : son lanceur de hooks lit le canal stable, antérieur au correctif.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-70 | majeur | générique | Le lanceur `forge/hooks/factory.mjs` lit le canal stable `stable-20261208a` (`C:\dev\_stable\COURANTE.json`), dont `oracles/hook-page-html.mjs` ne porte pas la branche TF-3230 (0 occurrence, mesuré le 17/12/2026). Rejoué sur le cahier écrit par un script Python lancé depuis Bash : 0 ligne au canal stable ; avec `FORGE_CANAL=dev`, le hook rend R-32 ABSENT, R-32 quater ABSENTE, lecture par un tiers FAIL, écriture FAIL. Le cahier en 4 pages du matin est sorti sans journal, sans revue et hors socle, sans aucun signal. Récidive de la classe de TF-3230. | Rebasculer le canal stable après un correctif de hook ; ou faire dire au lanceur qu'un hook du canal est plus ancien que celui de l'arbre de travail. |

## Forge des skills (`digit-ai-forge-agents`)

Deux défauts du socle de page : une copie périmée du contrôle de charte, et un remède de hauteur qui pousse à découper en fichiers.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-90 | bloquant | générique | Deux contrôles de charte HTML coexistent sur le poste : les skills synchronisés en plugin `client-a-page-html` et `digit-ai-page-html` (version 1.1.0, `check_html.py` de 155 lignes) et le socle de la Factory `digit-ai-page-html` des skills (version 1.69.0, 7 446 lignes, 66 règles). Pour un livrable Client-A, la session a appelé `client-a-page-html` et joué son contrôle : PASS sur les 4 pages. Le socle refuse les mêmes pages : 20 lignes d'échec bloquant sur la page d'accueil et 14 sur la page des captures (A1 polices chargées par le réseau, A2 favicon, A4 titre sans indice, L4 et L13 filtres et recherche, L18 repères non glosés, L27 colonnes sans définition). | Retirer ou resynchroniser les copies de plugin ; ou faire déléguer leur `check_html.py` au socle des skills, avec un avertissement de version. |
| RA-91 | majeur | générique | `render_page.py` dit, au-delà de 50 000 px de haut : « le remède est de découper la page ». La critique de forge-design a refusé une page de 81 425 px (CAP-1). La session a découpé le cahier en 4 fichiers, alors que la règle D11 des gabarits veut un document long découpé en vues d'un fichier unique (`tabs.js`). Le message ne nomme ni D11 ni le composant d'onglets. Refait en un fichier à 4 vues : toutes les vues sous 16 000 px, `render_page.py` PASS. Classe proposée : `remede-qui-contredit-une-regle-du-socle`. | Écrire dans le remède : « en vues d'un fichier unique (tabs.js, D11), jamais en fichiers séparés ». |

## Forge design (`digit-ai-forge-design`)

Même message de remède dans la critique, et donc même conséquence.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RD-40 | majeur | générique | Le refus CAP-1 de `run-oracles-design.mjs --rendu` (page de 81 425 px à 390 px, le 17/12/2026) ne dit pas comment découper. Suivi à la lettre, il a donné 4 fichiers HTML reliés, contraires à D11. Même défaut que RA-91, servi par une autre forge. | Renvoyer au composant d'onglets du socle dans le message de CAP-1. |

## Rattachement

Registre interrogé le 17/12/2026 : `grep -c "client-a-page-html" todo/TODO.md` → 0 ligne trouvée ; `grep -c "plugin synchronis\|plugins/synced\|plugin synced" todo/TODO.md` → 0 ligne ; `grep -c "découper la page\|decouper la page" todo/TODO.md` → 0 ligne ; `grep -c "50 000 px" todo/TODO.md` → 0 ligne ; `grep -c "TF-3230" todo/TODO.md` → 1 ligne ; `grep -c "canal stable.*hook\|hook.*canal stable" todo/TODO.md` → 1 ligne.
Items recoupés : TF-3230 (hook page-html après Bash, corrigé au pilot le 15/12/2026), auquel RT-70 se rattache comme récidive au canal stable ; TF-3222 (conventions non chargées au canal stable), même mécanisme de canal, autre hook.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| L'oracle maison du cahier tolérait les requêtes vers les polices Google, que A1 interdit | l'oracle refuse désormais toute requête réseau et toute ressource hors du fichier | non : le socle tient déjà la règle, l'oracle maison la contredisait | reste au produit |
| Le hook garde-rm-variable a refusé un `rm -rf` dont la cible passait par une variable | nouveau dossier de captures au lieu de vider l'ancien | non : déjà consigné (hors-run seq 10, lot 20261217d) | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot. Le hook signale G8 : aucune famille du catalogue ne couvre « cahier de recette » (la famille `cahier-de-tests` existe, au statut `porte_ailleurs`).

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- Le socle de la Factory, joué sur le cahier refait, a rendu chaque défaut avec son remède : de 20 échecs bloquants à PASS en 4 passes.
- `embarquer-composants.mjs --poser` a posé les 10 composants (onglets, lignes dépliables, filtres, recherche, accordéon, infobulles) dans une page générée par Python, sans copie à la main.
- `oracle-lecture-tiers` a obligé à écrire l'intention de la page et à gloser CA et TTC, ce que les autres oracles ne voyaient pas.

## Ordre recommandé

1. RA-90 : un contrôle périmé qui rend PASS est le défaut le plus coûteux ; il a laissé partir le livrable.
2. RT-70 : le hook aurait signalé l'absence de journal et de revue dès la première génération.
3. RA-91 puis RD-40 : un seul texte de remède, servi par les deux forges.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

- RA-90 : classe `produit-derive-perime`. Une copie de skill plus ancienne que sa source ne rend jamais PASS sans dire sa version.
- RT-70 : classe `hook-contourne-par-ecriture-shell`, récidive. Un correctif de hook n'est livré qu'une fois présent dans le canal que lisent les produits.
- **RA-91** : classe proposée `remede-qui-contredit-une-regle-du-socle`, famille `page-html-socle`, libellé : « Le remède écrit dans le message d'un oracle conduit, appliqué à la lettre, à violer une autre règle du socle ; l'auteur de bonne foi corrige un défaut en en créant un autre ».
- RD-40 : même classe proposée que RA-91.
