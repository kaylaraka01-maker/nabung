TABUNGAN KITA x NPAY QRIS

PENTING: Integrasi QRIS tidak aman jika seluruh credential dimasukkan ke satu HTML. Folder ini berisi website asli + backend Vercel agar License Key dan Webhook Secret tetap berada di server.

DEPLOY
1. Upload seluruh isi folder ini ke repository GitHub/Vercel (jangan hanya index.html).
2. Install dependency: npm install
3. Di Vercel > Settings > Environment Variables, tambahkan:
   NPAY_LICENSE_KEY = License Key NPay BARU (regenerate yang sempat terekspos)
   NPAY_WEBHOOK_SECRET = Webhook Secret NPay BARU (regenerate yang sempat terekspos)
   NPAY_QRIS_ID = ID QRIS NPay yang benar
   FIREBASE_SERVICE_ACCOUNT_JSON = JSON service account Firebase Admin satu baris
4. FIREBASE_SERVICE_ACCOUNT_JSON dibuat dari Firebase Console > Project Settings > Service Accounts > Generate new private key. Simpan rahasia ini hanya di Vercel, jangan di HTML/GitHub.
5. Di NPay Developer > Webhook Developer, isi Callback URL:
   https://DOMAIN-VERCEL-KAMU/api/npay/callback
6. Deploy ulang setelah environment variables ditambahkan.

PREVIEW MANUS
Proyek ini juga menyertakan server.js agar dapat dijalankan di Preview Manus dengan `npm run dev` pada port 3000. Server tersebut menyajikan index.html dan mengadaptasi endpoint api/npay tanpa memerlukan Vercel CLI. Tanpa environment variable NPay/Firebase Admin, halaman tetap dapat dibuka dan memakai penyimpanan lokal; fitur QRIS/cloud baru aktif setelah secret server diisi.

CATATAN
- File index.html mempertahankan website dan Firebase client config yang sudah ada.
- Backend membuat invoice, memeriksa status, memverifikasi HMAC webhook, dan mencatat setoran ke dokumen Firestore ourvault/shared.
- Pembayaran menambahkan base_amount (nominal tabungan), bukan total termasuk fee.
- Pastikan Firestore Rules dan autentikasi aplikasi diamankan. Integrasi ini tidak membuat aturan akses Firestore lama menjadi aman secara otomatis.
- Uji terlebih dahulu dengan nominal kecil dan cek log Vercel serta Firestore.
- Jangan pernah commit file service account atau credential NPay.
