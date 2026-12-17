/* =====================================
   HABIT FLOW WEBSITE
   Version 3.0
   Month + Year Wise Habit Tracking
===================================== */

// =====================================
// DOM ELEMENTS
// =====================================

const addHabitBtn = document.getElementById("addHabitBtn");
const habitBody = document.getElementById("habitBody");
const monthSelector = document.getElementById("monthSelector");
const yearSelector = document.getElementById("yearSelector");
const searchHabit = document.getElementById("searchHabit");


// =====================================
// MONTH SETTINGS
// =====================================

const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
];

const currentYear = new Date().getFullYear();

let selectedMonth =
    localStorage.getItem("selectedMonth") ||
    months[new Date().getMonth()];

let selectedYear = Number(
    localStorage.getItem("selectedYear") || currentYear
);


// =====================================
// YEAR SELECTOR
// =====================================

function setupYearSelector() {

    yearSelector.innerHTML = "";

    const startYear = Math.min(
        currentYear - 5,
        selectedYear
    );

    const endYear = Math.max(
        currentYear + 5,
        selectedYear
    );

    for (let year = startYear; year <= endYear; year++) {

        const option = document.createElement("option");

        option.value = year;
        option.textContent = year;

        yearSelector.appendChild(option);
    }

    yearSelector.value = selectedYear;
    monthSelector.value = selectedMonth;
}

setupYearSelector();


// =====================================
// DAYS IN SELECTED MONTH
// =====================================

function getDaysInMonth(month, year) {

    const monthIndex = months.indexOf(month);

    return new Date(year, monthIndex + 1, 0).getDate();
}


// =====================================
// STORAGE KEY
// =====================================

function getStorageKey(month, year) {

    return "habitflow_habits_" + year + "_" + month;
}


// =====================================
// DATA MIGRATION
// =====================================

// Old month-wise data:
// habitflow_habits_January
//
// New format:
// habitflow_habits_2026_January
//
// Copy old month-wise records into the current year.
// Existing new-format records are never overwritten.

months.forEach(function (month) {

    const oldKey = "habitflow_habits_" + month;

    const newKey = getStorageKey(month, currentYear);

    const oldMonthData = localStorage.getItem(oldKey);

    if (
        oldMonthData &&
        !localStorage.getItem(newKey)
    ) {

        localStorage.setItem(newKey, oldMonthData);

    }

});


// =====================================
// LEGACY DATA MIGRATION
// =====================================

// Old original key:
// habits
//
// Copy into the currently selected month/year
// only if that month has no saved data.

const oldHabitsData = localStorage.getItem("habits");

const currentStorageKey = getStorageKey(
    selectedMonth,
    selectedYear
);

if (
    oldHabitsData &&
    !localStorage.getItem(currentStorageKey)
) {

    localStorage.setItem(
        currentStorageKey,
        oldHabitsData
    );

}


// =====================================
// HABIT DATA
// =====================================

let habits = [];


// =====================================
// LOAD HABITS
// =====================================

function loadHabits() {

    const savedHabits = localStorage.getItem(
        getStorageKey(selectedMonth, selectedYear)
    );

    habits = savedHabits
        ? JSON.parse(savedHabits)
        : [];

    const daysInMonth = getDaysInMonth(
        selectedMonth,
        selectedYear
    );

    habits.forEach(function (habit) {

        if (!Array.isArray(habit.days)) {

            habit.days = new Array(daysInMonth).fill(false);

        }

        while (habit.days.length < daysInMonth) {

            habit.days.push(false);

        }

        habit.days = habit.days.slice(0, daysInMonth);

    });

}


// =====================================
// SAVE HABITS
// =====================================

function saveData() {

    localStorage.setItem(
        getStorageKey(selectedMonth, selectedYear),
        JSON.stringify(habits)
    );

}


// =====================================
// MONTH SELECTOR
// =====================================

monthSelector.addEventListener("change", function () {

    selectedMonth = monthSelector.value;

    localStorage.setItem(
        "selectedMonth",
        selectedMonth
    );

    loadHabits();

    renderTable();

});


// =====================================
// YEAR SELECTOR
// =====================================

