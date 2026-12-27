const STORAGE_KEY = 'mylife_mrparadox_app_v1';
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'fa-house' },
  { id: 'routine', label: 'Daily Routine', icon: 'fa-clock' },
  { id: 'habits', label: 'Habit Tracker', icon: 'fa-check-double' },
  { id: 'reminders', label: 'Reminders', icon: 'fa-bell' },
  { id: 'food', label: 'Food & Water', icon: 'fa-utensils' },
  { id: 'sleep', label: 'Sleep Tracker', icon: 'fa-bed' },
  { id: 'study', label: 'Study Log', icon: 'fa-graduation-cap' },
  { id: 'entertainment', label: 'Movies & Books', icon: 'fa-film' },
  { id: 'analytics', label: 'Statistics', icon: 'fa-chart-pie' },
  { id: 'tasks', label: 'Tasks', icon: 'fa-calendar-check' },
  { id: 'journal', label: 'Journal', icon: 'fa-book-open' },
  { id: 'settings', label: 'Settings', icon: 'fa-gear' }
];
const QUOTES = [
  'Small daily improvements over time lead to stunning results.',
  'Discipline is choosing between what you want now and what you want most.',
  'Consistency beats intensity when building a better life.'
];

const todayStr = () => new Date().toISOString().split('T')[0];
const pastDateStr = (d) => { const x = new Date(); x.setDate(x.getDate() - d); return x.toISOString().split('T')[0]; };

function defaultData() {
  const today = todayStr();
  return {
    settings: { theme: 'light', userName: 'Mr Paradox', notificationsEnabled: false, soundEnabled: true, journalPin: '' },
    routine: [
      { id: 'r1', title: 'Wake up & Hydrate', start: '05:00', end: '05:15', completed: true },
      { id: 'r2', title: 'Morning Study Block', start: '05:00', end: '07:00', completed: true },
      { id: 'r3', title: 'Morning Walk (No Phone)', start: '07:00', end: '07:30', completed: false },
      { id: 'r4', title: 'Evening Study Block', start: '18:00', end: '22:00', completed: false },
      { id: 'r5', title: 'Dinner Break', start: '19:00', end: '20:00', completed: false },
      { id: 'r6', title: 'Sleeping', start: '22:30', end: '05:00', completed: false }
    ],
    habits: [
      { id: 'h1', name: 'Drinking water (8+ glasses)', completedDates: [today] },
      { id: 'h2', name: 'Reading books (20 min)', completedDates: [] },
      { id: 'h3', name: 'Walking without phone', completedDates: [today] },
      { id: 'h4', name: 'Core study blocks', completedDates: [today] },
      { id: 'h5', name: 'Sleeping on time', completedDates: [] }
    ],
    reminders: [
      { id: 'rem1', title: 'Morning Study Start', time: '05:00', enabled: true, lastTriggeredDate: '' },
      { id: 'rem2', title: 'Evening Study Block', time: '18:00', enabled: true, lastTriggeredDate: '' },
      { id: 'rem3', title: 'Wind Down – Phone Away', time: '22:15', enabled: true, lastTriggeredDate: '' }
    ],
    water: { [today]: 4 },
    meals: [{ id: 'm1', date: today, type: 'Breakfast', notes: 'Idli, sambar & water' }],
    sleep: [{ id: 's1', date: pastDateStr(1), bedtime: '22:30', wake: '05:00', duration: 6.5, notes: 'Steady' }],
    study: [
      { id: 'st1', subject: 'Applied Mathematics-I', topic: 'Eigenvalues', hours: 2, date: today, notes: 'Practice problems' },
      { id: 'st2', subject: 'Electronics (ECE)', topic: 'Op-amp circuits', hours: 1.5, date: today, notes: 'Drew inverting/non-inverting diagrams.' }
    ],
    entertainment: [{ id: 'e1', title: 'Interstellar', category: 'Movie', genre: 'Sci-Fi', date: pastDateStr(2), rating: 5 }],
    tasks: [{ id: 't1', title: 'Finish Linear Algebra set', dueDate: today, priority: 'High', completed: false }],
    journal: [{ id: 'j1', date: today, entry: 'Resetting my routine one block at a time.', achievements: 'Morning study done.', goals: 'Keep dinner light.' }]
  };
}

