# Campus Flow – Student Productivity Platform

A complete React.js course project: a modern, responsive student dashboard for organizing university courses, managing academic tasks, tracking deadlines and monitoring progress — built with **React 18 + Vite**, **React Router**, **Context API**, **Axios** and a local **JSON Server** REST API.

> 6 views · full CRUD for courses & tasks · search / filter / sort · profile & theme settings · portal-based confirm dialog · `useRef` autofocus · loading, error & empty states everywhere.

---

## Repository Branches & Team Division

This repository is organized into dedicated **Backend** and **Frontend** branches, all integrated into `main`:

| Branch | Owner / Role | Scope & Owned Files |
| --- | --- | --- |
| **`main`** | Integration | Complete, runnable Campus Flow application merging `backend`, `faris`, `ahmed`, and `omar`. |
| **`backend`** | Backend & API Layer | JSON Server database (`db.json`, `db.seed.json`), proxy & environment config (`vite.config.js`, `.env.example`), central Axios instance & REST services (`src/services/api.js`, `coursesService.js`, `tasksService.js`, `profileService.js`), global data context (`src/context/AppDataContext.jsx`, `src/hooks/useAppData.js`), constants & validation (`src/utils/constants.js`, `src/utils/validation.js`). |
| **`faris`** | Frontend Part 1 — Core Shell, Layout, Styling & Dashboard | App entry & routing (`index.html`, `public/*`, `src/main.jsx`, `src/App.jsx`), full CSS design system & themes (`src/styles/*`), theme & toast contexts (`ThemeContext.jsx`, `ToastContext.jsx`), app layout & notifications (`src/components/layout/*`, `src/utils/notificationHelpers.js`), Dashboard widgets & pages (`src/components/dashboard/*`, `DashboardPage.jsx`, `NotFoundPage.jsx`), and UI hooks (`useTheme.js`, `useToast.js`, `useClickOutside.js`, `useDocumentTitle.js`). |
| **`ahmed`** | Frontend Part 2 — Shared UI Components & Courses Module | Complete reusable UI component kit (`src/components/common/*`: `Avatar`, `Badge`, `Breadcrumbs`, `Button`, `ConfirmDialog`, `EmptyState`, `ErrorState`, `Field`, `IconButton`, `Modal`, `PageHeader`, `PriorityBadge`, `ProgressBar`, `Skeleton`, `Spinner`, `StatusBadge`), Courses UI & modal (`src/components/courses/*`), Courses pages (`CoursesPage.jsx`, `CourseDetailsPage.jsx`), and formatting helpers (`src/utils/format.js`). |
| **`omar`** | Frontend Part 3 — Tasks, Profile & Settings, and E2E Tests | Tasks UI & filters (`src/components/tasks/*`), Profile & theme settings UI (`src/components/profile/*`), Tasks & Profile pages (`TasksPage.jsx`, `TaskDetailsPage.jsx`, `ProfilePage.jsx`), status update hook (`src/hooks/useTaskStatusUpdate.js`), date & task helpers (`src/utils/dateHelpers.js`, `src/utils/taskHelpers.js`), and Puppeteer E2E regression suite (`tests/e2e.mjs`). |

### Detailed Branch Breakdown

- **`backend`** — Provides the REST API powered by `json-server` on port `4000`, the seeded dataset (`db.seed.json` / `db.json`), Vite's `/api` proxy configuration, normalized Axios error handling (`ApiError`), resource service modules (`coursesService`, `tasksService`, `profileService`), `AppDataContext` (initial `Promise.all` fetch, optimistic updates, cascade course-task deletion), and form/entity validation rules.
- **`faris`** — Owns the visual foundation and navigation shell: CSS tokens (light/dark themes, self-hosted Inter font), responsive sidebar & mobile drawer, sticky topbar with `/` search shortcut and notification bell, `ThemeProvider` / `ToastProvider`, router configuration, `DashboardPage` (KPI cards, Recharts donut chart, upcoming deadlines, recent tasks, quick actions), and `NotFoundPage`.
- **`ahmed`** — Owns the 16 shared UI primitives in `src/components/common/` (including portal-based `Modal` and `ConfirmDialog` with focus trapping and `useRef` autofocus) plus the entire Courses feature (`CoursesPage`, `CourseDetailsPage`, `CourseCard`, `CourseCardSkeleton`, `CourseFormModal`, and `format.js` helpers).
- **`omar`** — Owns the Tasks workflow (`TasksPage` with URL-synced search/filter/sort, `TaskDetailsPage` with segmented status switcher, `TaskFilters`, `TaskItem`, `TaskFormModal`, `StatusSelect`, `useTaskStatusUpdate`), the Profile & Settings module (`ProfilePage`, `ProfileCard`, `ProfileForm`, `AvatarColorPicker`, `ThemeSelector`), `dateHelpers.js` / `taskHelpers.js`, and the headless Chrome E2E verification script (`tests/e2e.mjs`).

