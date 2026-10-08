import { run, errorResponse } from '../server/ai.js';
export { run };
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Method not allowed', code: 'METHOD_NOT_ALLOWED' }); }
  try { return res.status(200).json({ text: await run(req.body, req.headers['x-qzal-ai-key']) }); }
  catch (error) { const response = errorResponse(error); return res.status(response.status).json(response.body); }
}
