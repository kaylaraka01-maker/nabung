const admin = require('firebase-admin');

function db() {
  if (!admin.apps.length) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!raw) throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON belum diatur.');
    admin.initializeApp({ credential: admin.credential.cert(JSON.parse(raw)) });
  }
  return admin.firestore();
}

async function npay(path, method = 'GET', payload) {
  if (!process.env.NPAY_LICENSE_KEY || !process.env.NPAY_WEBHOOK_SECRET) {
    const error = new Error('Integrasi NPay belum dikonfigurasi di environment server.');
    error.statusCode = 503;
    throw error;
  }
  const headers = {
    'X-License-Key': process.env.NPAY_LICENSE_KEY,
    'X-Webhook-Secret': process.env.NPAY_WEBHOOK_SECRET,
  };
  if (payload) headers['Content-Type'] = 'application/json';
  const response = await fetch('https://api.npayqris.site' + path, {
    method, headers, body: payload ? JSON.stringify(payload) : undefined
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok || json.ok === false) throw new Error(json.error || `NPay error ${response.status}`);
  return json;
}

async function settlePaid(transactionId, paidAmount) {
  const firestore = db();
  const invoiceRef = firestore.collection('npayInvoices').doc(transactionId);
  const vaultRef = firestore.collection('ourvault').doc('shared');
  return firestore.runTransaction(async (tx) => {
    const invoiceSnap = await tx.get(invoiceRef);
    if (!invoiceSnap.exists) throw new Error('Invoice tidak ditemukan.');
    const invoice = invoiceSnap.data();
    if (invoice.settled) return { alreadySettled: true };
    if (Number(paidAmount) !== Number(invoice.totalAmount)) throw new Error('Nominal pembayaran tidak cocok.');

    const vaultSnap = await tx.get(vaultRef);
    const vault = vaultSnap.exists ? vaultSnap.data() : {};
    const transactions = Array.isArray(vault.transactions) ? [...vault.transactions] : [];
    if (!transactions.some((item) => item.id === transactionId)) {
      transactions.push({
        id: transactionId,
        type: 'deposit',
        amount: Number(invoice.baseAmount),
        actor: invoice.actor,
        goalId: invoice.goalId || '',
        date: new Date().toISOString().slice(0, 16),
        note: invoice.note || 'Nabung via QRIS'
      });
    }
    const goals = Array.isArray(vault.goals) ? vault.goals.map((goal) => ({ ...goal })) : [];
    const goal = goals.find((item) => item.id === invoice.goalId);
    if (goal && !invoice.goalCredited) goal.savedAmount = (Number(goal.savedAmount) || 0) + Number(invoice.baseAmount);
    tx.set(vaultRef, { transactions, goals, updatedAt: Date.now() }, { merge: true });
    tx.set(invoiceRef, { settled: true, status: 'paid', paidAt: admin.firestore.FieldValue.serverTimestamp(), goalCredited: true }, { merge: true });
    return { alreadySettled: false };
  });
}

module.exports = { db, npay, settlePaid };