let state = {};
let currentView = 'dashboard';
let activeAlarm = null;
let journalUnlocked = false;
let chartInstances = [];

function loadState() {
  try { state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultData(); }
  catch { state = defaultData(); }
  if (!state.settings?.userName) state.settings = { ...defaultData().settings, ...state.settings, userName: 'Mr Paradox' };
}
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast-anim bg-slate-900 text-white text-sm px-4 py-2.5 rounded-xl shadow-lg';
  el.textContent = msg;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function applyTheme() {
  const dark = state.settings.theme === 'dark';
  document.documentElement.classList.toggle('dark', dark);
  const cls = dark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  ['theme-icon-desktop', 'theme-icon-mobile'].forEach(id => { const el = document.getElementById(id); if (el) el.className = cls; });
}
function toggleDarkMode() { state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark'; saveState(); applyTheme(); render(); }

function renderNav() {
  const name = state.settings.userName || 'Mr Paradox';
  document.getElementById('user-label-desktop').textContent = name;
  document.getElementById('avatar-desktop').textContent = name.charAt(0).toUpperCase();

  document.getElementById('desktop-nav').innerHTML = NAV_ITEMS.map(n => `
    <button onclick="switchView('${n.id}')" class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${currentView === n.id ? 'bg-brand-50 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 font-semibold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}">
      <i class="fa-solid ${n.icon} w-4 text-center"></i><span>${n.label}</span>
    </button>`).join('');

  document.getElementById('mobile-more-grid').innerHTML = NAV_ITEMS.filter(n => !['dashboard','routine','habits','tasks'].includes(n.id)).map(n => `
    <button onclick="switchView('${n.id}');toggleMobileMoreMenu();" class="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 text-xs font-medium">
      <i class="fa-solid ${n.icon} text-lg text-brand-600"></i><span>${n.label}</span>
    </button>`).join('');

  document.querySelectorAll('.mnav-btn').forEach(btn => {
    const active = btn.dataset.mnav === currentView;
    btn.className = `mnav-btn flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl ${active ? 'text-brand-600 dark:text-brand-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}`;
  });
}

function switchView(v) { currentView = v; document.getElementById('mobile-header-title').textContent = NAV_ITEMS.find(n => n.id === v)?.label || 'MY LIFE'; render(); }
function toggleMobileMoreMenu() { document.getElementById('mobile-more-drawer').classList.toggle('hidden'); }

function render() {
  renderNav();
  chartInstances.forEach(c => c.destroy());
  chartInstances = [];
  const host = document.getElementById('app-content');
  const today = todayStr();
  const name = state.settings.userName || 'Mr Paradox';

  if (currentView === 'dashboard') {
    const doneR = state.routine.filter(r => r.completed).length;
    const pct = state.routine.length ? Math.round((doneR / state.routine.length) * 100) : 0;
    const doneH = state.habits.filter(h => h.completedDates.includes(today)).length;
    const quote = QUOTES[new Date().getDate() % QUOTES.length];
    host.innerHTML = `<div class="view-section space-y-6">
      <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p class="text-xs uppercase tracking-wider text-brand-600 font-semibold">${new Date().toDateString()}</p>
          <h2 class="text-2xl font-extrabold mt-1">Welcome back, ${name}</h2>
          <p class="text-sm text-slate-500 mt-1 italic">"${quote}"</p>
        </div>
        <div class="text-right"><div id="live-clock" class="text-2xl font-bold tabular-nums"></div><div class="text-xs text-slate-400">Daily Progress: ${pct}%</div></div>
      </div>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800"><p class="text-xs text-slate-400">Routine</p><p class="text-2xl font-bold mt-1">${doneR}/${state.routine.length}</p></div>
        <div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800"><p class="text-xs text-slate-400">Habits Today</p><p class="text-2xl font-bold mt-1">${doneH}/${state.habits.length}</p></div>
        <div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800"><p class="text-xs text-slate-400">Water</p><p class="text-2xl font-bold mt-1">${state.water[today] || 0} glasses</p></div>
        <div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800"><p class="text-xs text-slate-400">Pending Tasks</p><p class="text-2xl font-bold mt-1">${state.tasks.filter(t => !t.completed).length}</p></div>
      </div>
    </div>`;
    updateClock();
  } else if (currentView === 'routine') {
    host.innerHTML = `<div class="view-section space-y-4">
      <h2 class="text-xl font-bold">Daily Routine</h2>
      <form onsubmit="addRoutine(event)" class="flex flex-wrap gap-2 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <input id="r-title" required placeholder="Activity" class="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <input id="r-start" type="time" required value="08:00" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <input id="r-end" type="time" required value="08:30" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <button class="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold">Add</button>
      </form>
      <div class="space-y-2">${state.routine.map(r => `
        <div class="flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <label class="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" ${r.completed ? 'checked' : ''} onchange="toggleRoutine('${r.id}')" class="w-4 h-4 accent-brand-600" />
            <div><p class="font-medium ${r.completed ? 'line-through text-slate-400' : ''}">${r.title}</p><p class="text-xs text-slate-400">${r.start} – ${r.end}</p></div>
          </label>
          <button onclick="delItem('routine','${r.id}')" class="text-rose-500 text-sm"><i class="fa-solid fa-trash"></i></button>
        </div>`).join('')}</div>
    </div>`;
  } else if (currentView === 'habits') {
    host.innerHTML = `<div class="view-section space-y-4">
      <h2 class="text-xl font-bold">Habit Tracker</h2>
      <form onsubmit="addHabit(event)" class="flex gap-2 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <input id="h-name" required placeholder="New habit..." class="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <button class="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold">Add</button>
      </form>
      <div class="space-y-2">${state.habits.map(h => {
        const done = h.completedDates.includes(today);
        return `<div class="flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <button onclick="toggleHabit('${h.id}')" class="flex items-center gap-3 text-left">
            <span class="w-6 h-6 rounded-full flex items-center justify-center ${done ? 'bg-tealaccent-500 text-white' : 'border border-slate-300'}"><i class="fa-solid fa-check text-xs"></i></span>
            <span class="font-medium ${done ? 'line-through text-slate-400' : ''}">${h.name}</span>
          </button>
          <button onclick="delItem('habits','${h.id}')" class="text-rose-500 text-sm"><i class="fa-solid fa-trash"></i></button>
        </div>`;
      }).join('')}</div>
    </div>`;
  } else if (currentView === 'reminders') {
    host.innerHTML = `<div class="view-section space-y-4">
      <div class="flex items-center justify-between"><h2 class="text-xl font-bold">Reminders & Alarms</h2><button onclick="requestNotifPerm()" class="px-3 py-1.5 rounded-xl bg-brand-600 text-white text-xs font-semibold">Enable Alerts</button></div>
      <form onsubmit="addReminder(event)" class="flex flex-wrap gap-2 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <input id="rem-title" required placeholder="Reminder title" class="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <input id="rem-time" type="time" required value="20:30" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <button class="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold">Add</button>
      </form>
      <div class="space-y-2">${state.reminders.map(r => `
        <div class="flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div><p class="font-medium">${r.title}</p><p class="text-xs text-slate-400">${r.time}</p></div>
          <div class="flex items-center gap-3">
            <input type="checkbox" ${r.enabled ? 'checked' : ''} onchange="toggleRem('${r.id}')" class="w-4 h-4 accent-brand-600" />
            <button onclick="delItem('reminders','${r.id}')" class="text-rose-500 text-sm"><i class="fa-solid fa-trash"></i></button>
          </div>
        </div>`).join('')}</div>
    </div>`;
  } else if (currentView === 'food') {
    const w = state.water[today] || 0;
    host.innerHTML = `<div class="view-section space-y-4">
      <h2 class="text-xl font-bold">Food & Water</h2>
      <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div><p class="text-xs text-slate-400">Water Today</p><p class="text-2xl font-bold">${w} glasses</p></div>
        <div class="flex gap-2">
          <button onclick="changeWater(-1)" class="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold">-</button>
          <button onclick="changeWater(1)" class="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold">+1 Glass</button>
        </div>
      </div>
      <form onsubmit="addMeal(event)" class="flex flex-wrap gap-2 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <select id="m-type" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm"><option>Breakfast</option><option>Lunch</option><option>Snacks</option><option>Dinner</option></select>
        <input id="m-notes" required placeholder="What did you eat?" class="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <button class="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold">Log</button>
      </form>
      <div class="space-y-2">${state.meals.map(m => `<div class="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-between"><div><span class="text-xs font-semibold text-brand-600">${m.type}</span><p class="text-sm">${m.notes}</p></div><button onclick="delItem('meals','${m.id}')" class="text-rose-500 text-sm"><i class="fa-solid fa-trash"></i></button></div>`).join('')}</div>
    </div>`;
  } else if (currentView === 'sleep') {
    host.innerHTML = `<div class="view-section space-y-4">
      <h2 class="text-xl font-bold">Sleep Tracker</h2>
      <form onsubmit="addSleep(event)" class="flex flex-wrap gap-2 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <input id="s-bed" type="time" value="22:30" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <input id="s-wake" type="time" value="05:00" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <input id="s-notes" placeholder="Notes" class="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <button class="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold">Save</button>
      </form>
      <div class="space-y-2">${state.sleep.map(s => `<div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-between"><div><p class="font-semibold">${s.duration} hrs <span class="text-xs text-slate-400">(${s.date})</span></p><p class="text-xs text-slate-500">${s.bedtime} → ${s.wake} • ${s.notes || ''}</p></div><button onclick="delItem('sleep','${s.id}')" class="text-rose-500 text-sm"><i class="fa-solid fa-trash"></i></button></div>`).join('')}</div>
    </div>`;
  } else if (currentView === 'study') {
    host.innerHTML = `<div class="view-section space-y-4">
      <h2 class="text-xl font-bold">Study & Learning Log</h2>
      <form onsubmit="addStudy(event)" class="flex flex-wrap gap-2 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <input id="st-sub" required placeholder="Subject" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <input id="st-top" required placeholder="Topic" class="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <input id="st-hrs" type="number" step="0.5" min="0.5" value="1" class="w-20 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <button class="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold">Log</button>
      </form>
      <div class="space-y-2">${state.study.map(s => `<div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-between"><div><p class="font-semibold">${s.subject} — ${s.topic}</p><p class="text-xs text-slate-500">${s.hours} hrs • ${s.notes || ''}</p></div><button onclick="delItem('study','${s.id}')" class="text-rose-500 text-sm"><i class="fa-solid fa-trash"></i></button></div>`).join('')}</div>
    </div>`;
  } else if (currentView === 'entertainment') {
    host.innerHTML = `<div class="view-section space-y-4">
      <h2 class="text-xl font-bold">Movies, Books & Hobbies</h2>
      <form onsubmit="addEnt(event)" class="flex flex-wrap gap-2 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <input id="e-title" required placeholder="Title" class="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <select id="e-cat" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm"><option>Movie</option><option>Book</option><option>Music</option><option>Hobby</option></select>
        <input id="e-genre" placeholder="Genre" class="w-28 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <button class="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold">Add</button>
      </form>
      <div class="space-y-2">${state.entertainment.map(e => `<div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-between"><div><p class="font-semibold">${e.title} <span class="text-xs text-brand-600">(${e.category})</span></p><p class="text-xs text-slate-400">${e.genre || ''} • ${e.date}</p></div><button onclick="delItem('entertainment','${e.id}')" class="text-rose-500 text-sm"><i class="fa-solid fa-trash"></i></button></div>`).join('')}</div>
    </div>`;
  } else if (currentView === 'tasks') {
    host.innerHTML = `<div class="view-section space-y-4">
      <h2 class="text-xl font-bold">Tasks & Deadlines</h2>
      <form onsubmit="addTask(event)" class="flex flex-wrap gap-2 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <input id="t-title" required placeholder="Task title" class="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <select id="t-prio" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm"><option>High</option><option>Medium</option><option>Low</option></select>
        <button class="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold">Add</button>
      </form>
      <div class="space-y-2">${state.tasks.map(t => `<div class="flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <label class="flex items-center gap-3 cursor-pointer"><input type="checkbox" ${t.completed ? 'checked' : ''} onchange="toggleTask('${t.id}')" class="w-4 h-4 accent-brand-600" /><span class="${t.completed ? 'line-through text-slate-400' : ''}">${t.title}</span></label>
        <button onclick="delItem('tasks','${t.id}')" class="text-rose-500 text-sm"><i class="fa-solid fa-trash"></i></button>
      </div>`).join('')}</div>
    </div>`;
  } else if (currentView === 'journal') {
    if (state.settings.journalPin && !journalUnlocked) {
      host.innerHTML = `<div class="max-w-sm mx-auto bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
        <h2 class="font-bold text-lg">Journal Locked</h2>
        <input id="pin-check" type="password" placeholder="Enter PIN" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-center" />
        <button onclick="unlockJournal()" class="w-full py-2 rounded-xl bg-brand-600 text-white font-semibold">Unlock</button>
      </div>`;
      return;
    }
    host.innerHTML = `<div class="view-section space-y-4">
      <h2 class="text-xl font-bold">Personal Journal</h2>
      <form onsubmit="addJournal(event)" class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
        <textarea id="j-entry" required rows="3" placeholder="How was your day?" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm"></textarea>
        <input id="j-ach" placeholder="Achievements" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <input id="j-goals" placeholder="Tomorrow's goals" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
        <button class="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold">Save Entry</button>
      </form>
      <div class="space-y-2">${state.journal.map(j => `<div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800"><p class="text-xs text-slate-400">${j.date}</p><p class="text-sm mt-1">${j.entry}</p></div>`).join('')}</div>
    </div>`;
  } else if (currentView === 'analytics') {
    host.innerHTML = `<div class="view-section space-y-4"><h2 class="text-xl font-bold">Statistics</h2><div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800"><canvas id="studyChart" height="140"></canvas></div></div>`;
    const ctx = document.getElementById('studyChart');
    if (ctx && window.Chart) {
      chartInstances.push(new Chart(ctx, { type: 'bar', data: { labels: state.study.map(s => s.subject), datasets: [{ label: 'Hours', data: state.study.map(s => s.hours), backgroundColor: '#4f46e5' }] } }));
    }
  } else {
    host.innerHTML = `<div class="view-section space-y-4 max-w-lg">
      <h2 class="text-xl font-bold">Settings & Backup</h2>
      <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
        <label class="block text-xs font-semibold text-slate-500">Display Name</label>
        <div class="flex gap-2">
          <input id="set-name" value="${name}" class="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
          <button onclick="saveName()" class="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold">Save</button>
        </div>
        <label class="block text-xs font-semibold text-slate-500 pt-2">Journal PIN (optional)</label>
        <div class="flex gap-2">
          <input id="set-pin" value="${state.settings.journalPin || ''}" placeholder="4-digit PIN" class="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" />
          <button onclick="savePin()" class="px-4 py-2 rounded-xl bg-slate-800 text-white text-sm font-semibold">Set PIN</button>
        </div>
        <div class="flex gap-2 pt-3">
          <button onclick="exportJson()" class="px-4 py-2 rounded-xl bg-tealaccent-600 text-white text-sm font-semibold">Export JSON</button>
          <button onclick="resetData()" class="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold">Reset Sample</button>
        </div>
      </div>
    </div>`;
  }
}

function saveName() { state.settings.userName = document.getElementById('set-name').value.trim() || 'Mr Paradox'; saveState(); render(); toast('Name updated'); }
function savePin() { state.settings.journalPin = document.getElementById('set-pin').value.trim(); saveState(); toast('PIN saved'); }
function unlockJournal() { if (document.getElementById('pin-check').value === state.settings.journalPin) { journalUnlocked = true; render(); } else toast('Wrong PIN'); }
function exportJson() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
  a.download = `my-life-backup-${todayStr()}.json`;
  a.click();
}
function resetData() { state = defaultData(); saveState(); render(); toast('Sample data restored'); }

