# Design Document

## Overview

The Todo List Life Dashboard is a single-page application delivered as three files: `index.html`, `css/style.css`, and `js/app.js`. There is no build step, no framework, and no server. The browser opens `index.html` directly and all state lives in `localStorage`.

The design follows a **module pattern** inside `app.js`: each feature area (Clock, Greeting, Timer, Todos, QuickLinks, Theme) is an independent object with its own `init`, internal state, and `save`/`load` helpers. A top-level `App.init()` bootstraps every module after the DOM is ready.

---

## Key Decisions

| Decision | Choice | Reason |
|---|---|---|
| Styling approach | CSS custom properties (variables) for theming | A single `:root` swap covers every element; no class duplication |
| Theme application | `data-theme` attribute on `<body>` | Keeps JS logic minimal; CSS selectors drive all visual changes |
| Timer implementation | `setInterval` cleared on stop/reset | Simplest accurate countdown; no Web Worker needed for ≤60 min |
| Task identity | `crypto.randomUUID()` or `Date.now()` string | Avoids index-based bugs when items are deleted mid-list |
| Inline edit | Replace `<span>` text with `<input>`, confirm on Enter/blur | No modal; keeps focus in-place |
| localStorage keys | Namespaced constants (`DASHBOARD_*`) | Prevents collisions with other apps on the same origin |

---

## Architecture

```mermaid
graph TD
    HTML[index.html] --> CSS[css/style.css]
    HTML --> JS[js/app.js]

    JS --> ClockModule
    JS --> GreetingModule
    JS --> TimerModule
    JS --> TodoModule
    JS --> QuickLinksModule
    JS --> ThemeModule

    ClockModule -->|reads| BrowserClock[Date API]
    GreetingModule -->|reads/writes| LS[(localStorage)]
    TimerModule -->|reads/writes| LS
    TodoModule -->|reads/writes| LS
    QuickLinksModule -->|reads/writes| LS
    ThemeModule -->|reads/writes| LS
```

---

## Page Layout

```mermaid
graph LR
    subgraph Dashboard
        Header["Header\n(Theme toggle)"]
        Greeting["Greeting Section\n(clock · date · greeting · name edit)"]
        Timer["Focus Timer\n(display · start/stop/reset · duration input)"]
        Todos["To-Do List\n(add · list items with edit/complete/delete)"]
        Links["Quick Links\n(add form · link buttons with delete)"]
    end
```

The page uses a responsive CSS grid. On wide screens the Timer and Todos sit side by side; on narrow screens they stack. The Header is fixed at the top.

---

## Components and Interfaces

### ThemeModule

Manages the light/dark toggle.

```
ThemeModule.init()
  - reads localStorage key DASHBOARD_THEME
  - sets document.body.dataset.theme = 'light' | 'dark'
  - wires toggle button click → ThemeModule.toggle()

ThemeModule.toggle()
  - flips dataset.theme
  - writes new value to localStorage
  - updates toggle button icon/label
```

**Validates: Requirements 11.1, 11.2, 11.3, 11.4, 11.5**

---

### ClockModule

Drives the live time and date display.

```
ClockModule.init()
  - calls ClockModule.tick() immediately
  - starts setInterval(ClockModule.tick, 1000)

ClockModule.tick()
  - creates new Date()
  - formats HH:MM:SS → updates #clock element
  - formats weekday, day month year → updates #date element
  - calls GreetingModule.updateGreeting(hour)
```

**Validates: Requirements 1.1, 1.2**

---

### GreetingModule

Controls the greeting text and the editable name.

```
GreetingModule.init()
  - loads name from localStorage (default: 'Friend')
  - renders name in #greeting-name span
  - wires edit icon click → GreetingModule.startEdit()
  - wires save button click → GreetingModule.saveName()

GreetingModule.updateGreeting(hour)
  - maps hour → greeting string (Morning/Afternoon/Evening/Night)
  - updates #greeting-text

GreetingModule.startEdit()
  - replaces #greeting-name span with <input> pre-filled with current name

GreetingModule.saveName()
  - trims input value
  - if non-empty: saves to localStorage, updates display
  - restores span element

Hour ranges:
  05–11 → "Good Morning"
  12–17 → "Good Afternoon"
  18–20 → "Good Evening"
  21–04 → "Good Night"
```

**Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4**

---

### TimerModule

Manages the countdown timer.

```
State:
  totalSeconds  — current remaining seconds
  intervalId    — handle returned by setInterval, null when stopped
  savedMinutes  — the user's chosen duration (default 25)

TimerModule.init()
  - loads savedMinutes from localStorage (default 25)
  - sets totalSeconds = savedMinutes * 60
  - renders MM:SS in #timer-display
  - wires Start/Stop/Reset buttons
  - wires duration save button → TimerModule.saveDuration()

TimerModule.start()
  - guard: do nothing if intervalId is set
  - intervalId = setInterval(TimerModule.tick, 1000)

TimerModule.stop()
  - clearInterval(intervalId); intervalId = null

TimerModule.reset()
  - TimerModule.stop()
  - totalSeconds = savedMinutes * 60
  - re-renders display

TimerModule.tick()
  - totalSeconds -= 1
  - re-renders display
  - if totalSeconds === 0: TimerModule.stop(); TimerModule.notifyComplete()

TimerModule.notifyComplete()
  - shows #timer-complete-msg (visible for ~5 s, then hides)

TimerModule.saveDuration(value)
  - parses value as integer
  - if value <= 0 or NaN: shows #timer-error-msg; returns
  - savedMinutes = value
  - writes to localStorage
  - calls TimerModule.reset()
```

**Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 5.1, 5.2, 5.3, 5.4, 5.5**

---

### TodoModule

Full CRUD for tasks.

```
Data shape (array stored as JSON in localStorage):
  [{ id: string, text: string, done: boolean }, ...]

TodoModule.init()
  - loads tasks from localStorage (default [])
  - renders all tasks
  - wires add form submit → TodoModule.addTask()

TodoModule.addTask(text)
  - trims text; if empty: show inline error; return
  - pushes { id: uuid(), text, done: false }
  - saves; re-renders

TodoModule.renderAll()
  - clears #todo-list
  - for each task calls TodoModule.renderItem(task)

TodoModule.renderItem(task)
  - creates <li> with:
      checkbox (checked = task.done)
      <span class="task-text"> (strikethrough when done)
      Edit button
      Delete button
  - wires checkbox change → TodoModule.toggleDone(id)
  - wires Edit button → TodoModule.startEdit(id)
  - wires Delete button → TodoModule.deleteTask(id)

TodoModule.toggleDone(id)
  - flips task.done; saves; re-renders

TodoModule.startEdit(id)
  - replaces task <span> with <input> pre-filled with task.text
  - wires Enter key and blur → TodoModule.confirmEdit(id, newText)

TodoModule.confirmEdit(id, newText)
  - trims newText
  - if empty: restores original text span; return
  - updates task.text; saves; re-renders

TodoModule.deleteTask(id)
  - removes task by id; saves; re-renders
```

**Validates: Requirements 6.1, 6.2, 6.3, 6.4, 7.1, 7.2, 7.3, 7.4, 8.1, 8.2, 8.3, 9.1, 9.2**

---

### QuickLinksModule

Manages user-defined URL shortcuts.

```
Data shape (array stored as JSON in localStorage):
  [{ id: string, label: string, url: string }, ...]

QuickLinksModule.init()
  - loads links from localStorage (default [])
  - renders all link buttons
  - wires add form submit → QuickLinksModule.addLink()

QuickLinksModule.addLink(label, url)
  - trims both; if either empty: show #links-error-msg; return
  - pushes { id: uuid(), label, url }
  - saves; re-renders

QuickLinksModule.renderAll()
  - clears #links-container
  - for each link calls QuickLinksModule.renderLink(link)

QuickLinksModule.renderLink(link)
  - creates <div> with:
      <a href=link.url target="_blank"> containing link.label
      Delete button
  - wires Delete button → QuickLinksModule.deleteLink(id)

QuickLinksModule.deleteLink(id)
  - removes link by id; saves; re-renders
```

