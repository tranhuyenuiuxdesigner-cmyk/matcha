// Short share links for Matcha Lover.
//   POST /api/cup  {code}  -> {id}    saves a packed order (the base32 text after #cup-) for a year
//   GET  /api/cup?id=xxxx  -> {code}  reads it back
// Storage: Upstash Redis from the Vercel Marketplace (it sets KV_REST_API_URL / KV_REST_API_TOKEN).
// Without it this answers 503 and the page falls back to the long link.
const crypto = require('crypto');

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const ABC = 'abcdefghjkmnpqrstuvwxyz23456789';   // no i, l, o, 0, 1: easy to read aloud
const YEAR = 60 * 60 * 24 * 365;

async function redis(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).result;
}
const newId = () => Array.from(crypto.randomBytes(6), b => ABC[b % ABC.length]).join('');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'storage not connected' });
  try {
    if (req.method === 'POST') {
      const code = req.body && req.body.code;
      if (typeof code !== 'string' || !/^[a-z2-7]{8,6000}$/.test(code)) return res.status(400).json({ error: 'bad order' });
      for (let tries = 0; tries < 4; tries++) {
        const id = newId();
        if (await redis(['SET', 'cup:' + id, code, 'NX', 'EX', YEAR]) === 'OK') return res.status(200).json({ id });
      }
      return res.status(500).json({ error: 'try again' });
    }
    if (req.method === 'GET') {
      const id = String(req.query.id || '');
      if (!/^[a-z2-9]{4,12}$/.test(id)) return res.status(400).json({ error: 'bad id' });
      const code = await redis(['GET', 'cup:' + id]);
      if (!code) return res.status(404).json({ error: 'not found' });
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.status(200).json({ code });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    return res.status(502).json({ error: 'storage error' });
  }
};
