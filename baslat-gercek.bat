@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Yilbasi Agacim

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js bulunamadi. nodejs.org adresinden LTS surumunu kurup bu dosyaya tekrar cift tikla.
  echo.
  start https://nodejs.org
  pause
  exit /b
)

if not exist .env.local (
  echo.
  echo  .env.local dosyasi yok. Supabase bilgilerini iceren .env.local dosyasini bu klasore olustur.
  echo.
  pause
  exit /b
)

if not exist node_modules (
  echo  Ilk calistirma: paketler yukleniyor, 1-2 dakika surebilir...
  call npm install
)

echo.
echo  Uygulama aciliyor. Kapatmak icin bu pencereyi kapat.
echo.
call npm run dev -- --open
pause
