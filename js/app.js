/* ============================================================
   Life Dashboard — app.js
   All state lives in localStorage. Modules are independent
   objects; App.init() bootstraps them after the DOM is ready.
   ============================================================ */

/* ── localStorage Keys ──────────────────────────────────────── */
const KEYS = {
  THEME:    'DASHBOARD_THEME',
  NAME:     'DASHBOARD_NAME',
  POMODORO: 'DASHBOARD_POMODORO',
  TODOS:    'DASHBOARD_TODOS',
  LINKS:    'DASHBOARD_LINKS',
};

/* ── Shared Storage helpers ─────────────────────────────────── */
const Storage = {
  save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // localStorage unavailable — operate in-memory only
    }
  },

  load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  },
};

/* ── ThemeModule ────────────────────────────────────────────── */
const ThemeModule = {
  /**
   * Task 4.1 — initialise theme on page load.
   * Reads DASHBOARD_THEME from localStorage (default 'light'),
   * applies it to <body>, updates the toggle button, and wires
   * the click event to ThemeModule.toggle().
   *
   * Validates: Requirements 11.4, 11.5
   */
  init() {
    const theme = Storage.load(KEYS.THEME, 'light');
    document.body.dataset.theme = theme;
    ThemeModule._updateButton(theme);

    const btn = document.getElementById('theme-toggle');
    btn.addEventListener('click', () => ThemeModule.toggle());
  },

  /**
   * Updates the toggle button's icon and label to reflect the
   * current theme.  When light is active the button signals
   * "switch to dark" (🌙 Dark Mode); when dark is active it
   * signals "switch to light" (☀️ Light Mode).
   */
  _updateButton(theme) {
    const btn = document.getElementById('theme-toggle');
    if (theme === 'dark') {
      btn.textContent = '☀️ Light Mode';
    } else {
      btn.textContent = '🌙 Dark Mode';
    }
  },

  /**
   * Task 4.2 — flip the active theme, persist it, and update the button.
   * Validates: Requirements 11.1, 11.2, 11.3
   */
  toggle() {
    const current = document.body.dataset.theme === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.body.dataset.theme = next;
    Storage.save(KEYS.THEME, next);
    ThemeModule._updateButton(next);
  },
};

/* ── ClockModule ────────────────────────────────────────────── */
const ClockModule = {
  /**
   * Task 5.1 — format and render the current time and date.
   *
   * - Writes HH:MM:SS to #clock
   * - Writes "Weekday, D Month YYYY" to #date
   * - Calls GreetingModule.updateGreeting(hour) so the greeting
   *   stays in sync with the current hour.
   *
   * Validates: Requirements 1.1, 1.2
   */
  tick() {
    const now     = new Date();
    const hours   = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    document.getElementById('clock').textContent =
      `${hours}:${minutes}:${seconds}`;

    const dateStr = now.toLocaleDateString('en-GB', {
      weekday: 'long',
      day:     'numeric',
      month:   'long',
      year:    'numeric',
    });
    document.getElementById('date').textContent = dateStr;

    GreetingModule.updateGreeting(now.getHours());
  },

  /**
   * Task 5.2 — kick off the clock.
   * Calls tick() immediately so the display is populated on load,
   * then schedules it to run every second.
   *
   * Validates: Requirements 1.1
   */
  init() {
    ClockModule.tick();
    setInterval(ClockModule.tick, 1000);
  },
};

