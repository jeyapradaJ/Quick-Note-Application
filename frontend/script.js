
const API_URL = "/notes";

let editingNoteId = null;

// Get notes from backend
async function loadNotes() {
    const container = document.getElementById("notesContainer");

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load notes");
        }

        const notes = await response.json();

        container.innerHTML = "";

        if (notes.length === 0) {
            container.innerHTML =
                '<p class="empty-message">No notes available. Create your first note!</p>';
            return;
        }

        notes.forEach(note => {
            const card = document.createElement("div");
            card.className = "note-card";

            const heading = document.createElement("h3");
            heading.textContent = note.title;

            const paragraph = document.createElement("p");
            paragraph.textContent = note.content;

            const actions = document.createElement("div");
            actions.className = "note-actions";

            const editButton = document.createElement("button");
            editButton.className = "edit-btn";
            editButton.textContent = "Edit";
            editButton.addEventListener("click", () => editNote(note.id));

            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-btn";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => deleteNote(note.id));

            actions.append(editButton, deleteButton);
            card.append(heading, paragraph, actions);

            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = "Error loading notes. Please try again.";
        console.error(error);
    }
}

// Create or update a note
async function saveNote() {
    const title = document.getElementById("title").value.trim();
    const content = document.getElementById("content").value.trim();

    if (!title || !content) {
        alert("Please enter both title and content!");
        return;
    }

    const noteData = { title, content };

    try {
        const url = editingNoteId
            ? `${API_URL}/${editingNoteId}`
            : API_URL;

        const method = editingNoteId ? "PUT" : "POST";

        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(noteData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to save note");
        }

        alert(editingNoteId
            ? "Note updated successfully!"
            : "Note added successfully!");

        cancelEdit();
        loadNotes();

    } catch (error) {
        alert(error.message);
    }
}

// Edit a note
async function editNote(id) {
    try {
        const response = await fetch(API_URL);
        const notes = await response.json();

        const note = notes.find(item => item.id === id);

        if (!note) {
            alert("Note not found!");
            return;
        }

        editingNoteId = id;

        document.getElementById("title").value = note.title;
        document.getElementById("content").value = note.content;

        document.getElementById("formHeading").textContent =
            "Edit Your Note";

        document.getElementById("saveBtn").textContent =
            "Update Note";

        document.getElementById("cancelBtn").hidden = false;

        document.querySelector(".note-form").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        alert("Unable to edit note.");
    }
}

// Delete a note
async function deleteNote(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this note?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete note");
        }

        alert("Note deleted successfully!");

        loadNotes();

    } catch (error) {
        alert(error.message);
    }
}

// Cancel editing
function cancelEdit() {
    editingNoteId = null;

    document.getElementById("title").value = "";
    document.getElementById("content").value = "";

    document.getElementById("formHeading").textContent =
        "Create a New Note";

    document.getElementById("saveBtn").textContent =
        "Add Note";

    document.getElementById("cancelBtn").hidden = true;
}

// Load notes when website opens
document.addEventListener("DOMContentLoaded", loadNotes);
