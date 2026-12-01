import { guardRequest } from "../server/requestGuard.js";
import { resolveChat, errorResponse } from "../server/ai.js";
export const config = { api: { bodyParser: { sizeLimit: "4.5mb" } } };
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
    const result = await resolveChat(req.body, c.signal);
    if (!res.destroyed) return res.status(200).json(result);
  } catch (error) {
    const r = errorResponse(error);
    if (!res.destroyed) return res.status(r.status).json(r.body);
  } finally {
    release?.();
  }
}
