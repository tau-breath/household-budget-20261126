import { state, setMonth, subscribe } from './store.js';
import { monthControl, escape } from './ui.js';

const app = document.getElementById('app');
const routes = {
  '/': { title: '대시보드', load: () => import('./pages/dashboard.js') },
  '/transactions': { title: '거래내역', load: () => import('./pages/transactions.js') },
  '/budget': { title: '예산', load: () => import('./pages/budget.js') },
  '/fixed': { title: '고정비', load: () => import('./pages/fixed.js') },
  '/goals': { title: '저축목표', load: () => import('./pages/goals.js') },
  '/report': { title: '리포트', load: () => import('./pages/report.js') },
  '/settings': { title: '설정', load: () => import('./pages/settings.js') }
};
let renderSequence = 0;

function routePath() {
  return location.hash.replace(/^#/, '') || '/';
}

function stub(path) {
  const page = routes[path];
  return `<section class="stub-page"><p class="kicker">여울 가계부</p><h1>${escape(page.title)}</h1><p>이 장부는 다음 단계에서 완성합니다. 현재 데이터는 브라우저에 안전하게 보관되어 있어요.</p><a class="button secondary" href="#/">대시보드로 돌아가기</a></section>`;
}

function updateChrome(route) {
  window.__route = `#${route}`;
  document.title = `${routes[route].title} — 여울`;
  document.querySelectorAll('[data-route]').forEach((link) => {
    const active = link.dataset.route === route;
    link.classList.toggle('is-current', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.querySelector('.mobile-header > span').textContent = `${state.month.replace('-', '년 ')}월 장부`;
  document.querySelectorAll('[data-month-control]').forEach((element) => {
    element.innerHTML = monthControl(state.month);
  });
}

async function render() {
  const sequence = ++renderSequence;
  const route = routePath();
  window.__shotReady = false;
  updateChrome(route);
  if (!routes[route]) {
    app.innerHTML = `<section class="stub-page"><h1>장부를 찾을 수 없어요</h1><p>주소를 확인하거나 대시보드에서 다시 시작해 주세요.</p><a class="button" href="#/">대시보드</a></section>`;
    window.__shotReady = true;
    return;
  }
  try {
    const page = await routes[route].load();
    if (sequence !== renderSequence) return;
    app.innerHTML = typeof page.render === 'function' ? page.render() : stub(route);
    window.scrollTo({ top: 0, behavior: 'instant' });
  } catch (error) {
    if (sequence !== renderSequence) return;
    app.innerHTML = `<section class="stub-page"><h1>장부를 펼치지 못했어요</h1><p>${escape(error.message)}</p><a class="button" href="#/">대시보드</a></section>`;
    console.error(error);
  }
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (sequence === renderSequence) window.__shotReady = true;
  }));
}

document.addEventListener('click', async (event) => {
  const monthButton = event.target.closest('[data-month]');
  if (!monthButton) return;
  const offset = Number(monthButton.dataset.month);
  setMonth(new Date(Date.UTC(...state.month.split('-').map(Number), 1 + offset)).toISOString().slice(0, 7));
  await render();
});

window.addEventListener('hashchange', render);
subscribe(render);
render();
