import { guardRequest } from "./server/requestGuard.js";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { resolveChat, errorResponse, AIError } from "./server/ai.js";
import { publicCatalog, listModels } from "./server/models.js";
import { audioForm, transcribe, readRequest } from "./server/media.js";
import { youtubeImport } from "./server/youtubeAudio.js";
import { LIMITS, PROVIDERS } from "./server/chatConfig.js";
function localAI() {
  function install(server) {
    server.middlewares.use(async (req, res, next) => {
      const route = req.url?.split("?")[0];
      if (
        !["/api/ai", "/api/models", "/api/transcribe", "/api/youtube"].includes(
          route,
        )
      )
        return next();
      res.setHeader("Content-Type", "application/json");
      res.setHeader("Cache-Control", "no-store");
      const c = new AbortController();
      res.on("close", () => {
        if (!res.writableEnded) c.abort();
      });
      let release;
      try {
        if (route === "/api/models" && req.method === "GET") {
          res.end(JSON.stringify(publicCatalog()));
          return;
        }
        if (req.method !== "POST")
          throw new AIError("Method not allowed", 405, "METHOD_NOT_ALLOWED");
        if (route !== "/api/models") release = guardRequest(req);
        let result;
        if (route === "/api/transcribe")
          result = await transcribe(await audioForm(req), undefined, c.signal);
        else {
          let body;
          try {
            body = JSON.parse(
              (
                await readRequest(
                  req,
                  route === "/api/ai" ? LIMITS.bodyBytes : 4096,
                )
              ).toString(),
            );
          } catch (e) {
            if (e instanceof AIError) throw e;
            throw new AIError("Invalid JSON request.", 400, "INVALID_JSON");
          }
          result =
            route === "/api/models"
              ? await listModels(body.provider)
              : route === "/api/youtube"
                ? await youtubeImport(body, undefined, c.signal)
                : await resolveChat(body, c.signal);
        }
        if (!res.destroyed) res.end(JSON.stringify(result));
      } catch (e) {
        const r = errorResponse(e);
        if (!res.destroyed) {
          res.statusCode = r.status;
          res.end(JSON.stringify(r.body));
        }
      } finally {
        release?.();
      }
    });
  }
  return {
    name: "qzal-local-ai",
    configureServer: install,
    configurePreviewServer: install,
  };
}
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  for (const name of [
    ...Object.values(PROVIDERS).map((p) => p.env),
    "OPENROUTER_SITE_URL",
    "YOUTUBE_AUDIO_FALLBACK",
  ])
    if (process.env[name] === undefined && env[name] !== undefined)
      process.env[name] = env[name];
  return {
    plugins: [react(), localAI()],
    server: {
      host: "127.0.0.1",
      port: 5173,
      strictPort: true,
      allowedHosts: true,
    },
  };
});
