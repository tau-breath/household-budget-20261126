import { state, confirmMonth, reopenMonth, resetState, exportData } from '../store.js';
import { card, sectionTitle, pageHeading, escape } from '../ui.js';
import { monthLabel, won } from '../format.js';

let askedReset = false;

function confirmCard() {
  const confirmed = state.confirmedMonths.includes(state.month);
  if (confirmed) {
    return card(`${sectionTitle('이번 달 확정', '<span>확정된 달은 다시 열 수 있습니다</span>')}
      <div class="confirm-box">
        <span class="seal" aria-hidden="true">이번 달<br>확정</span>
        <div>
          <strong>${monthLabel(state.month)} 장부는 확정되었습니다.</strong>
          <p class="confirm-note">확정한 달은 요약 숫자가 그대로 남습니다. 다시 열면 그 달을 계속 고칠 수 있습니다.</p>
          <button class="button secondary" type="button" id="reopen-month">다시 열기</button>
        </div>
      </div>`);
  }
  return card(`${sectionTitle('이번 달 확정', '<span>월말 결산</span>')}
    <p class="confirm-note">이번 달 지출 기록을 마치면 확정해 두세요. 확정한 달에는 도장이 찍히고, 요약 숫자가 장부에 남습니다.</p>
    <div class="form-actions"><button class="button" type="button" id="confirm-month">${monthLabel(state.month)} 확정하기</button></div>`);
}

function storageCard() {
  return card(`${sectionTitle('저장 위치', '<span>이 브라우저</span>')}
    <p class="confirm-note">이 가계부는 이 브라우저의 <code>localStorage</code>에 <code>yeoul-household-v1</code>이라는 이름으로 저장됩니다. 서버로 보내는 값은 없고, 거래를 적거나 예산을 고치거나 목표에 납입할 때마다 바로 저장됩니다. 브라우저의 사이트 데이터를 지우면 기록도 함께 지워집니다.</p>
    <dl class="settings-facts">
      <div><dt>이번 달 거래</dt><dd>${state.transactions.filter((item) => item.date.startsWith(state.month)).length}건</dd></div>
      <div><dt>예산</dt><dd>${won(state.budget)}</dd></div>
      <div><dt>고정비</dt><dd>${state.fixedCosts.filter((item) => item.enabled).length}건 사용 중</dd></div>
      <div><dt>저축 목표</dt><dd>${state.goals.length}개</dd></div>
    </dl>`);
}

function dataCard() {
  return card(`${sectionTitle('데이터', '<span>내보내기와 초기화</span>')}
    <p class="confirm-note">장부 전체를 JSON 한 파일로 받아 둘 수 있습니다. 파일은 이 브라우저에서 만들어지며 어디로도 전송되지 않습니다.</p>
    <div class="form-actions">
      <button class="button secondary" type="button" id="export-data">JSON으로 내보내기</button>
      <button class="button danger" type="button" id="reset-data">데이터 초기화</button>
      <span class="field-error" id="settings-note" role="status"></span>
    </div>`);
}

export function render() {
  return `${pageHeading('설정', '이 장부가 어디에 남는지, 무엇을 할 수 있는지 적어 두었습니다.', '')}
    <div class="page-grid">
      <div class="page-main">
        ${confirmCard()}
        ${storageCard()}
        ${dataCard()}
      </div>
      <div class="page-side">
        ${card(`${sectionTitle('여울에 대하여')}
          <p class="confirm-note">여울은 한 가구의 한 달 살림을 통장처럼 적는 가계부입니다. 수입과 지출을 적고, 분류마다 예산을 정하고, 고정비와 저축 목표를 함께 봅니다.</p>
          <p class="confirm-note">이 사이트는 정적 파일로만 이루어져 있습니다. 빌드 단계도, 프레임워크도, 서버도 없고 어떤 요청도 바깥으로 나가지 않습니다. 글꼴과 그림도 이 사이트의 파일에서만 옵니다.</p>
          <p class="confirm-note">숫자는 한 곳에서 계산됩니다. 거래를 하나 적으면 대시보드, 예산표, 리포트의 합계가 같은 값으로 함께 움직입니다.</p>`)}
        ${card(`${sectionTitle('접근성', '<span>키보드</span>')}
          <ul class="rule-list">
            <li><span>모든 링크와 버튼</span><strong>Tab</strong></li>
            <li><span>거래 추가 폼</span><strong>Enter</strong></li>
            <li><span>필터 칩</span><strong>Space</strong></li>
            <li><span>초점 표시</span><strong>2px 테두리</strong></li>
          </ul>
          <p class="rule-note">마우스 없이도 모든 화면을 읽고 고칠 수 있습니다.</p>`)}
      </div>
    </div>`;
}

document.addEventListener('click', (event) => {
  const note = document.getElementById('settings-note');
  if (event.target.closest('#confirm-month')) {
    confirmMonth();
    window.dispatchEvent(new Event('hashchange'));
    return;
  }
  if (event.target.closest('#reopen-month')) {
    reopenMonth();
    window.dispatchEvent(new Event('hashchange'));
    return;
  }
  if (event.target.closest('#export-data')) {
    const blob = new Blob([exportData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `yeoul-${state.month}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (note) note.textContent = '장부를 JSON 파일로 내려받았습니다.';
    return;
  }
  if (event.target.closest('#reset-data')) {
    if (!askedReset) {
      askedReset = true;
      if (note) note.textContent = '정말 초기화할까요? 한 번 더 누르면 저장한 기록이 모두 지워집니다.';
      return;
    }
    askedReset = false;
    resetState();
    window.dispatchEvent(new Event('hashchange'));
  }
});
