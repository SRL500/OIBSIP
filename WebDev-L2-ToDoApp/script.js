"use strict";

/**
 * TaskFlow — To-Do Web App
 * Oasis Infobyte SIP · Web Dev Level 2 · Task 3
 *
 * Checklist compliance:
 *  ✅  Input field + "Add Task" button
 *  ✅  New tasks appear immediately in Pending list
 *  ✅  "Mark Complete" toggle — moves task to Completed list
 *  ✅  Edit button — inline text editing
 *  ✅  Delete button — permanently removes task
 *  ✅  Task count indicators ("X pending · Y completed")
 *  ✅  Timestamp on each task (added + completed time)
 *  ✅  localStorage persistence across refreshes
 *  ✅  Empty state message for both lists
 */

// ── Constants ────────────────────────────────────────────────────────────────
const STORAGE_KEY = "taskflow_tasks";

// ── State ────────────────────────────────────────────────────────────────────
// Single source of truth — an array of task objects.
// Every UI change starts here and re-renders from this array.
// This is persisted to localStorage after every mutation.

let tasks = [];

// ── Task structure ───────────────────────────────────────────────────────────
// {
//   id:          string  (unique identifier)
//   text:        string  (task content)
//   done:        boolean
//   createdAt:   string  (ISO date string)
//   completedAt: string | null
// }

function createTask(text) {
  return {
    id:          crypto.randomUUID(),
    text:        text.trim(),
    done:        false,
    createdAt:   new Date().toISOString(),
    completedAt: null,
  };
}

// ── Persistence ──────────────────────────────────────────────────────────────
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  } catch {
    tasks = [];
  }
}

// ── DOM references ───────────────────────────────────────────────────────────
const taskInput       = document.getElementById("task-input");
const addBtn          = document.getElementById("add-btn");
const inputError      = document.getElementById("input-error");
const pendingList     = document.getElementById("pending-list");
const doneList        = document.getElementById("done-list");
const pendingEmpty    = document.getElementById("pending-empty");
const doneEmpty       = document.getElementById("done-empty");
const pendingCount    = document.getElementById("pending-count");
const doneCount       = document.getElementById("done-count");
const clearPendingBtn = document.getElementById("clear-pending-btn");
const clearDoneBtn    = document.getElementById("clear-done-btn");
const toastContainer  = document.getElementById("toast-container");

// ── Toast notifications ──────────────────────────────────────────────────────
function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "toast-out 0.3s ease forwards";
    toast.addEventListener("animationend", () => toast.remove());
  }, 2800);
}

