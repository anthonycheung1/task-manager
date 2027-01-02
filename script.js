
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
// Create a separate working copy of the default tasks
// --------------------------------------------------

let tasks = defaultTasks.map(task => ({ ...task }));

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
// Function for formatting priority labels
// --------------------------------------------------

function formatPriorityLabel(priority) {
  return priority.charAt(0).toUpperCase() + priority.slice(1);
}

// --------------------------------------------------
// Function for rendering tasks
// --------------------------------------------------

function renderTasks(tasksToDisplay) {
  if (!taskListContainer) return;

  // 1. Clear existing task cards.
  taskListContainer.replaceChildren();

  // 2. Loop through tasksToDisplay.
  tasksToDisplay.forEach(task => {
    // 3. Create the task card.
    const taskCard = document.createElement("article");
    taskCard.className = "task-card";

    // 4. Create the task header.
    const taskHeader = document.createElement("div");
    taskHeader.className = "task-header";
    taskCard.append(taskHeader);

    // 5. Create the task title.
    const taskTitle = document.createElement("h3");
    taskTitle.textContent = task.title;

    // 6. Create the priority badge.
    const priorityBadge = document.createElement("span");
    priorityBadge.className = `priority-badge priority-${task.priority}`;
    priorityBadge.textContent = formatPriorityLabel(task.priority);

    // 7. Append title and priority to the header.
    taskHeader.append(taskTitle, priorityBadge);

    // 8. Create the task description.
    const taskDescription = document.createElement("p");
    taskDescription.className = "task-description";
    taskDescription.textContent = task.description || "No description provided.";

    // 9. Create the due date and time element.
    const taskDueDate = document.createElement("p");
    taskDueDate.className = "task-due-date";

    const taskDueDateTime = document.createElement("time");
    taskDueDateTime.dateTime = task.dueDate || "";
    taskDueDateTime.textContent = formatDate(task.dueDate);

    taskDueDate.append("Due: ", taskDueDateTime);

    // 10. Create the completion checkbox.
    const completionControl = document.createElement("div");
    completionControl.className = "completion-control";

    const completionCheckbox = document.createElement("input");
    completionCheckbox.type = "checkbox";
    completionCheckbox.id = `task-${task.id}`;
    completionCheckbox.checked = task.completed;

    const completionLabel = document.createElement("label");
    completionLabel.htmlFor = `task-${task.id}`;
    completionLabel.textContent = "Mark as complete";

    completionControl.append(completionCheckbox, completionLabel);

    // 11. Append everything to the task card.
    taskCard.append(taskHeader, taskDescription, taskDueDate, completionControl);

    // 12. Append the task card to the container.
    taskListContainer.append(taskCard);
  });
}

// --------------------------------------------------
// Adding new tasks
// --------------------------------------------------
taskForm.addEventListener("submit", event => {
  // 1. Prevent the default behaviour of reloading the page when a form is submitted
  event.preventDefault();

  // 2. Retrieve the form values
  const taskTitle = taskTitleInput.value.trim();
  const taskDescription = taskDescriptionInput.value.trim();
  const taskDueDate = taskDueDateInput.value;
  const taskPriority = taskPriorityInput.value;

  // 3. Create a new task using the properties
  const newTask = {
    id: getNextTaskId(),
    title: taskTitle,
    description: taskDescription,
    dueDate: taskDueDate,
    priority: taskPriority,
    completed: false
  };

  // 4. Append the task to the tasks array
  tasks.push(newTask);

  // 5. Re-render the task list
  renderTasks(tasks);

  // 6. Reset the form
  taskForm.reset();
});

// --------------------------------------------------
// Initialise the application
// --------------------------------------------------

displayCurrentDate();
renderTasks(tasks);
