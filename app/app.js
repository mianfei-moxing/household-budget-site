/* Hearth Ledger — household budget app.
   Plain JavaScript, no libraries, no network. All data lives in localStorage. */

'use strict';

var STORE_KEY = 'hearth-ledger-v1';
var MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

var CATEGORIES = [
  { name: 'Groceries', color: '#2e6b4f' },
  { name: 'Dining out', color: '#d9932c' },
  { name: 'Transport', color: '#33658a' },
  { name: 'Housing', color: '#7b5ea7' },
  { name: 'Utilities', color: '#4a9a8c' },
  { name: 'Entertainment', color: '#c96a5e' },
  { name: 'Health', color: '#8a6d3b' },
  { name: 'Shopping & clothing', color: '#5b7d9c' },
  { name: 'Other', color: '#8a8f98' }
];

function catColor(name) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].name === name) return CATEGORIES[i].color;
  }
  return '#8a8f98';
}

/* Monthly budget per category — the household's own plan, editable on the page. */
function defaultBudgets() {
  return {
    'Groceries': 500, 'Dining out': 200, 'Transport': 150, 'Housing': 150,
    'Utilities': 50, 'Entertainment': 80, 'Health': 60, 'Shopping & clothing': 100, 'Other': 50
  };
}

/* ---------- dates: the demo household lives in the current month ---------- */
function nowParts() {
  var n = new Date();
  return { year: n.getFullYear(), month: n.getMonth(), day: n.getDate() };
}
function iso(year, month, day) {
  var m = String(month + 1).padStart(2, '0');
  var d = String(day).padStart(2, '0');
  return year + '-' + m + '-' + d;
}
function monthLabel() {
  var p = nowParts();
  return MONTH_NAMES[p.month] + ' ' + p.year;
}
function prettyDate(s) {
  var parts = s.split('-');
  var m = MONTH_NAMES[Number(parts[1]) - 1];
  return m.slice(0, 3) + ' ' + Number(parts[2]);
}

/* ---------- seed data: a realistic month for a two-adult household ---------- */
function seedData() {
  var p = nowParts();
  var y = p.year, m = p.month;
  var last = Math.min(p.day, 27);
  function on(day) { return iso(y, m, Math.min(day, last)); }
  return {
    income: [
      { id: 'in1', source: 'Jordan — salary (1st half)', amount: 1800, date: on(1) },
      { id: 'in2', source: 'Jordan — salary (2nd half)', amount: 1800, date: on(15) },
      { id: 'in3', source: 'Casey — part-time shifts', amount: 1150, date: on(7) },
      { id: 'in4', source: 'Weekend market stall', amount: 420, date: on(20) }
    ],
    bills: [
      { id: 'b1', name: 'Rent', amount: 1450, dueDay: 1, paid: true },
      { id: 'b2', name: 'Electricity', amount: 132, dueDay: 12, paid: true },
      { id: 'b3', name: 'Internet', amount: 65, dueDay: 18, paid: true },
      { id: 'b4', name: 'Water', amount: 48, dueDay: 20, paid: true },
      { id: 'b5', name: 'Mobile phones', amount: 90, dueDay: 25, paid: false },
      { id: 'b6', name: 'Car insurance', amount: 118, dueDay: 9, paid: true },
      { id: 'b7', name: 'Streaming', amount: 16, dueDay: 5, paid: true }
    ],
    expenses: [
      { id: 'e1', note: 'Weekly shop — supermarket', category: 'Groceries', amount: 148.20, date: on(2) },
      { id: 'e2', note: 'Fuel', category: 'Transport', amount: 52.00, date: on(3) },
      { id: 'e3', note: 'Pizza night', category: 'Dining out', amount: 38.50, date: on(4) },
      { id: 'e4', note: 'Weekly shop — supermarket', category: 'Groceries', amount: 132.75, date: on(9) },
      { id: 'e5', note: 'Bus passes', category: 'Transport', amount: 46.00, date: on(10) },
      { id: 'e6', note: 'Cinema tickets', category: 'Entertainment', amount: 32.00, date: on(11) },
      { id: 'e7', note: 'Pharmacy', category: 'Health', amount: 24.60, date: on(12) },
      { id: 'e8', note: 'Weekly shop — market', category: 'Groceries', amount: 96.40, date: on(16) },
      { id: 'e9', note: 'Lunch with friends', category: 'Dining out', amount: 47.25, date: on(17) },
      { id: 'e10', note: 'Fuel', category: 'Transport', amount: 48.90, date: on(18) },
      { id: 'e11', note: 'New curtains', category: 'Housing', amount: 64.00, date: on(19) },
      { id: 'e12', note: 'Weekly shop — supermarket', category: 'Groceries', amount: 108.90, date: on(23) },
      { id: 'e13', note: 'Kids’ shoes', category: 'Shopping & clothing', amount: 74.00, date: on(24) },
      { id: 'e14', note: 'Takeaway', category: 'Dining out', amount: 42.80, date: on(25) },
      { id: 'e15', note: 'Board game night', category: 'Entertainment', amount: 26.00, date: on(26) },
      { id: 'e16', note: 'Cleaning supplies', category: 'Housing', amount: 31.50, date: on(27) }
    ],
    goals: [
      { id: 'g1', name: 'Emergency fund', target: 5000, saved: 3150 },
      { id: 'g2', name: 'Summer holiday', target: 1200, saved: 640 },
      { id: 'g3', name: 'New laptop', target: 900, saved: 210 }
    ],
    budgets: defaultBudgets()
  };
}

/* ---------- storage ---------- */
function loadData() {
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      var d = JSON.parse(raw);
      if (d && d.income && d.bills && d.expenses && d.goals) {
        /* v2 saved data used "Shopping" — now "Shopping & clothing". */
        if (d.budgets && typeof d.budgets['Shopping'] === 'number') {
          if (typeof d.budgets['Shopping & clothing'] !== 'number') d.budgets['Shopping & clothing'] = d.budgets['Shopping'];
          delete d.budgets['Shopping'];
        }
        d.expenses.forEach(function (e) { if (e.category === 'Shopping') e.category = 'Shopping & clothing'; });
        /* Older saved data has no budgets yet — fill in the defaults. */
        if (!d.budgets) d.budgets = defaultBudgets();
        else {
          var defs = defaultBudgets();
          CATEGORIES.forEach(function (c) {
            if (typeof d.budgets[c.name] !== 'number') d.budgets[c.name] = defs[c.name];
          });
        }
        return d;
      }
    }
  } catch (e) { /* fall through to seed */ }
  var fresh = seedData();
  saveData(fresh);
  return fresh;
}
function saveData(d) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) { /* storage full or off */ }
}
var data = loadData();