---

## 1. Features

| Area | What you can do |
| --- | --- |
| **Dashboard** (`/dashboard`) | Time-aware greeting hero, live KPI cards (total courses, total tasks, completed, pending), Recharts donut of tasks by status (To Do / In Progress / Completed), upcoming deadlines, recently updated tasks, quick actions (Add Course, Add Task, View All Tasks). Every number is derived from the API data through `useMemo`. |
| **Courses** (`/courses`) | Grid of course cards with monogram, code, instructor, description, task counts and progress bar. Search courses, add, edit, delete (with confirmation and cascade note), open a course. |
| **Course details** (`/courses/:id`) | Course information, task statistics, progress bar, list of the course's tasks (status can be changed inline), **Add Task** button with the course preselected, edit / delete the course. Friendly "Course not found" state for bad ids. |
| **Tasks** (`/tasks`) | Full task list with priority stripes, badges, due-date cues, course chips. Add, edit, delete, **change status inline** from any row. Search by title + filter by status / priority / course + six sort options, all combinable. "Clear filters" resets everything. Filters live in the URL, so they survive reloads and work with the Back button. |
| **Task details** (`/tasks/:id`) | Title, status & priority badges, description, **segmented status switcher** (To Do / In Progress / Completed), due date, created / updated timestamps, linked course card with progress, edit and delete actions. |
| **Profile & Settings** (`/profile`) | Profile summary card, editable personal information (name, email, university, major, academic year, bio, avatar colour) saved with `PATCH /profile/1`, and a Light / Dark theme picker that applies instantly and is stored in the browser **and** on the API profile. |
| **Not found** (`*`) | Styled 404 page with navigation back to the dashboard or tasks. |
| **Layout** | Collapsible desktop sidebar (icon rail, state remembered), off-canvas mobile drawer with backdrop, sticky topbar with breadcrumb title, live task search (`/` keyboard shortcut), notification bell, theme toggle, user chip. |
| **UX** | Toast notifications (success / error), skeleton loading states, error states with retry, empty states with helpful actions, inline form validation, disabled buttons while submitting, focus-visible rings, `prefers-reduced-motion` support, page enter transition. |

### Bonus requirements

- **React Portals** — `Modal`, `ConfirmDialog` and the toast viewport are rendered with `createPortal(…, document.body)`. `ConfirmDialog` is reused for *Delete course*, *Delete task* (list, course page and details page) and never uses `window.confirm()`. It has a dimmed/blurred overlay, smooth open/close animation (200 ms exit transition), Escape + overlay-click to cancel, a Tab focus trap, and focus starts on **Cancel**.
- **`useRef` autofocus** — the first relevant input is focused automatically when the Add Course form, Add Task form and both edit modals open (`initialFocusRef` on `Modal` points to refs created in the forms). `useRef` is also used for focus restoration, the topbar search shortcut, notification outside-clicks, toast timers and optimistic-update rollback.

---

## 2. Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 18 (functional components + hooks), plain JavaScript (`.jsx`) |
| Build tool | Vite 5 (`@vitejs/plugin-react`) |
| Routing | React Router DOM 6 (`BrowserRouter`, nested layout route, dynamic `:id` routes) |
| State | React Context API (`AppDataContext`, `ThemeContext`, `ToastContext`) |
| HTTP | Axios (one central instance + per-resource service modules) |
| Icons | `lucide-react` |
| Charts | `recharts` (donut chart on the dashboard) |
| Styling | Organised standard CSS with design tokens (`src/styles/*.css`), custom properties for light/dark themes, self-hosted Inter font |
| Mock backend | `json-server` 0.17 (REST, persists to `db.json`) |
| Dev tooling | ESLint 9 (flat config), `concurrently`, Node's built-in test-free tooling |

No UI kit, no CSS framework, no TypeScript, no Redux — only the libraries listed above.

---

## 3. Getting started

