#!/bin/bash

# Fungsi untuk menampilkan teks berwarna
print_color() {
    local color_code="$1"
    local text="$2"
    echo -e "\033[${color_code}m${text}\033[0m"
}

# Warna teks
RED="31"
GREEN="32"
YELLOW="33"
BLUE="34"
MAGENTA="35"
CYAN="36"

# Fungsi untuk menampilkan header
print_header() {
    clear
    print_color $CYAN "╔══════════════════════════════════════════════════════════════╗"
    print_color $CYAN "║                                                              ║"
    print_color $CYAN "║              MICRO FRONTEND GENERATOR                        ║"
    print_color $CYAN "║                                                              ║"
    print_color $CYAN "╚══════════════════════════════════════════════════════════════╝"
    echo ""
}

# Fungsi untuk menampilkan langkah
print_step() {
    print_color $YELLOW "⏩ $1"
}

# Fungsi untuk menampilkan sukses
print_success() {
    print_color $GREEN "✅ $1"
}

# Fungsi untuk menampilkan error
print_error() {
    print_color $RED "❌ $1"
}

# Fungsi untuk menampilkan info
print_info() {
    print_color $BLUE "ℹ️  $1"
}

# Fungsi untuk menampilkan input
print_input() {
    print_color $MAGENTA "$1"
}

# Tampilkan header
print_header

print_info "Generator ini akan membuat modul MFE baru berdasarkan template 'mfe-sample'."
echo ""

# Meminta nama modul baru dari pengguna
print_input "Masukkan nama untuk modul MFE baru (contoh: mfe-my-module): "
read new_mfe_name

# Validasi input nama
while [[ -z "$new_mfe_name" ]]; do
    print_error "Nama modul tidak boleh kosong!"
    print_input "Masukkan nama untuk modul MFE baru: "
    read new_mfe_name
done

# Meminta port untuk modul baru
print_input "Masukkan port untuk modul MFE baru (default: 3001): "
read new_mfe_port

# Jika port kosong, gunakan default
if [[ -z "$new_mfe_port" ]]; then
    new_mfe_port="3001"
    print_info "Menggunakan port default: $new_mfe_port"
fi

# Nama direktori proyek saat ini dan port default
current_mfe_name="mfe-sample"
current_mfe_port="3071" # Port default dari mfe-sample
base_dir=$(dirname "$0") # Mendapatkan direktori tempat skrip dijalankan
current_project_path="$base_dir/$current_mfe_name"
new_project_path="$base_dir/$new_mfe_name"

# Transformasi nama module untuk webpack dan package.json
# 1. Hapus awalan "mfe-" jika ada
# 2. Hapus semua tanda "-" (dash)
transformed_name=$(echo "$new_mfe_name" | sed 's/^mfe-//g' | sed 's/-//g')

# === PERUBAHAN DIMULAI: Menyiapkan variabel untuk REACT_APP_ROUTE_PATH ===
# Transformasi nama untuk REACT_APP_ROUTE_PATH (contoh: "mfe-company" -> "app/company")
new_route_path="app/$(echo "$new_mfe_name" | sed 's/^mfe-//g')"
# === PERUBAHAN SELESAI ===

# Nama modul saat ini di webpack.config.js dan nilai .env di template
current_webpack_name="sample"
# === PERUBAHAN DIMULAI: Menambahkan nilai rute saat ini dari template ===

echo ""
print_info "Detail konfigurasi:"
print_info "• Nama modul baru        : $new_mfe_name"
print_info "• Port                   : $new_mfe_port"
print_info "• Direktori tujuan       : $new_project_path"
# Menambahkan info path baru untuk verifikasi
print_info "• Path Rute Aplikasi     : $new_route_path"
echo ""

# Mundur 1 level direktori
cd ..

# Periksa apakah direktori sumber ada
if [ ! -d "$current_project_path" ]; then
    print_error "Direktori sumber '$current_project_path' tidak ditemukan."
    exit 1
fi

# Periksa apakah direktori tujuan sudah ada
if [ -d "$new_project_path" ]; then
    print_error "Direktori tujuan '$new_project_path' sudah ada."
    exit 1
fi

print_input "Apakah Anda ingin melanjutkan? (y/n): "
read confirmation

if [[ "$confirmation" != "y" && "$confirmation" != "Y" ]]; then
    print_info "Proses dibatalkan oleh pengguna."
    exit 0
fi

echo ""
print_step "Membuat modul MFE baru..."

# Buat direktori baru
mkdir -p "$new_project_path"

