import { won, number, percent, clamp, monthLabel, shiftMonth } from '../format.js';
import { state, addGoalContribution, addGoal, goalMonthsLeft, totals } from '../store.js';
import { card, sectionTitle, pageHeading, bar, escape } from '../ui.js';

let note = '';

function goalFigures() {
  const target = state.goals.reduce((sum, goal) => sum + goal.target, 0);
  const saved = state.goals.reduce((sum, goal) => sum + goal.saved, 0);
  return { target, saved, remaining: target - saved, usage: target ? saved / target * 100 : 0 };
}

function bandHtml(figures) {
  return `<div class="budget-band">
    <dl>
      <div><dt>목표 합계</dt><dd>${won(figures.target)}</dd></div>
      <div><dt>모은 금액</dt><dd>${won(figures.saved)}</dd></div>
      <div><dt>남은 금액</dt><dd>${won(figures.remaining)}</dd></div>
      <div><dt>전체 진행률</dt><dd>${percent(figures.usage, 1)}</dd></div>
    </dl>
    ${bar(clamp(figures.usage), 'sun')}
  </div>`;
}

function busiestGoal() {
  return state.goals
    .map((goal) => ({ ...goal, monthly: Math.round((goal.target - goal.saved) / goalMonthsLeft(goal)) }))
    .sort((a, b) => b.monthly - a.monthly)[0];
}

function goalCard(goal) {
  const months = goalMonthsLeft(goal);
  const remaining = Math.max(0, goal.target - goal.saved);
  const monthly = Math.round(remaining / months);
  const usage = goal.target ? goal.saved / goal.target * 100 : 0;
  const done = remaining === 0;
  return card(`${sectionTitle(goal.name, `<span>${monthLabel(goal.deadline.slice(0, 7))} 도달</span>`)}
    <p class="goal-figures"><strong>${number(goal.saved)}원</strong> / 목표 ${number(goal.target)}원 · ${percent(usage)} 달성</p>
    ${bar(clamp(usage), 'sun')}
    <dl class="goal-detail">
      <div><dt>남은 금액</dt><dd>${won(remaining)}</dd></div>
      <div><dt>남은 개월</dt><dd>${number(months)}개월</dd></div>
      <div><dt>월 필요액</dt><dd>${done ? '달성' : won(monthly)}</dd></div>
    </dl>
    ${done ? '<p class="rule-note">이 목표는 다 채웠습니다. 다음 목표로 나아갈 차례예요.</p>' : `<form class="contribute-form" data-goal="${goal.id}">
      <label class="field"><span>이번 달 납입액</span><input type="number" name="amount" min="1000" step="1000" value="${goal.monthly ?? monthly}"></label>
      <button class="button" type="submit">+ 납입</button>
      <span class="field-error" role="status"></span>
    </form>`}`, 'goal-card');
}

function addForm() {
  const months = Array.from({ length: 24 }, (_, index) => shiftMonth(state.month, index + 1));
  return card(`${sectionTitle('목표 추가', '<span>조금씩 채워갈 다음 흐름</span>')}
    <form id="goal-form" class="form-grid">
      <label class="field full"><span>이름</span><input type="text" name="name" placeholder="예: 겨울 온천 여행" required></label>
      <label class="field"><span>목표 금액</span><input type="number" name="target" min="10000" step="10000" placeholder="0" required></label>
      <label class="field"><span>모은 금액</span><input type="number" name="saved" min="0" step="1000" value="0"></label>
      <label class="field"><span>목표 시점</span><select name="deadline">${months.map((month) => `<option value="${month}-28">${monthLabel(month)}</option>`).join('')}</select></label>
      <label class="field"><span>월 납입 예정액</span><input type="number" name="monthly" min="0" step="1000" value="100000"></label>
      <div class="form-actions full"><button class="button" type="submit">추가</button><span class="field-error" role="alert"></span></div>
    </form>`, 'form-card');
}

export function render() {
  const figures = goalFigures();
  const busiest = busiestGoal();
  return `${pageHeading('저축목표', '한 번에 크게가 아니라, 매달 조금씩 채워갑니다.')}
    <div class="page-grid">
      <div class="page-main">
        ${card(`${bandHtml(figures)}
          <p class="summary-line">${escape(busiest ? `${busiest.name}를 채우려면 매달 ${won(busiest.monthly)}이 필요합니다. 이번 달 저축 예정액 ${won(totals().plannedSavings)}은 27일에 옮겨져요.` : '아직 목표가 없습니다.')}</p>
          <div class="goal-body">${state.goals.length ? state.goals.map(goalCard).join('') : '<p class="empty-state">저축 목표가 없습니다. 비상금처럼 작은 목표부터 하나 만들어 보세요.</p>'}</div>`)}
      </div>
      <div class="page-side">${addForm()}</div>
    </div>`;
}

function showNote(form, message) {
  const element = form.querySelector('.field-error');
  if (element) element.textContent = message;
  setTimeout(() => { if (element) element.textContent = ''; }, 4000);
}

document.addEventListener('submit', (event) => {
  const contribute = event.target.closest('.contribute-form');
  if (contribute) {
    event.preventDefault();
    const amount = Math.round(Number(new FormData(contribute).get('amount')) || 0);
    if (amount <= 0) {
      showNote(contribute, '1,000원 이상 입력해 주세요.');
      return;
    }
    addGoalContribution(contribute.dataset.goal, amount);
    showNote(contribute, `${won(amount)}을 납입했습니다.`);
    return;
  }
  if (event.target.id !== 'goal-form') return;
  event.preventDefault();
  const data = new FormData(event.target);
  const target = Math.round(Number(data.get('target')) || 0);
  const error = event.target.querySelector('.form-actions .field-error');
  if (target <= 0) {
    error.textContent = '목표 금액을 입력해 주세요.';
    return;
  }
  addGoal({
    name: String(data.get('name')).trim(),
    target,
    saved: Math.max(0, Math.round(Number(data.get('saved')) || 0)),
    deadline: data.get('deadline'),
    monthly: Math.max(0, Math.round(Number(data.get('monthly')) || 0)),
    note: '직접 만든 목표'
  });
  note = '';
});

