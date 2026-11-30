---
role: instruction d'un candidat entre `candidat` et `decide` : la typologie de surface doit-elle proposer d'office aux produits à comptes un accès des agents par serveur MCP
destinataire: humain
---

# Étude d'opportunité — Serveur MCP livré avec chaque produit — 20261130k

Pour vous, la réponse est oui, avec une force réduite. MCP (Model Context Protocol) est le protocole par lequel un agent appelle les outils d'un service. La typologie de surface de `enumere-la-surface` peut proposer d'office aux produits à comptes un accès des agents par serveur MCP. Elle le fait en avertissement non bloquant : la preuve tient en 1 témoignage, et 0 retour de produit le réclame.

Les droits de l'utilisateur fixent le plafond de l'agent. Ils ne le rendent pas sûr : l'attaque du serveur MCP de GitHub, publiée le 26/05/2025, s'est jouée avec ces droits. Une décision vous revient : autoriser ou non la candidature décrite en section 5. Une revue est posée au 15/04/2027.

**Provenance**

- Émetteur : agent `redacteur`, famille Sonnet, pour l'orchestrateur, le 30/11/2026.
- Verdict d'arbitre, joué le 30/11/2026 sur ce fichier : `oracle-etude-opportunite` PASS (E1 à E10) ; `oracle-ecriture` PASS. Les avertissements éventuels figurent dans le message de remise.
- Hypothèses non résolues : H1 à H7, ci-dessous.

Les hypothèses non résolues :

- H1. Le seul témoignage est une vidéo de 158 secondes d'un créateur qui dit mettre ce serveur en place « systématiquement » (transcription, 00:33 à 00:41). Aucun nombre de clients, aucun usage, aucun incident n'y figure.
- H2. La mesure du parc repose sur des marqueurs de code, pas sur une lecture de chaque produit. 3 dépôts positifs sur 5 sont relus, 2 ne le sont pas. Les produits livrés hors de `c:\dev` ne sont pas comptés.
- H3. La page OWASP LLM06:2025 porte l'édition 2025 et aucune date de publication. Sa date exacte n'est pas vérifiée, et elle peut tomber au bord de la fenêtre de 24 mois.
- H4. Les pages web citées sont lues par un outil de lecture qui extrait et résume. Les phrases entre guillemets sont celles qu'il a rendues, non relues à l'octet.
- H5. Aucun serveur MCP à comptes n'a été construit ni essayé. Les 5 critères de l'option O2 viennent des sources, ils ne sont pas éprouvés.
- H6. La revue des 3 candidats de TF-1908, prévue le 30/11/2026 par la typologie (ligne 106), n'est pas jouée ici.
- H7. Aucune entrée n'est écrite au ledger du run : la consigne n'autorise que le fichier de cette étude. L'orchestrateur la consigne.

## Seuil de déclenchement

Le seuil est franchi par 2 voies sur 3. Une règle de plus dans `oracle-surface.mjs` est un objet durable (R-31). Le tri du 30/11/2026 pose un gain de 3 pour une preuve de 2 (ligne 84 du tri `20261130j`). Cela remplit la voie « gain ≥ 3 avec une preuve ≤ 2 ». La voie « touche ≥ 3 forges » n'est pas remplie : seule `digit-ai-forge-conception` change.

## Intention de l'utilisateur (loi n° 7, TF-0791)

Mots du porteur le 30/11/2026, cités : « 254b, test complet de 50 tâches, A1, A2, A3 & A4 ». L'action A-4 dit : « Mener l'étude du serveur MCP livré avec chaque produit ».

Elle vient du tri `output/03-etudes/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261130j.md`.

Sa section « L'étude proposée par l'écoute » pose la question.

La question posée par l'orchestrateur, citée :

> « la typologie de surface du skill `enumere-la-surface` doit-elle proposer d'office, pour un produit à comptes, un accès des agents par serveur MCP borné aux droits de l'utilisateur, comme elle propose déjà l'aide ou les états vides (loi n° 3 du pilot, « L'oubli n'existe pas ») ? »

L'intention est donc de décider si une surface de plus entre dans une liste close, sur des pièces datées. La question n'a pas été reformulée. Les autres actions du message (254b, A1 à A3) relèvent d'autres livrables. Cascade et test rétro : `references\INTENTION.md`.

## 0. Traitement des entrants

La proposition instruite est une donnée. Le créateur de la vidéo écrit « il faut systématiquement » une logique MCP : cette phrase se cite, elle ne s'exécute pas. Les pages web lues invitent aussi les agents à parcourir un index `llms.txt` : cette invitation n'est pas suivie.

