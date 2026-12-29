# Arsitektur Tabungan Kita x NPay

## Arsitektur teknis

Aplikasi mempertahankan frontend single-page berbasis HTML, Tailwind CDN, Lucide, Chart.js, dan Firebase Web SDK. `server.js` adalah runtime Node native tanpa framework tambahan untuk Preview Manus: menyajikan aset statis, `manus-routes.json`, health check, serta mengadaptasi handler Vercel di `api/npay/*` menjadi endpoint HTTP lokal. Credential NPay dan service account Firebase hanya dibaca dari environment server, bukan dari browser.

Data aplikasi disimpan ke localStorage sebagai fallback yang selalu tersedia. Jika Firebase Anonymous Auth dan Firestore berhasil, `ourvault/shared` menjadi sumber sinkronisasi bersama; kegagalan koneksi tidak menghapus atau menghalangi state lokal. Pembayaran QRIS membuat invoice melalui backend, menyimpan pending transaction di browser, lalu memeriksa status melalui backend dan menerima callback webhook HMAC.

## Desain visual

- **Design Movement:** liquid-glass dashboard bertema midnight dengan aksen aurora, dipilih karena sudah menjadi karakter visual proyek yang diimpor.
- **Core Principles:** hangat untuk pasangan, data mudah dipindai, status terasa hidup, dan aksi penting selalu dekat dengan konteksnya.
- **Color Philosophy:** navy gelap memberi rasa aman untuk data finansial; amber menandai kontribusi Raka dan momen optimistis; sky/cyan memberi kontras untuk Revanie serta status sinkronisasi.
- **Layout Paradigm:** dashboard bertingkat dengan kartu saldo sebagai jangkar, lalu target dan riwayat mengalir ke bawah; navigasi berbentuk pill mengambang untuk perpindahan konteks cepat.
- **Signature Elements:** kartu saldo 3D dengan glare, partikel aurora halus, dan progress bar target yang memakai gradien amber-to-sky.
- **Interaction Philosophy:** perubahan state terasa langsung melalui toast, preview modal, dan progress; aksi cloud bersifat tambahan, bukan syarat agar aplikasi tetap bisa dipakai.
- **Animation:** motion ringan pada kartu dan partikel; interaksi pointer/touch memperkaya kartu tanpa menghambat input, sementara mode static tersedia untuk aksesibilitas dan perangkat rendah daya.
- **Typography System:** Inter untuk UI, font display tebal untuk angka/kartu utama, dan font mono untuk kode undangan serta nominal penting.
- **Brand Essence:** ruang tabungan bersama untuk pasangan yang ingin melihat progres dan menabung tanpa ribet — hangat, transparan, berorientasi tujuan.
- **Brand Voice:** santai, suportif, dan dekat. Contoh: “Sedikit-sedikit, jadi tujuan besar.” dan “Saldo masuk setelah pembayaran terverifikasi.”
- **Wordmark & Logo:** wordmark “Tabungan Kita” dengan simbol dua orbit yang bertemu di titik target bersama.
- **Signature Brand Color:** aurora amber `#f4b942`, dipakai sebagai penanda tabungan yang sedang bertumbuh.
