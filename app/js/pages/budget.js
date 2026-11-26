import { won, number, percent, clamp } from '../format.js';
import { state, totals, categoryActuals, categoryById, saveBudget, monthChange } from '../store.js';
import { createSeedState, octoberBudget } from '../data/seed.js';
import { card, sectionTitle, pageHeading, bar, escape } from '../ui.js';

let draft = null;
let note = '';

function seedBudgets() {
  return Object.fromEntries(createSeedState().categories.map((category) => [category.id, category.budget]));
}

function workingBudgets() {
  return draft ?? Object.fromEntries(state.categories.map((category) => [category.id, category.budget]));
}

function rowClass(usage) {
  if (usage > 100) return ' is-over';
  if (usage > 90) return ' is-near';
  return '';
}

function band(budgets, actuals) {
  const budget = Object.entries(budgets).reduce((sum, [, value]) => sum + value, 0);
  const spending = Object.entries(actuals).reduce((sum, [id, value]) => sum + (id === 'savings' ? 0 : value), 0);
  return { budget, spending, remaining: budget - spending, usage: budget ? spending / budget * 100 : 0 };
}

function bandHtml(figures) {
  return `<div class="budget-band">
    <dl>
      <div><dt>예산</dt><dd>${won(figures.budget)}</dd></div>
      <div><dt>지출</dt><dd>${won(figures.spending)}</dd></div>
      <div><dt>남은 금액</dt><dd class="${figures.remaining < 0 ? 'negative' : ''}">${won(figures.remaining)}</dd></div>
      <div><dt>소진율</dt><dd>${percent(figures.usage, 1)}</dd></div>
    </dl>
    ${bar(clamp(figures.usage), figures.remaining < 0 ? 'over' : '')}
  </div>`;
}

function tableHtml(budgets, actuals) {
  const rows = state.categories.map((category) => {
    const budget = budgets[category.id] ?? 0;
    const actual = actuals[category.id] ?? 0;
    const remaining = budget - actual;
    const usage = budget ? actual / budget * 100 : 0;
    const status = usage > 100
      ? `<span class="over-mark">초과 ${won(actual - budget)}</span>`
      : usage > 90 ? '<span class="near-mark" title="예산의 90%를 넘었습니다">여유 적음</span>' : '';
    return `<tr class="budget-row${rowClass(usage)}">
      <th scope="row">${escape(category.name)}</th>
      <td class="amount-cell"><label><span class="visually-hidden">${escape(category.name)} 예산</span><input type="number" min="0" step="1000" value="${budget}" data-budget="${category.id}"></label></td>
      <td class="amount-cell">${number(actual)}원</td>
      <td class="amount-cell">${number(remaining)}원</td>
      <td class="usage-cell">${percent(usage)}${status}</td>
      <td class="bar-cell">${bar(clamp(usage), usage > 100 ? 'over' : usage > 90 ? 'sun' : 'pine')}</td>
    </tr>`;
  }).join('');
  return `<table class="budget-table"><thead><tr>
      <th scope="col">분류</th><th scope="col">예산</th><th scope="col">지출</th><th scope="col">남은 금액</th><th scope="col">소진율</th><th scope="col"><span class="visually-hidden">사용률 막대</span></th>
    </tr></thead><tbody>${rows}</tbody></table>`;
}

function ruleCard(income, figures) {
  const rule = [['생활비', 50], ['여유·취미', 30], ['저축', 20]].map(([label, share]) =>
    `<li><span>${label} ${share}%</span><strong>${won(Math.round(income * share / 100))}</strong></li>`).join('');
  const diff = figures.budget - Math.round(income * 0.5);
  const compare = Math.abs(diff) < 50000
    ? '이번 달 예산은 생활비 50% 규칙과 거의 같습니다.'
    : diff > 0
      ? `이번 달 생활비 예산은 규칙보다 ${won(diff)} 적습니다.`
      : `이번 달 생활비 예산은 규칙보다 ${won(-diff)} 더 배정했습니다.`;
  return card(`${sectionTitle('50/30/20 규칙', '<span>이번 달 수입 기준</span>')}
    <ul class="rule-list">${rule}</ul>
    <p class="rule-note">${escape(compare)}</p>`, 'rule-card');
}

