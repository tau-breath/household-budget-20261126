import { won, number, shortDate, monthLabel, daysInMonth, compactWon } from '../format.js';
import { state, toggleFixed, addFixedCost, removeFixedCost, fixedPaid, nextFixedCosts, TODAY, CURRENT_MONTH, categoryById } from '../store.js';
import { card, sectionTitle, pageHeading, escape, categoryDot, bar } from '../ui.js';

const SUBSCRIPTION_IDS = ['netflix', 'youtube', 'wow', 'melon', 'water'];

function todayDay() {
  return state.month === CURRENT_MONTH ? Number(TODAY.slice(-2)) : daysInMonth(state.month);
}

function statusOf(item) {
  if (!item.enabled) return { label: '중지', cls: 'paused' };
  return fixedPaid(item) ? { label: '결제 완료', cls: 'paid' } : { label: '예정', cls: 'due' };
}

function bandHtml(items) {
  const active = items.filter((item) => item.enabled);
  const total = active.reduce((sum, item) => sum + item.amount, 0);
  const next = nextFixedCosts(1)[0];
  return `<div class="budget-band">
    <dl>
      <div><dt>이번 달 고정비</dt><dd>${won(total)}</dd></div>
      <div><dt>항목</dt><dd>${number(active.length)}건</dd></div>
      <div><dt>다음 결제</dt><dd>${next ? `${next.day}일 · ${compactWon(next.amount)}` : '예정 없음'}</dd></div>
      <div><dt>연간 환산</dt><dd>${compactWon(total * 12)}</dd></div>
    </dl>
    <p class="summary-line">${escape(`고정비 ${active.length}건이 매달 ${won(total)} 나갑니다. 중지한 항목은 합계와 달력에서 빠집니다.`)}</p>
  </div>`;
}

function percentOf(total, items) {
  const living = items.reduce((sum, item) => sum + item.amount, 0) || 1;
  return `${Math.round((total / living) * 100)}%`;
}
function shortAmount(value) {
  return value >= 10000 ? `${Math.round(value / 10000)}만` : `${Math.round(value / 1000)}천`;
}

function calendarGrid(items) {
  const active = items.filter((item) => item.enabled);
  const first = new Date(`${state.month}-01T00:00:00Z`).getUTCDay();
  const last = daysInMonth(state.month);
  const today = todayDay();
  const blanks = Array.from({ length: first }, () => '<span class="cal-blank small"></span>').join('');
  const cells = Array.from({ length: last }, (_, index) => {
    const day = index + 1;
    const due = active.filter((item) => item.day === day);
    const paid = due.length && day <= today;
    const weekday = new Date(`${state.month}-${String(day).padStart(2, '0')}T00:00:00Z`).getUTCDay();
    return `<div class="fix-cell${due.length ? ' has-due' : ''}${paid ? ' is-paid' : ''}${day === today ? ' is-today' : ''}${weekday === 0 ? ' is-sunday' : ''}">
      <span class="fix-day">${day}</span>
      ${due.length ? `<span class="fix-dot" title="${escape(due.map((item) => `${item.name} ${won(item.amount)}`).join(', '))}"></span><span class="fix-amount">${shortAmount(due.reduce((sum, item) => sum + item.amount, 0))}</span>` : ''}
    </div>`;
  }).join('');
  return `<div class="fix-cal">${blanks}${cells}</div>
    <div class="cal-legend"><span><i class="fix-dot"></i>결제일</span><span><i class="fix-dot paid"></i>이미 결제</span><span class="cal-legend-note">${monthLabel(state.month)} 기준, 오늘은 ${todayDay()}일</span></div>`;
}

function listHtml(items) {
  if (!items.length) return '<p class="empty-state">고정비 항목이 없습니다. 매달 빠져나가는 돈을 여기에 적어 두면 예산이 흔들리지 않습니다.</p>';
  const rows = [...items].sort((a, b) => a.day - b.day).map((item) => {
    const status = statusOf(item);
    const category = categoryById(item.category);
    return `<tr class="${item.enabled ? '' : 'is-paused'}">
      <th scope="row">${escape(item.name)}</th>
      <td class="day-cell">${item.day}일</td>
      <td class="amount-cell">${number(item.amount)}원</td>
      <td class="method-cell">${escape(item.method)}</td>
      <td class="fixed-category">${category ? `${categoryDot(category.color)}${escape(category.name)}` : '기타'}</td>
      <td><span class="state-mark ${status.cls}">${status.label}</span></td>
      <td class="row-action"><button class="link-button" type="button" data-toggle="${item.id}" aria-label="${escape(item.name)} ${item.enabled ? '중지' : '다시 사용'}">${item.enabled ? '중지' : '재개'}</button>
        <button class="link-button danger" type="button" data-remove="${item.id}" aria-label="${escape(item.name)} 삭제">삭제</button></td>
    </tr>`;
  }).join('');
  return `<table class="ledger-table fixed-table"><thead><tr>
      <th scope="col">이름</th><th scope="col">결제일</th><th scope="col">금액</th><th scope="col">결제수단</th><th scope="col">분류</th><th scope="col">이번 달</th><th scope="col"><span class="visually-hidden">관리</span></th>
    </tr></thead><tbody>${rows}</tbody></table>`;
}