yearSelector.addEventListener("change", function () {

    selectedYear = Number(yearSelector.value);

    localStorage.setItem(
        "selectedYear",
        selectedYear
    );

    loadHabits();

    renderTable();

});


// =====================================
// UPDATE TABLE HEADER
// =====================================

function updateTableHeader() {

    const headerRow = document.querySelector(
        ".habit-container table thead tr"
    );

    const headerCells = headerRow.querySelectorAll("th");

    const days = getDaysInMonth(
        selectedMonth,
        selectedYear
    );

    for (let i = 0; i < 31; i++) {

        headerCells[i + 2].style.display =
            i < days ? "" : "none";

    }

}


// =====================================
// SAFE HTML TEXT
// =====================================

function escapeHTML(text) {

    return String(text).replace(/[&<>"']/g, function (char) {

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


// =====================================
// RENDER HABIT TABLE
// =====================================

function renderTable() {

    habitBody.innerHTML = "";

    const search = searchHabit.value.toLowerCase();

    const days = getDaysInMonth(
        selectedMonth,
        selectedYear
    );

    updateTableHeader();

    habits.forEach(function (habit, index) {

        if (!habit.name.toLowerCase().includes(search)) {

            return;

        }

        let completed = 0;

        let row = `
            <tr>

                <td>${escapeHTML(habit.name)}</td>

                <td>${escapeHTML(habit.target)}</td>
        `;

        for (let i = 0; i < 31; i++) {

            if (i < days) {

                if (habit.days[i]) {

                    completed++;

                }

                row += `
                    <td>

                        <input
                            type="checkbox"
                            ${habit.days[i] ? "checked" : ""}
                            onclick="toggleDay(${index}, ${i})"
                        >

                    </td>
                `;

            } else {

                row += `
                    <td style="display:none"></td>
                `;

            }

        }

        const progress = Math.round(
            (completed / days) * 100
        );

        row += `
            <td>${progress}%</td>

            <td>

                <button onclick="deleteHabit(${index})">

                    Delete

                </button>

            </td>

            </tr>
        `;

        habitBody.innerHTML += row;

    });

    updateDashboard();

}


// =====================================
// ADD HABIT
// =====================================

addHabitBtn.addEventListener("click", function () {

    const habitName = prompt("Enter Habit Name");

    if (!habitName || !habitName.trim()) {

        return;

    }

    const target = prompt("Enter Target");

    const days = getDaysInMonth(
        selectedMonth,
        selectedYear
    );

    habits.push({

        name: habitName.trim(),

        target: target || "-",

        days: new Array(days).fill(false)

    });

    saveData();

    renderTable();

});


// =====================================
// DELETE HABIT
// =====================================

function deleteHabit(index) {

    if (
        !confirm(
            "Are you sure you want to delete this habit?"
        )
    ) {

        return;

    }

    habits.splice(index, 1);

    saveData();

    renderTable();

}


// =====================================
// CHECKBOX TRACKING
// =====================================

function toggleDay(habitIndex, dayIndex) {

    habits[habitIndex].days[dayIndex] =
        !habits[habitIndex].days[dayIndex];

    saveData();

    renderTable();

}


// =====================================
// DASHBOARD
// =====================================

function updateDashboard() {

    document.getElementById("totalHabits").textContent =
        habits.length;

    let totalCompleted = 0;

    const days = getDaysInMonth(
        selectedMonth,
        selectedYear
    );

    habits.forEach(function (habit) {

        totalCompleted += habit.days
            .slice(0, days)
            .filter(function (day) {

                return day;

            }).length;

    });

    const totalPossible = habits.length * days;

    const progress = totalPossible === 0
        ? 0
        : Math.round(
            (totalCompleted / totalPossible) * 100
        );

    document.getElementById("todayProgress").textContent =
        progress + "%";

    const circle = document.getElementById("progressCircle");

    if (circle) {

        const circumference = 314;

        circle.style.strokeDashoffset =
            circumference -
            (progress / 100) * circumference;

    }

    document.getElementById("monthlyProgress").textContent =
        progress + "%";

    document.getElementById("currentStreak").textContent =
        totalCompleted;

    updateAchievements(totalCompleted);

}


// =====================================
// SEARCH
// =====================================

searchHabit.addEventListener("input", function () {

    renderTable();

});


// =====================================
// NOTES
// =====================================

// Notes are preserved in the original global storage.

const notes = document.getElementById("notes");

notes.value = localStorage.getItem("notes") || "";

notes.addEventListener("input", function () {

    localStorage.setItem(
        "notes",
        notes.value
    );

});


// =====================================
// SPLASH SCREEN & ONBOARDING
// =====================================

const splash = document.getElementById("splash");

const onboarding = document.getElementById("onboarding");

const splashImage = document.getElementById("splashImage");

const getStartedBtn = document.getElementById("getStartedBtn");

const container = document.querySelector(".container");


const splashCards = [

    "images/splash1.jpg",

    "images/splash2.jpg",

    "images/splash3.jpg",

    "images/splash4.jpg"

];


let currentCard = 0;

container.style.display = "none";


setTimeout(function () {

    splash.style.display = "none";

    const firstVisit = localStorage.getItem("firstVisit");

    if (firstVisit === "yes") {

        container.style.display = "flex";

    } else {

        onboarding.style.display = "flex";

        showCards();

    }

}, 3000);


// =====================================
// ONBOARDING CARDS
// =====================================

function showCards() {

    splashImage.src = splashCards[currentCard];

    if (currentCard === splashCards.length - 1) {

        getStartedBtn.style.display = "block";

        return;

    }

    currentCard++;

    setTimeout(showCards, 4000);

}


// =====================================
// GET STARTED
// =====================================

getStartedBtn.addEventListener("click", function () {

    localStorage.setItem("firstVisit", "yes");

    onboarding.style.display = "none";

    container.style.display = "flex";

});


// =====================================
// MOTIVATIONAL QUOTES
// =====================================

const quotes = [

    "Stick to the plan, not your mood.",

    "Small habits, big changes. Keep flowing every day.",

    "Consistency is your super power. Don't break the chain!",

    "Success isn't overnight. It's built one daily habit at a time.",

    "Progress over perfection. Every single step counts!",

    "You don't need to be extreme, just consistent.",

    "Flow with your habits, build your future.",

    "One small win today leads to big victories tomorrow.",

    "Habits shape your destiny. Make today count!",

    "Motivation gets you started. Habit keeps you going.",

    "Your future is hidden in your daily routine.",

    "Don't wait for inspiration. Build the routine.",

    "Focus on the process, and the results will flow.",

    "Every checkmark brings you closer to your goal.",

    "Master your day, master your life.",

    "Trust the flow. Good things take time and consistency."

];


const quoteText = document.getElementById("quoteText");

quoteText.textContent =
    quotes[Math.floor(Math.random() * quotes.length)];


// =====================================
// NAVIGATION ANIMATION
// =====================================

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(function (link) {

    link.addEventListener("click", function () {

        const target = document.querySelector(
            this.getAttribute("href")
        );

        if (!target) {

            return;

        }

        target.classList.remove("pop-section");

        void target.offsetWidth;

        target.classList.add("pop-section");

    });

});


// =====================================
// ACHIEVEMENTS
// =====================================

function updateAchievements(totalCompleted) {

    const badges = [

        document.getElementById("badge1"),

        document.getElementById("badge2"),

        document.getElementById("badge3"),

        document.getElementById("badge4")

    ];

    badges.forEach(function (badge) {

        badge.classList.remove("unlocked");

    });

    if (totalCompleted >= 1) {

        badges[0].classList.add("unlocked");

    }

    if (totalCompleted >= 7) {

        badges[1].classList.add("unlocked");

    }

    if (totalCompleted >= 15) {

        badges[2].classList.add("unlocked");

    }

    if (totalCompleted >= 30) {

        badges[3].classList.add("unlocked");

    }

}


// =====================================
// CURRENT DATE
// =====================================

const today = new Date();

const dateOptions = {

    weekday: "long",

    day: "numeric",

    month: "long",

    year: "numeric"

};

document.getElementById("currentDate").textContent =
    today.toLocaleDateString("en-IN", dateOptions);


// =====================================
// INITIAL LOAD
// =====================================

loadHabits();

renderTable();