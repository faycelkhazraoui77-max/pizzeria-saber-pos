@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js 20+ est requis. & pause & exit /b 1)
if not exist node_modules (echo Installation des dependances... & npm install)
npm run dev
pause
