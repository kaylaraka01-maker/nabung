# Requirements — Tabungan Kita x NPay

## Produk

- Menampilkan dashboard ringkasan saldo, total setoran, total pengeluaran, progres kontribusi, dan target aktif.
- Mengelola target tabungan dengan nama, nominal tujuan, saldo terkumpul, dan deadline.
- Mencatat riwayat transaksi dengan tipe, nominal, penyetor, tanggal, dan catatan.
- Menyediakan setoran QRIS NPay melalui invoice backend, termasuk nominal dasar, biaya admin, QR, link pembayaran, dan status kedaluwarsa/lunas.
- Menjaga kredensial NPay dan Firebase Admin tetap server-side.
- Menyinkronkan data pasangan melalui Firebase jika tersedia, namun tetap usable dengan penyimpanan lokal saat Firebase belum aktif atau Rules menolak akses.
- Memastikan setoran yang sudah dibayar dicatat anti-duplikasi melalui transaksi Firestore dan penanda invoice settled.
- Menyediakan konfigurasi pasangan, PIN vault, tema, dan mode gerak kartu.

## Operasional dan kualitas

- Preview harus berjalan pada port runtime yang dideklarasikan dan menyajikan `GET /` dengan status 200.
- `GET /manus-routes.json` harus mengembalikan manifest JSON valid untuk route utama dan tidak mengandung endpoint API.
- Endpoint API non-POST/GET yang tidak sesuai harus merespons JSON status 405, bukan crash.
- Saat environment NPay/Firebase belum tersedia, halaman utama tetap bisa dirender dan state lokal tetap berfungsi; kegagalan layanan eksternal ditampilkan sebagai status/toast yang dapat dipahami.
- Tidak ada service account, license key, webhook secret, atau credential pembayaran di repository.
