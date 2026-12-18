# Campus Flow — `ahmed` Branch (Frontend Part 2)

This branch contains **Frontend Part 2** of **Campus Flow**, owned by **Ahmed**: the complete library of **16 reusable Common UI components** (including Portal-based `Modal` and `ConfirmDialog`), the **Courses module** (`CoursesPage`, `CourseDetailsPage`, and course components), and formatting helpers.

---

## 1. Scope of This Branch

The `ahmed` branch is responsible for:
1. Providing the shared UI primitive library (`src/components/common/*`) consumed across all pages of the application.
2. Implementing accessible, portal-rendered overlays (`Modal`, `ConfirmDialog`) with `200 ms` exit transitions, Tab focus trapping, focus restoration, and `useRef`-based autofocus.
3. Building the complete Courses workflow: browsing/searching courses, creating and editing courses, viewing course details and per-course task progress, and deleting courses with cascade warning confirmation.
4. Providing text/color/monogram formatting utilities (`src/utils/format.js`).

---

## 2. Files Included in `ahmed`

```text
├── .gitignore                               # Git ignore rules
├── eslint.config.js                         # ESLint 9 flat configuration
├── package.json                             # Dependencies & scripts
├── package-lock.json                        # Locked dependency tree
└── src/
    ├── components/
    │   ├── common/                          # 16 reusable UI primitives
    │   │   ├── Avatar.jsx                   # User avatar with initials & color token
    │   │   ├── Badge.jsx                    # Generic pill/status badge
    │   │   ├── Breadcrumbs.jsx              # Accessible route breadcrumb trail
    │   │   ├── Button.jsx                   # Polymorphic button (<button>, <Link>, <a>) + loading spinner
    │   │   ├── ConfirmDialog.jsx            # Portal-based confirmation alertdialog (focuses Cancel)
    │   │   ├── EmptyState.jsx               # Empty view placeholder with CTA support
    │   │   ├── ErrorState.jsx               # API/load error display with retry action
    │   │   ├── Field.jsx                    # Form field wrapper (label, required indicator, hint, error)
    │   │   ├── IconButton.jsx               # Square accessible icon-only button (forwardRef)
    │   │   ├── Modal.jsx                    # Portal-based modal with initialFocusRef & Tab trap
    │   │   ├── PageHeader.jsx               # Consistent page title, subtitle, and actions slot
    │   │   ├── PriorityBadge.jsx            # Priority indicator badge (high / medium / low)
    │   │   ├── ProgressBar.jsx              # Determinate progress bar (percentage & tone)
    │   │   ├── Skeleton.jsx                 # Loading skeleton block
    │   │   ├── Spinner.jsx                  # Animated loading spinner
    │   │   └── StatusBadge.jsx              # Task status badge (todo / in_progress / completed)
    │   └── courses/
    │       ├── CourseCard.jsx               # Course grid card with monogram, stats, progress & actions
    │       ├── CourseCardSkeleton.jsx       # Skeleton placeholder for CourseCard
    │       └── CourseFormModal.jsx          # Add / Edit course modal form with validation & autofocus
    ├── pages/
    │   ├── CoursesPage.jsx                  # Courses directory (`/courses`) with search & CRUD
    │   └── CourseDetailsPage.jsx            # Dynamic course detail page (`/courses/:id`)
    └── utils/
        └── format.js                        # Text, initials, monogram, and course color helpers
```

---

## 3. Detailed Module Breakdown

### Common UI Component Library (`src/components/common/`)
- **`Modal.jsx`**:
  - Rendered via `createPortal(..., document.body)` with `200 ms` mount/unmount exit animation (`EXIT_MS = 200`).
  - Supports `initialFocusRef` (used by parent forms to autofocus the first input via `useRef`), `Escape` key and overlay-click dismissal, Tab focus trapping, body scroll locking, and returning focus to the trigger element on close.
- **`ConfirmDialog.jsx`**:
  - Built with `createPortal(..., document.body)` and `role="alertdialog"` — replaces `window.confirm()` everywhere in the app.
  - Focuses **Cancel** (`cancelRef`) by default as the safe option, retains last copy during its `200 ms` exit animation, supports `Escape` and overlay click to cancel, and restores focus on close.
- **`Button.jsx`** & **`IconButton.jsx`**:
  - `Button` uses `forwardRef` and renders `<Link>` (when `to` is passed), `<a>` (when `href` is passed), or `<button>` with variants (`primary`, `secondary`, `ghost`, `soft`, `danger`, `soft-danger`, `white`, `glass`), `leftIcon` / `rightIcon`, and built-in `Spinner` when `loading` is true.
  - `IconButton` uses `forwardRef` with required `aria-label` and `title` accessibility attributes.
- **Data Display & Feedback Primitives**:
  - `Avatar.jsx`, `Badge.jsx`, `StatusBadge.jsx`, `PriorityBadge.jsx`, `ProgressBar.jsx`, `Breadcrumbs.jsx`, `PageHeader.jsx`.
- **Loading, Error, Empty & Form Primitives**:
  - `Spinner.jsx`, `Skeleton.jsx`, `EmptyState.jsx`, `ErrorState.jsx`, `Field.jsx`.

### Courses Components & Pages (`src/components/courses/`, `src/pages/`)
- **`CourseCard.jsx`**: Displays the course monogram (`getMonogram`), code badge, instructor name, clamped description, task statistics, `ProgressBar`, and Edit / Delete triggers.
- **`CourseCardSkeleton.jsx`**: Loading skeleton matching `CourseCard` layout.
- **`CourseFormModal.jsx`**: Handles both **Add Course** and **Edit Course** flows using `Modal`, validates fields with `validateCourse`, prevents duplicate course codes, disables submit while saving, and autofocuses the course name input via `initialFocusRef`.
- **`CoursesPage.jsx`** (`/courses`): Renders the searchable courses grid, loading skeletons, `ErrorState` with retry, `EmptyState` when no courses or no search matches exist, `CourseFormModal`, and `ConfirmDialog` showing the exact number of tasks that will be deleted on cascade.
- **`CourseDetailsPage.jsx`** (`/courses/:id`): Displays course metadata, breadcrumbs, task breakdown stats, `ProgressBar`, the course's task list with inline status updates, an **Add Task** action preselecting the current course, edit/delete actions, and a friendly "Course not found" fallback for invalid IDs.

### Formatting Utilities (`src/utils/format.js`)
- `getInitials(name, max = 2)`: Extracts uppercase initials from a student or instructor name.
- `pluralize(count, singular, plural)`: Formats singular/plural labels cleanly.
- `getCourseColor(id)`: Deterministically maps a course ID to a palette color from `COURSE_COLORS`.
- `getMonogram(course)`: Generates a short monogram label from a course code or name.
- `clampText(text, max = 120)`: Truncates long descriptions cleanly with an ellipsis.
