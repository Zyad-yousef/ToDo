(() => {
  "use strict";

  const STORAGE_KEY = "todo-app.tasks.v1";

  // ---------- State ----------
  let tasks = loadTasks();
  let filter = "all";
  let editingId = null;

  // ---------- DOM references ----------
  const form = document.getElementById("add-form");
  const input = document.getElementById("new-task");
  const errorEl = document.getElementById("form-error");
  const list = document.getElementById("task-list");
  const emptyEl = document.getElementById("empty");
  const countEl = document.getElementById("count");
  const summaryEl = document.getElementById("summary");
  const progressEl = document.getElementById("progress");
  const progressFill = document.getElementById("progress-fill");
  const clearBtn = document.getElementById("clear-completed");
  const filterBtns = document.querySelectorAll(".filter");

  // ---------- Persistence ----------
  function loadTasks() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(
          (t) => t && typeof t.id === "string" && typeof t.text === "string",
        )
        .map((t) => ({
          id: t.id,
          text: t.text,
          completed: Boolean(t.completed),
        }));
    } catch (err) {
      console.error("Could not read saved tasks:", err);
      return [];
    }
  }

  function saveTasks() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.error("Could not save tasks:", err);
    }
  }

  // ---------- CRUD operations ----------
  function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function addTask(text) {
    tasks.push({ id: createId(), text, completed: false });
    commit();
  }

  function toggleTask(id) {
    const task = tasks.find((t) => t.id === id);
    if (task) task.completed = !task.completed;
    commit();
  }

  function updateTask(id, text) {
    const task = tasks.find((t) => t.id === id);
    if (task) task.text = text;
    editingId = null;
    commit();
  }

  function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    if (editingId === id) editingId = null;
    commit();
  }

  function clearCompleted() {
    tasks = tasks.filter((t) => !t.completed);
    commit();
  }

  function commit() {
    saveTasks();
    render();
  }

  // ---------- Rendering ----------
  function visibleTasks() {
    if (filter === "active") return tasks.filter((t) => !t.completed);
    if (filter === "completed") return tasks.filter((t) => t.completed);
    return tasks;
  }

  function makeButton(label, action, extraClass = "") {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = ("action " + extraClass).trim();
    btn.dataset.action = action;
    btn.textContent = label;
    return btn;
  }

  function buildTaskItem(task) {
    const li = document.createElement("li");
    li.className = "task" + (task.completed ? " is-done" : "");
    li.dataset.id = task.id;

    // Checkbox
    const label = document.createElement("label");
    label.className = "check";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark "${task.text}" as complete`);
    const box = document.createElement("span");
    box.className = "box";
    label.append(checkbox, box);

    const actions = document.createElement("div");
    actions.className = "actions";

    if (task.id === editingId) {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "edit-input";
      editInput.value = task.text;
      editInput.maxLength = 200;
      editInput.setAttribute("aria-label", "Edit task");
      actions.append(
        makeButton("Save", "save"),
        makeButton("Cancel", "cancel"),
      );
      li.append(label, editInput, actions);
    } else {
      const text = document.createElement("span");
      text.className = "text";
      text.textContent = task.text;
      actions.append(
        makeButton("Edit", "edit"),
        makeButton("Delete", "delete", "danger"),
      );
      li.append(label, text, actions);
    }
    return li;
  }

  function render() {
    // Task list
    list.replaceChildren(...visibleTasks().map(buildTaskItem));

    // Empty state
    const emptyMessages = {
      all: "No tasks yet. Add your first one above.",
      active: "Nothing left to do. Nice work.",
      completed: "No completed tasks yet.",
    };
    const isEmpty = visibleTasks().length === 0;
    emptyEl.hidden = !isEmpty;
    emptyEl.textContent = emptyMessages[filter];

    // Counters and progress
    const total = tasks.length;
    const done = tasks.filter((t) => t.completed).length;
    const left = total - done;
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);

    countEl.textContent = `${left} ${left === 1 ? "task" : "tasks"} left`;
    summaryEl.textContent =
      total === 0 ? "Nothing planned yet." : `${done} of ${total} completed`;
    progressFill.style.width = percent + "%";
    progressEl.setAttribute("aria-valuenow", String(percent));
    clearBtn.disabled = done === 0;

    // Filter buttons
    filterBtns.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    // Focus the edit field when entering edit mode
    if (editingId) {
      const editInput = list.querySelector(".edit-input");
      if (editInput) {
        editInput.focus();
        editInput.setSelectionRange(
          editInput.value.length,
          editInput.value.length,
        );
      }
    }
  }

  // ---------- Validation helpers ----------
  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    input.classList.add("has-error");
  }

  function clearError() {
    errorEl.hidden = true;
    errorEl.textContent = "";
    input.classList.remove("has-error");
  }

  // ---------- Event handling ----------
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) {
      showError("Enter a task before adding it.");
      input.focus();
      return;
    }
    clearError();
    addTask(text);
    input.value = "";
    input.focus();
  });

  input.addEventListener("input", clearError);

  // Event delegation
  list.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const id = btn.closest(".task").dataset.id;

    switch (btn.dataset.action) {
      case "edit":
        editingId = id;
        render();
        break;
      case "delete":
        deleteTask(id);
        break;
      case "save":
        saveEdit(btn.closest(".task"));
        break;
      case "cancel":
        editingId = null;
        render();
        break;
    }
  });

  list.addEventListener("change", (e) => {
    if (e.target.matches('.check input[type="checkbox"]')) {
      toggleTask(e.target.closest(".task").dataset.id);
    }
  });

  // Double-click the text to edit
  list.addEventListener("dblclick", (e) => {
    if (e.target.matches(".text")) {
      editingId = e.target.closest(".task").dataset.id;
      render();
    }
  });

  list.addEventListener("keydown", (e) => {
    if (!e.target.matches(".edit-input")) return;
    if (e.key === "Enter") {
      saveEdit(e.target.closest(".task"));
    } else if (e.key === "Escape") {
      editingId = null;
      render();
    }
  });

  function saveEdit(li) {
    const value = li.querySelector(".edit-input").value.trim();
    if (!value) {
      deleteTask(li.dataset.id);
    } else {
      updateTask(li.dataset.id, value);
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filter = btn.dataset.filter;
      editingId = null;
      render();
    });
  });

  clearBtn.addEventListener("click", clearCompleted);

  // ---------- Init ----------
  render();
})();
