import { won, number, shortDate, weekdayOf } from '../format.js';
import { state, monthTransactions, categoryById, addTransaction, removeTransaction, restoreTransaction, totals } from '../store.js';
import { card, sectionTitle, monthControl, pageHeading, chip, escape, categoryDot } from '../ui.js';

const filters = { kind: 'all', category: 'all', query: '', sort: 'recent' };
let undoTimer = null;

function categoryName(id) {
  if (id === 'income') return '수입';
  return categoryById(id)?.name ?? '기타';
}

function filtered() {
  const query = filters.query.trim();
  const rows = monthTransactions().filter((transaction) => {
    if (filters.kind !== 'all' && transaction.type !== filters.kind) return false;
    if (filters.category !== 'all') {
      const id = transaction.type === 'income' ? 'income' : transaction.category;
      if (id !== filters.category) return false;
    }
    if (query && !`${transaction.title} ${transaction.memo} ${categoryName(transaction.category)}`.includes(query)) return false;
    return true;
  });
  if (filters.sort === 'amount-desc') rows.sort((a, b) => b.amount - a.amount);
  else if (filters.sort === 'amount-asc') rows.sort((a, b) => a.amount - b.amount);
  else rows.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  return rows;
}

function summary(rows) {
  const income = rows.filter((row) => row.type === 'income').reduce((sum, row) => sum + row.amount, 0);
  const spending = rows.filter((row) => row.type !== 'income').reduce((sum, row) => sum + row.amount, 0);
  return `${number(rows.length)}건 · 수입 ${won(income)} · 지출 ${won(spending)} · 남은 차액 ${won(income - spending)}`;
}

function dayGroups(rows) {
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row.date)) groups.set(row.date, []);
    groups.get(row.date).push(row);
  }
  return [...groups.entries()];
}

function ledgerHtml(rows) {
  if (!rows.length) {
    return `<p class="empty-state">조건에 맞는 거래가 없습니다. 검색어를 지우거나 구분을 ‘전체’로 바꿔 보세요.</p>`;
  }
  return dayGroups(rows).map(([date, items]) => {
    const daySpending = items.filter((item) => item.type !== 'income').reduce((sum, item) => sum + item.amount, 0);
    return `<section class="day-group">
      <h3 class="day-heading"><span>${shortDate(date)} ${weekdayOf(date)}요일</span><span class="day-sum">${items.length}건 · 지출 ${won(daySpending)}</span></h3>
      <table class="ledger-table">
        <thead><tr><th scope="col">분류</th><th scope="col">내용</th><th scope="col">결제수단</th><th scope="col">금액</th><th scope="col"><span class="visually-hidden">삭제</span></th></tr></thead>
        <tbody>${items.map((item) => `<tr>
          <td><span class="category-label">${categoryDot(item.type === 'income' ? '#146B4A' : categoryById(item.category)?.color ?? '#5A6F6A')}${escape(categoryName(item.type === 'income' ? 'income' : item.category))}</span></td>
          <td class="content-cell"><strong>${escape(item.title)}</strong><span class="memo">${escape(item.memo)}</span></td>
          <td class="method-cell">${escape(item.method)}</td>
          <td class="amount-cell ${item.type === 'income' ? 'income-amount' : ''}">${item.type === 'income' ? '+' : '−'} ${number(item.amount)}원</td>
          <td class="row-action"><button class="link-button" type="button" data-del="${escape(item.id)}" aria-label="${escape(item.title)} 삭제">삭제</button></td>
        </tr>`).join('')}</tbody>
      </table>
    </section>`;
  }).join('');
}

function counts() {
  const rows = monthTransactions();
  const byCategory = new Map();
  for (const row of rows) {
    const id = row.type === 'income' ? 'income' : row.category;
    byCategory.set(id, (byCategory.get(id) ?? 0) + 1);
  }
  return byCategory;
}

