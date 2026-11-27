import { won, number, percent, compactWon, monthLabel, daysInMonth, weekdayOf } from '../format.js';
import { state, monthTransactions, dailySeries, weekdayTotals, nextFixedCosts, totals, categoryById, TODAY, CURRENT_MONTH } from '../store.js';
import { card, sectionTitle, pageHeading, monthControl, escape, categoryDot, heatLevel } from '../ui.js';
import { weekdayBars } from '../charts.js';

let selected = null;

function todayDay() {
  return state.month === CURRENT_MONTH ? Number(TODAY.slice(-2)) : Math.min(20, daysInMonth(state.month));
}

function selectedDay() {
  const fallback = todayDay();
  return selected && selected.startsWith(state.month) ? Number(selected.slice(-2)) : fallback;
}

function dayRows(day) {
  const date = `${state.month}-${String(day).padStart(2, '0')}`;
  return monthTransactions().filter((transaction) => transaction.date === date)
    .sort((a, b) => b.amount - a.amount);
}

function detailHtml(day) {
  const rows = dayRows(day);
  const date = `${state.month}-${String(day).padStart(2, '0')}`;
  const spend = rows.filter((row) => row.type !== 'income').reduce((sum, row) => sum + row.amount, 0);
  const income = rows.filter((row) => row.type === 'income').reduce((sum, row) => sum + row.amount, 0);
  const fixed = state.fixedCosts.filter((item) => item.enabled && item.day === day);
  return `<div class="detail-head">
      <div><p class="kicker">${monthLabel(state.month)}</p><h3>${day}일 ${weekdayOf(date)}요일</h3></div>
      <div class="detail-sum"><strong>${won(spend)}</strong><span>${income ? `수입 ${won(income)}` : `거래 ${rows.length}건`}</span></div>
    </div>
    ${fixed.length ? `<ul class="detail-fixed">${fixed.map((item) => `<li>${iconTick()}${escape(item.name)} · ${won(item.amount)} 자동 결제</li>`).join('')}</ul>` : ''}
    ${rows.length ? `<ul class="detail-list">${rows.map((row) => `<li>
        ${categoryDot(row.type === 'income' ? '#146B4A' : categoryById(row.category)?.color ?? '#5A6F6A')}
        <span class="detail-title">${escape(row.title)}<small>${escape(row.memo)} · ${escape(row.method)}</small></span>
        <strong class="detail-amount ${row.type === 'income' ? 'income-amount' : ''}">${row.type === 'income' ? '+' : '−'} ${number(row.amount)}원</strong>
      </li>`).join('')}</ul>`
      : '<p class="empty-state small">이 날은 기록한 거래가 없습니다. 지출이 없는 날도 장부의 일부입니다.</p>'}
    <a class="button secondary small" href="#/transactions">이 날 거래 적기</a>`;
}

function iconTick() {
  return '<span class="tick" aria-hidden="true">●</span>';
}

function gridHtml() {
  const series = dailySeries();
  const fixedByDay = new Map();
  for (const item of state.fixedCosts.filter((item) => item.enabled)) {
    if (!fixedByDay.has(item.day)) fixedByDay.set(item.day, []);
    fixedByDay.get(item.day).push(item);
  }
  const first = new Date(`${state.month}-01T00:00:00Z`).getUTCDay();
  const spendDays = series.filter((day) => day.spend > 0);
  const average = spendDays.reduce((sum, day) => sum + day.spend, 0) / (spendDays.length || 1);
  const today = todayDay();
  const chosen = selectedDay();
  const blanks = Array.from({ length: first }, () => '<span class="cal-blank"></span>').join('');
  const cells = series.map((day) => {
    const weekday = new Date(`${day.date}T00:00:00Z`).getUTCDay();
    const level = heatLevel(day.spend, average);
    const cls = ['cal-cell', `level-${level}`];
    if (weekday === 0) cls.push('is-sunday');
    if (weekday === 6) cls.push('is-saturday');
    if (day.day === today) cls.push('is-today');
    if (day.day === chosen) cls.push('is-selected');
    return `<button class="${cls.join(' ')}" type="button" data-day="${day.day}" aria-pressed="${day.day === chosen}">
      <span class="cal-day">${day.day}</span>
      ${day.spend ? `<span class="cal-amount">${compactWon(day.spend)}</span>` : '<span class="cal-amount muted">—</span>'}
      <span class="cal-marks">${day.income ? '<i class="mk-income" title="입금"></i>' : ''}${(fixedByDay.get(day.day) ?? []).length ? '<i class="mk-fixed" title="고정비 결제일"></i>' : ''}</span>
      ${day.count ? `<span class="cal-count">${day.count}</span>` : ''}
    </button>`;
  }).join('');
  return `<div class="cal-head">${['일', '월', '화', '수', '목', '금', '토'].map((label) => `<span>${label}</span>`).join('')}</div>
    <div class="cal-grid">${blanks}${cells}</div>`;
}

