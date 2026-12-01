import { AIError } from "./ai.js";
// Lightweight per-instance prototype protection, NOT authentication or a
// distributed quota system. Deploy behind authenticated/rate-limited access.
const windowMs = 60000,
  clients = new Map();
let windowAt = Date.now(),
  count = 0,
  active = 0;
export function guardRequest(req) {
  const now = Date.now();
  const origin = req.headers?.origin;
  if (req.headers?.["sec-fetch-site"] === "cross-site")
    throw new AIError(
      "Cross-site AI requests are not allowed.",
      403,
      "ORIGIN_REJECTED",
    );
  if (origin) {
    let host;
    try {
      host = new URL(origin).host;
    } catch {
      throw new AIError("Invalid request origin.", 403, "ORIGIN_REJECTED");
    }
    if (host !== req.headers?.host)
      throw new AIError(
        "Cross-site AI requests are not allowed.",
        403,
        "ORIGIN_REJECTED",
      );
  }
  if (now - windowAt >= windowMs) {
    windowAt = now;
    count = 0;
  }
  for (const [id, item] of clients)
    if (now - item.at >= windowMs) clients.delete(id);
  const id = req.socket?.remoteAddress || "serverless",
    item = clients.get(id) || { at: now, count: 0 };
  if (
    active >= 4 ||
    count >= 120 ||
    item.count >= 30 ||
    (!clients.has(id) && clients.size >= 1000)
  )
    throw new AIError(
      "Too many AI requests. Wait a moment and try again.",
      429,
      "REQUEST_LIMIT",
    );
  item.count++;
  count++;
  active++;
  clients.set(id, item);
  let released = false;
  return () => {
    if (!released) {
      released = true;
      active--;
    }
  };
}
