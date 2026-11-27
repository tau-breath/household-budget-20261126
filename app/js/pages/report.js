import { won, number, percent, compactWon, monthLabel } from '../format.js';
import { state, totals, categorySpending, monthComparison, cumulative, weekdayTotals, topTransactions, assetsSummary, previousCategory, CURRENT_MONTH, TODAY } from '../store.js';
import { groupedBars, cumulativeChart, weekdayBars } from '../charts.js';
import { card, sectionTitle, pageHeading, bar, escape, categoryDot } from '../ui.js';

function monthRows() {
  return state.report.map((row) => ({ ...row, rate: row.income ? ((row.income - row.spending) / row.income) * 100 : 0 }));
}

function bandHtml() {
  const rows = monthRows();
  const current = rows[rows.length - 1];
  const previous = rows[rows.length - 2];
  const figures = totals();
  const average = Math.round(rows.reduce((sum, row) => sum + row.spending, 0) / rows.length);
  const sameSpan = Math.round(previous.spending * (Number(TODAY.slice(-2)) / 30));
  const change = sameSpan ? ((figures.spending - sameSpan) / sameSpan) * 100 : 0;
  return `<div class="budget-band">
    <dl>
      <div><dt>6개월 평균 지출</dt><dd>${won(average)}</dd></div>
      <div><dt>이번 달 지출</dt><dd>${won(figures.spending)}</dd></div>
      <div><dt>10월 같은 기간</dt><dd>${won(sameSpan)}</dd></div>
      <div><dt>같은 기간 대비</dt><dd class="${change > 0 ? 'negative' : 'positive'}">${change > 0 ? '+' : ''}${change.toFixed(1)}%</dd></div>
      <div><dt>저축률</dt><dd>${percent(figures.income ? ((figures.income - figures.spending) / figures.income) * 100 : 0, 1)}</dd></div>
    </dl>
  </div>`;
}

function comparisonTable() {
  const rows = monthComparison();
  const maximum = Math.max(...rows.map((row) => Math.max(row.current, row.previous))) || 1;
  const body = rows.map((row) => `<tr class="${row.delta > 0 ? 'is-over' : ''}">
    <th scope="row">${categoryDot(row.color)}${escape(row.name)}</th>
    <td class="amount-cell">${number(row.current)}원</td>
    <td class="amount-cell muted">${number(row.previous)}원</td>
    <td class="compare-cell">
      <div class="compare-bars">
        <i class="now" style="width:${((row.current / maximum) * 100).toFixed(1)}%;background:${row.color}"></i>
        <i class="before" style="width:${((row.previous / maximum) * 100).toFixed(1)}%"></i>
      </div>
    </td>
    <td class="amount-cell ${row.delta > 0 ? 'negative' : 'positive'}">${row.delta > 0 ? '+' : row.delta < 0 ? '−' : ''}${number(Math.abs(row.delta))}원</td>
  </tr>`).join('');
  return `<table class="ledger-table compare-table"><thead><tr>
      <th scope="col">분류</th><th scope="col">11월</th><th scope="col">10월</th><th scope="col"><span class="visually-hidden">비교 막대</span></th><th scope="col">차이</th>
    </tr></thead><tbody>${body}</tbody></table>`;
}

function insights() {
  const rows = monthComparison();
  const biggest = rows[0];
  const saved = rows.filter((row) => row.delta < 0).sort((a, b) => a.delta - b.delta)[0];
  const figures = totals();
  const savingRate = figures.income ? ((figures.income - figures.spending) / figures.income) * 100 : 0;
  return [
    `지난달보다 가장 크게 늘어난 곳은 ${biggest.name}으로 ${won(biggest.delta)}(${percent(biggest.change, 1)}) 더 썼습니다.`,
    `반대로 ${saved.name}는 ${won(Math.abs(saved.delta))} 줄여, 이번 달 예산을 지키는 데 힘을 보탰습니다.`,
    `수입 ${won(figures.income)}에서 지출 ${won(figures.spending)}을 빼면 ${won(figures.income - figures.spending)}이 남고, 저축률은 ${percent(savingRate, 1)}입니다.`,
    `이번 달 저축목표 납입 예정은 ${won(figures.plannedSavings)}이며, 27일 자동이체로 옮겨집니다.`
  ];
}

function assetCard() {
  const summary = assetsSummary();
  const rows = state.assets.map((asset) => `<li>
    <strong>${escape(asset.name)}</strong>
    <span class="list-sub">${escape(asset.note)}</span>
    <span class="list-amount ${asset.amount < 0 ? 'negative' : ''}">${won(asset.amount)}<small>자산 대비 ${percent((asset.amount / summary.gross) * 100, 1)}</small></span>
  </li>`).join('');
  return card(`${sectionTitle('자산', '<span>이번 달 시점</span>')}
    <ul class="tight-list">${rows}</ul>
    <div class="asset-total"><span>순자산</span><strong>${won(summary.net)}</strong></div>
    <p class="rule-note">부채 ${won(Math.abs(summary.debt))}는 다음 달에 나갈 신용카드 대금입니다. 자산 ${won(summary.gross)}에서 빼면 순자산 ${won(summary.net)}입니다.</p>`, 'rule-card');
}

export function render() {
  const rows = monthRows();
  const allSeries = cumulative();
  const series = allSeries.slice(0, state.month === CURRENT_MONTH ? Number(TODAY.slice(-2)) : allSeries.length);
  const latest = series[series.length - 1];
  const top = topTransactions(5);
  const spending = latest.total;
  const gap = latest.pace - spending;
  return `${pageHeading('리포트', '여섯 달의 흐름을 놓고 이번 달을 돌아봅니다.', monthLabel(state.month))}
    <div class="report-wrap">
      ${card(bandHtml(), 'band-card')}
      <div class="page-grid">
        <div class="page-main">
          ${card(`${sectionTitle('이번 달 누적 지출', '<span>점선은 생활비 예산을 고르게 쓸 때의 속도</span>')}
            ${cumulativeChart(series)}
            <p class="chart-note">${latest.day}일까지 ${won(spending)}을 썼고, 같은 속도의 생활비 예산은 ${won(latest.pace)}입니다. ${gap >= 0 ? `${won(gap)}만큼 예산보다 느립니다.` : `${won(-gap)}만큼 예산보다 빠릅니다.`}</p>`, 'chart-card')}
          ${card(`${sectionTitle('수입과 지출', '<span>2026년 6월 – 11월</span>')}${groupedBars(rows, state.month)}`, 'chart-card')}
          ${card(`${sectionTitle('분류별 이번 달과 지난달', '<span>진한 막대가 이번 달</span>')}${comparisonTable()}`, 'compare-card')}
        </div>
        <div class="page-side">
          ${card(`${sectionTitle('요일별 하루 평균', '<span>주말 지출이 큰 편</span>')}${weekdayBars(weekdayTotals(), { width: 320, height: 156 })}`)}
          ${card(`${sectionTitle('큰 지출 다섯', '<span>금액 높은 순</span>')}
            <ol class="top-list">${top.map((item, index) => `<li><span class="top-rank">${index + 1}</span><span class="top-title">${escape(item.title)}<small>${escape(item.date.slice(5).replace('-', '월 '))}일 · ${escape(item.method)}</small></span><strong>${won(item.amount)}</strong></li>`).join('')}</ol>`)}
          ${assetCard()}
          ${card(`${sectionTitle('이 달의 네 가지', '<span>장부에서 뽑은 문장</span>')}<ol class="insight-list">${insights().map((sentence) => `<li>${escape(sentence)}</li>`).join('')}</ol>`)}
        </div>
      </div>
    </div>`;
}
