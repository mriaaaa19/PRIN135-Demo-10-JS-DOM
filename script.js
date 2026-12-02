const STORAGE_KEY = "prin135-todos";

const defaultTodos = [
  { id: "1", text: "Task M", hours: 1, completed: false },
  { id: "2", text: "Task A", hours: 2.5, completed: true },
  { id: "3", text: "Task P", hours: 6, completed: false },
];

function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (e) {}
  return defaultTodos;
}

function saveTodos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (e) {}
}

let todos = loadTodos();
let currentFilter = "all";
let editingId = null;

const list = document.getElementById("todo-list");
const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const hoursInput = document.getElementById("hours-input");
const clearCompletedBtn = document.getElementById("clear-completed");
const toggleAllBtn = document.getElementById("toggle-all");
const filterButtons = document.querySelectorAll(".filter");
const countEl = document.getElementById("todo-count");

function getDifficulty(hours) {
  if (hours > 5) return "Hard";
  if (hours > 2) return "Medium";
  return "Easy";
}

function parseHours(value) {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function formatHours(n) {
  return String(Math.round(n * 100) / 100);
}

function totalHoursLeft() {
  let total = 0;
  for (const todo of todos) {
    if (!todo.completed && typeof todo.hours === "number") total += todo.hours;
  }
  return total;
}

function visibleTodos() {
  if (currentFilter === "active") return todos.filter((t) => !t.completed);
  if (currentFilter === "completed") return todos.filter((t) => t.completed);
  return todos;
}

function createTodoElement(todo) {
  if (todo.id === editingId) return createEditElement(todo);

  const li = document.createElement("li");
  li.className = "todo-item" + (todo.completed ? " completed" : "");
  li.dataset.id = todo.id;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = todo.completed;
  checkbox.setAttribute("aria-label", `Mark "${todo.text}" as done`);

  const text = document.createElement("span");
  text.className = "todo-text";
  text.textContent = todo.text;

  const hours = typeof todo.hours === "number" ? todo.hours : 0;
  const difficulty = getDifficulty(hours);
  const label = document.createElement("span");
  label.classList.add("difficulty", `difficulty-${difficulty.toLowerCase()}`);
  label.textContent = `${difficulty} · ${formatHours(hours)}h`;

  const del = document.createElement("button");
  del.type = "button";
  del.className = "delete-btn";
  del.textContent = "×";
  del.setAttribute("aria-label", `Delete "${todo.text}"`);

  li.append(checkbox, text, label, del);
  return li;
}

function createEditElement(todo) {
  const li = document.createElement("li");
  li.className = "todo-item editing";
  li.dataset.id = todo.id;

  const textInput = document.createElement("input");
  textInput.type = "text";
  textInput.className = "edit-input edit-text";
  textInput.value = todo.text;
  textInput.maxLength = 200;

  const hoursEdit = document.createElement("input");
  hoursEdit.type = "number";
  hoursEdit.className = "edit-input edit-hours";
  hoursEdit.min = "0";
  hoursEdit.step = "0.25";
  hoursEdit.value = todo.hours;

  li.append(textInput, hoursEdit);
  return li;
}

function render() {
  const items = visibleTodos();

  if (items.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent =
      todos.length === 0
        ? "Nothing to do. Add a task above!"
        : `No ${currentFilter} tasks.`;
    list.replaceChildren(empty);
  } else {
    list.replaceChildren(...items.map(createTodoElement));
  }

  const remaining = todos.filter((t) => !t.completed).length;
  const hoursLeft = formatHours(totalHoursLeft());
  countEl.textContent =
    `${remaining} item${remaining === 1 ? "" : "s"} left | ` +
    `${hoursLeft} hour${hoursLeft === "1" ? "" : "s"} remaining`;

  clearCompletedBtn.hidden = !todos.some((t) => t.completed);

  toggleAllBtn.hidden = todos.length === 0;
  toggleAllBtn.textContent =
    todos.length > 0 && todos.every((t) => t.completed)
      ? "Mark all active"
      : "Mark all done";

  filterButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === currentFilter);
  });

  if (editingId) {
    const field = list.querySelector(".edit-text");
    if (field) {
      field.focus();
      field.select();
    }
  }

  saveTodos();
}

function addTodo(text, hours) {
  todos.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    text,
    hours,
    completed: false,
  });
  render();
}

function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  if (editingId === id) editingId = null;
  render();
}

function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) todo.completed = !todo.completed;
  render();
}

function toggleAll() {
  const allDone = todos.length > 0 && todos.every((t) => t.completed);
  todos.forEach((t) => (t.completed = !allDone));
  render();
}

function clearCompleted() {
  todos = todos.filter((t) => !t.completed);
  render();
}

function startEdit(id) {
  editingId = id;
  render();
}

function cancelEdit() {
  editingId = null;
  render();
}

function commitEdit(li) {
  const todo = todos.find((t) => t.id === li.dataset.id);
  if (todo) {
    const newText = li.querySelector(".edit-text").value.trim();
    if (newText) todo.text = newText;
    todo.hours = parseHours(li.querySelector(".edit-hours").value);
  }
  editingId = null;
  render();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTodo(text, parseHours(hoursInput.value));
  input.value = "";
  hoursInput.value = "";
  input.focus();
});

list.addEventListener("click", (e) => {
  if (e.target.matches(".delete-btn")) {
    deleteTodo(e.target.closest(".todo-item").dataset.id);
  }
});

list.addEventListener("change", (e) => {
  if (e.target.matches('input[type="checkbox"]')) {
    toggleTodo(e.target.closest(".todo-item").dataset.id);
  }
});

list.addEventListener("dblclick", (e) => {
  if (e.target.matches(".todo-text, .difficulty")) {
    startEdit(e.target.closest(".todo-item").dataset.id);
  }
});

list.addEventListener("keydown", (e) => {
  const li = e.target.closest(".todo-item.editing");
  if (!li) return;
  if (e.key === "Enter") {
    e.preventDefault();
    commitEdit(li);
  } else if (e.key === "Escape") {
    cancelEdit();
  }
});

list.addEventListener("focusout", (e) => {
  const li = e.target.closest(".todo-item.editing");
  if (!li || editingId !== li.dataset.id) return;
  if (li.contains(e.relatedTarget)) return;
  commitEdit(li);
});

toggleAllBtn.addEventListener("click", toggleAll);
clearCompletedBtn.addEventListener("click", clearCompleted);

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    render();
  });
});

render();