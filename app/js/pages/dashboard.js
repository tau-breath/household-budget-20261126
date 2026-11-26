import { won, percent } from '../format.js';
import { state, totals, nearestBudget, recentTransactions, upcomingFixed, monthChange, CURRENT_MONTH, TODAY } from '../store.js';
import { card, sectionTitle, ledgerRow, bar, monthControl, pageHeading, escape } from '../ui.js';

function stat(label, value, foot, positive = false) {
  return `<div class="stat"><span class="stat-label">${escape(label)}</span><strong class="stat-value${positive ? ' positive' : ''}">${escape(value)}</strong><span class="stat-foot">${escape(foot)}</span></div>`;
}

function monthInsight() {
  const changes = state.categories
    .filter((category) => category.id !== 'savings' && category.id !== 'income')
    .map((category) => ({ name: category.name, change: monthChange(category.id) }))
    .filter((item) => Number.isFinite(item.change));
  const biggest = changes.sort((a, b) => Math.abs(b.change) - Math.abs(a.change))[0];
  if (!biggest) return '이번 달 지출은 아직 지난달과 견줄 기록이 없어요.';
  const direction = biggest.change >= 0 ? '늘었어요' : '줄었어요';
  return `${biggest.name}가 지난달보다 ${percent(Math.abs(biggest.change), 1)} ${direction}. 남은 나흘은 이 흐름만 붙잡으면 됩니다.`;
}

function daysLeft() {
  if (state.month !== CURRENT_MONTH) return null;
  const [year, month] = state.month.split('-').map(Number);
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return Math.max(0, last - Number(TODAY.slice(-2)));
}

export function render() {
  const figures = totals();
  const near = nearestBudget();
  const recent = recentTransactions();
  const upcoming = upcomingFixed();
  const confirmed = state.confirmedMonths.includes(state.month);
  const usedWidth = Math.min(100, Number.parseFloat(figures.used));
  const left = daysLeft();
  const dailyLeft = left === null || left === 0 ? null : Math.round(Math.max(0, figures.remaining) / left);
  const expenseCount = state.transactions.filter((item) => item.type !== 'income' && item.date.startsWith(state.month)).length;
  const incomeCount = state.transactions.filter((item) => item.type === 'income' && item.date.startsWith(state.month)).length;

  const nearestRows = near.map((category) => `<div class="budget-near${category.usage > 100 ? ' is-over' : ''}">
    <div class="near-label"><span>${escape(category.name)}</span><span>${percent(category.usage)}</span></div>
    <div class="near-amount">${category.remaining >= 0 ? `${won(category.remaining)} 남음` : `${won(Math.abs(category.remaining))} 초과`}</div>
    ${bar(Math.min(category.usage, 100))}
  </div>`).join('');

  const recentRows = recent.map((transaction) => ledgerRow({
    ...transaction,
    category: transaction.type === 'income' ? '수입' : state.categories.find((category) => category.id === transaction.category)?.name ?? '기타'
  })).join('');

  const fixedRows = upcoming.map((item) => `<div class="upcoming-item">
    <span class="due-day"><small>${Number(state.month.slice(5))}월</small><strong>${item.day}</strong></span>
    <div><strong>${escape(item.name)}</strong><span class="memo">${escape(item.method)} 자동 결제</span></div>
    <strong>${won(item.amount)}</strong>
  </div>`).join('');

  const goalRows = state.goals.map((goal) => {
    const rate = (goal.saved / goal.target) * 100;
    return `<div class="goal-mini">
      <div class="goal-mini-head"><strong>${escape(goal.name)}</strong><span>${percent(rate)}</span></div>
      ${bar(rate, 'sun')}
      <div class="goal-mini-foot"><span>${won(goal.saved)}</span><strong>목표 ${won(goal.target)}</strong></div>
    </div>`;
  }).join('');

  return `${pageHeading('대시보드', '11월의 흐름을 한눈에. 오늘은 26일, 저축은 27일에 옮겨요.', monthControl(state.month))}
    <div class="dashboard">
      <section class="card hero-card" aria-labelledby="remaining-title">
        <div class="hero-main">
          <h2 class="hero-label" id="remaining-title">이번 달 남은 돈</h2>
          <div class="hero-amount"><strong>${won(figures.remaining).replace('원', '<small>원</small>')}</strong><span class="day-count">${left === null ? '지난 장부' : `D-${left}`}</span></div>
          <div class="hero-progress">${bar(usedWidth, figures.remaining < 0 ? 'is-over' : '')}
            <div class="progress-caption"><span>예산 <strong>${won(figures.budget)}</strong> 중 사용</span><strong>${figures.used} 사용</strong></div>
          </div>
        </div>
        <div class="hero-note">
          <p>${dailyLeft === null ? '이번 달 예산과 지출을 함께 적어 두었습니다.' : `남은 ${left}일 동안 하루 약 <strong>${won(dailyLeft)}</strong>씩 쓰면 예산 안에서 11월을 닫습니다.`}</p>
          ${confirmed ? '<div class="seal" aria-label="이번 달 확정됨">이번 달<br>확정</div>' : ''}
        </div>
        <p class="insight-line">${escape(monthInsight())}</p>
      </section>
      <section class="card stat-strip" aria-label="이번 달 핵심 금액">
        ${stat('수입', won(figures.income), `급여 ${incomeCount}건`, true)}
        ${stat('지출', won(figures.spending), `지출 기록 ${expenseCount}건`)}
        ${stat('저축 예정', won(figures.plannedSavings), '27일 자동이체 예정')}
        ${stat('저축률', figures.savingsRate, '수입 대비 저축 계획')}
      </section>
      <div class="dash-band">
        ${card(`${sectionTitle('최근 거래', `<a class="text-link" href="#/transactions">전체 ${expenseCount}건 보기</a>`)}
          <table class="ledger-table"><thead><tr><th scope="col">날짜</th><th scope="col">분류</th><th scope="col">내용</th><th scope="col">금액</th></tr></thead><tbody>${recentRows}</tbody></table>`, 'dash-main')}
        <div class="dash-side">
          ${card(`${sectionTitle('예산이 빠듯한 곳', '<a href="#/budget">예산 고치기</a>')}${nearestRows}`)}
          ${card(`${sectionTitle('이번 주 결제 예정', '<a href="#/fixed">고정비</a>')}${fixedRows}${upcoming.length ? '' : '<p class="empty-state">예정된 고정비가 없습니다.</p>'}`)}
        </div>
      </div>
      ${card(`${sectionTitle('저축을 향해', '<a href="#/goals">목표 관리</a>')}<div class="goal-row">${goalRows}</div>`, 'card-wide')}
    </div>`;
}
