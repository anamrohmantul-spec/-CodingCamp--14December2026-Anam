# Requirements Document

## Introduction

The Todo List Life Dashboard is a client-side web application built with HTML, CSS, and vanilla JavaScript. It serves as a personal productivity hub that combines a live clock and greeting, a customizable Pomodoro focus timer, a full-featured to-do list, and a quick-links launcher. All user data is persisted in the browser's Local Storage so the dashboard is always ready without any backend or setup. The application supports light and dark themes and allows users to personalize their greeting name.

## Glossary

| Term | Definition |
|------|------------|
| **Dashboard** | The single-page web application described by this document |
| **Greeting Section** | The area that displays the user's name, current time, and time-based greeting |
| **Focus Timer** | The configurable countdown timer based on the Pomodoro technique |
| **Pomodoro** | A time-management method using focused work intervals |
| **To-Do List** | The section where tasks are created, edited, completed, and deleted |
| **Task** | A single item in the To-Do List with a text label and a completion state |
| **Quick Links** | User-defined shortcut buttons that open external URLs |
| **Local Storage** | The browser's `localStorage` API used for all client-side persistence |
| **Theme** | The visual color scheme of the Dashboard (light or dark) |
| **Greeting Name** | The user's preferred display name shown in the greeting |

---

## Requirements

### Requirement 1: Live Clock and Date Display

**User Story:** As a user, I want to see the current time and date at all times so that I am always aware of the moment without switching to another app.

#### Acceptance Criteria

1.1 THE Dashboard SHALL display the current time updated every second in HH:MM:SS format.

1.2 THE Dashboard SHALL display the current date including the weekday name, day, month, and full year.

---

### Requirement 2: Time-Based Greeting

**User Story:** As a user, I want to see a personalized greeting that reflects the time of day so that the dashboard feels welcoming and contextual.

#### Acceptance Criteria

2.1 WHEN the current hour is between 05:00 and 11:59, THE Dashboard SHALL display the greeting "Good Morning".

2.2 WHEN the current hour is between 12:00 and 17:59, THE Dashboard SHALL display the greeting "Good Afternoon".

2.3 WHEN the current hour is between 18:00 and 20:59, THE Dashboard SHALL display the greeting "Good Evening".

2.4 WHEN the current hour is between 21:00 and 04:59, THE Dashboard SHALL display the greeting "Good Night".

2.5 THE Dashboard SHALL append the Greeting Name to the time-based greeting text (e.g., "Good Morning, Alex").

---

### Requirement 3: Custom Greeting Name

**User Story:** As a user, I want to set and save my own name so that the greeting always addresses me personally.

#### Acceptance Criteria

3.1 THE Dashboard SHALL provide an editable field for the user to enter their Greeting Name.

3.2 WHEN the user saves a Greeting Name, THE Dashboard SHALL persist the value in Local Storage.

3.3 WHEN the Dashboard loads, THE Dashboard SHALL restore the Greeting Name from Local Storage and display it in the greeting.

3.4 IF no Greeting Name has been saved, THE Dashboard SHALL display a default placeholder name (e.g., "Friend").

---

### Requirement 4: Focus Timer

**User Story:** As a user, I want a countdown timer I can start, stop, and reset so that I can manage focused work sessions.

#### Acceptance Criteria

4.1 THE Dashboard SHALL display a countdown timer initialized to the saved Pomodoro duration.

4.2 WHEN the user clicks Start, THE Dashboard SHALL begin counting down the timer once per second.

4.3 WHEN the user clicks Stop, THE Dashboard SHALL pause the countdown without resetting it.

4.4 WHEN the user clicks Reset, THE Dashboard SHALL restore the timer to the saved Pomodoro duration.

4.5 WHEN the timer reaches 00:00, THE Dashboard SHALL stop automatically and notify the user (e.g., via a browser alert or visible message).

---

### Requirement 5: Custom Pomodoro Duration

**User Story:** As a user, I want to set my own timer duration in minutes so that I can adapt the focus session length to my workflow.

#### Acceptance Criteria

5.1 THE Dashboard SHALL provide an input field for the user to enter a custom Pomodoro duration in minutes.

5.2 IF the user enters a value that is not a positive integer, THEN THE Dashboard SHALL reject the input and display a validation error message.

5.3 WHEN the user saves a valid Pomodoro duration, THE Dashboard SHALL persist the value in Local Storage.

5.4 WHEN the Dashboard loads, THE Dashboard SHALL restore the Pomodoro duration from Local Storage and initialize the Focus Timer to that value.

5.5 IF no Pomodoro duration has been saved, THE Dashboard SHALL default the Focus Timer to 25 minutes.

