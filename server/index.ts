import fs from "node:fs/promises";
import path from "node:path";
import express from "express";
import { createServer as createViteServer } from "vite";
import { createApiRouter, createAuthRouter, errorHandler } from "./api.js";
import { env, isProduction } from "./env.js";
import { DIST_DIR, ROOT_DIR } from "./paths.js";

async function createApp() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));
  app.use("/api", createApiRouter());
  app.use("/auth", createAuthRouter());

  if (isProduction) {
    app.use(express.static(DIST_DIR));
    app.use((_request, response) => {
      response.sendFile(path.join(DIST_DIR, "index.html"));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "custom"
    });

    app.use(vite.middlewares);
    app.use(async (request, response, next) => {
      try {
        const indexPath = path.join(ROOT_DIR, "index.html");
        const template = await fs.readFile(indexPath, "utf8");
        const html = await vite.transformIndexHtml(request.originalUrl, template);
        response.status(200).set({ "Content-Type": "text/html" }).end(html);
      } catch (error) {
        vite.ssrFixStacktrace(error as Error);
        next(error);
      }
    });
  }

  app.use(errorHandler);
  return app;
}

const app = await createApp();
app.listen(env.port, "0.0.0.0", () => {
  console.log(`DeskHub listening on http://localhost:${env.port}`);
});
