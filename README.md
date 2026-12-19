# My Task Manager

A responsive task management application built with HTML, CSS and vanilla JavaScript.

The application allows users to create, edit, complete and delete tasks, with tasks persisted in the browser using `localStorage`. It also provides filtering and search functionality to help users manage larger task lists.

## Live Demo

[View the live application](https://anthonycheung1.github.io/task-manager)

## Repository

[View the source code](https://github.com/anthonycheung1/task-manager)

## Features

- Add, edit, cancel editing, complete/incomplete and delete tasks (with confirmation)
- Set task due dates and priorities (`Low`, `Medium`, `High`)
- Live search across task titles and descriptions
- Filter by status/date (`All`, `Active`, `Completed`, `Due Today`) and priority (`All`, `Low`, `Medium`, `High`)
- Combine status, priority and search filters, with an active filter summary and one-click clear (including inside filtered empty states)
- Task summary dashboard displaying **Total** (`tasks.length`), **Active**, **Completed** and **Due Today** counts, plus a result count for the current view
- Header date display formatted with `en-AU` localisation and semantic `<time>` markup
- Relative due-date indicators (`Due today`, `Overdue`, `Future`) for incomplete tasks
- Safe `localStorage` persistence with `try/catch` fallback and sequential ID generation
- Form validation (required title, due date checks, preserving existing past due dates when editing) and dismissible `aria-live` feedback banners
- Distinct empty states for no tasks vs. no filter/search matches
- Responsive layout across desktop (sticky sidebar), tablet and mobile breakpoints
- Accessibility polish: `<fieldset>`/`<legend>` filter groups, `aria-pressed` states, task-specific `aria-label`s, WCAG AA contrast tokens, `:focus-visible` outlines and `prefers-reduced-motion` support

## Technologies

- HTML5
- CSS3
- JavaScript (ES6+, strict mode)
- Browser `localStorage` API

## Project Structure

```text
task-manager/
├── index.html
├── style.css
├── script.js
└── README.md
```

## How It Works

Tasks are stored in an array of objects with the following shape:

```json
{
  "id": 1,
  "title": "Example task",
  "description": "Example description",
  "dueDate": "2026-09-05",
  "priority": "high",
  "completed": false
}
```

- **State & Persistence:** Mutations update the `tasks` array and write to `localStorage` under `tasksKey`. On load, `loadTasks()` parses stored data inside a `try/catch` block and falls back to cloned default tasks if storage is empty, non-array or malformed.
- **Filtering & Search:** `currentStatusFilter`, `currentPriorityFilter` and `currentSearch` are kept as independent state and composed in `getFilteredTasks()`, while `updateFilterSummary()` reflects active narrowing.
- **Status & Dates:** Tasks toggle between active and completed states. Incomplete tasks are flagged as `Due today` or `Overdue` relative to `getToday()`, while completed tasks are never marked overdue.
- **DOM Rendering:** `renderTasks()` rebuilds the list with `replaceChildren()` and explicit DOM nodes (avoiding `innerHTML` for user-entered content), using `<time dateTime="...">` and task-specific `aria-label`s.

## Accessibility & UX Highlights

- Semantic landmarks and form associations (`<main>`, `<section>`, `<form>`, `<label>`, `<article>`, `<time>`, `<fieldset>`, `<legend>`)
- Dynamic `aria-live` switching (`polite` for status updates, `assertive` for validation errors) paired with a dismissible feedback banner
- Task-specific `aria-label`s on checkboxes, Edit and Delete controls for screen-reader rotors
- WCAG AA contrast tuning on helper text, empty states, badges and disabled controls, plus visible `:focus-visible` rings
- `prefers-reduced-motion` support for smooth scrolling

## Responsive Design

- **Desktop:** CSS Grid two-column dashboard (`300px` sticky sidebar + main task column) with `white-space: pre-wrap` and `overflow-wrap: break-word` on task descriptions
- **Tablet & Mobile:** Collapses to a single column, adapts summary card grids across breakpoints and stacks form/card action buttons for touch targets

## Validation & Feedback

- Trims and validates the task title before submission, keeping the submit button disabled when blank
- Enforces due dates while allowing existing past due dates to remain intact when editing an overdue task
- Announces additions, edits, cancellations, completions, deletions and filter clears via `#user-feedback`

## What I Learned

- Structuring accessible HTML forms, groupings and live regions
- Designing responsive CSS Grid/Flexbox layouts with sticky sidebars and contrast-checked tokens
- Managing client-side CRUD state, filter composition and DOM re-rendering with `replaceChildren()`
- Handling `localStorage` failure modes and edit-mode edge cases cleanly in vanilla JavaScript

## Challenges & Trade-Offs

- **Combining independent filters & search:** Keeping status, priority and query state separate avoided tangled conditional branches and made `Clear Filters` straightforward.
- **Full-list re-renders vs. keyed updates:** `replaceChildren()` keeps the DOM simple and XSS-safe for small-to-medium lists, at the cost of rebuilding cards on each filter or toggle.
- **Native confirmation:** `window.confirm()` guards deletions quickly, though an inline confirmation or undo toast would be smoother in a larger app.

## Future Improvements

- Per-item schema normalisation inside `loadTasks()` for partially corrupted records
- Task sorting (by due date, priority or creation order) and optional categories/tags
- Inline delete confirmation or undoable feedback
- Light unit tests for filtering and date formatting
- Optional backend API, authentication and cross-device sync

## Running Locally

No build tools or dependencies are required.

1. Clone the repository.
2. Open the project folder.
3. Open `index.html` in a browser, or use a local development server (such as VS Code Live Server).

## Author

Tony Cheung