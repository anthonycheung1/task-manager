// ========================================
// Tell JavaScript to run the file in strict mode, i.e.,
// make JavaScript less forgiving about certain mistakes and
// catch some problems that would otherwise be allowed.
// ========================================

"use strict";

// --------------------------------------------------
// Get today's date
// --------------------------------------------------

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getNextTaskId() {
  let highestTaskId = 0;
  for (const task of tasks) {
    highestTaskId = Math.max(highestTaskId, task.id);
  }
  return highestTaskId + 1;
}

// --------------------------------------------------
// Default tasks
// --------------------------------------------------

const defaultTasks = [
  {
    id: 1,
    title: "Finish JavaScript/React project",
    description: "Complete the current frontend development project.",
    dueDate: "2026-09-05",
    priority: "high",
    completed: false
  },
  {
    id: 2,
    title: "Update CV",
    description: "Update the CV with recent frontend development projects.",
    dueDate: "2026-09-02",
    priority: "medium",
    completed: true
  },
  {
    id: 3,
    title: "Pay bills",
    description: "Pay outstanding bills.",
    dueDate: getToday(),
    priority: "high",
    completed: false
  }
];

let tasks = [];

// --------------------------------------------------
// Get elements from the HTML
// --------------------------------------------------

const taskForm = document.querySelector("#task-form");
const formHeading = document.querySelector("#form-heading");
const currentDateElement = document.querySelector("#current-date");
const taskTitleInput = document.querySelector("#task-title");
taskTitleInput.addEventListener("input", updateSubmitButton);
const taskDescriptionInput = document.querySelector("#task-description");
const taskDueDateInput = document.querySelector("#task-due-date");
taskDueDateInput.addEventListener("input", () => {
  taskDueDateInput.setCustomValidity("");
});
const taskPriorityInput = document.querySelector("#task-priority");
const taskListContainer = document.querySelector("#task-list-container");
const submitTaskButton = document.querySelector("#submit-task-button") || taskForm.querySelector("button[type=submit]");
const cancelTaskButton = document.querySelector("#cancel-task-button");
cancelTaskButton.addEventListener("click", cancelTask);
const userFeedback = document.querySelector("#user-feedback");
const feedbackMessage = document.querySelector("#feedback-message");
const dismissFeedbackButton = document.querySelector("#dismiss-feedback-button");
const resultsCountElement = document.querySelector("#results-count");
const totalCountElement = document.querySelector("#total-count");
const activeCountElement = document.querySelector("#active-count");
const completedCountElement = document.querySelector("#completed-count");
const dueTodayCountElement = document.querySelector("#due-today-count");
const taskSearchInput = document.querySelector("#task-search");
const statusFilterButtons = document.querySelectorAll("[data-status-filter]");
const priorityFilterButtons = document.querySelectorAll("[data-priority-filter]");
const clearFiltersButton = document.querySelector("#clear-filters-button");
const activeFilterSummary = document.querySelector("#active-filter-summary");

let editingTaskId = null;
let originalDueDate = null;

let currentStatusFilter = "all";
let currentPriorityFilter = "all";
let currentSearch = "";

// --------------------------------------------------
// localStorage for persistence
// --------------------------------------------------

const tasksKey = "tasksKey";

function loadTasks() {
  try {
    const storedTasks = localStorage.getItem(tasksKey);
    if (!storedTasks) {
      return defaultTasks.map(task => ({ ...task }));
    }

    const parsed = JSON.parse(storedTasks);
    return Array.isArray(parsed) ? parsed : defaultTasks.map(task => ({ ...task }));
  } catch {
    return defaultTasks.map(task => ({ ...task }));
  }
}

function saveTasks() {
  try {
    localStorage.setItem(tasksKey, JSON.stringify(tasks));
  } catch (error) {
    console.warn("Unable to save tasks to localStorage: ", error);
  }
}

tasks = loadTasks();

// --------------------------------------------------
// Display and remove feedback messages
// --------------------------------------------------

