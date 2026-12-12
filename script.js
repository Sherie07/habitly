
// ==================================
// 1. GET HTML ELEMENTS
// ==================================

const habitGrid = document.getElementById("habitGrid");
const habitForm = document.getElementById("habitForm");
const habitName = document.getElementById("habitName");
const habitEmoji = document.getElementById("habitEmoji");

const doneCount = document.getElementById("doneCount");
const bestStreak = document.getElementById("bestStreak");
const weekRate = document.getElementById("weekRate");

const emptyState = document.getElementById("emptyState");
const formMessage = document.getElementById("formMessage");


// ==================================
// 2. GET TODAY'S DATE
// ==================================

function getToday() {
    return new Date().toLocaleDateString("en-CA");
}

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });


// ==================================
// 3. HABIT DATA (ARRAY OF OBJECTS)
// ==================================

const defaultHabits = [
    {
        id: 1,
        name: "Drink Water",
        emoji: "💧",
        completedDates: []
    },
    {
        id: 2,
        name: "Read Books",
        emoji: "📚",
        completedDates: []
    },
    {
        id: 3,
        name: "Exercise",
        emoji: "🏃",
        completedDates: []
    },
    {
        id: 4,
        name: "Meditation",
        emoji: "🧘",
        completedDates: []
    },
    {
        id: 5,
        name: "Learn Coding",
        emoji: "💻",
        completedDates: []
    }
];


// ==================================
// 4. LOAD DATA FROM LOCAL STORAGE
// ==================================

let habits = defaultHabits;

try {
    const savedHabits = localStorage.getItem("habitlyHabits");

    if (savedHabits !== null) {
        const parsedHabits = JSON.parse(savedHabits);

        if (Array.isArray(parsedHabits)) {
            habits = parsedHabits;
        }
    }

} catch (error) {
    console.error("Could not load saved habits:", error);
}


// ==================================
// 5. SAVE DATA
// ==================================

function saveHabits() {

    try {
        localStorage.setItem(
            "habitlyHabits",
            JSON.stringify(habits)
        );

    } catch (error) {
        console.error("Could not save habits:", error);
        formMessage.textContent =
            "Unable to save your data. Check browser storage.";
    }
}


// ==================================
// 6. HELPER: SAFE HTML TEXT
// ==================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function (char) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}


// ==================================
// 7. RENDER HABIT CARDS
// ==================================

function renderHabits() {

    habitGrid.innerHTML = "";

    const today = getToday();

    if (habits.length === 0) {

        emptyState.hidden = false;

    } else {

        emptyState.hidden = true;
    }

    habits.forEach(function (habit) {

        const isCompleted =
            habit.completedDates.includes(today);

        const card = document.createElement("div");

        card.className = isCompleted
            ? "habit-card completed"
            : "habit-card";

        card.innerHTML = `

            <span class="habit-icon">
                ${escapeHTML(habit.emoji)}
            </span>

            <h3>${escapeHTML(habit.name)}</h3>

            <p>
                ${isCompleted
                    ? "Great job! Completed today."
                    : "Keep building your routine."}
            </p>

            <span class="streak">
                🔥 ${calculateStreak(habit)} day streak
            </span>

            <div class="habit-actions">

                <button
                    class="complete-btn"
                    data-action="complete"
                    data-id="${habit.id}"
                >
                    ${isCompleted
                        ? "✓ Completed"
                        : "Complete Today"}
                </button>

                <button
                    class="delete-btn"
                    data-action="delete"
                    data-id="${habit.id}"
                >
                    Delete
                </button>

            </div>

        `;

        habitGrid.appendChild(card);

    });

    updateSummary();
}


// ==================================
// 8. ADD A NEW HABIT
// ==================================

habitForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const name = habitName.value.trim();

    const emoji = habitEmoji.value.trim() || "🌱";

    if (name === "") {

        formMessage.textContent =
            "Please enter a habit name.";

        return;
    }

    const alreadyExists = habits.some(function (habit) {

        return habit.name.toLowerCase() === name.toLowerCase();

    });

    if (alreadyExists) {

        formMessage.textContent =
            "This habit already exists!";

        return;
    }

    const newHabit = {

        id: Date.now(),

        name: name,

        emoji: emoji,

        completedDates: []

    };

    habits.push(newHabit);

    saveHabits();

    renderHabits();

    habitForm.reset();

    formMessage.textContent =
        "Habit added successfully! 🎉";

});


