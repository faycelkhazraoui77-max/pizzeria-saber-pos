# Pizzeria Saber POS — prototype v0.1.0

Interface de caisse en français pour une pizzeria tunisienne : vente, panier, commandes, cuisine, livraison, catalogue et rapports CSV. Les données de démonstration sont conservées dans le stockage local du navigateur.

## Lancer le prototype

Prérequis : Node.js 20+ et npm.

```bash
npm install
npm run dev
```

Ouvrir l'adresse locale indiquée par Vite. Pour générer les fichiers web :

```bash
npm run build
```

## Inclus

- Nom commercial : Pizzeria Saber
- Devise affichée : TND (DT)
- Tailles pizza : Petite, Moyenne, Grande
- Modes : Sur place, À emporter, Livraison
- Paiements enregistrés : Espèces, Carte, Mixte
- Ticket 80 mm via la boîte d'impression Windows du navigateur
- Gestion des statuts de commande
- Export des commandes en CSV
- Schéma SQLite de départ : `database/schema.sql`

## Limites importantes de cette version

Ceci est un **prototype fonctionnel de démonstration**, pas encore un logiciel de caisse prêt pour exploitation commerciale. La persistance actuelle utilise `localStorage` du navigateur, et non SQLite. La base SQLite fournie est le schéma cible, elle n'est pas encore raccordée à l'interface. La synchronisation cloud, les paiements mixtes avec ventilation réelle, la gestion complète des recettes et mouvements de stock, les comptes utilisateurs, la clôture de caisse, les sauvegardes, et le packaging Windows `.exe` restent à implémenter et tester.

Ne pas utiliser cette maquette comme unique système de caisse réel avant raccordement de SQLite, sauvegardes et tests de restauration, contrôles d'accès et validation fiscale/comptable locale.

## Prochaine étape de développement

1. Ajouter Tauri 2 et le plugin SQLite pour persistance locale transactionnelle.
2. Remplacer `localStorage` par des commandes DB et migrer les données de test.
3. Implémenter paiements ventilés, clôture de caisse et journal d'audit.
4. Connecter les recettes aux mouvements de stock dans une transaction avec la commande.
5. Ajouter une API et une file de synchronisation idempotente vers PostgreSQL.
6. Tester l'imprimante ESC/POS 80 mm réelle et générer un installateur Windows signé.

## Application Windows (Tauri 2)

Le projet contient maintenant le squelette Tauri 2 et la configuration de packaging Windows.

- Compilation locale : lancer `BUILD-INSTALLER-WINDOWS.bat` sur Windows après installation des prérequis Tauri.
- Compilation cloud : pousser le projet sur GitHub puis exécuter le workflow `Build Windows installers` dans l'onglet Actions.
- Guide détaillé : `BUILD-WINDOWS.md`.

Les installateurs `.exe` et `.msi` sont produits par la compilation Windows ; ils ne sont pas inclus dans cette archive source. Le prototype conserve encore les données dans `localStorage` : SQLite et la synchronisation Cloud ne sont pas encore intégrées.