/* ---------- helpers ---------- */
function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function money0(n) {
  return '$' + Math.round(Number(n)).toLocaleString('en-US');
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function sum(list) {
  var t = 0;
  for (var i = 0; i < list.length; i++) t += Number(list[i].amount) || 0;
  return t;
}
function newId(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1000);
}
function byDateDesc(a, b) { return b.date < a.date ? -1 : (b.date > a.date ? 1 : 0); }
function monthIncome() { return sum(data.income); }
function monthBillsPaid() {
  return sum(data.bills.filter(function (b) { return b.paid; }));
}
function monthSpent() { return sum(data.expenses); }
function monthLeft() { return monthIncome() - monthBillsPaid() - monthSpent(); }
function spentByCategory() {
  var out = {};
  data.expenses.forEach(function (e) {
    out[e.category] = (out[e.category] || 0) + Number(e.amount);
  });
  return out;
}
function monthExpenses() {
  var p = nowParts();
  var prefix = iso(p.year, p.month, 1).slice(0, 7);
  return data.expenses.filter(function (e) { return e.date.slice(0, 7) === prefix; });
}
function spentByCategoryMonth() {
  var out = {};
  monthExpenses().forEach(function (e) {
    out[e.category] = (out[e.category] || 0) + Number(e.amount);
  });
  return out;
}
function topCategory() {
  var by = spentByCategory(), best = null, bestAmt = 0;
  Object.keys(by).forEach(function (k) { if (by[k] > bestAmt) { bestAmt = by[k]; best = k; } });
  return { name: best, amount: bestAmt };
}

