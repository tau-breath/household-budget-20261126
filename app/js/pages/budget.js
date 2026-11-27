import { won, number, percent, clamp, monthLabel } from '../format.js';
import { state, categorySpending, totals, saveBudget, previousCategory } from '../store.js';
import { createSeedState, octoberBudget } from '../data/seed.js';
import { card, sectionTitle, pageHeading, bar, escape, categoryDot } from '../ui.js';

let draft = null;
let note = '';

function seedBudgets() {
  return Object.fromEntries(createSeedState().categories.map((category) => [category.id, category.budget]));
}

function workingBudgets() {
  return draft ?? Object.fromEntries(state.categories.map((category) => [category.id, category.budget]));
}

function band(budgets, actuals) {
  const living = Object.entries(budgets).reduce((sum, [id, value]) => sum + (id === 'savings' ? 0 : Number(value)), 0);
  const spending = Object.entries(actuals).reduce((sum, [id, value]) => sum + (id === 'savings' ? 0 : value), 0);
  const savings = Number(budgets.savings) || 0;
  return { living, spending, savings, remaining: living - spending, usage: living ? (spending / living) * 100 : 0 };
}

function bandHtml(figures) {
  return `<div class="budget-band">
    <dl>
      <div><dt>생활비 예산</dt><dd>${won(figures.living)}</dd></div>
      <div><dt>이번 달 지출</dt><dd>${won(figures.spending)}</dd></div>
      <div><dt>남은 금액</dt><dd class="${figures.remaining < 0 ? 'negative' : ''}">${won(figures.remaining)}</dd></div>
      <div><dt>소진율</dt><dd>${percent(figures.usage, 1)}</dd></div>
      <div><dt>저축 예정</dt><dd>${won(figures.savings)}</dd></div>
    </dl>
    ${bar(clamp(figures.usage), figures.remaining < 0 ? 'over' : 'pine')}
  </div>`;
}

function rowHtml(category, budgets, actuals) {
  const budget = Number(budgets[category.id]) || 0;
  const actual = actuals[category.id] ?? 0;
  const remaining = budget - actual;
  const usage = budget ? (actual / budget) * 100 : 0;
  const before = previousCategory(category.id);
  const change = before ? ((actual - before) / before) * 100 : 0;
  const isSaving = category.id === 'savings';
  const status = isSaving
    ? '<span class="saving-mark">27일 이체</span>'
    : usage > 90 && usage <= 100 ? '<span class="near-mark">여유 적음</span>' : '';
  const changeText = Math.abs(change) < 0.5 ? '0%' : `${change > 0 ? '+' : ''}${change.toFixed(0)}%`;
  return `<tr class="budget-row${isSaving ? ' is-saving' : usage > 100 ? ' is-over' : usage > 90 ? ' is-near' : ''}" data-row="${category.id}">
    <th scope="row">${categoryDot(category.color)}${escape(category.name)}</th>
    <td class="amount-cell budget-input-cell" data-label="예산"><label><span class="visually-hidden">${escape(category.name)} 예산</span><input type="text" inputmode="numeric" value="${number(budget)}" data-budget="${category.id}" aria-label="${escape(category.name)} 예산"></label></td>
    <td class="amount-cell actual-cell" data-label="지출">${isSaving ? '<span class="muted">—</span>' : `${number(actual)}원`}</td>
    <td class="amount-cell remain-cell ${remaining < 0 ? 'negative' : ''}" data-label="남은 금액">${isSaving ? '<span class="muted">—</span>' : won(remaining)}</td>
    <td class="usage-cell" data-label="소진율">${isSaving ? '' : `${percent(usage)}${status}`}</td>
    <td class="bar-cell">${isSaving ? '' : bar(clamp(usage), usage > 100 ? 'over' : usage > 90 ? 'sun' : 'pine')}</td>
    <td class="prev-cell" data-label="10월 실적">${before ? `${number(before)}원` : '—'}${before && !isSaving ? `<span class="prev-change ${change > 0.5 ? 'up' : change < -0.5 ? 'down' : ''}">${changeText}</span>` : ''}</td>
  </tr>`;
}