// ==================================
// 9. COMPLETE OR DELETE A HABIT
// ==================================

habitGrid.addEventListener("click", function (event) {

    const button = event.target.closest("button");

    if (!button) return;

    const action = button.dataset.action;

    const id = Number(button.dataset.id);

    const habit = habits.find(function (item) {

        return item.id === id;

    });

    if (!habit) return;


    // Complete Today

    if (action === "complete") {

        const today = getToday();

        const index = habit.completedDates.indexOf(today);

        if (index === -1) {

            habit.completedDates.push(today);

        } else {

            habit.completedDates.splice(index, 1);

        }

        saveHabits();

        renderHabits();

    }


    // Delete Habit

    if (action === "delete") {

        const confirmDelete = confirm(
            `Are you sure you want to delete "${habit.name}"?`
        );

        if (confirmDelete) {

            habits = habits.filter(function (item) {

                return item.id !== id;

            });

            saveHabits();

            renderHabits();

        }

    }

});


// ==================================
// 10. CALCULATE HABIT STREAK
// ==================================

function calculateStreak(habit) {

    const dates = [...new Set(habit.completedDates)].sort();

    if (dates.length === 0) return 0;

    let currentStreak = 0;
    let longestStreak = 0;
    let previousDate = null;

    dates.forEach(function (date) {

        if (previousDate === null) {

            currentStreak = 1;

        } else {

            const previous = new Date(previousDate + "T00:00:00");
            const current = new Date(date + "T00:00:00");

            const difference =
                (current - previous) / (1000 * 60 * 60 * 24);

            if (difference === 1) {

                currentStreak++;

            } else if (difference > 1) {

                currentStreak = 1;

            }

        }

        longestStreak = Math.max(
            longestStreak,
            currentStreak
        );

        previousDate = date;

    });

    return longestStreak;
}


// ==================================
// 11. UPDATE LIVE SUMMARY
// ==================================

function updateSummary() {

    const today = getToday();

    const completedToday = habits.filter(function (habit) {

        return habit.completedDates.includes(today);

    }).length;

    doneCount.textContent =
        `${completedToday}/${habits.length}`;


    // Best streak

    let best = 0;

    habits.forEach(function (habit) {

        best = Math.max(best, calculateStreak(habit));

    });

    bestStreak.textContent = `${best} days`;


    // Week rate

    const now = new Date();

    const dayOfWeek = now.getDay();

    const daysElapsed =
        dayOfWeek === 0 ? 7 : dayOfWeek;

    const monday = new Date(now);

    monday.setDate(now.getDate() - daysElapsed + 1);

    monday.setHours(0, 0, 0, 0);

    const mondayString =
        monday.toLocaleDateString("en-CA");

    const totalPossible =
        habits.length * daysElapsed;

    let completedThisWeek = 0;

    habits.forEach(function (habit) {

        const uniqueDates = [...new Set(habit.completedDates)];

        completedThisWeek += uniqueDates.filter(function (date) {

            return date >= mondayString && date <= today;

        }).length;

    });

    const percentage = totalPossible === 0
        ? 0
        : Math.round(
            (completedThisWeek / totalPossible) * 100
        );

    weekRate.textContent = `${percentage}%`;

}


// ==================================
// 12. FETCH DAILY QUOTE
// ==================================

async function loadDailyQuote() {

    const quoteText = document.getElementById("quoteText");

    const quoteAuthor = document.getElementById("quoteAuthor");

    const fallbackQuote = {
        quote: "Small steps every day lead to big results.",
        author: "Habitly"
    };

    try {

        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {

            throw new Error("Unable to fetch quote");

        }

        const data = await response.json();

        if (!data.quote || !data.author) {

            throw new Error("Invalid quote data");

        }

        quoteText.textContent = `"${data.quote}"`;

        quoteAuthor.textContent = `— ${data.author}`;

    } catch (error) {

        console.log("Quote API failed:", error);

        quoteText.textContent =
            `"${fallbackQuote.quote}"`;

        quoteAuthor.textContent =
            `— ${fallbackQuote.author}`;

    }

}


// ==================================
// 13. START APPLICATION
// ==================================

renderHabits();

loadDailyQuote();