function filterBar() {
  const kinds = [['all', '전체'], ['income', '수입'], ['expense', '지출']];
  const used = counts();
  const chips = state.categories
    .filter((category) => used.has(category.id))
    .sort((a, b) => (used.get(b.id) ?? 0) - (used.get(a.id) ?? 0))
    .map((category) => chip(category.name, category.id, filters.category === category.id, `<em>${used.get(category.id)}</em>`));
  return `<div class="filter-block">
    <div class="chip-row">${kinds.map(([value, label]) => chip(label, value, filters.kind === value && filters.category === 'all')).join('')}
      <span class="chip-sep" aria-hidden="true"></span>
      ${chips.join('')}
    </div>
    <div class="filter-tools">
      <label class="search-field">
        <span class="visually-hidden">검색</span>
        <input type="search" id="tx-search" placeholder="내용·메모·분류 검색 (예: 이마트, 학원비)" value="${escape(filters.query)}">
      </label>
      <label class="sort-field"><span>정렬</span>
        <select id="tx-sort">
          <option value="recent"${filters.sort === 'recent' ? ' selected' : ''}>최신순</option>
          <option value="amount-desc"${filters.sort === 'amount-desc' ? ' selected' : ''}>금액 높은 순</option>
          <option value="amount-asc"${filters.sort === 'amount-asc' ? ' selected' : ''}>금액 낮은 순</option>
        </select>
      </label>
    </div>
  </div>`;
}

function quickAdd() {
  return `<form id="quick-form" class="quick-form">
    <label class="quick-amount"><span>금액</span><input type="number" name="amount" min="1" step="1" placeholder="0" inputmode="numeric" required></label>
    <label><span>분류</span><select name="category">${state.categories.filter((category) => category.id !== 'savings').map((category) => `<option value="${category.id}">${escape(category.name)}</option>`).join('')}<option value="__income">수입</option></select></label>
    <label class="quick-title"><span>내용</span><input type="text" name="title" placeholder="예: 이마트 주간 장보기" required></label>
    <button class="button" type="submit">기록</button>
    <span class="field-error" role="alert"></span>
  </form>`;
}

function formCard() {
  return card(`${sectionTitle('거래 자세히 적기', '<span>이 브라우저에 바로 저장됩니다</span>')}
    <form id="tx-form" class="form-grid">
      <label class="field"><span>날짜</span><input type="date" name="date" value="${state.month}-${state.month === '2026-11' ? '26' : '15'}" min="${state.month}-01" max="${state.month}-31" required></label>
      <label class="field"><span>구분</span><select name="type"><option value="expense">지출</option><option value="income">수입</option></select></label>
      <label class="field"><span>분류</span><select name="category">${state.categories.filter((category) => category.id !== 'savings').map((category) => `<option value="${category.id}">${escape(category.name)}</option>`).join('')}</select></label>
      <label class="field"><span>금액</span><input type="number" name="amount" min="1" step="1" placeholder="0" required></label>
      <label class="field full"><span>내용</span><input type="text" name="title" placeholder="예: 이마트 주간 장보기" required></label>
      <label class="field"><span>결제수단</span><select name="method"><option>카드</option><option>현금</option><option>계좌이체</option></select></label>
      <label class="field"><span>메모</span><input type="text" name="memo" placeholder="선택"></label>
      <div class="form-actions full"><button class="button" type="submit">추가</button><span class="field-error" id="tx-error" role="alert"></span></div>
    </form>`, 'form-card');
}

export function render() {
  const rows = filtered();
  const figures = totals();
  return `${pageHeading('거래내역', '하루하루의 흐름을 장부처럼 적습니다. 빠른 기록은 위에서, 자세한 기록은 오른쪽에서.', monthControl(state.month))}
    <div class="page-grid">
      <div class="page-main">
        ${card(`${sectionTitle('빠른 기록', '<span>Enter로 바로 저장</span>')}${quickAdd()}`, 'quick-card')}
        ${card(`${filterBar()}<p class="summary-line">${escape(summary(rows))}</p><div class="ledger-body">${ledgerHtml(rows)}</div>`)}
      </div>
      <div class="page-side">
        ${formCard()}
        ${card(`${sectionTitle('이번 달 합계')}
          <dl class="mini-facts">
            <div><dt>거래</dt><dd>${number(monthTransactions().length)}건</dd></div>
            <div><dt>수입</dt><dd class="positive">${won(figures.income)}</dd></div>
            <div><dt>지출</dt><dd>${won(figures.spending)}</dd></div>
            <div><dt>남은 돈</dt><dd class="${figures.remaining < 0 ? 'negative' : ''}">${won(figures.remaining)}</dd></div>
          </dl>
          <p class="tiny-note">지운 거래는 5초 안에 되돌릴 수 있습니다.</p>`)}
      </div>
    </div>`;
}

