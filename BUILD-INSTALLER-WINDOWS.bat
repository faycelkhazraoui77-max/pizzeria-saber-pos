@echo off
setlocal
cd /d "%~dp0"
echo ================================================
echo   PIZZERIA SABER POS - BUILD INSTALLATEUR WINDOWS
echo ================================================
where node >nul 2>nul || (echo ERREUR: Node.js est introuvable. & pause & exit /b 1)
where npm >nul 2>nul || (echo ERREUR: npm est introuvable. & pause & exit /b 1)
where cargo >nul 2>nul || (echo ERREUR: Rust/Cargo est introuvable. Installez Rust stable. & pause & exit /b 1)
echo Installation des dependances...
call npm install
if errorlevel 1 (echo Echec npm install. & pause & exit /b 1)
echo Compilation des installateurs NSIS (.exe) et MSI...
call npm run tauri build
if errorlevel 1 (echo Echec de compilation. Verifiez les prerequis Tauri Windows. & pause & exit /b 1)
echo.
echo Compilation terminee. Cherchez les fichiers dans :
echo src-tauri\target\release\bundle\nsis\ et msi\
pause
