// Campus Flow – optional end-to-end regression script (Puppeteer, not a project dependency).
// (This file is plain Node.js and prints its PASS/FAIL log to the console on purpose.)
//
//   1) npm i -D puppeteer            # one-off; downloads Chrome for Testing
//   2) cp db.seed.json db.json       # the suite expects the 6 seeded courses / 15 tasks
//   3) npm run api  &  npm run build && npm run preview
//   4) node tests/e2e.mjs            # optional env: BASE_URL, API_URL, SHOTS_DIR
//
// It drives the real UI in headless Chrome: routes, CRUD, filters, sorting, theme,
// profile, notifications, 404s, an intentional API outage, and a 390x844 mobile pass.
// The suite CREATES, EDITS and DELETES data – restore the seed afterwards with
// `cp db.seed.json db.json`.

// End-to-end verification of Campus Flow against the running preview + JSON Server.
// Run: node /home/user/e2e/test.mjs
import fs from 'node:fs';
import puppeteer from 'puppeteer';

const BASE = process.env.BASE_URL || 'http://localhost:4173';
const API = process.env.API_URL || 'http://localhost:4000';
const SHOTS = process.env.SHOTS_DIR || new URL('./screenshots/', import.meta.url).pathname;
fs.mkdirSync(SHOTS, { recursive: true });