/* ── GreetingModule ─────────────────────────────────────────── */
const GreetingModule = {
  /** Cached greeting name, loaded from localStorage on init. */
  name: 'Friend',

  /**
   * Task 6.2 — load saved name, render it, and wire edit/save events.
   *
   * - Reads DASHBOARD_NAME from localStorage (default: 'Friend')
   * - Writes the name into the #greeting-name span
   * - Wires edit-icon button click → GreetingModule.startEdit()
   * - Wires save button click → GreetingModule.saveName()
   *
   * Validates: Requirements 3.1, 3.3, 3.4
   */
  init() {
    GreetingModule.name = Storage.load(KEYS.NAME, 'Friend');
    document.getElementById('greeting-name').textContent = GreetingModule.name;

    document.getElementById('edit-name-btn')
      .addEventListener('click', () => GreetingModule.startEdit());

    document.getElementById('save-name-btn')
      .addEventListener('click', () => GreetingModule.saveName());
  },

  /**
   * Task 6.3 — replace the #greeting-name span with a pre-filled
   * <input> and focus it so the user can type a new name.
   *
   * Guards against double-invocation: if #greeting-name is already
   * an <input> (edit already in progress), the function returns
   * early to avoid creating a nested input.
   *
   * Validates: Requirements 3.1
   */
  startEdit() {
    const el = document.getElementById('greeting-name');
    if (el.tagName === 'INPUT') return; // already editing

    const input = document.createElement('input');
    input.type  = 'text';
    input.id    = 'greeting-name';
    input.value = GreetingModule.name;
    input.setAttribute('aria-label', 'Your name');

    el.replaceWith(input);
    input.focus();

    document.getElementById('edit-name-btn').classList.add('hidden');
    document.getElementById('save-name-btn').classList.remove('hidden');
  },

  /**
   * Task 6.4 — save the name from the inline <input> back to a <span>.
   *
   * - Reads the current value from the #greeting-name <input>
   * - Trims whitespace
   * - Non-empty: persists to localStorage under DASHBOARD_NAME,
   *   updates GreetingModule.name, then replaces the input with
   *   a <span id="greeting-name"> showing the new name
   * - Empty: discards the edit and restores the <span> with the
   *   previously saved name (GreetingModule.name) unchanged
   *
   * Also hides the save button and shows the edit button once done.
   *
   * Validates: Requirements 3.2, 3.3
   */
  saveName() {
    const input = document.getElementById('greeting-name');
    if (!input || input.tagName !== 'INPUT') return; // nothing to save

    const trimmed = input.value.trim();

    if (trimmed !== '') {
      GreetingModule.name = trimmed;
      Storage.save(KEYS.NAME, trimmed);
    }
    // if trimmed is empty, GreetingModule.name is left unchanged

    const span = document.createElement('span');
    span.id          = 'greeting-name';
    span.textContent = GreetingModule.name;
    input.replaceWith(span);

    document.getElementById('save-name-btn').classList.add('hidden');
    document.getElementById('edit-name-btn').classList.remove('hidden');
  },

  /**
   * Task 6.1 — map the current hour to a greeting string and
   * write it (with the saved name appended) to #greeting-text.
   *
   * Hour ranges:
   *   05–11 → "Good Morning"
   *   12–17 → "Good Afternoon"
   *   18–20 → "Good Evening"
   *   21–04 → "Good Night"
   *
   * The function is total and deterministic for every integer
   * hour in [0, 23]: all 24 values are covered by the branches
   * below (the final else catches 21–23 and the leading 0–4).
   *
   * Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.5
   */
  updateGreeting(hour) {
    let greeting;
    if (hour >= 5 && hour <= 11) {
      greeting = 'Good Morning';
    } else if (hour >= 12 && hour <= 17) {
      greeting = 'Good Afternoon';
    } else if (hour >= 18 && hour <= 20) {
      greeting = 'Good Evening';
    } else {
      // covers 21–23 and 0–4
      greeting = 'Good Night';
    }

    document.getElementById('greeting-text').textContent =
      `${greeting}, ${GreetingModule.name}`;
  },
};

