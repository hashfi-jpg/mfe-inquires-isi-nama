@echo off
setlocal enabledelayedexpansion


:: Definisi warna (simpan untuk digunakan nanti)
set CYAN=Cyan
set GREEN=Green
set YELLOW=Yellow
set RED=Red
set BLUE=Blue
set MAGENTA=Magenta
set WHITE=White

:: Fungsi untuk menampilkan header
cls
echo +=================================================+
echo ^|                                                 ^|
echo ^|           MICRO FRONTEND GENERATOR              ^|
echo ^|                                                 ^|
echo +=================================================+
echo.

powershell -command "$Host.UI.RawUI.WindowTitle = 'Micro Frontend Generator'; $host.UI.RawUI.ForegroundColor = '%CYAN%'"
powershell -command "$host.UI.RawUI.ForegroundColor = '%YELLOW%'"
echo [INFO] Generator ini akan membuat modul MFE baru berdasarkan template 'mfe-sample'.
powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"
echo.

:: Meminta nama modul baru dari pengguna
powershell -command "$host.UI.RawUI.ForegroundColor = '%YELLOW%'"
set /p new_mfe_name=Masukkan nama untuk modul MFE baru (contoh: mfe-my-module): 
powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"

:: Validasi input nama
if "%new_mfe_name%"=="" (
    powershell -command "$host.UI.RawUI.ForegroundColor = '%RED%'"
    echo [ERROR] Nama modul tidak boleh kosong!
    powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"
    pause
    exit /b 1
)

:: Meminta port untuk modul baru
powershell -command "$host.UI.RawUI.ForegroundColor = '%YELLOW%'"
set /p new_mfe_port=Masukkan port untuk modul MFE baru (default: 3001): 
powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"

:: Jika port kosong, gunakan default
if "%new_mfe_port%"=="" (
    set new_mfe_port=3001
    powershell -command "$host.UI.RawUI.ForegroundColor = '%BLUE%'"
    echo [INFO] Menggunakan port default: 3001
    powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"
)

:: Nama direktori proyek saat ini dan port default
set current_mfe_name=mfe-sample
set current_mfe_port=3251
set base_dir=%~dp0
set current_project_path=%base_dir%%current_mfe_name%
set new_project_path=%base_dir%%new_mfe_name%

:: Transformasi nama module untuk webpack dan package.json
:: 1. Hapus awalan "mfe-" jika ada
:: 2. Hapus semua tanda "-" (dash)

powershell -command "$transformed = '%new_mfe_name%' -replace '^mfe-','' -replace '-',''; echo $transformed" > temp.txt
set /p transformed_name=<temp.txt
del temp.txt

:: Nama modul saat ini di webpack.config.js
set current_webpack_name=sample

echo.
powershell -command "$host.UI.RawUI.ForegroundColor = '%BLUE%'"
echo [INFO] Detail konfigurasi:
echo * Nama modul baru        : %new_mfe_name%
echo * Port                   : %new_mfe_port%
echo * Direktori tujuan       : %new_project_path%

echo.
powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"

:: Periksa apakah direktori sumber ada
if not exist "%current_project_path%\" (
    powershell -command "$host.UI.RawUI.ForegroundColor = '%RED%'"
    echo [ERROR] Direktori sumber '%current_project_path%' tidak ditemukan.
    powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"
    pause
    exit /b 1
)

:: Periksa apakah direktori tujuan sudah ada
if exist "%new_project_path%\" (
    powershell -command "$host.UI.RawUI.ForegroundColor = '%RED%'"
    echo [ERROR] Direktori tujuan '%new_project_path%' sudah ada.
    powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"
    pause
    exit /b 1
)

powershell -command "$host.UI.RawUI.ForegroundColor = '%MAGENTA%'"
set /p confirmation=Apakah Anda ingin melanjutkan? (y/n): 
powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"

if /i not "%confirmation%"=="y" (
    powershell -command "$host.UI.RawUI.ForegroundColor = '%BLUE%'"
    echo [INFO] Proses dibatalkan oleh pengguna.
    powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"
    pause
    exit /b 0
)

echo.
powershell -command "$host.UI.RawUI.ForegroundColor = '%YELLOW%'"
echo [PROGRESS] Membuat modul MFE baru...
powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"

:: Menyalin direktori proyek kecuali node_modules
powershell -command "$host.UI.RawUI.ForegroundColor = '%YELLOW%'"
echo [PROGRESS] Menyalin file-file dari template...
powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"

:: Gunakan pendekatan terstruktur untuk menyalin file dengan pengecualian
echo Copying files (this may take a moment)...

:: Buat direktori utama
mkdir "%new_project_path%" 2>nul

:: Gunakan robocopy yang lebih handal untuk pengecualian direktori
robocopy "%current_project_path%" "%new_project_path%" /E /XD "%current_project_path%\node_modules" "%current_project_path%\.git" /NFL /NDL /NJH /NJS

powershell -command "$host.UI.RawUI.ForegroundColor = '%GREEN%'"
echo [SUCCESS] File berhasil disalin.
powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"

:: Pindah ke direktori proyek baru
cd /d "%new_project_path%"

:: Memperbarui package.json
powershell -command "$host.UI.RawUI.ForegroundColor = '%YELLOW%'"
echo [PROGRESS] Memperbarui package.json...
powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"