/* ---------- routing ---------- */
function route() {
  var h = (location.hash || '#/').replace(/^#\/?/, '');
  return h.split('/')[0] || '';
}
function setActiveNav(r) {
  var links = document.querySelectorAll('.nav-inner a');
  links.forEach(function (a) {
    a.classList.toggle('active', (a.getAttribute('data-route') || '') === r);
  });
}
function render() {
  var r = route();
  setActiveNav(r);
  var view = document.getElementById('view');
  if (r === 'income') view.innerHTML = viewIncome();
  else if (r === 'bills') view.innerHTML = viewBills();
  else if (r === 'spending') view.innerHTML = viewSpending();
  else if (r === 'reports') view.innerHTML = viewReports();
  else if (r === 'goals') view.innerHTML = viewGoals();
  else if (r === 'tips') view.innerHTML = viewTips();
  else view.innerHTML = viewOverview();
  bindCommon();
  if (r === '') drawDonut();
  if (r === 'spending') { drawBars(); drawBudgets(); drawWeekChart(); }
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', render);

/* ---------- shared bits ---------- */
function billStatus(b) {
  var today = nowParts().day;
  if (b.paid) return { cls: 'paid', text: 'Paid' };
  if (b.dueDay < today) return { cls: 'overdue', text: 'Overdue' };
  if (b.dueDay - today <= 7) return { cls: 'due', text: 'Due in ' + (b.dueDay - today) + 'd' };
  return { cls: '', text: 'Due day ' + b.dueDay };
}
function upcomingBills() {
  var today = nowParts().day;
  return data.bills
    .filter(function (b) { return !b.paid; })
    .sort(function (a, b) {
      var aOver = a.dueDay < today ? 0 : 1;
      var bOver = b.dueDay < today ? 0 : 1;
      if (aOver !== bOver) return aOver - bOver;
      return a.dueDay - b.dueDay;
    });
}
function recentExpenses(n) {
  return data.expenses.slice().sort(byDateDesc).slice(0, n);
}
function refresh() { saveData(data); render(); }

/* ---------- overview ---------- */
function viewOverview() {
  var income = monthIncome();
  var spent = monthSpent() + monthBillsPaid();
  var left = monthLeft();
  var rate = income > 0 ? Math.max(0, Math.round((left / income) * 100)) : 0;
  var top = topCategory();
  var upcoming = upcomingBills();
  var recent = recentExpenses(6);
  var spentPct = income > 0 ? Math.min(100, Math.round((spent / income) * 100)) : 0;

  var upcomingHtml = upcoming.length ? upcoming.map(function (b) {
    var s = billStatus(b);
    return '<tr><td>' + esc(b.name) + '</td><td>Day ' + b.dueDay + '</td>' +
      '<td class="num">' + money(b.amount) + '</td>' +
      '<td><span class="pill ' + s.cls + '">' + s.text + '</span></td></tr>';
  }).join('') : '<tr><td colspan="4" class="empty">No bills left this month — nice work.</td></tr>';

  var recentHtml = recent.map(function (e) {
    return '<tr><td>' + esc(e.note) + '</td><td><span class="cat-dot" style="background:' +
      catColor(e.category) + '"></span>' + esc(e.category) + '</td><td>' + prettyDate(e.date) +
      '</td><td class="num">' + money(e.amount) + '</td></tr>';
  }).join('');

  var goalsHtml = data.goals.map(function (g) {
    var pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    return '<div style="margin-bottom:14px"><div class="bar-row"><span><b>' + esc(g.name) +
      '</b></span><span>' + money0(g.saved) + ' of ' + money0(g.target) + ' · ' + pct + '%</span></div>' +
      '<div class="bar"><span style="width:' + pct + '%"></span></div></div>';
  }).join('');

  return '' +
  '<div class="page-head"><h1>Good to see you — here is ' + esc(monthLabel()) + ' so far</h1>' +
  '<p>Income, bills, spending and savings for the Morgan household, all in one place.</p></div>' +

  '<div class="grid grid-4">' +
    '<div class="card stat good"><div class="label">Income this month</div><div class="value">' + money0(income) + '</div><div class="note">' + data.income.length + ' paydays and payments</div></div>' +
    '<div class="card stat"><div class="label">Spent so far</div><div class="value">' + money0(spent) + '</div><div class="note">Bills paid + everyday spending</div></div>' +
    '<div class="card stat ' + (left >= 0 ? 'good' : 'bad') + '"><div class="label">Left to spend</div><div class="value">' + money0(left) + '</div><div class="note">' + spentPct + '% of income used</div></div>' +
    '<div class="card stat"><div class="label">Savings rate</div><div class="value">' + rate + '%</div><div class="note">Aim for 20% — the 50/30/20 rule</div></div>' +
  '</div>' +

  '<div class="grid grid-2" style="margin-top:16px">' +
    '<div class="card"><h2>Where the money went</h2><p class="sub">Everyday spending by category, ' + esc(monthLabel()) + '.</p>' +
      '<div class="chart-wrap"><canvas id="donut" width="360" height="360" style="width:180px;height:180px" role="img" aria-label="Spending by category chart"></canvas>' +
      '<ul class="legend" id="donutLegend"></ul></div>' +
      '<p class="muted" style="margin-top:12px">Biggest category: <b>' + esc(top.name || '—') + '</b> at ' + money(top.amount) + '. ' +
      '<a href="#/spending">See all spending</a></p></div>' +
    '<div class="card"><h2>Bills coming up</h2><p class="sub">Unpaid bills still due this month.</p>' +
      '<div class="table-scroll"><table><thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody>' +
      upcomingHtml + '</tbody></table></div>' +
      '<p style="margin-top:12px"><a href="#/bills">Manage all bills</a></p></div>' +
  '</div>' +

  '<div class="grid grid-2" style="margin-top:16px">' +
    '<div class="card"><h2>Recent spending</h2><p class="sub">Latest everyday expenses.</p>' +
      '<div class="table-scroll"><table><thead><tr><th>What</th><th>Category</th><th>Date</th><th class="num">Amount</th></tr></thead><tbody>' +
      recentHtml + '</tbody></table></div></div>' +
    '<div class="card"><h2>Savings goals</h2><p class="sub">Small steps, every month.</p>' + goalsHtml +
      '<p><a href="#/goals">Open savings goals</a></p></div>' +
  '</div>';
}

/* ---------- income ---------- */
function viewIncome() {
  var total = monthIncome();
  var rows = data.income.slice().sort(byDateDesc).map(function (x) {
    return '<tr><td>' + esc(x.source) + '</td><td>' + prettyDate(x.date) + '</td>' +
      '<td class="num">' + money(x.amount) + '</td>' +
      '<td><button class="danger" type="button" data-action="del-income" data-id="' + x.id + '">Delete</button></td></tr>';
  }).join('');
  return '' +
  '<div class="page-head"><h1>Income</h1><p>Every payday and payment coming into the household this month.</p></div>' +
  '<div class="grid grid-2-even">' +
    '<div class="card"><h2>This month’s income</h2><p class="sub">Total before bills and spending.</p>' +
      '<p style="font-size:32px;font-weight:750;color:var(--green);margin:4px 0">' + money(total) + '</p>' +
      '<p class="muted">From ' + data.income.length + ' sources. A steady month is a calm month — ' +
      'when income changes, update it here and the whole budget follows.</p></div>' +
    '<div class="card"><h2>Add income</h2>' +
      '<form id="form-income"><div class="form-grid">' +
      '<div class="full"><label for="in-source">Source</label><input id="in-source" required maxlength="60" placeholder="e.g. Saturday market stall"></div>' +
      '<div><label for="in-amount">Amount ($)</label><input id="in-amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>' +
      '<div><label for="in-date">Date received</label><input id="in-date" type="date" required></div>' +
      '</div><div class="form-actions"><button type="submit">Add income</button></div></form></div>' +
  '</div>' +
  '<div class="card" style="margin-top:16px"><h2>All income</h2>' +
    '<div class="table-scroll"><table><thead><tr><th>Source</th><th>Date</th><th class="num">Amount</th><th></th></tr></thead><tbody>' +
    rows + '</tbody></table></div></div>';
}

/* ---------- bills ---------- */
function viewBills() {
  var total = sum(data.bills);
  var paid = monthBillsPaid();
  var unpaid = total - paid;
  var rows = data.bills.slice().sort(function (a, b) { return a.dueDay - b.dueDay; }).map(function (b) {
    var s = billStatus(b);
    return '<tr><td>' + esc(b.name) + '</td><td>Day ' + b.dueDay + '</td>' +
      '<td class="num">' + money(b.amount) + '</td>' +
      '<td><span class="pill ' + s.cls + '">' + s.text + '</span></td>' +
      '<td><button class="secondary small" type="button" data-action="toggle-bill" data-id="' + b.id + '">' +
      (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button> ' +
      '<button class="danger" type="button" data-action="del-bill" data-id="' + b.id + '">Delete</button></td></tr>';
  }).join('');
  return '' +
  '<div class="page-head"><h1>Bills</h1><p>Fixed costs for the month — rent, utilities, insurance and the rest. Tick each one off as you pay it.</p></div>' +
  '<div class="grid grid-4">' +
    '<div class="card stat"><div class="label">All bills</div><div class="value">' + money0(total) + '</div><div class="note">' + data.bills.length + ' regular bills</div></div>' +
    '<div class="card stat good"><div class="label">Paid</div><div class="value">' + money0(paid) + '</div><div class="note">Ticked off already</div></div>' +
    '<div class="card stat warn"><div class="label">Still to pay</div><div class="value">' + money0(unpaid) + '</div><div class="note">Due before month end</div></div>' +
    '<div class="card stat"><div class="label">Next due</div><div class="value">' + (upcomingBills()[0] ? 'Day ' + upcomingBills()[0].dueDay : '—') + '</div><div class="note">' + (upcomingBills()[0] ? esc(upcomingBills()[0].name) + ' · ' + money(upcomingBills()[0].amount) : 'Nothing left due') + '</div></div>' +
  '</div>' +
  '<div class="card" style="margin-top:16px"><h2>All bills</h2>' +
    '<div class="table-scroll"><table><thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead><tbody>' +
    rows + '</tbody></table></div></div>' +
  '<div class="card"><h2>Add a bill</h2>' +
    '<form id="form-bill"><div class="form-grid">' +
    '<div><label for="bill-name">Bill name</label><input id="bill-name" required maxlength="60" placeholder="e.g. Gym membership"></div>' +
    '<div><label for="bill-amount">Amount ($)</label><input id="bill-amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>' +
    '<div><label for="bill-day">Day of the month due (1–28)</label><input id="bill-day" type="number" min="1" max="28" required placeholder="15"></div>' +
    '<div><label>&nbsp;</label><button type="submit">Add bill</button></div>' +
    '</div></form></div>';
}

/* ---------- spending ---------- */
var spendCat = 'All';
var spendPeriod = 'month';
var spendQuery = '';

function filteredExpenses() {
  var p = nowParts();
  var weekAgo = new Date(p.year, p.month, p.day - 6);
  var q = spendQuery.trim().toLowerCase();
  function inPeriod(e) {
    if (spendPeriod === 'week') {
      var d = new Date(e.date + 'T00:00:00');
      return d >= weekAgo;
    }
    return e.date.slice(0, 7) === iso(p.year, p.month, 1).slice(0, 7);
  }
  return data.expenses.filter(function (e) {
    if (spendCat !== 'All' && e.category !== spendCat) return false;
    if (!inPeriod(e)) return false;
    if (q && (e.note + ' ' + e.category).toLowerCase().indexOf(q) === -1) return false;
    return true;
  }).sort(byDateDesc);
}

function viewSpending() {
  var catOptions = ['All'].concat(CATEGORIES.map(function (c) { return c.name; })).map(function (c) {
    return '<option value="' + esc(c) + '"' + (c === spendCat ? ' selected' : '') + '>' + esc(c) + '</option>';
  }).join('');
  var p = nowParts();
  return '' +
  '<div class="page-head"><h1>Spending</h1><p>Everyday expenses — groceries, transport, meals out and the rest. Add as you go and the totals keep up.</p></div>' +
  '<div class="card"><h2>Add an expense</h2>' +
    '<form id="form-expense"><div class="form-grid">' +
    '<div><label for="ex-note">What was it?</label><input id="ex-note" required maxlength="80" placeholder="e.g. Weekly shop"></div>' +
    '<div><label for="ex-cat">Category</label><select id="ex-cat">' +
      CATEGORIES.map(function (c) { return '<option>' + c.name + '</option>'; }).join('') + '</select></div>' +
    '<div><label for="ex-amount">Amount ($)</label><input id="ex-amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>' +
    '<div><label for="ex-date">Date</label><input id="ex-date" type="date" required value="' + iso(p.year, p.month, p.day) + '"></div>' +
    '</div><div class="form-actions"><button type="submit">Add expense</button></div></form></div>' +
  '<div class="grid grid-2-even" style="margin-top:16px">' +
    '<div class="card"><h2>Monthly category budgets</h2><p class="sub">Plan vs. actual for ' + esc(monthLabel()) + '. Tap a budget amount to change it — it saves in this browser.</p>' +
      '<div id="budgetList"></div></div>' +
    '<div class="card"><h2>Spending by week</h2><p class="sub">Everyday spending per week of ' + esc(monthLabel()) + '. The amber bar is this week.</p>' +
      '<canvas id="weekChart" width="640" height="300" style="width:100%;height:auto;display:block" role="img" aria-label="Spending by week chart"></canvas>' +
      '<p class="muted" id="weekTotal" style="margin:10px 0 0"></p></div>' +
  '</div>' +
  '<div class="card" style="margin-top:16px"><div class="toolbar"><h2 style="margin:0">Expenses</h2>' +
    '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
    '<div class="search-row"><input id="searchExp" type="search" placeholder="Search expenses…" aria-label="Search expenses" value="' + esc(spendQuery) + '"></div>' +
    '<div class="segmented" role="group" aria-label="Period">' +
    '<button type="button" data-action="period" data-period="week" class="' + (spendPeriod === 'week' ? 'on' : '') + '">This week</button>' +
    '<button type="button" data-action="period" data-period="month" class="' + (spendPeriod === 'month' ? 'on' : '') + '">This month</button></div>' +
    '<select id="filterCat" aria-label="Filter by category" style="width:auto">' + catOptions + '</select>' +
    '</div></div>' +
    '<p class="muted">Tap a category in the budgets or the bars below to see just its expenses.</p>' +
    '<div id="drillDetail"></div>' +
    '<p class="muted" id="spendSummary"></p>' +
    '<div id="catBars" style="margin-bottom:14px"></div>' +
    '<div class="table-scroll"><table><thead><tr><th>What</th><th>Category</th><th>Date</th><th class="num">Amount</th><th></th></tr></thead>' +
    '<tbody id="spendRows"></tbody></table></div></div>';
}

function drawBars() {
  var list = filteredExpenses();
  var rowsEl = document.getElementById('spendRows');
  var summaryEl = document.getElementById('spendSummary');
  var barsEl = document.getElementById('catBars');
  var drillEl = document.getElementById('drillDetail');
  if (!rowsEl) return;
  var total = sum(list);
  /* Drill-down detail: when one category is picked, show its own numbers. */
  if (drillEl) {
    if (spendCat === 'All') {
      drillEl.innerHTML = '';
    } else {
      var spentM = spentByCategoryMonth();
      var b = Number(data.budgets[spendCat]) || 0;
      var s = spentM[spendCat] || 0;
      var pct = b > 0 ? Math.min(100, Math.round((s / b) * 100)) : (s > 0 ? 100 : 0);
      var diff = b - s;
      var diffText = diff >= 0
        ? '<span class="left">' + money(diff) + ' left</span>'
        : '<span class="over">' + money(-diff) + ' over budget</span>';
      var n = monthExpenses().filter(function (e) { return e.category === spendCat; }).length;
      drillEl.innerHTML = '<div class="drill"><div><b><span class="cat-dot" style="background:' +
        catColor(spendCat) + '"></span>' + esc(spendCat) + '</b> · ' + money(s) + ' of ' + money0(b) +
        ' budget (' + pct + '%) · ' + diffText + ' · <span class="muted">' + n + ' expense' +
        (n === 1 ? '' : 's') + ' this month</span></div>' +
        '<button type="button" class="secondary" data-action="drill-clear">Show all categories</button></div>';
    }
  }
  if (summaryEl) {
    summaryEl.textContent = 'Showing ' + money(total) + ' across ' + list.length + ' expense' +
      (list.length === 1 ? '' : 's') + ' — ' + (spendPeriod === 'week' ? 'last 7 days' : monthLabel()) +
      (spendCat === 'All' ? '' : ', ' + spendCat + ' only') + '.';
  }
  if (rowsEl) {
    rowsEl.innerHTML = list.length ? list.map(function (e) {
      return '<tr><td>' + esc(e.note) + '</td><td><span class="cat-dot" style="background:' +
        catColor(e.category) + '"></span>' + esc(e.category) + '</td><td>' + prettyDate(e.date) +
        '</td><td class="num">' + money(e.amount) + '</td>' +
        '<td><button class="danger" type="button" data-action="del-expense" data-id="' + e.id + '">Delete</button></td></tr>';
    }).join('') : '<tr><td colspan="5" class="empty">Nothing here yet — add an expense above.</td></tr>';
  }
  if (barsEl) {
    var by = {};
    list.forEach(function (e) { by[e.category] = (by[e.category] || 0) + Number(e.amount); });
    var max = 0;
    Object.keys(by).forEach(function (k) { if (by[k] > max) max = by[k]; });
    barsEl.innerHTML = Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }).map(function (k) {
      var pct = max ? Math.round((by[k] / max) * 100) : 0;
      return '<div class="clickable" style="margin-bottom:8px" data-action="drill-category" data-cat="' + esc(k) + '" title="Show only ' + esc(k) + ' expenses"><div class="bar-row"><span><span class="cat-dot" style="background:' +
        catColor(k) + '"></span>' + esc(k) + '</span><span>' + money(by[k]) + '</span></div>' +
        '<div class="bar"><span style="width:' + pct + '%;background:' + catColor(k) + '"></span></div></div>';
    }).join('') || '<p class="empty">No spending in this view yet.</p>';
  }
}

/* ---------- category budgets (spending page) ---------- */
function drawBudgets() {
  var el = document.getElementById('budgetList');
  if (!el) return;
  var spent = spentByCategoryMonth();
  var totalBudget = 0, totalSpent = 0;
  el.innerHTML = CATEGORIES.map(function (c) {
    var b = Number(data.budgets[c.name]) || 0;
    var s = spent[c.name] || 0;
    totalBudget += b;
    totalSpent += s;
    var pct = b > 0 ? Math.min(100, Math.round((s / b) * 100)) : (s > 0 ? 100 : 0);
    var over = s > b;
    var barCls = over ? 'red' : (pct >= 80 ? 'amber' : '');
    var status = over
      ? '<span class="over">' + money(s - b) + ' over budget</span>'
      : '<span class="left">' + money(b - s) + ' left</span>';
    return '<div class="budget-row clickable" data-action="drill-category" data-cat="' + esc(c.name) + '" title="Show only ' + esc(c.name) + ' expenses">' +
      '<div class="bar-row"><span><span class="cat-dot" style="background:' + c.color + '"></span>' + esc(c.name) + '</span>' +
      '<span>' + money(s) + ' of <button class="budget-edit" type="button" data-action="edit-budget" data-cat="' + esc(c.name) + '" title="Tap to change this budget">' + money0(b) + '</button></span></div>' +
      '<div class="bar ' + barCls + '"><span style="width:' + pct + '%"></span></div>' +
      '<div class="budget-status">' + pct + '% used · ' + status + '</div></div>';
  }).join('') +
  '<div class="budget-total"><span><b>All categories</b></span><span>' + money(totalSpent) + ' of ' + money0(totalBudget) + '</span></div>';
}

/* ---------- weekly spending chart (spending page, canvas) ---------- */
function drawWeekChart() {
  var canvas = document.getElementById('weekChart');
  if (!canvas) return;
  var p = nowParts();
  var lastDay = new Date(p.year, p.month + 1, 0).getDate();
  var bounds = [[1, 7], [8, 14], [15, 21], [22, lastDay]];
  var totals = [0, 0, 0, 0];
  var monthList = monthExpenses();
  monthList.forEach(function (e) {
    var day = Number(e.date.split('-')[2]);
    for (var i = 0; i < 4; i++) {
      if (day >= bounds[i][0] && day <= bounds[i][1]) { totals[i] += Number(e.amount); break; }
    }
  });
  var total = totals.reduce(function (t, x) { return t + x; }, 0);
  var totalEl = document.getElementById('weekTotal');
  if (totalEl) {
    totalEl.textContent = 'Month total so far: ' + money(total) + ' across ' + monthList.length + ' expenses.';
  }
  var ctx = canvas.getContext('2d');
  var W = 640, H = 300;
  ctx.clearRect(0, 0, W, H);
  var padL = 56, padR = 14, padT = 32, padB = 36;
  var chartH = H - padT - padB;
  var max = Math.max.apply(null, totals.concat([1]));
  max = Math.ceil(max / 100) * 100;
  ctx.strokeStyle = '#e4ddd0';
  ctx.fillStyle = '#6b756e';
  ctx.font = '400 20px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  [0, 0.5, 1].forEach(function (f) {
    var y = padT + (1 - f) * chartH;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    ctx.fillText(money0(max * f), padL - 8, y);
  });
  var slot = (W - padL - padR) / 4;
  var barW = Math.min(76, slot * 0.55);
  var todayWeek = 0;
  for (var w = 0; w < 4; w++) {
    if (p.day >= bounds[w][0] && p.day <= bounds[w][1]) todayWeek = w;
  }
  ctx.textAlign = 'center';
  totals.forEach(function (t, i) {
    var x = padL + slot * i + (slot - barW) / 2;
    var h = (t / max) * chartH;
    var y = padT + chartH - h;
    if (h > 0) {
      ctx.fillStyle = i === todayWeek ? '#d9932c' : '#2e6b4f';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, barW, h, [6, 6, 0, 0]);
      else ctx.rect(x, y, barW, h);
      ctx.fill();
    }
    ctx.fillStyle = '#26302a';
    ctx.font = '700 21px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.textBaseline = 'bottom';
    ctx.fillText(money0(t), padL + slot * i + slot / 2, y - 6);
    ctx.fillStyle = '#6b756e';
    ctx.font = '400 19px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText('Week ' + (i + 1) + ' · ' + bounds[i][0] + '–' + bounds[i][1], padL + slot * i + slot / 2, H - padB + 8);
  });
}

