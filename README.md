# Classic Vinyl Store

Aplikasi web toko piringan hitam (*vinyl*) yang dibangun menggunakan React, Vite, dan Tailwind CSS. *(Masih dalam tahap pengembangan)*

## Fitur yang Tersedia
- **Autentikasi User**: Login, Sign Up, serta integrasi Google OAuth.
- **Auto-Refresh Token**: Pembaruan `access_token` otomatis menggunakan `refresh_token` via helper `fetchWithAuth`.
- **Katalog & Detail Produk**: Menampilkan detail vinyl, daftar lagu, pengaturan kuantitas, serta tombol tambah ke keranjang dan beli langsung.
- **Keranjang Belanja (Cart)**: Menyimpan item pilihan di `localStorage` dengan penanda jumlah item.
- **Riwayat Pesanan (My Orders)**: Menampilkan daftar pesanan yang dikelompokkan berdasarkan tanggal, status pembayaran (`Paid`, `Pending`, `Expired`/`Failed`), dan fitur hapus pesanan.
- **Pembayaran (Payment)**: Terhubung langsung dari halaman detail produk maupun pesanan berstatus *Pending*.

## Teknologi yang Digunakan
- **Frontend**: React, Vite, React Router, Tailwind CSS
- **Backend**: Node.js, Express, MongoDB, JWT Authentication *(berjalan di `http://localhost:8000`)*

## Cara Menjalankan (Lokal)

1. Clone repository ini:
   ```bash
   git clone <url-repo-kamu>
   cd <nama-folder-project>