function tableHtml(budgets, actuals) {
  const rows = state.categories.map((category) => rowHtml(category, budgets, actuals)).join('');
  return `<table class="budget-table"><thead><tr>
      <th scope="col">분류</th><th scope="col">예산</th><th scope="col">지출</th><th scope="col">남은 금액</th><th scope="col">소진율</th><th scope="col"><span class="visually-hidden">사용률 막대</span></th><th scope="col">10월 실적</th>
    </tr></thead><tbody>${rows}</tbody></table>`;
}

function ruleCard(income, figures) {
  const rows = state.categories.filter((category) => category.id !== 'savings');
  const livingBudget = rows.filter((category) => category.kind === 'living').reduce((sum, category) => sum + category.budget, 0);
  const leisureBudget = rows.filter((category) => category.kind !== 'living').reduce((sum, category) => sum + category.budget, 0);
  const planned = [['생활비 50%', Math.round(income * 0.5), livingBudget], ['여유·취미 30%', Math.round(income * 0.3), leisureBudget], ['저축 20%', Math.round(income * 0.2), Number(figures.savings) || 0]];
  const diff = livingBudget - Math.round(income * 0.5);
  const compare = Math.abs(diff) < 30000
    ? '생활비 예산은 소득의 50%와 거의 같습니다.'
    : diff > 0
      ? `생활비 예산이 50% 기준보다 ${won(diff)} 많습니다.`
      : `생활비 예산이 50% 기준보다 ${won(-diff)} 적습니다.`;
  return card(`${sectionTitle('50/30/20 규칙', '<span>이번 달 수입 기준</span>')}
    <ul class="rule-list">${planned.map(([label, target, actual]) => `<li><span>${label}</span><div><strong>${won(actual)}</strong><em>권장 ${won(target)}</em></div></li>`).join('')}</ul>
    <p class="rule-note">${escape(compare)} 이번 달 수입 ${won(income)} 가운데 저축 예정은 ${won(figures.savings)}입니다.</p>`, 'rule-card');
}

function spendingShare(actuals) {
  const rows = state.categories
    .filter((category) => category.id !== 'savings' && (actuals[category.id] ?? 0) > 0)
    .map((category) => ({ ...category, actual: actuals[category.id] }))
    .sort((a, b) => b.actual - a.actual);
  const total = rows.reduce((sum, row) => sum + row.actual, 0) || 1;
  return card(`${sectionTitle('지출 비중', '<span>많이 쓴 순서</span>')}
    <ul class="share-list">${rows.slice(0, 7).map((row) => `<li>${categoryDot(row.color)}<span>${escape(row.name)}</span><div class="share-bar"><i style="width:${((row.actual / total) * 100).toFixed(1)}%;background:${row.color}"></i></div><strong>${percent((row.actual / total) * 100)}</strong></li>`).join('')}</ul>`, 'rule-card');
}

export function render() {
  const actuals = categorySpending();
  const budgets = workingBudgets();
  const figures = band(budgets, actuals);
  const income = totals().income;
  const seed = seedBudgets();
  const seedTotal = Object.values(seed).reduce((sum, value) => sum + value, 0);
  const total = Object.values(budgets).reduce((sum, value) => sum + Number(value), 0);
  return `${pageHeading('예산', '분류마다 쓸 수 있는 금액을 정하고, 남은 흐름을 지킵니다.', monthLabel(state.month))}
    <div class="page-grid">
      <div class="page-main">
        ${card(`${bandHtml(figures)}
          <p class="summary-line">${draft ? '수정 중 — 저장을 눌러 이번 달 예산에 적용하세요. ' : ''}예산 합계 ${won(total)} · 처음 예산 대비 ${won(total - seedTotal)}</p>
          <div class="budget-body">${tableHtml(budgets, actuals)}</div>
          <div class="form-actions">
            <button class="button" type="button" id="budget-save">저장</button>
            <button class="button secondary" type="button" id="budget-undo">처음 예산으로</button>
            <button class="button secondary" type="button" id="budget-october">10월 예산 불러오기</button>
            <span class="field-error" id="budget-note" role="status">${escape(note)}</span>
          </div>`)}
      </div>
      <div class="page-side">${ruleCard(income, figures)}${spendingShare(actuals)}</div>
    </div>`;
}