# Menyalin direktori proyek kecuali node_modules (kompatibel dengan macOS)
print_step "Menyalin file-file dari template..."
if command -v rsync > /dev/null; then
    echo "  Menggunakan rsync untuk menyalin file..."
    rsync -a --exclude="node_modules" --exclude=".git" "$current_project_path/" "$new_project_path/"
    print_success "File berhasil disalin menggunakan rsync."
else
    echo "  Menggunakan metode alternatif untuk menyalin file..."
    # Salin semua file dan folder kecuali node_modules dan .git
    cd "$current_project_path" && find . -type d \( -name "node_modules" -o -name ".git" \) -prune -o -print | cpio -pdm "$new_project_path"
    print_success "File berhasil disalin."
fi

# Pindah ke direktori proyek baru
cd "$new_project_path"

# Mengganti nama dan port di package.json
print_step "Memperbarui package.json..."
if [ -f "package.json" ]; then
    # Ganti nama proyek di package.json menggunakan perl untuk kecocokan yang lebih akurat
    perl -i -pe "s/\"name\": \"$current_mfe_name\"/\"name\": \"$new_mfe_name\"/g" package.json

    # Ganti port di script build:start
    sed -i.bak "s/PORT=$current_mfe_port/PORT=$new_mfe_port/g" package.json
    rm -f package.json.bak # Hapus file backup
    print_success "package.json telah diperbarui."
else
    print_error "package.json tidak ditemukan di $new_project_path."
fi

# Mengganti nama dan port di webpack.config.js
print_step "Memperbarui webpack.config.js..."
if [ -f "webpack.config.js" ]; then
    # Ganti nama di ModuleFederationPlugin
    sed -i.bak "s/name: '$current_webpack_name'/name: '$transformed_name'/g" webpack.config.js

    # Ganti port devServer
    sed -i.bak "s/port: $current_mfe_port/port: $new_mfe_port/g" webpack.config.js

    # Ganti ekspor rute jika diperlukan
    sed -i.bak "s/'.\/$current_webpack_name'/'.\/$transformed_name'/g" webpack.config.js

    rm -f webpack.config.js.bak # Hapus file backup
    print_success "webpack.config.js telah diperbarui."
else
    print_error "webpack.config.js tidak ditemukan di $new_project_path."
fi

# === PERUBAHAN DIMULAI: Memperbarui fungsi update .env ===
# Update file .env dengan nilai transformed_name dan new_route_path
update_env_file() {
    local env_file="$1"
    if [ -f "$env_file" ]; then
        sed -i.bak \
            -e "s|REACT_APP_PUBLIC_PATH=/mfe/$current_webpack_name/|REACT_APP_PUBLIC_PATH=/mfe/$transformed_name/|g" \
            -e "s|^REACT_APP_ROUTE_PATH=.*|REACT_APP_ROUTE_PATH=$new_route_path|" \
            "$env_file"

        rm -f "$env_file.bak"
        print_success "File $env_file telah diperbarui."
    else
        print_info "File $env_file tidak ditemukan, melewati..."
    fi
}
# === PERUBAHAN SELESAI ===

# Update semua file .env yang diperlukan
print_step "Memperbarui file konfigurasi .env..."
update_env_file ".env"
update_env_file ".env.dockerlocal"
update_env_file ".env.docker"

echo ""
print_success "Pembuatan modul MFE '$new_mfe_name' dengan port '$new_mfe_port' selesai."
echo ""
print_info "✨ Ringkasan Perubahan ✨"
print_info "• Modul MFE baru '$new_mfe_name' berhasil dibuat"
print_info "• Direktori: $new_project_path"
print_info "• Port: $new_mfe_port"
print_info "• Path Rute Aplikasi di .env: $new_route_path"
echo ""
print_step "Langkah berikutnya:"
print_info "1. Masuk ke direktori proyek: cd $new_mfe_name"
print_info "2. Instal dependensi: npm install atau yarn install"
print_info "3. Jalankan aplikasi: npm start"
echo ""

# Menampilkan contoh konfigurasi Nginx untuk modul baru
print_step "Contoh konfigurasi Nginx:"
echo ""
print_color $CYAN "# --------------------------------------------------"
print_color $CYAN "# Konfigurasi Nginx untuk $new_mfe_name"
print_color $CYAN "# Tambahkan ke file nginx.conf Anda"
print_color $CYAN "# --------------------------------------------------"
echo ""
cat << EOF
location /mfe/${transformed_name}/ {
    proxy_pass http://localhost:${new_mfe_port};  # Port untuk ${new_mfe_name}
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto \$scheme;

    # CORS headers
    add_header 'Access-Control-Allow-Origin' '*';
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS';
    add_header 'Access-Control-Allow-Headers' 'Origin, Content-Type, Accept';
}
EOF
echo ""

print_color $CYAN "Selamat dahhh! 🚀"