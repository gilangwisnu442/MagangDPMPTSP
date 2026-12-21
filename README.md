# Web Magang DPMPTSP (Versi Statis / Tanpa Database)

Sistem pendaftaran dan pemantauan magang untuk **peserta** dan **admin** DPMPTSP Kabupaten Banyumas yang berjalan **100% tanpa database server** (HTML, CSS, dan JavaScript murni).

## Perubahan dari Versi Sebelumnya

- **Seluruh file backend & database dihapus** (`src/`, `db/`, `neon.ts`, `.neon`, `.env`, `package.json`, `tsconfig.json`, `apps-script/`).
- **Penyimpanan Lokal Browser (IndexedDB):** Data pendaftar, riwayat pesan, serta berkas PDF/JPG/PNG (Surat Pengantar, CV, Transkrip, Pas Foto, hingga Sertifikat/Penilaian/Surat Selesai) disimpan langsung di browser menggunakan **IndexedDB** (mendukung file berukuran besar tanpa batas 5 MB seperti `localStorage`).
- **Ekspor & Backup Mandiri:** Admin tetap dapat mengunduh rekap data ke **Excel (`.xls`)** dan **JSON** kapan saja melalui panel admin.

## Struktur Folder

| File / Folder | Fungsi |
|---|---|
| `index.html` | Beranda (statistik, alur, persyaratan, FAQ, kontak person) |
| `daftar.html` | Formulir pendaftaran Mandiri / MBKM + unggah dokumen (maks. 10 MB per file) |
| `status.html` | Cek status, pemulihan kode mandiri, kirim perbaikan, unduh Sertifikat / Penilaian / Surat Selesai |
| `admin.html` | Panel admin: verifikasi pendaftar, kotak masuk, unggah dokumen kelulusan, unduh Excel |
| `js/config.js` | Pengaturan nama instansi, kontak WhatsApp, dan bidang penempatan (`API_URL` dikosongkan) |
| `js/api.js` | Lapisan penyimpanan lokal IndexedDB |
| `css/style.css` | Tampilan dan animasi antarmuka |
| `assets/` | Logo resmi DPMPTSP Banyumas & foto kantor |

## Cara Menjalankan & Hosting

1. **Langsung di Komputer (Lokal):** Buka file `index.html` di browser (Chrome/Edge/Firefox) atau jalankan dengan ekstensi *Live Server* di VS Code.
2. **Hosting Statis Gratis:** Langsung unggah seluruh isi folder ini ke **Vercel**, **Netlify**, **GitHub Pages**, atau **Cloudflare Pages** tanpa perlu pengaturan environment variable atau server database.

## Login Admin

- Buka halaman `admin.html`.
- Password default: **`admin123`**