**Prerequisites:** Node.js 18 or newer (tested on Node 22) and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start the mock REST API (port 4000) and the React app (port 5173) together
npm start
```

Open **http://localhost:5173**. The API runs at **http://localhost:4000** and `db.json` already contains 6 courses, 15 tasks and a student profile.

Prefer two terminals? Run each process on its own:

```bash
npm run api      # terminal 1 → json-server --watch db.json --port 4000
npm run dev      # terminal 2 → vite (http://localhost:5173)
```

### Scripts

| Script | What it does |
| --- | --- |
| `npm start` | Runs `api` + `dev` together with `concurrently` (one command to see the whole app). |
| `npm run dev` | Vite dev server on `http://localhost:5173` (proxies `/api` → `http://localhost:4000`). |
| `npm run api` | JSON Server on `http://localhost:4000`, watching `db.json`. |
| `npm run build` | Production build into `dist/`. |
| `npm run preview` | Serves `dist/` on `http://localhost:4173` — the `/api` proxy is configured for preview too, so the production build works with one command (API still needs to be running). |
| `npm run lint` | ESLint over the whole project. |

### Resetting the sample data

JSON Server writes every change straight into `db.json`. To restore the original seed data:

```bash
cp db.seed.json db.json
```

(`db.seed.json` is an identical copy of the initial database kept for exactly this purpose. The server reloads automatically when the file changes.)

---

## 4. API configuration

### How requests flow

```
Browser → Axios (baseURL: "/api") → Vite dev/preview server → proxy → http://localhost:4000
             e.g. GET /api/tasks                        → GET http://localhost:4000/tasks
```

- `src/services/api.js` creates the single Axios instance. Base URL = `import.meta.env.VITE_API_URL || '/api'`; timeout 12 s; a response interceptor converts every failure into a friendly `ApiError` (network down, timeout, 404, 409, 5xx…).
- `vite.config.js` proxies `/api/*` to `VITE_API_TARGET || http://localhost:4000` (dev **and** preview), stripping the `/api` prefix. That means the app code never hard-codes a host and works behind any origin.
- **Pointing at another backend:** create `.env.local` with `VITE_API_URL=http://localhost:4000` (or your deployed REST URL) and optionally `VITE_API_TARGET=…` for the proxy. See `.env.example`.
- All HTTP calls live in `src/services/` (`coursesService.js`, `tasksService.js`, `profileService.js`). Components never call Axios directly — they call `AppDataContext` actions, which call the services.

### Endpoints used

| Resource | Method & path | Used for |
| --- | --- | --- |
| Courses | `GET /courses` | Initial load, list |
| | `POST /courses` | Add course |
| | `PATCH /courses/:id` | Edit course |
| | `DELETE /courses/:id` | Delete course |
| Tasks | `GET /tasks` | Initial load, list |
| | `GET /tasks?courseId=:id` | Helper in `tasksService.getTasksByCourse` (server-side filter) |
| | `POST /tasks` | Add task |
| | `PATCH /tasks/:id` | Edit task |
| | `PATCH /tasks/:id` `{ status, updatedAt }` | Inline / details status update |
| | `DELETE /tasks/:id` | Delete task |
| Profile | `GET /profile/1` | Load profile (recreated from defaults if 404) |
| | `PATCH /profile/1` | Update name, email, university, major, year, bio, avatar colour, theme |

**Deleting a course cascades to its tasks.** `AppDataContext.deleteCourse` first deletes every task whose `courseId` matches, then the course itself; if one request fails half-way it reloads everything from the API so the UI never drifts from the server. The confirm dialog tells the user exactly how many tasks will be removed.

### Data model (`db.json`)

```jsonc
// courses[]
{ "id": 1, "name": "Data Structures & Algorithms", "code": "CS201",
  "instructor": "Dr. Sarah Mitchell", "description": "…", "createdAt": "2026-09-02T09:00:00.000Z" }

// tasks[]  (dueDate is a plain "YYYY-MM-DD" string – timezone-safe)
{ "id": 1, "title": "Lab 7 – Binary Search Trees", "description": "…", "courseId": 1,
  "dueDate": "2026-12-14", "priority": "high", "status": "in_progress",
  "createdAt": "2026-12-08T10:15:00.000Z", "updatedAt": "2026-12-17T18:20:00.000Z" }

// profile[]  (single record, id = 1)
{ "id": 1, "name": "Omar Khaled", "email": "omar.khaled@campusflow.app",
  "university": "Cairo University", "major": "Computer Science", "year": "3rd Year",
  "bio": "…", "avatarColor": "indigo", "theme": "light", "joinedAt": "2026-09-01T08:00:00.000Z" }
```

