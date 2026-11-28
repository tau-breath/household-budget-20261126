import { won, number, percent, compactWon, monthLabel, daysInMonth } from '../format.js';
import {
  state, totals, spendingByCategory, nearestBudget, recentTransactions, nextFixedCosts,
  dailySeries, monthChange, goalFigures, goalMonthly, assetsSummary, daysLeft, TODAY, CURRENT_MONTH
} from '../store.js';
import { card, sectionTitle, bar, ring, monthControl, pageHeading, escape, deltaTag, categoryDot, heatLevel } from '../ui.js';
import { donut } from '../charts.js';

function stat(label, value, foot, options = {}) {
  return `<div class="stat">
    <span class="stat-label">${escape(label)}</span>
    <strong class="stat-value${options.tone ? ` ${options.tone}` : ''}">${escape(value)}</strong>
    <span class="stat-foot">${options.delta ?? ''}${escape(foot)}</span>
  </div>`;
}

function monthInsight() {
  const rows = state.categories
    .filter((category) => category.id !== 'savings')
    .map((category) => ({ name: category.name, change: monthChange(category.id), actual: state.transactions.length ? 0 : 0 }))
    .filter((row) => Number.isFinite(row.change) && row.change !== 0);
  const biggest = rows.sort((a, b) => Math.abs(b.change) - Math.abs(a.change))[0];
  if (!biggest) return '이번 달은 아직 지난달과 견줄 만한 흐름이 없습니다.';
  return `${biggest.name}가 지난달보다 ${percent(Math.abs(biggest.change), 1)} ${biggest.change > 0 ? '늘었습니다' : '줄었습니다'}.`;
}

function heatCalendar() {
  const series = dailySeries();
  const first = new Date(`${state.month}-01T00:00:00Z`).getUTCDay();
  const todayDay = state.month === CURRENT_MONTH ? Number(TODAY.slice(-2)) : 0;
  const spendDays = series.filter((day) => day.spend > 0);
  const average = spendDays.reduce((sum, day) => sum + day.spend, 0) / (spendDays.length || 1);
  const blanks = Array.from({ length: first }, () => '<span class="heat-blank"></span>').join('');
  const cells = series.map((day) => {
    const level = heatLevel(day.spend, average);
    const isToday = day.day === todayDay;
    return `<a class="heat-cell level-${level}${isToday ? ' is-today' : ''}" href="#/calendar" title="${monthLabel(state.month)} ${day.day}일 · 지출 ${won(day.spend)}">
      <span class="heat-day">${day.day}</span>
      <span class="heat-amount">${day.spend ? compactWon(day.spend) : '—'}</span>
    </a>`;
  }).join('');
  return `<div class="heat-head">${['일', '월', '화', '수', '목', '금', '토'].map((label) => `<span>${label}</span>`).join('')}</div>
    <div class="heat-grid">${blanks}${cells}</div>
    <div class="heat-foot">
      <span class="heat-key">적게 쓴 날 <i class="level-0"></i><i class="level-1"></i><i class="level-2"></i><i class="level-3"></i><i class="level-4"></i> 많이 쓴 날</span>
      <a class="text-link" href="#/calendar">날짜별 장부 보기 →</a>
    </div>`;
}

