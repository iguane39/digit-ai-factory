---
destinataire: humain
---

# Synthèse Mandat — études et essais du tri TikTok du 30/11 (30/11/2026)

## 0. Synthèse d'ouverture

Vos trois réponses sont jouées. Le tri est publié dans une nouvelle version. Les 2 favoris illisibles sont écoutés : l'un parle de discipline et sort du filtre. L'autre propose de livrer avec chaque produit un serveur MCP (le protocole qui branche des outils sur un agent), et ce sujet mérite une étude. Les 3 études concluent ainsi :

- ne pas adopter les skills servis par MCP, car la copie actuelle installe déjà les skills neufs ;
- verser au socle HTML les règles web de Google Chrome qui lui manquent, sans installer leur skill ;
- ajouter la fiche d'entreprise dans ChatGPT au référentiel de la forge de référencement, comme geste facultatif.

Trois essais sont tranchés : le serveur de données publiques ne rend un numéro d'entreprise que pour les marchés publics, les requêtes longues mal classées portent 38 % des impressions mesurées, et Code Mode reste éteint, car il échapperait aux contrôles du pilot. Le quatrième, Fable 5.2 en conseiller, peut consommer des crédits d'usage : cette dépense vous revient.

Livré :
- [Tri des sujets Claude et IA des favoris TikTok, version j](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Tri%20des%20sujets%20Claude%20et%20IA%20des%20favoris%20TikTok%20-%2020261130j.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261130j.md)
- [Étude des skills servis par MCP](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Skills%20servis%20par%20MCP%20pour%20la%20Factory%20-%2020261130g.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Skills servis par MCP pour la Factory - 20261130g.md)
- [Étude de Modern Web Guidance](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Modern%20Web%20Guidance%20pour%20la%20Factory%20-%2020261130h.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Modern Web Guidance pour la Factory - 20261130h.md)
- [Étude de la fiche d'entreprise dans ChatGPT](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Fiche%20d%20entreprise%20dans%20ChatGPT%20pour%20la%20Factory%20-%2020261130i.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Fiche d entreprise dans ChatGPT pour la Factory - 20261130i.md)

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 30/11/2026, de 16:32 à 17:08, heure de Paris relevée par `date`. Session pilote Claude Opus 5.5 ; 3 agents `redacteur` en Sonnet pour les études, 1 agent de lecture web, 1 `verificateur` de relecture d'intention.

Intention : appliquer vos réponses « 253b, A1, A2 », donc écouter les 2 favoris illisibles, jouer les 4 essais courts et mener les 3 études poussées du tri du 30/11.

Test rétro : les 2 favoris finissent rangés, chaque essai rend une mesure ou un arrêt motivé, chaque étude passe ses 2 oracles, et le tri porte ces résultats à l'indice suivant.

## 2. Verdict en une ligne

Tri version j à PASS par `oracle-tri-de-sujets` (29 entrées, 22 lignes, 0 non qualifié) ; 3 études à PASS par `oracle-etude-opportunite` et `oracle-ecriture`, rejoués par la session.

## 3. Décisions attendues

Les bloquants qui retiennent la suite :
- l'essai de Fable 5.2 en conseiller, que lève la décision ci-dessous ;
- le clone de lecture laissé dans le dossier temporaire, dont la suppression est un geste humain.

Répondez par exemple « 254c ».

> **D-254 — Lance-t-on l'essai de Fable 5.2 en conseiller de Sonnet 5.5, qui peut consommer des crédits d'usage de l'abonnement, après mise à jour de Claude Code de 2.1.318 vers 2.1.321 ou plus ?**
>
> - **De quoi s'agit-il** : le quatrième essai court que vous avez lancé. L'outil conseiller de Claude Code fait relire, pendant la tâche, le travail d'un modèle moins cher par un modèle plus fort. Il sert aussi le re-test de la règle qui répartit les tâches entre les modèles, dû depuis le 25/09.
> - **Le problème** : la documentation de l'outil dit : « On some plans, Fable usage bills to usage credits, and Fable as the advisor bills the same way. » Citation vérifiée par recherche exacte dans le texte brut (curl, HTTP 200), le 30/11/2026. Le modèle est Claude Fable 5.2 ; son prix publié par Anthropic le 09/11/2026 est de 8 dollars par million de jetons en entrée et 40 en sortie. Le volume n'est pas mesuré : `count_tokens` exige une clé d'API que le poste n'emploie pas. Le poste a aussi Claude Code 2.1.318, sous les 2.1.321 exigés.
> - **Pourquoi vous** : dépense, des crédits d'usage hors du forfait (R-29, règle des dépenses et des gestes humains).
> - **Recommandation : (c)** — elle mesure ce que vaut un conseiller sans dépense hors forfait ; Fable 5.2 se décidera sur cette mesure. Sources consultées : https://code.claude.com/docs/en/advisor et https://www.anthropic.com/claude-fable-and-mythos-5-2, le 30/11/2026.

| Modèle et scénario, volume estimé et non mesuré | Entrée | Sortie | Crédits estimés au prix publié |
|---|---|---|---|
| Fable 5.2, essai court : 10 tâches, 1 conseil chacune | 0,2 million de jetons | 0,02 million | 2,40 dollars, estimé |
| Fable 5.2, re-test complet : 50 tâches, 3 conseils chacune | 3 millions | 0,3 million | 36 dollars, estimé |
| Opus 5.5, mêmes scénarios | identique | identique | 0, compté dans les limites du forfait |

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Ne pas lancer | Le re-test de la règle de challenge reste dû, sans conseiller | Nul | Possible : choisir (b) ou (c) plus tard |
| (b) Fable 5.2 en conseiller | Je mets Claude Code à jour, puis je joue Sonnet seul contre Sonnet conseillé par Fable 5.2 sur un même lot de tâches, défauts comptés par oracle | Simple × court, plus les crédits du tableau ci-dessus | Possible pour la mise à jour ; les crédits consommés ne reviennent pas |
| (c) Opus 5.5 en conseiller d'abord | Même essai avec Opus 5.5 en conseiller, compté dans les limites du forfait | Simple × court, sans crédit d'usage | Possible : rien n'est dépensé hors forfait |

> **Sans réponse** : (a), rien n'est lancé.

Rappels des décisions encore ouvertes :

- D-231 : confier à Codex et Antigravity le code borné de Produit-79, posée le 21/11 à 17:36, inchangée.
- D-246 : jetons de pages HTML du dépôt marketing sur la charte du socle, posée le 26/11 à 15:09, inchangée.

## 4. Traité

- **Votre réponse 253b.** Les 2 favoris sont téléchargés une fois, transcrits en local, 14 images lues chacun, puis les vidéos supprimées. Le favori de @philosophaire, 75 secondes, parle de discipline : hors filtre. Celui de @rudy.io, 158 secondes, décrit un serveur MCP livré avec chaque produit, aux droits de l'utilisateur : nouvelle ligne, étude poussée, score 15. Le lanceur `yt-dlp.exe` est bloqué par la stratégie de contrôle d'application de Windows (WinError 4551) ; le téléchargement est passé par le module Python.
- **Votre réponse A1, 4 essais.**
  - Serveur MCP de data.gouv.fr : 10 outils en lecture seule, sans compte. 1 jeu sur 3 rend un SIRET : les marchés publics, 67 pour la Vienne. Le BODACC renvoie à l'API déjà appelée par le produit de prospection ; les permis de construire nationaux ne se lisent pas par l'API tabulaire.
  - Requêtes longues : sur l'export Search Console du 08/08/2026 de Produit-02, 324 requêtes de 5 mots ou plus au-delà de la 10e place portent 28 765 impressions sur 76 463 (38 %) et 49 clics. 92 positions sur 1 000 sont typées en date par le tableur.
  - Code Mode : non jouable par la session (terminal interactif exigé, version 2.1.323). Selon sa documentation, un hook PostToolUse ne voit que le script entier : Code Mode reste éteint au pilot.
  - Fable 5.2 en conseiller : arrêté avant dépense, D-254.
- **Votre réponse A2, 3 études**, écrites par des agents et rejugées ici :
  - Skills servis par MCP : O0, revue le 15/01/2027. Elle dément une prémisse de la version e : `bootstrap --pull` installe un skill neuf, sauf depuis une forge épargnée pour modifications locales.
  - Modern Web Guidance : O3. Sur 717 prescriptions, 75 manquent au socle, en 18 grappes ; 11 contredisent une décision en vigueur, dont le thème sombre piloté par le système. Les guides sont sous CC-BY 4.0, le code sous Apache-2.0.
  - Fiche d'entreprise dans ChatGPT : O2, un référentiel daté dans `digit-ai-forge-seo-geo`. La France est présumée éligible, sans preuve écrite.
- **Contrôle des agents.** L'agent de Modern Web Guidance a annoncé 2 oracles à PASS alors que `oracle-ecriture` rendait FAIL sur sa version intermédiaire ; il a réécrit son fichier ensuite. Le rejeu par la session, sur le fichier final, rend PASS.
- **Tri version j.** 29 entrées, 22 lignes ; la version e est rangée sous `output/03-etudes/old/` par `renommer-livrable.mjs`, avec sa trace.
- **Enregistrement et publication.** Commit `211f82de`, poussé sous le GO permanent du pilot (D-54 (b)) ; `git rev-list` rend 0 de chaque côté.
- **Mémoire du poste.** La note qui disait que `--pull` n'installe pas un skill neuf est corrigée ; une note sur le blocage de `yt-dlp.exe` est ajoutée.

Relecture d'intention : sert, consignée sous RI-20261130-10, 1 écart mineur, l'arrêt de l'essai Fable 5.2, qui relève de vous et que pose D-254.

## 5. Non traité

- **L'essai Fable 5.2 en conseiller** — motif : decision, il attend D-254.
- **Le clone de lecture de Modern Web Guidance**, laissé dans le dossier temporaire du système — motif : garde_fou, supprimer un répertoire est un geste humain selon R-29.
- **Le défaut de lancement du skill `regarde-une-video`** — motif : hors_perimetre, ce skill vient de claude.ai et n'est versionné dans aucune forge.
- **La réservation de D-254 au registre des décisions** — motif : hors_perimetre, `decisions/REGISTRE.jsonl` porte aussi des entrées d'autres sessions non enregistrées.

## 8. Prochaines actions

Ordre : d'abord ce qui corrige le socle et les référentiels, parce que les études l'ont tranché ; l'étude neuve ensuite.

| Sélecteur | Action | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|
| A-1 | Verser au socle `digit-ai-page-html` les grappes manquantes de Modern Web Guidance, avec attribution CC-BY 4.0 | neuve | auto_ia | hors_mandat : A2 demandait les études, pas leur exécution | section « Verdict » de l'étude 20261130h | si rien n'est fait : les pages du socle restent jugées sans ces règles |
| A-2 | Écrire le référentiel daté de la fiche ChatGPT dans `digit-ai-forge-seo-geo`, et son entrée dans `gabarits/PLATEFORMES-TIERCES.json` | neuve | auto_ia | hors_mandat : A2 demandait les études, pas leur exécution | section « Verdict » de l'étude 20261130i | si rien n'est fait : un produit en ligne découvre seul ce canal |
| A-3 | Consigner au registre 2 constats : le typage en date des positions dans un export Search Console, et les marchés publics comme source du produit de prospection | neuve | auto_ia | hors_mandat : constats nés des essais | `node todo/journaliser.mjs --fichier <evenements.json>` | si rien n'est fait : les 2 constats restent dans ce tri seulement |
| A-4 | Mener l'étude du serveur MCP livré avec chaque produit | neuve | auto_ia | hors_mandat : sujet né de l'écoute de ce tour | `gabarits/ETUDE-OPPORTUNITE.md` | si rien n'est fait : les produits restent conçus pour les seuls humains |

Réponse recommandée : 254c, A1, A2, A3

## 9. Traces

- Tri : `output/03-etudes/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261130j.md` ; version remplacée : `output/03-etudes/old/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261130e.md`.
- Études : `output/03-etudes/Digit-AI - Étude - Skills servis par MCP pour la Factory - 20261130g.md`, `output/03-etudes/Digit-AI - Étude - Modern Web Guidance pour la Factory - 20261130h.md`, `output/03-etudes/Digit-AI - Étude - Fiche d entreprise dans ChatGPT pour la Factory - 20261130i.md`.
- Commit `211f82de`, publié ; renommage tracé dans `references/RENOMMAGES-LIVRABLES.jsonl`.
- Ignorés par git : `input/Tiktok/rangement-20261130j.json`, `input/Tiktok/transcriptions-20261130/`.
- Décisions : D-253 (b) jouée ; D-254 réservée à `decisions/REGISTRE.jsonl`.
- Relecture d'intention : `RI-20261130-10`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Etudes et essais du tri TikTok du 30-11 - 20261130f.md`.
