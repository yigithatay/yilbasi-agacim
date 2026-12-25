@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Yilbasi Agacim - Vercel'e yayin

where node >nul 2>nul
if errorlevel 1 (
  echo  Node.js bulunamadi. nodejs.org adresinden LTS surumunu kur.
  pause
  exit /b
)

if not exist .vercel (
  echo.
  echo  ==== ILK KURULUM ====
  echo  Tarayicida Vercel girisi acilacak, hesabinla giris yap.
  echo  Sorulara cevaplar:
  echo    Set up and deploy?                 -^> Y
  echo    Which scope?                       -^> Enter
  echo    Link to existing project?          -^> N
  echo    Project name / directory           -^> Enter
  echo    Connect GitHub repository?         -^> N
  echo    Digerleri                          -^> Enter
  echo.
  pause
  echo.
  echo  ---- 1/2: Vercel girisi ----
  echo  "Continue with GitHub" gibi bir secenek sorarsa ok tuslariyla sec, Enter.
  echo  Tarayici acilirsa orada onayla, sonra bu pencereye don.
  call npx vercel login
  echo.
  echo  ---- 2/2: Proje kurulumu ----
  call npx vercel
  if not exist .vercel (
    echo.
    echo  Kurulum tamamlanmadi. Bu pencerenin ekran goruntusunu al ve Claude'a gonder.
    pause
    exit /b
  )
  echo.
  echo  ==== SIMDI ====
  echo  vercel.com'da projeyi ac: Settings ^> Environment Variables
  echo  Su ikisini ekle: VITE_SUPABASE_URL ve VITE_SUPABASE_PUBLISHABLE_KEY
  echo  service_role ya da sb_secret_ anahtarini KOYMA.
  echo  Ekledikten sonra bu pencerede bir tusa bas.
  echo.
  pause
)

echo.
echo  ==== CANLIYA YAYINLANIYOR ====
call npx vercel --prod
echo.
echo  Yukaridaki "Production" satirindaki .vercel.app adresi canli sitemiz.
pause
