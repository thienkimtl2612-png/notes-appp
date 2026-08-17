import express from "express";
import cors from "cors";
import fs from "fs";

const app = express();
const PORT = process.env.PORT || 3000;
const DB = "./notes.json";

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

function readNotes() {
  if (!fs.existsSync(DB)) fs.writeFileSync(DB, "[]");
  return JSON.parse(fs.readFileSync(DB, "utf8"));
}

function saveNotes(notes) {
  fs.writeFileSync(DB, JSON.stringify(notes, null, 2));
}

app.get("/api/notes", (req, res) => {
  res.json(readNotes());
});

app.post("/api/notes", (req, res) => {
  const { title = "", content = "" } = req.body;
  const notes = readNotes();
  const note = {
    id: Date.now().toString(),
    title,
    content,
    createdAt: new Date().toISOString()
  };
  notes.unshift(note);
  saveNotes(notes);
  res.status(201).json(note);
});

app.put("/api/notes/:id", (req, res) => {
  const notes = readNotes();
  const index = notes.findIndex(n => n.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Note not found" });

  notes[index] = {
    ...notes[index],
    title: req.body.title ?? notes[index].title,
    content: req.body.content ?? notes[index].content,
    updatedAt: new Date().toISOString()
  };
  saveNotes(notes);
  res.json(notes[index]);
});

app.delete("/api/notes/:id", (req, res) => {
  const notes = readNotes();
  const filtered = notes.filter(n => n.id !== req.params.id);
  if (filtered.length === notes.length) {
    return res.status(404).json({ error: "Note not found" });
  }
  saveNotes(filtered);
  res.json({ ok: true });
});

app.get("*", (req, res) => {
  res.sendFile(process.cwd() + "/public/index.html");
});

app.listen(PORT, () => {
  console.log(`Notes API running on port ${PORT}`);
});