/* ---------- reports: analysis, all computed from the same data ---------- */
function daysInMonth() {
  var p = nowParts();
  return new Date(p.year, p.month + 1, 0).getDate();
}
function projectedSpend() {
  var p = nowParts();
  var spent = sum(monthExpenses());
  var day = Math.max(1, p.day);
  return { spent: spent, daily: spent / day, projected: (spent / day) * daysInMonth() };
}
function biggestExpense() {
  var best = null;
  monthExpenses().forEach(function (e) {
    if (!best || Number(e.amount) > Number(best.amount)) best = e;
  });
  return best;
}
/* Needs = paid bills + groceries, utilities, transport, housing, health.
   Wants = dining out, entertainment, shopping & clothing, other. Savings = what is left. */
function split502020() {
  var income = monthIncome();
  var by = spentByCategoryMonth();
  function sumCats(names) {
    var t = 0;
    names.forEach(function (n) { t += by[n] || 0; });
    return t;
  }
  var needs = monthBillsPaid() + sumCats(['Groceries', 'Utilities', 'Transport', 'Housing', 'Health']);
  var wants = sumCats(['Dining out', 'Entertainment', 'Shopping & clothing', 'Other']);
  var savings = Math.max(0, monthLeft());
  function pct(v) { return income > 0 ? Math.round((v / income) * 100) : 0; }
  return { income: income, needs: needs, wants: wants, savings: savings,
    needsPct: pct(needs), wantsPct: pct(wants), savingsPct: pct(savings) };
}
function budgetHealth() {
  var spent = spentByCategoryMonth();
  var over = [], watch = [], ok = [];
  CATEGORIES.forEach(function (c) {
    var b = Number(data.budgets[c.name]) || 0;
    var s = spent[c.name] || 0;
    var pct = b > 0 ? (s / b) * 100 : (s > 0 ? 100 : 0);
    var item = { name: c.name, budget: b, spent: s, pct: Math.round(pct) };
    if (s > b) over.push(item);
    else if (pct >= 80) watch.push(item);
    else ok.push(item);
  });
  return { over: over, watch: watch, ok: ok };
}