---

### Requirement 6: To-Do List Add Tasks

**User Story:** As a user, I want to add tasks to my list so that I can track what I need to do.

#### Acceptance Criteria

6.1 THE Dashboard SHALL provide a text input and a submit action to add a new Task.

6.2 WHEN the user submits a new Task, THE Dashboard SHALL append it to the To-Do List and save the updated list to Local Storage.

6.3 IF the user submits an empty task input, THEN THE Dashboard SHALL reject it and not add a Task.

6.4 WHEN the Dashboard loads, THE Dashboard SHALL restore all saved Tasks from Local Storage.

---

### Requirement 7: To-Do List Edit Tasks

**User Story:** As a user, I want to edit an existing task so that I can correct or update its description.

#### Acceptance Criteria

7.1 THE Dashboard SHALL provide an edit action for each Task in the To-Do List.

7.2 WHEN the user triggers the edit action, THE Dashboard SHALL allow inline editing of the Task text.

7.3 WHEN the user confirms the edit, THE Dashboard SHALL update the Task text and persist the change to Local Storage.

7.4 IF the user confirms an edit with empty text, THEN THE Dashboard SHALL discard the edit and restore the original Task text.

---

### Requirement 8: To-Do List Complete Tasks

**User Story:** As a user, I want to mark tasks as done so that I can track my progress.

#### Acceptance Criteria

8.1 THE Dashboard SHALL provide a checkbox or toggle for each Task to mark it as complete or incomplete.

8.2 WHEN the user marks a Task as complete, THE Dashboard SHALL apply a visual distinction (e.g., strikethrough) and save the updated state to Local Storage.

8.3 WHEN the user marks a complete Task as incomplete, THE Dashboard SHALL remove the visual distinction and save the updated state to Local Storage.

---

### Requirement 9: To-Do List Delete Tasks

**User Story:** As a user, I want to delete tasks I no longer need so that my list stays clean and relevant.

#### Acceptance Criteria

9.1 THE Dashboard SHALL provide a delete action for each Task.

9.2 WHEN the user triggers the delete action, THE Dashboard SHALL remove the Task from the list and save the updated list to Local Storage.

---

### Requirement 10: Quick Links

**User Story:** As a user, I want to save and launch favorite website shortcuts from the dashboard so that I can navigate quickly without typing URLs.

#### Acceptance Criteria

10.1 THE Dashboard SHALL allow users to add a Quick Link by entering a label and a URL.

10.2 WHEN the user saves a Quick Link, THE Dashboard SHALL display it as a clickable button and persist it to Local Storage.

10.3 WHEN the user clicks a Quick Link button, THE Dashboard SHALL open the URL in a new browser tab.

10.4 THE Dashboard SHALL provide a delete action for each Quick Link.

10.5 WHEN the user deletes a Quick Link, THE Dashboard SHALL remove the button and update Local Storage.

10.6 WHEN the Dashboard loads, THE Dashboard SHALL restore all saved Quick Links from Local Storage.

10.7 IF the user submits a Quick Link with an empty label or empty URL, THEN THE Dashboard SHALL reject the input and not add the link.

---

### Requirement 11: Light and Dark Theme

**User Story:** As a user, I want to toggle between a light and dark visual theme so that I can use the dashboard comfortably in any lighting condition.

#### Acceptance Criteria

11.1 THE Dashboard SHALL provide a toggle button to switch between the light and dark Theme.

11.2 WHEN the user toggles the Theme, THE Dashboard SHALL apply the selected Theme immediately across all sections.

11.3 WHEN the user toggles the Theme, THE Dashboard SHALL persist the preference in Local Storage.

11.4 WHEN the Dashboard loads, THE Dashboard SHALL restore the saved Theme preference from Local Storage and apply it before rendering content.

11.5 IF no Theme preference has been saved, THE Dashboard SHALL default to the light Theme.

---

### Requirement 12: Data Persistence and File Structure

**User Story:** As a user and developer, I want the application to follow strict file and storage constraints so that it stays maintainable and works without any server.

#### Acceptance Criteria

12.1 THE Dashboard SHALL be implemented using exactly one HTML file, one CSS file located inside a `css/` folder, and one JavaScript file located inside a `js/` folder.

12.2 THE Dashboard SHALL store all persistent data exclusively in the browser's Local Storage API with no backend server.

12.3 THE Dashboard SHALL function correctly as a standalone file opened directly in a modern browser (Chrome, Firefox, Edge, Safari) without a build step or server.

12.4 THE Dashboard SHALL load and render completely with no perceptible lag on modern hardware.
