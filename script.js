// ========================================
// Tell JavaScript to run the file in strict mode, i.e.,
// make JavaScript less forgiving about certain mistakes and
// catch some problems that would otherwise be allowed.
// ========================================

"use strict";

// --------------------------------------------------
// Function for getting today's date
// --------------------------------------------------

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// --------------------------------------------------
// Function for generating a new task ID
// --------------------------------------------------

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
    dueDate: "2027-01-15",
    priority: "high",
    completed: false
  },
  {
    id: 2,
    title: "Update CV",
    description: "Update the CV with recent frontend development projects.",
    dueDate: "2027-01-10",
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

// --------------------------------------------------
// LocalStorage for saving and loading tasks
// --------------------------------------------------

const tasksKey = "tasks";

// --------------------------------------------------
// Function for loading tasks from LocalStorage
// --------------------------------------------------

// Determine if a task is valid by checking if its entries have the correct types and/or values
function isValidTask(task) {
  return (
    task !== null &&
    typeof task === "object" &&
    Number.isFinite(task.id) &&
    typeof task.title === "string" &&
    typeof task.description === "string" &&
    typeof task.dueDate === "string" &&
    ["low", "medium", "high"].includes(task.priority) &&
    typeof task.completed === "boolean"
  );
}

function loadTasks() {
  try {
    // Retrieve the saved tasks from LocalStorage using tasksKey.
    const storedTasks = localStorage.getItem(tasksKey);

    // If no saved tasks exist, return a fresh copy of the default tasks.
    if (!storedTasks) {
      return defaultTasks.map(task => ({ ...task }));
    }

    // Convert the stored JSON string back into a JavaScript value.
    const parsedTasks = JSON.parse(storedTasks);

    // Check whether the parsed value is an array, and whether every task in it is a valid task.
    // If it isn't, return a fresh copy of the default tasks.
    return Array.isArray(parsedTasks) && parsedTasks.every(isValidTask) ? parsedTasks : defaultTasks.map(task => ({ ...task }));
  } catch (error) {
    // If retrieving or parsing the saved data fails, fall back to the default tasks.
    console.warn("Unable to load tasks from localStorage: ", error);
    return defaultTasks.map(task => ({ ...task }));
  }
}

// --------------------------------------------------
// Function for saving tasks to LocalStorage
// --------------------------------------------------

function saveTasks() {
  try {
    // Convert the tasks array into a JSON string and save it in LocalStorage.
    localStorage.setItem(tasksKey, JSON.stringify(tasks));
  } catch (error) {
    // Log a warning if saving fails, for example, because LocalStorage is unavailable or full.
    console.warn("Unable to save tasks to localStorage: ", error);
  }
}

// --------------------------------------------------
// Load tasks from LocalStorage, if any
// --------------------------------------------------

let tasks = loadTasks();

// --------------------------------------------------
// Get elements from the HTML
// --------------------------------------------------

const taskListContainer = document.getElementById("task-list-container");
const currentDateElement = document.getElementById("current-date");
const taskForm = document.getElementById("task-form");
const taskTitleInput = document.getElementById("task-title");
const taskDescriptionInput = document.getElementById("task-description");
const taskDueDateInput = document.getElementById("task-due-date");
const taskPriorityInput = document.getElementById("task-priority");
const taskFormHeading = document.getElementById("task-form-heading");
const taskFormButton = document.getElementById("add-task-button");
const taskSearchInput = document.getElementById("task-search");
const totalCountElement = document.getElementById("total-count");
const activeCountElement = document.getElementById("active-count");
const completedCountElement = document.getElementById("completed-count");
const dueTodayCountElement = document.getElementById("due-today-count");
const statusFilterButtons = document.querySelectorAll("[data-status-filter]"); // Return a NodeList after selecting all elements with data-status-filter
const priorityFilterButtons = document.querySelectorAll("[data-priority-filter]"); // Return a NodeList after selecting all elements with data-priority-filter

// --------------------------------------------------
// Initialise editingTaskId and filters
// --------------------------------------------------
let editingTaskId = null;
let currentStatusFilter = "all";
let currentPriorityFilter = "all";
let currentSearchTerm = "";

// --------------------------------------------------
// Function for formatting dates
// --------------------------------------------------

function formatDate(dateString) {
  if (!dateString) {
    return "No due date";
  }

  const date = new Date(dateString + "T00:00:00");

  return date.toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

// --------------------------------------------------
// Function for displaying today's date
// --------------------------------------------------

function displayCurrentDate() {
  if (!currentDateElement) return;

  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  currentDateElement.textContent = `Today's date: ${formattedDate}`;
}

// --------------------------------------------------
// Function for filtering tasks
// --------------------------------------------------

function applyFilters() {
  const normalisedSearch = currentSearchTerm.trim().toLowerCase();

  const filteredTasks = tasks.filter(task => {
    const normalisedTaskTitle = task.title.trim().toLowerCase();
    let matchesStatus;
    let matchesPriority;
    let matchesSearch;
    // Use an empty string as a fallback because .trim() throws an error if a string (task.description) is null
    const normalisedTaskDescription = (task.description || "").trim().toLowerCase();

    switch (currentStatusFilter) {
      case "all":
        matchesStatus = true;
        break;

      case "active":
        matchesStatus = !task.completed;
        break;

      case "completed":
        matchesStatus = task.completed;
        break;

      case "due-today":
        matchesStatus = task.dueDate === getToday();
        break;

      default:
        matchesStatus = true;
        break;
    }

    if (currentPriorityFilter === "all") {
      // Every priority should match.
      matchesPriority = true;
    }
    else {
      // Compare currentPriorityFilter against task.priority
      matchesPriority = currentPriorityFilter === task.priority;
    }

    // Check if the title or description of the task contains any of the keywords stored in currentSearchTerm
    matchesSearch = normalisedTaskTitle.includes(normalisedSearch) || normalisedTaskDescription.includes(normalisedSearch);

    // Check if the task matches both status and priority, and the search keywords
    return matchesStatus && matchesPriority && matchesSearch;
  });

  // Apply active filter button style and render the filtered tasks
  updateActiveFilterButton();
  renderTasks(filteredTasks);
}

// Loop through the NodeList of filter-button's selected using data-status-filter,
// and add event listeners to each of them
statusFilterButtons.forEach(button => {
  button.addEventListener("click", () => {
    // Set currentStatusFilter to be equal to the data-status-filter of the button that is clicked
    currentStatusFilter = button.dataset.statusFilter;
    // Filter the tasks based on currentStatusFilter
    applyFilters();
  });
});

// Loop through the NodeList of filter-button's selected using data-priority-filter,
// and add event listeners to each of them
priorityFilterButtons.forEach(button => {
  button.addEventListener("click", () => {
    // Set currentPriorityFilter to be equal to the data-priority-filter of the button that is clicked
    currentPriorityFilter = button.dataset.priorityFilter;
    // Filter the tasks based on currentPriorityFilter
    applyFilters();
  });
});

// -----------------------------------------------------------------
// Function for updating the active filter button styling
// -----------------------------------------------------------------
function updateActiveFilterButton() {
  // Loop through statusFilterButtons.
  statusFilterButtons.forEach(button => {
    // Update the active filter based on whether each button's data-status-filter matches currentStatusFilter.
    button.classList.toggle("active", button.dataset.statusFilter === currentStatusFilter);
  });

  // Loop through priorityFilterButtons.
  priorityFilterButtons.forEach(button => {
    // Update the active filter based on whether each button's data-priority-filter matches currentPriorityFilter.
    button.classList.toggle("active", button.dataset.priorityFilter === currentPriorityFilter);
  });
}

// --------------------------------------------------
// Function for formatting priority labels
// --------------------------------------------------

function formatPriorityLabel(priority) {
  return priority.charAt(0).toUpperCase() + priority.slice(1);
}

// --------------------------------------------------
// Searching for tasks
// --------------------------------------------------

taskSearchInput.addEventListener("input", () => {
  // Read the search input's current value, and update the search state variable.
  currentSearchTerm = taskSearchInput.value.trim();
  applyFilters();
});

// --------------------------------------------------
// Function for rendering tasks
// --------------------------------------------------

function renderTasks(tasksToDisplay) {
  if (!taskListContainer) return;

  // Clear existing task cards.
  taskListContainer.replaceChildren();

  // Loop through tasksToDisplay.
  tasksToDisplay.forEach(task => {
    // Create the task card.
    const taskCard = document.createElement("article");
    taskCard.className = "task-card";

    // Create the task header.
    const taskHeader = document.createElement("div");
    taskHeader.className = "task-header";
    taskCard.append(taskHeader);

    // Create the task title.
    const taskTitle = document.createElement("h3");
    taskTitle.textContent = task.title;

    // Create the priority badge.
    const priorityBadge = document.createElement("span");
    priorityBadge.className = `priority-badge priority-${task.priority}`;
    priorityBadge.textContent = formatPriorityLabel(task.priority);

    // Append title and priority to the header.
    taskHeader.append(taskTitle, priorityBadge);

    // Create the task description.
    const taskDescription = document.createElement("p");
    taskDescription.className = "task-description";
    taskDescription.textContent = task.description || "No description provided.";

    // Create the due date and time element.
    const taskDueDate = document.createElement("p");
    taskDueDate.className = "task-due-date";

    const taskDueDateTime = document.createElement("time");
    taskDueDateTime.dateTime = task.dueDate || "";
    taskDueDateTime.textContent = formatDate(task.dueDate);

    taskDueDate.append("Due: ", taskDueDateTime);

    // Create the completion checkbox.
    const completionControl = document.createElement("div");
    completionControl.className = "completion-control";

    const completionCheckbox = document.createElement("input");
    completionCheckbox.type = "checkbox";
    completionCheckbox.id = `task-${task.id}`;
    completionCheckbox.checked = task.completed;
    completionCheckbox.addEventListener("change", () => {
      // Update the task's completion status based on the checkbox state,
      // save the tasks,
      // and re-render the task list to reflect the updated status.
      task.completed = completionCheckbox.checked;
      saveTasks();
      applyFilters();
    });

    const completionLabel = document.createElement("label");
    completionLabel.htmlFor = `task-${task.id}`;
    completionLabel.textContent = "Mark as complete";

    completionControl.append(completionCheckbox, completionLabel);

    // Create an Edit button
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "edit-button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => {
      editTask(task.id);
    });

    // Create a Delete button
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      deleteTask(task.id);
    });

    // Append everything to the task card.
    taskCard.append(taskHeader, taskDescription, taskDueDate, completionControl, editButton, deleteButton);

    // Append the task card to the container.
    taskListContainer.append(taskCard);
  });

  // Update the task summary
  updateTaskSummary();
}

