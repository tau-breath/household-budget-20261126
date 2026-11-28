import { won, number, percent, monthLabel, shortDate, isoDate } from '../format.js';
import { state, loanSummary, loanSchedule, extraPaymentPlan } from '../store.js';
import { card, sectionTitle, bar, monthControl, pageHeading, escape } from '../ui.js';

function bandHtml(summary) {
  return `<div class="budget-band">
    <dl>
      <div><dt>총 잔액</dt><dd>${won(summary.balance)}</dd></div>
      <div><dt>이번 달 상환</dt><dd>${won(summary.monthly)}</dd></div>
      <div><dt>월 이자</dt><dd>${won(summary.monthlyInterest)}</dd></div>
      <div><dt>상환 진행률</dt><dd>${percent(summary.progress, 1)}</dd></div>
    </dl>
    ${bar(summary.progress)}
  </div>`;
}

function loanItem(loan) {
  const progress = loan.principal ? ((loan.principal - loan.balance) / loan.principal) * 100 : 0;
  const rate = loan.rate ? percent(loan.rate, 1) : '무이자';
  return `<li class="loan-item">
    <div class="loan-top">
      <div>
        <strong>${escape(loan.name)}</strong>
        <span class="loan-meta">${escape(loan.lender)} · ${escape(loan.kind)} · ${rate} · 만기 ${escape(loan.end)}</span>
      </div>
      <div class="loan-amount">
        <strong>${won(loan.balance)}</strong>
        <span>월 ${won(loan.monthly)} · ${number(loan.paymentDay)}일</span>
      </div>
    </div>
    ${bar(progress)}
    <p class="loan-note">${percent(progress, 1)} 상환 · ${escape(loan.note)}</p>
  </li>`;
}

function scheduleTable(rows) {
  return `<table class="ledger-table"><thead><tr><th scope="col">날짜</th><th scope="col">이름</th><th scope="col">방법</th><th scope="col">금액</th></tr></thead><tbody>
    ${rows.map((row) => `<tr>
      <td class="date-cell"><time datetime="${escape(row.date)}">${isoDate(row.date)}</time></td>
      <td class="content-cell"><strong>${escape(row.name)}</strong></td>
      <td class="method-cell">${escape(row.method)}</td>
      <td class="amount-cell">${won(row.amount)}</td>
    </tr>`).join('')}
  </tbody></table>`;
}

function planText(loan, plan, extra) {
  return `<strong>${escape(loan.name)}에 매달 ${won(extra)}을 더 넣으면</strong>
    <span>이자 ${won(plan.savedInterest)}을 아끼고 ${number(plan.monthsSaved)}개월 빨리 끝납니다. 완납까지 ${number(plan.newMonths)}개월이 걸립니다.</span>`;
}

function extraPlanCard(loans) {
  const options = loans.map((loan) => `<option value="${escape(loan.id)}">${escape(loan.name)} · ${escape(loan.lender)}</option>`).join('');
  const preview = extraPaymentPlan(loans[0].id, 100000);
  return card(`${sectionTitle('추가 상환 계산기', '<span>매달 더 넣는 금액으로 비교</span>')}
    <form data-extra-plan class="form-grid">
      <label class="field full"><span>대상 대출</span><select name="loan">${options}</select></label>
      <label class="field full"><span>추가 금액</span><input type="number" name="extra" value="100000" step="10000" min="0" required></label>
      <div class="form-actions full"><button class="button" type="submit">계산하기</button></div>
    </form>
    <div class="plan-result" data-extra-result role="status">${planText(loans[0], preview, 100000)}</div>`, 'form-card');
}

function guideCard(summary, schedule) {
  const due = summary.nextDue;
  const rates = state.loans.map((loan) => `${loan.name} ${loan.rate ? `연 ${percent(loan.rate, 1)}` : '무이자'}`).join(' · ');
  return card(`${sectionTitle('상환할 때 함께 보기', '<span>장부에 적어 둔 기준</span>')}
    <ul class="tight-list">
      <li><strong>다음 상환일</strong><span class="list-sub">${shortDate(due.date)} ${escape(due.loan.name)} ${won(due.loan.monthly)}</span></li>
      <li><strong>자동이체</strong><span class="list-sub">${escape(due.loan.method)}로 ${number(due.loan.paymentDay)}일에 납부합니다. 카드 할부는 결제일에 카드 대금과 함께 청구됩니다.</span></li>
      <li><strong>금리 기준</strong><span class="list-sub">${escape(rates)}</span></li>
    </ul>
    <p class="tiny-note">이번 달 상환 ${won(summary.monthly)} 가운데 이자는 ${won(summary.monthlyInterest)}입니다. 앞으로 ${number(schedule.length)}건의 납부가 남았습니다.</p>`, 'rule-card');
}

export function render() {
  const summary = loanSummary();
  const schedule = loanSchedule(3);
  return `${pageHeading('대출·할부', `${monthLabel(state.month)} 갚아야 할 돈과 이번 달 상환 일정입니다.`, monthControl(state.month))}
    ${bandHtml(summary)}
    <div class="page-grid">
      <div class="page-main">
        ${card(`${sectionTitle(`대출·할부 ${number(summary.count)}건`, '<span>남은 잔액과 상환 진행률</span>')}
          <ul class="loan-list">${state.loans.map(loanItem).join('')}</ul>`, 'loans-card')}
        ${card(`${sectionTitle('상환 일정', `<span>3개월 · ${number(schedule.length)}건</span>`)}${scheduleTable(schedule)}`, 'schedule-card')}
      </div>
      <div class="page-side">
        ${extraPlanCard(state.loans)}
        ${guideCard(summary, schedule)}
      </div>
    </div>`;
}

document.addEventListener('submit', (event) => {
  const form = event.target.closest('[data-extra-plan]');
  if (!form) return;
  event.preventDefault();
  const data = new FormData(form);
  const extra = Math.max(0, Math.round(Number(data.get('extra')) || 0));
  const loanId = String(data.get('loan') ?? '');
  const plan = extraPaymentPlan(loanId, extra);
  if (!plan) return;
  const loan = state.loans.find((item) => item.id === loanId);
  const result = form.parentElement.querySelector('[data-extra-result]');
  result.innerHTML = planText(loan, plan, extra);
});