Enumerations: `priority` ∈ `low | medium | high` · `status` ∈ `todo | in_progress | completed`.

### Sample data

- **6 courses:** Data Structures & Algorithms (CS201), Database Systems (CS305), Web Development (CS310), Artificial Intelligence (CS401), Software Engineering (SE300), Computer Networks (CS330).
- **15 tasks:** a deliberate mix of the three statuses (6 To Do, 5 In Progress, 4 Completed), all three priorities, due dates in the past (overdue), today/tomorrow and later — enough to exercise every dashboard statistic, filter combination, sort order and the notification bell.

> The seed dates are centred around **December 2026**. If you open the project much later, every incomplete task will simply show as overdue — edit a few `dueDate` values in `db.json` or add fresh tasks for a nicer demo.

---

## 5. Routes

| Path | Page | Notes |
| --- | --- | --- |
| `/` | → redirect | `Navigate` to `/dashboard` |
| `/dashboard` | `DashboardPage` | |
| `/courses` | `CoursesPage` | |
| `/courses/:id` | `CourseDetailsPage` | dynamic; refresh-safe |
| `/tasks` | `TasksPage` | filters stored in query string, e.g. `/tasks?q=lab&status=todo&priority=high&course=1&sort=dueDate-asc` |
| `/tasks/:id` | `TaskDetailsPage` | dynamic; refresh-safe |
| `/profile` | `ProfilePage` | |
| `*` | `NotFoundPage` | inside the app layout, so navigation stays available |

All routes are nested under one layout route (`AppLayout`) that renders the sidebar, topbar and an `<Outlet />`. Vite's dev/preview server falls back to `index.html` for unknown paths. For static hosting, `public/_redirects` contains the Netlify-style SPA fallback (`/* /index.html 200`); on other hosts configure an equivalent rewrite so deep links such as `/tasks/5` also work on refresh.

---

## 6. Project structure

```
campus-flow/
├── db.json                      # JSON Server database (live data)
├── db.seed.json                 # pristine copy of the seed data (for resetting)
├── index.html                   # Vite entry (pre-paint theme script, Inter font via CSS)
├── vite.config.js               # React plugin, "@" alias, /api proxy for dev + preview
├── eslint.config.js             # ESLint 9 flat config
├── .env.example                 # VITE_API_URL / VITE_API_TARGET documentation
├── public/
│   ├── favicon.svg
│   ├── _redirects               # SPA fallback for static hosts
│   └── fonts/                   # self-hosted Inter (latin + latin-ext woff2)
├── tests/
│   └── e2e.mjs                  # optional Puppeteer regression script (see §9)
└── src/
    ├── main.jsx                 # createRoot + BrowserRouter + global CSS
    ├── App.jsx                  # providers + route table
    ├── assets/                  # (reserved for images / brand files)
    ├── components/
    │   ├── common/              # Avatar, Badge, StatusBadge, PriorityBadge, Button,
    │   │                        # IconButton, Spinner, Skeleton, ProgressBar, Field,
    │   │                        # Modal, ConfirmDialog, EmptyState, ErrorState,
    │   │                        # PageHeader, Breadcrumbs
    │   ├── layout/              # AppLayout, Sidebar, Topbar, NotificationMenu
    │   ├── dashboard/           # StatCard, StatusChart, UpcomingDeadlines,
    │   │                        # RecentTasks, QuickActions
    │   ├── courses/             # CourseCard, CourseCardSkeleton, CourseFormModal
    │   ├── tasks/               # TaskItem, TaskListSkeleton, TaskFilters,
    │   │                        # TaskFormModal, StatusSelect
    │   └── profile/             # ProfileCard, ProfileForm, AvatarColorPicker, ThemeSelector
    ├── pages/                   # DashboardPage, CoursesPage, CourseDetailsPage,
    │                            # TasksPage, TaskDetailsPage, ProfilePage, NotFoundPage
    ├── context/
    │   ├── AppDataContext.jsx   # courses + tasks + profile, loading/error, CRUD actions, stats
    │   ├── ThemeContext.jsx     # light / dark, persisted in localStorage + <html data-theme>
    │   └── ToastContext.jsx     # toast queue rendered through a portal
    ├── hooks/                   # useAppData, useTheme, useToast, useDocumentTitle,
    │                            # useClickOutside, useTaskStatusUpdate
    ├── services/
    │   ├── api.js               # central Axios instance + error normalisation (ApiError)
    │   ├── coursesService.js    # GET/POST/PATCH/DELETE /courses
    │   ├── tasksService.js      # GET/POST/PATCH/DELETE /tasks (+ status update)
    │   └── profileService.js    # GET/PATCH /profile/1
    ├── utils/
    │   ├── constants.js         # status / priority metadata, sort options, palettes
    │   ├── dateHelpers.js       # local-date parsing, formatting, "due" metadata
    │   ├── taskHelpers.js       # computeStats, getCourseStats, filterTasks, sortTasks, …
    │   ├── format.js            # initials, monogram, course colours, pluralize
    │   ├── notificationHelpers.js # deadline alerts derived from tasks
    │   └── validation.js        # validateCourse, validateTask, validateProfile
    └── styles/
        ├── index.css            # imports the files below (imported once from main.jsx)
        ├── tokens.css           # CSS variables for light + dark themes, @font-face
        ├── base.css             # reset, typography, focus styles, keyframes
        ├── layout.css           # app shell, sidebar, topbar, notifications, breakpoints
        ├── components.css       # buttons, badges, fields, cards, modals, toasts, states
        └── pages.css            # dashboard, courses, tasks, profile, 404
```

