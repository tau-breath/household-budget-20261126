import { won, number, shortDate } from '../format.js';
import { state, monthTransactions, categoryById, addTransaction, removeTransaction, restoreTransaction } from '../store.js';
import { card, sectionTitle, monthControl, pageHeading, chip, escape } from '../ui.js';

const filters = { kind: 'all', category: 'all', query: '' };
let undoTimer = null;

function weekday(date) {
  return ['일', '월', '화', '수', '목', '금', '토'][new Date(`${date}T00:00:00Z`).getUTCDay()];
}

function categoryName(id) {
  if (id === 'income') return '수입';
  return categoryById(id)?.name ?? '기타';
}

function filtered() {
  const query = filters.query.trim();
  return monthTransactions().filter((transaction) => {
    if (filters.kind !== 'all' && transaction.type !== filters.kind) return false;
    if (filters.category !== 'all') {
      const id = transaction.type === 'income' ? 'income' : transaction.category;
      if (id !== filters.category) return false;
    }
    if (query && !`${transaction.title} ${transaction.memo}`.includes(query)) return false;
    return true;
  });
}

function summary(rows) {
  const income = rows.filter((row) => row.type === 'income').reduce((sum, row) => sum + row.amount, 0);
  const spending = rows.filter((row) => row.type !== 'income').reduce((sum, row) => sum + row.amount, 0);
  return `${number(rows.length)}건 · 수입 ${won(income)} · 지출 ${won(spending)} · 순액 ${won(income - spending)}`;
}

function dayGroups(rows) {
  const groups = new Map();
  for (const row of rows.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))) {
    if (!groups.has(row.date)) groups.set(row.date, []);
    groups.get(row.date).push(row);
  }
  return [...groups.entries()];
}

function ledgerHtml(rows) {
  if (!rows.length) {
    return `<p class="empty-state">조건에 맞는 거래가 없습니다. 검색어를 지우거나 구분을 전체로 바꿔 보세요.</p>`;
  }
  return dayGroups(rows).map(([date, items]) => {
    const daySpending = items.filter((item) => item.type !== 'income').reduce((sum, item) => sum + item.amount, 0);
    return `<section class="day-group">
      <h3 class="day-heading"><span>${shortDate(date)} ${weekday(date)}</span><span class="day-sum">지출 ${won(daySpending)}</span></h3>
      <table class="ledger-table">
        <thead><tr><th scope="col">분류</th><th scope="col">내용</th><th scope="col">결제수단</th><th scope="col">금액</th><th scope="col"><span class="visually-hidden">삭제</span></th></tr></thead>
        <tbody>${items.map((item) => `<tr>
          <td><span class="category-label">${escape(categoryName(item.type === 'income' ? 'income' : item.category))}</span></td>
          <td class="content-cell"><strong>${escape(item.title)}</strong><span class="memo">${escape(item.memo)}</span></td>
          <td>${escape(item.method)}</td>
          <td class="amount-cell ${item.type === 'income' ? 'income-amount' : ''}">${item.type === 'income' ? '+' : '−'} ${number(item.amount)}원</td>
          <td class="row-action"><button class="link-button" type="button" data-del="${escape(item.id)}" aria-label="${escape(item.title)} 삭제">삭제</button></td>
        </tr>`).join('')}</tbody>
      </table>
    </section>`;
  }).join('');
}

function filterBar() {
  const kinds = [['all', '전체'], ['income', '수입'], ['expense', '지출']];
  const used = new Set(monthTransactions().map((item) => item.type === 'income' ? 'income' : item.category));
  return `<div class="filter-block">
    <div class="chip-row">${kinds.map(([value, label]) => chip(label, value, filters.kind === value)).join('')}</div>
    <div class="chip-row">${chip('전체', 'all', filters.category === 'all')}${state.categories.filter((category) => used.has(category.id)).map((category) => chip(category.name, category.id, filters.category === category.id)).join('')}</div>
    <label class="search-field">${escape('내용·메모 검색')}
      <input type="search" id="tx-search" placeholder="예: 이마트, 학원비" value="${escape(filters.query)}">
    </label>
  </div>`;
}

function formCard() {
  return card(`${sectionTitle('거래 추가', '<span>이 브라우저에 바로 기록됩니다</span>')}
    <form id="tx-form" class="form-grid">
      <label class="field"><span>날짜</span><input type="date" name="date" value="${state.month}-26" min="${state.month}-01" max="${state.month}-31" required></label>
      <label class="field"><span>구분</span><select name="type"><option value="expense">지출</option><option value="income">수입</option></select></label>
      <label class="field"><span>분류</span><select name="category">${state.categories.map((category) => `<option value="${category.id}">${escape(category.name)}</option>`).join('')}</select></label>
      <label class="field"><span>금액</span><input type="number" name="amount" min="1" step="1" placeholder="0" required></label>
      <label class="field full"><span>내용</span><input type="text" name="title" placeholder="예: 이마트 주간 장보기" required></label>
      <label class="field"><span>결제수단</span><select name="method"><option>카드</option><option>현금</option><option>계좌이체</option></select></label>
      <div class="field"><span>메모</span><input type="text" name="memo" placeholder="선택"></div>
      <div class="form-actions full"><button class="button" type="submit">추가</button><span class="field-error" id="tx-error" role="alert"></span></div>
    </form>`, 'form-card');
}

export function render() {
  const rows = filtered();
  return `${pageHeading('거래내역', '하루하루의 흐름을 장부처럼 기록합니다.', monthControl(state.month))}
    <div class="page-grid">
      <div class="page-main">
        ${card(`${filterBar()}<p class="summary-line">${escape(summary(rows))}</p><div class="ledger-body">${ledgerHtml(rows)}</div>`)}
      </div>
      <div class="page-side">${formCard()}</div>
    </div>`;
}

function rerenderList() {
  const rows = filtered();
  document.querySelector('.ledger-body').innerHTML = ledgerHtml(rows);
  document.querySelector('.summary-line').textContent = summary(rows);
}

function rerender() {
  window.dispatchEvent(new Event('hashchange'));
}

function showToast(message, undoRow) {
  document.querySelector('.toast-stack')?.remove();
  clearTimeout(undoTimer);
  const stack = document.createElement('div');
  stack.className = 'toast-stack';
  stack.innerHTML = `<div class="toast" role="status"><span>${escape(message)}</span><button class="toast-action" type="button">되돌리기</button></div>`;
  stack.querySelector('.toast-action').addEventListener('click', () => {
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
    if (removed) showToast('거래를 지웠어요.', removed);
    return;
  }
  const kind = event.target.closest('[data-chip]');
  if (!kind || !event.target.closest('.filter-block')) return;
  const inKindRow = kind.parentElement.firstElementChild === kind || ['all', 'income', 'expense'].includes(kind.dataset.chip);
  if (['all', 'income', 'expense'].includes(kind.dataset.chip)) filters.kind = kind.dataset.chip;
  else filters.category = kind.dataset.chip;
  rerender();
});

document.addEventListener('input', (event) => {
  if (event.target.id !== 'tx-search') return;
  filters.query = event.target.value;
  rerenderList();
});

document.addEventListener('submit', (event) => {
  if (event.target.id !== 'tx-form') return;
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const amount = Math.round(Number(data.get('amount')));
  const error = form.querySelector('#tx-error');
  if (!amount || amount <= 0) {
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
  showToast('거래를 추가했어요.', null);
  form.reset();
  form.querySelector('[name=date]').value = `${state.month}-26`;
});
