# Implementation Plan: Todo List Life Dashboard

## Overview

Build the complete single-page Life Dashboard as three files (`index.html`, `css/style.css`, `js/app.js`) using only HTML, CSS, and vanilla JavaScript. All state is stored in `localStorage`. Modules are implemented in dependency order: shared scaffolding first, then CSS, then each JavaScript module, then the top-level wiring, and finally manual verification.

## Notes

- No build step, no test runner, no framework — open `index.html` directly in a browser.
- All `localStorage` access goes through the shared `Storage` helpers to handle JSON errors gracefully.
- `ThemeModule.init()` must run before any other module so the correct theme is applied before the first paint.
- Use `Date.now().toString()` as the ID generator (or `crypto.randomUUID()` where available).

## Tasks

- [x] 1. Set up project file structure
  - [x] 1.1. Create `index.html` at the workspace root with the HTML5 boilerplate, `<link>` to `css/style.css`, and `<script src="js/app.js">` before `</body>`
    _Requirements: 12.1, 12.3_
  - [x] 1.2. Create `css/style.css` as an empty file inside a `css/` folder
    _Requirements: 12.1_
  - [x] 1.3. Create `js/app.js` as an empty file inside a `js/` folder
    _Requirements: 12.1_

- [x] 2. Build the HTML skeleton
  - [x] 2.1. Add the fixed `<header>` with a theme-toggle button (`id="theme-toggle"`) and the app title
    _Requirements: 11.1, 12.1_
  - [x] 2.2. Add the Greeting Section: `#clock`, `#date`, `#greeting-text`, `#greeting-name` span, edit-icon button, save button
    _Requirements: 1.1, 1.2, 2.1, 3.1_
  - [x] 2.3. Add the Focus Timer section: `#timer-display`, Start/Stop/Reset buttons, duration `<input>`, save-duration button, `#timer-error-msg`, `#timer-complete-msg`
    _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 5.1_
  - [x] 2.4. Add the To-Do List section: add-task `<input>`, add button, inline error element, empty `<ul id="todo-list">`
    _Requirements: 6.1, 6.3_
  - [x] 2.5. Add the Quick Links section: label `<input>`, URL `<input>`, add button, inline error element, empty `<div id="links-container">`
    _Requirements: 10.1, 10.7_

- [x] 3. Implement CSS foundation and theming
  - [x] 3.1. Define all eight CSS custom properties on `:root` for the light theme (`--bg-primary`, `--bg-secondary`, `--text-primary`, `--text-secondary`, `--accent`, `--border`, `--danger`, `--shadow`)
    _Requirements: 11.2, 11.5_
  - [x] 3.2. Add the `[data-theme="dark"]` override block with dark-palette values for all eight tokens
    _Requirements: 11.2_
  - [x] 3.3. Apply `background`, `color`, `font-family`, and `transition` to `body` using the custom properties
    _Requirements: 11.2, 12.4_
  - [x] 3.4. Style the fixed header, theme-toggle button, and responsive CSS grid layout (side-by-side on ≥ 768 px, stacked below)
    _Requirements: 12.4_
  - [x] 3.5. Style the Greeting Section: large clock font, subdued date, prominent greeting line, editable-name inline input
    _Requirements: 1.1, 1.2_
  - [x] 3.6. Style the Focus Timer: large `#timer-display`, grouped control buttons, duration input row, `.hidden` utility class for error/complete messages
    _Requirements: 4.5, 5.2_
  - [x] 3.7. Style the To-Do List: `<ul>` reset, flex `<li>` rows, `.done` strikethrough class, edit/delete icon buttons
    _Requirements: 8.2_
  - [x] 3.8. Style the Quick Links: wrapping flex container for link buttons, delete icon per button, add-form row
    _Requirements: 10.2, 10.3_

