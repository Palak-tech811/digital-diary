
// LITTLE PAGES — DIGITAL DIARY 📖

const titleInput = document.getElementById("entryTitle");
const dateInput = document.getElementById("entryDate");
const moodInput = document.getElementById("entryMood");
const textInput = document.getElementById("entryText");
const saveButton = document.getElementById("saveButton");

const memoryList = document.getElementById("memoryList");
const searchInput = document.getElementById("searchInput");
const filterMood = document.getElementById("filterMood");

let memories = JSON.parse(
    localStorage.getItem("littlePagesMemories")
) || [];

let editingId = null;

// Today's date
const today = new Date();

function localDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

dateInput.value = localDateString(today);

document.getElementById("todayDate").textContent =
    today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// Save memories in Local Storage
function saveMemories() {
    localStorage.setItem(
        "littlePagesMemories",
        JSON.stringify(memories)
    );
}

// Save or update a memory
saveButton.addEventListener("click", () => {

    const title = titleInput.value.trim();
    const date = dateInput.value;
    const mood = moodInput.value;
    const note = textInput.value.trim();

    if (!title || !date || !note) {
        showMessage("Please fill in your title, date and thoughts. 🌷");
        return;
    }

    if (editingId !== null) {

        const index = memories.findIndex(
            memory => memory.id === editingId
        );

        if (index !== -1) {
            memories[index] = {
                ...memories[index],
                title,
                date,
                mood,
                note
            };
        }

        editingId = null;
        saveButton.textContent = "Save this memory ♡";
        showMessage("Your memory has been updated! 💗");

    } else {

        memories.unshift({
            id: Date.now(),
            title,
            date,
            mood,
            note
        });

        showMessage("A new little memory has been saved! ✨");
    }

    saveMemories();
    renderMemories();
    clearForm();

});

// Show feedback
function showMessage(message) {
    document.getElementById("formMessage").textContent = message;
}

// Clear editor
function clearForm() {
    titleInput.value = "";
    dateInput.value = localDateString(new Date());
    moodInput.selectedIndex = 0;
    textInput.value = "";
}

// Render memory cards
function renderMemories() {

    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedMood = filterMood.value;

    const filteredMemories = memories.filter(memory => {

        const matchesSearch =
            memory.title.toLowerCase().includes(searchTerm) ||
            memory.note.toLowerCase().includes(searchTerm) ||
            memory.mood.toLowerCase().includes(searchTerm);

        const matchesMood =
            selectedMood === "all" ||
            memory.mood === selectedMood;

        return matchesSearch && matchesMood;

    });

    memoryList.innerHTML = "";

    document.getElementById("memoryCount").textContent =
        `${filteredMemories.length} ${filteredMemories.length === 1 ? "memory" : "memories"} saved`;

    if (filteredMemories.length === 0) {
        memoryList.innerHTML = `
            <div class="empty-state">
                <h3>Nothing here just yet 🌷</h3>
                <p>Your little memories will appear here.</p>
            </div>
        `;
        return;
    }

    filteredMemories.forEach(memory => {

        const card = document.createElement("article");
        card.className = "memory-card";

        const heading = document.createElement("h3");
        heading.textContent = memory.title;

        const date = document.createElement("span");
        date.className = "memory-date";
        date.textContent = new Date(
            memory.date + "T00:00:00"
        ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

        const mood = document.createElement("span");
        mood.className = "memory-mood";
        mood.textContent = memory.mood;

        const note = document.createElement("p");
        note.className = "memory-note";
        note.textContent = memory.note;

        const actions = document.createElement("div");
        actions.className = "memory-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "✏️ Edit";

        editButton.addEventListener("click", () => {
            editMemory(memory.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "🗑 Delete";

        deleteButton.addEventListener("click", () => {
            deleteMemory(memory.id);
        });

        actions.append(editButton, deleteButton);
        card.append(date, heading, mood, note, actions);

        memoryList.appendChild(card);

    });

}

// Edit memory
function editMemory(id) {

    const memory = memories.find(item => item.id === id);

    if (!memory) return;

    editingId = id;

    titleInput.value = memory.title;
    dateInput.value = memory.date;
    moodInput.value = memory.mood;
    textInput.value = memory.note;

    saveButton.textContent = "Update my memory ♡";

    document.getElementById("write").scrollIntoView({
        behavior: "smooth"
    });

    showMessage("Editing your memory ✨");
}

// Delete memory
function deleteMemory(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this memory?"
    );

    if (!confirmed) return;

    memories = memories.filter(memory => memory.id !== id);

    if (editingId === id) {
        editingId = null;
        clearForm();
        saveButton.textContent = "Save this memory ♡";
    }

    saveMemories();
    renderMemories();

}

// Search memories
searchInput.addEventListener("input", renderMemories);

// Filter memories by mood
filterMood.addEventListener("change", renderMemories);

// Theme switcher
const themeButton = document.getElementById("themeButton");

if (localStorage.getItem("littlePagesTheme") === "dark") {
    document.body.classList.add("dark-theme");
    themeButton.textContent = "☀ Light";
}

themeButton.addEventListener("click", () => {

    document.body.classList.toggle("dark-theme");

    const isDark = document.body.classList.contains("dark-theme");

    localStorage.setItem(
        "littlePagesTheme",
        isDark ? "dark" : "light"
    );

    themeButton.textContent = isDark ? "☀ Light" : "☾ Theme";

});

// Load saved memories
renderMemories();
