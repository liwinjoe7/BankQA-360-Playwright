# QualityForge | Enterprise Banking Test Automation (`QualityForge-Playwright`)
*(Formerly BankQA 360)* — A Docker-free QA / SDET portfolio project for **ParaBank**. Original TypeScript implementation inspired by the reference Playwright/SauceDemo repository; no copied application source, no separate frontend or backend, and no real banking data.

## Quick start (Windows PowerShell)
Install Node.js 22+ from https://nodejs.org/. In PowerShell:
```powershell
npm install
npx playwright install chromium
Copy-Item .env.example .env
npm run typecheck
npm run test:unit
npm run test:smoke
npm run test:report
```
If `C:` disk space is limited, store Playwright browsers on `D:`:
```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = "D:\ms-playwright"
$env:TEMP = "D:\playwright-temp"
$env:TMP = "D:\playwright-temp"
npx playwright install chromium firefox webkit
```

## Public vs local mode
Default `.env` points to the official ParaBank public demo (`https://parabank.parasoft.com/parabank/`). Only read-only navigation smoke tests run; local suites skip automatically. Follow demo usage rules; do not run repeated or parallel public tests.

For full functionality install ParaBank natively using its own instructions: https://github.com/parasoft/parabank (Java/Maven and Apache Tomcat). Start a disposable instance bound strictly to loopback (`127.0.0.1:8080`) and confirm `http://localhost:8080/parabank/` opens. In `.env` set:
```env
BASE_URL=http://localhost:8080/parabank/
ALLOW_LOCAL_TESTS=true
RECORD_LOCAL_EVIDENCE=false
```
Keep local evidence off unless you accept possible synthetic credentials in artifacts.

## Commands
| Command | Purpose |
|---|---|
| `npm run test:smoke` | 7 public-safe smoke tests, Chromium |
| `npm run test:regression` | local regression cases |
| `npm run test:api` | authenticated own-account API checks |
| `npm run test:security` | local session/access regression |
| `npm run test:a11y` | local axe and keyboard checks |
| `npm run test:responsive` | local viewport checks |
| `npm run test:local` | all 51 scenarios on Chromium (local cases skip unless enabled) |
| `npx playwright test --project=chromium --project=firefox --project=webkit --workers=1 --retries=0` | full 153-test cross-browser matrix (prefer local) |
| `npm run test:headed` / `npm run test:ui` | debug / inspect tests |
| `npm run test:report` | HTML report |
| `npm run report:allure` then `npm run report:open` | Allure report, requires Java |
| `npm run test:list` | list tests without executing |

Optional k6: install from https://grafana.com/docs/k6/latest/set-up/install-k6/ then run in PowerShell with `$env:BASE_URL='http://localhost:8080/parabank/'; $env:ALLOW_LOCAL_TESTS='true'; npm run test:performance`. This is a 1-VU, 5-second local smoke check; no public performance tests. The Postman collection contains only read-only page and OpenAPI/WADL checks.

## Framework design
`pages/` encapsulates selectors/actions. `fixtures/local.ts` creates isolated synthetic accounts and skips local-only tests before setup. `api/BankApi.ts` observes the own-account AJAX endpoint and uses the same browser session for API calls. `config/safety.cjs` guards targets; `unit/` checks the guard. `docs/` contains test plan, cases, defect reports, browser comparison, traceability, and interview guide. CI validates the framework on pushes/PRs; public smoke execution is manual (`workflow_dispatch`).

## Local server helper scripts (Windows PowerShell)
If ParaBank `6.0.0-SNAPSHOT` is deployed to `%USERPROFILE%\tools\apache-tomcat-11.0.29` (bound to `127.0.0.1:8080`):
- `.\scripts\start-parabank.ps1` — starts Tomcat independently via `Win32_Process` and waits for HTTP 200 at `http://localhost:8080/parabank/index.htm`
- `.\scripts\status-parabank.ps1` — verifies listener PID on `127.0.0.1:8080` and HTTP 200 response
- `.\scripts\stop-parabank.ps1` — gracefully shuts down Tomcat and verifies port `8080` release

## Verification status
See [docs/BuildVerification.md](docs/BuildVerification.md), [docs/TestSummary.md](docs/TestSummary.md), [docs/BrowserComparison.md](docs/BrowserComparison.md), and [docs/BugReports.md](docs/BugReports.md):
- `npm run typecheck`: passed (`0` errors); `npm run test:unit`: `6/6` passed; `npm run test:list`: `153` tests discovered (`51` scenarios x 3 projects).
- Public smoke (`npm run test:smoke`, Chromium): `7/7` passed (`28.3s`).
- Cross-browser smoke (`--grep "@smoke"` across Chromium, Firefox, WebKit): `21/21` passed (`35.0s`).
- Local full cross-browser (`http://localhost:8080/parabank/`, `workers=1`, `retries=0`): **153 executed, 135 passed, 18 failed, 0 skipped (88.24% pass rate)**:
  - **Chromium**: `45/51` passed (`6` failed, `68.46s`, `88.24%`)
  - **Firefox**: `45/51` passed (`6` failed, `138.67s`, `88.24%`)
  - **WebKit**: `45/51` passed (`6` failed, `169.76s`, `88.24%`)
  - Zero browser-specific compatibility defects; all 6 failures per browser correspond to verified ParaBank application defects (`DEF-01`, `DEF-03`, `DEF-04`).
- k6 local smoke (`k6 v2.4.0`): `10/10` checks passed, `0.00%` HTTP failures, `p(95)=71.5ms`.