- [x] 4. Implement `ThemeModule`
  - [x] 4.1. Implement `ThemeModule.init()`: read `DASHBOARD_THEME` from localStorage (default `'light'`), set `document.body.dataset.theme`, update toggle button label/icon, wire click event
    _Requirements: 11.4, 11.5_
  - [x] 4.2. Implement `ThemeModule.toggle()`: flip `dataset.theme`, write to localStorage, update button label/icon
    _Requirements: 11.1, 11.2, 11.3_

- [x] 5. Implement `ClockModule`
  - [x] 5.1. Implement `ClockModule.tick()`: format `HH:MM:SS` → `#clock`, format full date string → `#date`, call `GreetingModule.updateGreeting(hour)`
    _Requirements: 1.1, 1.2_
  - [x] 5.2. Implement `ClockModule.init()`: call `tick()` immediately, then start `setInterval(tick, 1000)`
    _Requirements: 1.1_

- [x] 6. Implement `GreetingModule`
  - [x] 6.1. Implement `GreetingModule.updateGreeting(hour)`: map ranges 05–11 / 12–17 / 18–20 / 21–04 to greeting strings and write to `#greeting-text` with the saved name appended
    _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_
  - [x] 6.2. Implement `GreetingModule.init()`: read `DASHBOARD_NAME` (default `'Friend'`), render into `#greeting-name`, wire edit-icon and save-button events
    _Requirements: 3.1, 3.3, 3.4_
  - [x] 6.3. Implement `GreetingModule.startEdit()`: replace `#greeting-name` span with a pre-filled `<input>` and focus it
    _Requirements: 3.1_
  - [x] 6.4. Implement `GreetingModule.saveName()`: trim input; if non-empty write to localStorage and restore span; if empty restore span with original name
    _Requirements: 3.2, 3.3_

- [x] 7. Implement `TimerModule`
  - [x] 7.1. Implement `TimerModule.init()`: read `DASHBOARD_POMODORO` (default `25`), set `totalSeconds = savedMinutes * 60`, render `MM:SS` in `#timer-display`, wire all buttons
    _Requirements: 4.1, 5.4, 5.5_
  - [x] 7.2. Implement `TimerModule.start()`: guard if already running; set `intervalId = setInterval(tick, 1000)`
    _Requirements: 4.2_
  - [x] 7.3. Implement `TimerModule.stop()`: `clearInterval(intervalId)`; set `intervalId = null`
    _Requirements: 4.3_
  - [x] 7.4. Implement `TimerModule.reset()`: call `stop()`, restore `totalSeconds = savedMinutes * 60`, re-render display
    _Requirements: 4.4_
  - [x] 7.5. Implement `TimerModule.tick()`: decrement `totalSeconds`, re-render; when `totalSeconds === 0` call `stop()` then `notifyComplete()`
    _Requirements: 4.2, 4.5_
  - [x] 7.6. Implement `TimerModule.notifyComplete()`: remove `.hidden` from `#timer-complete-msg`; set 5 000 ms timeout to re-add `.hidden`
    _Requirements: 4.5_
  - [x] 7.7. Implement `TimerModule.saveDuration(value)`: parse as integer; if `<= 0` or `NaN` show `#timer-error-msg` and return; otherwise update `savedMinutes`, write to localStorage, call `reset()`
    _Requirements: 5.1, 5.2, 5.3_