function showFeedback(message, type = "success") {
  feedbackMessage.textContent = message;
  userFeedback.className = `user-feedback ${type}`;
  userFeedback.setAttribute("aria-live", type === "error" ? "assertive" : "polite");
  dismissFeedbackButton.hidden = false;
}

function clearFeedback() {
  feedbackMessage.textContent = "";
  userFeedback.className = "user-feedback";
  userFeedback.setAttribute("aria-live", "polite");
  dismissFeedbackButton.hidden = true;
}

dismissFeedbackButton.addEventListener("click", clearFeedback);

// --------------------------------------------------
// Format dates and labels for display
// --------------------------------------------------

function formatDate(dateString) {
  if (!dateString) {
    return "No due date";
  }

  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });
}

function displayCurrentDate() {
  if (!currentDateElement) {
    return;
  }

  const today = new Date();
  const isoDate = getToday();
  const formattedDate = today.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const timeElement = document.createElement("time");
  timeElement.dateTime = isoDate;
  timeElement.textContent = formattedDate;

  currentDateElement.replaceChildren(document.createTextNode("Today's date: "), timeElement);
}

function formatStatusLabel(status) {
  if (status === "due-today") return "Due Today";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function formatPriorityLabel(priority) {
  return priority.charAt(0).toUpperCase() + priority.slice(1);
}

// --------------------------------------------------
// Render tasks
// --------------------------------------------------

function renderTasks(tasksToDisplay) {
  taskListContainer.replaceChildren();

  if (tasks.length === 0) {
    const emptyMessage = document.createElement("div");
    emptyMessage.className = "empty-state";

    const emptyHeading = document.createElement("h3");
    emptyHeading.textContent = "No tasks yet";

    const emptyBody = document.createElement("p");
    emptyBody.textContent = "Add your first task using the form.";

    emptyMessage.append(emptyHeading, emptyBody);
    taskListContainer.appendChild(emptyMessage);
    return;
  }

  if (tasksToDisplay.length === 0) {
    const emptyMessage = document.createElement("div");
    emptyMessage.className = "empty-state";

    const emptyText = document.createElement("p");
    emptyText.textContent = "No tasks match the selected filter.";

    const resetButton = document.createElement("button");
    resetButton.type = "button";
    resetButton.className = "clear-filters-button";
    resetButton.textContent = "Clear Filters";
    resetButton.addEventListener("click", clearAllFilters);

    emptyMessage.append(emptyText, resetButton);
    taskListContainer.appendChild(emptyMessage);
    return;
  }

  tasksToDisplay.forEach(task => {
    const taskCard = document.createElement("article");
    taskCard.className = "task-card";

    if (task.completed) {
      taskCard.classList.add("completed");
    }

    const isOverdue = task.dueDate < getToday() && !task.completed;

    if (isOverdue) {
      taskCard.classList.add("overdue");
    }

    const taskHeader = document.createElement("div");
    taskHeader.className = "task-header";

    const taskTitle = document.createElement("h3");
    taskTitle.textContent = task.title;

    const priorityBadge = document.createElement("span");
    priorityBadge.className = `priority-badge priority-${task.priority}`;
    priorityBadge.textContent = formatPriorityLabel(task.priority);

    taskHeader.append(taskTitle, priorityBadge);

    const description = document.createElement("p");
    description.className = "task-description";
    if (task.description) {
      description.textContent = task.description;
    } else {
      description.textContent = "No description provided.";
      description.classList.add("no-description");
    }

    const dueDate = document.createElement("p");
    dueDate.className = "task-due-date";

    const dueLabel = document.createElement("strong");
    dueLabel.textContent = "Due: ";

    const dueTime = document.createElement("time");
    dueTime.dateTime = task.dueDate || "";
    dueTime.textContent = formatDate(task.dueDate);

    dueDate.append(dueLabel, dueTime);

    if (task.dueDate === getToday() && !task.completed) {
      dueDate.classList.add("due-today");
      dueDate.appendChild(document.createTextNode(" • Due today"));
    }

    if (isOverdue) {
      dueDate.classList.add("overdue-text");
      dueDate.appendChild(document.createTextNode(" • Overdue"));
    }

    const completionContainer = document.createElement("div");
    completionContainer.className = "completion-control";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.id = `task-${task.id}`;
    checkbox.setAttribute(
      "aria-label",
      task.completed ? `Mark "${task.title}" as incomplete` : `Mark "${task.title}" as complete`
    );

    const checkboxLabel = document.createElement("label");
    checkboxLabel.htmlFor = checkbox.id;
    checkboxLabel.textContent = task.completed ? "Mark as incomplete" : "Mark as complete";

    checkbox.addEventListener("change", () => toggleTask(task.id));

    completionContainer.append(checkbox, checkboxLabel);

    const actionButtons = document.createElement("div");
    actionButtons.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "edit-button";
    editButton.textContent = "Edit";
    editButton.setAttribute("aria-label", `Edit "${task.title}"`);
    editButton.addEventListener("click", () => editTask(task.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete "${task.title}"`);
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    actionButtons.append(editButton, deleteButton);

    taskCard.append(taskHeader, description, dueDate);
    taskCard.appendChild(completionContainer);
    taskCard.appendChild(actionButtons);

    taskListContainer.appendChild(taskCard);
  });
}

// --------------------------------------------------
// Task mutations and summary
// --------------------------------------------------

function toggleTask(taskId) {
  const task = tasks.find(item => item.id === taskId);

  if (!task) {
    return;
  }

  task.completed = !task.completed;
  saveTasks();
  applyFilters();
  showFeedback(
    task.completed ? `"${task.title}" marked as complete.` : `"${task.title}" marked as incomplete.`,
    "success"
  );
}

function updateSummary() {
  const activeTasks = tasks.filter(task => !task.completed);
  const completedTasks = tasks.filter(task => task.completed);
  const dueTodayTasks = tasks.filter(task => task.dueDate === getToday() && !task.completed);

  if (totalCountElement) {
    totalCountElement.textContent = tasks.length;
  }
  activeCountElement.textContent = activeTasks.length;
  completedCountElement.textContent = completedTasks.length;
  dueTodayCountElement.textContent = dueTodayTasks.length;
}

// --------------------------------------------------
// Form submission and reset
// --------------------------------------------------

taskForm.addEventListener("submit", event => {
  event.preventDefault();

  const title = taskTitleInput.value.trim();
  const description = taskDescriptionInput.value.trim();
  const dueDate = taskDueDateInput.value;
  const priority = taskPriorityInput.value;

  if (title === "") {
    showFeedback("Please enter a task title.", "error");
    taskTitleInput.focus();
    return;
  }

  if (!dueDate) {
    showFeedback("Please select a due date.", "error");
    taskDueDateInput.focus();
    return;
  }

  const today = getToday();
  const isKeepingExistingPastDate = editingTaskId !== null && dueDate === originalDueDate;

  if (!isKeepingExistingPastDate && dueDate < today) {
    showFeedback("Please select today or a future date.", "error");
    return;
  }

  taskDueDateInput.setCustomValidity("");

  if (editingTaskId !== null) {
    const task = tasks.find(task => task.id === editingTaskId);

    if (task) {
      task.title = title;
      task.description = description;
      task.dueDate = dueDate;
      task.priority = priority;
    }
    showFeedback("Task updated successfully.", "success");
  } else {
    tasks.push({
      id: getNextTaskId(),
      title,
      description,
      dueDate,
      priority,
      completed: false
    });
    showFeedback("Task added successfully.", "success");
  }

  saveTasks();
  resetForm();
  applyFilters();
});

function resetForm() {
  taskForm.reset();
  const today = getToday();
  taskDueDateInput.min = today;
  taskDueDateInput.value = today;
  taskPriorityInput.value = "medium";
  editingTaskId = null;
  originalDueDate = null;
  formHeading.textContent = "Add a Task";
  submitTaskButton.textContent = "Add Task";
  updateSubmitButton();
}

function cancelTask() {
  const wasEditing = editingTaskId !== null;
  resetForm();
  showFeedback(wasEditing ? "Task editing cancelled." : "Task form cleared.", "success");
}

function updateSubmitButton() {
  submitTaskButton.disabled = taskTitleInput.value.trim() === "";
}

// --------------------------------------------------
// Edit a task
// --------------------------------------------------

function editTask(taskId) {
  const task = tasks.find(task => task.id === taskId);

  if (!task) {
    return;
  }

  taskTitleInput.value = task.title;
  taskDescriptionInput.value = task.description;
  taskDueDateInput.min = ""; // Allow existing past due dates when editing
  taskDueDateInput.value = task.dueDate;
  taskPriorityInput.value = task.priority;

  editingTaskId = taskId;
  originalDueDate = task.dueDate;

  formHeading.textContent = "Edit Task";
  submitTaskButton.textContent = "Save Changes";
  updateSubmitButton();
  taskTitleInput.focus();
}

// --------------------------------------------------
// Delete a task
// --------------------------------------------------

function deleteTask(taskId) {
  const task = tasks.find(task => task.id === taskId);

  if (!task) {
    return;
  }

  const confirmed = confirm(`Delete "${task.title}"?`);

  if (!confirmed) {
    return;
  }

  tasks = tasks.filter(task => task.id !== taskId);

  if (editingTaskId === taskId) {
    resetForm();
  }
  saveTasks();

  applyFilters();
  showFeedback("Task deleted.", "success");
}

// --------------------------------------------------
// Filtering and search
// --------------------------------------------------

function getFilteredTasks() {
  const query = currentSearch.toLowerCase();

  return tasks.filter(task => {
    if (currentStatusFilter === "active" && task.completed) return false;
    if (currentStatusFilter === "completed" && !task.completed) return false;
    if (currentStatusFilter === "due-today" && (task.dueDate !== getToday() || task.completed)) return false;
    if (currentPriorityFilter !== "all" && task.priority !== currentPriorityFilter) return false;

    if (query) {
      const matchesTitle = task.title.toLowerCase().includes(query);
      const matchesDescription = (task.description || "").toLowerCase().includes(query);
      if (!matchesTitle && !matchesDescription) return false;
    }

    return true;
  });
}

statusFilterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentStatusFilter = button.dataset.statusFilter;
    applyFilters();
  });
});

function updateFilterButtons() {
  statusFilterButtons.forEach(button => {
    const isActive = button.dataset.statusFilter === currentStatusFilter;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive);
  });

  priorityFilterButtons.forEach(button => {
    const isActive = button.dataset.priorityFilter === currentPriorityFilter;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive);
  });
}

priorityFilterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentPriorityFilter = button.dataset.priorityFilter;
    applyFilters();
  });
});

function updateFilterSummary() {
  const activeFilters = [];

  if (currentStatusFilter !== "all") activeFilters.push(`Status: ${formatStatusLabel(currentStatusFilter)}`);
  if (currentPriorityFilter !== "all") activeFilters.push(`Priority: ${formatPriorityLabel(currentPriorityFilter)}`);
  if (currentSearch !== "") activeFilters.push(`Search: "${currentSearch}"`);

  activeFilterSummary.textContent = activeFilters.length > 0 ? `Active filters: ${activeFilters.join(" • ")}` : "";
  clearFiltersButton.hidden = activeFilters.length === 0;
}

function clearAllFilters() {
  currentStatusFilter = "all";
  currentPriorityFilter = "all";
  currentSearch = "";
  taskSearchInput.value = "";
  applyFilters();
}

clearFiltersButton.addEventListener("click", clearAllFilters);

if (taskSearchInput) {
  taskSearchInput.addEventListener("input", () => {
    currentSearch = taskSearchInput.value.trim();
    applyFilters();
  });
}

function applyFilters() {
  const filteredTasks = getFilteredTasks();
  updateSummary();
  updateFilterButtons();
  updateFilterSummary();
  renderTasks(filteredTasks);
  resultsCountElement.textContent = filteredTasks.length === 1 ? "1 task" : `${filteredTasks.length} tasks`;
}

// --------------------------------------------------
// Initial setup
// --------------------------------------------------

displayCurrentDate();
const initialToday = getToday();
taskDueDateInput.min = initialToday;
taskDueDateInput.value = initialToday;
updateSubmitButton();
applyFilters();