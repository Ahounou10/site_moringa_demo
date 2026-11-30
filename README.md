# Les Vertus de Moringa — Démonstration

Cette version est une démonstration front-end de la boutique **Les Vertus de Moringa** et de son futur espace d'administration.

## Technologies
- HTML
- CSS
- JavaScript
- `localStorage` pour conserver les modifications de démonstration dans le navigateur

## Lancer le site en local
Ouvrir `index.html` dans un navigateur ou utiliser Live Server dans Visual Studio Code.

## Boutique publique
La page `index.html` présente la boutique, le catalogue, le panier et le parcours de commande WhatsApp simulé.

## Espace administrateur
Ouvrir `admin/connexion.html` ou cliquer sur « Accès administrateur » dans le pied de page.

Identifiants de démonstration :
- E-mail : `admin@demo.ci`
- Mot de passe : `moringa2026`

Pages disponibles :
- Tableau de bord
- Produits (ajout, modification, suppression, visibilité et stock)
- Catégories (ajout, modification et suppression)
- Commandes (suivi et changement de statut)
- Clients
- Paiements (présentation indicative)
- Livraison (zones et frais)
- Paramètres de la boutique

## Données de démonstration
Les données sont fictives et enregistrées dans le `localStorage` du navigateur. Elles ne sont pas envoyées à un serveur et ne sont pas partagées entre les appareils. La réinitialisation des données est disponible dans les paramètres.

La connexion est volontairement simulée : les identifiants sont visibles dans le code et ne constituent pas une sécurité réelle. Ne pas utiliser cette interface pour gérer une vraie boutique ou des données de clients.

Les moyens de paiement affichés sont illustratifs. Aucun paiement réel, webhook ou suivi opérateur n'est intégré.

## Publication
Ce dépôt est destiné à être publié avec GitHub Pages.

Le projet de production PHP/MySQL reste dans le dépôt [site_moringa](https://github.com/Ahounou10/site_moringa).