function refreshLive() {
  const budgets = workingBudgets();
  const actuals = categorySpending();
  const figures = band(budgets, actuals);
  const bandElement = document.querySelector('.budget-band');
  if (bandElement) bandElement.outerHTML = bandHtml(figures);
  document.querySelector('.budget-body').innerHTML = tableHtml(budgets, actuals);
  const total = Object.values(budgets).reduce((sum, value) => sum + Number(value), 0);
  const seedTotal = Object.values(seedBudgets()).reduce((sum, value) => sum + value, 0);
  const line = document.querySelector('.summary-line');
  if (line) line.textContent = `수정 중 — 저장을 눌러 이번 달 예산에 적용하세요. 예산 합계 ${won(total)} · 처음 예산 대비 ${won(total - seedTotal)}`;
}

document.addEventListener('input', (event) => {
  const input = event.target.closest('[data-budget]');
  if (!input) return;
  const id = input.dataset.budget;
  const value = Math.max(0, Math.round(Number(String(input.value).replace(/[^0-9]/g, '')) || 0));
  draft = { ...workingBudgets(), [id]: value };
  input.value = number(value);
  updateRow(id, value);
  note = '';
});

function updateRow(id, value) {
  const row = document.querySelector(`[data-row="${id}"]`);
  if (!row) return;
  const actual = categorySpending()[id] ?? 0;
  const remaining = value - actual;
  const usage = value ? (actual / value) * 100 : 0;
  row.className = `budget-row${id === 'savings' ? ' is-saving' : usage > 100 ? ' is-over' : usage > 90 ? ' is-near' : ''}`;
  row.querySelector('.remain-cell').textContent = won(remaining);
  row.querySelector('.remain-cell').classList.toggle('negative', remaining < 0);
  row.querySelector('.usage-cell').innerHTML = `${percent(usage)}${usage > 90 && usage <= 100 ? '<span class="near-mark">여유 적음</span>' : ''}`;
  row.querySelector('.bar-cell').innerHTML = bar(clamp(usage), usage > 100 ? 'over' : usage > 90 ? 'sun' : 'pine');
  updateBand();
}

function updateBand() {
  const budgets = workingBudgets();
  const actuals = categorySpending();
  const figures = band(budgets, actuals);
  const bandElement = document.querySelector('.budget-band');
  if (bandElement) bandElement.outerHTML = bandHtml(figures);
  const total = Object.values(budgets).reduce((sum, item) => sum + Number(item), 0);
  const seedTotal = Object.values(seedBudgets()).reduce((sum, item) => sum + item, 0);
  const line = document.querySelector('.summary-line');
  if (line) line.textContent = `수정 중 — 저장을 눌러 이번 달 예산에 적용하세요. 예산 합계 ${won(total)} · 처음 예산 대비 ${won(total - seedTotal)}`;
}

document.addEventListener('click', (event) => {
  if (event.target.id === 'budget-save') {
    saveBudget(workingBudgets());
    draft = null;
    note = '예산을 저장했습니다.';
    window.dispatchEvent(new Event('hashchange'));
    return;
  }
  if (event.target.id === 'budget-undo') {
    draft = seedBudgets();
    note = '처음 예산으로 되돌렸습니다. 저장을 눌러야 적용됩니다.';
    refreshLive();
    return;
  }
  if (event.target.id === 'budget-october') {
    draft = octoberBudget();
    note = '10월 예산을 불러왔습니다. 저장을 눌러 적용하세요.';
    refreshLive();
  }
});
