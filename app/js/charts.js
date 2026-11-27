import { compactWon, number } from './format.js';

function polar(cx, cy, radius, angle) {
  const radians = (angle - 90) * (Math.PI / 180);
  return [cx + radius * Math.cos(radians), cy + radius * Math.sin(radians)];
}

function arcPath(cx, cy, radius, inner, start, end) {
  const [x1, y1] = polar(cx, cy, radius, start);
  const [x2, y2] = polar(cx, cy, radius, end);
  const [x3, y3] = polar(cx, cy, inner, end);
  const [x4, y4] = polar(cx, cy, inner, start);
  const large = end - start > 180 ? 1 : 0;
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${radius} ${radius} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}L${x3.toFixed(2)} ${y3.toFixed(2)}A${inner} ${inner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}Z`;
}

export function donut(items, options = {}) {
  const size = options.size ?? 190;
  const thickness = options.thickness ?? 24;
  const gap = options.gap ?? 0.9;
  const center = size / 2;
  const radius = (size - thickness) / 2 - 2;
  const inner = radius - thickness;
  const total = options.total ?? items.reduce((sum, item) => sum + item.actual, 0);
  const scale = total || 1;
  let angle = 0;
  const arcs = items.map((item) => {
    const sweep = (item.actual / scale) * 360;
    const start = angle + gap / 2;
    const end = angle + sweep - gap / 2;
    angle += sweep;
    if (end <= start) return '';
    return `<path d="${arcPath(center, center, radius, inner, start, Math.max(start + 0.4, end))}" fill="${item.color}"/>`;
  }).join('');
  return `<div class="donut-wrap" style="--donut:${size}px">
    <svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="분류별 지출 비중">
      <circle cx="${center}" cy="${center}" r="${(radius + inner) / 2}" fill="none" stroke="var(--mist)" stroke-width="${thickness}"/>
      ${arcs}
    </svg>
    <div class="donut-center">
      <span>${options.caption ?? '이번 달 지출'}</span>
      <strong>${compactWon(total)}<small>원</small></strong>
      <em>${options.foot ?? `${number(items.length)}개 분류`}</em>
    </div>
  </div>`;
}

export function groupedBars(rows, currentMonth, options = {}) {
  const width = options.width ?? 720;
  const height = options.height ?? 268;
  const left = 52;
  const right = 10;
  const top = 34;
  const bottom = 34;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const maximum = Math.ceil(Math.max(...rows.map((row) => Math.max(row.income, row.spending))) / 2000000) * 2000000 || 2000000;
  const ceiling = maximum;
  const group = chartWidth / rows.length;
  const barWidth = Math.min(26, group * 0.22);
  const y = (value) => top + chartHeight - (value / ceiling) * chartHeight;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((share) => {
    const value = ceiling * share;
    return `<line x1="${left}" x2="${width - right}" y1="${y(value).toFixed(1)}" y2="${y(value).toFixed(1)}" class="chart-grid"/>
     <text x="${left - 8}" y="${(y(value) + 3.5).toFixed(1)}" text-anchor="end" class="chart-tick">${value ? `${Math.round(value / 10000)}만` : '0'}</text>`;
  }).join('');
  const bars = rows.map((row, index) => {
    const center = left + group * (index + 0.5);
    const isCurrent = row.month === currentMonth;
    const incomeX = center - barWidth - 2;
    const spendingX = center + 2;
    return `<g class="${isCurrent ? 'is-current' : ''}">
      ${isCurrent ? `<rect x="${(center - group / 2 + 4).toFixed(1)}" y="${top - 22}" width="${(group - 8).toFixed(1)}" height="${chartHeight + 22}" class="chart-band"/>` : ''}
      <rect x="${incomeX.toFixed(1)}" y="${y(row.income).toFixed(1)}" width="${barWidth}" height="${Math.max(2, top + chartHeight - y(row.income)).toFixed(1)}" rx="1.5" class="chart-income"/>
      <rect x="${spendingX.toFixed(1)}" y="${y(row.spending).toFixed(1)}" width="${barWidth}" height="${Math.max(2, top + chartHeight - y(row.spending)).toFixed(1)}" rx="1.5" class="chart-spending"/>
      <text x="${(incomeX + barWidth / 2).toFixed(1)}" y="${(y(row.income) - 6).toFixed(1)}" text-anchor="middle" class="chart-value">${row.income ? compactWon(row.income) : '0원'}</text>
      <text x="${(spendingX + barWidth / 2).toFixed(1)}" y="${(y(row.spending) - 6).toFixed(1)}" text-anchor="middle" class="chart-value spend">${row.spending ? compactWon(row.spending) : '0원'}</text>
      <text x="${center}" y="${height - 12}" text-anchor="middle" class="chart-month${isCurrent ? ' is-current' : ''}">${Number(row.month.slice(5))}월</text>
    </g>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="최근 6개월 수입과 지출">
    <g class="chart-legend">
      <rect x="${left}" y="6" width="9" height="9" rx="1" class="chart-income"/><text x="${left + 14}" y="14" class="chart-tick">수입</text>
      <rect x="${left + 52}" y="6" width="9" height="9" rx="1" class="chart-spending"/><text x="${left + 66}" y="14" class="chart-tick">지출</text>
    </g>
    ${ticks}${bars}
  </svg>`;
}

export function cumulativeChart(rows, options = {}) {
  const width = options.width ?? 720;
  const height = options.height ?? 250;
  const left = 52;
  const right = 76;
  const top = 28;
  const bottom = 32;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const maximum = Math.max(...rows.map((row) => Math.max(row.total, row.pace))) * 1.14 || 1;
  const x = (index) => left + (chartWidth * index) / Math.max(1, rows.length - 1);
  const y = (value) => top + chartHeight - (value / maximum) * chartHeight;
  const spendPath = rows.map((row, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)} ${y(row.total).toFixed(1)}`).join(' ');
  const pacePath = rows.map((row, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)} ${y(row.pace).toFixed(1)}`).join(' ');
  const area = `${spendPath}L${x(rows.length - 1).toFixed(1)} ${(top + chartHeight).toFixed(1)}L${x(0).toFixed(1)} ${(top + chartHeight).toFixed(1)}Z`;
  const last = rows[rows.length - 1];
  const ticks = [0, maximum / 2, maximum].map((value) =>
    `<line x1="${left}" x2="${width - right}" y1="${y(value).toFixed(1)}" y2="${y(value).toFixed(1)}" class="chart-grid"/>
     <text x="${left - 8}" y="${(y(value) + 3.5).toFixed(1)}" text-anchor="end" class="chart-tick">${value ? compactWon(value) : '0'}</text>`
  ).join('');
  const monthTicks = rows.filter((row) => row.day === 5 || row.day === 10 || row.day === 15 || row.day === 20 || row.day === rows.length)
    .map((row) => `<text x="${x(rows.indexOf(row)).toFixed(1)}" y="${height - 10}" text-anchor="middle" class="chart-month">${row.day === rows.length ? '오늘' : `${row.day}일`}</text>`).join('');
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="이번 달 누적 지출과 예산 속도">
    <defs><linearGradient id="cumulative-fill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--persimmon)" stop-opacity=".22"/><stop offset="100%" stop-color="var(--persimmon)" stop-opacity="0"/>
    </linearGradient></defs>
    ${ticks}
    <path d="${area}" fill="url(#cumulative-fill)"/>
    <path d="${pacePath}" class="chart-pace"/>
    <path d="${spendPath}" class="chart-spend"/>
    <circle cx="${x(rows.length - 1).toFixed(1)}" cy="${y(last.total).toFixed(1)}" r="3.6" class="chart-dot"/>
    <text x="${(x(rows.length - 1) + 7).toFixed(1)}" y="${(y(last.total) + 4).toFixed(1)}" class="chart-value strong">${compactWon(last.total)}</text>
    <text x="${(left + 6).toFixed(1)}" y="${(y(last.pace) - 8).toFixed(1)}" text-anchor="start" class="chart-value pace">생활비 예산 속도 ${compactWon(last.pace)}</text>
    ${monthTicks}
  </svg>`;
}