### Architecture notes

- **UI vs. logic vs. data.** Pages compose components; components receive props or read the context; all business rules (statistics, filtering, sorting, validation, date formatting) are pure functions in `src/utils/`; all HTTP lives in `src/services/`.
- **One source of truth.** `AppDataContext` loads `courses`, `tasks` and `profile` once (`Promise.all` on mount) and exposes `loading`, `error`, `stats` and every CRUD action. After each mutation the state is updated with the record the API returned, so a reload always shows the same data.
- **Optimistic status updates.** Changing a status updates the UI immediately, sends `PATCH /tasks/:id`, then confirms with the server response — and rolls the previous value back if the request fails.
- **Filters in the URL.** `TasksPage` treats `useSearchParams` as the single source of truth for `q`, `status`, `priority`, `course` and `sort`; unknown values fall back to defaults. The topbar search drives the same `q` parameter live while you are on `/tasks`.
- **Theme.** `ThemeProvider` writes `data-theme` on `<html>` and saves to `localStorage`; an inline script in `index.html` applies the saved theme before first paint (no flash). The Profile page also persists `theme` on the API profile.

---

## 7. React concepts demonstrated (requirement → where)

| Concept | Where to look |
| --- | --- |
| Functional components & props | Every component; e.g. `Button`, `Badge`, `StatCard`, `CourseCard`, `TaskItem`, `TaskFilters` |
| Component composition | `AppLayout` + `<Outlet />`; `Modal` wrapping form modals; `QuickActions`; `ProfileCard` + `ProfileForm` |
| Conditional rendering | Loading / error / empty branches in every page; `TaskFormModal` "no courses yet" notice; notification panel empty state |
| Lists & keys | Courses grid, tasks list, upcoming deadlines, recently updated, notifications (all keyed by `id`) |
| Event handling | Forms, filters, inline status selects, modal buttons, sidebar toggle, theme toggle, search shortcut |
| `useState` | Form values, modal state, delete targets, filters via URL, busy flags |
| `useEffect` | Initial data load, theme application, autofocus + focus restore, body scroll lock, Escape handling, URL ↔ search sync, `/` shortcut, data sync in forms |
| `useContext` | `useAppData()`, `useToast()`, `useTheme()` |
| `useRef` | Autofocus (`nameRef`, `titleRef`, …), previous-focus restore in `Modal` / `ConfirmDialog`, `tasksRef` rollback, `searchRef` shortcut, `rootRef` click-outside, toast timer map |
| `useMemo` | `stats` in context, `filteredTasks`, sorted lists, course maps, stat lookups, context values |
| `useCallback` | Context CRUD actions, `updateFilters`, `clearFilters`, status updater, focus/escape handlers |
| Context API | `AppDataContext` (shared data), `ThemeContext`, `ToastContext` — no prop drilling for data |
| React Portals | `Modal`, `ConfirmDialog`, `ToastProvider` viewport (`createPortal` → `document.body`) |

---

## 8. Loading, error & empty states

- **Loading** — dashboard skeleton (hero, KPI cards, chart, lists), course card skeletons, task row skeletons, detail page skeletons, profile skeleton; buttons show a spinner and are disabled while submitting.
- **Error** — every page shows `ErrorState` with the normalised API message and a **Try again** button (`refresh()` from context). Forms show an inline alert when a save fails and keep your input. Inline status changes roll back and raise an error toast. If the API server is not running you get: *"Cannot reach the Campus Flow API. Make sure the JSON Server is running on port 4000 (npm run api)."*
- **Empty** — no courses, no search results for courses, no tasks yet, no tasks matching filters (with **Clear filters**), no tasks in a course, no upcoming deadlines, no notifications, course/task not found, unknown route.

