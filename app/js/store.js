import { createSeedState, CURRENT_MONTH, TODAY, SAVINGS_TRANSFER_DAY } from './data/seed.js';
import { percent, shiftMonth, daysInMonth, dayOf, clamp } from './format.js';

export { CURRENT_MONTH, TODAY, SAVINGS_TRANSFER_DAY };

const STORAGE_KEY = 'yeoul-household-v1';
const THEME_KEY = 'yeoul-theme-v1';
const listeners = new Set();

export function loadState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return createSeedState();
    const parsed = JSON.parse(stored);
    if (parsed?.version !== 1 || !Array.isArray(parsed.transactions)) return createSeedState();
    const seed = createSeedState();
    return {
      ...seed,
      ...parsed,
      household: { ...seed.household, ...(parsed.household ?? {}) },
      notes: Array.isArray(parsed.notes) ? parsed.notes : seed.notes,
      categories: seed.categories.map((category) => {
        const saved = parsed.categories?.find((item) => item.id === category.id);
        return saved ? { ...category, ...saved } : category;
      })
    };
  } catch {
    return createSeedState();
  }
}

export let state = loadState();

export function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function commit(next) {
  state = next;
  persist();
  listeners.forEach((listener) => listener());
}

export function setMonth(month) {
  commit({ ...state, month });
}

export function monthTransactions(month = state.month) {
  return state.transactions.filter((transaction) => transaction.date.startsWith(month));
}

export function categoryById(id) {
  return state.categories.find((category) => category.id === id);
}

export const categoryName = (id) => (id === 'income' ? '수입' : categoryById(id)?.name ?? '기타');

export function categorySpending(month = state.month) {
  const totals = Object.fromEntries(state.categories.map((category) => [category.id, 0]));
  for (const transaction of monthTransactions(month)) {
    if (transaction.type === 'income') continue;
    const id = categoryById(transaction.category) ? transaction.category : 'other';
    totals[id] += transaction.amount;
  }
  return totals;
}

export function totals(month = state.month) {
  const rows = monthTransactions(month);
  const income = rows.filter((row) => row.type === 'income').reduce((sum, row) => sum + row.amount, 0);
  const spending = rows.filter((row) => row.type !== 'income').reduce((sum, row) => sum + row.amount, 0);
  const budget = state.categories.reduce((sum, category) => sum + category.budget, 0);
  const plannedSavings = categoryById('savings')?.budget ?? 0;
  const livingBudget = budget - plannedSavings;
  return {
    income,
    spending,
    budget,
    livingBudget,
    remaining: budget - spending,
    used: budget ? (spending / budget) * 100 : 0,
    livingUsed: livingBudget ? (spending / livingBudget) * 100 : 0,
    plannedSavings,
    savingsRate: income ? (plannedSavings / income) * 100 : 0,
    count: rows.length,
    expenseCount: rows.filter((row) => row.type !== 'income').length,
    incomeCount: rows.filter((row) => row.type === 'income').length
  };
}

export function spendingByCategory(month = state.month) {
  const actuals = categorySpending(month);
  const spending = Object.values(actuals).reduce((sum, value) => sum + value, 0) || 1;
  return state.categories
    .filter((category) => category.id !== 'savings')
    .map((category) => ({
      ...category,
      actual: actuals[category.id] ?? 0,
      share: ((actuals[category.id] ?? 0) / spending) * 100,
      usage: category.budget ? ((actuals[category.id] ?? 0) / category.budget) * 100 : 0,
      remaining: category.budget - (actuals[category.id] ?? 0)
    }))
    .filter((category) => category.actual > 0)
    .sort((a, b) => b.actual - a.actual);
}

export function dailySeries(month = state.month) {
  const last = daysInMonth(month);
  const days = Array.from({ length: last }, (_, index) => ({
    day: index + 1,
    date: `${month}-${String(index + 1).padStart(2, '0')}`,
    spend: 0,
    income: 0,
    count: 0,
    titles: []
  }));
  for (const transaction of monthTransactions(month)) {
    const entry = days[dayOf(transaction.date) - 1];
    if (!entry) continue;
    if (transaction.type === 'income') entry.income += transaction.amount;
    else {
      entry.spend += transaction.amount;
      entry.count += 1;
      if (entry.titles.length < 3) entry.titles.push(transaction.title);
    }
  }
  return days;
}

