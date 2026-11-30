# Les Vertus de Moringa

Site vitrine et interface d’administration de la boutique.

## Lancer le site en local
Ouvrir `index.html` avec Live Server dans Visual Studio Code.

## Boutique
- Catalogue, filtres, détails des produits et panier.
- Formulaire de commande avec coordonnées du client.
- Choix du paiement à la livraison : espèces, Orange Money, MTN MoMo, Moov Money ou Wave.
- Référence de commande générée lors de la validation.
- Page de suivi accessible depuis la navigation : `suivi.html`.

## Administration
Accès : `admin/connexion.html`

Identifiants d’accès actuels :
- E-mail : `admin@lesvertusdemoringa.ci`
- Mot de passe : `moringa2026`

Rubriques : tableau de bord, produits, catégories, commandes, clients, paiements, livraison et paramètres.

Le tableau de bord et la liste des commandes affichent la date et l’heure d’enregistrement. Les paiements restent à encaisser jusqu’à confirmation manuelle par le vendeur. Une commande annulée n’est pas automatiquement considérée comme remboursée.

## Limites techniques de cette version
Cette version est réalisée en HTML, CSS et JavaScript. Les données sont conservées dans le `localStorage` du navigateur : elles ne sont pas synchronisées entre plusieurs appareils ou navigateurs. Le suivi d’une commande fonctionne donc dans le navigateur où la commande a été enregistrée.

La connexion administrateur est une simulation front-end et ne constitue pas une protection suffisante pour une mise en production. Aucun paiement numérique n’est exécuté automatiquement. Le vendeur confirme le règlement reçu à la livraison.

La version PHP/MySQL destinée à la mise en production sera développée séparément dans le dépôt [site_moringa](https://github.com/Ahounou10/site_moringa), en reprenant les fonctionnalités validées ici.
