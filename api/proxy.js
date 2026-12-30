// Vercel Function: /api/proxy?path=api%2Fapp%2Fqris%2F<id>%2Finvoice
// Accepts invoice POST and status GET, forwards both to NPay.

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-License-Key, X-Webhook-Secret');
  res.setHeader('Access-Control-Expose-Headers', 'X-NPay-Proxy-Status, X-NPay-Proxy-Method');
  res.setHeader('Access-Control-Max-Age', '86400');
  res.setHeader('X-NPay-Proxy-Method', req.method || 'unknown');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return res.status(405).json({ ok: false, error: `Vercel proxy received unsupported method: ${req.method}` });
  }

  let rawPath = req.query && req.query.path;
  if (!rawPath) {
    try { rawPath = new URL(req.url, 'https://vercel.invalid').searchParams.get('path'); }
    catch (_) { rawPath = ''; }
  }
  const upstreamPath = String(Array.isArray(rawPath) ? rawPath[0] : (rawPath || '')).replace(/^\/+/, '');

  // Only allow the NPay API paths this app needs; this is not a general-purpose proxy.
  const allowed = /^api\/app\/(qris\/[^/]+\/invoice|transactions\/[^/]+\/status)$/.test(upstreamPath);
  if (!allowed) return res.status(400).json({ ok: false, error: 'Invalid NPay API path.', receivedPath: upstreamPath });

  const headers = {};
  for (const name of ['content-type', 'x-license-key', 'x-webhook-secret']) {
    if (req.headers[name]) headers[name] = req.headers[name];
  }
  if (!headers['content-type']) headers['content-type'] = 'application/json';

  let body;
  if (req.method === 'POST') {
    if (typeof req.body === 'string' || Buffer.isBuffer(req.body)) {
      body = req.body;
    } else {
      body = JSON.stringify(req.body || {});
    }
  }

  try {
    const upstream = await fetch(`https://api.npayqris.site/${upstreamPath}`, {
      method: req.method,
      headers,
      body,
      redirect: 'follow'
    });
    const responseBody = await upstream.text();
    res.setHeader('X-NPay-Proxy-Status', String(upstream.status));
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
    return res.status(upstream.status).send(responseBody);
  } catch (error) {
    return res.status(502).json({
      ok: false,
      error: 'Vercel proxy gagal menghubungi NPay.',
      details: String(error)
    });
  }
};
// Vercel Function: /api/proxy?path=api%2Fapp%2Fqris%2F<id>%2Finvoice
// Accepts invoice POST and status GET, forwards both to NPay.

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-License-Key, X-Webhook-Secret');
  res.setHeader('Access-Control-Expose-Headers', 'X-NPay-Proxy-Status, X-NPay-Proxy-Method');
  res.setHeader('Access-Control-Max-Age', '86400');
  res.setHeader('X-NPay-Proxy-Method', req.method || 'unknown');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return res.status(405).json({ ok: false, error: `Vercel proxy received unsupported method: ${req.method}` });
  }

  let rawPath = req.query && req.query.path;
  if (!rawPath) {
    try { rawPath = new URL(req.url, 'https://vercel.invalid').searchParams.get('path'); }
    catch (_) { rawPath = ''; }
  }
  const upstreamPath = String(Array.isArray(rawPath) ? rawPath[0] : (rawPath || '')).replace(/^\/+/, '');

  // Only allow the NPay API paths this app needs; this is not a general-purpose proxy.
  const allowed = /^api\/app\/(qris\/[^/]+\/invoice|transactions\/[^/]+\/status)$/.test(upstreamPath);
  if (!allowed) return res.status(400).json({ ok: false, error: 'Invalid NPay API path.', receivedPath: upstreamPath });

  const headers = {};
  for (const name of ['content-type', 'x-license-key', 'x-webhook-secret']) {
    if (req.headers[name]) headers[name] = req.headers[name];
  }
  if (!headers['content-type']) headers['content-type'] = 'application/json';

  let body;
  if (req.method === 'POST') {
    if (typeof req.body === 'string' || Buffer.isBuffer(req.body)) {
      body = req.body;
    } else {
      body = JSON.stringify(req.body || {});
    }
  }

  try {
    const upstream = await fetch(`https://api.npayqris.site/${upstreamPath}`, {
      method: req.method,
      headers,
      body,
      redirect: 'follow'
    });
    const responseBody = await upstream.text();
    res.setHeader('X-NPay-Proxy-Status', String(upstream.status));
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
    return res.status(upstream.status).send(responseBody);
  } catch (error) {
    return res.status(502).json({
      ok: false,
      error: 'Vercel proxy gagal menghubungi NPay.',
      details: String(error)
    });
  }
};
