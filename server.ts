import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // In-memory store for now (until Firebase is ready)
  let tasks: any[] = [];

  // API Routes
  app.get("/api/tasks", (req, res) => {
    res.json(tasks);
  });

  app.post("/api/tasks", (req, res) => {
    const task = {
      id: Math.random().toString(36).substr(2, 9),
      title: req.body.title,
      description: req.body.description || "",
      dueDate: req.body.dueDate || null,
      status: req.body.status || "todo",
      glyph: req.body.glyph || "Circle",
      createdAt: new Date().toISOString()
    };
    tasks.push(task);
    res.status(201).json(task);
  });

  app.put("/api/tasks/:id", (req, res) => {
    const { id } = req.params;
    tasks = tasks.map(t => t.id === id ? { ...t, ...req.body } : t);
    res.json({ success: true });
  });

  app.delete("/api/tasks/:id", (req, res) => {
    const { id } = req.params;
    tasks = tasks.filter(t => t.id !== id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