/* ── TimerModule ────────────────────────────────────────────── */
const TimerModule = {
  /** Remaining seconds on the countdown. */
  totalSeconds: 0,

  /** Handle from setInterval while the timer is running; null when stopped. */
  intervalId: null,

  /** The user's chosen duration in minutes (default 25). */
  savedMinutes: 25,

  /**
   * Task 7.1 — initialise the timer on page load.
   *
   * - Reads DASHBOARD_POMODORO from localStorage (default 25)
   * - Sets totalSeconds = savedMinutes * 60
   * - Renders MM:SS in #timer-display
   * - Wires Start, Stop, Reset, and Save-Duration buttons
   *
   * Validates: Requirements 4.1, 5.4, 5.5
   */
  init() {
    TimerModule.savedMinutes = Storage.load(KEYS.POMODORO, 25);
    TimerModule.totalSeconds = TimerModule.savedMinutes * 60;
    TimerModule._render();

    document.getElementById('timer-start-btn')
      .addEventListener('click', () => TimerModule.start());

    document.getElementById('timer-stop-btn')
      .addEventListener('click', () => TimerModule.stop());

    document.getElementById('timer-reset-btn')
      .addEventListener('click', () => TimerModule.reset());

    document.getElementById('timer-save-duration-btn')
      .addEventListener('click', () => {
        const input = document.getElementById('timer-duration-input');
        TimerModule.saveDuration(input.value);
      });
  },

  /**
   * Formats totalSeconds as MM:SS and writes it to #timer-display.
   * Internal helper used by init, tick, and reset.
   */
  _render() {
    const m = String(Math.floor(TimerModule.totalSeconds / 60)).padStart(2, '0');
    const s = String(TimerModule.totalSeconds % 60).padStart(2, '0');
    document.getElementById('timer-display').textContent = `${m}:${s}`;
  },

  /**
   * Task 7.2 — begin the countdown.
   * Guard: does nothing if the timer is already running.
   *
   * Validates: Requirement 4.2
   */
  start() {
    if (TimerModule.intervalId !== null) return;
    TimerModule.intervalId = setInterval(TimerModule.tick, 1000);
  },

  /**
   * Task 7.3 — pause the countdown without resetting it.
   *
   * Validates: Requirement 4.3
   */
  stop() {
    clearInterval(TimerModule.intervalId);
    TimerModule.intervalId = null;
  },

  /**
   * Task 7.4 — restore the timer to the saved duration.
   *
   * Validates: Requirement 4.4
   */
  reset() {
    TimerModule.stop();
    TimerModule.totalSeconds = TimerModule.savedMinutes * 60;
    TimerModule._render();
  },

  /**
   * Task 7.5 — decrement by one second; stop and notify when done.
   *
   * Validates: Requirements 4.2, 4.5
   */
  tick() {
    TimerModule.totalSeconds -= 1;
    TimerModule._render();
    if (TimerModule.totalSeconds === 0) {
      TimerModule.stop();
      TimerModule.notifyComplete();
    }
  },

  /**
   * Task 7.6 — show the completion message for 5 seconds.
   *
   * Validates: Requirement 4.5
   */
  notifyComplete() {
    const msg = document.getElementById('timer-complete-msg');
    msg.classList.remove('hidden');
    setTimeout(() => msg.classList.add('hidden'), 5000);
  },

  /**
   * Task 7.7 — validate and persist a new Pomodoro duration.
   *
   * - Parses value as integer
   * - If <= 0 or NaN: shows #timer-error-msg and returns
   * - Otherwise: saves savedMinutes to localStorage, calls reset()
   *
   * Validates: Requirements 5.1, 5.2, 5.3
   */
  saveDuration(value) {
    const errorMsg = document.getElementById('timer-error-msg');
    const parsed = parseInt(value, 10);

    if (isNaN(parsed) || parsed <= 0) {
      errorMsg.textContent = 'Please enter a positive number of minutes.';
      errorMsg.classList.remove('hidden');
      return;
    }

    errorMsg.classList.add('hidden');
    TimerModule.savedMinutes = parsed;
    Storage.save(KEYS.POMODORO, parsed);
    TimerModule.reset();
  },
};

