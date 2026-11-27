# tau-breath/household-budget-20261126

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/tau-breath/household-budget-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/tau-breath/household-budget-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**여울 — 우리 집 돈의 흐름.** A household budget site (가계부) for a Korean family of three in Goyang: one month of income, spending, budgets, fixed costs, saving goals and a six-month report, kept in one ledger. Plain static files, no build step, no framework, no network request — every figure comes from its own `app/` files and every edit stays in the browser's localStorage.

## Pages

| Route | Page | What it does |
|---|---|---|
| `#/` | 대시보드 | 남은 돈과 예산 진행률, 분류별 지출 도넛, 11월 지출 달력(날짜별 금액), 예산이 빠듯한 곳, 최근 거래, 다음 결제 일정, 저축 목표 |
| `#/calendar` | 달력 | 한 달을 7칸 달력으로 펼쳐 날짜마다 지출·입금·고정비 결제일을 표시하고, 날짜를 누르면 그날 장부가 열립니다 |
| `#/transactions` | 거래내역 | 96건의 11월 장부(98건 전체), 빠른 기록, 구분·분류 필터(건수 표시), 검색, 정렬, 거래 추가·삭제(5초 되돌리기) |
| `#/budget` | 예산 | 13개 분류 예산을 직접 고치고 남은 금액·소진율·10월 실적과 비교, 50/30/20 규칙, 지출 비중 |
| `#/fixed` | 고정비 | 월세·보험·학원·구독 12건, 7칸 결제일 달력, 결제 진행률, 중지·재개·추가·삭제, 구독 점검 |
| `#/goals` | 저축목표 | 비상금·여행·교육 3개 목표의 진행률 고리, 월 필요액, 납입 기록, 목표 추가 |
| `#/report` | 리포트 | 6개월 수입·지출 막대, 이번 달 누적 지출과 생활비 예산 속도, 분류별 이번 달/지난달 비교, 요일별 평균, 큰 지출 다섯, 자산과 순자산 |
| `#/notes` | 메모 | 집안 살림 메모(관리비 이의신청, 학원비 인상, 보일러 점검)를 분류와 함께 적고, 분류로 거르고, 한 번 더 눌러 지웁니다 |
| `#/settings` | 설정 | 이번 달 확정(도장), 밝은/어두운 테마, 저장 위치, JSON 내보내기·가져오기, 초기화 |

## Run it

```sh
node serve.ts          # serves app/ at http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/app, out/screenshots, out/dossier.json
```

`main.ts` refuses an empty `app/` or `screenshots/`, copies the app and up to four screenshots sorted by name, then writes `dossier.json` with the kit's `buildDossier` from `vendor/makefun-frontend.ts` (unchanged).

## Structure

```
app/index.html        the shell: rail with eight pages, phone tab bar, month control
app/style.css         one stylesheet: design tokens, layout, tables, charts, dark theme, responsive rules
app/js/main.js        router, month state, nav highlighting, theme start
app/js/store.js       the ledger state, its selectors (totals, daily series, cumulative, comparisons) and every mutation
app/js/format.js      won, compact won, percent, dates, month arithmetic
app/js/ui.js          shared markup: cards, chips, bars, rings, legend rows, page headings, heat levels
app/js/charts.js      hand-written SVG: donut, grouped bars, cumulative-vs-pace line, weekday bars
app/js/data/seed.js   the household's figures: 98 November entries, fixed costs, goals, six months, assets
app/js/pages/         one module per page (dashboard, calendar, transactions, budget, fixed, goals, report, notes, settings), loaded with import()
```

Type `g` then `d`, `c`, `t`, `b`, `f`, `l`, `r` or `s` anywhere outside a form to jump to 대시보드, 달력, 거래내역, 예산, 고정비, 저축목표, 리포트, 설정.

Every figure comes from one store, so a transaction added on `#/transactions` moves the dashboard, the calendar, the budget table and the report together, and a budget edited on `#/budget` re-marks the over-budget rows everywhere. The numbers are derived, never typed twice: the November total, the daily series, the category shares and the six-month bars all read the same transaction list.

## Testing

`tools/verify.cjs` drives the site in headless Chromium (patchright) at 1280×800 and 390×844: it renders all nine pages, runs every control (month arrows, calendar day, quick add, delete and undo, budget editing, fixed-cost toggle and add, goal contribution and add, theme, month confirm, export), checks for horizontal overflow, console errors and empty states, and writes screenshots.

```sh
node serve.ts &
xvfb-run -a node tools/verify.cjs     # needs patchright; ALL OK on the final code
```

Print styles hide the rail, tabbar, month control and buttons so the ledger stays readable on paper; the verify script walks all nine routes (desktop and mobile) with screenshots.

## License

MIT — see [LICENSE](LICENSE).
