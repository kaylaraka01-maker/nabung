// Vercel serverless function: same-origin proxy for NPay QRIS.
// Browser calls: /api/proxy?path=api%2Fapp%2Fqris%2F<id>%2Finvoice
// This single-file route avoids relying on nested Vercel function paths.

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-License-Key, X-Webhook-Secret');
  res.setHeader('Access-Control-Max-Age', '86400');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (!['GET', 'POST'].includes(req.method)) {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  // Vercel normally exposes query params on req.query. Parse req.url as a fallback.
  const rawPath = (req.query && req.query.path) || new URL(req.url, 'https://vercel.invalid').searchParams.get('path') || '';
  const upstreamPath = String(Array.isArray(rawPath) ? rawPath[0] : rawPath).replace(/^\/+/, '');

  // Limit the proxy to the NPay app API routes used by this page; do not make an open proxy.
  if (!/^api\/app\/(qris\/[^/]+\/invoice|transactions\/[^/]+\/status)$/.test(upstreamPath)) {
    res.status(400).json({ ok: false, error: 'Invalid NPay API path.' });
    return;
  }

  const headers = { 'Content-Type': 'application/json' };
  for (const key of ['x-license-key', 'x-webhook-secret']) {
    const value = req.headers[key];
    if (value) headers[key] = value;
  }

  let body;
  if (req.method === 'POST') {
    body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  }

  try {
    const upstream = await fetch(`https://api.npayqris.site/${upstreamPath}`, {
      method: req.method,
      headers,
      body,
      redirect: 'follow'
    });
    const responseText = await upstream.text();
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
    res.status(upstream.status).send(responseText);
  } catch (error) {
    res.status(502).json({ ok: false, error: `Proxy gagal menghubungi NPay: ${String(error)}` });
  }
};