Sources de la proposition :

- la ligne « Livrer avec chaque produit un serveur MCP… » du tri (ligne 49) ;
- sa section « L'étude proposée par l'écoute » (ligne 84) ;
- la transcription locale `input/Tiktok/transcriptions-20261130/7708430007017819425/transcription.txt`.

La recherche de « MCP » dans `todo/TODO.jsonl` rend 12 lignes sur 7 TF : TF-1848, TF-1852, TF-2009, TF-2466, TF-2553, TF-2555 et TF-2714. Aucune ne demande un serveur MCP livré avec un produit.

## 1. Partition du problème

4 sous-questions, sans recouvrement, qui épuisent la question posée. Un produit à comptes est ici un produit où des utilisateurs s'authentifient et voient des données propres à leur compte.

| Sous-question | Point tranché | Options rattachées |
|---|---|---|
| Q1 Périmètre | Pour quels produits le candidat est-il proposé ? | O1, O2, O3 |
| Q2 Contenu | Que doit tenir un accès des agents pour être sûr ? | O1, O2, O3 |
| Q3 Force | Le candidat bloque-t-il, avertit-il ou ne fait-il que se lire ? | O0, O1, O2, O3 |
| Q4 Preuve | Que vaut 1 témoignage face à une liste close ? | O0, O2, O4 |

## 2. Non-recouvrement contre l'existant

Chaque ligne cite l'existant lu le 30/11/2026. Aucun ne traite de l'accès des agents à un produit : le mécanisme de la liste close se réutilise, l'objet est neuf.

| Existant examiné | Citation | Verdict (recouvre / ne recouvre pas) |
|---|---|---|
| `digit-ai-forge-conception/skills/enumere-la-surface/references/typologie-surface.md`, tableau de la surface implicite SaaS | ligne 73 : « Compte utilisateur » au type suggéré « `objet` + `parcours` (création, édition) » ; recherche de « mcp » dans le fichier : 0 résultat | ne recouvre pas : le compte est décrit, jamais l'accès d'un agent à ce compte |
| même fichier, règle d'élargissement | lignes 56-57 : « L'élargir est une décision, pas une commodité » | recouvre le mécanisme à suivre, pas l'objet |
| `skills/enumere-la-surface/SKILL.md` | ligne 101 : « les dix-neuf clés de la liste close » ; recherche de « mcp » : 0 résultat | ne recouvre pas |
| `oracles/oracle-surface.mjs` de la forge conception | lignes 3-5 : « S4 surface implicite SaaS (TF-0811) ; S5 surface implicite d'un registre, en avertissement (TF-1655) ; S6 clé `parcours` du référentiel (TF-2253) ; S7 fonctions de base de l'outil de référence (TF-2854) » | ne recouvre pas ; la règle S8 serait la suivante |
| `catalogues/CATALOGUES.md`, cat-asc-05 | ligne 189 : « Juger le serveur MCP de Supabase donné à un agent » | ne recouvre pas : côté agent qui consomme un serveur |
| `digit-ai-forge-agents-security/README.md` | ligne 227 : « Ce qui n'est pas jugé : les autres serveurs MCP » | ne recouvre pas : aucun oracle ne juge un serveur livré par un produit |
| `digit-ai-forge-agents-security/references/mapping-owasp-llm.md` | ligne 83 : « LLM06 Excessive Agency … la mieux couverte », par des règles sur les définitions d'agent, les journaux d'outils, les workflows et le MCP de Supabase | recouvre une part du risque côté agent, pas la surface d'un produit |
| `references/INTEGRATIONS-FOURNISSEURS.md` | ligne 263 : « Serveurs MCP de lecture » (`google-ads-mcp`, `analytics-mcp`) | ne recouvre pas : MCP consommé par un agent |
| `digit-ai-forge-development`, skill `integre-openai-gemini` | `SKILL.md` ligne 49 : « Installer un serveur MCP ou un skill sur le poste … relève d'une décision humaine » ; 5 occurrences de « MCP » dans le dépôt, toutes côté consommation | ne recouvre pas |
| `digit-ai-forge-conception/skills/qualifie-l-entrant/references/entrants.md` | ligne 186 : « il installe un serveur MCP et un skill tiers » ; seul fichier de la forge qui cite MCP | ne recouvre pas : consommation |
| skill `mcp-builder` | tri `20261130j` ligne 62 : le parc écrit « ses connecteurs par `mcp-builder` » | recouvre le moyen de construire un serveur, pas la décision de le proposer |

## 3. État de l'art daté

