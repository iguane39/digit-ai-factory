# Fixture verte — demande à une équipe tierce qui pose des questions (TF-3247, RT-68 de Produit-84 du 15/12/2026)

Deux questions, chacune avec ses quatre rubriques ; les faits et préparations du projet sont dits à part.

```text
Prochaines étapes
1. Répondre aux deux questions ci-dessous, une réponse par question, dans la forme attendue.

Question 1 : Le groupe « boutique-lecteurs » existe-t-il déjà dans l'annuaire ?
Constat sourcé : la page Groupes de la console de l'annuaire, lue le 15/12/2026, ne rend aucun groupe de ce nom ; le standard du projet ne dit pas qui crée les groupes.
Réponse attendue : « existe », avec l'identifiant d'objet du groupe (un GUID), ou « n'existe pas », avec le nom du groupe que l'équipe crée.
Proposition avec repli : réutiliser le groupe « boutique-lecteurs » s'il existe. Repli : s'il n'existe pas, le créer sur l'identité de la chaîne de livraison.
Mise en œuvre : l'équipe plateforme pose le groupe dans la console de l'annuaire (Groupes, Nouveau groupe) ; l'équipe produit renseigne son identifiant dans le paramètre « groupe_lecteurs » de la chaîne « Livraison ».

Question 2 : Quelle plage d'adresses réserver pour le sous-réseau de la boutique ?
Constat sourcé : le plan d'adressage du fichier « reseau.md » du dépôt « boutique », section 3, n'attribue aucune plage à la boutique.
Réponse attendue : une plage au format CIDR (par exemple 10.20.4.0/24) et le nom du réseau virtuel qui la porte.
Proposition avec repli : la plage libre suivante du réseau « hub-prod », soit 10.20.4.0/24. Repli : si elle est prise, la plage libre la plus proche indiquée par l'équipe.
Mise en œuvre : l'équipe plateforme réserve la plage dans l'outil d'adressage ; l'équipe produit la reporte dans le paramètre « plage_sous_reseau » de la chaîne « Livraison ».

Faits et préparations du projet (pour information)
- L'application crée ses propres identités et objets d'annuaire : le standard du projet l'établit, aucune question.
- Le nom de l'environnement de production suit la règle GDE0201-R01 : aucune question.
- La version proposée est la dernière version stable, la 4.2.1.

Statut et impacts des actions
Aujourd'hui, l'application utilise un identifiant provisoire, car son inscription n'existe pas encore. La chaîne crée la fiche au lancement, et l'application affichera alors le formulaire d'approbation à la première visite.

Étapes suivantes
1. Ouvrir l'adresse https://boutique.example.org/connexion pour remplir le formulaire d'approbation.
2. Approuver la demande dans la console de l'annuaire.

Vérification finale
Ouvrir https://boutique.example.org/connexion : la page de connexion s'affiche sans erreur.
```
