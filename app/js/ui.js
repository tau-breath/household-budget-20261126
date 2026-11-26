export function escape(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
}

export function icon(name) {
  const paths = {
    dashboard: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10M9 20v-6h6v6"/>',
    transactions: '<path d="M5 3h14v18H5zM5 8h14M5 12h14M5 16h8"/>',
    budget: '<path d="M4 20V9m8 11V4m8 16v-7M2 20h20"/>',
    fixed: '<path d="M5 3v18M19 3v18M5 8h14M5 16h14"/><circle cx="5" cy="8" r="2"/><circle cx="19" cy="16" r="2"/>',
    goals: '<path d="M12 21s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.2-8 11-8 11Z"/>',
    report: '<path d="M4 3v18h16M8 17v-4m5 4V7m5 10v-6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/>',
    calendar: '<path d="M4 5h16v15H4zM4 10h16M8 3v4m8-4v4"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>',
    check: '<path d="m5 12 4 4L19 6"/>'
  };
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] ?? paths.dashboard}</svg>`;
}

export function card(content, className = '') {
  return `<section class="card ${className}">${content}</section>`;
}

export function sectionTitle(title, aside = '') {
  return `<div class="section-title"><h2>${escape(title)}</h2>${aside}</div>`;
}

export function chip(label, value = '', active = false) {
  return `<button class="chip${active ? ' is-active' : ''}" type="button" data-chip="${escape(value)}" aria-pressed="${active}">${escape(label)}</button>`;
}

export function bar(value, className = '') {
  const width = Math.max(0, Math.min(100, Number(value) || 0));
  return `<div class="bar ${className}" role="progressbar" aria-valuenow="${width.toFixed(1)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${width}%"></span></div>`;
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

export function toast(message, action = '') {
  return `<div class="toast" role="status"><span>${escape(message)}</span>${action}</div><button class="toast-dismiss" type="button" aria-label="알림 닫기"></button>`;
}
