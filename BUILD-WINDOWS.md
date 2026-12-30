# Générer l'installateur Windows — Pizzeria Saber POS

## Prérequis sur Windows 10/11

1. Installer Node.js 22 LTS.
2. Installer Rust stable avec rustup.
3. Installer Microsoft C++ Build Tools (charge de travail « Développement Desktop en C++ »).
4. Installer WebView2 Runtime (généralement déjà présent sur Windows 10/11).
5. Installer les dépendances Tauri Windows : voir https://v2.tauri.app/start/prerequisites/ .

## Compilation locale

Dans PowerShell, à la racine du dossier du projet :

```powershell
npm install
npm run tauri build
```

Les installateurs seront générés ici :

- `src-tauri/target/release/bundle/nsis/` : installateur `.exe`
- `src-tauri/target/release/bundle/msi/` : installateur `.msi`

## Compilation via GitHub Actions

1. Créer un dépôt GitHub privé et y envoyer le contenu de ce projet.
2. Ouvrir l'onglet Actions.
3. Choisir « Build Windows installers » puis « Run workflow ».
4. À la fin, télécharger l'artefact `Pizzeria-Saber-POS-Windows-Installers`.

## Important

Cette configuration emballe le prototype existant dans une application Tauri. Elle ne transforme pas encore le stockage navigateur en SQLite et ne met pas en place la synchronisation Cloud. Vérifier le build sur un PC Windows et tester l'impression avec la référence réelle de l'imprimante avant tout usage en caisse réelle.