function addForm() {
  return card(`${sectionTitle('고정비 추가', '<span>매달 같은 날 나가는 돈</span>')}
    <form id="fixed-form" class="form-grid">
      <label class="field full"><span>이름</span><input type="text" name="name" placeholder="예: 아이 태권도" required></label>
      <label class="field"><span>결제일</span><input type="number" name="day" min="1" max="31" value="15" required></label>
      <label class="field"><span>금액</span><input type="number" name="amount" min="0" step="1000" placeholder="0" required></label>
      <label class="field"><span>결제수단</span><select name="method"><option>카드</option><option>계좌이체</option><option>현금</option></select></label>
      <label class="field"><span>분류</span><select name="category">${state.categories.filter((category) => category.id !== 'savings').map((category) => `<option value="${category.id}">${escape(category.name)}</option>`).join('')}</select></label>
      <div class="form-actions full"><button class="button" type="submit">추가</button><span class="field-error" role="alert"></span></div>
    </form>`, 'form-card');
}

function subscriptionCard(items) {
  const subs = items.filter((item) => SUBSCRIPTION_IDS.includes(item.id) || /구독|넷플릭스|유튜브|멜론|왓챠|티빙|쿠팡 와우/.test(item.name));
  const monthly = subs.reduce((sum, item) => sum + (item.enabled ? item.amount : 0), 0);
  const cheapest = subs.filter((item) => item.enabled).sort((a, b) => a.amount - b.amount)[0];
  return card(`${sectionTitle('구독 점검', '<span>매달 나가는 구독료</span>')}
    <ul class="tight-list">${subs.map((item) => `<li>
      <strong>${escape(item.name)}</strong>
      <span class="list-sub">${item.enabled ? `${item.day}일 · ${escape(item.method)}` : '중지됨'}</span>
      <span class="list-amount">${won(item.enabled ? item.amount : 0)}<small>연 ${won(item.enabled ? item.amount * 12 : 0)}</small></span>
    </li>`).join('')}</ul>
    <p class="rule-note">${escape(`활성 구독 ${subs.filter((item) => item.enabled).length}건이 매달 ${won(monthly)}, 1년이면 ${won(monthly * 12)}입니다.`)} ${cheapest ? escape(`${cheapest.name}가 가장 적게 나가니 이번 달 점검 대상입니다.`) : ''}</p>`, 'rule-card');
}

export function render() {
  const items = [...state.fixedCosts];
  const active = items.filter((item) => item.enabled);
  const total = active.reduce((sum, item) => sum + item.amount, 0);
  const paid = active.filter((item) => fixedPaid(item)).reduce((sum, item) => sum + item.amount, 0);
  return `${pageHeading('고정비', '매달 정해진 날 빠져나가는 돈을 한눈에 모았습니다.', monthLabel(state.month))}
    <div class="page-grid">
      <div class="page-main">
        ${card(`${bandHtml(items)}
          <div class="fixed-progress">
            <div class="fixed-progress-head"><span>이번 달 결제 진행</span><strong>${won(paid)} / ${won(total)}</strong></div>
            ${bar(total ? (paid / total) * 100 : 0, 'pine')}
          </div>
          <div class="fixed-body">${calendarGrid(items)}${listHtml(items)}</div>`)}
      </div>
      <div class="page-side">
        ${addForm()}
        ${subscriptionCard(items)}
      </div>
    </div>`;
}

document.addEventListener('click', (event) => {
  const toggle = event.target.closest('[data-toggle]');
  if (toggle) {
    toggleFixed(toggle.dataset.toggle);
    return;
  }
  const remove = event.target.closest('[data-remove]');
  if (remove) removeFixedCost(remove.dataset.remove);
});

document.addEventListener('submit', (event) => {
  if (event.target.id !== 'fixed-form') return;
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const name = String(data.get('name')).trim();
  const amount = Math.round(Number(data.get('amount')) || 0);
  const day = Math.min(31, Math.max(1, Math.round(Number(data.get('day')) || 1)));
  const error = form.querySelector('.field-error');
  if (!name || amount <= 0) {
    error.textContent = '이름과 금액을 입력해 주세요.';
    return;
  }
  error.textContent = '';
  addFixedCost({ name, day, amount, method: data.get('method'), category: data.get('category') });
  form.reset();
});
