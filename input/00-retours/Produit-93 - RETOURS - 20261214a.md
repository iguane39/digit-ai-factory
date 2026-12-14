# Retours forges — Produit-92 — 20261214a

- **Contexte** : autre — audit POC-to-Prod complet de Produit-92 par forge-audit (tenant `client-a`), remarque du porteur sur le rapport rendu, 14/12/2026
- **Références hors run** : `forge/hors-run.jsonl` seq 3
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

---

Le rapport d'audit de Produit-92, indice `20261214a`, est sorti avec les trois portes au vert. Il affichait pourtant à l'écran 426 balises HTML en clair, par exemple `<ul><li><strong>Cas d'usage</strong>`, dans le périmètre fonctionnel de D00 et dans les notes pour la Design Authority des 18 dimensions. Ces trois portes sont `verifier-rapport`, `verifier-rapport-html` et la porte du client Client-A. C'est le porteur qui l'a vu, pas un oracle. Le produit a corrigé ses données et rendu l'indice `20261214b`. Le trou reste dans forge-audit.

## forge-audit (`digit-ai-forge-audit`)

Le gabarit POC-to-Prod échappe certains champs de texte et en laisse d'autres en HTML. Rien ne le dit à celui qui écrit `rapport-data.json`, et aucune porte ne le contrôle.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-1 | majeur | produit+générique | Dans `deliverables/templates/rapport-audit-poc-to-prod.template.html`, la ligne 635 passe `resume` par `escapeHtml` et la ligne 638 fait de même pour chaque `note_da_bullets`. À l'inverse, `audit_summary_bullets` (ligne 629) est inséré brut. Le contrat d'instruction du produit autorisait `<strong>`, `<em>` et `<code>` dans ces deux champs. `verifier-rapport.mjs` (exit 0, « rapport diffusable »), `verifier-rapport-html.mjs` (exit 0, « rendu diffusable », F0 à F18, oracles de design PASS) et la porte du client (CONFORME) ont pourtant laissé passer l'indice `a`. Mesure sur le HTML rendu, recherche de `&lt;strong&gt;`, `&lt;code&gt;`, `&lt;li&gt;` et voisines : 426 occurrences dans l'indice `a`. Il en reste 2 dans l'indice `b`, toutes deux légitimes : le paramètre `--branch <b>` d'une commande. | Aucune règle ne couvre ce cas : c'est un domaine sans oracle (§ 4 de quality-oracles). Proposition : (1) `verifier-rapport` refuse une balise dans un champ que le gabarit échappe et nomme le champ ; (2) `verifier-rapport-html` refuse une balise échappée dans le texte rendu (fixture rouge : l'indice `a` de ce lot) ; (3) le schéma des données dit, champ par champ, « texte brut » ou « HTML inline ». |

## Rattachement

Registre interrogé le 14/12/2026 : `grep -ciE "balise.{0,40}(échapp|en clair|brut|visible|affich)|(échapp|escape).{0,40}balise|escapeHtml|&lt;strong|note_da_bullets" todo/TODO.jsonl todo/TODO-ARCHIVE.jsonl` → 2 ligne(s) trouvée(s) (TODO.jsonl : 2 ; TODO-ARCHIVE.jsonl : 0).
Items recoupés : aucun. Les 2 lignes trouvées sont TF-1062 (identifiants en double comptés dans un commentaire de script, oracle-a11y) et TF-1597 (infobulle lue comme une multiplication). Elles sont sans rapport avec ce retour. TF-2797 (texte corrompu par un mauvais encodage, refusé par les portes depuis le 05/12) est voisin mais distinct : il juge l'encodage, pas les balises échappées.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le contrat d'instruction de l'audit (`forge/audit/20261214/CONTRAT-INSTRUCTION.md`, lignes 46-47) autorisait le HTML inline dans `resume` et `note_da_bullets`, par analogie avec `audit_summary_bullets` | Le contrat dit désormais « texte brut ». L'assembleur `construire-rapport-data.mjs` convertit ces deux champs en texte : 0 balise, 0 écart de contenu hors espaces, reste du rapport identique. Indice `b` rendu, `a` rangé sous `output/05-audits/old/` | oui | remonté en RA-1 : le défaut du produit n'existe que parce que la forge ne dit ni ne contrôle la nature des champs |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot, hors le rapport lui-même, couvert par RA-1.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

Le refus de `copie-output` a tenu : il n'écrase jamais un livrable déjà déposé avec un contenu différent, et c'est lui qui a imposé l'indice `b` au lieu d'une réécriture silencieuse de `a`. Le hook `renommage-livrable` (TF-2737) a lui aussi tenu : il a refusé un `mv` vers `old/` et prescrit `renommer-livrable.mjs`, qui a tracé les 3 déplacements.

## Ordre recommandé

1. RA-1 (2) : refuser la balise échappée dans le rendu. C'est un seul contrôle, au rendu, qui couvre tous les champs échappés, présents et à venir, et la fixture rouge existe déjà.
2. RA-1 (1) et (3) : refuser la balise à la source et documenter la nature des champs, pour que l'erreur se signale avant le rendu.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RA-1 suit un retour humain. Aucune règle existante ne le couvre : ni le socle, ni le gabarit, ni un oracle ne dit quels champs de `rapport-data.json` sont du texte brut. La classe retenue est `regle-ecrite-sans-oracle-qui-la-joue` : la règle n'est écrite que dans le code du gabarit (`escapeHtml`), et aucune porte ne la joue.