export function cumulative(month = state.month) {
  const series = dailySeries(month);
  const { livingBudget } = totals(month);
  const last = daysInMonth(month);
  let running = 0;
  return series.map((day, index) => {
    running += day.spend;
    return {
      day: day.day,
      spend: day.spend,
      total: running,
      pace: Math.round((livingBudget / last) * (index + 1))
    };
  });
}

export function weekdayTotals(month = state.month) {
  const totalsByDay = [0, 0, 0, 0, 0, 0, 0];
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (const day of dailySeries(month)) {
    const weekday = new Date(`${day.date}T00:00:00Z`).getUTCDay();
    totalsByDay[weekday] += day.spend;
    counts[weekday] += 1;
  }
  return ['일', '월', '화', '수', '목', '금', '토'].map((label, index) => ({
    label,
    total: totalsByDay[index],
    average: counts[index] ? Math.round(totalsByDay[index] / counts[index]) : 0
  }));
}

export function recentTransactions(limit = 6, month = state.month) {
  return [...monthTransactions(month)]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .slice(0, limit);
}

export function topTransactions(limit = 5, month = state.month) {
  return [...monthTransactions(month)]
    .filter((transaction) => transaction.type !== 'income')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit);
}

export function nearestBudget(limit = 4) {
  const spending = categorySpending();
  return state.categories
    .filter((category) => category.id !== 'savings')
    .map((category) => {
      const actual = spending[category.id] ?? 0;
      const usage = category.budget ? (actual / category.budget) * 100 : 0;
      return { ...category, actual, usage, remaining: category.budget - actual };
    })
    .sort((a, b) => b.usage - a.usage)
    .slice(0, limit);
}

export function daysLeft(month = state.month) {
  if (month !== CURRENT_MONTH) return null;
  const last = daysInMonth(month);
  return Math.max(0, last - dayOf(TODAY));
}

export function nextFixedCosts(limit = 4, month = state.month) {
  if (!state.fixedCosts.length) return [];
  const todayDay = month === CURRENT_MONTH ? dayOf(TODAY) : 1;
  const enabled = state.fixedCosts.filter((item) => item.enabled);
  const soon = enabled
    .filter((item) => item.day >= todayDay)
    .sort((a, b) => a.day - b.day)
    .map((item) => ({ ...item, date: `${month}-${String(item.day).padStart(2, '0')}`, nextMonth: false }));
  if (soon.length >= limit) return soon.slice(0, limit);
  const following = shiftMonth(month, 1);
  const late = enabled
    .filter((item) => item.day < todayDay)
    .sort((a, b) => a.day - b.day)
    .map((item) => ({ ...item, date: `${following}-${String(item.day).padStart(2, '0')}`, nextMonth: true }));
  return [...soon, ...late].slice(0, limit);
}

export function fixedPaid(item, month = state.month) {
  const matched = monthTransactions(month).some((transaction) =>
    transaction.type !== 'income' && transaction.category === item.category &&
    transaction.title === item.name && transaction.date.endsWith(`-${String(item.day).padStart(2, '0')}`));
  if (matched) return true;
  const todayDay = month === CURRENT_MONTH ? dayOf(TODAY) : daysInMonth(month);
  return item.day <= todayDay;
}

export function nextFixed(month = state.month) {
  return nextFixedCosts(1, month)[0] ?? null;
}

export function previousCategory(id) {
  return state.previousMonth.find((item) => item.id === id)?.actual ?? 0;
}

export function monthChange(id, month = state.month) {
  const before = previousCategory(id);
  if (!before) return 0;
  const current = categorySpending(month)[id] ?? 0;
  return ((current - before) / before) * 100;
}

export function monthComparison() {
  const current = categorySpending();
  return state.categories
    .filter((category) => category.id !== 'savings')
    .map((category) => {
      const now = current[category.id] ?? 0;
      const before = previousCategory(category.id);
      return {
        ...category,
        current: now,
        previous: before,
        delta: now - before,
        change: before ? ((now - before) / before) * 100 : 0
      };
    })
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
}

export function goalFigures() {
  const target = state.goals.reduce((sum, goal) => sum + goal.target, 0);
  const saved = state.goals.reduce((sum, goal) => sum + goal.saved, 0);
  return { target, saved, remaining: target - saved, usage: target ? (saved / target) * 100 : 0 };
}

