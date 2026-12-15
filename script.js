
// ==========================================
// 1. GET HTML ELEMENTS
// ==========================================

const habitGrid = document.getElementById("habitGrid");
const habitForm = document.getElementById("habitForm");

const habitName = document.getElementById("habitName");
const habitEmoji = document.getElementById("habitEmoji");

const doneCount = document.getElementById("doneCount");
const bestStreak = document.getElementById("bestStreak");
const weekRate = document.getElementById("weekRate");

const emptyState = document.getElementById("emptyState");
const formMessage = document.getElementById("formMessage");

const weekGrid = document.getElementById("weekGrid");

const filterButtons = document.querySelectorAll(".filter-btn");


// ==========================================
// 2. GET DATE
// ==========================================

function getDateString(date = new Date()) {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


function getToday() {

    return getDateString();

}


// Display today's date

document.getElementById("currentDate").textContent =

    new Date().toLocaleDateString("en-IN", {

        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"

    });


// ==========================================
// 3. DEFAULT HABITS
// ==========================================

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


// ==========================================
// 4. LOAD DATA FROM LOCAL STORAGE
// ==========================================

let habits = defaultHabits.map(function (habit) {

    return {
        ...habit,
        completedDates: []
    };

});


try {

    const savedHabits = localStorage.getItem("habitlyHabits");

    if (savedHabits !== null) {

        const parsedHabits = JSON.parse(savedHabits);

        if (Array.isArray(parsedHabits)) {

            habits = parsedHabits
                .filter(function (habit) {

                    return habit &&
                        Number.isFinite(Number(habit.id)) &&
                        typeof habit.name === "string";

                })
                .map(function (habit) {

                    return {

                        id: Number(habit.id),

                        name: habit.name,

                        emoji: typeof habit.emoji === "string"
                            ? habit.emoji
                            : "🌱",

                        completedDates: Array.isArray(habit.completedDates)
                            ? habit.completedDates.filter(function (date) {

                                return typeof date === "string" &&
                                    /^\d{4}-\d{2}-\d{2}$/.test(date);

                            })
                            : []

                    };

                });

        }

    }

} catch (error) {

    console.error("Error loading habits:", error);

}


// ==========================================
// 5. SAVE HABITS
// ==========================================

function saveHabits() {

    try {

        localStorage.setItem(
            "habitlyHabits",
            JSON.stringify(habits)
        );

        return true;

    } catch (error) {

        console.error("Error saving habits:", error);

        formMessage.textContent =
            "Unable to save your data. Check browser storage.";

        return false;

    }

}


// ==========================================
// 6. ESCAPE HTML
// ==========================================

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


// ==========================================
// 7. CURRENT FILTER
// ==========================================

let currentFilter = "all";


// ==========================================
// 8. RENDER HABIT CARDS
// ==========================================

function renderHabits() {

    habitGrid.innerHTML = "";

    const today = getToday();


    // Show empty state

    if (habits.length === 0) {

        emptyState.hidden = false;

    } else {

        emptyState.hidden = true;

    }


    // Filter habits

    const filteredHabits = habits.filter(function (habit) {

        const isCompleted =
            habit.completedDates.includes(today);


        if (currentFilter === "done") {

            return isCompleted;

        }

        if (currentFilter === "pending") {

            return !isCompleted;

        }

        return true;

    });


    // Show no results message

    const noResults = document.getElementById("noResults");

    noResults.hidden =
        habits.length > 0 && filteredHabits.length === 0;


    // Generate cards

    filteredHabits.forEach(function (habit) {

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


    // Update dashboard

    updateSummary();

    renderWeeklyChart();

}


// ==========================================
// 9. ADD NEW HABIT
// ==========================================

habitForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const name = habitName.value.trim();

    const emoji = habitEmoji.value.trim() || "🌱";


    // Validate name

    if (name === "") {

        formMessage.textContent =
            "Please enter a habit name.";

        return;

    }


    // Check duplicate habit

    const alreadyExists = habits.some(function (habit) {

        return habit.name.toLowerCase() === name.toLowerCase();

    });


    if (alreadyExists) {

        formMessage.textContent =
            "This habit already exists!";

        return;

    }


    // Create new habit

    const newHabit = {

        id: Date.now(),

        name: name,

        emoji: emoji,

        completedDates: []

    };


    habits.push(newHabit);

    if (saveHabits()) {

        currentFilter = "all";

        updateFilterButtons();

        renderHabits();

        habitForm.reset();

        formMessage.textContent =
            "Habit added successfully! 🎉";

    }

});


// ==========================================
// 10. COMPLETE OR DELETE HABIT
// ==========================================

habitGrid.addEventListener("click", function (event) {

    const button = event.target.closest("button");

    if (!button) return;


    const action = button.dataset.action;

    const id = Number(button.dataset.id);


    const habit = habits.find(function (item) {

        return item.id === id;

    });


    if (!habit) return;


    // COMPLETE OR UNDO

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


    // DELETE HABIT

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


// ==========================================
// 11. CALCULATE CURRENT STREAK
// ==========================================

function calculateStreak(habit) {

    const completedDates = new Set(habit.completedDates);


    let streak = 0;


    const today = new Date();

    today.setHours(0, 0, 0, 0);


    // If today is not completed, start counting from yesterday.

    const startDate = completedDates.has(getDateString(today))
        ? today
        : new Date(today);


    if (!completedDates.has(getDateString(today))) {

        startDate.setDate(startDate.getDate() - 1);

    }


    // Count consecutive completed days

    for (let i = 0; ; i++) {

        const expectedDate = new Date(startDate);

        expectedDate.setDate(startDate.getDate() - i);


        const dateString = getDateString(expectedDate);


        if (completedDates.has(dateString)) {

            streak++;

        } else {

            break;

        }

    }


    return streak;

}


// ==========================================
// 12. UPDATE SUMMARY STATISTICS
// ==========================================

function updateSummary() {

    const today = getToday();


    // DONE TODAY

    const completedToday = habits.filter(function (habit) {

        return habit.completedDates.includes(today);

    }).length;


    doneCount.textContent =
        `${completedToday}/${habits.length}`;


    // BEST STREAK

    let best = 0;


    habits.forEach(function (habit) {

        best = Math.max(

            best,

            calculateStreak(habit)

        );

    });


    bestStreak.textContent = `${best} days`;


    // WEEK RATE - LAST 7 DAYS

    const lastSevenDays = getLastSevenDays();

    const validDates = new Set(
        lastSevenDays.map(getDateString)
    );


    let totalCompleted = 0;


    habits.forEach(function (habit) {

        const uniqueDates = new Set(habit.completedDates);


        uniqueDates.forEach(function (date) {

            if (validDates.has(date)) {

                totalCompleted++;

            }

        });

    });


    const totalPossible = habits.length * 7;


    const percentage = totalPossible === 0

        ? 0

        : Math.round(
            (totalCompleted / totalPossible) * 100
        );


    weekRate.textContent = `${percentage}%`;

}


// ==========================================
// 13. GET LAST SEVEN DAYS
// ==========================================

function getLastSevenDays() {

    const days = [];

    const today = new Date();

    today.setHours(0, 0, 0, 0);


    for (let i = 6; i >= 0; i--) {

        const date = new Date(today);

        date.setDate(today.getDate() - i);

        days.push(date);

    }


    return days;

}


// ==========================================
// 14. GENERATE WEEKLY CHART
// ==========================================

function renderWeeklyChart() {

    weekGrid.innerHTML = "";


    const days = getLastSevenDays();

    const today = getToday();


    days.forEach(function (date) {

        const dateString = getDateString(date);


        const dayName = date.toLocaleDateString(

            "en-IN",

            { weekday: "short" }

        );


        // Count completed habits for this day

        const completed = habits.filter(function (habit) {

            return habit.completedDates.includes(dateString);

        }).length;


        // Calculate percentage

        const percentage = habits.length === 0

            ? 0

            : Math.round(
                (completed / habits.length) * 100
            );


        // Create day card

        const dayCard = document.createElement("div");


        dayCard.className = dateString === today

            ? "day today"

            : "day";


        dayCard.innerHTML = `

            <p>${dayName}</p>

            <div class="bar-container">

                <div
                    class="bar"
                    style="height: ${percentage}%"
                ></div>

            </div>

            <span>${percentage}%</span>

            <small>${date.getDate()}</small>

        `;


        weekGrid.appendChild(dayCard);

    });

}


// ==========================================
// 15. FILTER HABITS
// ==========================================

function updateFilterButtons() {

    filterButtons.forEach(function (button) {

        button.classList.toggle(

            "active",

            button.dataset.filter === currentFilter

        );

    });

}


filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        currentFilter = button.dataset.filter;

        updateFilterButtons();

        renderHabits();

    });

});


// ==========================================
// 16. FETCH DAILY QUOTE
// ==========================================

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

    }


    catch (error) {

        console.error("Quote API error:", error);


        quoteText.textContent =
            `"${fallbackQuote.quote}"`;

        quoteAuthor.textContent =
            `— ${fallbackQuote.author}`;

    }

}


// ==========================================
// 17. START APPLICATION
// ==========================================

renderHabits();

loadDailyQuote();
