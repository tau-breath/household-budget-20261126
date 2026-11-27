import { won, number, percent, clamp, monthLabel, shiftMonth, shortDate } from '../format.js';
import { state, addGoalContribution, addGoal, removeGoal, goalMonthsLeft, goalMonthly, goalFigures, totals } from '../store.js';
import { card, sectionTitle, pageHeading, bar, ring, escape } from '../ui.js';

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

function goalCard(goal) {
  const months = goalMonthsLeft(goal);
  const remaining = Math.max(0, goal.target - goal.saved);
  const monthly = goalMonthly(goal);
  const usage = goal.target ? (goal.saved / goal.target) * 100 : 0;
  const done = remaining === 0;
  const history = [...(goal.history ?? [])].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  return card(`<div class="goal-head">
      ${ring(usage, 'sun', 64)}
      <div class="goal-title"><h2>${escape(goal.name)}</h2><p>${escape(goal.note ?? '')}</p></div>
      <span class="goal-deadline">${monthLabel(goal.deadline.slice(0, 7))}</span>
    </div>
    <p class="goal-figures"><strong>${number(goal.saved)}원</strong><span>/ 목표 ${number(goal.target)}원 · ${percent(usage, 1)}</span></p>
    ${bar(clamp(usage), 'sun')}
    <dl class="goal-detail">
      <div><dt>남은 금액</dt><dd>${won(remaining)}</dd></div>
      <div><dt>남은 개월</dt><dd>${number(months)}개월</dd></div>
      <div><dt>월 필요액</dt><dd>${done ? '달성' : won(monthly)}</dd></div>
      <div><dt>이번 달 납입</dt><dd>${won((goal.history ?? []).filter((item) => item.date.startsWith(state.month)).reduce((sum, item) => sum + item.amount, 0))}</dd></div>
    </dl>
    ${done
      ? '<p class="rule-note">이 목표는 다 채웠습니다. 다음 목표로 나아갈 차례입니다.</p>'
      : `<form class="contribute-form" data-goal="${goal.id}">
        <label class="field"><span>납입액</span><input type="number" name="amount" min="1000" step="1000" value="${monthly}"></label>
        <button class="button" type="submit">+ 납입</button>
        <span class="field-error" role="status"></span>
      </form>`}
    <details class="goal-history"><summary>납입 기록 ${number((goal.history ?? []).length)}건</summary>
      <ul class="tight-list compact">${history.map((item) => `<li><strong>${shortDate(item.date)}</strong><span class="list-sub">${escape(item.memo)}</span><span class="list-amount">${won(item.amount)}</span></li>`).join('')}</ul>
    </details>
    <button class="link-button danger goal-remove" type="button" data-remove-goal="${goal.id}">이 목표 지우기</button>`, 'goal-card');
}

function addForm() {
  const months = Array.from({ length: 24 }, (_, index) => shiftMonth(state.month, index + 1));
  return card(`${sectionTitle('목표 추가', '<span>조금씩 채워갈 다음 흐름</span>')}
    <form id="goal-form" class="form-grid">
      <label class="field full"><span>이름</span><input type="text" name="name" placeholder="예: 겨울 온천 여행" required></label>
      <label class="field"><span>목표 금액</span><input type="number" name="target" min="10000" step="10000" placeholder="0" required></label>
      <label class="field"><span>모은 금액</span><input type="number" name="saved" min="0" step="1000" value="0"></label>
      <label class="field"><span>목표 시점</span><select name="deadline">${months.map((month) => `<option value="${month}-28">${monthLabel(month)}</option>`).join('')}</select></label>
      <label class="field"><span>메모</span><input type="text" name="note" placeholder="왜 모으는지 한 줄"></label>
      <div class="form-actions full"><button class="button" type="submit">추가</button><span class="field-error" role="alert"></span></div>
    </form>`, 'form-card');
}

export function render() {
  const figures = goalFigures();
  const busiest = [...state.goals].sort((a, b) => goalMonthly(b) - goalMonthly(a))[0];
  const saved = totals().plannedSavings;
  return `${pageHeading('저축목표', '한 번에 크게가 아니라, 매달 조금씩 채워 갑니다.', '')}
    <div class="page-grid">
      <div class="page-main">
        ${card(`${bandHtml(figures)}
          <p class="summary-line">${escape(busiest ? `${busiest.name}를 채우려면 매달 ${won(goalMonthly(busiest))}이 필요합니다.` : '아직 목표가 없습니다.')} 이번 달 저축 예정액 ${won(saved)}은 27일에 옮겨집니다.</p>`)}
        <div class="goal-body">${state.goals.length ? state.goals.map(goalCard).join('') : '<p class="empty-state">저축 목표가 없습니다. 비상금처럼 작은 목표부터 하나 만들어 보세요.</p>'}</div>
      </div>
      <div class="page-side">${addForm()}</div>
    </div>`;
}

function showNote(form, message) {
  const element = form.querySelector('.field-error');
  if (!element) return;
  element.textContent = message;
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
    showNote(contribute, `${won(amount)}을 더했습니다.`);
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
    note: String(data.get('note') ?? '').trim() || '직접 만든 목표'
  });
  event.target.reset();
});

document.addEventListener('click', (event) => {
  const remove = event.target.closest('[data-remove-goal]');
  if (!remove) return;
  if (remove.dataset.confirm !== '1') {
    remove.dataset.confirm = '1';
    remove.textContent = '한 번 더 누르면 지웁니다';
    return;
  }
  removeGoal(remove.dataset.removeGoal);
});