function viewReports() {
  var p = nowParts();
  var pace = projectedSpend();
  var top = topCategory();
  var big = biggestExpense();
  var split = split502020();
  var health = budgetHealth();
  var spentTotal = sum(monthExpenses());
  var income = monthIncome();
  var left = monthLeft();
  var rate = income > 0 ? Math.max(0, Math.round((left / income) * 100)) : 0;
  var daysLeft = daysInMonth() - p.day;
  var topShare = spentTotal > 0 ? Math.round((top.amount / spentTotal) * 100) : 0;

  var verdict = split.savingsPct >= 20
    ? 'Savings are running ahead of the 20% target — the plan is working.'
    : (split.savingsPct >= 10
      ? 'Savings are below the 20% target but still positive — trim a want or two to get there.'
      : 'Savings are tight this month — look at the biggest categories above first.');
  if (left < 0) verdict = 'Spending is ahead of income by ' + money(-left) + ' this month — the categories below show where.';

  function healthRow(item, cls, label) {
    return '<div class="health-item"><span><span class="cat-dot" style="background:' + catColor(item.name) + '"></span>' +
      esc(item.name) + '</span><span>' + money(item.spent) + ' of ' + money0(item.budget) + ' · ' +
      item.pct + '% <span class="' + cls + '">' + label + '</span></span></div>';
  }
  var healthHtml = health.over.map(function (x) { return healthRow(x, 'over', 'over budget'); }).join('') +
    health.watch.map(function (x) { return healthRow(x, 'watch', 'almost there'); }).join('') +
    '<p class="muted" style="margin:10px 0 0">' + health.ok.length + ' categor' +
    (health.ok.length === 1 ? 'y is' : 'ies are') + ' on track, including ' +
    health.ok.slice(0, 3).map(function (x) { return esc(x.name); }).join(', ') + '.</p>';

  return '' +
  '<div class="page-head"><h1>Reports</h1><p>What the numbers say about ' + esc(monthLabel()) + ' — pace, patterns and budget health, all worked out from your own data.</p></div>' +

  '<div class="grid grid-4">' +
    '<div class="card stat"><div class="label">Spent so far</div><div class="value">' + money0(spentTotal) + '</div><div class="note">' + monthExpenses().length + ' expenses · ' + money(pace.daily) + ' a day</div></div>' +
    '<div class="card stat"><div class="label">Projected month-end</div><div class="value">' + money0(pace.projected) + '</div><div class="note">At the current pace · ' + daysLeft + ' day' + (daysLeft === 1 ? '' : 's') + ' left</div></div>' +
    '<div class="card stat"><div class="label">Top category</div><div class="value" style="font-size:24px;padding-top:4px">' + esc(top.name || '—') + '</div><div class="note">' + money(top.amount) + ' · ' + topShare + '% of spending</div></div>' +
    '<div class="card stat"><div class="label">Biggest single expense</div><div class="value">' + money0(big ? big.amount : 0) + '</div><div class="note">' + (big ? esc(big.note) + ' · ' + prettyDate(big.date) : 'Nothing spent yet') + '</div></div>' +
  '</div>' +

  '<div class="grid grid-2" style="margin-top:16px">' +
    '<div class="card"><h2>Needs, wants and savings</h2><p class="sub">The 50/30/20 rule, measured on your real numbers for ' + esc(monthLabel()) + '.</p>' +
      '<div class="split" role="img" aria-label="Needs ' + split.needsPct + ' percent, wants ' + split.wantsPct + ' percent, savings ' + split.savingsPct + ' percent">' +
      '<span style="width:' + split.needsPct + '%;background:#33658a"></span>' +
      '<span style="width:' + split.wantsPct + '%;background:#d9932c"></span>' +
      '<span style="width:' + split.savingsPct + '%;background:#2e6b4f"></span></div>' +
      '<p class="split-legend"><span><span class="cat-dot" style="background:#33658a"></span>Needs ' + split.needsPct + '%</span>' +
      '<span><span class="cat-dot" style="background:#d9932c"></span>Wants ' + split.wantsPct + '%</span>' +
      '<span><span class="cat-dot" style="background:#2e6b4f"></span>Savings ' + split.savingsPct + '%</span></p>' +
      '<div class="kv"><span>Needs — bills, groceries, utilities, transport, housing, health</span><b>' + money(split.needs) + ' · ' + split.needsPct + '% (target 50%)</b></div>' +
      '<div class="kv"><span>Wants — dining out, entertainment, shopping &amp; clothing, other</span><b>' + money(split.wants) + ' · ' + split.wantsPct + '% (target 30%)</b></div>' +
      '<div class="kv"><span>Savings — what is left of income</span><b>' + money(split.savings) + ' · ' + split.savingsPct + '% (target 20%)</b></div>' +
      '<p class="muted" style="margin:12px 0 0">' + esc(verdict) + '</p></div>' +
    '<div class="card"><h2>Budget health</h2><p class="sub">Each category’s spending against its monthly budget.</p>' +
      '<p style="margin-top:0"><b>' + health.over.length + '</b> over budget · <b>' + health.watch.length + '</b> almost there · <b>' + health.ok.length + '</b> on track</p>' +
      healthHtml +
      '<p style="margin-top:12px"><a href="#/spending">Adjust budgets on the Spending page</a></p></div>' +
  '</div>' +

  '<div class="grid grid-2" style="margin-top:16px">' +
    '<div class="card"><h2>This month in review</h2><p class="sub">A plain-language summary of ' + esc(monthLabel()) + '.</p>' +
      '<p>The household brought in <b>' + money(income) + '</b> and has spent <b>' + money(spentTotal + monthBillsPaid()) +
      '</b> so far (' + money(monthBillsPaid()) + ' on bills, ' + money(spentTotal) + ' on everyday spending), leaving <b>' +
      money(left) + '</b> — a savings rate of <b>' + rate + '%</b>. The biggest share went to <b>' + esc(top.name || '—') +
      '</b> (' + money(top.amount) + '). At the current daily pace of ' + money(pace.daily) + ', everyday spending should land near <b>' +
      money(pace.projected) + '</b> by month end. ' +
      (daysLeft > 0 && left >= 0 ? 'With ' + daysLeft + (daysLeft === 1 ? ' day' : ' days') + ' left, you can spend about <b>' + money0(left / daysLeft) + '</b> a day and still end the month on plan. ' : '') +
      (health.over.length ? 'Watch out: ' + health.over.map(function (x) { return esc(x.name); }).join(', ') + ' ' + (health.over.length === 1 ? 'is' : 'are') + ' already over budget. ' : 'No category is over budget. ') +
      'Small, steady months like this one are how the savings goals get there.</p>' +
      '<p><a href="#/goals">Check the savings goals</a></p></div>' +
    '<div class="card"><h2>Your data</h2><p class="sub">Everything on this site lives in this browser — nothing is sent anywhere.</p>' +
      '<p>Take a copy of the month’s transactions with you, as a spreadsheet file you can open in Excel or Google Sheets: every payday, bill and expense, with its date, type and amount.</p>' +
      '<p><button type="button" data-action="download-csv">Download all transactions</button></p>' +
      '<p class="muted">The file is made on your device from the same numbers on this page. To start over, use “Reset demo data” at the bottom of any page.</p></div>' +
  '</div>';
}

