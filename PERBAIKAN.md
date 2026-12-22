# Perbaikan Darut Taqwa Banyumas

Basis: snapshot branch `main`, commit GitHub `b3a2500`.

## Ringkasan
- Build: aktifkan Tailwind CSS 4 lewat PostCSS, bundel Inter dan Amiri lokal, deklarasikan dependensi yang diimpor langsung, dan gunakan perintah `typecheck` sebagai pengganti skrip `next lint` yang tidak didukung Next.js 16.
- Pencarian: rute `/search` memakai parameter GROQ untuk berita/artikel dan katalog program statis.
- Video: ganti data dummy dengan konten Sanity, gunakan slug kategori untuk tautan, tampilkan player YouTube dari URL yang valid, serta dukung tautan Shorts dan Live.
- Artikel: pastikan slug cocok dengan kategori di URL, perbaiki gambar Portable Text dengan asset yang telah di-resolve, tampilkan lampiran, serta canonical URL per artikel/kategori.
- Formulir: SDK email dibuat hanya jika API key tersedia; validasi seluruh isian, tanggal dan nomor telepon; escape HTML masukan; pesan gagal tidak membocorkan error vendor.
- Navigasi: tampilkan menu dan pencarian pada drawer mobile; perbaiki fallback thumbnail dan tampilan kartu pada layar sempit.
- Ketahanan: tangani kegagalan CMS tanpa menjatuhkan semua bagian beranda, dan sediakan pesan error halaman.
- Konfigurasi: CLI dan client Sanity memakai ID yang sama dengan Studio aktif. Tidak mengubah data Sanity, database, domain, maupun alamat admin default.

## Menjalankan
Gunakan Node.js 24 (tes menggunakan dukungan TypeScript bawaan Node).

```sh
npm ci
npm run test
npm run typecheck
npm run build
npm start
```

Untuk formulir pendaftaran, set `RESEND_API_KEY` pada environment server sesuai `.env.example`. `REGISTRATION_FROM_EMAIL` dan `REGISTRATION_TO_EMAIL` opsional (default tetap sesuai konfigurasi sebelumnya). Domain pengirim harus terverifikasi di Resend. Jangan commit API key ke GitHub.

Untuk perkembangan berikutnya: verifikasi akun sosial/tautan footer yang masih placeholder, konfigurasi CORS Sanity, dan pengiriman email sebenarnya pada lingkungan staging. Tambahkan pembatasan permintaan atau proteksi spam sesuai hosting sebelum membuka formulir ke trafik tinggi.
