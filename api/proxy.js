// api/proxy.js — Proxy CORS untuk NPay QRIS (jalan di Vercel, satu project dengan index.html)
// Browser memanggil:  /api/proxy/api/app/qris/<id>/invoice
// Proxy meneruskan ke: https://api.npayqris.site/api/app/qris/<id>/invoice
// (NPay tidak mengizinkan panggilan langsung dari browser = CORS.)

module.exports = async (req, res) => {
  // CORS preflight
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-License-Key, X-Webhook-Secret');
  res.setHeader('Access-Control-Max-Age', '86400');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const rawPath = req.url.split('?')[0].replace(/^\/api\/proxy/, '');
  const query = req.url.includes('?') ? '?' + req.url.split('?').slice(1).join('?') : '';
  const target = 'https://api.npayqris.site' + (rawPath.startsWith('/') ? rawPath : '/' + rawPath) + query;

  const headers = { 'Content-Type': 'application/json' };
  for (const key of ['x-license-key', 'x-webhook-secret']) {
    const val = req.headers[key];
    if (val) headers[key] = val;
  }

  let body;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    body = typeof req.body === 'string'
      ? req.body
      : JSON.stringify(req.body || {});
  }

  try {
    const upstream = await fetch(target, {
      method: req.method,
      headers,
      body: body || undefined,
      redirect: 'follow'
    });
    const text = await upstream.text();
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
    res.status(upstream.status).send(text);
  } catch (err) {
    res.status(502).json({ ok: false, error: 'Proxy gagal menghubungi NPay: ' + String(err) });
  }
};
