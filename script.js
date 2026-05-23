const taskForm = document.querySelector("#taskForm");
const subjectInput = document.querySelector("#subjectInput");
const taskInput = document.querySelector("#taskInput");
const timeInput = document.querySelector("#timeInput");
const taskList = document.querySelector("#taskList");
const emptyMessage = document.querySelector("#emptyMessage");
const progressText = document.querySelector("#progressText");
const progressFill = document.querySelector("#progressFill");
const today = document.querySelector("#today");
const timerDisplay = document.querySelector("#timerDisplay");
const timerMinutes = document.querySelector("#timerMinutes");
const startTimer = document.querySelector("#startTimer");
const pauseTimer = document.querySelector("#pauseTimer");
const resetTimer = document.querySelector("#resetTimer");
const scheduleForm = document.querySelector("#scheduleForm");
const dayInput = document.querySelector("#dayInput");
const startInput = document.querySelector("#startInput");
const endInput = document.querySelector("#endInput");
const scheduleSubjectInput = document.querySelector("#scheduleSubjectInput");
const scheduleList = document.querySelector("#scheduleList");
const scheduleEmptyMessage = document.querySelector("#scheduleEmptyMessage");

let tasks = [];
let schedules = [];
let timerSeconds = 25 * 60;
let timerId = null;
const dayOrder = ["월요일", "화요일", "수요일", "목요일", "금요일", "토요일", "일요일"];

today.textContent = new Date().toLocaleDateString("ko-KR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "long"
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const task = {
    id: Date.now(),
    subject: subjectInput.value.trim(),
    title: taskInput.value.trim(),
    time: timeInput.value,
    done: false
  };

  tasks.push(task);
  taskForm.reset();
  subjectInput.focus();
  renderTasks();
});

startTimer.addEventListener("click", () => {
  if (timerId !== null) {
    return;
  }

  if (timerSeconds <= 0) {
    setTimerFromInput();
  }

  timerId = setInterval(() => {
    timerSeconds -= 1;
    updateTimerDisplay();

    if (timerSeconds <= 0) {
      clearTimer();
      alert("타이머가 끝났습니다!");
    }
  }, 1000);
});

pauseTimer.addEventListener("click", clearTimer);

resetTimer.addEventListener("click", () => {
  clearTimer();
  setTimerFromInput();
});

timerMinutes.addEventListener("change", () => {
  if (timerId === null) {
    setTimerFromInput();
  }
});

scheduleForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const schedule = {
    id: Date.now(),
    day: dayInput.value,
    start: startInput.value,
    end: endInput.value,
    subject: scheduleSubjectInput.value.trim()
  };

  schedules.push(schedule);
  scheduleForm.reset();
  renderSchedules();
});

function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task-item${task.done ? " done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.className = "task-check";
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const content = document.createElement("div");

    const title = document.createElement("p");
    title.className = "task-title";
    title.textContent = task.title;

    const meta = document.createElement("p");
    meta.className = "task-meta";
    meta.textContent = `${task.subject}${task.time ? ` · ${task.time}` : ""}`;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.textContent = "X";
    deleteButton.setAttribute("aria-label", "계획 삭제");
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    content.append(title, meta);
    item.append(checkbox, content, deleteButton);
    taskList.appendChild(item);
  });

  updateProgress();
}

function renderSchedules() {
  scheduleList.innerHTML = "";

  const sortedSchedules = [...schedules].sort((a, b) => {
    const dayDiff = dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);

    if (dayDiff !== 0) {
      return dayDiff;
    }

    return a.start.localeCompare(b.start);
  });

  dayOrder.forEach((day) => {
    const daySchedules = sortedSchedules.filter((schedule) => schedule.day === day);

    if (daySchedules.length === 0) {
      return;
    }

    const group = document.createElement("div");
    group.className = "day-group";

    const heading = document.createElement("p");
    heading.className = "day-heading";
    heading.textContent = day;
    group.appendChild(heading);

    daySchedules.forEach((schedule) => {
      const item = document.createElement("div");
      item.className = "schedule-item";

      const time = document.createElement("span");
      time.className = "schedule-time";
      time.textContent = `${schedule.start} - ${schedule.end}`;

      const subject = document.createElement("span");
      subject.className = "schedule-subject";
      subject.textContent = schedule.subject;

      const deleteButton = document.createElement("button");
      deleteButton.className = "delete-btn";
      deleteButton.type = "button";
      deleteButton.textContent = "X";
      deleteButton.setAttribute("aria-label", "시간표 삭제");
      deleteButton.addEventListener("click", () => deleteSchedule(schedule.id));

      item.append(time, subject, deleteButton);
      group.appendChild(item);
    });

    scheduleList.appendChild(group);
  });

  scheduleEmptyMessage.style.display = schedules.length === 0 ? "block" : "none";
}

function toggleTask(id) {
  tasks = tasks.map((task) => {
    if (task.id === id) {
      return { ...task, done: !task.done };
    }

    return task;
  });

  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  renderTasks();
}

function deleteSchedule(id) {
  schedules = schedules.filter((schedule) => schedule.id !== id);
  renderSchedules();
}

function updateProgress() {
  const total = tasks.length;
  const done = tasks.filter((task) => task.done).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  progressText.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
  emptyMessage.style.display = total === 0 ? "block" : "none";
}

function setTimerFromInput() {
  const minutes = Number(timerMinutes.value);
  const safeMinutes = Math.min(Math.max(minutes || 25, 1), 180);

  timerMinutes.value = safeMinutes;
  timerSeconds = safeMinutes * 60;
  updateTimerDisplay();
}

function updateTimerDisplay() {
  const minutes = Math.floor(timerSeconds / 60);
  const seconds = timerSeconds % 60;

  timerDisplay.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function clearTimer() {
  clearInterval(timerId);
  timerId = null;
}

renderTasks();
renderSchedules();
updateTimerDisplay();
