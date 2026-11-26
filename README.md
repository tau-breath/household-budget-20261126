# tau-breath/household-budget-20261126

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/tau-breath/household-budget-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/tau-breath/household-budget-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**여울 — 우리 집 돈의 흐름.** A household budget site (가계부) for a Korean family of three: a month of income, spending, budgets, fixed costs, savings goals and a six-month report, kept in one place. Plain static files, no build step, no framework, no network request — everything it shows is in its own `app/` files, and every edit is kept in the browser's localStorage.

## Pages

| Route | Page |
|---|---|
| `#/` | 대시보드 — 이번 달 남은 돈, 수입·지출·저축, 예산이 빠듯한 곳, 최근 거래, 결제 예정 |
| `#/transactions` | 거래내역 — 63건의 11월 장부, 구분·분류 필터, 검색, 거래 추가와 삭제(되돌리기) |
| `#/budget` | 예산 — 12개 분류의 예산을 직접 고치고 남은 금액과 소진율을 바로 확인 |
| `#/fixed` | 고정비 — 월세·보험·학원·구독 9건, 결제일 달력, 사용/중지, 구독 점검 |
| `#/goals` | 저축목표 — 비상금·여행·교육, 진행률과 월 필요액, 납입 기록 |
| `#/report` | 리포트 — 6개월 수입·지출 막대, 분류별 표, 저축률, 자산 |
| `#/settings` | 설정 — 저장 위치, 이번 달 확정, JSON 내보내기, 초기화 |

## Run it

```sh
node serve.ts          # serves app/ at http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/app, out/screenshots, out/dossier.json
```

`main.ts` copies `app/` and `screenshots/` into the output directory and writes `dossier.json` with the kit's `buildDossier` (`vendor/makefun-frontend.ts`, unchanged).

## Structure

```
app/index.html     the shell: rail, page frame, phone tab bar
app/style.css      one stylesheet, design tokens at the top
app/js/main.js     router, month state, nav highlighting
app/js/store.js    the ledger state, its selectors and every mutation
app/js/format.js   won, dates, percentages
app/js/ui.js       shared markup: cards, chips, bars, rows, month control
app/js/charts.js   hand-written SVG charts
app/js/data/       the household's figures: transactions, budgets, fixed costs, goals, history
app/js/pages/      one module per page, loaded with import()
```

Every figure comes from one store, so a transaction added on `#/transactions` moves the dashboard, the budget table and the report together, and a budget edited on `#/budget` re-marks the over-budget rows everywhere.

## License

MIT — see [LICENSE](LICENSE).
