// A small REST API for managing tasks, backed by a SQLite database.
// Endpoints:
//   GET    /            overview of the available routes
//   GET    /tasks       list all tasks
//   GET    /tasks/:id   get a single task
//   POST   /tasks       create a task            body: { "title": "..." }
//   PUT    /tasks/:id   update a task            body: { "title": "...", "done": true }
//   DELETE /tasks/:id   delete a task

const express = require("express");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON request bodies into req.body.
app.use(express.json());

// Pretty-print JSON responses with 2-space indentation so they are easy to read
// straight in the browser or terminal.
app.set("json spaces", 2);

// Turn a raw database row into a clean API object (done as a real boolean).
function toTask(row) {
  return { id: row.id, title: row.title, done: Boolean(row.done), created_at: row.created_at };
}

// Parse an :id parameter into a positive integer, or return null if it isn't one.
function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// GET / – a short overview so hitting the root URL shows what the API offers.
app.get("/", (req, res) => {
  res.json({
    name: "Task API",
    endpoints: [
      "GET /tasks",
      "GET /tasks/:id",
      "POST /tasks",
      "PUT /tasks/:id",
      "DELETE /tasks/:id",
    ],
  });
});

// GET /tasks – list all tasks, newest first.
app.get("/tasks", (req, res) => {
  const rows = db.prepare("SELECT * FROM tasks ORDER BY id DESC").all();
  res.json(rows.map(toTask));
});

// GET /tasks/:id – a single task, or 404 if it doesn't exist.
app.get("/tasks/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(404).json({ error: "Task not found" });

  const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  if (!row) return res.status(404).json({ error: "Task not found" });
  res.json(toTask(row));
});

// POST /tasks – create a new task. A non-empty "title" is required.
app.post("/tasks", (req, res) => {
  const { title } = req.body || {};
  if (typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({ error: "Field 'title' is required and must be a non-empty string." });
  }

  const createdAt = new Date().toISOString();
  const result = db
    .prepare("INSERT INTO tasks (title, done, created_at) VALUES (?, 0, ?)")
    .run(title.trim(), createdAt);

  const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json(toTask(row));
});

// PUT /tasks/:id – update the title and/or the done flag of a task.
app.put("/tasks/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(404).json({ error: "Task not found" });

  const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  if (!row) return res.status(404).json({ error: "Task not found" });

  const { title, done } = req.body || {};
  if (title !== undefined && (typeof title !== "string" || title.trim() === "")) {
    return res.status(400).json({ error: "'title' must be a non-empty string." });
  }
  if (done !== undefined && typeof done !== "boolean") {
    return res.status(400).json({ error: "'done' must be true or false." });
  }

  const newTitle = title !== undefined ? title.trim() : row.title;
  const newDone = done !== undefined ? (done ? 1 : 0) : row.done;
  db.prepare("UPDATE tasks SET title = ?, done = ? WHERE id = ?").run(newTitle, newDone, id);

  const updated = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  res.json(toTask(updated));
});

// DELETE /tasks/:id – remove a task.
app.delete("/tasks/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(404).json({ error: "Task not found" });

  const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  if (result.changes === 0) return res.status(404).json({ error: "Task not found" });
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`[READY] Task API running at http://localhost:${PORT}`);
});
