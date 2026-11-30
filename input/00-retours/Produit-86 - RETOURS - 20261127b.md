# Retours forges — Produit-86 — 20261127b

- **Contexte** : le porteur retient la maquette de rapport de pentest par Claude (version e du 27/11/2026) comme modèle de rapport par défaut des projets qui font des pentests ; ce lot la déclare mûre et demande sa famille de gabarit.
- **Références ledger** : `forge\ledger.jsonl` seq 1063 (`reponse_humain`, décision du porteur) et seq 1065 (`type: retour`).
- **Remise au pilot** : copier ce fichier (et son sidecar) dans le SAS
  `<pilot>\input\00-retours\_arrivee\` (ignoré par git), jamais à la racine de `input\00-retours\`.
  Statut : `a_remettre` → `remis le <date>` (seule édition autorisée après coup : cette ligne de statut).
- **Statut** : a_remettre

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un
aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

## Rattachement

Registre interrogé le 27/11/2026 : `grep -ciE "pentest|test d'intrusion" gabarits/documents/catalogue.jsonl` → 0 ligne trouvée ; `grep -ciE "rapport-pentest|gd-rapport-pentest" todo/TODO.jsonl` → 0 ligne trouvée.
Aucun item recoupé : la bibliothèque compte 50 familles, dont `gd-fiche-securite` (contexte sécurité d'une mise à disposition) et `gd-rapport-audit` (gouvernance POC-to-Prod), qui ne visent pas un rapport de test d'intrusion.

## pilot (`digit-ai-factory`, bibliothèque `gabarits\documents\`)

Une demande de famille, née d'un verdict du porteur et non d'une friction.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-5 | mineur | générique | Le porteur déclare mûre la page `output/Produit-86 - Maquette - Format de rapport de pentest par Claude - 20261127e.html` : « Considère cette maquette comme le modèle de rapport Produit-86 par défaut pour les projets qui font des Produit-86. », le 27/11/2026 (ledger seq 1063). Elle a été retenue contre deux formats concurrents produits le même jour par Codex et Gemini. Le catalogue de la bibliothèque n'a aucune famille de rapport de pentest. Ledger seq 1065. | Extraire la forme en famille `gd-rapport-pentest` (voir Documents mûrs), avec une instance fictive. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le modèle doit servir aux prochains rapports de Produit-86 | Ligne ajoutée aux conventions locales du `CLAUDE.md` du produit, qui désigne la famille et son dernier indice | non | Règle propre au produit ; la généralisation passe par RA-5. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

| Document (chemin CHEZ LE PRODUIT, jamais une copie) | Versions | Oracles du dernier indice | Verdict humain cité | Composants qu'il porte | Verdict de remontée |
|---|---|---|---|---|---|
| `output\Produit-86 - Maquette - Format de rapport de pentest par Claude - 20261127e.html` | 2 (a, e) | `run-oracles-design --rendu` PASS 11/11 · `check_html.py` de client-a-page-html PASS · `check_impression.py` PASS · `render_page.py` PASS de 390 à 3840 px | « Considère cette maquette comme le modèle de rapport Produit-86 par défaut pour les projets qui font des Produit-86. », le 27/11/2026 | `table-detail` (registre des constats à fiches dépliables, dépliées à l'impression), liens de code avec infobulle, légende des codes, tableaux de référence CWE et OWASP 2021 en annexe | remonté : `gd-rapport-pentest` (famille proposée), chapitres : contrôle du document, synthèse pour la direction, périmètre, mandat et méthode, chaînes d'attaque, constats et fiches, tests actifs et preuves, dépendances vulnérables, feuille de route de remédiation, annexes |
| Dashboard tests (`output/Produit-86 - Dashboard tests - <date><indice>.html`) | copies datées, une par audit | non rejoués sur ce lot | aucun | — | reste au produit, parce que c'est la copie datée que forge-tests dépose à chaque audit ; sa forme appartient à la forge (déjà déclaré aux lots 20261109b, 20261112e, 20261112f, 20261125a, 20261126b et 20261127a) |

**Forme, jamais matière** : la page porte le contenu du pentest Produit-81 du 26/11/2026, dont 41 fiches rédigées par déduction et marquées ◇ ; le pilot n'en extrait que la structure et les composants, avec une instance fictive.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé : la décision vient du porteur, pas d'un refus.

## Confirmations positives

- Le composant `table-detail` du socle et l'outil `embarquer-composants.mjs` ont porté sans retouche un registre de 49 lignes et ses 49 fiches, à l'écran comme à l'impression.

## Ordre recommandé

1. RA-5 : une seule demande sur ce lot.

## La règle qui aurait évité le retour

Aucune : RA-5 est une demande de famille née d'un verdict de lecteur, la règle R-57 (documents mûrs) a joué son rôle.
