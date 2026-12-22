---
role: résultat de l'essai court d'agent-desktop sur ce poste Windows, demandé par la réponse « A2 » du 22/12/2026 au tri des favoris TikTok
destinataire: humain
---

# Essai d'agent-desktop sur PowerPoint — 20261222e

## Le résultat et sa recommandation

L'essai réussit sur les 2 points mesurés. Sur ce poste Windows, l'outil rend 101 éléments actionnables de la fenêtre de PowerPoint. Un clic par référence ouvre l'onglet « Affichage » sans déplacer la souris ni prendre le premier plan.

Un troisième point, hors de la mesure demandée, échoue : le contenu de la diapositive ne se lit pas. L'outil sait donc commander une application, pas vérifier ce qu'un livrable affiche.

Recommandation : ne rien installer aujourd'hui. Aucun besoin du registre ne demande de commander une application du poste, et la vérification d'un livrable passe déjà par son fichier. L'outil est désinstallé ; il se réinstalle en une commande le jour où un besoin se présente.

## Ce qui a été mesuré

Mesure demandée, mot pour mot : « Sur ce poste Windows, installer l'outil, ouvrir une présentation dans PowerPoint, puis compter les éléments que `agent-desktop snapshot` rend et vérifier qu'un clic par référence aboutit sans déplacer la souris. »

| Point | Résultat | Preuve relevée le 22/12/2026 |
|---|---|---|
| Installation | Réussie | `npm install -g agent-desktop@1.4.1`, 1 paquet, licence Apache-2.0 ; `agent-desktop status` rend `platform: windows` et l'accessibilité accordée, sans réglage |
| Relevé de la fenêtre | 101 éléments actionnables, relevé complet | 34 boutons, 19 entrées de menu, 16 bascules, 11 onglets, 11 boutons de menu, 10 autres ; chaque onglet du ruban porte son nom en français |
| Clic par référence | Abouti et vérifié | le clic sur l'onglet « Affichage » rend `delivered_verified` ; le relevé suivant le marque `selected` et montre ses commandes (Trieuse de diapositives, Règle, Quadrillage) |
| Souris | Inchangée | position 911,2030 avant et après le clic |
| Premier plan | Inchangé | la fenêtre active reste l'éditeur de code avant et après le clic |
| Contenu de la diapositive | Non lu | le relevé entier compte 106 nœuds ; la zone de la diapositive n'y est qu'un nœud « image » sans nom |

## Limites de l'essai

- Le nom de l'application n'est pas « PowerPoint » : la commande demande `POWERPNT.EXE`, le nom rendu par `agent-desktop list-apps`. Le premier essai a échoué sur ce point.
- La présentation d'essai est un fichier de contrôle de `digit-ai-forge-design`, sans texte ni donnée de client. Une diapositive avec du texte exposerait peut-être ses zones : ce n'est pas mesuré.
- Une seule application est essayée. Excel, un logiciel de comptabilité ou une application Electron ne sont pas mesurés.
- L'outil garde ses relevés dans un dossier `.agent-desktop` du profil. Le README prévient qu'ils peuvent contenir le contenu privé du poste. Ce dossier est supprimé après l'essai.

## L'état du poste après l'essai

Le PowerPoint ouvert pour l'essai est fermé, sa copie de présentation supprimée, le paquet désinstallé (`npm uninstall -g agent-desktop`) et le dossier d'état retiré. Rien d'autre n'a changé.

## Quand rouvrir

L'outil vaut une réinstallation si un produit doit agir dans une application sans API : saisir dans un logiciel de bureau, piloter un export. L'étude `output/03-etudes/20261019-etude-opportunite-pilotage-ordinateur-a-distance.md` avait écarté l'outil Computer Use de l'API pour sa clé payante. agent-desktop lève cette objection : il tourne en local, sans clé.

Source : [agent-desktop](https://github.com/vercel-labs/agent-desktop), consultée le 22/12/2026, version 1.4.1 du paquet npm.
