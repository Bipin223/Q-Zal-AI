import { guardRequest } from "../server/requestGuard.js";
import { audioForm, transcribe } from "../server/media.js";
import { errorResponse } from "../server/ai.js";
export const config = { api: { bodyParser: false } };
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST")
    return res
      .status(405)
      .json({ error: "Method not allowed", code: "METHOD_NOT_ALLOWED" });
  const c = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) c.abort();
  });
  let release;
  try {
    release = guardRequest(req);
    const data = await transcribe(await audioForm(req), undefined, c.signal);
    if (!res.destroyed) return res.status(200).json(data);
  } catch (e) {
    const r = errorResponse(e);
    if (!res.destroyed) return res.status(r.status).json(r.body);
  } finally {
    release?.();
  }
}