if exist "package.json" (
    :: Gunakan metode lebih sederhana untuk mengganti string
    echo Updating package.json...
    powershell -command "(Get-Content package.json) | ForEach-Object { $_ -replace '\"name\": \"mfe-sample\"', '\"name\": \"%new_mfe_name%\"' } | Set-Content package.json"
    powershell -command "(Get-Content package.json) | ForEach-Object { $_ -replace 'PORT=3251', 'PORT=%new_mfe_port%' } | Set-Content package.json"
    
    powershell -command "$host.UI.RawUI.ForegroundColor = '%GREEN%'"
    echo [SUCCESS] package.json telah diperbarui.
    powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"
) else (
    powershell -command "$host.UI.RawUI.ForegroundColor = '%RED%'"
    echo [ERROR] package.json tidak ditemukan di %new_project_path%.
    powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"
)

:: Memperbarui webpack.config.js
powershell -command "$host.UI.RawUI.ForegroundColor = '%YELLOW%'"
echo [PROGRESS] Memperbarui webpack.config.js...
powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"

if exist "webpack.config.js" (
    :: Gunakan metode yang lebih sederhana
    echo Updating webpack.config.js...
    powershell -command "(Get-Content webpack.config.js) | ForEach-Object { $_ -replace \"name: 'sample'\", \"name: '%transformed_name%'\" } | Set-Content webpack.config.js"
    powershell -command "(Get-Content webpack.config.js) | ForEach-Object { $_ -replace 'port: 3251', 'port: %new_mfe_port%' } | Set-Content webpack.config.js"
    
    powershell -command "$host.UI.RawUI.ForegroundColor = '%GREEN%'"
    echo [SUCCESS] webpack.config.js telah diperbarui.
    powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"
) else (
    powershell -command "$host.UI.RawUI.ForegroundColor = '%RED%'"
    echo [ERROR] webpack.config.js tidak ditemukan di %new_project_path%.
    powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"
)

:: Update file .env
powershell -command "$host.UI.RawUI.ForegroundColor = '%YELLOW%'"
echo [PROGRESS] Memperbarui file konfigurasi .env...
powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"

:: Cek dan update file .env dengan metode sederhana
echo Checking for .env files...
if exist ".env" (
    echo Updating .env...
    powershell -command "(Get-Content .env -Force) | ForEach-Object { $_ -replace 'REACT_APP_PUBLIC_PATH=/mfe/sample/', 'REACT_APP_PUBLIC_PATH=/mfe/%transformed_name%/' } | Set-Content .env"
    echo [SUCCESS] File .env telah diperbarui.
)

if exist ".env.dockerlocal" (
    echo Updating .env.dockerlocal...
    powershell -command "(Get-Content .env.dockerlocal -Force) | ForEach-Object { $_ -replace 'REACT_APP_PUBLIC_PATH=/mfe/sample/', 'REACT_APP_PUBLIC_PATH=/mfe/%transformed_name%/' } | Set-Content .env.dockerlocal"
    echo [SUCCESS] File .env.dockerlocal telah diperbarui.
)

if exist ".env.docker" (
    echo Updating .env.docker...
    powershell -command "(Get-Content .env.docker -Force) | ForEach-Object { $_ -replace 'REACT_APP_PUBLIC_PATH=/mfe/sample/', 'REACT_APP_PUBLIC_PATH=/mfe/%transformed_name%/' } | Set-Content .env.docker"
    echo [SUCCESS] File .env.docker telah diperbarui.
)

echo.
powershell -command "$host.UI.RawUI.ForegroundColor = '%GREEN%'"
echo [SUCCESS] Pembuatan modul MFE '%new_mfe_name%' dengan port '%new_mfe_port%' selesai.
echo.
powershell -command "$host.UI.RawUI.ForegroundColor = '%BLUE%'"
echo [SUMMARY] Ringkasan Perubahan
echo * Modul MFE baru '%new_mfe_name%' berhasil dibuat
echo * Direktori: %new_project_path%
echo * Port: %new_mfe_port%
echo.
powershell -command "$host.UI.RawUI.ForegroundColor = '%YELLOW%'"
echo [NEXT STEPS] Langkah berikutnya:
powershell -command "$host.UI.RawUI.ForegroundColor = '%BLUE%'"
echo 1. Masuk ke direktori proyek: cd %new_mfe_name%
echo 2. Instal dependensi: npm install atau yarn install
echo 3. Jalankan aplikasi: npm start
echo.

:: Menampilkan contoh konfigurasi Nginx
powershell -command "$host.UI.RawUI.ForegroundColor = '%YELLOW%'"
echo [NGINX CONFIG] Contoh konfigurasi Nginx:
echo.
powershell -command "$host.UI.RawUI.ForegroundColor = '%CYAN%'"
echo # --------------------------------------------------
echo # Konfigurasi Nginx untuk %new_mfe_name%
echo # Tambahkan ke file nginx.conf Anda
echo # --------------------------------------------------
powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"
echo.
echo location /mfe/%transformed_name%/ {
echo     proxy_pass http://localhost:%new_mfe_port%;  # Port untuk %new_mfe_name%
echo     proxy_set_header Host $host;
echo     proxy_set_header X-Real-IP $remote_addr;
echo     proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
echo     proxy_set_header X-Forwarded-Proto $scheme;
echo.
echo     # CORS headers
echo     add_header 'Access-Control-Allow-Origin' '*';
echo     add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS';
echo     add_header 'Access-Control-Allow-Headers' 'Origin, Content-Type, Accept';
echo }
echo.

powershell -command "$host.UI.RawUI.ForegroundColor = '%CYAN%'"
echo Selamat... Proses selesai!
powershell -command "$host.UI.RawUI.ForegroundColor = '%WHITE%'"

echo.
echo Script telah selesai dijalankan, tekan sembarang tombol untuk keluar.
pause > nul
endlocal 