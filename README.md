# Campus Flow — `backend` Branch

This branch contains the **Backend, Database, REST API Client, Proxy Configuration, Global Data Store, and Validation/Constants Layer** for **Campus Flow**.

---

## 1. Scope of This Branch

The `backend` branch is responsible for:
1. Running the local REST API using `json-server` (`0.17.4`) on port `4000`.
2. Providing the live JSON database (`db.json`) and clean seed backup (`db.seed.json`).
3. Configuring the `/api` reverse proxy in Vite (`vite.config.js`) and environment variables (`.env.example`).
4. Centralizing all HTTP requests and error normalization through Axios (`src/services/*`).
5. Managing application-wide API state, CRUD mutations, optimistic updates, and cascade deletes (`src/context/AppDataContext.jsx` + `src/hooks/useAppData.js`).
6. Defining domain constants and validation rules (`src/utils/constants.js` + `src/utils/validation.js`).

---

## 2. Files Included in `backend`

```text
├── .env.example                    # Environment variables for API URL & Vite proxy target
├── .gitignore                      # Git ignore rules
├── db.json                         # Live JSON Server database (profile, courses, tasks)
├── db.seed.json                    # Pristine seed snapshot for resetting db.json
├── eslint.config.js                # ESLint 9 flat configuration
├── package.json                    # Dependencies & npm scripts (including `npm run api`)
├── package-lock.json               # Locked dependency tree
├── vite.config.js                  # Vite dev/preview `/api` proxy -> http://localhost:4000
└── src/
    ├── context/
    │   └── AppDataContext.jsx      # Global data provider (courses, tasks, profile, stats, CRUD)
    ├── hooks/
    │   └── useAppData.js           # Safe consumer hook for AppDataContext
    ├── services/
    │   ├── api.js                  # Central Axios instance + ApiError error normalizer
    │   ├── coursesService.js       # REST calls for /courses
    │   ├── tasksService.js         # REST calls for /tasks
    │   └── profileService.js       # REST calls for /profile/1
    └── utils/
        ├── constants.js            # Status/priority metadata, sort options, palettes, defaults
        └── validation.js           # Input validation for courses, tasks, and profile
```

---

## 3. Running the Backend API

```bash
# Install dependencies (first time only)
npm install

# Start the JSON Server REST API on http://localhost:4000
npm run api
```

To reset the database back to the initial seed state:

```bash
cp db.seed.json db.json
```

---

## 4. Detailed File-by-File Breakdown

### Database & Seed (`db.json`, `db.seed.json`)
- **`profile`** (1 record, `id: 1`):
  - Fields: `id`, `name`, `email`, `university`, `major`, `year`, `bio`, `avatarColor`, `theme`, `joinedAt`.
- **`courses`** (6 seeded records):
  - Fields: `id`, `name`, `code`, `instructor`, `description`, `createdAt`.
  - Seeded courses: `CS201` (Data Structures & Algorithms), `CS305` (Database Systems), `CS310` (Web Development), `CS401` (Artificial Intelligence), `SE300` (Software Engineering), `CS330` (Computer Networks).
- **`tasks`** (15 seeded records):
  - Fields: `id`, `title`, `description`, `courseId`, `dueDate` (`YYYY-MM-DD`), `priority` (`high | medium | low`), `status` (`todo | in_progress | completed`), `createdAt`, `updatedAt`.
  - Includes 6 `todo`, 5 `in_progress`, and 4 `completed` tasks with mixed overdue/upcoming dates.

### Environment & Proxy Configuration (`.env.example`, `vite.config.js`)
- **`.env.example`**:
  - `VITE_API_URL=/api`: Base URL read by Axios (`src/services/api.js`).
  - `VITE_API_TARGET=http://localhost:4000`: Target server used by the Vite proxy.
- **`vite.config.js`**:
  - Proxies `/api/*` requests in both `vite` dev server (port `5173`) and `vite preview` (port `4173`) to `VITE_API_TARGET` (default `http://localhost:4000`), rewriting `^/api` out of the path.
  - Configures `@` path alias pointing to `./src`, and manual Rollup chunks (`react`, `charts`).

