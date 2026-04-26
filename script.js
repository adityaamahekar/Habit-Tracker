// ===== Load Data =====
let habits = JSON.parse(localStorage.getItem("habits")) || [];

// ===== Helpers =====
const habitInput = document.getElementById("habitInput");
const habitList = document.getElementById("habitList");
const reminderDiv = document.getElementById("reminder");

function getToday() {
    return new Date().toISOString().split("T")[0];
}

function saveData() {
    localStorage.setItem("habits", JSON.stringify(habits));
}

// ===== Add Habit =====
function addHabit() {
    const name = habitInput.value.trim();

    if (!name) return alert("Enter a habit!");

    // Prevent duplicate habits
    if (habits.some(h => h.name.toLowerCase() === name.toLowerCase())) {
        return alert("Habit already exists!");
    }

    habits.push({
        name,
        dates: [],
        streak: 0
    });

    habitInput.value = "";
    saveData();
    displayHabits();
}

// Enter key support
habitInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") addHabit();
});

// ===== Mark Done =====
function markDone(index) {
    const today = getToday();

    if (!habits[index].dates.includes(today)) {
        habits[index].dates.push(today);
        updateStreak(index);
        saveData();
        displayHabits();
    }
}

// ===== Delete Habit =====
function deleteHabit(index) {
    if (!confirm("Delete this habit?")) return;

    habits.splice(index, 1);
    saveData();
    displayHabits();
}

// ===== Update Streak =====
function updateStreak(index) {
    let dates = [...new Set(habits[index].dates)].sort(); // remove duplicates + sort
    let streak = 0;
    let current = new Date();

    for (let i = dates.length - 1; i >= 0; i--) {
        let d = new Date(dates[i]);

        if (d.toDateString() === current.toDateString()) {
            streak++;
            current.setDate(current.getDate() - 1);
        } else {
            break;
        }
    }

    habits[index].streak = streak;
}

// ===== Weekly Rate =====
function getWeeklyRate(index) {
    const today = new Date();
    const weekAgo = new Date();
    weekAgo.setDate(today.getDate() - 6);

    let count = habits[index].dates.filter(d => {
        const date = new Date(d);
        return date >= weekAgo && date <= today;
    }).length;

    return Math.round((count / 7) * 100);
}

// ===== Display =====
function displayHabits() {
    habitList.innerHTML = "";

    if (habits.length === 0) {
        habitList.innerHTML = "<p>No habits yet. Add one! 🚀</p>";
        reminderDiv.innerHTML = "";
        return;
    }

    const today = getToday();

    habits.forEach((habit, index) => {
        const li = document.createElement("li");

        const doneToday = habit.dates.includes(today);

        li.innerHTML = `
            <div class="habit-item">
                <div class="habit-info">
                    <strong class="${doneToday ? 'done' : ''}">
                        ${habit.name}
                    </strong>
                    <p>🔥 Streak: ${habit.streak}</p>
                    <p>📊 Weekly: ${getWeeklyRate(index)}%</p>
                </div>

                <div class="habit-actions">
                    <button class="done-btn" data-index="${index}">
                        ${doneToday ? "✔ Done" : "Mark Done"}
                    </button>
                    <button class="delete-btn" data-index="${index}">
                        ❌
                    </button>
                </div>
            </div>
        `;

        habitList.appendChild(li);
    });

    attachEvents();
    showReminder();
}

// ===== Attach Events (Better than inline onclick) =====
function attachEvents() {
    document.querySelectorAll(".done-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            markDone(e.target.dataset.index);
        });
    });

    document.querySelectorAll(".delete-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            deleteHabit(e.target.dataset.index);
        });
    });
}

// ===== Reminder =====
function showReminder() {
    const today = getToday();

    const pending = habits.filter(h => !h.dates.includes(today));

    if (pending.length === 0) {
        reminderDiv.innerHTML = "All habits completed today 🎉";
    } else {
        reminderDiv.innerHTML = pending
            .map(h => `⚠️ ${h.name} not done`)
            .join("<br>");
    }
}

// ===== Dark Mode =====
function toggleDarkMode() {
    document.body.classList.toggle("dark");

    // Save preference
    localStorage.setItem(
        "darkMode",
        document.body.classList.contains("dark")
    );
}

// Load dark mode preference
if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
}

// ===== Init =====
displayHabits();