function rerenderList() {
  const rows = filtered();
  const body = document.querySelector('.ledger-body');
  if (body) body.innerHTML = ledgerHtml(rows);
  const line = document.querySelector('.ledger-body')?.closest('.card')?.querySelector('.summary-line');
  if (line) line.textContent = summary(rows);
}

function showToast(message, undoRow) {
  document.querySelector('.toast-stack')?.remove();
  clearTimeout(undoTimer);
  const stack = document.createElement('div');
  stack.className = 'toast-stack';
  stack.innerHTML = `<div class="toast" role="status"><span>${escape(message)}</span>${undoRow ? '<button class="toast-action" type="button">되돌리기</button>' : ''}</div>`;
  stack.querySelector('.toast-action')?.addEventListener('click', () => {
    restoreTransaction(undoRow);
    stack.remove();
  });
  document.body.appendChild(stack);
  undoTimer = setTimeout(() => stack.remove(), 5000);
}

document.addEventListener('click', (event) => {
  const del = event.target.closest('[data-del]');
  if (del) {
    const removed = removeTransaction(del.dataset.del);
    if (removed) showToast('거래를 지웠습니다.', removed);
    return;
  }
  const chipButton = event.target.closest('.filter-block [data-chip]');
  if (!chipButton) return;
  const value = chipButton.dataset.chip;
  if (['all', 'income', 'expense'].includes(value)) {
    filters.kind = value === 'expense' ? 'expense' : value;
    if (value === 'all') filters.kind = 'all';
    filters.category = 'all';
  } else {
    filters.category = value;
    filters.kind = 'all';
  }
  window.dispatchEvent(new Event('hashchange'));
});

document.addEventListener('input', (event) => {
  if (event.target.id === 'tx-search') {
    filters.query = event.target.value;
    rerenderList();
  }
});

document.addEventListener('change', (event) => {
  if (event.target.id === 'tx-sort') {
    filters.sort = event.target.value;
    rerenderList();
  }
});

document.addEventListener('submit', (event) => {
  if (event.target.id === 'quick-form') {
    event.preventDefault();
    const form = event.target;
    const data = new FormData(form);
    const amount = Math.round(Number(data.get('amount')) || 0);
    const error = form.querySelector('.field-error');
    if (amount <= 0) {
      error.textContent = '금액을 1원 이상 입력해 주세요.';
      return;
    }
    const income = data.get('category') === '__income';
    addTransaction({
      date: `${state.month}-${state.month === '2026-11' ? '26' : '15'}`,
      type: income ? 'income' : 'expense',
      category: income ? 'income' : data.get('category'),
      title: String(data.get('title')).trim() || (income ? '수입' : '지출'),
      method: '카드',
      amount,
      memo: '빠른 기록'
    });
    showToast(`${won(amount)}을 기록했습니다.`, null);
    form.reset();
    form.querySelector('[name=amount]').focus();
    return;
  }
  if (event.target.id !== 'tx-form') return;
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const amount = Math.round(Number(data.get('amount')) || 0);
  const error = form.querySelector('#tx-error');
  if (amount <= 0) {
    error.textContent = '금액을 1원 이상으로 입력해 주세요.';
    return;
  }
  error.textContent = '';
  addTransaction({
    date: data.get('date'),
    type: data.get('type'),
    category: data.get('type') === 'income' ? 'income' : data.get('category'),
    title: String(data.get('title')).trim(),
    method: data.get('method'),
    amount,
    memo: String(data.get('memo') ?? '').trim() || '직접 기록한 거래'
  });
  showToast('거래를 추가했습니다.', null);
  form.reset();
});