function addRoutine(e) {
  e.preventDefault();
  state.routine.push({
    id: 'r' + Date.now(),
    title: document.getElementById('r-title').value,
    start: document.getElementById('r-start').value,
    end: document.getElementById('r-end').value,
    completed: false
  });
  saveState();
  render();
}
function toggleRoutine(id) { const x = state.routine.find(r => r.id === id); if (x) { x.completed = !x.completed; saveState(); render(); } }
function addHabit(e) { e.preventDefault(); state.habits.push({ id: 'h'+Date.now(), name: document.getElementById('h-name').value, completedDates: [] }); saveState(); render(); }
function toggleHabit(id) { const t = todayStr(), h = state.habits.find(x => x.id === id); if (!h) return; h.completedDates = h.completedDates.includes(t) ? h.completedDates.filter(d => d !== t) : [...h.completedDates, t]; saveState(); render(); }
function addReminder(e) { e.preventDefault(); state.reminders.push({ id: 'rem'+Date.now(), title: document.getElementById('rem-title').value, time: document.getElementById('rem-time').value, enabled: true, lastTriggeredDate: '' }); saveState(); render(); }
function toggleRem(id) { const x = state.reminders.find(r => r.id === id); if (x) { x.enabled = !x.enabled; saveState(); } }
function changeWater(d) { const t = todayStr(); state.water[t] = Math.max(0, (state.water[t] || 0) + d); saveState(); render(); }
function addMeal(e) { e.preventDefault(); state.meals.unshift({ id: 'm'+Date.now(), date: todayStr(), type: document.getElementById('m-type').value, notes: document.getElementById('m-notes').value }); saveState(); render(); }
function addSleep(e) { e.preventDefault(); const b = document.getElementById('s-bed').value, w = document.getElementById('s-wake').value; state.sleep.unshift({ id: 's'+Date.now(), date: todayStr(), bedtime: b, wake: w, duration: 6.5, notes: document.getElementById('s-notes').value }); saveState(); render(); }
function addStudy(e) { e.preventDefault(); state.study.unshift({ id: 'st'+Date.now(), subject: document.getElementById('st-sub').value, topic: document.getElementById('st-top').value, hours: Number(document.getElementById('st-hrs').value) || 1, date: todayStr() }); saveState(); render(); }
function addEnt(e) { e.preventDefault(); state.entertainment.unshift({ id: 'e'+Date.now(), title: document.getElementById('e-title').value, category: document.getElementById('e-cat').value, genre: document.getElementById('e-genre').value, date: todayStr() }); saveState(); render(); }
function addTask(e) { e.preventDefault(); state.tasks.unshift({ id: 't'+Date.now(), title: document.getElementById('t-title').value, priority: document.getElementById('t-prio').value, completed: false }); saveState(); render(); }
function toggleTask(id) { const x = state.tasks.find(t => t.id === id); if (x) { x.completed = !x.completed; saveState(); render(); } }
function addJournal(e) { e.preventDefault(); state.journal.unshift({ id: 'j'+Date.now(), date: todayStr(), entry: document.getElementById('j-entry').value, achievements: document.getElementById('j-ach').value, goals: document.getElementById('j-goals').value }); saveState(); render(); }
function delItem(key, id) { state[key] = state[key].filter(x => x.id !== id); saveState(); render(); }

