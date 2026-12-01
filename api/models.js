import { publicCatalog, listModels } from "../server/models.js";
import { errorResponse } from "../server/ai.js";
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") return res.status(200).json(publicCatalog());
    if (req.method === "POST")
      return res.status(200).json(await listModels(req.body?.provider));
    return res.status(405).json({ error: "Method not allowed" });
  } catch (e) {
    const r = errorResponse(e);
    return res.status(r.status).json(r.body);
  }
}
