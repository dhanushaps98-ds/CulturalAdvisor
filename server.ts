import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("tourism.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    location_id TEXT,
    rating INTEGER,
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/feedback/:locationId", (req, res) => {
    const { locationId } = req.params;
    const stmt = db.prepare("SELECT * FROM feedback WHERE location_id = ? ORDER BY created_at DESC");
    const rows = stmt.all(locationId);
    res.json(rows);
  });

  app.post("/api/feedback", (req, res) => {
    const { locationId, rating, comment } = req.body;
    const stmt = db.prepare("INSERT INTO feedback (location_id, rating, comment) VALUES (?, ?, ?)");
    const info = stmt.run(locationId, rating, comment);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/stats", (req, res) => {
    const stmt = db.prepare("SELECT location_id, AVG(rating) as avg_rating, COUNT(*) as count FROM feedback GROUP BY location_id");
    const stats = stmt.all();
    res.json(stats);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
