const { db, npay } = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method tidak diizinkan.' });
  try {
    const { amount, actor, goalId, note } = req.body || {};
    const baseAmount = Number(amount);
    if (!Number.isSafeInteger(baseAmount) || baseAmount < 1) return res.status(400).json({ ok: false, error: 'Nominal tidak valid.' });
    if (!actor || !['Raka', 'Revanie'].includes(actor)) return res.status(400).json({ ok: false, error: 'Nama penyetor tidak valid.' });
    const list = await npay('/api/app/qris');
    const items = Array.isArray(list.data) ? list.data : (list.data?.qris || list.data?.items || []);
    const qrisId = process.env.NPAY_QRIS_ID || items[0]?.id;
    if (!qrisId) throw new Error('QRIS belum tersedia di akun NPay.');
    const invoice = await npay(`/api/app/qris/${encodeURIComponent(qrisId)}/invoice`, 'POST', { amount: baseAmount, sumber: 'tabungan-kita' });
    const t = invoice.data.transaction;
    await db().collection('npayInvoices').doc(t.id).create({
      transactionId: t.id, baseAmount, totalAmount: Number(t.amount), feeAmount: Number(t.fee_amount || 0),
      actor, goalId: goalId || '', note: String(note || 'Nabung via QRIS').slice(0, 120),
      status: 'pending', settled: false, createdAt: new Date()
    });
    return res.status(200).json({ ok: true, data: invoice.data });
  } catch (error) {
    console.error('NPAY_CREATE:', error);
    return res.status(Number(error.statusCode) || 500).json({ ok: false, error: error.message || 'Gagal membuat QRIS.' });
  }
};
