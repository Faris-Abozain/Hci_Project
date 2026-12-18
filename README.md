# Campus Flow — `faris` Branch (Frontend Part 1)

This branch contains **Frontend Part 1** of **Campus Flow**, owned by **Faris**: the application entry point, routing map, global CSS design system, theme & toast contexts, responsive layout shell, notifications, and the Dashboard & NotFound pages.

---

## 1. Scope of This Branch

The `faris` branch is responsible for:
1. Bootstrapping the React 18 application, `BrowserRouter`, global providers, and route table.
2. Providing static assets (`public/favicon.svg`, `public/_redirects`, self-hosted Inter fonts) and pre-paint theme initialization in `index.html`.
3. Defining the entire CSS design system (`src/styles/*`: design tokens for Light/Dark modes, base reset, layout shell, component styles, and page styles).
4. Managing Theme switching (`ThemeContext`) and portal-based Toast notifications (`ToastContext`).
5. Building the responsive application shell (`AppLayout`, `Sidebar`, `Topbar`, `NotificationMenu`).
6. Building the Dashboard view (`DashboardPage` + `StatCard`, `StatusChart`, `UpcomingDeadlines`, `RecentTasks`, `QuickActions`) and `NotFoundPage`.
7. Providing UI utility hooks (`useTheme`, `useToast`, `useClickOutside`, `useDocumentTitle`) and `notificationHelpers.js`.

---

## 2. Files Included in `faris`