**Validates: Requirements 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7**

---

## Data Models

### localStorage Keys

| Key | Type | Default | Description |
|---|---|---|---|
| `DASHBOARD_THEME` | `string` | `'light'` | Active theme name |
| `DASHBOARD_NAME` | `string` | `'Friend'` | User's greeting name |
| `DASHBOARD_POMODORO` | `number` (as string) | `'25'` | Timer duration in minutes |
| `DASHBOARD_TODOS` | JSON array string | `'[]'` | Array of Task objects |
| `DASHBOARD_LINKS` | JSON array string | `'[]'` | Array of QuickLink objects |

### Task Object

```json
{
  "id": "1702814400000",
  "text": "Read a chapter",
  "done": false
}
```

### QuickLink Object

```json
{
  "id": "1702814401234",
  "label": "GitHub",
  "url": "https://github.com"
}
```

---

## CSS Architecture

All theme colors are defined as CSS custom properties on `:root` (light defaults) and overridden under `[data-theme="dark"]`:

```css
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f5f5f5;
  --text-primary: #1a1a1a;
  --text-secondary: #555555;
  --accent: #4f46e5;
  --border: #e0e0e0;
  --danger: #ef4444;
  --shadow: rgba(0,0,0,0.08);
}

[data-theme="dark"] {
  --bg-primary: #1e1e2e;
  --bg-secondary: #2a2a3d;
  --text-primary: #cdd6f4;
  --text-secondary: #a6adc8;
  --accent: #89b4fa;
  --border: #3d3d5c;
  --danger: #f38ba8;
  --shadow: rgba(0,0,0,0.4);
}
```

A single `body { background: var(--bg-primary); color: var(--text-primary); }` rule, applied before any content paints, prevents a flash of unstyled theme on load.

---

## Error Handling

| Scenario | Handling |
|---|---|
| Empty task input | Inline error text under the add input; no task created |
| Empty edit text | Discard edit; restore original task text |
| Non-positive Pomodoro duration | Inline error text under the duration input; timer unchanged |
| Empty Quick Link label or URL | Inline error text under the add form; no link created |
| Corrupted localStorage JSON | `try/catch` around every `JSON.parse`; fall back to default value |
| `localStorage` unavailable | Wrapped in `try/catch`; app still functions in-memory for the session |

---

## File Structure

```
index.html          — single HTML page; links to css/style.css and js/app.js
css/
  style.css         — all styles; theme variables; responsive layout
js/
  app.js            — all JavaScript; module objects; App.init() entry point
```

---

## Testing Strategy

Since the project explicitly requires no test setup, automated tests are out of scope. The appropriate verification strategy is **manual browser testing** against each acceptance criterion:

- Open `index.html` directly in Chrome, Firefox, Edge, and Safari
- Verify clock ticks every second and date is correct
- Change system time to each greeting hour range and reload; verify greeting text
- Enter and save a name; reload; verify name persists
- Set a custom Pomodoro duration; verify timer initializes to it; reload; verify persistence
- Enter a negative or zero duration; verify validation error
- Add, edit (valid and empty), complete, and delete tasks; reload after each to verify localStorage persistence
- Add a Quick Link with empty fields; verify rejection; add valid link; click to verify new-tab behavior; delete
- Toggle theme; reload; verify preference persists
- Open in all four target browsers and verify layout is correct


---

## Correctness Properties

### Property 1: Greeting hour mapping is total and deterministic

For every integer hour in [0, 23], the greeting mapping function returns exactly one of "Good Morning", "Good Afternoon", "Good Evening", or "Good Night" and never returns undefined or throws.

**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

> Note: This is the one pure function in the codebase suitable for property-based testing. All other behavior is DOM/localStorage side-effect-only and is verified through manual browser testing as described in the Testing Strategy section. No test runner is set up per NFR-1; this property serves as a specification invariant to guide implementation.