- [x] 8. Implement `TodoModule`
  - [x] 8.1. Implement `TodoModule.init()`: read `DASHBOARD_TODOS` (default `[]`), call `renderAll()`, wire add-form submit
    _Requirements: 6.1, 6.4_
  - [x] 8.2. Implement `TodoModule.addTask(text)`: trim; if empty show inline error and return; push `{ id, text, done: false }`; save; `renderAll()`
    _Requirements: 6.2, 6.3_
  - [x] 8.3. Implement `TodoModule.renderAll()`: clear `#todo-list`; call `renderItem(task)` for each task
    _Requirements: 6.4_
  - [x] 8.4. Implement `TodoModule.renderItem(task)`: build `<li>` with checkbox, `<span class="task-text">`, Edit button, Delete button; apply `.done` when `task.done`; wire all events
    _Requirements: 8.1, 8.2, 8.3_
  - [x] 8.5. Implement `TodoModule.toggleDone(id)`: flip `done`; save; `renderAll()`
    _Requirements: 8.2, 8.3_
  - [x] 8.6. Implement `TodoModule.startEdit(id)`: replace task `<span>` with pre-filled `<input>`; wire `keydown Enter` and `blur` to `confirmEdit(id, value)`
    _Requirements: 7.1, 7.2_
  - [x] 8.7. Implement `TodoModule.confirmEdit(id, newText)`: trim; if empty restore original span; otherwise update task text; save; `renderAll()`
    _Requirements: 7.3, 7.4_
  - [x] 8.8. Implement `TodoModule.deleteTask(id)`: filter out task by id; save; `renderAll()`
    _Requirements: 9.1, 9.2_

- [x] 9. Implement `QuickLinksModule`
  - [x] 9.1. Implement `QuickLinksModule.init()`: read `DASHBOARD_LINKS` (default `[]`); call `renderAll()`; wire add-form submit
    _Requirements: 10.1, 10.6_
  - [x] 9.2. Implement `QuickLinksModule.addLink(label, url)`: trim both; if either empty show `#links-error-msg` and return; push `{ id, label, url }`; save; `renderAll()`
    _Requirements: 10.1, 10.2, 10.7_
  - [x] 9.3. Implement `QuickLinksModule.renderAll()`: clear `#links-container`; call `renderLink(link)` for each link
    _Requirements: 10.6_
  - [x] 9.4. Implement `QuickLinksModule.renderLink(link)`: create wrapper `<div>` with `<a href target="_blank">` and a Delete button; wire Delete to `deleteLink(id)`
    _Requirements: 10.3, 10.4_
  - [x] 9.5. Implement `QuickLinksModule.deleteLink(id)`: filter out link by id; save; `renderAll()`
    _Requirements: 10.4, 10.5_

- [x] 10. Wire `App.init()` and add localStorage helpers
  - [x] 10.1. Implement shared `Storage.save(key, value)` and `Storage.load(key, fallback)` with `try/catch` around `JSON.parse` and `localStorage` calls
    _Requirements: 12.2_
  - [x] 10.2. Implement `App.init()` on `DOMContentLoaded`: call `ThemeModule.init()` first, then `ClockModule.init()`, `GreetingModule.init()`, `TimerModule.init()`, `TodoModule.init()`, `QuickLinksModule.init()`
    _Requirements: 11.4, 12.3_

- [x] 11. Manual cross-browser verification
  - [x] 11.1. Open `index.html` directly in Chrome; verify all six features work end-to-end and localStorage persists across reloads
    _Requirements: 12.3, 12.4_
  - [x] 11.2. Repeat in Firefox and Edge; confirm layout, timer, theme toggle, and localStorage behave identically
    _Requirements: 12.3_
  - [x] 11.3. Verify theme toggle applies instantly with no flash of unstyled content on reload
    _Requirements: 11.4, 12.4_
  - [x] 11.4. Verify all inline error messages appear for: empty task, empty edit confirmation, non-positive timer duration, empty Quick Link fields
    _Requirements: 5.2, 6.3, 7.4, 10.7_

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3", "2.4", "2.5"] },
    { "id": 2, "tasks": ["3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8"] },
    { "id": 3, "tasks": ["4.1", "4.2", "5.1", "5.2", "6.1", "6.2", "6.3", "6.4", "7.1", "7.2", "7.3", "7.4", "7.5", "7.6", "7.7", "8.1", "8.2", "8.3", "8.4", "8.5", "8.6", "8.7", "8.8", "9.1", "9.2", "9.3", "9.4", "9.5"] },
    { "id": 4, "tasks": ["10.1", "10.2"] },
    { "id": 5, "tasks": ["11.1", "11.2", "11.3", "11.4"] }
  ]
}
```