let failed = 0;
let passed = 0;
function check(name, condition, detail = '') {
  const ok = Boolean(condition);
  if (ok) passed += 1;
  else failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail !== '' ? `   [${String(detail).slice(0, 220)}]` : ''}`);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function api(pathname) {
  const res = await fetch(API + pathname);
  const text = await res.text();
  let body;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: res.status, body };
}

async function clickText(page, text, { exact = true, selector = 'button, a' } = {}) {
  const ok = await page.evaluate(
    (t, ex, sel) => {
      const els = Array.from(document.querySelectorAll(sel));
      const el = els.find((e) => {
        const s = e.textContent.replace(/\s+/g, ' ').trim();
        return ex ? s === t : s.includes(t);
      });
      if (!el) return false;
      el.click();
      return true;
    },
    text,
    exact,
    selector,
  );
  if (!ok) throw new Error(`clickText: "${text}" not found in ${selector}`);
}

async function click(page, selector) {
  // DOM click: immune to transient toasts overlapping the target during the test.
  const exists = await page.$(selector);
  if (!exists) throw new Error(`click: not found -> ${selector}`);
  await page.$eval(selector, (el) => el.click());
}

async function replaceText(page, selector, text) {
  await page.focus(selector);
  await page.$eval(selector, (el) => el.select());
  await page.keyboard.press('Backspace');
  if (text) await page.type(selector, text);
}

async function measureOverflow(page) {
  return page.evaluate(() => {
    const body = document.body;
    const prev = body.style.overflowX;
    body.style.overflowX = 'visible';
    const width = Math.max(document.documentElement.scrollWidth, body.scrollWidth) - window.innerWidth;
    body.style.overflowX = prev;
    return width;
  });
}

async function setNativeValue(page, selector, value) {
  await page.$eval(
    selector,
    (el, val) => {
      const proto =
        el.tagName === 'TEXTAREA'
          ? HTMLTextAreaElement.prototype
          : el.tagName === 'SELECT'
            ? HTMLSelectElement.prototype
            : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
      setter.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    },
    value,
  );
}

const waitCount = (page, selector, n) =>
  page.waitForFunction((sel, count) => document.querySelectorAll(sel).length === count, { timeout: 6000 }, selector, n);

const waitModalGone = (page) =>
  page.waitForFunction(() => !document.querySelector('.modal-overlay'), { timeout: 6000 });

const PRIORITY_WEIGHT = { high: 3, medium: 2, low: 1 };
const dueTime = (t) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t.dueDate || '');
  if (!m) return Number.POSITIVE_INFINITY;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime();
};
const cmpTitle = (a, b) => String(a.title).localeCompare(String(b.title), 'en', { sensitivity: 'base' });
const tie = (a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] || cmpTitle(a, b);

function expectedOrder(tasks, key) {
  const list = [...tasks];
  if (key === 'priority-desc')
    list.sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] || (dueTime(a) - dueTime(b)) || tie(a, b));
  else if (key === 'dueDate-asc') list.sort((a, b) => (dueTime(a) === dueTime(b) ? tie(a, b) : dueTime(a) < dueTime(b) ? -1 : 1));
  else if (key === 'dueDate-desc') list.sort((a, b) => (dueTime(a) === dueTime(b) ? tie(a, b) : dueTime(a) > dueTime(b) ? -1 : 1));
  else if (key === 'title-asc') list.sort((a, b) => cmpTitle(a, b) || dueTime(a) - dueTime(b));
  return list.map((t) => t.title);
}

async function main() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
    defaultViewport: { width: 1440, height: 900 },
  });
  const page = await browser.newPage();
  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(`PAGEERROR: ${err.message}`));

  /* ------------------------------------------------------------------ 1. DASHBOARD */
  console.log('\n=== 1. Dashboard ===');
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  check('root "/" redirects to /dashboard', page.url().endsWith('/dashboard'), page.url());
  await page.waitForSelector('.stat-card__value');

  const courses0 = (await api('/courses')).body;
  const tasks0 = (await api('/tasks')).body;
  const completed0 = tasks0.filter((t) => t.status === 'completed').length;
  const todo0 = tasks0.filter((t) => t.status === 'todo').length;
  const prog0 = tasks0.filter((t) => t.status === 'in_progress').length;

  const statValues = await page.$$eval('.stat-card__value', (els) => els.map((e) => e.textContent.trim()));
  check('dashboard: stat "Total courses" is dynamic', statValues[0] === String(courses0.length), statValues.join(' / '));
  check('dashboard: stat "Total tasks" is dynamic', statValues[1] === String(tasks0.length));
  check('dashboard: stat "Completed" is dynamic', statValues[2] === String(completed0));
  check('dashboard: stat "Pending" is dynamic', statValues[3] === String(todo0 + prog0));

  const legend = await page.$$eval('.status-chart__legend-value', (els) => els.map((e) => e.textContent.trim()));
  check(
    'dashboard: status breakdown (To Do / In Progress / Completed)',
    legend.join(',') === `${todo0},${prog0},${completed0}`,
    legend.join(','),
  );
  check('dashboard: donut chart rendered (Recharts svg)', Boolean(await page.$('.status-chart__plot svg')));
  check('dashboard: welcome hero greets the user by name', (await page.$eval('.hero__title', (e) => e.textContent)).includes('Omar'));
  check('dashboard: 5 upcoming deadlines', (await page.$$eval('.deadline-item', (els) => els.length)) === 5);
  check('dashboard: 5 recently updated tasks', (await page.$$eval('.recent-item', (els) => els.length)) === 5);
  check('dashboard: quick actions present', (await page.$$eval('.quick-action', (els) => els.length)) === 3);
  check('document title set', (await page.title()).includes('Dashboard'), await page.title());
  await sleep(380); await page.screenshot({ path: `${SHOTS}/01-dashboard-light.png`, fullPage: true });

  // Theme toggle from the topbar
  await click(page, '.theme-toggle');
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
  check('theme toggle: dark applied to <html data-theme>', true);
  check(
    'theme toggle: persisted in localStorage',
    (await page.evaluate(() => localStorage.getItem('campusflow:theme'))) === 'dark',
  );
  await sleep(500);
  await sleep(380); await page.screenshot({ path: `${SHOTS}/02-dashboard-dark.png`, fullPage: true });
  await click(page, '.theme-toggle');
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');

  /* ------------------------------------------------------------------ 2. COURSES */
  console.log('\n=== 2. Courses ===');
  await clickText(page, 'My Courses', { selector: '.side-nav a' });
  await page.waitForFunction(() => location.pathname === '/courses');
  check('navigation: sidebar link → /courses', true);
  check('navigation: topbar page title updates', (await page.$eval('.topbar__page', (e) => e.textContent.trim())) === 'My Courses');
  await page.waitForSelector('.course-card');
  check('courses: 6 seeded course cards', (await page.$$eval('.course-card', (els) => els.length)) === 6);
  check('courses: active nav item highlighted', (await page.$eval('.side-nav__link.is-active', (e) => e.textContent)).includes('My Courses'));
  await sleep(380); await page.screenshot({ path: `${SHOTS}/03-courses.png`, fullPage: true });

  await page.type('.toolbar__input', 'database');
  await waitCount(page, '.course-card', 1);
  check('courses: search filters cards', true);
  await click(page, 'button[aria-label="Clear course search"]');
  await waitCount(page, '.course-card', 6);

  // Add course
  await clickText(page, 'Add course', { selector: '.page-header__actions button' });
  await page.waitForSelector('.modal-overlay.is-open');
  check('modal: rendered through React portal into document.body', await page.$eval('.modal-overlay', (el) => el.parentElement === document.body));
  check(
    'modal: has role=dialog / aria-modal',
    await page.$eval('.modal', (el) => el.getAttribute('role') === 'dialog' && el.getAttribute('aria-modal') === 'true'),
  );
  await sleep(400);
  check('useRef autofocus: course name input focused when form opens', (await page.evaluate(() => document.activeElement?.id)) === 'course-name', await page.evaluate(() => document.activeElement?.id));

  await clickText(page, 'Add course', { selector: '.modal__footer button' });
  await sleep(200);
  const emptyErrors = await page.$$eval('.field__error', (els) => els.map((e) => e.textContent.trim()));
  check('validation: empty course form shows 3 required errors', emptyErrors.length === 3, emptyErrors.join(' | '));
  check('validation: modal stays open on invalid submit', Boolean(await page.$('.modal-overlay.is-open')));

  await replaceText(page, '#course-name', 'Operating Systems');
  await replaceText(page, '#course-code', 'CS340');
  await click(page, '#course-instructor');
  await page.type('#course-instructor', 'Dr. Nadia Samir');
  await page.type('#course-description', 'Processes, threads, scheduling, memory management and file systems.');
  await sleep(380); await page.screenshot({ path: `${SHOTS}/04-course-form-modal.png` });
  await clickText(page, 'Add course', { selector: '.modal__footer button' });
  await waitModalGone(page);
  await waitCount(page, '.course-card', 7);
  check('course create: success toast shown', (await page.$$eval('.toast', (els) => els.map((e) => e.textContent).join(' '))).includes('CS340'));
  const createdCourse = (await api('/courses')).body.find((c) => c.code === 'CS340');
  check('course create: POST /courses persisted it', Boolean(createdCourse), createdCourse && `id=${createdCourse.id}`);
  check('course create: new card visible', (await page.$$eval('.course-card__title', (els) => els.map((e) => e.textContent))).some((t) => t.includes('Operating Systems')));

  // Duplicate code validation
  await clickText(page, 'Add course', { selector: '.page-header__actions button' });
  await page.waitForSelector('.modal-overlay.is-open');
  await page.type('#course-name', 'Duplicate Course');
  await page.type('#course-code', 'cs201');
  await page.type('#course-instructor', 'Dr. Dup');
  await clickText(page, 'Add course', { selector: '.modal__footer button' });
  await sleep(200);
  const dupErrors = await page.$$eval('.field__error', (els) => els.map((e) => e.textContent.trim()));
  check('course validation: duplicate code rejected (case-insensitive)', dupErrors.some((e) => e.includes('already uses this code')), dupErrors.join(' | '));
  await clickText(page, 'Cancel', { selector: '.modal__footer button' });
  await waitModalGone(page);
  check('course create cancelled: still 7 cards', (await page.$$eval('.course-card', (els) => els.length)) === 7);

  // Edit course
  await click(page, 'button[aria-label="Edit CS340"]');
  await page.waitForSelector('.modal-overlay.is-open');
  await sleep(400);
  check('edit modal: title is "Edit course"', (await page.$eval('.modal__title', (e) => e.textContent)) === 'Edit course');
  check('edit modal: autofocus on name (useRef) + prefilled', (await page.evaluate(() => document.activeElement?.id)) === 'course-name' && (await page.$eval('#course-name', (e) => e.value)) === 'Operating Systems');
  await replaceText(page, '#course-name', 'Operating Systems & Kernels');
  await clickText(page, 'Save changes', { selector: '.modal__footer button' });
  await waitModalGone(page);
  await page.waitForFunction(() => Array.from(document.querySelectorAll('.course-card__title')).some((e) => e.textContent.includes('Operating Systems & Kernels')));
  check('course edit: PATCH /courses persisted the new name', (await api(`/courses/${createdCourse.id}`)).body.name === 'Operating Systems & Kernels');
  check('course edit: success toast shown', (await page.$$eval('.toast', (els) => els.map((e) => e.textContent).join(' '))).includes('updated'));

  // Course details
  const linkHandle = await page.evaluateHandle(() => Array.from(document.querySelectorAll('.course-card__link')).find((a) => a.textContent.includes('Operating Systems & Kernels')));
  await linkHandle.asElement().click();
  await page.waitForFunction(() => /^\/courses\/\d+$/.test(location.pathname));
  await page.waitForSelector('.course-hero__title');
  check('course details: dynamic route shows the course', (await page.$eval('.course-hero__title', (e) => e.textContent.trim())) === 'Operating Systems & Kernels');
  check('course details: breadcrumbs', (await page.$eval('.breadcrumbs', (e) => e.textContent)).includes('CS340'));
  await page.waitForFunction(() => document.body.textContent.includes('No tasks in this course yet'));
  check('course details: empty state when no tasks', true);
  await sleep(380); await page.screenshot({ path: `${SHOTS}/05-course-details-empty.png`, fullPage: true });

  await clickText(page, 'Add task', { selector: '.course-hero__actions button' });
  await page.waitForSelector('.modal-overlay.is-open');
  await sleep(400);
  check('useRef autofocus: task title focused when task form opens', (await page.evaluate(() => document.activeElement?.id)) === 'task-title');
  check('task form: course preselected from course page', (await page.$eval('#task-course', (e) => e.value)) === String(createdCourse.id));
  check('task form: due date defaults to tomorrow', Boolean(await page.$eval('#task-due-date', (e) => e.value)));

  await replaceText(page, '#task-title', 'Lab 1 – Processes & Threads');
  await setNativeValue(page, '#task-due-date', '2026-12-29');
  await click(page, '#task-description');
  await page.type('#task-description', 'Implement a process scheduler simulation in C.');
  await page.select('#task-priority', 'high');
  await sleep(380); await page.screenshot({ path: `${SHOTS}/06-task-form-modal.png` });
  await clickText(page, 'Add task', { selector: '.modal__footer button' });
  await waitModalGone(page);
  await waitCount(page, '.task-item', 1);
  const newTask = (await api('/tasks')).body.find((t) => t.title === 'Lab 1 – Processes & Threads');
  check('task create: POST /tasks persisted with courseId', Boolean(newTask) && String(newTask.courseId) === String(createdCourse.id), JSON.stringify(newTask));
  check('task create: priority high saved', newTask?.priority === 'high');
  const heroStats = await page.$$eval('.course-hero__stat strong', (els) => els.map((e) => e.textContent.trim()));
  check('course details: task stats recalculated', heroStats.join(',') === '1,1,0,0', heroStats.join(','));
  check('course details: task row appears in course tasks', (await page.$$eval('.task-item__title', (els) => els.map((e) => e.textContent))).some((t) => t.includes('Lab 1')));
  await sleep(380); await page.screenshot({ path: `${SHOTS}/07-course-details.png`, fullPage: true });

  /* ------------------------------------------------------------------ 3. TASKS: SEARCH / FILTER / SORT */
  console.log('\n=== 3. Tasks – search, filters, sort ===');
  await clickText(page, 'My Tasks', { exact: false, selector: '.side-nav a' });
  await page.waitForFunction(() => location.pathname === '/tasks');
  await page.waitForSelector('.task-item');
  const apiTasks = (await api('/tasks')).body;
  const total = apiTasks.length;
  check('tasks: all tasks listed', (await page.$$eval('.task-item', (els) => els.length)) === total, `${await page.$$eval('.task-item', (els) => els.length)} vs ${total}`);
  await sleep(380); await page.screenshot({ path: `${SHOTS}/08-tasks.png`, fullPage: true });

  // Search by title
  await page.type('.filters__search-input', 'binary');
  await waitCount(page, '.task-item', 1);
  check('search: filters by title', (await page.$eval('.task-item__title', (e) => e.textContent)).includes('Binary Search Trees'));
  check('search: query reflected in URL', (await page.evaluate(() => location.search)).includes('q=binary'));
  await click(page, 'button[aria-label="Clear search"]');
  await waitCount(page, '.task-item', total);

  const selects = await page.$$('.filters__controls select');
  const statusSel = selects[0];
  const prioritySel = selects[1];
  const courseSel = selects[2];
  const sortSel = selects[3];

  // Filter: status
  await statusSel.select('completed');
  await waitCount(page, '.task-item', completed0);
  const statuses = await page.$$eval('.task-item .status-select select', (els) => els.map((e) => e.value));
  check('filter: status = completed', statuses.length === completed0 && statuses.every((s) => s === 'completed'), statuses.join(','));

  // Combine with priority
  const lowCompleted = apiTasks.filter((t) => t.status === 'completed' && t.priority === 'low').length;
  await prioritySel.select('low');
  await waitCount(page, '.task-item', lowCompleted);
  check('filter: status + priority combined', true, `expected ${lowCompleted}`);

  // Combine with course (Web Development = id 3)
  const webCourse = courses0.find((c) => c.code === 'CS310');
  const lowCompletedWeb = apiTasks.filter((t) => t.status === 'completed' && t.priority === 'low' && String(t.courseId) === String(webCourse.id)).length;
  await courseSel.select(String(webCourse.id));
  await waitCount(page, '.task-item', lowCompletedWeb);
  check('filter: status + priority + course combined', true, `expected ${lowCompletedWeb}`);
  check('filter: URL contains all three filters', ['status=completed', 'priority=low', `course=${webCourse.id}`].every((p) => page.url().includes(p)), '');

  // Combine with search
  await page.type('.filters__search-input', 'CSS');
  await waitCount(page, '.task-item', 1);
  check('filter: search + 3 filters combined → 1 task', (await page.$eval('.task-item__title', (e) => e.textContent)).includes('CSS Grid Portfolio'));

  // Force zero results → empty state
  await prioritySel.select('high');
  await page.waitForFunction(() => document.body.textContent.includes('No tasks match your filters'));
  check('filters: empty state with helpful action when nothing matches', Boolean(await page.$('.empty-state .btn')));
  await sleep(380); await page.screenshot({ path: `${SHOTS}/09-tasks-empty-filter.png` });
  await clickText(page, 'Clear filters', { selector: '.empty-state .btn' });
  await waitCount(page, '.task-item', total);
  check('clear filters: resets everything (list + URL)', (await page.evaluate(() => location.search)) === '');

  // Sorting
  const domTitles = () => page.$$eval('.task-item .task-item__title', (els) => els.map((e) => e.textContent.trim()));
  for (const key of ['priority-desc', 'dueDate-asc', 'dueDate-desc', 'title-asc']) {
    await sortSel.select(key);
    await sleep(350);
    const actual = await domTitles();
    const expected = expectedOrder(apiTasks, key);
    check(`sort: ${key}`, JSON.stringify(actual) === JSON.stringify(expected), actual.slice(0, 3).join(' | '));
  }
  await clickText(page, 'Clear filters', { selector: '.filters__footer button' });
  await waitCount(page, '.task-item', total);

  /* ------------------------------------------------------------------ 4. TASK STATUS / EDIT / DELETE FROM LIST */
  console.log('\n=== 4. Tasks – inline status, edit, delete ===');
  const rowHandle = await page.evaluateHandle((id) => Array.from(document.querySelectorAll('.task-item')).find((li) => li.querySelector(`a[href="/tasks/${id}"]`)), newTask.id);
  const rowSelect = await rowHandle.asElement().$('select');
  await rowSelect.select('completed');
  await page.waitForFunction((id) => fetch(`/api/tasks/${id}`).then((r) => r.json()).then((t) => t.status === 'completed'), { timeout: 6000 }, newTask.id);
  await page.waitForFunction((id) => document.querySelector(`li.task-item:has(a[href="/tasks/${id}"])`)?.classList.contains('is-completed'), { timeout: 6000 }, newTask.id);
  check('inline status update: select → completed (PATCH + optimistic UI)', true);
  check('inline status update: success toast', (await page.$$eval('.toast', (els) => els.map((e) => e.textContent).join(' '))).includes('marked as completed'));
  await rowSelect.select('todo');
  await page.waitForFunction((id) => fetch(`/api/tasks/${id}`).then((r) => r.json()).then((t) => t.status === 'todo'), { timeout: 6000 }, newTask.id);

  // Edit from list
  await click(page, `button[aria-label="Edit ${newTask.title}"]`);
  await page.waitForSelector('.modal-overlay.is-open');
  await sleep(400);
  check('task edit modal: prefilled title + autofocus', (await page.$eval('#task-title', (e) => e.value)) === newTask.title && (await page.evaluate(() => document.activeElement?.id)) === 'task-title');
  await replaceText(page, '#task-title', 'Lab 1 – Processes & Threads (v2)');
  await clickText(page, 'Save changes', { selector: '.modal__footer button' });
  await waitModalGone(page);
  await page.waitForFunction((id) => Array.from(document.querySelectorAll('.task-item__title')).some((a) => a.getAttribute('href') === `/tasks/${id}` && a.textContent.includes('(v2)')), {}, newTask.id);
  check('task edit: PATCH /tasks persisted', (await api(`/tasks/${newTask.id}`)).body.title === 'Lab 1 – Processes & Threads (v2)');

  // Delete → confirm dialog via portal
  await click(page, `button[aria-label="Delete ${newTask.title} (v2)"]`);
  await page.waitForSelector('.confirm-overlay.is-open');
  check('confirm dialog: portaled to document.body (createPortal)', await page.$eval('.confirm-overlay', (el) => el.parentElement === document.body));
  check('confirm dialog: role=alertdialog + aria-modal', await page.$eval('.confirm', (el) => el.getAttribute('role') === 'alertdialog' && el.getAttribute('aria-modal') === 'true'));
  await sleep(400);
  check('confirm dialog: focus starts on Cancel button', (await page.evaluate(() => document.activeElement?.textContent.trim())) === 'Cancel');
  await sleep(380); await page.screenshot({ path: `${SHOTS}/10-confirm-dialog.png` });
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('.confirm-overlay'), { timeout: 4000 });
  check('confirm dialog: Escape cancels, task still exists', (await api(`/tasks/${newTask.id}`)).status === 200);

  await click(page, `button[aria-label="Delete ${newTask.title} (v2)"]`);
  await page.waitForSelector('.confirm-overlay.is-open');
  await clickText(page, 'Cancel', { selector: '.confirm__actions button' });
  await page.waitForFunction(() => !document.querySelector('.confirm-overlay'), { timeout: 4000 });
  check('confirm dialog: Cancel keeps the task', (await api(`/tasks/${newTask.id}`)).status === 200);

  await click(page, `button[aria-label="Delete ${newTask.title} (v2)"]`);
  await page.waitForSelector('.confirm-overlay.is-open');
  await clickText(page, 'Delete task', { selector: '.confirm__actions button' });
  await page.waitForFunction(() => !document.querySelector('.confirm-overlay'), { timeout: 6000 });
  check('task delete: DELETE /tasks/:id → 404 afterwards', (await api(`/tasks/${newTask.id}`)).status === 404);
  await waitCount(page, '.task-item', total - 1);
  check('task delete: removed from the list + success toast', (await page.$$eval('.toast', (els) => els.map((e) => e.textContent).join(' '))).includes('was deleted'));

  /* ------------------------------------------------------------------ 5. TASK DETAILS */
  console.log('\n=== 5. Task details ===');
  await page.goto(`${BASE}/tasks/2`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.task-detail__title');
  check('task details: dynamic route shows the task', (await page.$eval('.task-detail__title', (e) => e.textContent.trim())) === 'Assignment 3 – Graph Traversal');
  check('task details: breadcrumbs + status badge', (await page.$eval('.breadcrumbs', (e) => e.textContent)).includes('My Tasks') && (await page.$eval('.task-detail__badges', (e) => e.textContent)).includes('To Do'));
  check('task details: course card links to the course', (await page.$eval('.course-mini__head', (e) => e.textContent)).includes('Data Structures & Algorithms'));
  const switchButtons = await page.$$eval('.status-switch__btn', (els) => els.map((e) => e.textContent.trim()));
  check('task details: status switcher with 3 options', switchButtons.join(',') === 'To Do,In Progress,Completed', switchButtons.join(','));
  check('task details: current status is pressed', (await page.$eval('.status-switch__btn[aria-pressed="true"]', (e) => e.textContent.trim())) === 'To Do');
  await sleep(380); await page.screenshot({ path: `${SHOTS}/11-task-details.png`, fullPage: true });

  await click(page, '.status-switch__btn:nth-child(2)');
  await page.waitForFunction(() => fetch('/api/tasks/2').then((r) => r.json()).then((t) => t.status === 'in_progress'), { timeout: 6000 });
  await page.waitForFunction(() => document.querySelector('.task-detail__badges')?.textContent.includes('In Progress'), { timeout: 4000 });
  check('task details: status switch → In Progress saved (PATCH)', (await page.$eval('.status-switch__btn[aria-pressed="true"]', (e) => e.textContent.trim())) === 'In Progress');

  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.task-detail__title');
  check('nested route refresh: /tasks/2 still renders after reload', (await page.$eval('.status-switch__btn[aria-pressed="true"]', (e) => e.textContent.trim())) === 'In Progress');

  await clickText(page, 'Edit task', { selector: '.task-detail__actions button' });
  await page.waitForSelector('.modal-overlay.is-open');
  await sleep(400);
  check('task details: Edit opens prefilled modal with autofocus', (await page.$eval('#task-title', (e) => e.value)).includes('Assignment 3') && (await page.evaluate(() => document.activeElement?.id)) === 'task-title');
  await page.select('#task-priority', 'medium');
  await clickText(page, 'Save changes', { selector: '.modal__footer button' });
  await waitModalGone(page);
  await page.waitForFunction(() => document.querySelector('.task-detail__badges')?.textContent.includes('Medium'), { timeout: 5000 });
  check('task details: edit priority → PATCH persisted', (await api('/tasks/2')).body.priority === 'medium');

  await clickText(page, 'Delete task', { selector: '.task-detail__actions button' });
  await page.waitForSelector('.confirm-overlay.is-open');
  await clickText(page, 'Delete task', { selector: '.confirm__actions button' });
  await page.waitForFunction(() => location.pathname === '/tasks', { timeout: 6000 });
  check('task details: delete → navigates back to /tasks', true);
  check('task details: task removed from API', (await api('/tasks/2')).status === 404);

  /* ------------------------------------------------------------------ 6. PROFILE & SETTINGS */
  console.log('\n=== 6. Profile & Settings ===');
  await page.goto(`${BASE}/profile`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('#profile-name');
  check('profile: page title', (await page.$eval('.page-header__title', (e) => e.textContent.trim())) === 'Profile & Settings');
  check('profile: form prefilled from API', (await page.$eval('#profile-name', (e) => e.value)) === 'Omar Khaled' && (await page.$eval('#profile-email', (e) => e.value)).includes('@'));
  check('profile: Save disabled while unchanged', await page.$eval('.form__actions button[type="submit"]', (e) => e.disabled));
  await sleep(380); await page.screenshot({ path: `${SHOTS}/12-profile.png`, fullPage: true });

  await replaceText(page, '#profile-email', 'not-an-email');
  await clickText(page, 'Save changes', { selector: '.form__actions button[type="submit"]' });
  await sleep(400);
  const emailErrors = await page.$$eval('.field__error', (els) => els.map((e) => e.textContent.trim()));
  check('profile validation: invalid email rejected', emailErrors.some((e) => e.includes('valid email')), emailErrors.join(' | '));

  await replaceText(page, '#profile-email', 'omar.khaled@campusflow.app');
  await replaceText(page, '#profile-name', 'Omar Khaled Ali');
  await clickText(page, 'Save changes', { selector: '.form__actions button[type="submit"]' });
  await page.waitForFunction(() => fetch('/api/profile/1').then((r) => r.json()).then((p) => p.name === 'Omar Khaled Ali'), { timeout: 6000 });
  await page.waitForFunction(() => document.querySelector('.topbar__user-name')?.textContent === 'Omar Khaled Ali', { timeout: 4000 });
  check('profile edit: PATCH /profile/1 persisted + topbar updates', true);
  check('profile edit: success toast', (await page.$$eval('.toast', (els) => els.map((e) => e.textContent).join(' '))).includes('profile has been updated'));
  check('profile: Save disabled again after saving', await page.$eval('.form__actions button[type="submit"]', (e) => e.disabled));

  await click(page, 'button[aria-label="Emerald"]');
  await clickText(page, 'Save changes', { selector: '.form__actions button[type="submit"]' });
  await page.waitForFunction(() => fetch('/api/profile/1').then((r) => r.json()).then((p) => p.avatarColor === 'emerald'), { timeout: 6000 });
  check('profile edit: avatar colour saved', true);

  // Theme selection from the profile page
  await clickText(page, 'Dark mode', { exact: false, selector: '.theme-option' });
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark', { timeout: 5000 });
  await page.waitForFunction(() => fetch('/api/profile/1').then((r) => r.json()).then((p) => p.theme === 'dark'), { timeout: 6000 });
  check('theme: dark applied + saved on profile (PATCH)', true);
  await sleep(400);
  await sleep(380); await page.screenshot({ path: `${SHOTS}/13-profile-dark.png`, fullPage: true });
  await page.reload({ waitUntil: 'networkidle0' });
  check('theme: survives reload (localStorage before profile loads)', (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark');
  await clickText(page, 'Light mode', { exact: false, selector: '.theme-option' });
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'light', { timeout: 5000 });
  await page.waitForFunction(() => fetch('/api/profile/1').then((r) => r.json()).then((p) => p.theme === 'light'), { timeout: 6000 });
  check('theme: switched back to light (applied + saved)', true);

  /* ------------------------------------------------------------------ 7. NOTIFICATIONS */
  console.log('\n=== 7. Notifications ===');
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.notif > button');
  const bellLabel = await page.$eval('.notif > button', (e) => e.getAttribute('aria-label'));
  await click(page, '.notif > button');
  await page.waitForSelector('.notif__panel');
  const notifItems = await page.$$eval('.notif__item', (els) => els.map((e) => e.textContent));
  check('notifications: bell opens panel with deadline alerts', notifItems.length > 0, `${notifItems.length} items · ${bellLabel}`);
  check('notifications: overdue alert present', notifItems.some((t) => t.includes('overdue')), notifItems.join(' | ').slice(0, 200));
  await sleep(380); await page.screenshot({ path: `${SHOTS}/14-notifications.png` });
  const firstNotifHref = notifItems.length ? await page.$eval('.notif__item', (e) => e.textContent.slice(0, 40)) : '';
  if (await page.$('.notif__header .link-btn')) {
    await click(page, '.notif__header .link-btn');
    await page.waitForFunction(() => !document.querySelector('.notif__count'), { timeout: 4000 });
    check('notifications: "Mark all as read" clears the unread badge', true);
  } else {
    check('notifications: unread badge logic', false, 'no mark-all button');
  }
  await click(page, '.notif__item');
  await page.waitForFunction(() => location.pathname.startsWith('/tasks/'), { timeout: 5000 });
  check('notifications: clicking an alert opens the task', true, firstNotifHref);

  /* ------------------------------------------------------------------ 8. 404 + UNKNOWN IDS + SIDEBAR */
  console.log('\n=== 8. Not found, unknown ids, sidebar ===');
  await page.goto(`${BASE}/does/not/exist`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.not-found');
  check('not found: 404 page for unknown route', (await page.$eval('.not-found__title', (e) => e.textContent)).includes('detour'));
  check('not found: topbar title says Page Not Found', (await page.$eval('.topbar__page', (e) => e.textContent.trim())) === 'Page Not Found');
  await sleep(380); await page.screenshot({ path: `${SHOTS}/15-not-found.png`, fullPage: true });
  await clickText(page, 'Back to dashboard', { selector: '.not-found__actions a' });
  await page.waitForFunction(() => location.pathname === '/dashboard');

  await page.goto(`${BASE}/courses/9999`, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => document.body.textContent.includes('Course not found'));
  check('unknown course id: friendly "Course not found" state', true);
  await page.goto(`${BASE}/tasks/9999`, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => document.body.textContent.includes('Task not found'));
  check('unknown task id: friendly "Task not found" state', true);

  await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.sidebar__collapse');
  await click(page, '.sidebar__collapse');
  await page.waitForFunction(() => document.querySelector('.app-shell').classList.contains('is-collapsed'));
  await sleep(450); // let the 220ms grid-template-columns transition finish before measuring
  const railWidth = await page.$eval('.sidebar', (e) => Math.round(e.getBoundingClientRect().width));
  check('sidebar: collapses to icon rail on desktop', railWidth < 110, `width=${railWidth}`);
  await page.reload({ waitUntil: 'networkidle0' });
  check('sidebar: collapsed state persisted across reload', await page.$eval('.app-shell', (e) => e.classList.contains('is-collapsed')));
  await click(page, '.sidebar__collapse');
  await page.waitForFunction(() => !document.querySelector('.app-shell').classList.contains('is-collapsed'));

  /* ------------------------------------------------------------------ 9. API FAILURE STATE */
  console.log('\n=== 9. API failure handling ===');
  const errorsBefore = consoleErrors.length;
  await page.setRequestInterception(true);
  const abortApi = (req) => (req.url().includes('/api/') ? req.abort() : req.continue());
  page.on('request', abortApi);
  await page.goto(`${BASE}/tasks`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.error-state', { timeout: 8000 });
  const errText = await page.$eval('.error-state', (e) => e.textContent);
  check('API down: friendly error state with retry button', errText.includes('Campus Flow API') && errText.includes('Try again'), errText.trim().slice(0, 160));
  await sleep(380); await page.screenshot({ path: `${SHOTS}/16-error-state.png` });
  page.off('request', abortApi);
  await page.setRequestInterception(false);
  await clickText(page, 'Try again', { selector: '.error-state button' });
  await page.waitForSelector('.task-item', { timeout: 8000 });
  check('API down: "Try again" reloads data after recovery', true);
  const expectedErrLogs = consoleErrors.slice(errorsBefore).filter((t) => /ERR_FAILED|Failed to load resource|net::ERR|status of 4|status of 5|404|Failed to fetch/i.test(t));
  const unexpected = consoleErrors.slice(errorsBefore).filter((t) => !expectedErrLogs.includes(t));
  check('API down: no unexpected console errors', unexpected.length === 0, unexpected.join(' || ').slice(0, 200));

  /* ------------------------------------------------------------------ 10. MOBILE */
  console.log('\n=== 10. Responsive (390×844) ===');
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.hero');
  await sleep(400);
  let overflow = await measureOverflow(page);
  check('mobile: dashboard has no horizontal overflow', overflow <= 1, `overflow=${overflow}px`);
  check('mobile: hamburger button visible', await page.$eval('.topbar__menu', (e) => getComputedStyle(e).display !== 'none'));
  check('mobile: topbar search hidden on small screens', await page.$eval('.topbar__search', (e) => getComputedStyle(e).display === 'none'));
  await sleep(380); await page.screenshot({ path: `${SHOTS}/17-mobile-dashboard.png`, fullPage: true });
  await click(page, '.topbar__menu');
  await sleep(450);
  const drawer = await page.$eval('.sidebar', (e) => ({ left: Math.round(e.getBoundingClientRect().left), width: Math.round(e.getBoundingClientRect().width), open: e.classList.contains('is-open') }));
  check('mobile: drawer slides in from the left', drawer.open && drawer.left >= -1 && drawer.width <= 320, JSON.stringify(drawer));
  await sleep(380); await page.screenshot({ path: `${SHOTS}/18-mobile-nav.png` });
  await click(page, '.sidebar-backdrop');
  await sleep(450);
  check('mobile: backdrop click closes the drawer', await page.$eval('.sidebar', (e) => !e.classList.contains('is-open') && e.getBoundingClientRect().right <= 0));

  await page.goto(`${BASE}/tasks`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.task-item');
  overflow = await measureOverflow(page);
  check('mobile: tasks page has no horizontal overflow', overflow <= 1, `overflow=${overflow}px`);
  await sleep(380); await page.screenshot({ path: `${SHOTS}/19-mobile-tasks.png`, fullPage: true });
  await page.goto(`${BASE}/courses`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.course-card');
  overflow = await measureOverflow(page);
  check('mobile: courses page has no horizontal overflow', overflow <= 1, `overflow=${overflow}px`);
  await page.goto(`${BASE}/tasks/1`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.task-detail__title');
  overflow = await measureOverflow(page);
  check('mobile: task details has no horizontal overflow', overflow <= 1, `overflow=${overflow}px`);
  await sleep(380); await page.screenshot({ path: `${SHOTS}/20-mobile-task-details.png`, fullPage: true });
  await page.goto(`${BASE}/profile`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('#profile-name');
  overflow = await measureOverflow(page);
  check('mobile: profile page has no horizontal overflow', overflow <= 1, `overflow=${overflow}px`);
  await sleep(380); await page.screenshot({ path: `${SHOTS}/21-mobile-profile.png`, fullPage: true });

  // Mobile task modal (bottom sheet)
  await page.goto(`${BASE}/tasks`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.task-item');
  await clickText(page, 'Add task', { selector: '.page-header__actions button' });
  await page.waitForSelector('.modal-overlay.is-open');
  await sleep(350);
  await sleep(380); await page.screenshot({ path: `${SHOTS}/22-mobile-task-modal.png` });
  await page.keyboard.press('Escape');

  /* ------------------------------------------------------------------ 11. CONSOLE HYGIENE */
  console.log('\n=== 11. Console hygiene ===');
  // The API-failure test intentionally aborts requests, which Chrome logs as net::ERR_FAILED.
  const realErrors = consoleErrors.filter((t) => !t.includes('net::ERR_FAILED'));
  check('no page errors or unexpected console errors during the run', realErrors.length === 0, realErrors.slice(0, 3).join(' || ').slice(0, 300));

  await browser.close();

  console.log(`\n================ SUMMARY: ${passed} passed, ${failed} failed ================`);
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error('E2E CRASHED:', err);
  process.exit(2);
});