/* Download the month's transactions as a CSV file, made on the device. */
function downloadCSV() {
  var p = nowParts();
  var rows = [['Date', 'Type', 'Category', 'Description', 'Amount']];
  data.income.forEach(function (x) {
    rows.push([x.date, 'Income', 'Income', x.source, Number(x.amount).toFixed(2)]);
  });
  data.expenses.forEach(function (e) {
    rows.push([e.date, 'Expense', e.category, e.note, Number(e.amount).toFixed(2)]);
  });
  data.bills.forEach(function (b) {
    rows.push([iso(p.year, p.month, Math.min(b.dueDay, 28)), 'Bill', 'Bills',
      b.name + (b.paid ? ' (paid)' : ' (unpaid)'), Number(b.amount).toFixed(2)]);
  });
  function cell(v) {
    v = String(v);
    return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }
  var csv = rows.map(function (r) { return r.map(cell).join(','); }).join('\n');
  var blob = new Blob([csv], { type: 'text/csv' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'hearth-ledger.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

/* ---------- goals ---------- */
function viewGoals() {
  var totalSaved = data.goals.reduce(function (t, g) { return t + Number(g.saved); }, 0);
  var totalTarget = data.goals.reduce(function (t, g) { return t + Number(g.target); }, 0);
  var cards = data.goals.map(function (g) {
    var pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    var left = Math.max(0, g.target - g.saved);
    return '<div class="card"><div class="goal-head"><b>' + esc(g.name) + '</b>' +
      '<span>' + money0(g.saved) + ' / ' + money0(g.target) + '</span></div>' +
      '<div class="bar" style="margin:10px 0 6px"><span style="width:' + pct + '%"></span></div>' +
      '<p class="muted">' + pct + '% there — ' + (left > 0 ? money0(left) + ' to go.' : 'Goal reached!') + '</p>' +
      '<div class="inline-form"><div class="field"><label for="fund-' + g.id + '">Add to this goal ($)</label>' +
      '<input id="fund-' + g.id + '" type="number" min="0.01" step="0.01" placeholder="0.00"></div>' +
      '<button type="button" data-action="add-funds" data-id="' + g.id + '">Add funds</button>' +
      '<button class="danger" type="button" data-action="del-goal" data-id="' + g.id + '">Delete goal</button></div></div>';
  }).join('');
  return '' +
  '<div class="page-head"><h1>Savings goals</h1><p>What the household is saving towards — a little each month adds up.</p></div>' +
  '<div class="grid grid-2-even">' +
    '<div class="card stat good"><div class="label">Saved across all goals</div><div class="value">' + money0(totalSaved) + '</div><div class="note">' + data.goals.length + ' goals open</div></div>' +
    '<div class="card stat"><div class="label">Total target</div><div class="value">' + money0(totalTarget) + '</div><div class="note">' + money0(Math.max(0, totalTarget - totalSaved)) + ' still to save</div></div>' +
  '</div>' +
  '<div class="grid grid-2-even" style="margin-top:16px">' + cards + '</div>' +
  '<div class="card"><h2>Start a new goal</h2>' +
    '<form id="form-goal"><div class="form-grid">' +
    '<div><label for="goal-name">Goal name</label><input id="goal-name" required maxlength="60" placeholder="e.g. New washing machine"></div>' +
    '<div><label for="goal-target">Target amount ($)</label><input id="goal-target" type="number" min="1" step="1" required placeholder="500"></div>' +
    '<div><label for="goal-saved">Already saved ($)</label><input id="goal-saved" type="number" min="0" step="0.01" value="0"></div>' +
    '<div><label>&nbsp;</label><button type="submit">Add goal</button></div>' +
    '</div></form></div>';
}

/* ---------- tips ---------- */
function viewTips() {
  var tips = [
    { t: 'Try the 50/30/20 rule', b: 'Aim for about 50% of income on needs (rent, bills, groceries), 30% on wants (meals out, streaming, trips) and 20% on savings and paying off debt. It is a compass, not a cage — if rent eats 60%, shrink the wants slice first.' },
    { t: 'Pay yourself first', b: 'Move money to savings the day income lands, before spending starts. Even $50 a payday beats “whatever is left at month end”, because there rarely is anything left.' },
    { t: 'Give every dollar a job', b: 'Before the month starts, decide what each dollar is for: bills, groceries, fun, savings. Money with no plan drifts to takeaways and impulse buys.' },
    { t: 'Keep a small “surprise” pot', b: 'Set aside $40–$80 a month for the things no budget predicts — a flat tyre, a school trip, a broken kettle. Surprises stop being emergencies when a pot is waiting.' },
    { t: 'Use the 24-hour rule', b: 'Want something that is not in the budget? Wait a day. Most “must-haves” fade by morning, and the ones that do not are worth planning for properly.' },
    { t: 'Review together, weekly', b: 'Ten minutes every Sunday: check what came in, what went out, and what is due next week. A budget reviewed weekly stays honest; one reviewed never is just a wish list.' }
  ];
  return '' +
  '<div class="page-head"><h1>Budget tips</h1><p>Short, practical habits that make a household budget actually stick.</p></div>' +
  '<div class="tip-list">' + tips.map(function (tip, i) {
    return '<div class="card"><h2><span class="tip-num">' + (i + 1) + '</span>' + esc(tip.t) + '</h2><p>' + esc(tip.b) + '</p></div>';
  }).join('') + '</div>' +
  '<div class="card"><h2>Your numbers, your pace</h2><p>There is no perfect budget — only one you will keep. Start with tracking for one month, ' +
  'then set one small goal (for example, save $100, or cut takeaways in half). When that holds for a month, add the next. ' +
  'Hearth Ledger saves everything in this browser, so your plan is here whenever you open it.</p>' +
  '<p><a href="#/">Back to the overview</a></p></div>';
}

/* Keep the category filter select showing the category the table is filtered to. */
function syncSpendFilter() {
  var fc = document.getElementById('filterCat');
  if (fc) fc.value = spendCat;
}

/* ---------- events ---------- */
function bindCommon() {
  var view = document.getElementById('view');
  view.onclick = function (ev) {
    var el = ev.target.closest('[data-action]');
    if (!el) return;
    var action = el.getAttribute('data-action');
    var id = el.getAttribute('data-id');
    if (action === 'del-income') {
      data.income = data.income.filter(function (x) { return x.id !== id; });
    } else if (action === 'del-bill') {
      data.bills = data.bills.filter(function (x) { return x.id !== id; });
    } else if (action === 'toggle-bill') {
      data.bills.forEach(function (b) { if (b.id === id) b.paid = !b.paid; });
    } else if (action === 'del-expense') {
      data.expenses = data.expenses.filter(function (x) { return x.id !== id; });
    } else if (action === 'del-goal') {
      data.goals = data.goals.filter(function (x) { return x.id !== id; });
    } else if (action === 'add-funds') {
      var input = document.getElementById('fund-' + id);
      var amt = input ? parseFloat(input.value) : NaN;
      if (!amt || amt <= 0) { if (input) input.focus(); return; }
      data.goals.forEach(function (g) { if (g.id === id) g.saved = Number(g.saved) + amt; });
    } else if (action === 'period') {
      spendPeriod = el.getAttribute('data-period');
      render();
      return;
    } else if (action === 'edit-budget') {
      startBudgetEdit(el);
      return;
    } else if (action === 'drill-category') {
      spendCat = el.getAttribute('data-cat');
      syncSpendFilter();
      drawBars();
      return;
    } else if (action === 'drill-clear') {
      spendCat = 'All';
      syncSpendFilter();
      drawBars();
      return;
    } else if (action === 'goto-category') {
      spendCat = el.getAttribute('data-cat');
      if ((location.hash || '#/') === '#/spending') render();
      else location.hash = '#/spending';
      return;
    } else if (action === 'download-csv') {
      downloadCSV();
      return;
    } else {
      return;
    }
    refresh();
  };

  var fi = document.getElementById('form-income');
  if (fi) fi.onsubmit = function (ev) {
    ev.preventDefault();
    var amount = parseFloat(document.getElementById('in-amount').value);
    var source = document.getElementById('in-source').value.trim();
    var date = document.getElementById('in-date').value;
    if (!source || !amount || amount <= 0 || !date) return;
    data.income.push({ id: newId('in'), source: source, amount: amount, date: date });
    refresh();
  };
  var fb = document.getElementById('form-bill');
  if (fb) fb.onsubmit = function (ev) {
    ev.preventDefault();
    var amount = parseFloat(document.getElementById('bill-amount').value);
    var name = document.getElementById('bill-name').value.trim();
    var day = parseInt(document.getElementById('bill-day').value, 10);
    if (!name || !amount || amount <= 0 || !(day >= 1 && day <= 28)) return;
    data.bills.push({ id: newId('b'), name: name, amount: amount, dueDay: day, paid: false });
    refresh();
  };
  var fe = document.getElementById('form-expense');
  if (fe) fe.onsubmit = function (ev) {
    ev.preventDefault();
    var amount = parseFloat(document.getElementById('ex-amount').value);
    var note = document.getElementById('ex-note').value.trim();
    var cat = document.getElementById('ex-cat').value;
    var date = document.getElementById('ex-date').value;
    if (!note || !amount || amount <= 0 || !date) return;
    data.expenses.push({ id: newId('e'), note: note, category: cat, amount: amount, date: date });
    refresh();
  };
  var fg = document.getElementById('form-goal');
  if (fg) fg.onsubmit = function (ev) {
    ev.preventDefault();
    var name = document.getElementById('goal-name').value.trim();
    var target = parseFloat(document.getElementById('goal-target').value);
    var saved = parseFloat(document.getElementById('goal-saved').value) || 0;
    if (!name || !target || target <= 0 || saved < 0) return;
    data.goals.push({ id: newId('g'), name: name, target: target, saved: saved });
    refresh();
  };
  var fc = document.getElementById('filterCat');
  if (fc) fc.onchange = function () { spendCat = fc.value; drawBars(); };
  var sq = document.getElementById('searchExp');
  if (sq) sq.oninput = function () { spendQuery = sq.value; drawBars(); };
}

/* Inline budget editing: tap a budget amount, type a new one, Enter or tap away to save. */
function startBudgetEdit(btn) {
  var cat = btn.getAttribute('data-cat');
  var current = Number(data.budgets[cat]) || 0;
  var input = document.createElement('input');
  input.type = 'number';
  input.min = '0';
  input.step = '1';
  input.value = current;
  input.className = 'budget-input';
  input.setAttribute('aria-label', 'Monthly budget for ' + cat + ' in dollars');
  btn.replaceWith(input);
  input.focus();
  input.select();
  var done = false;
  function commit(save) {
    if (done) return;
    done = true;
    if (save) {
      var v = parseFloat(input.value);
      if (!isNaN(v) && v >= 0) {
        data.budgets[cat] = Math.round(v);
        refresh();
        return;
      }
    }
    drawBudgets();
  }
  input.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') commit(true);
    else if (ev.key === 'Escape') commit(false);
  });
  input.addEventListener('blur', function () { commit(true); });
}

/* ---------- init ---------- */
document.getElementById('monthLabel').textContent = monthLabel();
document.getElementById('resetDemo').addEventListener('click', function () {
  localStorage.removeItem(STORE_KEY);
  data = seedData();
  saveData(data);
  render();
});
render();

function drawDonut() {
  var canvas = document.getElementById('donut');
  if (!canvas) return;
  var by = spentByCategory();
  var entries = Object.keys(by).map(function (k) { return { name: k, amount: by[k] }; })
    .sort(function (a, b) { return b.amount - a.amount; });
  var total = entries.reduce(function (t, e) { return t + e.amount; }, 0);
  var legend = document.getElementById('donutLegend');
  if (legend) {
    legend.innerHTML = entries.map(function (e) {
      return '<li class="clickable" data-action="goto-category" data-cat="' + esc(e.name) + '" title="See ' + esc(e.name) + ' expenses"><span><span class="cat-dot" style="background:' + catColor(e.name) + '"></span>' +
        esc(e.name) + '</span><span class="amt">' + money(e.amount) + '</span></li>';
    }).join('') || '<li>Nothing spent yet this month.</li>';
  }
  var ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 360, 360);
  if (!total) {
    ctx.fillStyle = '#e4ddd0';
    ctx.beginPath(); ctx.arc(180, 180, 120, 0, Math.PI * 2); ctx.fill();
  } else {
    var start = -Math.PI / 2;
    entries.forEach(function (e) {
      var sweep = (e.amount / total) * Math.PI * 2;
      ctx.fillStyle = catColor(e.name);
      ctx.beginPath();
      ctx.moveTo(180, 180);
      ctx.arc(180, 180, 120, start, start + sweep);
      ctx.closePath(); ctx.fill();
      start += sweep;
    });
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath(); ctx.arc(180, 180, 72, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#26302a';
  ctx.font = '700 34px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(money0(total), 180, 172);
  ctx.fillStyle = '#6b756e';
  ctx.font = '400 22px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('spent', 180, 204);
}
