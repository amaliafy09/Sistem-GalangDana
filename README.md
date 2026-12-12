# BantuNusa (versi demo statis)

Platform galang dana gotong royong. Versi ini adalah konversi dari aplikasi PHP + MySQL
ke **HTML/CSS/JavaScript murni** agar tampilannya bisa dibuka lewat **GitHub Pages**.

- Semua halaman (beranda, kampanye, donasi, dashboard user, panel admin, laporan) berjalan di browser.
- Data contoh berasal dari `database/bantunusa.sql` (diubah menjadi `assets/js/data.js`).
- Perubahan (donasi, kampanye baru, verifikasi admin) disimpan di `localStorage` browser, bukan di server.
- Pembayaran hanya **simulasi**.

## Akun demo
| Peran | Email | Kata sandi |
|---|---|---|
| Admin | admin@bantunusa.test | Admin123! |
| Donatur | donatur@bantunusa.test | User12345 |

## Menjalankan di GitHub Pages
1. Buat repository baru, upload seluruh isi folder ini (pastikan `index.html` ada di root).
2. **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)` → Save**.
3. Tunggu ±1 menit, situs tersedia di `https://USERNAME.github.io/NAMA-REPO/`.

Uji lokal: `python3 -m http.server 8000` lalu buka http://localhost:8000

Versi PHP/MySQL aslinya tetap dibutuhkan bila ingin backend sungguhan (XAMPP).

© Amalia Fitriyani · IM24A · ITS NU Pekalongan
