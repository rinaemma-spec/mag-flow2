import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Basic middleware
  app.use(cors());
  app.use(express.json());

  // Gemini API Initialization
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("[WARN] GEMINI_API_KEY is not defined. AI features will return 503.");
  }

  const ai = new GoogleGenerativeAI(apiKey || 'dummy-key-for-boot');

  // API: Intelligent Engineering Insights
  app.post("/api/v1/analyze-motor", async (req, res) => {
    console.log(`[API] POST /api/v1/analyze-motor - Body Size: ${JSON.stringify(req.body).length}`);
    
    if (!apiKey || apiKey === 'dummy-key-for-boot') {
      return res.status(503).json({ 
        error: "Gemini API key not configured. Please add it in the Settings > Secrets panel." 
      });
    }

    try {
      const { comparisonData } = req.body;
      if (!comparisonData) {
        return res.status(400).json({ error: "No comparison data provided." });
      }

      const model = ai.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      const prompt = `
        You are an expert Electrical Machine Design Engineer.
        Analyze the following FEA vs Test comparison data for a permanent magnet motor:
        ${JSON.stringify(comparisonData, null, 2)}

        Provide 3 specific engineering insights. Return ONLY a JSON array of objects with 'title', 'description', and 'severity' (low, medium, high) fields.
      `;

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      
      // Clean the response (sometimes models add markdown blocks)
      const cleanJson = text.replace(/```json|```/g, '').trim();
      const insights = JSON.parse(cleanJson);
      
      res.json({ insights });
    } catch (error: any) {
      console.error("[API Error]", error);
      res.status(500).json({ 
        error: "Analysis engine failure",
        message: error.message
      });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Catch-all for unmatched API routes
  app.all("/api/*", (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.url}` });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MIS Server running on http://localhost:${PORT}`);
  });
}

startServer();
