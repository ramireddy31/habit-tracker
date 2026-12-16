
const form = document.getElementById("habit-form");
const input = document.getElementById("habit-input");
const list = document.getElementById("habit-list");
const filterButtons = document.querySelectorAll(".filters button");
const datePicker = document.getElementById("datePicker");

const canvas = document.getElementById("habitChart");
const ctx = canvas.getContext("2d");


// Use the local date: toISOString() is UTC and can be a day off.
const now = new Date();
const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
].join("-");
datePicker.value = today;
let selectedDate = today;
let currentFilter = "all";


let habitsByDate = JSON.parse(localStorage.getItem("habitsByDate")) || {};


function getHabits() {
    return habitsByDate[selectedDate] || [];
}


function renderHabits() {
    const habits = getHabits();
    list.innerHTML = "";

    habits
        .filter(habit => {
            if (currentFilter === "completed") return habit.completed;
            if (currentFilter === "pending") return !habit.completed;
            return true;
        })
        .forEach(habit => {
            const li = document.createElement("li");
            if (habit.completed) li.classList.add("completed");

            li.innerHTML = `
                <span></span>
                <div>
                    <button class="toggle" data-id="${habit.id}">✔</button>
                    <button class="delete" data-id="${habit.id}">✖</button>
                </div>
            `;

            // textContent so a habit name is never parsed as HTML.
            li.querySelector("span").textContent = habit.name;
            list.appendChild(li);
        });

    drawGraph();
}


form.addEventListener("submit", e => {
    e.preventDefault();

    const habitName = input.value.trim();
    if (!habitName) {
        alert("Habit cannot be empty");
        return;
    }

    if (!habitsByDate[selectedDate]) {
        habitsByDate[selectedDate] = [];
    }

    habitsByDate[selectedDate].push({
        id: Date.now(),
        name: habitName,
        completed: false
    });

    input.value = "";
    saveData();
});


list.addEventListener("click", e => {
    const habits = getHabits();
    const id = Number(e.target.dataset.id);

    if (e.target.classList.contains("toggle")) {
        habits.forEach(habit => {
            if (habit.id === id) {
                habit.completed = !habit.completed;
            }
        });
    }

    if (e.target.classList.contains("delete")) {
        habitsByDate[selectedDate] = habits.filter(habit => habit.id !== id);
    }

    saveData();
});


filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;
        renderHabits();
    });
});


datePicker.addEventListener("change", () => {
    selectedDate = datePicker.value;
    renderHabits();
});


function saveData() {
    localStorage.setItem("habitsByDate", JSON.stringify(habitsByDate));
    renderHabits();
}


function drawGraph() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const habits = getHabits();
    const total = habits.length;
    const completed = habits.filter(h => h.completed).length;
    const pending = total - completed;

    const data = [total, completed, pending];
    const labels = ["Total", "Completed", "Pending"];
    const colors = ["#6c63ff", "#4caf50", "#ff5252"];

    const maxValue = Math.max(...data, 1);

    data.forEach((value, index) => {
        const height = (value / maxValue) * 120;
        const x = 40 + index * 90;
        const y = canvas.height - height - 30;

        ctx.fillStyle = colors[index];
        ctx.fillRect(x, y, 50, height);

        ctx.fillStyle = "#333";
        ctx.fillText(value, x + 18, y - 5);
        ctx.fillText(labels[index], x, canvas.height - 10);
    });
}


renderHabits();
