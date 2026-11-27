import { state, addNote, removeNote, CURRENT_MONTH, TODAY } from '../store.js';
import { card, sectionTitle, pageHeading, chip, escape } from '../ui.js';
import { shortDate } from '../format.js';

const NOTE_CATEGORIES = ['집안일', '돈', '학교', '수리'];
let filter = 'all';

function summaryBand() {
  const month = CURRENT_MONTH.slice(5);
  const monthCount = state.notes.filter((note) => note.date.startsWith(CURRENT_MONTH)).length;
  return card(`<dl class="note-band">
      <div><dt>전체 메모</dt><dd>${state.notes.length}건</dd></div>
      <div><dt>${month}월 메모</dt><dd>${monthCount}건</dd></div>
      ${NOTE_CATEGORIES.map((category) => `<div><dt>${category}</dt><dd>${state.notes.filter((note) => note.category === category).length}건</dd></div>`).join('')}
    </dl>
    <p class="summary-line">관리비 이의신청이나 학원비 안내처럼 집안 살림에서 기억해 둘 일을 여기에 붙여 둡니다. 최근에 적은 메모부터 위로 올라옵니다.</p>`, 'note-band-card');
}

function filterBar() {
  const kinds = [['all', '전체'], ...NOTE_CATEGORIES.map((category) => [category, category])];
  return `<div class="chip-row note-filter">${kinds.map(([value, label]) => chip(label, value, filter === value)).join('')}</div>`;
}

function noteList(rows) {
  if (!rows.length) {
    return `<p class="empty-state">${filter === 'all'
      ? '아직 적어 둔 메모가 없습니다. 관리비 이의신청이나 보일러 점검 예약처럼 기억해 둘 일을 추가해 보세요.'
      : '이 분류의 메모가 없습니다. 다른 분류 칩을 눌러 보세요.'}</p>`;
  }
  const sorted = [...rows].sort((a, b) => b.date.localeCompare(a.date));
  return `<ul class="note-list">${sorted.map((note) => `<li class="note-item" data-note="${escape(note.id)}">
      <div class="note-meta"><time>${shortDate(note.date)}</time><span class="note-cat">${escape(note.category)}</span></div>
      <div class="note-main"><strong>${escape(note.title)}</strong><p>${escape(note.body)}</p></div>
      <button class="link-button danger note-remove" type="button" data-remove-note="${escape(note.id)}" aria-label="${escape(note.title)} 삭제">삭제</button>
    </li>`).join('')}</ul>`;
}

function addForm() {
  return card(`${sectionTitle('메모 추가', '<span>이 브라우저에 바로 저장됩니다</span>')}
    <form id="note-form" class="form-grid">
      <label class="field full"><span>제목</span><input type="text" name="title" placeholder="예: 관리비 이의신청 접수" required></label>
      <label class="field full"><span>본문</span><textarea name="body" rows="4" placeholder="누구에게, 무엇을, 언제까지" required></textarea></label>
      <label class="field"><span>분류</span><select name="category">${NOTE_CATEGORIES.map((category) => `<option value="${category}">${category}</option>`).join('')}</select></label>
      <label class="field"><span>날짜</span><input type="date" name="date" value="${TODAY}" required></label>
      <div class="form-actions full"><button class="button" type="submit">추가</button><span class="field-error" role="alert"></span></div>
    </form>`, 'form-card');
}

export function render() {
  const rows = filter === 'all' ? state.notes : state.notes.filter((note) => note.category === filter);
  return `${pageHeading('메모', '살림에서 기억해 둘 일을 한 곳에 적어 둡니다. 관리비 이의신청부터 보일러 점검까지.')}
    <div class="page-grid">
      <div class="page-main">
        ${summaryBand()}
        ${card(`${filterBar()}${noteList(rows)}`)}
      </div>
      <div class="page-side">${addForm()}</div>
    </div>`;
}

function showNote(form, message) {
  const element = form.querySelector('.field-error');
  if (!element) return;
  element.textContent = message;
  setTimeout(() => { if (element) element.textContent = ''; }, 4000);
}

document.addEventListener('submit', (event) => {
  if (event.target.id !== 'note-form') return;
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const title = String(data.get('title')).trim();
  const body = String(data.get('body')).trim();
  const error = form.querySelector('.field-error');
  if (!title || !body) {
    error.textContent = '제목과 본문을 모두 입력해 주세요.';
    return;
  }
  addNote({
    date: String(data.get('date') || TODAY),
    title,
    body,
    category: String(data.get('category'))
  });
  form.reset();
  showNote(form, '메모를 추가했습니다.');
});

document.addEventListener('click', (event) => {
  const remove = event.target.closest('[data-remove-note]');
  if (remove) {
    if (remove.dataset.confirm !== '1') {
      remove.dataset.confirm = '1';
      remove.textContent = '한 번 더 누르면 지웁니다';
      return;
    }
    removeNote(remove.dataset.removeNote);
    return;
  }
  const chipButton = event.target.closest('.note-filter [data-chip]');
  if (!chipButton) return;
  filter = chipButton.dataset.chip;
  window.dispatchEvent(new Event('hashchange'));
});
