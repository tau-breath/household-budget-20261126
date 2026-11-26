import { won, number, percent } from '../format.js';
import { state, totals, categoryActuals, previousCategory, monthChange } from '../store.js';
import { barChart, savingsLine } from '../charts.js';
import { card, sectionTitle, pageHeading, escape } from '../ui.js';

function monthRows() {
  return state.report.map((row) => ({
    ...row,
    rate: row.income ? (row.income - row.spending) / row.income * 100 : 0
  }));
}

function insights(rows, actuals) {
  const previous = state.report[state.report.length - 2];
  const current = state.report[state.report.length - 1];
  const categories = state.categories.filter((category) => category.id !== 'savings');
  const biggest = categories
    .map((category) => ({ ...category, change: monthChange(category.id), actual: actuals[category.id] }))
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))[0];
  const furthest = categories
    .map((category) => ({ ...category, gap: (category.budget ?? 0) - actuals[category.id] }))
    .sort((a, b) => b.gap - a.gap)[0];
  const saved = totals().plannedSavings;
  return [
    `지난달(${previous.month.slice(5)}월)보다 가장 크게 움직인 곳은 ${biggest.name}으로 ${percent(Math.abs(biggest.change), 1)} ${biggest.change >= 0 ? '늘어' : '줄어'} ${won(biggest.actual)}을 썼습니다.`,
    `예산 대비 가장 여유가 있는 분류는 ${furthest.name}으로 ${won(furthest.gap)}을 그대로 남겼습니다.`,
    `이번 달 수입 ${won(current.income)} 가운데 ${won(saved)}을 저축으로 옮겨 저축률은 ${percent(totals().savingsRate.replace('%', '') || 0, 1)}입니다.`
  ];
}

function categoryTable(actuals) {
  const rows = state.categories.filter((category) => category.id !== 'savings')
    .map((category) => {
      const actual = actuals[category.id] ?? 0;
      return {
        ...category,
        actual,
        gap: category.budget - actual,
        change: previousCategory(category.id) ? ((actual - previousCategory(category.id)) / previousCategory(category.id)) * 100 : 0
      };
    })
    .sort((a, b) => b.actual - a.actual);
  const totalBudget = rows.reduce((sum, row) => sum + row.budget, 0);
  const totalActual = rows.reduce((sum, row) => sum + row.actual, 0);
  const totalChange = state.report.at(-2).spending ? ((totalActual - state.report.at(-2).spending) / state.report.at(-2).spending) * 100 : 0;
  const body = rows.map((row) => `<tr class="${row.gap < 0 ? 'is-over' : ''}">
    <th scope="row">${escape(row.name)}</th>
    <td class="amount-cell">${number(row.budget)}원</td>
    <td class="amount-cell">${number(row.actual)}원</td>
    <td class="amount-cell">${row.gap >= 0 ? `${number(row.gap)}원` : `초과 ${number(-row.gap)}원`}</td>
    <td class="amount-cell">${percent(row.change, 1)}</td>
  </tr>`).join('');
  return `<table class="ledger-table report-table"><thead><tr>
      <th scope="col">분류</th><th scope="col">예산</th><th scope="col">지출</th><th scope="col">차이</th><th scope="col">전월 대비</th>
    </tr></thead><tbody>${body}</tbody>
    <tfoot><tr>
      <th scope="row">합계</th>
      <td class="amount-cell">${number(totalBudget)}원</td>
      <td class="amount-cell">${number(totalActual)}원</td>
      <td class="amount-cell">${totalBudget - totalActual >= 0 ? `${number(totalBudget - totalActual)}원` : `초과 ${number(totalActual - totalBudget)}원`}</td>
      <td class="amount-cell">${percent(totalChange, 1)}</td>
    </tr></tfoot></table>`;
}

function assetCard() {
  const gross = state.assets.filter((asset) => asset.amount > 0).reduce((sum, asset) => sum + asset.amount, 0);
  const net = gross + state.assets.filter((asset) => asset.amount < 0).reduce((sum, asset) => sum + asset.amount, 0);
  const rows = state.assets.map((asset) => `<li>
    <strong>${escape(asset.name)}</strong>
    <span class="list-sub">${escape(asset.note)}</span>
    <span class="list-amount">${won(asset.amount)}<small>자산 대비 ${percent(asset.amount / gross * 100, 1)}</small></span>
  </li>`).join('');
  return card(`${sectionTitle('자산', '<span>이번 달 시점 기준</span>')}
    <ul class="tight-list">${rows}</ul>
    <p class="rule-note"><strong>순자산 ${won(net)}</strong> — 부채는 다음 달에 나갈 신용카드 대금입니다.</p>`, 'rule-card');
}

export function render() {
  const rows = monthRows();
  const actuals = categoryActuals();
  const sentences = insights(rows, actuals);
  return `${pageHeading('리포트', '여섯 달의 흐름을 놓고 이번 달을 돌아봅니다.')}
    <div class="page-grid">
      <div class="page-main">
        ${card(`${sectionTitle('수입과 지출', '<span>2026년 6월 – 11월</span>')}${barChart(rows, state.month)}`, 'chart-card')}
        ${card(`${sectionTitle('저축률', '<span>(수입 − 지출) ÷ 수입</span>')}${savingsLine(rows)}`, 'chart-card')}
        ${card(`${sectionTitle('분류별 흐름', '<span>지출 많은 순</span>')}${categoryTable(actuals)}`)}
        ${card(`${sectionTitle('이 달의 세 가지', '<span>데이터에서 뽑은 문장</span>')}
          <ol class="insight-list">${sentences.map((sentence) => `<li>${escape(sentence)}</li>`).join('')}</ol>`)}
      </div>
      <div class="page-side">${assetCard()}</div>
    </div>`;
}
