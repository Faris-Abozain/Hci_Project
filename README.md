# Campus Flow — `omar` Branch (Frontend Part 3)

This branch contains **Frontend Part 3** of **Campus Flow**, owned by **Omar**: the **Tasks module** (`TasksPage`, `TaskDetailsPage`, and task components), **Profile & Settings module** (`ProfilePage` and profile components), date/task calculation utilities, and the **Puppeteer E2E regression suite**.

---

## 1. Scope of This Branch

The `omar` branch is responsible for:
1. Building the Tasks workflow (`/tasks` and `/tasks/:id`) with full CRUD, inline status updates, multi-criteria filtering, sorting, and URL-synced query parameters.
2. Building the Profile & Settings workflow (`/profile`) with student information editing (`PATCH /profile/1`), avatar color selection, and persistent Light/Dark theme selection.
3. Providing the shared `useTaskStatusUpdate` hook for optimistic status updates with toast feedback and rollback.
4. Providing all date-handling and task statistics/filtering/sorting pure functions (`dateHelpers.js`, `taskHelpers.js`).
5. Providing the optional headless-Chrome Puppeteer E2E verification suite (`tests/e2e.mjs`).

---

## 2. Files Included in `omar`

```text
├── .gitignore                               # Git ignore rules (excludes tests/screenshots/)
├── eslint.config.js                         # ESLint 9 flat configuration
├── package.json                             # Dependencies & scripts
├── package-lock.json                        # Locked dependency tree
├── tests/
│   └── e2e.mjs                              # Optional Puppeteer E2E regression script
└── src/
    ├── components/
    │   ├── tasks/
    │   │   ├── StatusSelect.jsx             # Inline status dropdown (`todo` / `in_progress` / `completed`)
    │   │   ├── TaskFilters.jsx              # Search input + status/priority/course filters + sort + clear
    │   │   ├── TaskFormModal.jsx            # Add / Edit task modal with validation & autofocus
    │   │   ├── TaskItem.jsx                 # Task row with priority stripe, badges, due cue, actions
    │   │   └── TaskListSkeleton.jsx         # Loading skeleton rows for the tasks list
    │   └── profile/
    │       ├── AvatarColorPicker.jsx        # Color swatch selector for student avatar
    │       ├── ProfileCard.jsx              # Student summary card with avatar & overall stats
    │       ├── ProfileForm.jsx              # Editable personal info form (dirty check + validation)
    │       └── ThemeSelector.jsx            # Light / Dark theme picker persisted to browser & API
    ├── hooks/
    │   └── useTaskStatusUpdate.js           # Optimistic status mutation + toast + busyId guard
    ├── pages/
    │   ├── TasksPage.jsx                    # Tasks directory (`/tasks`) with URL-driven filters
    │   ├── TaskDetailsPage.jsx              # Dynamic task details (`/tasks/:id`) + status switcher
    │   └── ProfilePage.jsx                  # Student profile & settings (`/profile`)
    └── utils/
        ├── dateHelpers.js                   # Timezone-safe YYYY-MM-DD parsing, formatting & due cues
        └── taskHelpers.js                   # Stats, per-course stats, filtering, sorting, recent/upcoming
```

---

## 3. Detailed Module Breakdown

### Tasks Components & Pages (`src/components/tasks/`, `src/pages/`)
- **`TasksPage.jsx`** (`/tasks`):
  - Uses `useSearchParams` as the single source of truth for `q`, `status`, `priority`, `course`, and `sort` (falling back to defaults for unknown values so filters survive reloads and browser Back/Forward).
  - Applies `filterTasks` and `sortTasks` via `useMemo`, handles loading skeletons, `ErrorState` retry, empty states ("no tasks yet" vs "no tasks matching filters" with **Clear filters**), `TaskFormModal`, and `ConfirmDialog` for safe deletion.
- **`TaskDetailsPage.jsx`** (`/tasks/:id`):
  - Displays title, status & priority badges, description, a 3-option segmented status switcher (`To Do` / `In Progress` / `Completed`), due-date metadata, `createdAt` / `updatedAt` timestamps, linked course summary card with progress, edit modal, and delete confirmation (redirecting to `/tasks`), plus a "Task not found" state for invalid IDs.
- **`TaskItem.jsx`**: Task list row with priority color stripe, clickable link to `/tasks/:id`, course chip, due-date cue (`getDueMeta`), inline `StatusSelect`, and Edit/Delete actions.
- **`TaskFilters.jsx`**: Combinable search bar, status filter, priority filter, course filter, 6 sort options, active result count, and **Clear filters** action.
- **`TaskFormModal.jsx`**: Add / Edit task modal supporting `defaultCourseId` (used when creating a task from a course page), notice state when no courses exist yet, `validateTask` error messages, and `initialFocusRef` autofocus on the title field.
- **`StatusSelect.jsx`** & **`TaskListSkeleton.jsx`**: Accessible inline status selector and list loading skeleton.

### Profile Components & Page (`src/components/profile/`, `src/pages/ProfilePage.jsx`)
- **`ProfilePage.jsx`** (`/profile`): Composes `ProfileCard`, `ProfileForm`, and `ThemeSelector`, along with skeleton loading and error retry states.
- **`ProfileCard.jsx`**: Displays student avatar, name, email, university, major, academic year, and overall task/course stats.
- **`ProfileForm.jsx`**: Prefilled form for `name`, `email`, `university`, `major`, `year`, `bio`, and `AvatarColorPicker`. Tracks dirty state (Save button stays disabled until changes are made), validates via `validateProfile`, and saves via `PATCH /profile/1`.
- **`ThemeSelector.jsx`** & **`AvatarColorPicker.jsx`**: Interactive Light/Dark theme switcher (updates `ThemeContext` immediately and persists `theme` to the API profile) and avatar palette selector.

### Hooks & Pure Utilities (`src/hooks/useTaskStatusUpdate.js`, `src/utils/`)
- **`useTaskStatusUpdate.js`**:
  - Exposes `{ busyId, changeStatus }`. Triggers optimistic `updateTaskStatus(task.id, status)` from `AppDataContext`, shows a success toast, or rolls back with an error toast on failure while preventing duplicate clicks via `busyId`.
- **`dateHelpers.js`**:
  - Exports `startOfDay`, `parseDateOnly` (timezone-safe local parsing of `"YYYY-MM-DD"` strings), `toDateInputValue`, `addDays`, `daysUntil`, `formatDate`, `formatLongDate`, `formatDateTime`, `formatRelativeTime`, `formatMonthShort`, `getTodayLabel`, and `getDueMeta`.
- **`taskHelpers.js`**:
  - Exports `normalizeText`, `computeStats`, `getCourseStats`, `getTasksByCourse`, `filterTasks`, `sortTasks`, `getUpcomingTasks`, `getRecentlyUpdatedTasks`, `sortCoursesByName`, and `countActiveFilters`.

### End-to-End Verification Script (`tests/e2e.mjs`)
- Standalone Node.js + Puppeteer regression suite (optional; Puppeteer is not bundled in `package.json`).
- Exercises routes, dashboard KPIs & Recharts donut, theme persistence, course/task CRUD, URL query filters & sort orders, inline status updates, portal modal/dialog focus trapping & Escape handling, profile updates, notifications, 404s, API outage recovery, and `390x844` mobile layout responsiveness.
- Run manually against running `npm run api` and `npm run preview` servers:
  ```bash
  npm i -D puppeteer
  cp db.seed.json db.json
  npm run api &
  npm run build && npm run preview &
  node tests/e2e.mjs
  cp db.seed.json db.json
  ```
