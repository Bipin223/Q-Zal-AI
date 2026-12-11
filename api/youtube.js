import { guardRequest } from "../server/requestGuard.js";
import { youtubeImport } from "../server/youtubeAudio.js";
import { errorResponse } from "../server/ai.js";
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST")
    return res
      .status(405)
      .json({ error: "Method not allowed", code: "METHOD_NOT_ALLOWED" });
  const cancelled = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) cancelled.abort();
  });
  let release;
  try {
    release = guardRequest(req);
    return res
      .status(200)
      .json(await youtubeImport(req.body, undefined, cancelled.signal));
  } catch (error) {
    const result = errorResponse(error);
    return res.status(result.status).json(result.body);
  } finally {
    release?.();
  }
}
