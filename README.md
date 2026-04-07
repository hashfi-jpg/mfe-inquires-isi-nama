# mfe-sample

> Contoh aplikasi **Content Microfrontend** berbasis React untuk digunakan dalam arsitektur **Microfrontend (MFE)**.  
Aplikasi ini dapat di-*expose* dan di-*consume* oleh Host App menggunakan Webpack Module Federation.

[[_TOC_]]

## CLONE Project di Linux/MacOS
Untuk [Linux/Mac OS] jalankan
```
./generate-mfe.sh
```
> Output :
```bash
$ ./generate-mfe.sh 
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║              MICRO FRONTEND GENERATOR                        ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝

ℹ️  Generator ini akan membuat modul MFE baru berdasarkan template 'mfe-sample'.

Masukkan nama untuk modul MFE baru (contoh: mfe-my-module): 
mfe-companies
Masukkan port untuk modul MFE baru (default: 3001): 
3031

ℹ️  Detail konfigurasi:
ℹ️  • Nama modul baru        : mfe-companies
ℹ️  • Port                   : 3031
ℹ️  • Direktori tujuan       : ./mfe-companies

Apakah Anda ingin melanjutkan? (y/n): 
y

⏩ Membuat modul MFE baru...
⏩ Menyalin file-file dari template...
  Menggunakan rsync untuk menyalin file...
✅ File berhasil disalin menggunakan rsync.
⏩ Memperbarui package.json...
✅ package.json telah diperbarui.
⏩ Memperbarui webpack.config.js...
✅ webpack.config.js telah diperbarui.
⏩ Memperbarui file konfigurasi .env...
✅ File .env telah diperbarui.
✅ File .env.dockerlocal telah diperbarui.
✅ File .env.docker telah diperbarui.

✅ Pembuatan modul MFE 'mfe-companies' dengan port '3031' selesai.

ℹ️  ✨ Ringkasan Perubahan ✨
ℹ️  • Modul MFE baru 'mfe-companies' berhasil dibuat
ℹ️  • Direktori: ./mfe-companies
ℹ️  • Port: 3031

⏩ Langkah berikutnya:
ℹ️  1. Masuk ke direktori proyek: cd mfe-companies
ℹ️  2. Instal dependensi: npm install atau yarn install
ℹ️  3. Jalankan aplikasi: npm start

⏩ Contoh konfigurasi Nginx:

# --------------------------------------------------
# Konfigurasi Nginx untuk mfe-companies
# Tambahkan ke file nginx.conf Anda
# --------------------------------------------------

location /mfe/companies/ {
    proxy_pass http://localhost:3031;  # Port untuk mfe-companies
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    # CORS headers
    add_header 'Access-Control-Allow-Origin' '*';
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS';
    add_header 'Access-Control-Allow-Headers' 'Origin, Content-Type, Accept';
}

Selamat dahhh! 🚀

```
> Jika sudah selesai copy masuk ke folder baru tersebut dan ikuti panduan README.md di dalam project tersebut


## 🧩 Tujuan

Repositori ini memberikan contoh struktur dan implementasi dasar microfrontend React, yang dapat digunakan sebagai _template_ awal oleh developer saat membuat modul konten mandiri di dalam sistem microfrontend.

## 📦 Struktur Proyek

```
mfe-sample/
├── src/
│   ├── api/
│   ├── entities/
│   ├── shared/
│   ├── internal/
│   ├── store/
│   ├── App.jsx
│   ├── AppVersion.jsx
│   ├── index.html
│   ├── index.js
│   └── MainRoutes.jsx
├── .env
├── .env.docker
├── .env.dockerlocal
├── compilation.config.js
├── create-entity.js
├── generate-mfe.js
├── generate-mfe.sh
├── package.json
├── README.md 
└── webpack.config.js
```

## 🚀 Menjalankan Secara Lokal (Setelah Copy Project)

### 1. Clone project

```bash
git clone <url-repo>
cd mfe-sample
```

### 1.1 Generate with script

```bash
# Jika pakai bash
./generate-mfe.sh

# Jika pakai node
node generate-mfe.js

cd mfe-<nama mfe hasil generate>
```

### 2. Install dependencies

```bash
npm install
```

### 3. Jalankan development server

```bash
npm start
```

Aplikasi akan berjalan di `http://localhost:xxxx` (port akan muncul sesuai hasil generate, dapat disesuaikan di file `webpack.config.js`).

## 🔧 Konfigurasi Module Federation

File `webpack.config.js` menggunakan plugin `ModuleFederationPlugin`:

```js
new ModuleFederationPlugin({
  name: "sample",
  filename: "remoteEntry.js",
    remotes: {
        MainMenu: 'mfe_menu@' + process.env.REACT_APP_MFE_BASE_URL + process.env.REACT_APP_MFE_PATH_MENU + '/remoteEntry.js'
    },
    exposes: {
        './AppVersion': './src/AppVersion',
        './SampleRoutes': './src/SampleRoutes'
    },
    shared: {
        ...deps,
        react: {
            singleton: true,
            requiredVersion: deps.react
        },
        'react-dom': {
            singleton: true,
            requiredVersion: deps['react-dom']
        }
    }
}),
```

### Penjelasan:

- `name`: nama remote module, misal: `"sample"`.
- `filename`: nama file remote entry (`remoteEntry.js`) yang akan diakses oleh host.
- `exposes`: menentukan modul atau halaman mana yang akan diekspor dan digunakan oleh host.
- `shared`: dependency yang dibagikan antar host dan remote (harus singleton agar tidak duplikasi React instance).

## 🧪 Contoh Konsumsi oleh Host/MFE

```js
const AppVersion = React.lazy(() => import("Sample/AppVersion"));
```

Pastikan di host/mfe `webpack.config.js` ada konfigurasi remotes:

```js
remotes: {
  Sample: "sample@http://<host>/remoteEntry.js",
}
```

## 📁 Membuat dan Mengekspos Konten Baru

Untuk menambahkan konten baru di mfe-sample:
<br> contoh:
1. Buat file halaman di `src/entities/about/About.jsx`
2. Tambahkan halaman tersebut ke `exposes` di `webpack.config.js`:

```js
exposes: {
  "./About": "./src/entities/about/About",
   ... // Another Components
}
```

3. Pastikan komponen export-nya `default`.

## ✅ Standar Pengembangan

- Gunakan minimal versi `React 18.2`.
- Struktur folder mengikuti modul per entities/fitur (`/entities`).
- Services digunakan untuk utilitas yang tidak terkait dengan UI yang dapat digunakan oleh banyak fitur di entities seperti konfigurasi API AXIOS.
- Folder shared untuk komponen yang dapat digunakan oleh banyak fitur di entities.
- Komunikasi antar MFE jika diperlukan bisa melalui:
    - shared store (misal Redux toolkit global)
    - event emitter
    - props via host

## 🧼 Tips Tambahan

- Gunakan `React.lazy` dan `Suspense` untuk *lazy loading* komponen remote.
- Hindari hardcoded URL `remoteEntry.js`, gunakan `.env`.
- Untuk production, pastikan semua remote telah di-deploy dengan benar dan CORS diatur dengan tepat.
- Untuk standarisasi pengembangan dan standar lain yang perlu diperhatikan bisa melihat README.md pada folder `docs`.

## 📜 Lisensi

Proyek ini hanya untuk kebutuhan pengembangan internal. Silakan sesuaikan dan modifikasi sesuai kebutuhan tim Anda.