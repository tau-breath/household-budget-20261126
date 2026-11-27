export function escape(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
}

const ICONS = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10M9.7 20v-6h4.6v6"/>',
  calendar: '<path d="M4 5.5h16v15H4zM4 10h16M8 3v4M16 3v4"/><path d="M7.5 13.5h2m2.5 0h2m2.5 0h-2M7.5 17h2m2.5 0h2"/>',
  ledger: '<path d="M5 3.5h14v17H5zM5 8.5h14M5 12.5h14M5 16.5h8"/>',
  budget: '<path d="M4 20V9.5m8 10.5V4m8 16v-7.5M2.5 20h19"/>',
  fixed: '<path d="M6 3.5v17M18 3.5v17M6 8.5h12M6 15.5h12"/><circle cx="6" cy="8.5" r="1.8"/><circle cx="18" cy="15.5" r="1.8"/>',
  goals: '<path d="M12 21s-7.6-4.7-7.6-10.6A4.3 4.3 0 0 1 12 7.7a4.3 4.3 0 0 1 7.6 2.7C19.6 16.3 12 21 12 21Z"/>',
  report: '<path d="M4 3.5v17h16"/><path d="M8 16.5v-4m4.6 4V7.5m4.6 9v-6"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.6m0 12.8V21M3 12h2.6m12.8 0H21M5.6 5.6l1.9 1.9m9 9 1.9 1.9m0-12.8-1.9 1.9m-9 9-1.9 1.9"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrow: '<path d="M5 12h14m-5.5-5.5L19 12l-5.5 5.5"/>',
  download: '<path d="M12 3.5v11.5m-4.5-4.5L12 15l4.5-4.5M4.5 20h15"/>',
  upload: '<path d="M12 15.5V4m-4.5 4.5L12 4l4.5 4.5M4.5 20h15"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 6.5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  coffee: '<path d="M4 8h13v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M17 9.5h1.8a2.2 2.2 0 0 1 0 4.4H17"/><path d="M4 20.5h13"/>',
  wallet: '<path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h13v3"/><path d="M3.5 7.5v11h17v-11h-17"/><circle cx="16" cy="13" r="1.2"/>',
  grid: '<path d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z"/>'
};

export function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] ?? ICONS.home}</svg>`;
}

export function card(content, className = '') {
  return `<section class="card ${className}">${content}</section>`;
}

export function sectionTitle(title, aside = '') {
  return `<div class="section-title"><h2>${escape(title)}</h2>${aside}</div>`;
}

export function chip(label, value = '', active = false, extra = '') {
  return `<button class="chip${active ? ' is-active' : ''}" type="button" data-chip="${escape(value)}" aria-pressed="${active}">${escape(label)}${extra}</button>`;
}

export function bar(value, className = '') {
  const width = Math.max(0, Math.min(100, Number(value) || 0));
  return `<div class="bar ${className}" role="progressbar" aria-valuenow="${width.toFixed(1)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${width}%"></span></div>`;
}

export function ring(value, className = '', size = 54) {
  const radius = (size - 6) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = Math.max(0, Math.min(100, Number(value) || 0)) / 100;
  const label = size >= 50 ? `<text x="${size / 2}" y="${size / 2 + 3.4}" text-anchor="middle" class="ring-text">${Math.round(filled * 100)}%</text>` : '';
  return `<svg class="ring ${className}" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="진행률 ${(filled * 100).toFixed(0)}%">
    <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" class="ring-track"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" class="ring-fill" stroke-dasharray="${(circumference * filled).toFixed(1)} ${circumference.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
    ${label}
  </svg>`;
}

export function ledgerRow({ date, category, title, method, amount, memo, type = 'expense', id = '' }) {
  const positive = type === 'income';
  return `<tr data-transaction="${escape(id)}">
    <td class="date-cell"><time>${escape(date.slice(5).replace('-', '.'))}</time><span class="memo">${escape(memo)}</span></td>
    <td><span class="category-label">${escape(category)}</span></td>
    <td class="content-cell"><strong>${escape(title)}</strong><span class="memo">${escape(method)}</span></td>
    <td class="amount-cell ${positive ? 'income-amount' : ''}">${positive ? '+' : '−'} ${escape(amount.toLocaleString('ko-KR'))}원</td>
  </tr>`;
}

export function monthControl(month) {
  return `<div class="month-control" aria-label="조회 월">
    <button class="icon-button" type="button" data-month="-1" aria-label="이전 달">‹</button>
    <span>${escape(month.replace('-', '년 '))}월</span>
    <button class="icon-button" type="button" data-month="1" aria-label="다음 달">›</button>
  </div>`;
}

export function pageHeading(title, description, aside = '') {
  return `<header class="page-heading"><div><p class="kicker">우리 집 돈의 흐름</p><h1>${escape(title)}</h1><p class="page-description">${escape(description)}</p></div>${aside}</header>`;
}

export function deltaTag(value, unit = '%') {
  const number = Number(value) || 0;
  if (!number) return '<span class="delta flat">변동 없음</span>';
  const up = number > 0;
  return `<span class="delta ${up ? 'up' : 'down'}">${up ? '▲' : '▼'} ${Math.abs(number).toFixed(1)}${unit}</span>`;
}

export function heatLevel(spend, average) {
  if (!spend) return 0;
  const ratio = spend / (average || 1);
  if (ratio <= 0.5) return 1;
  if (ratio <= 1) return 2;
  if (ratio <= 1.6) return 3;
  return 4;
}

export function categoryDot(color) {
  return `<span class="cat-dot" style="background:${escape(color)}" aria-hidden="true"></span>`;
}

export function legendRow(item, formatter) {
  return `<li>${categoryDot(item.color)}<span class="legend-name">${escape(item.name)}</span><span class="legend-value">${formatter(item.actual)}</span><span class="legend-share">${item.share.toFixed(0)}%</span></li>`;
}
