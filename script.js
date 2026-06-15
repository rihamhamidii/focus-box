const levelEl = document.getElementById("level");
const statusEl = document.getElementById("status");
const timerEl = document.getElementById("timer");
const scoreEl = document.getElementById("focusScore");
const disEl = document.getElementById("distractions");

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const restartBtn = document.getElementById("restartBtn");

const resultBox = document.getElementById("resultBox");
const finalScore = document.getElementById("finalScore");
const finalDis = document.getElementById("finalDistractions");

const alarm = document.getElementById("alarmSound");
const toast = document.getElementById("toast");
const finishSound = document.getElementById("finishSound");

function showToast() {
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2000);
}

let currentLevel = 1;
let maxLevels = 3;

let studyTime = 15;
let breakTime = 5;

let timeLeft = studyTime;
let isStudy = true;
let started = false;
let interval;

let score = 100;
let distractions = 0;

/* أهم متغير */
let canCheckTasks = false;

startBtn.onclick = start;
resetBtn.onclick = reset;
restartBtn.onclick = reset;
addTaskBtn.onclick = addTask;

function start() {
    if (started) return;
    started = true;

    statusEl.textContent = "دراسة";
    document.body.className = "study-mode";

    interval = setInterval(tick, 1000);
}

function tick() {
    timeLeft--;
    update();

    if (timeLeft <= 0) {
        clearInterval(interval);

        if (isStudy) {
            canCheckTasks = true; // ✔ يسمح بعد انتهاء الدراسة
            breakTimeStart();
        } else {
            nextLevel();
        }
    }
}

function breakTimeStart() {
    isStudy = false;
    statusEl.textContent = "استراحة";
    document.body.className = "break-mode";

    timeLeft = breakTime;
    update();

    interval = setInterval(tick, 1000);
}

function nextLevel() {
    currentLevel++;

    if (currentLevel > maxLevels) {
        finishAll();
        return;
    }

    isStudy = true;
    canCheckTasks = false;

    levelEl.textContent = currentLevel + " / 3";
    statusEl.textContent = "دراسة";

    document.body.className = "study-mode";

    timeLeft = studyTime;
    update();

    interval = setInterval(tick, 1000);
}

function finishAll() {
    started = false;

    document.body.className = "";

    statusEl.textContent = "انتهى";

    resultBox.classList.remove("hidden");

    finalScore.textContent = "التركيز: " + score + "%";
    finalDis.textContent = "التشتت: " + distractions;

    finishSound.play();
}

/* RESET */
function reset() {
    clearInterval(interval);

    currentLevel = 1;
    isStudy = true;
    started = false;
    timeLeft = studyTime;

    score = 100;
    distractions = 0;

    taskList.innerHTML = "";
    canCheckTasks = false;

    levelEl.textContent = "1 / 3";
    statusEl.textContent = "جاهز";

    scoreEl.textContent = "100%";
    disEl.textContent = "0";

    resultBox.classList.add("hidden");

    document.body.className = "";

    update();
}

function update() {
    let m = Math.floor(timeLeft / 60);
    let s = timeLeft % 60;

    timerEl.textContent =
        String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

/* TASKS */
function addTask() {

    let text = taskInput.value.trim();
    if (text === "") return;

    let li = document.createElement("li");

    let check = document.createElement("input");
    check.type = "checkbox";

    /* ❌ المهم: ممنوع التفعيل إلا بعد انتهاء الجلسة */
    check.addEventListener("change", () => {
        if (!canCheckTasks) {
            check.checked = false;
            return;
        }
        span.classList.toggle("done", check.checked);
    });

    let span = document.createElement("span");
    span.textContent = text;

    li.appendChild(check);
    li.appendChild(span);

    taskList.appendChild(li);

    taskInput.value = "";
}

/* TABS */
function triggerAway() {

    if (!started) return;

    showToast();

    document.body.className = "alert-mode";

    distractions++;
    score = Math.max(0, score - 5);

    disEl.textContent = distractions;
    scoreEl.textContent = score + "%";

    alarm.play();
    statusEl.textContent = "غادرت الجلسة";
}

function triggerBack() {

    if (!started) return;

    document.body.className = "study-mode";

    alarm.pause();
    alarm.currentTime = 0;

    statusEl.textContent = "دراسة";
}

/* أقوى من visibilitychange وحده */
document.addEventListener("visibilitychange", () => {
    if (document.hidden) triggerAway();
    else triggerBack();
});

window.onblur = triggerAway;
window.onfocus = triggerBack;