/* ── TodoModule ─────────────────────────────────────────────── */
const TodoModule = {
  /** In-memory task array; kept in sync with localStorage. */
  tasks: [],

  /**
   * Task 8.1 — initialise the To-Do List on page load.
   *
   * - Reads DASHBOARD_TODOS from localStorage (default [])
   * - Calls renderAll() to display any persisted tasks
   * - Wires the add-task form: clicking #todo-add-btn or pressing
   *   Enter in #todo-input calls TodoModule.addTask(text)
   *
   * Validates: Requirements 6.1, 6.4
   */
  init() {
    TodoModule.tasks = Storage.load(KEYS.TODOS, []);
    TodoModule.renderAll();

    const input  = document.getElementById('todo-input');
    const addBtn = document.getElementById('todo-add-btn');

    addBtn.addEventListener('click', () => {
      TodoModule.addTask(input.value);
      input.value = '';
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        TodoModule.addTask(input.value);
        input.value = '';
      }
    });
  },

  /**
   * Task 8.2 — add a new task to the list.
   *
   * - Trims the input text
   * - If empty: shows #todo-error-msg and returns without adding
   * - Otherwise: pushes { id, text, done: false }, saves to
   *   localStorage, hides any prior error, and calls renderAll()
   *
   * Validates: Requirements 6.2, 6.3
   */
  addTask(text) {
    const trimmed = text.trim();
    const errorMsg = document.getElementById('todo-error-msg');

    if (trimmed === '') {
      errorMsg.classList.remove('hidden');
      return;
    }

    errorMsg.classList.add('hidden');

    const task = {
      id:   (typeof crypto !== 'undefined' && crypto.randomUUID)
              ? crypto.randomUUID()
              : Date.now().toString(),
      text: trimmed,
      done: false,
    };

    TodoModule.tasks.push(task);
    Storage.save(KEYS.TODOS, TodoModule.tasks);
    TodoModule.renderAll();
  },

  /**
   * Task 8.3 — re-render the full task list.
   *
   * Clears #todo-list and calls renderItem(task) for every task
   * in TodoModule.tasks so the DOM always reflects the current
   * in-memory (and localStorage-backed) state.
   *
   * Validates: Requirement 6.4
   */
  renderAll() {
    const list = document.getElementById('todo-list');
    list.innerHTML = '';
    TodoModule.tasks.forEach(task => TodoModule.renderItem(task));
  },

  /**
   * Task 8.4 — build and append a single task <li> to #todo-list.
   *
   * Creates:
   *   <li data-id="…">
   *     <input type="checkbox" [checked]>
   *     <span class="task-text [done]">…text…</span>
   *     <button class="icon-btn edit-btn">✏️</button>
   *     <button class="icon-btn delete-btn">🗑️</button>
   *   </li>
   *
   * Wires:
   *   checkbox change → TodoModule.toggleDone(id)
   *   Edit button click → TodoModule.startEdit(id)
   *   Delete button click → TodoModule.deleteTask(id)
   *
   * Validates: Requirements 8.1, 8.2, 8.3
   */
  renderItem(task) {
    const list = document.getElementById('todo-list');

    const li = document.createElement('li');
    li.dataset.id = task.id;
    if (task.done) li.classList.add('done');

    // Checkbox
    const checkbox = document.createElement('input');
    checkbox.type    = 'checkbox';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', `Mark "${task.text}" as done`);
    checkbox.addEventListener('change', () => TodoModule.toggleDone(task.id));

    // Task text span
    const span = document.createElement('span');
    span.className   = 'task-text';
    span.textContent = task.text;

    // Edit button
    const editBtn = document.createElement('button');
    editBtn.className   = 'todo-edit-btn';
    editBtn.textContent = '✏️';
    editBtn.setAttribute('aria-label', `Edit task: ${task.text}`);
    editBtn.addEventListener('click', () => TodoModule.startEdit(task.id));

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className   = 'todo-delete-btn';
    deleteBtn.textContent = '🗑️';
    deleteBtn.setAttribute('aria-label', `Delete task: ${task.text}`);
    deleteBtn.addEventListener('click', () => TodoModule.deleteTask(task.id));

    li.append(checkbox, span, editBtn, deleteBtn);
    list.appendChild(li);
  },

  /**
   * Task 8.5 — flip a task's done state, persist, and re-render.
   *
   * - Finds the task in TodoModule.tasks whose id matches the
   *   given id
   * - Flips its done boolean (false → true, true → false)
   * - Saves the updated tasks array to localStorage
   * - Calls renderAll() so the visual distinction (strikethrough)
   *   is applied or removed immediately
   *
   * Validates: Requirements 8.2, 8.3
   */
  toggleDone(id) {
    const task = TodoModule.tasks.find(t => t.id === id);
    if (!task) return;

    task.done = !task.done;
    Storage.save(KEYS.TODOS, TodoModule.tasks);
    TodoModule.renderAll();
  },

  /**
   * Task 8.6 — replace the task's <span class="task-text"> with a
   * pre-filled <input> and focus it for inline editing.
   *
   * Guards against double-firing confirmEdit: pressing Enter triggers
   * both a keydown and a subsequent blur. A `committed` flag ensures
   * confirmEdit is called only once per edit session — the first event
   * to fire sets the flag and subsequent events are ignored.
   *
   * - Finds the <li data-id="…"> for the given id
   * - Finds the <span class="task-text"> inside it
   * - Creates an <input> pre-filled with the task's current text
   * - Replaces the span with the input and focuses it
   * - keydown Enter → calls confirmEdit once, then blurs (which is ignored)
   * - blur          → calls confirmEdit if Enter has not already fired
   *
   * Validates: Requirements 7.1, 7.2
   */
  startEdit(id) {
    const li = document.querySelector(`#todo-list li[data-id="${id}"]`);
    if (!li) return;

    const span = li.querySelector('.task-text');
    if (!span) return;

    // Guard against opening an edit while one is already in progress
    // (e.g. if renderItem somehow calls startEdit on a re-render mid-edit).
    if (li.querySelector('input.task-edit-input')) return;

    const task = TodoModule.tasks.find(t => t.id === id);
    if (!task) return;

    const input = document.createElement('input');
    input.type      = 'text';
    input.value     = task.text;
    input.className = 'task-edit-input';
    input.setAttribute('aria-label', 'Edit task');

    span.replaceWith(input);
    input.focus();

    // Flag prevents both keydown-Enter and the ensuing blur from each
    // calling confirmEdit independently.
    let committed = false;

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        if (!committed) {
          committed = true;
          TodoModule.confirmEdit(id, input.value);
        }
        input.blur(); // triggers blur, which is now safely ignored
      }
    });

    input.addEventListener('blur', () => {
      if (!committed) {
        committed = true;
        TodoModule.confirmEdit(id, input.value);
      }
    });
  },

  /**
   * Task 8.8 — remove a task by id, persist the updated list, and re-render.
   *
   * - Filters out the task whose id matches the given id
   * - Saves the resulting array to localStorage under DASHBOARD_TODOS
   * - Calls renderAll() so the deleted task disappears from the UI immediately
   *
   * Validates: Requirements 9.1, 9.2
   */
  deleteTask(id) {
    TodoModule.tasks = TodoModule.tasks.filter(t => t.id !== id);
    Storage.save(KEYS.TODOS, TodoModule.tasks);
    TodoModule.renderAll();
  },

  /**
   * Task 8.4 — finalise an inline edit, persisting or discarding it.
   *
   * - Trims newText
   * - If empty: finds the <input class="task-edit-input"> inside the
   *   task's <li> and replaces it with a <span class="task-text">
   *   containing the original task text (discard the edit)
   * - Otherwise: updates task.text in the tasks array, saves to
   *   localStorage, and calls renderAll() to re-render the list
   *
   * Validates: Requirements 7.3, 7.4
   */
  confirmEdit(id, newText) {
    const trimmed = newText.trim();
    const task = TodoModule.tasks.find(t => t.id === id);
    if (!task) return;

    if (trimmed === '') {
      // Discard — replace the <input> with a span showing the original text
      const li = document.querySelector(`#todo-list li[data-id="${id}"]`);
      if (li) {
        const input = li.querySelector('input.task-edit-input');
        if (input) {
          const span = document.createElement('span');
          span.className   = 'task-text';
          span.textContent = task.text;
          if (task.done) span.classList.add('done');
          input.replaceWith(span);
        }
      }
      return;
    }

    // Persist the new text and re-render
    task.text = trimmed;
    Storage.save(KEYS.TODOS, TodoModule.tasks);
    TodoModule.renderAll();
  },
};

