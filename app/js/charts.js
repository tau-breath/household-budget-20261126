const shortWon = (value) => `${(value / 10000).toLocaleString('ko-KR', { maximumFractionDigits: 0 })}만`;

export function barChart(rows, currentMonth) {
  const width = 760;
  const height = 300;
  const left = 58;
  const right = 14;
  const top = 26;
  const bottom = 40;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const maximum = 7000000;
  const group = chartWidth / rows.length;
  const barWidth = Math.min(30, group * 0.24);
  const y = (value) => top + chartHeight - (value / maximum) * chartHeight;
  const grid = [0, 2000000, 4000000, 6000000].map((value) =>
    `<line x1="${left}" x2="${width - right}" y1="${y(value)}" y2="${y(value)}" class="chart-grid"/>
     <text x="${left - 8}" y="${y(value) + 4}" text-anchor="end" class="chart-tick">${value / 10000}만</text>`
  ).join('');
  const bars = rows.map((row, index) => {
    const center = left + group * (index + 0.5);
    const isCurrent = row.month === currentMonth;
    const incomeX = center - barWidth - 2;
    const spendingX = center + 2;
    return `<g class="${isCurrent ? 'is-current' : ''}">
      ${isCurrent ? `<line x1="${center}" x2="${center}" y1="${top - 12}" y2="${top + chartHeight}" class="chart-cursor"/>` : ''}
      <rect x="${incomeX}" y="${y(row.income)}" width="${barWidth}" height="${Math.max(1, top + chartHeight - y(row.income))}" class="chart-income"/>
      <rect x="${spendingX}" y="${y(row.spending)}" width="${barWidth}" height="${Math.max(1, top + chartHeight - y(row.spending))}" class="chart-spending"/>
      <text x="${incomeX + barWidth / 2}" y="${y(row.income) - 7}" text-anchor="middle" class="chart-value">${shortWon(row.income)}</text>
      <text x="${spendingX + barWidth / 2}" y="${y(row.spending) - 7}" text-anchor="middle" class="chart-value">${shortWon(row.spending)}</text>
      <text x="${center}" y="${height - 14}" text-anchor="middle" class="chart-month">${Number(row.month.slice(5))}월</text>
    </g>`;
  }).join('');
  const legend = `<g class="chart-legend">
    <rect x="${left}" y="4" width="10" height="10" class="chart-income"/><text x="${left + 15}" y="13" class="chart-tick">수입</text>
    <rect x="${left + 60}" y="4" width="10" height="10" class="chart-spending"/><text x="${left + 75}" y="13" class="chart-tick">지출</text>
  </g>`;
  return `<svg class="bar-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="최근 6개월 수입과 지출">
    ${legend}${grid}${bars}
  </svg>`;
}

export function savingsLine(rows) {
  const width = 760;
  const height = 132;
  const left = 58;
  const right = 14;
  const top = 22;
  const bottom = 30;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const points = rows.map((row, index) => ({
    x: left + chartWidth * (rows.length === 1 ? 0.5 : index / (rows.length - 1)),
    y: top + chartHeight * (1 - row.rate / 40),
    rate: row.rate
  }));
  const path = points.map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ');
  const marks = points.map((point) => `<circle cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="3" class="chart-dot"/>
    <text x="${point.x.toFixed(1)}" y="${(point.y - 8).toFixed(1)}" text-anchor="middle" class="chart-value">${point.rate.toFixed(1)}%</text>`).join('');
  const months = rows.map((row, index) => {
    const x = left + chartWidth * (rows.length === 1 ? 0.5 : index / (rows.length - 1));
    return `<text x="${x.toFixed(1)}" y="${height - 10}" text-anchor="middle" class="chart-month">${Number(row.month.slice(5))}월</text>`;
  }).join('');
  const grid = [0, 20, 40].map((rate) => {
    const y = top + chartHeight * (1 - rate / 40);
    return `<line x1="${left}" x2="${width - right}" y1="${y}" y2="${y}" class="chart-grid"/>
      <text x="${left - 8}" y="${y + 4}" text-anchor="end" class="chart-tick">${rate}%</text>`;
  }).join('');
  return `<svg class="bar-chart savings-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="최근 6개월 저축률">
    ${grid}<path d="${path}" class="chart-line"/>${marks}${months}
  </svg>`;
}