async function requestNotifPerm() {
  if (!('Notification' in window)) return toast('Notifications not supported');
  const res = await Notification.requestPermission();
  state.settings.notificationsEnabled = res === 'granted';
  saveState();
  toast(res === 'granted' ? 'Notifications enabled' : 'Permission denied');
}

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination); o.frequency.value = 660; g.gain.value = 0.08;
    o.start(); setTimeout(() => { o.stop(); ctx.close(); }, 600);
  } catch {}
}

function checkReminders() {
  const now = new Date();
  const hhmm = now.toTimeString().slice(0, 5);
  const today = todayStr();
  state.reminders.forEach(r => {
    if (r.enabled && r.time === hhmm && r.lastTriggeredDate !== today) {
      r.lastTriggeredDate = today; saveState();
      activeAlarm = r;
      document.getElementById('alarm-modal-title').textContent = r.title;
      document.getElementById('alarm-modal-time').textContent = `Scheduled for ${r.time}`;
      document.getElementById('alarm-modal').classList.remove('hidden');
      playChime();
      if (Notification.permission === 'granted') new Notification('MY LIFE', { body: r.title });
    }
  });
}
function dismissActiveAlarm() { document.getElementById('alarm-modal').classList.add('hidden'); activeAlarm = null; }
function snoozeActiveAlarm() {
  if (!activeAlarm) return;
  const [h, m] = activeAlarm.time.split(':').map(Number);
  const d = new Date(); d.setHours(h, m + 10);
  activeAlarm.time = d.toTimeString().slice(0, 5);
  activeAlarm.lastTriggeredDate = '';
  saveState(); dismissActiveAlarm(); toast('Snoozed 10 min');
}

function updateClock() {
  const el = document.getElementById('live-clock');
  if (el) el.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

loadState();
applyTheme();
render();
setInterval(() => { updateClock(); checkReminders(); }, 15000);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