export function weekdayBars(items, options = {}) {
  const width = options.width ?? 360;
  const height = options.height ?? 150;
  const maximum = Math.max(...items.map((item) => item.average)) || 1;
  const slot = width / items.length;
  const barWidth = slot * 0.5;
  const base = height - 24;
  return `<svg class="chart weekday-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="요일별 하루 평균 지출">
    ${items.map((item, index) => {
      const barHeight = Math.max(3, (item.average / maximum) * (base - 26));
      const x = slot * index + (slot - barWidth) / 2;
      const weekend = index === 0 || index === 6;
      return `<rect x="${x.toFixed(1)}" y="${(base - barHeight).toFixed(1)}" width="${barWidth.toFixed(1)}" height="${barHeight.toFixed(1)}" rx="2" class="weekday-bar${weekend ? ' weekend' : ''}"/>
        <text x="${(x + barWidth / 2).toFixed(1)}" y="${(base - barHeight - 6).toFixed(1)}" text-anchor="middle" class="chart-value">${compactWon(item.average)}</text>
        <text x="${(x + barWidth / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="chart-month">${item.label}</text>`;
    }).join('')}
  </svg>`;
}

export function sparkline(values, options = {}) {
  const width = options.width ?? 120;
  const height = options.height ?? 32;
  const maximum = Math.max(...values) || 1;
  const step = width / Math.max(1, values.length - 1);
  const path = values.map((value, index) => `${index ? 'L' : 'M'}${(index * step).toFixed(1)} ${(height - (value / maximum) * (height - 4) - 2).toFixed(1)}`).join(' ');
  return `<svg class="sparkline" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true"><path d="${path}"/></svg>`;
}