export function render() {
  selected = `${state.month}-${String(selectedDay()).padStart(2, '0')}`;
  const series = dailySeries();
  const figures = totals();
  const monthRows = monthTransactions();
  const spendDays = series.filter((day) => day.spend > 0).length;
  const peak = [...series].sort((a, b) => b.spend - a.spend)[0];
  const average = spendDays ? Math.round(series.reduce((sum, day) => sum + day.spend, 0) / spendDays) : 0;
  const fixed = [...state.fixedCosts].filter((item) => item.enabled).sort((a, b) => a.day - b.day);
  const upcoming = nextFixedCosts(4);
  return `${pageHeading('달력', '하루하루의 지출을 달력 위에 올려 두면, 언제 돈이 새는지 보입니다.', monthControl(state.month))}
    <div class="page-grid calendar-grid">
      <div class="page-main">
        ${card(`${sectionTitle('날짜별 장부', `<span>${monthLabel(state.month)} · 지출 ${won(figures.spending)}</span>`)}${gridHtml()}
          <div class="cal-legend"><span><i class="level-0"></i>없음</span><span><i class="level-1"></i>적게</span><span><i class="level-4"></i>많이</span><span class="cal-legend-note">● 고정비 결제일 · 날짜를 누르면 그날 장부가 열립니다.</span></div>`, 'cal-card')}
        ${card(`<div class="day-detail" aria-live="polite">${detailHtml(selectedDay())}</div>`, 'detail-card')}
      </div>
      <div class="page-side">
        ${card(`${sectionTitle('이번 달 요약')}
          <dl class="mini-facts">
            <div><dt>거래</dt><dd>${number(monthRows.length)}건</dd></div>
            <div><dt>지출</dt><dd>${won(figures.spending)}</dd></div>
            <div><dt>지출한 날</dt><dd>${spendDays}일</dd></div>
            <div><dt>하루 평균</dt><dd>${won(average)}</dd></div>
            <div><dt>가장 많이 쓴 날</dt><dd>${peak && peak.spend ? `${peak.day}일 · ${won(peak.spend)}` : '—'}</dd></div>
            <div><dt>수입</dt><dd class="positive">${won(figures.income)}</dd></div>
          </dl>`)}
        ${card(`${sectionTitle('요일별 하루 평균', '<span>주말이 눈에 띕니다</span>')}${weekdayBars(weekdayTotals())}`)}
        ${card(`${sectionTitle('고정비 결제일', `<a class="text-link" href="#/fixed">고정비</a>`)}
          <ul class="tight-list compact">${fixed.map((item) => `<li><strong>${escape(item.name)}</strong><span class="list-sub">${item.day}일 · ${escape(item.method)}</span><span class="list-amount">${won(item.amount)}</span></li>`).join('')}</ul>
          <p class="tiny-note">다음 결제는 ${upcoming[0] ? `${upcoming[0].nextMonth ? '다음 달 ' : ''}${upcoming[0].day}일 ${escape(upcoming[0].name)} ${won(upcoming[0].amount)}` : '없습니다'}.</p>`)}
      </div>
    </div>`;
}

document.addEventListener('click', (event) => {
  const cell = event.target.closest('[data-day]');
  if (!cell) return;
  const day = Number(cell.dataset.day);
  selected = `${state.month}-${String(day).padStart(2, '0')}`;
  document.querySelectorAll('.cal-cell').forEach((element) => {
    const active = Number(element.dataset.day) === day;
    element.classList.toggle('is-selected', active);
    element.setAttribute('aria-pressed', String(active));
  });
  const detail = document.querySelector('.day-detail');
  if (detail) detail.innerHTML = detailHtml(day);
});
