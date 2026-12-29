const crypto = require('crypto');
const { db, settlePaid } = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    if (!process.env.NPAY_WEBHOOK_SECRET) return res.status(503).json({ ok: false, error: 'Webhook NPay belum dikonfigurasi.' });
    const raw = Buffer.isBuffer(req.body) ? req.body : Buffer.from(typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {}));
    const signature = req.headers['x-npay-signature'];
    const expected = crypto.createHmac('sha256', process.env.NPAY_WEBHOOK_SECRET).update(raw).digest('hex');
    const a = Buffer.from(String(signature || ''), 'hex');
    const b = Buffer.from(expected, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ ok: false, error: 'Signature tidak valid.' });
    const event = JSON.parse(raw.toString('utf8'));
    if (event.event !== 'transaction.paid' || event.status !== 'paid') return res.status(200).json({ ok: true, ignored: true });
    await settlePaid(String(event.id), Number(event.amount));
    await db().collection('npayInvoices').doc(String(event.id)).set({ status: 'paid' }, { merge: true });
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('NPAY_CALLBACK:', error);
    return res.status(500).json({ ok: false, error: 'Callback gagal diproses.' });
  }
};
module.exports.config = { api: { bodyParser: false } };
