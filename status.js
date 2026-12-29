const { db, npay, settlePaid } = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ ok: false, error: 'Method tidak diizinkan.' });
  try {
    const id = String(req.query.id || '');
    if (!/^QRNPAY-[A-Za-z0-9-]+$/i.test(id)) return res.status(400).json({ ok: false, error: 'ID transaksi tidak valid.' });
    const ref = db().collection('npayInvoices').doc(id);
    const saved = await ref.get();
    if (!saved.exists) return res.status(404).json({ ok: false, error: 'Transaksi tidak ditemukan.' });
    const result = await npay(`/api/app/transactions/${encodeURIComponent(id)}/status`);
    const data = result.data;
    if (data.status === 'paid') await settlePaid(id, data.amount);
    if (data.status === 'expired') await ref.set({ status: 'expired' }, { merge: true });
    return res.status(200).json({ ok: true, data: { id, status: data.status, amount: data.amount, paid_at: data.paid_at } });
  } catch (error) {
    console.error('NPAY_STATUS:', error);
    return res.status(Number(error.statusCode) || 500).json({ ok: false, error: error.message || 'Gagal memeriksa pembayaran.' });
  }
};
