import express from "express";
import path from "path";
import dotenv from "dotenv";
import { handleGeminiExplain, handleGeminiChat, handleGeminiOptimize } from "./api/geminiHandlers";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

app.post("/api/gemini/explain", handleGeminiExplain);
app.post("/api/gemini/chat", handleGeminiChat);
app.post("/api/gemini/optimize", handleGeminiOptimize);

// Serve Vite or Static files depending on environment
let viteDevServer: any = null;

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    viteDevServer = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(viteDevServer.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MechAutoML AI Server running on port ${PORT} as ${process.env.NODE_ENV || "development"}`);
  });
}

startServer();
