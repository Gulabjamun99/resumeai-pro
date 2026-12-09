// Shared Vercel Serverless Security Helper (CORS Lock + Sliding-Window IP Rate Limiter)

const ALLOWED_ORIGINS = new Set([
  'https://resumeai-pro-silk.vercel.app',
  'http://localhost:4173',
  'http://localhost:5173',
  'http://127.0.0.1:4173',
  'http://127.0.0.1:5173',
]);

const ipBuckets = new Map();

export function applyCors(req, res) {
  const origin = req.headers?.origin || '';
  const isAllowed =
    !origin ||
    ALLOWED_ORIGINS.has(origin) ||
    /^https:\/\/resumeai-pro-[a-z0-9-]+\.vercel\.app$/i.test(origin);

  if (origin && isAllowed) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  } else if (!origin) {
    // Native Android app requests have no browser Origin header
    res.setHeader('Access-Control-Allow-Origin', 'https://resumeai-pro-silk.vercel.app');
  }

  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return { handled: true, blocked: false };
  }

  if (origin && !isAllowed) {
    res.status(403).json({ error: 'Origin not allowed.' });
    return { handled: true, blocked: true };
  }

  return { handled: false, blocked: false };
}

export function checkRateLimit(req, res, maxPerMinute = 25) {
  const fwd = req.headers?.['x-forwarded-for'] || '';
  const ip = (typeof fwd === 'string' ? fwd.split(',')[0] : '')?.trim() || 'unknown';
  const now = Date.now();
  const windowMs = 60 * 1000;

  const history = (ipBuckets.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (history.length >= maxPerMinute) {
    res.status(429).json({
      error: 'Too many requests. Please wait a minute before trying again.',
      retryAfterSec: 60,
    });
    return false;
  }

  history.push(now);
  ipBuckets.set(ip, history);

  // Prevent unbounded memory growth across warm serverless invocations
  if (ipBuckets.size > 2000) {
    for (const [k, v] of ipBuckets.entries()) {
      if (!v.length || now - v[v.length - 1] > windowMs) ipBuckets.delete(k);
    }
  }
  return true;
}