export function render() {
  const figures = totals();
  const categories = spendingByCategory();
  const near = nearestBudget(4);
  const recent = recentTransactions(6);
  const upcoming = nextFixedCosts(3);
  const goals = goalFigures();
  const left = daysLeft();
  const dailyLeft = left ? Math.max(0, Math.round(figures.remaining / left)) : null;
  const previous = state.report[state.report.length - 2];
  const previousSameSpan = Math.round(previous.spending * (26 / 30));
  const spendDelta = previousSameSpan ? ((figures.spending - previousSameSpan) / previousSameSpan) * 100 : 0;
  const incomeDelta = previous.income ? ((figures.income - previous.income) / previous.income) * 100 : 0;
  const confirmed = state.confirmedMonths.includes(state.month);
  const assets = assetsSummary();
  const busiest = [...dailySeries()].sort((a, b) => b.spend - a.spend)[0];

  const recentRows = recent.map((transaction) => `<tr>
    <td class="date-cell"><time>${transaction.date.slice(5).replace('-', '.')}</time></td>
    <td><span class="category-label">${escape(transaction.type === 'income' ? '수입' : state.categories.find((category) => category.id === transaction.category)?.name ?? '기타')}</span></td>
    <td class="content-cell"><strong>${escape(transaction.title)}</strong></td>
    <td class="amount-cell ${transaction.type === 'income' ? 'income-amount' : ''}">${transaction.type === 'income' ? '+' : '−'} ${number(transaction.amount)}원</td>
  </tr>`).join('');

  const nearRows = near.map((category) => `<div class="budget-near${category.usage > 100 ? ' is-over' : category.usage > 90 ? ' is-near' : ''}">
    <div class="near-label">${categoryDot(category.color)}<span>${escape(category.name)}</span><span>${percent(category.usage)}</span></div>
    <div class="near-amount">${category.remaining >= 0 ? `${won(category.remaining)} 남음` : `${won(Math.abs(category.remaining))} 초과`}</div>
    ${bar(Math.min(category.usage, 100), category.usage > 100 ? 'over' : category.usage > 90 ? 'sun' : 'pine')}
  </div>`).join('');

  const fixedRows = upcoming.map((item) => `<li class="fixed-next-row">
    <span class="due-day"><small>${Number(item.date.slice(5, 7))}월</small><strong>${item.day}</strong></span>
    <span class="fixed-next-name">${escape(item.name)}<small>${escape(item.method)}</small></span>
    <strong class="fixed-next-amount">${won(item.amount)}</strong>
  </li>`).join('');

  const goalRows = state.goals.map((goal) => `<div class="goal-mini">
    <div class="goal-mini-head">${ring((goal.saved / goal.target) * 100, 'sun', 46)}<div><strong>${escape(goal.name)}</strong><span>${percent((goal.saved / goal.target) * 100)} · ${monthLabel(goal.deadline.slice(0, 7))}</span></div></div>
    <div class="goal-mini-foot"><span>${number(goal.saved)}원</span><strong>목표 ${number(goal.target)}원</strong></div>
    ${bar((goal.saved / goal.target) * 100, 'sun')}
    <span class="goal-mini-need">월 ${won(goalMonthly(goal))}씩</span>
  </div>`).join('');

  return `${pageHeading('대시보드', `${monthLabel(state.month)} 세모네 살림 — 오늘 ${Number(TODAY.slice(-2))}일, 저축은 27일에 옮깁니다.`, monthControl(state.month))}
    <div class="dashboard">
      <section class="card hero-card">
        <div class="hero-main">
          <h2 class="hero-label">이번 달 남은 돈</h2>
          <div class="hero-amount"><strong>${number(figures.remaining)}<small>원</small></strong><span class="day-count">${left === null ? '지난 장부' : `D-${left}`}</span></div>
          <div class="hero-progress">${bar(figures.used, figures.used > 100 ? 'over' : '')}
            <div class="progress-caption"><span>예산 <strong>${won(figures.budget)}</strong> 중 <strong>${won(figures.spending)}</strong> 사용</span><strong>${percent(figures.used, 1)}</strong></div>
          </div>
          <ul class="hero-facts">
            <li><span>수입</span><strong>${number(figures.income)}원</strong></li>
            <li><span>지출</span><strong>${number(figures.spending)}원</strong></li>
            <li><span>남은 날</span><strong>${left === null ? '—' : `${left}일`}</strong></li>
            <li><span>하루</span><strong>${dailyLeft === null ? '—' : `${number(dailyLeft)}원`}</strong></li>
          </ul>
        </div>
        <div class="hero-side">
          ${confirmed ? '<div class="seal" aria-label="이번 달 확정됨">이번 달<br>확정</div>' : ''}
          <p class="hero-line">${dailyLeft === null ? '이번 달 예산과 지출을 함께 적어 두었습니다.' : `남은 ${left}일 동안 하루 <strong>${won(dailyLeft)}</strong>씩 쓰면 예산 안에서 ${Number(state.month.slice(5))}월을 닫습니다.`}</p>
          <p class="insight-line">${escape(monthInsight())}</p>
          <div class="hero-assets"><span>순자산</span><strong>${won(assets.net)}</strong><a class="text-link hero-link" href="#/loans">부채 ${won(assets.debt)}</a><em>예금·적금·투자에서 부채를 뺀 금액</em></div>
        </div>
      </section>

      ${card(`${sectionTitle('분류별 지출 비중', '<a class="text-link" href="#/report">리포트</a>')}
        <div class="donut-row">
          ${donut(categories.slice(0, 5), { size: 150, thickness: 20, caption: '11월 지출', total: figures.spending, foot: `분류 ${categories.length}개` })}
          <ul class="legend-list">${categories.slice(0, 5).map((item) => `<li>${categoryDot(item.color)}<span class="legend-name">${escape(item.name)}</span><span class="legend-share">${item.share.toFixed(0)}%</span><span class="legend-value">${compactWon(item.actual)}</span></li>`).join('')}
            <li class="legend-rest"><span class="cat-dot rest"></span><span class="legend-name">그 밖의 ${categories.length - 5}개 분류</span><span class="legend-share">${(100 - categories.slice(0, 5).reduce((sum, item) => sum + item.share, 0)).toFixed(0)}%</span><span class="legend-value">${compactWon(figures.spending - categories.slice(0, 5).reduce((sum, item) => sum + item.actual, 0))}</span></li>
          </ul>
        </div>`, 'donut-card')}

      <section class="card stat-strip" aria-label="이번 달 핵심 금액">
        ${stat('수입', won(figures.income), `급여 ${figures.incomeCount}건`, { tone: 'positive', delta: deltaTag(incomeDelta) })}
        ${stat('지출', won(figures.spending), `10월 같은 기간 대비 · ${figures.expenseCount}건`, { delta: deltaTag(spendDelta) })}
        ${stat('저축 예정', won(figures.plannedSavings), '27일 자동이체', { tone: 'sun' })}
        ${stat('저축률', percent(figures.savingsRate, 1), '수입 대비 저축 계획')}
      </section>

      <div class="dash-band">
        ${card(`${sectionTitle('11월 지출 달력', '<a class="text-link" href="#/calendar">달력</a>')}${heatCalendar()}`, 'heat-card')}
        ${card(`${sectionTitle('예산이 빠듯한 곳', '<a class="text-link" href="#/budget">예산 고치기</a>')}${nearRows}`, 'tight-card')}
      </div>

      <div class="dash-band">
        ${card(`${sectionTitle('최근 거래', `<a class="text-link" href="#/transactions">전체 ${figures.expenseCount}건 보기</a>`)}
          <table class="ledger-table"><thead><tr><th scope="col">날짜</th><th scope="col">분류</th><th scope="col">내용</th><th scope="col">금액</th></tr></thead><tbody>${recentRows}</tbody></table>`, 'recent-card')}
        <div class="dash-side">
          ${card(`${sectionTitle('다음 결제 일정', '<a class="text-link" href="#/fixed">고정비</a>')}<ul class="fixed-next">${fixedRows}</ul><p class="tiny-note">${upcoming[0] ? `${upcoming[0].nextMonth ? '다음 달 ' : ''}${upcoming[0].day}일 ${won(upcoming[0].amount)}부터 이어집니다.` : '예정된 고정비가 없습니다.'}</p>`)}
          ${card(`${sectionTitle('저축을 향해', `<a class="text-link" href="#/goals">목표 ${state.goals.length}개</a>`)}
            <div class="goal-mini-total"><strong>${won(goals.saved)}</strong><span>목표 ${won(goals.target)}의 ${percent(goals.usage, 1)}</span></div>
            ${goalRows}`)}
        </div>
      </div>
    </div>`;
}
