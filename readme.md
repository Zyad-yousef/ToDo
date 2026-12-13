To-Do List App

A task manager built with plain HTML, CSS and JavaScript. You can add, view, edit, complete and delete tasks, and your list is saved in the browser so it is still there after you close the tab or reload the page.

Features
Add tasks with the form (Enter or the "Add task" button). Empty input shows an error.
View tasks with All, Active and Completed filters, a "tasks left" counter and a progress bar.
Edit a task by clicking Edit or double-clicking its text. Press Enter or click Save to keep the change, or Escape or Cancel to discard it. Saving an empty edit deletes the task.
Complete a task with its checkbox. Completed tasks are struck through.
Delete a single task, or remove every finished task with "Clear completed".
Persist tasks across sessions using window.localStorage.
Accessible and responsive: keyboard navigable, visible focus states, ARIA labels, mobile layout, dark mode that follows the system setting, and reduced-motion support.
Project structure
todo-app/
├── index.html # Page structure
├── style.css # Styling, theming and responsive layout
├── script.js # State, CRUD logic, rendering, events, localStorage
└── README.md
