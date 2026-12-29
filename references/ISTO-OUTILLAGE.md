# L'outillage : contrôles et outils d'ISTO

Ces contrôles outillent la méthode de `references/INTENTION.md`. Aucun ne juge qu'une capture est la vraie, qu'une
ligne sert son effet, ni qu'un livrable sert : seul le test du lecteur, puis la mesure, le disent. Les contrôles ajoutés
par la 3.2 avertissent, ils ne refusent rien.

| Où | Contrôle | Vérification |
|---|---|---|
| Réception d'une demande | `oracles/hook-lexique.mjs`, le hook de réception | il garde le message du tour et rappelle la capture à écrire ; il ne lit pas la demande à la place de la session |
| Capture et fil | `scripts/capture.mjs` | la demande citée, les 4 pièces, le fil, l'heure, chaque citation retrouvée dans le message gardé ; il avertit d'une capture entièrement déduite |
| Restitution, bloc 1 | `oracles/oracle-synthese.mjs`, règle S191 de l'usage ; `oracles/hook-restitution.mjs` | la ligne « Usage » d'un tour de travail ; l'enregistrement de la capture et du fil avant le premier acte de production |
| Restitution, bloc 4 | `oracles/oracle-synthese.mjs`, règle S192 du test du lecteur | la ligne « Test du lecteur » d'un tour qui a écrit un livrable |
| Lancement d'un agent | `oracles/hook-flotte.mjs` | l'usage et la ligne du fil, recopiés dans la consigne d'un agent qui écrit |
| Exigences d'un produit | `oracles/oracle-tracabilite.mjs` de forge-conception | le champ `fil` : l'exigence sans ligne, et la ligne sans exigence quand ses opérations en annoncent une |
| Étude | `oracles/oracle-etude-opportunite.mjs`, gabarit `gabarits/ETUDE-OPPORTUNITE.md` | la réponse en tête, la section des usages, les bornes avec leur alternative |
| Capture d'un produit | `gabarits/HERITAGE.json`, mode « présence » de `forge/CAPTURE.md` ; `oracles/hook-ouverture.mjs` | que le fichier de capture existe ; l'ouverture avertit d'une capture sans fil |
| Accord qui ne vient pas | `oracles/hook-ouverture.mjs`, relevé des décisions | les décisions posées depuis plus de 30 jours sans réponse |
| Mesure | `scripts/premier-coup-juste.mjs` | les indicateurs et les seuils de la section 6 |

Sont neufs : la réception, la capture et le fil, le lancement d'un agent, les exigences. Sont étendus : le bloc 1 de la
restitution, la capture d'un produit, la mesure.

Les 3 contrôles qui coûtent à chaque demande ont un seuil, fixé avant leur application :

| Contrôle | Seuil tenu quand | Sinon |
|---|---|---|
| Le rappel et l'enregistrement de la capture | 8 captures sur 10 précèdent la première écriture | la décision revient au porteur : durcir le rappel ou le retirer |
| Le fil et sa vérification, les étapes 4 et 5 | elles relèvent au moins 1 rupture sur leurs 20 premiers livrables | un rejeu à écart connu vérifie qu'elles détectent, puis la décision revient au porteur |
| Le coût d'une passe | sa médiane du mois tient sous 60 000 jetons | la décision revient au porteur : alléger la passe ou la garder ; les passes continuent d'ici là |

Les autres contrôles neufs n'ont pas de seuil propre : ils suivent le fil et sortent avec lui.

Outil du test du lecteur : `node scripts/relecture-intention.mjs --preparer lecteur --demande <f> --livrable <f>
[--questions <f>]` rend la consigne des étapes 1 à 3, ou de la seule étape 1 pour un livrable courant. `--preparer fil`
rend celle des étapes 4 et 5, à envoyer ensuite. Depuis le 29/12/2026 (décision D-352 (a)), la consigne porte le texte
du livrable : le relecteur ne lit qu'elle, et le second envoi ne recopie que ses corrections. Longue, elle se remet par
son fichier, lu en un seul appel.
Depuis le 29/12/2026 (décision D-355 (a)), les lectures sont fermées : le relecteur n'ouvre aucun fichier et liste ce qu'il
n'a pas pu vérifier, dans une section « Non vérifié » (au plus 5 points). `--preparer verification --reponse <réponse>`
en fait la consigne d'un agent `verificateur`, qui rejoue chaque point et rend « confirmé », « infirmé » ou
« introuvable ». Limite : rien n'observe que la session lance ce rejeu, ni que le relecteur n'ouvre aucun fichier, hors
sa fiche d'exécution.
`--consigner`
inscrit le résultat au registre `todo/relectures-intention.jsonl`, avec 3 comptes : promesses non tenues, orphelins,
liens qui ne tiennent pas, et le nombre de points non vérifiés.

Versions : 3.2.1 du 29/12/2026, décision D-355 (a) ; 3.2.0 du 24/12/2026, décisions D-320 (a) et D-321 (a) ; 3.1.1 et 3.1.0 du 22/12/2026, décisions A7 et D-312 (a) ; 3.0.0 du
20/12/2026, décisions D-308 (b) et D-309 (a). ISTO porte la loi transverse n° 7 du noyau, née du retour humain du
01/09/2026 (TF-0791). Les versions antérieures et leurs tableaux de retraits restent lisibles dans l'historique git de
`references/INTENTION.md`, au commit `a3964a69` pour la 3.1.1.