export function render() {
  const actuals = categoryActuals();
  const budgets = workingBudgets();
  const figures = band(budgets, actuals);
  const income = totals().income;
  const seedTotal = Object.entries(seedBudgets()).reduce((sum, [, value]) => sum + value, 0);
  const dirty = JSON.stringify(budgets) !== JSON.stringify(workingBudgets()) || note;
  return `${pageHeading('예산', '분류마다 쓸 수 있는 금액을 정하고 남은 흐름을 지킵니다.')}
    <div class="page-grid">
      <div class="page-main">
        ${card(`${bandHtml(figures)}<p class="summary-line">${escape(`${dirty ? '수정 중 — ' : ''}예산 총액 ${won(figures.budget)} · 시드 예산 대비 ${won(figures.budget - seedTotal)}`)}</p>
          <div class="budget-body">${tableHtml(budgets, actuals)}</div>
          <div class="form-actions">
            <button class="button" type="button" id="budget-save">저장</button>
            <button class="button secondary" type="button" id="budget-undo">되돌리기</button>
            <button class="button secondary" type="button" id="budget-october">10월 예산 불러오기</button>
            <span class="field-error" id="budget-note" role="status">${escape(note)}</span>
          </div>`)}
      </div>
      <div class="page-side">${ruleCard(income, figures)}</div>
    </div>`;
}

function setNote(message) {
  note = message;
  const element = document.querySelector('#budget-note');
  if (element) element.textContent = message;
}

function refreshLive() {
  const budgets = workingBudgets();
  const actuals = categoryActuals();
  const figures = band(budgets, actuals);
  const bandElement = document.querySelector('.budget-band');
  if (bandElement) bandElement.outerHTML = bandHtml(figures);
  document.querySelector('.budget-body').innerHTML = tableHtml(budgets, actuals);
  document.querySelector('.summary-line').textContent = `수정 중 — 예산 총액 ${won(figures.budget)} · 시드 예산 대비 ${won(figures.budget - Object.entries(seedBudgets()).reduce((sum, [, value]) => sum + value, 0))}`;
}

document.addEventListener('input', (event) => {
  const input = event.target.closest('[data-budget]');
  if (!input) return;
  const id = input.dataset.budget;
  const value = Math.max(0, Math.round(Number(input.value) || 0));
  draft = { ...workingBudgets(), [id]: value };
  const row = input.closest('tr');
  const actual = categoryActuals()[id] ?? 0;
  const remaining = value - actual;
  const usage = value ? actual / value * 100 : 0;
  row.className = `budget-row${rowClass(usage)}`;
  row.querySelector('.usage-cell').innerHTML = `${percent(usage)}${usage > 100 ? `<span class="over-mark">초과 ${won(actual - value)}</span>` : usage > 90 ? '<span class="near-mark">여유 적음</span>' : ''}`;
  row.querySelector('.bar-cell').innerHTML = bar(clamp(usage), usage > 100 ? 'over' : usage > 90 ? 'sun' : 'pine');
  const cells = row.querySelectorAll('.amount-cell');
  cells[1].textContent = `${number(actual)}원`;
  cells[2].textContent = `${number(remaining)}원`;
  refreshLive();
  setNote('');
});

document.addEventListener('click', (event) => {
  if (event.target.id === 'budget-save') {
    saveBudget(Object.entries(workingBudgets()).reduce((sum, [, value]) => sum + value, 0), workingBudgets());
    draft = null;
    setNote('예산을 저장했습니다.');
    return;
  }
  if (event.target.id === 'budget-undo') {
    draft = seedBudgets();
    setNote('처음 예산으로 되돌렸습니다. 저장 전까지 브라우저에 반영되지 않아요.');
    refreshLive();
    return;
  }
  if (event.target.id === 'budget-october') {
    draft = octoberBudget();
    setNote('10월 예산을 불러왔습니다. 저장을 눌러 이번 달에 적용하세요.');
    refreshLive();
  }
});