// --------------------------------------------------
// Adding a new task
// --------------------------------------------------
taskForm.addEventListener("submit", event => {
  // Prevent the default behaviour of reloading the page when a form is submitted
  event.preventDefault();

  // Retrieve the form values
  const taskTitle = taskTitleInput.value.trim();
  const taskDescription = taskDescriptionInput.value.trim();
  const taskDueDate = taskDueDateInput.value;
  const taskPriority = taskPriorityInput.value;

  // Check if a new task is being added, or an existing task is being edited
  if (editingTaskId === null) {
    // Adding a new task

    // Create a new task using the properties
    const newTask = {
      id: getNextTaskId(),
      title: taskTitle,
      description: taskDescription,
      dueDate: taskDueDate,
      priority: taskPriority,
      completed: false
    };

    // Append the task to the tasks array,
    // and save the tasks.
    tasks.push(newTask);
    saveTasks();
  }
  else {
    // Editing an existing task

    // Use .findIndex() to locate the task whose ID matches editingTaskId, store the resulting array index,
    // and use that index to access the existing task.
    const editingTaskIndex = tasks.findIndex((task) => task.id === editingTaskId);

    // Check if the task if found
    if (editingTaskIndex === -1) return;
    const taskToEdit = tasks[editingTaskIndex];

    // Update its title, description, dueDate and priority properties using the form values.
    // The completion status isn't updated using the form. Rather, its checkbox needs to be checked.
    taskToEdit.title = taskTitle;
    taskToEdit.description = taskDescription;
    taskToEdit.dueDate = taskDueDate;
    taskToEdit.priority = taskPriority;

    // Reset editingTaskId and form buttons after the task has been edited
    editingTaskId = null;
    taskFormHeading.textContent = "Add a Task";
    taskFormButton.textContent = "Add Task";

    // Save the tasks.
    saveTasks();
  }

  // Re-render the task list
  applyFilters();

  // Reset the form
  taskForm.reset();
});