/* ── QuickLinksModule ───────────────────────────────────────── */
const QuickLinksModule = {
  /** In-memory links array; kept in sync with localStorage. */
  links: [],

  /**
   * Task 9.1 — initialise Quick Links on page load.
   *
   * - Reads DASHBOARD_LINKS from localStorage (default [])
   * - Calls renderAll() to display any persisted links
   * - Wires the add-link form: clicking #links-add-btn or pressing
   *   Enter in either input field calls QuickLinksModule.addLink(label, url)
   *
   * Validates: Requirements 10.1, 10.6
   */
  init() {
    QuickLinksModule.links = Storage.load(KEYS.LINKS, []);
    QuickLinksModule.renderAll();

    const labelInput = document.getElementById('links-label-input');
    const urlInput   = document.getElementById('links-url-input');
    const addBtn     = document.getElementById('links-add-btn');

    addBtn.addEventListener('click', () => {
      QuickLinksModule.addLink(labelInput.value, urlInput.value);
      labelInput.value = '';
      urlInput.value   = '';
    });

    // Allow submitting by pressing Enter from either input field
    [labelInput, urlInput].forEach(input => {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          QuickLinksModule.addLink(labelInput.value, urlInput.value);
          labelInput.value = '';
          urlInput.value   = '';
        }
      });
    });
  },

  /**
   * Task 9.2 — add a new Quick Link.
   *
   * - Trims both label and url; if either is empty show
   *   #links-error-msg and return without adding
   * - Otherwise: pushes { id, label, url }, saves to localStorage,
   *   hides any prior error, and calls renderAll()
   *
   * Validates: Requirements 10.1, 10.2, 10.7
   */
  addLink(label, url) {
    const trimmedLabel = label.trim();
    const trimmedUrl   = url.trim();
    const errorMsg     = document.getElementById('links-error-msg');

    if (trimmedLabel === '' || trimmedUrl === '') {
      errorMsg.classList.remove('hidden');
      return;
    }

    errorMsg.classList.add('hidden');

    const link = {
      id:    (typeof crypto !== 'undefined' && crypto.randomUUID)
               ? crypto.randomUUID()
               : Date.now().toString(),
      label: trimmedLabel,
      url:   trimmedUrl,
    };

    QuickLinksModule.links.push(link);
    Storage.save(KEYS.LINKS, QuickLinksModule.links);
    QuickLinksModule.renderAll();
  },

  /**
   * Task 9.3 — re-render the full links list.
   *
   * Clears #links-container and calls renderLink(link) for every
   * link in QuickLinksModule.links.
   *
   * Validates: Requirement 10.6
   */
  renderAll() {
    const container = document.getElementById('links-container');
    container.innerHTML = '';
    QuickLinksModule.links.forEach(link => QuickLinksModule.renderLink(link));
  },

  /**
   * Task 9.4 — build and append a single link entry to #links-container.
   *
   * Creates:
   *   <div class="link-item">
   *     <a href="link.url" target="_blank" rel="noopener noreferrer">link.label</a>
   *     <button class="icon-btn delete-btn">🗑️</button>
   *   </div>
   *
   * Wires Delete button click → QuickLinksModule.deleteLink(id)
   *
   * Validates: Requirements 10.3, 10.4
   */
  renderLink(link) {
    const container = document.getElementById('links-container');

    const div = document.createElement('div');
    div.className   = 'link-card';
    div.dataset.id  = link.id;

    const a = document.createElement('a');
    a.href        = link.url;
    a.target      = '_blank';
    a.rel         = 'noopener noreferrer';
    a.textContent = link.label;

    const deleteBtn = document.createElement('button');
    deleteBtn.className   = 'link-delete-btn';
    deleteBtn.textContent = '✕';
    deleteBtn.setAttribute('aria-label', `Delete link: ${link.label}`);
    deleteBtn.addEventListener('click', () => QuickLinksModule.deleteLink(link.id));

    div.append(a, deleteBtn);
    container.appendChild(div);
  },

  /**
   * Task 9.5 — remove a link by id, persist the updated list, and re-render.
   *
   * Validates: Requirements 10.4, 10.5
   */
  deleteLink(id) {
    QuickLinksModule.links = QuickLinksModule.links.filter(l => l.id !== id);
    Storage.save(KEYS.LINKS, QuickLinksModule.links);
    QuickLinksModule.renderAll();
  },
};

/* ── App bootstrap ──────────────────────────────────────────── */

/**
 * App.init() — entry point called on DOMContentLoaded.
 *
 * ThemeModule runs first so the correct theme is applied to <body>
 * before any other module renders content, preventing a flash of
 * the wrong theme on load.
 *
 * Validates: Requirements 11.4, 12.3
 */
const App = {
  init() {
    ThemeModule.init();
    ClockModule.init();
    GreetingModule.init();
    TimerModule.init();
    TodoModule.init();
    QuickLinksModule.init();
  },
};

document.addEventListener('DOMContentLoaded', () => App.init());