export function goalMonthsLeft(goal) {
  const from = new Date(`${state.month}-01T00:00:00Z`);
  const to = new Date(`${goal.deadline}T00:00:00Z`);
  return Math.max(1, (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + to.getUTCMonth() - from.getUTCMonth());
}

export function goalMonthly(goal) {
  const remaining = Math.max(0, goal.target - goal.saved);
  return Math.round(remaining / goalMonthsLeft(goal));
}

export function assetsSummary() {
  const gross = state.assets.filter((asset) => asset.amount > 0).reduce((sum, asset) => sum + asset.amount, 0);
  const net = state.assets.reduce((sum, asset) => sum + asset.amount, 0);
  return { gross, net, debt: net - gross };
}

export function addTransaction(input) {
  const transaction = { ...input, id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` };
  commit({ ...state, transactions: [transaction, ...state.transactions] });
  return transaction;
}

export function removeTransaction(id) {
  const removed = state.transactions.find((transaction) => transaction.id === id);
  if (!removed) return null;
  commit({ ...state, transactions: state.transactions.filter((transaction) => transaction.id !== id) });
  return removed;
}

export function restoreTransaction(transaction) {
  if (state.transactions.some((item) => item.id === transaction.id)) return;
  commit({ ...state, transactions: [...state.transactions, transaction] });
}

export function saveBudget(budgets) {
  commit({
    ...state,
    budget: Object.values(budgets).reduce((sum, value) => sum + value, 0),
    categories: state.categories.map((category) => ({ ...category, budget: budgets[category.id] ?? category.budget }))
  });
}

export function toggleFixed(id) {
  commit({
    ...state,
    fixedCosts: state.fixedCosts.map((item) => item.id === id ? { ...item, enabled: !item.enabled } : item)
  });
}

export function addFixedCost(input) {
  const item = { ...input, id: `f-${Date.now()}`, enabled: true };
  commit({ ...state, fixedCosts: [...state.fixedCosts, item] });
  return item;
}

export function removeFixedCost(id) {
  commit({ ...state, fixedCosts: state.fixedCosts.filter((item) => item.id !== id) });
}

export function addGoalContribution(id, amount, memo = '이번 달 납입') {
  const today = state.month === CURRENT_MONTH ? TODAY : `${state.month}-27`;
  commit({
    ...state,
    goals: state.goals.map((goal) => goal.id === id
      ? {
        ...goal,
        saved: Math.min(goal.target, goal.saved + amount),
        history: [...(goal.history ?? []), { date: today, amount, memo }]
      }
      : goal)
  });
}

export function addGoal(goal) {
  commit({ ...state, goals: [...state.goals, { ...goal, id: `g-${Date.now()}`, history: [] }] });
}

export function removeGoal(id) {
  commit({ ...state, goals: state.goals.filter((goal) => goal.id !== id) });
}

export function addNote({ date, title, body, category }) {
  const note = { id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, date, title, body, category };
  commit({ ...state, notes: [note, ...state.notes] });
  return note;
}

export function removeNote(id) {
  commit({ ...state, notes: state.notes.filter((note) => note.id !== id) });
}

export function confirmMonth(month = state.month) {
  if (state.confirmedMonths.includes(month)) return;
  commit({ ...state, confirmedMonths: [...state.confirmedMonths, month] });
}

export function reopenMonth(month = state.month) {
  if (!state.confirmedMonths.includes(month)) return;
  commit({ ...state, confirmedMonths: state.confirmedMonths.filter((item) => item !== month) });
}

export function resetState() {
  commit(createSeedState());
}

export function importState(json) {
  const parsed = JSON.parse(json);
  if (parsed?.version !== 1 || !Array.isArray(parsed.transactions)) throw new Error('여울 장부 파일이 아닙니다.');
  commit({ ...createSeedState(), ...parsed });
}

export function exportData() {
  return JSON.stringify(state, null, 2);
}

export function getTheme() {
  try {
    return localStorage.getItem(THEME_KEY) ?? 'light';
  } catch {
    return 'light';
  }
}

export function setTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* 저장할 수 없어도 화면에는 적용한다 */
  }
  applyTheme(theme);
  listeners.forEach((listener) => listener());
}

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
}

export function percentClamped(value) {
  return clamp(Number(value) || 0);
}

export { percent };