// --------------------------------------------------
// Editing an existing task
// --------------------------------------------------
function editTask(taskId) {
  // Find the task.
  const taskToEdit = tasks.find(item => item.id === taskId);

  // Return if the taskId cannot be found
  if (!taskToEdit) return;

  // Set editingTaskId equal to the ID of the task being edited
  editingTaskId = taskToEdit.id;

  // Populate the form fields.
  taskTitleInput.value = taskToEdit.title;
  taskDescriptionInput.value = taskToEdit.description;
  taskDueDateInput.value = taskToEdit.dueDate;
  taskPriorityInput.value = taskToEdit.priority;

  // Change task form for editing
  taskFormHeading.textContent = "Edit Task";
  taskFormButton.textContent = "Save Changes";
}

// --------------------------------------------------
// Deleting an existing task
// --------------------------------------------------
function deleteTask(taskId) {
  // Find the task.
  tasks = tasks.filter(item => item.id !== taskId);

  // Edge case: Clicking "Edit" on a task and then deleting it.
  if (editingTaskId === taskId) {
    editingTaskId = null;
    taskFormHeading.textContent = "Add a Task";
    taskFormButton.textContent = "Add Task";
    taskForm.reset();
  }

  // Save the tasks, and re-render the task list.
  saveTasks();
  applyFilters();
}

// --------------------------------------------------
// Update the task summary
// --------------------------------------------------

function updateTaskSummary() {
  // Calculate summary statistics.
  const activeTasks = tasks.filter(task => !task.completed);
  const completedTasks = tasks.filter(task => task.completed);
  const dueTodayTasks = tasks.filter(task => task.dueDate === getToday());

  // Update the summary elements.
  totalCountElement.textContent = tasks.length;
  activeCountElement.textContent = activeTasks.length;
  completedCountElement.textContent = completedTasks.length;
  dueTodayCountElement.textContent = dueTodayTasks.length;
}

// --------------------------------------------------
// Initialise the application
// --------------------------------------------------

displayCurrentDate();
applyFilters();