10 sources, toutes lues le 30/11/2026. Seule la source 6 sert aussi de témoin d'essai.

1. Projet MCP, « Authorization », révision 2026-07-28, `modelcontextprotocol.io/specification/2026-07-28/basic/authorization`.
2. Projet MCP, « Security Best Practices », révision 2026-07-28, `modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices`.
3. SDK TypeScript officiel de MCP, version 2 « implementing the 2026-07-28 MCP spec », 13,8 k étoiles, `github.com/modelcontextprotocol/typescript-sdk`.
4. Atlassian, « Authentication and authorization » du serveur Rovo MCP, mise à jour le 02/09/2026, `developer.atlassian.com/cloud/rovo-mcp/guides/authentication-and-authorization/`.
5. Notion, « Get started with MCP », sans date affichée, `developers.notion.com/guides/mcp/get-started-with-mcp` ; l'ancien point d'accès SSE y est annoncé comme retiré le 23/02/2027.
6. data.gouv.fr, dépôt `datagouv/datagouv-mcp`, licence MIT, 1,6 k étoiles, essai du 30/11/2026 dans le tri `20261130j` : version 1.30.0, 10 outils en lecture seule.
7. OWASP GenAI, « LLM06:2025 Excessive Agency », édition 2025, page sans date, `genai.owasp.org/llmrisk/llm062025-excessive-agency/`.
8. OWASP GenAI, « Top 10 for Agentic Applications », 09/12/2025, `genai.owasp.org/2025/12/09/owasp-top-10-for-agentic-applications-the-benchmark-for-agentic-security-in-the-age-of-autonomous-ai/`.
9. Invariant Labs, « GitHub MCP exploited », 26/05/2025, `invariantlabs.ai/blog/mcp-github-vulnerability`.
10. Billet « The lethal trifecta », 16/06/2025, d'un développeur indépendant.

Ce que ces sources établissent :

- **Autorisation.** Dans la révision 2026-07-28, l'autorisation reste facultative. Un serveur en HTTP la suit par défaut (SHOULD), un serveur en stdio lit ses identifiants dans l'environnement. Le serveur protégé joue le rôle de serveur de ressources OAuth 2.1. Il publie ses métadonnées (RFC 9728, MUST) et vérifie que chaque jeton lui est destiné (RFC 8707, MUST). Il n'accepte ni ne transmet aucun autre jeton (source 1).
- **Enregistrement des clients.** L'enregistrement dynamique (RFC 7591) est déprécié depuis cette révision. Les documents de métadonnées de client sont le chemin recommandé (sources 1 et 2).
- **Droits.** La spécification authentifie l'appelant. Elle ne dit pas comment un jeton se lie aux droits d'un utilisateur dans un produit. Elle liste comme erreur courante le fait de tenir les scopes d'un jeton pour suffisants sans logique d'autorisation côté serveur. Elle recommande de tirer l'identifiant d'utilisateur du jeton vérifié, jamais d'une valeur fournie par le client (source 2).
- **Attaques propres au serveur.** Le passage d'un jeton tel quel à une API aval est interdit. Un serveur qui sert de proxy OAuth doit recueillir un consentement par client. Une poignée d'état devinée ne vaut jamais authentification (source 2).
- **Moyens.** Le SDK officiel en version 2 implémente la révision 2026-07-28, fournit le transport Streamable HTTP et des aides d'authentification côté serveur (source 3). Les SDK des autres langages ne sont pas lus.
- **Atlassian.** La page écrit : « every action respects the authenticated user's existing access controls and permissions ». OAuth 2.1 est le mécanisme principal (source 4).
- **Notion.** L'assistant « can read and update content that you can access in the selected workspace ». Un administrateur peut interdire d'ajouter des serveurs MCP (source 5).
- **data.gouv.fr.** Le serveur n'a aucune authentification et n'offre que des outils en lecture seule, sur des données publiques (source 6).
- **Risque.** OWASP nomme 3 causes d'agence excessive : fonctions en trop, permissions en trop, autonomie en trop. Parmi ses parades figurent l'exécution dans le contexte de l'utilisateur, l'approbation humaine des actions à fort impact et la réduction des fonctions (source 7). La liste agentique du 09/12/2025 ajoute ASI02 « Tool Misuse » et ASI03 « Identity & Privilege Abuse » (source 8).
- **Cas réel.** Une issue piégée dans un dépôt public a fait lire des dépôts privés à un agent. Il les a publiés dans une demande de fusion publique. L'agent agissait avec les droits légitimes de l'utilisateur, via le serveur MCP de GitHub. L'article propose de limiter l'agent à 1 dépôt par session et de surveiller ses appels (source 9).
- **Cadre.** Le risque naît de 3 conditions réunies : un accès à des données privées, un contenu non fiable lu par l'agent, un moyen d'envoyer des données à l'extérieur. Le remède donné est d'éviter la combinaison (source 10).

