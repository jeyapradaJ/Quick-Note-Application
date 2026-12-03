
const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// File paths
const dataFile = path.join(__dirname, "data", "notes.json");
const frontendPath = path.join(__dirname, "../frontend");

// Read notes from JSON file
function readNotes() {
    const data = fs.readFileSync(dataFile, "utf8");
    return JSON.parse(data);
}

// Save notes into JSON file
function saveNotes(notes) {
    fs.writeFileSync(dataFile, JSON.stringify(notes, null, 2));
}

// Display frontend
app.use(express.static(frontendPath));

// GET - Display all notes
app.get("/notes", (req, res) => {
    try {
        const notes = readNotes();
        res.json(notes);
    } catch (error) {
        res.status(500).json({ message: "Unable to read notes" });
    }
});

// POST - Create a new note
app.post("/notes", (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !title.trim() || !content || !content.trim()) {
            return res.status(400).json({
                message: "Title and content are required"
            });
        }

        const notes = readNotes();

        const newNote = {
            id: crypto.randomUUID(),
            title: title.trim(),
            content: content.trim(),
            createdAt: new Date().toISOString()
        };

        notes.push(newNote);
        saveNotes(notes);

        res.status(201).json(newNote);
    } catch (error) {
        res.status(500).json({ message: "Unable to create note" });
    }
});

// PUT - Update an existing note
app.put("/notes/:id", (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !title.trim() || !content || !content.trim()) {
            return res.status(400).json({
                message: "Title and content are required"
            });
        }

        const notes = readNotes();
        const index = notes.findIndex(
            note => note.id === req.params.id
        );

        if (index === -1) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        notes[index].title = title.trim();
        notes[index].content = content.trim();
        notes[index].updatedAt = new Date().toISOString();

        saveNotes(notes);

        res.json(notes[index]);
    } catch (error) {
        res.status(500).json({ message: "Unable to update note" });
    }
});

// DELETE - Delete a note
app.delete("/notes/:id", (req, res) => {
    try {
        const notes = readNotes();
        const updatedNotes = notes.filter(
            note => note.id !== req.params.id
        );

        if (notes.length === updatedNotes.length) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        saveNotes(updatedNotes);

        res.json({ message: "Note deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Unable to delete note" });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