```text
├── .gitignore                               # Git ignore rules
├── eslint.config.js                         # ESLint 9 flat configuration
├── index.html                               # HTML shell + pre-paint theme script
├── package.json                             # Dependencies & scripts
├── package-lock.json                        # Locked dependency tree
├── public/
│   ├── _redirects                           # SPA fallback rewrite (`/* /index.html 200`)
│   ├── favicon.svg                          # Application favicon
│   └── fonts/
│       ├── inter-latin.woff2                # Self-hosted Inter font (latin)
│       └── inter-latin-ext.woff2            # Self-hosted Inter font (latin-ext)
└── src/
    ├── main.jsx                             # React root + BrowserRouter + global CSS import
    ├── App.jsx                              # Provider tree + React Router v6 route map
    ├── styles/
    │   ├── index.css                        # Stylesheet entry point (imports all CSS modules)
    │   ├── tokens.css                       # CSS custom properties (Light & Dark themes, @font-face)
    │   ├── base.css                         # Reset, typography, focus-visible rings, animations
    │   ├── layout.css                       # App shell, sidebar, topbar, notifications, breakpoints
    │   ├── components.css                   # Buttons, badges, fields, cards, modals, toasts, states
    │   └── pages.css                        # Dashboard, courses, tasks, profile, and 404 styles
    ├── context/
    │   ├── ThemeContext.jsx                 # Light / dark theme state + localStorage + data-theme
    │   └── ToastContext.jsx                 # Portal-rendered toast queue with auto-dismiss timers
    ├── hooks/
    │   ├── useTheme.js                      # Consumer hook for ThemeContext
    │   ├── useToast.js                      # Consumer hook for ToastContext
    │   ├── useClickOutside.js               # Outside-click & Escape listener hook
    │   └── useDocumentTitle.js              # Updates document.title per page
    ├── utils/
    │   └── notificationHelpers.js           # Builds overdue / due-today / upcoming task alerts
    ├── components/
    │   ├── layout/
    │   │   ├── AppLayout.jsx                # Main shell (Sidebar + Topbar + <Outlet />)
    │   │   ├── Sidebar.jsx                  # Collapsible desktop rail & mobile drawer navigation
    │   │   ├── Topbar.jsx                   # Breadcrumb title, `/` search shortcut, bell, theme toggle
    │   │   └── NotificationMenu.jsx         # Notification popover with mark-all-as-read state
    │   └── dashboard/
    │       ├── StatCard.jsx                 # KPI summary card
    │       ├── StatusChart.jsx              # Recharts donut chart + legend by task status
    │       ├── UpcomingDeadlines.jsx        # Next upcoming/overdue incomplete tasks list
    │       ├── RecentTasks.jsx              # Most recently updated tasks list
    │       └── QuickActions.jsx             # Quick action shortcuts (Add Course, Add Task, View Tasks)
    └── pages/
        ├── DashboardPage.jsx                # Main dashboard view (`/dashboard`)
        └── NotFoundPage.jsx                 # 404 fallback view (`*`)
```

---

## 3. Detailed Module Breakdown

### Entry, Assets & Routing (`index.html`, `public/`, `src/main.jsx`, `src/App.jsx`)
- **`index.html`**: Loads `/favicon.svg`, sets metadata, and executes an inline IIFE before first paint to read `campusflow:theme` from `localStorage` (falling back to `prefers-color-scheme`) and apply `data-theme` to `<html>` without theme flash.
- **`public/`**: Houses `_redirects` for static SPA hosting, `favicon.svg`, and self-hosted `Inter` WOFF2 font files.
- **`src/main.jsx`**: Mounts `<App />` inside `<StrictMode>` and `<BrowserRouter>`, importing `./styles/index.css`.
- **`src/App.jsx`**: Wraps routes in `ThemeProvider` → `ToastProvider` → `AppDataProvider` and defines the route map under `<AppLayout />`:
  - `/` → redirects to `/dashboard`
  - `/dashboard` → `DashboardPage`
  - `/courses` → `CoursesPage`
  - `/courses/:id` → `CourseDetailsPage`
  - `/tasks` → `TasksPage`
  - `/tasks/:id` → `TaskDetailsPage`
  - `/profile` → `ProfilePage`
  - `*` → `NotFoundPage`

### Design System & Styling (`src/styles/`)
- **`index.css`**: Single entry point importing `tokens.css`, `base.css`, `layout.css`, `components.css`, and `pages.css` in order.
- **`tokens.css`**: Defines `@font-face` rules and CSS variables for colors, surfaces, borders, shadows, typography, radii, and dark/light theme overrides (`[data-theme="dark"]`).
- **`base.css`**, **`layout.css`**, **`components.css`**, **`pages.css`**: Organized standard CSS covering resets, `prefers-reduced-motion`, responsive grid/sidebar breakpoints, shared UI component styling, and page-specific layouts.

### Contexts & UI Hooks (`src/context/`, `src/hooks/`, `src/utils/notificationHelpers.js`)
- **`ThemeContext.jsx` & `useTheme.js`**: Manages `light` / `dark` theme state, syncs `<html data-theme>`, and persists to `localStorage`.
- **`ToastContext.jsx` & `useToast.js`**: Renders up to 4 concurrent toast notifications (`success`, `error`, `info`) via `createPortal(..., document.body)` with `useRef`-tracked auto-dismiss timers (`4000 ms` default, `6000 ms` for errors).
- **`useClickOutside.js`**: Triggers a callback when clicking outside a referenced element.
- **`useDocumentTitle.js`**: Updates `document.title` dynamically for each route.
- **`notificationHelpers.js`**: Exports `buildNotifications(tasks)` to derive deadline alerts from tasks.

### Layout Components (`src/components/layout/`)
- **`AppLayout.jsx`**: Coordinates desktop sidebar collapse state (persisted in `localStorage`), mobile off-canvas drawer state, `Topbar`, and `<Outlet />`.
- **`Sidebar.jsx`**: Navigation links (`/dashboard`, `/courses`, `/tasks` with pending task badge, `/profile`), collapsible desktop rail toggle, and student profile/progress summary.
- **`Topbar.jsx`**: Displays current section title, live task search input (focusable via `/` keyboard shortcut), `NotificationMenu`, theme toggle button, and user profile chip.
- **`NotificationMenu.jsx`**: Displays deadline alerts from `buildNotifications(tasks)`, persists read IDs in `localStorage`, and navigates directly to tasks on click.

### Dashboard Components & Pages (`src/components/dashboard/`, `src/pages/`)
- **`DashboardPage.jsx`**: Composes the time-aware hero greeting, 4 KPI `StatCard`s (derived via `useMemo`), `StatusChart`, `UpcomingDeadlines`, `RecentTasks`, `QuickActions`, plus skeleton loading and `ErrorState` retry handling and modals for quick course/task creation.
- **`StatusChart.jsx`**: Uses `recharts` (`ResponsiveContainer`, `PieChart`, `Pie`, `Cell`, `Tooltip`) to render a donut chart of `To Do`, `In Progress`, and `Completed` tasks with an empty-ring fallback when `totalTasks === 0`.
- **`StatCard.jsx`**, **`UpcomingDeadlines.jsx`**, **`RecentTasks.jsx`**, **`QuickActions.jsx`**: Modular dashboard cards and action shortcuts.
- **`NotFoundPage.jsx`**: Styled 404 view inside the app shell with links back to `/dashboard` and `/tasks`.
