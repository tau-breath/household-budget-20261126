import { won, number, shortDate } from '../format.js';
import { state, toggleFixed, fixedPaid, nextFixed, CURRENT_MONTH, TODAY } from '../store.js';
import { card, sectionTitle, pageHeading, escape } from '../ui.js';

const SUBSCRIPTION_IDS = ['netflix', 'youtube', 'wow', 'water'];

function today() {
  return state.month === CURRENT_MONTH ? Number(TODAY.slice(-2)) : 30;
}

function itemState(item) {
  if (!item.enabled) return { label: '중지', cls: 'paused' };
  return fixedPaid(item) ? { label: '결제 완료', cls: 'paid' } : { label: '예정', cls: 'due' };
}

function statusText(item) {
  const stateInfo = itemState(item);
  if (stateInfo.cls === 'paused') return `${item.day}일에 결제하던 항목을 중지했습니다. 예산에서는 빠져 있어요.`;
  if (stateInfo.cls === 'paid') return `${item.day}일에 ${escape(item.method)}으로 결제되었습니다.`;
  return `${item.day}일에 ${escape(item.method)}으로 결제 예정입니다.`;
}

function band(items) {
  const active = items.filter((item) => item.enabled);
  const total = active.reduce((sum, item) => sum + item.amount, 0);
  const next = nextFixed();
  return `<div class="budget-band">
    <dl>
      <div><dt>이번 달 고정비</dt><dd>${won(total)}</dd></div>
      <div><dt>항목</dt><dd>${number(active.length)}건</dd></div>
      <div><dt>다음 결제${next ? ` · ${escape(next.name)}` : ''}</dt><dd>${next ? won(next.amount) : '예정 없음'}</dd></div>
      <div><dt>연간 환산</dt><dd>${won(total * 12)}</dd></div>
    </dl>
    <p class="summary-line">${escape(`다음 결제일은 ${next ? shortDate(`${state.month}-${String(next.day).padStart(2, '0')}`) : '—'}입니다. 중지한 항목은 합계와 달력에서 제외됩니다.`)}</p>
  </div>`;
}

function monthStrip(items) {
  const dayNumber = today();
  const cells = [];
  for (let day = 1; day <= 30; day += 1) {
    const due = items.filter((item) => item.enabled && item.day === day);
    const mark = due.length
      ? `<span class="strip-amount">${won(due.reduce((sum, item) => sum + item.amount, 0))}</span>`
      : '<span class="strip-amount"></span>';
    cells.push(`<div class="strip-cell${due.length ? ' has-due' : ''}${day < dayNumber ? ' past' : ''}${day === dayNumber ? ' today' : ''}"
      title="${due.length ? `${day}일 ${due.map((item) => `${item.name} ${won(item.amount)}`).join(', ')}` : `${day}일 예정 없음`}">
      <span class="strip-day">${day}</span>${mark}
    </div>`);
  }
  return `<div class="month-strip" role="img" aria-label="11월 30일 달력, 결제일마다 금액 표시">${cells.join('')}</div>
    <p class="strip-caption">진하게 채운 날은 이미 결제된 날, 테두리만 있는 날은 앞으로의 결제일입니다. 셀에 마우스를 올리면 그 날의 항목을 볼 수 있어요.</p>`;
}

function listHtml(items) {
  if (!items.length) return '<p class="empty-state">고정비 항목이 없습니다. 매달 빠져나가는 돈을 여기에 기록해 두면 예산이 흔들리지 않아요.</p>';
  const rows = items.map((item) => {
    const stateInfo = itemState(item);
    return `<tr>
      <th scope="row">${escape(item.name)}</th>
      <td>${item.day}일</td>
      <td class="amount-cell">${number(item.amount)}원</td>
      <td>${escape(item.method)}</td>
      <td><span class="state-mark ${stateInfo.cls}">${stateInfo.label}</span></td>
      <td class="row-action"><button class="link-button" type="button" data-toggle="${item.id}"
        aria-label="${escape(item.name)} ${item.enabled ? '중지' : '다시 사용'}">${item.enabled ? '중지' : '다시 사용'}</button></td>
    </tr>`;
  }).join('');
  return `<table class="ledger-table fixed-table"><thead><tr>
      <th scope="col">이름</th><th scope="col">결제일</th><th scope="col">금액</th><th scope="col">결제수단</th><th scope="col">이번 달 상태</th><th scope="col"><span class="visually-hidden">사용 전환</span></th>
    </tr></thead><tbody>${rows}</tbody></table>
    <ul class="fixed-notes">${items.map((item) => `<li><strong>${escape(item.name)}</strong><span>${statusText(item)}</span></li>`).join('')}</ul>`;
}

function subscriptionCard(items) {
  const subs = items.filter((item) => SUBSCRIPTION_IDS.includes(item.id));
  const monthly = subs.reduce((sum, item) => sum + (item.enabled ? item.amount : 0), 0);
  const yearly = monthly * 12;
  const review = subs.filter((item) => item.enabled).sort((a, b) => a.amount - b.amount)[0];
  return card(`${sectionTitle('구독 점검', '<span>매달 나가는 구독료</span>')}
    <ul class="tight-list">${subs.map((item) => `<li>
      <strong>${escape(item.name)}</strong>
      <span class="list-sub">${item.enabled ? `${item.day}일 ${escape(item.method)}` : '중지됨'}</span>
      <span class="list-amount">${won(item.enabled ? item.amount : 0)}<small>연 ${won(item.enabled ? item.amount * 12 : 0)}</small></span>
    </li>`).join('')}</ul>
    <p class="rule-note">${escape(`활성 구독 ${subs.filter((item) => item.enabled).length}건이 매달 ${won(monthly)}, 1년이면 ${won(yearly)}입니다. ${review ? `${review.name}를 가장 적게 쓰고 있어 이번 달 점검 대상이에요.` : ''}`)}</p>`, 'rule-card');
}

export function render() {
  const items = [...state.fixedCosts].sort((a, b) => a.day - b.day);
  return `${pageHeading('고정비', '매달 정해진 날 빠져나가는 돈을 한눈에 모았습니다.')}
    <div class="page-grid">
      <div class="page-main">
        ${card(`${band(items)}<div class="fixed-body">${monthStrip(items)}${listHtml(items)}</div>`)}
      </div>
      <div class="page-side">${subscriptionCard(items)}</div>
    </div>`;
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-toggle]');
  if (!button) return;
  toggleFixed(button.dataset.toggle);
});