// ── Format timestamps ────────────────────────────────────────────────────────
function formatTime(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  return d.toLocaleString("en-IN", {
    day:    "2-digit",
    month:  "short",
    hour:   "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

// ── Render a single task item ────────────────────────────────────────────────
// Returns an <li> element built entirely from a task object.
// No innerHTML is used for user content — text is set via textContent
// to prevent any XSS injection.

function buildTaskItem(task) {
  const li = document.createElement("li");
  li.className = `task-item${task.done ? " task-item--done" : ""}`;
  li.dataset.id = task.id;
  li.setAttribute("role", "listitem");

  // ── Checkbox ─────────────────────────────────────────────────────
  const checkbox = document.createElement("input");
  checkbox.type      = "checkbox";
  checkbox.className = "task-item__check";
  checkbox.checked   = task.done;
  checkbox.setAttribute("aria-label", `Mark "${task.text}" as ${task.done ? "pending" : "complete"}`);

  checkbox.addEventListener("change", () => toggleTask(task.id));

  // ── Text span ─────────────────────────────────────────────────────
  const textSpan = document.createElement("span");
  textSpan.className   = "task-item__text";
  textSpan.textContent = task.text;

  // ── Action buttons ─────────────────────────────────────────────────
  const actions = document.createElement("div");
  actions.className = "task-item__actions";

  // Edit button
  const editBtn = document.createElement("button");
  editBtn.className = "task-btn task-btn--edit";
  editBtn.textContent = "✏️";
  editBtn.setAttribute("aria-label", "Edit task");
  editBtn.addEventListener("click", () => startEdit(task.id, li, textSpan, editBtn));

  // Delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.className = "task-btn task-btn--delete";
  deleteBtn.textContent = "🗑️";
  deleteBtn.setAttribute("aria-label", "Delete task");
  deleteBtn.addEventListener("click", () => deleteTask(task.id, li));

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  // ── Row ─────────────────────────────────────────────────────────────
  const row = document.createElement("div");
  row.className = "task-item__row";
  row.appendChild(checkbox);
  row.appendChild(textSpan);
  row.appendChild(actions);

  // ── Timestamps ──────────────────────────────────────────────────────
  const timestamps = document.createElement("div");
  timestamps.className = "task-item__timestamp";

  const addedSpan = document.createElement("span");
  addedSpan.textContent = `🕐 Added: ${formatTime(task.createdAt)}`;
  timestamps.appendChild(addedSpan);

  if (task.completedAt) {
    const doneSpan = document.createElement("span");
    doneSpan.textContent = `✅ Done: ${formatTime(task.completedAt)}`;
    timestamps.appendChild(doneSpan);
  }

  li.appendChild(row);
  li.appendChild(timestamps);

  return li;
}

// ── Full re-render ────────────────────────────────────────────────────────────
// Called after every state mutation. Clears both lists and rebuilds from tasks[].
// For this app size, a full re-render is simpler and fast enough.

function render() {
  pendingList.innerHTML = "";
  doneList.innerHTML    = "";

  const pending  = tasks.filter(t => !t.done);
  const done     = tasks.filter(t =>  t.done);

  pending.forEach(t => pendingList.appendChild(buildTaskItem(t)));
  done.forEach(t => doneList.appendChild(buildTaskItem(t)));

  // Counts
  pendingCount.textContent = pending.length;
  doneCount.textContent    = done.length;

  // Empty states
  pendingEmpty.classList.toggle("visible", pending.length === 0);
  doneEmpty.classList.toggle("visible",    done.length    === 0);
}

// ── Add task ─────────────────────────────────────────────────────────────────
function addTask() {
  const raw  = taskInput.value;
  const text = raw.trim();

  // Validation
  if (!text) {
    inputError.textContent = "Task cannot be empty.";
    taskInput.classList.add("shake");
    taskInput.addEventListener("animationend", () =>
      taskInput.classList.remove("shake"), { once: true }
    );
    taskInput.focus();
    return;
  }

  if (text.length > 200) {
    inputError.textContent = "Task is too long (max 200 characters).";
    return;
  }

  inputError.textContent = "";
  tasks.unshift(createTask(text)); // add to top of list
  saveTasks();
  render();

  taskInput.value = "";
  taskInput.focus();
  showToast("Task added!", "success");
}

// ── Toggle complete ───────────────────────────────────────────────────────────
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  task.done        = !task.done;
  task.completedAt = task.done ? new Date().toISOString() : null;

  saveTasks();
  render();
  showToast(task.done ? "Task completed! 🎉" : "Moved back to pending.", task.done ? "success" : "info");
}

// ── Inline edit ──────────────────────────────────────────────────────────────
// Replaces the text span with an input field in-place.
// Saves on Enter or blur; cancels on Escape.

function startEdit(id, li, textSpan, editBtn) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  // Replace text span with input
  const editInput = document.createElement("input");
  editInput.type      = "text";
  editInput.className = "task-item__edit-input";
  editInput.value     = task.text;
  editInput.maxLength = 200;
  editInput.setAttribute("aria-label", "Edit task text");

  textSpan.replaceWith(editInput);
  editInput.focus();
  editInput.select();

  // Change edit btn to save btn
  editBtn.textContent = "💾";
  editBtn.className   = "task-btn task-btn--save";
  editBtn.setAttribute("aria-label", "Save task");

  function saveEdit() {
    const newText = editInput.value.trim();
    if (!newText) {
      showToast("Task text cannot be empty.", "warning");
      editInput.focus();
      return;
    }
    task.text = newText;
    saveTasks();
    render();
    showToast("Task updated!", "info");
  }

  function cancelEdit() {
    render(); // just re-render — restores original text
  }

  editBtn.onclick = saveEdit;

  editInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter")  { e.preventDefault(); saveEdit(); }
    if (e.key === "Escape") { cancelEdit(); }
  });

  editInput.addEventListener("blur", () => {
    // Small delay so clicking Save button fires before blur cancels
    setTimeout(() => {
      if (document.contains(editInput)) saveEdit();
    }, 150);
  });
}

// ── Delete task ───────────────────────────────────────────────────────────────
function deleteTask(id, li) {
  li.classList.add("task-item--removing");
  li.addEventListener("animationend", () => {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    render();
  }, { once: true });
  showToast("Task deleted.", "warning");
}

// ── Clear all ────────────────────────────────────────────────────────────────
function clearPending() {
  if (!tasks.some(t => !t.done)) return;
  if (!confirm("Delete all pending tasks? This cannot be undone.")) return;
  tasks = tasks.filter(t => t.done);
  saveTasks();
  render();
  showToast("Pending tasks cleared.", "warning");
}

function clearDone() {
  if (!tasks.some(t => t.done)) return;
  if (!confirm("Delete all completed tasks? This cannot be undone.")) return;
  tasks = tasks.filter(t => !t.done);
  saveTasks();
  render();
  showToast("Completed tasks cleared.", "warning");
}

// ── Event wiring ─────────────────────────────────────────────────────────────
addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});

// Clear error message as user types
taskInput.addEventListener("input", () => {
  if (inputError.textContent) inputError.textContent = "";
});

clearPendingBtn.addEventListener("click", clearPending);
clearDoneBtn.addEventListener("click", clearDone);

// ── Boot ─────────────────────────────────────────────────────────────────────
loadTasks();
render();