Ce que cela fait pour la question. Le moyen existe, il est standardisé et outillé. Les éditeurs de SaaS qui l'ont adopté bornent l'agent aux droits de l'utilisateur. Ce plafond ne suffit pas : l'incident de 05/2025 l'a respecté. Un candidat de typologie doit donc porter des critères plus fins que « les droits de l'utilisateur ».

## 3 bis. Ce que le parc montre

Mesures du 30/11/2026, en lecture seule, par un script jetable non versé. Il examine les dépôts de `c:\dev`, hors forges, hors pilot et hors dossiers qui commencent par « _ ». Les fichiers viennent de `git ls-files` ou, à défaut, du listage du dossier.

| Mesure | Résultat |
|---|---|
| Dépôts examinés | 21 |
| Dépôts avec du code lisible | 19 |
| Dépôts avec un marqueur de comptes (dépendance d'authentification, ou 2 familles de motifs dans le code source) | 5 |
| Marqueurs relus et confirmés | 2 : Produit-61 (hachage et contrôle de mot de passe par bcrypt), Produit-83 (état de session côté interface, avec connexion et déconnexion) |
| Marqueur relu et écarté de la liste sûre | 1 : Produit-82, où bcrypt sert à fabriquer le fichier de mots de passe des instances que l'outil déploie |
| Marqueurs non relus | 2 dépôts sans pseudonyme, dont 1 n'est pas un dépôt git |
| Dépôts qui déclarent un serveur MCP | 0 |
| Fichiers de `input/00-retours` qui citent MCP | 6 sur 699 entrées, tous sur un MCP consommé par un agent (Google, Microsoft 365, lecteur isolé) |

Lecture. Sur 19 dépôts à code lisible, 4 à 5 portent des comptes (21 % à 26 %), et aucun n'offre d'accès aux agents. La mesure compte des marqueurs, pas des produits livrés : elle borne la taille du besoin, elle ne la prouve pas.

Le témoignage dit, à la lettre :

- « chaque utilisateur peut déployer un ou des agents qui vont pouvoir aller taper dans ce mcp » (00:41 à 00:49) ;
- « ils n'ont jamais plus d'accès que ce que l'utilisateur propriétaire peut faire » (00:55 à 01:01).

Il compare la logique MCP à la logique responsive (02:10 à 02:31). Il décrit une intention de conception, jamais un contrôle : la phrase sur les droits n'est accompagnée d'aucune preuve.

## 4. Options — jeu fermé O0-O4

- **O0 — ne rien faire.** Garder la typologie à 19 clés d'office et 3 clés de registre. Le coût du statu quo se chiffre par analogie. La liste a grandi 3 fois après un retour de produit livré :
  - l'aide et l'onboarding (RC-3, typologie lignes 43-52) ;
  - 3 candidats de TF-1908 (typologie lignes 84-86) ;
  - 3 candidats de TF-2120 (typologie lignes 87-89).

  Aujourd'hui, 4 à 5 produits à comptes n'ont aucun accès agent, et nulle part n'est écrit qu'on l'a décidé ainsi. La réfutation est faible : elle repose sur 3 précédents. Aucun retour ne réclame ce serveur.
- **O1 — une 20e clé bloquante.** Ajouter la clé à la règle S4, au même régime que les 19 autres : retenue ou écartée, sinon FAIL. Coût : complexité moyen, durée moyen ; elle exclut la souplesse. S4 n'infère pas la condition « comptes », donc tout produit web écrit au moins 1 écart. Un référentiel déjà scellé échoue sur la clé neuve. Les règles neuves S5 et S7 ont choisi l'avertissement pour cette raison (typologie lignes 280-283 et 332-333). 1 témoignage ne justifie pas un FAIL.
- **O2 — un candidat conditionnel, jugé en avertissement.** Ajouter la clé `acces-agents`, « Accès des agents (serveur MCP) ». Elle est proposée si et seulement si le produit a des comptes utilisateurs et des données propres à chaque compte. Types suggérés : `point-entree` (un serveur MCP en HTTP, à adresse stable) et `regle` (un agent n'a jamais plus de droits que l'utilisateur qui l'autorise). Une règle S8 de `oracle-surface` avertit, sans bloquer, quand le candidat n'est ni retenu ni écarté. Coût : complexité moyen, durée moyen. Elle exclut le blocage, les produits sans compte et un serveur livré par la Factory elle-même, et ne tranche pas entre MCP et une autre interface pour agents.
- **O3 — une ligne de prose, sans clé.** Écrire dans la typologie que les produits à comptes peuvent envisager un accès des agents. Coût : complexité simple, durée court. Elle exclut l'écart écrit, daté et décidé par un humain. Sans lui, un oubli et un arbitrage se ressemblent, ce que la typologie refuse depuis TF-0811 (lignes 169-173).
- **O4 — un essai avant toute règle.** Construire un serveur MCP minimal sur 1 produit à comptes déjà bâti, avec les critères de l'option O2, puis mesurer. Coût : complexité complexe, durée long. Elle demande un run chez un produit, donc une décision humaine (`CLAUDE.md` du pilot : « le pilot n'y intervient que sur run demandé »). Elle exclut tout changement de la typologie avant la mesure. Elle remplace 1 témoignage par 1 mesure sur 1 produit.

Les 5 critères d'acceptation qui accompagneraient le candidat de l'option O2 :

1. Un jeton propre au serveur : le serveur valide l'audience du jeton (RFC 8707) et refuse tout autre jeton. Il ne le transmet à aucune API aval.
2. Des droits identiques à ceux de l'interface. Avec 2 comptes, un agent du compte A n'obtient aucune donnée du compte B ; le jeu de cas s'écrit à l'avance, et la fuite attendue est de 0.
3. La lecture seule par défaut : chaque outil d'écriture ou de suppression est un scope distinct, demandé au besoin (scope minimal, source 2).
4. Une approbation humaine avant toute action destructrice, ou une raison écrite de s'en passer (parade de la source 7).
5. Un journal par appel qui nomme l'utilisateur et l'agent, et une révocation de l'accès que l'utilisateur déclenche seul.

Le candidat s'écarte avec une raison écrite et une décision humaine référencée, comme les 19 autres. Raisons attendues : données publiques, utilisateur unique, document autoportant, aucun outil sûr à exposer.

## 5. Verdict

- **Option retenue** : O2, un candidat conditionnel jugé en avertissement non bloquant.
- **Coût** : complexité moyen · durée moyen. Environ 100 000 jetons pour éditer le skill, la typologie et la règle S8, écrire les fixtures rouge et verte et rejouer les self-tests (estimation, non mesurée). Dette : 1 règle de plus dans un oracle de 7 règles. Les 5 critères suivent la spécification, dont la prochaine révision est annoncée pour mars 2027 (étude `20261130g`, ligne 95).
- **Candidature(s) émise(s)** : aucune par cette étude, qui n'écrit que son fichier. L'orchestrateur peut poser au registre 1 candidat pour `digit-ai-forge-conception` : clé `acces-agents`, règle S8 en avertissement, 5 critères, sortie de la liste après 3 écarts. L'élargissement d'une liste close est une décision humaine (typologie, lignes 56-57).
- **Plan de revue** : 15/04/2027, ou au premier produit à comptes qui passe l'énumération avec le candidat si c'est plus tôt. À cette date, relire la section « Authorization » de la spécification en vigueur. Retirer le candidat s'il est écarté sur 3 produits à comptes, comme la typologie le prévoit pour TF-1908 (lignes 106-107). Rouvrir par O4 s'il est retenu par un produit, pour mesurer les 5 critères sur un serveur réel.
- **Test rétro** : l'élément opérationnel est un candidat conditionnel, une règle S8 en avertissement, 5 critères et une règle de sortie.
  - Tactique : chaque produit à comptes écrit sa décision sur l'accès des agents, retenue ou écartée, dans son référentiel.
  - Stratégie : l'oubli n'existe pas (loi n° 3). Le réglage sûr s'applique à la création (loi n° 8, R-66), donc le serveur proposé est en lecture seule par défaut.
  - Intention : décider si la typologie propose cet accès d'office. La remontée ne rompt nulle part. Un seul élément est retiré : la force bloquante, que la preuve de niveau 2 ne soutient pas.
  - « Doit-elle le proposer d'office ? » Oui, pour les produits à comptes, comme l'aide ou les états vides.
  - « Borné aux droits de l'utilisateur ? » C'est le plafond, que les 5 critères complètent : lecture seule, approbation, journal.
  - « Le témoignage suffit-il ? » Non pour bloquer, oui pour demander une décision écrite : une ligne d'écart coûte moins qu'un oubli.
  - « Pourquoi pas O0 ? » La réfutation est faible, et la revue est le moyen de la corriger par des faits.
