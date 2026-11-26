import { createSeedState, CURRENT_MONTH, TODAY } from './data/seed.js';
export { CURRENT_MONTH, TODAY };
import { percent, shiftMonth } from './format.js';

const STORAGE_KEY = 'yeoul-household-v1';
const listeners = new Set();

export function loadState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return createSeedState();
    const parsed = JSON.parse(stored);
    if (parsed?.version !== 1 || !Array.isArray(parsed.transactions)) return createSeedState();
    return { ...createSeedState(), ...parsed };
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

export function resetState() {
  commit(createSeedState());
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

export function categoryActuals(month = state.month) {
  const totals = Object.fromEntries(state.categories.map((category) => [category.id, 0]));
  for (const transaction of monthTransactions(month)) {
    if (transaction.type === 'income') continue;
    const id = categoryById(transaction.category) ? transaction.category : 'other';
    totals[id] += transaction.amount;
  }
  return totals;
}

export function totals(month = state.month) {
  const transactions = monthTransactions(month);
  const income = transactions.filter((transaction) => transaction.type === 'income').reduce((sum, item) => sum + item.amount, 0);
  const spending = transactions.filter((transaction) => transaction.type !== 'income').reduce((sum, item) => sum + item.amount, 0);
  const plannedSavings = categoryById('savings')?.budget ?? 0;
  return {
    income,
    spending,
    budget: state.budget,
    remaining: state.budget - spending,
    used: state.budget ? percent((spending / state.budget) * 100, 1) : '0.0%',
    plannedSavings,
    savingsRate: income ? percent((plannedSavings / income) * 100, 1) : '0.0%',
    count: transactions.length
  };
}

export function recentTransactions(limit = 8, month = state.month) {
  return [...monthTransactions(month)]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .slice(0, limit);
}

export function nearestBudget(limit = 4) {
  const actuals = categoryActuals();
  return state.categories
    .filter((category) => category.id !== 'savings')
    .map((category) => {
      const actual = actuals[category.id];
      const usage = category.budget ? (actual / category.budget) * 100 : 0;
      return { ...category, actual, usage, remaining: category.budget - actual };
    })
    .sort((a, b) => b.usage - a.usage)
    .slice(0, limit);
}

export function upcomingFixed(limit = 3, month = state.month) {
  const todayDay = month === CURRENT_MONTH ? Number(TODAY.slice(-2)) : 1;
  return state.fixedCosts
    .filter((item) => item.enabled && item.day >= todayDay)
    .sort((a, b) => a.day - b.day)
    .slice(0, limit);
}

export function previousCategory(id) {
  return state.previousMonth.find((item) => item.id === id)?.actual ?? 0;
}

export function monthChange(id) {
  const before = previousCategory(id);
  if (!before) return 0;
  return ((categoryActuals()[id] - before) / before) * 100;
}

export function addTransaction(input) {
  const transaction = {
    ...input,
    id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  };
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

export function saveBudget(total, budgets) {
  commit({
    ...state,
    budget: total,
    categories: state.categories.map((category) => ({ ...category, budget: budgets[category.id] ?? category.budget }))
  });
}

export function toggleFixed(id) {
  commit({
    ...state,
    fixedCosts: state.fixedCosts.map((item) => item.id === id ? { ...item, enabled: !item.enabled } : item)
  });
}

export function addGoalContribution(id, amount) {
  commit({
    ...state,
    goals: state.goals.map((goal) => goal.id === id ? { ...goal, saved: Math.min(goal.target, goal.saved + amount) } : goal)
  });
}

export function addGoal(goal) {
  commit({ ...state, goals: [...state.goals, { ...goal, id: `g-${Date.now()}` }] });
}

export function goalMonthsLeft(goal) {
  const from = new Date(`${state.month}-01T00:00:00Z`);
  const to = new Date(`${goal.deadline}T00:00:00Z`);
  return Math.max(1, (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + to.getUTCMonth() - from.getUTCMonth());
}

export function confirmMonth(month = state.month) {
  if (state.confirmedMonths.includes(month)) return;
  commit({ ...state, confirmedMonths: [...state.confirmedMonths, month] });
}

export function reopenMonth(month = state.month) {
  if (!state.confirmedMonths.includes(month)) return;
  commit({ ...state, confirmedMonths: state.confirmedMonths.filter((item) => item !== month) });
}

export function fixedPaid(item, month = state.month) {
  const todayDay = month === CURRENT_MONTH ? Number(TODAY.slice(-2)) : 30;
  return monthTransactions(month).some((transaction) =>
    transaction.type !== 'income' && transaction.category === item.category &&
    transaction.title === item.name && transaction.date.endsWith(`-${String(item.day).padStart(2, '0')}`)
  ) || item.day <= todayDay;
}

export function nextFixed(month = state.month) {
  return upcomingFixed(1, month)[0] ?? state.fixedCosts.find((item) => item.enabled);
}

export function exportData() {
  return JSON.stringify(state, null, 2);
}

export function adjacentMonth(offset) {
  return shiftMonth(state.month, offset);
}