### HTTP Client & Services (`src/services/`)
- **`api.js`**:
  - Exports `API_BASE_URL` (defaults to `/api`), `ApiError` class (`status`, `code`, `details`), and the default `api` Axios instance (`timeout: 12000`, JSON headers).
  - Request interceptor reserved as a single extension point for auth headers.
  - Response interceptor maps network errors (`ERR_NETWORK`, `ECONNABORTED`, `ERR_CANCELED`) and HTTP status codes (`404`, `409`, `5xx`, or server `message`/`error`) into user-friendly `ApiError` instances.
- **`coursesService.js`**:
  - `getCourses()` → `GET /courses`
  - `getCourse(id)` → `GET /courses/:id`
  - `createCourse(payload)` → `POST /courses`
  - `updateCourse(id, payload)` → `PATCH /courses/:id`
  - `deleteCourse(id)` → `DELETE /courses/:id`
- **`tasksService.js`**:
  - `getTasks(params = {})` → `GET /tasks` (supports query params)
  - `getTask(id)` → `GET /tasks/:id`
  - `getTasksByCourse(courseId)` → `GET /tasks?courseId=:courseId`
  - `createTask(payload)` → `POST /tasks`
  - `updateTask(id, payload)` → `PATCH /tasks/:id`
  - `updateTaskStatus(id, status, updatedAt)` → `PATCH /tasks/:id` with `{ status, updatedAt }`
  - `deleteTask(id)` → `DELETE /tasks/:id`
- **`profileService.js`**:
  - `PROFILE_ID = 1`
  - `getProfile()` → `GET /profile/1` (automatically recreates profile via `POST /profile` using `DEFAULT_PROFILE` if `404` is returned)
  - `updateProfile(payload)` → `PATCH /profile/1`

### Global Data Store (`src/context/AppDataContext.jsx`, `src/hooks/useAppData.js`)
- **`AppDataProvider`**:
  - Loads `courses`, `tasks`, and `profile` in parallel via `Promise.all` on mount (guarded against React 18 `StrictMode` double execution with `didInitRef`).
  - Exposes `{ courses, tasks, profile, loading, error, stats, refresh, createCourse, updateCourse, deleteCourse, createTask, updateTask, updateTaskStatus, deleteTask, updateProfile, getCourseById, getTaskById }`.
  - **`deleteCourse(id)`** performs cascade deletion: deletes all tasks matching `courseId`, then deletes the course, and calls `loadData()` to re-sync if a partial failure occurs.
  - **`updateTaskStatus(id, status)`** performs an optimistic UI update using `tasksRef` and rolls back to the original task if the `PATCH` request fails.
  - **`stats`** is memoized using `computeStats(courses, tasks)`.
- **`useAppData()`**:
  - Reads `AppDataContext` and throws a clear error if used outside `AppDataProvider`.

### Constants & Validation (`src/utils/constants.js`, `src/utils/validation.js`)
- **`constants.js`**:
  - LocalStorage keys: `THEME_STORAGE_KEY`, `SIDEBAR_STORAGE_KEY`, `READ_NOTIFICATIONS_KEY`.
  - Metadata & enums: `STATUS_META`, `STATUS_VALUES`, `PRIORITY_META`, `PRIORITY_VALUES`, `getStatusMeta()`, `getPriorityMeta()`.
  - Filtering & sorting: `SORT_OPTIONS`, `DEFAULT_SORT`, `SORT_VALUES`, `FILTER_DEFAULTS`, `FILTER_PARAMS`.
  - Profile & visual defaults: `AVATAR_COLORS`, `COURSE_COLORS`, `STUDY_YEARS`, `DEFAULT_PROFILE`.
- **`validation.js`**:
  - Regex & length limits: `EMAIL_PATTERN`, `COURSE_CODE_PATTERN`, `COURSE_LIMITS`, `TASK_LIMITS`, `PROFILE_LIMITS`.
  - `validateCourse(values, { existingCourses, currentId })`: validates required fields, max lengths, course code format, and duplicate course codes.
  - `validateTask(values, { courses })`: validates title, valid `courseId`, `dueDate`, `priority`, `status`, and description length.
  - `validateProfile(values)`: validates name, email format, university, major, academic year, and bio length.