---

## 9. Verification

The app was built and exercised with a scripted headless-Chrome (Puppeteer) end-to-end run against `npm run preview` + `npm run api`, plus `npm run lint` and `npm run build`.

What the script covers:

1. `/` redirect, dashboard KPIs and status legend compared against live API data, donut chart render, 5 deadlines, 5 recent tasks, quick actions, document title.
2. Theme toggle → `<html data-theme="dark">`, `localStorage`, reload persistence, switching back.
3. Courses: 6 seeded cards, search, add (portal modal, autofocus via `useRef`, required-field errors, POST persistence, toast), duplicate-code validation, edit (prefilled + autofocus, PATCH persistence), open details, empty tasks state, add task with course preselected, course stats recalculation.
4. Tasks: full list, search by title + URL param, status filter, status + priority, status + priority + course, all four + search, zero-result empty state, clear filters, and sort orders (`priority-desc`, `dueDate-asc`, `dueDate-desc`, `title-asc`) compared with the API data.
5. Inline status change (PATCH + optimistic UI + toast), edit from list, delete flow: portal check, `role="alertdialog"`, focus on **Cancel**, Escape cancels, Cancel keeps the task, Confirm deletes (API 404 afterwards, row removed).
6. Task details: badges, course card, 3-option status switcher (PATCH), reload on nested route, edit modal, delete → redirect to `/tasks`.
7. Profile: prefilled form, Save disabled until dirty, invalid email rejected, name + avatar colour saved (PATCH), topbar updates, theme selection from Profile saved to API and surviving reload.
8. Notifications: bell opens panel with overdue alerts, "Mark all as read" clears the badge, clicking an alert navigates to the task.
9. Unknown route → 404 page; unknown course / task ids → friendly "not found" states; sidebar collapse persisted across reload.
10. API failure (requests aborted): friendly error state with retry, then recovery via **Try again**.
11. Mobile viewport 390×844: no horizontal overflow on dashboard / tasks / courses / task details / profile, hamburger opens the drawer, backdrop closes it, task modal opens.

**Result of the reference run:** **113 / 113 checks passed** (Chromium 160 headless; desktop 1440×900 and mobile 390×844), with `npm run lint` exiting 0 and `npm run build` completing without warnings.

Run it yourself (optional — Puppeteer is not a project dependency):

```bash
npm i -D puppeteer               # one-off; downloads Chrome for Testing (~150 MB)
cp db.seed.json db.json          # the suite expects the 6 seeded courses / 15 tasks
npm run api &                    # API on :4000
npm run build && npm run preview &   # app on :4173
node tests/e2e.mjs               # screenshots land in tests/screenshots/
cp db.seed.json db.json          # restore the seed data afterwards
```

---

## 10. Known limitations

- **JSON Server is a mock backend.** It has no authentication, no authorisation and no real validation — every check in the UI is client-side. Data is persisted by the server process into `db.json` on the machine running it; it is not a production database. Swapping in a real REST API requires only a new `VITE_API_URL` (and auth headers in `src/services/api.js`) as long as the endpoints in §4 are honoured.
- **Single student profile.** `profile` has one record (`id = 1`); there are no accounts or sign-in.
- **Search / filter / sort run client-side** (via `useMemo`) over the full task list fetched from the API — the right trade-off for a personal planner, and it keeps every filter combination instant. `tasksService.getTasks(params)` / `getTasksByCourse(courseId)` already accept query params if you later want to push filtering to the server.
- **Theme on a second device.** The theme is saved to the profile, but on load the app always prefers the value stored in `localStorage` (so that guests and first paint work without waiting for the API). A different browser starts from its own setting.
- **Deleting a course deletes its tasks** (cascade) — intentional, and stated in the confirmation dialog.
- **Seed data is dated December 2026.** After that, incomplete tasks will show as overdue until you edit `db.json` or add new tasks.
- **No automated unit-test runner** is bundled (the course brief does not require one); the pure helpers in `src/utils/` are structured to be trivially testable, and an optional Puppeteer script lives in `tests/e2e.mjs`.
- **Not included:** timetables/calendar sync, file attachments, real-time collaboration, push notifications, GPA calculation — none were in the brief.
