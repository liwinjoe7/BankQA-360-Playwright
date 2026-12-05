# BankQA 360 | Enterprise Banking Test Automation
A Docker-free QA / SDET portfolio project for **ParaBank**. Original TypeScript implementation inspired by the reference Playwright/SauceDemo repository; no copied application source. No separate frontend or backend, no real banking data.

## Quick start (Windows PowerShell)
Install Node.js 22+ from https://nodejs.org/ and extract this folder. In PowerShell:
```powershell
npm install
npx playwright install chromium
Copy-Item .env.example .env
npm run typecheck
npm run test:unit
npm run test:smoke
npm run test:report
```
`npm install` generates package-lock.json; commit that generated file and use `npm ci` thereafter. The delivered archive intentionally has no invented lockfile. Do not use `npm ci` until the lock exists. Dependency ranges are compatible-intended and require installation verification.

## Public vs local mode
Default `.env` points to the official ParaBank public demo. Only read-only navigation smoke tests run; local suites skip automatically. Follow demo usage rules; do not run repeated or parallel public tests. Public tests can fail if the demo is unavailable.

For full functionality install ParaBank natively using its own instructions: https://github.com/parasoft/parabank (Java/Maven and supported deployment method; exact requirements depend on revision). Start a disposable instance bound to loopback and confirm the homepage opens. In `.env` set:
```
BASE_URL=http://localhost:8080/parabank/
ALLOW_LOCAL_TESTS=true
RECORD_LOCAL_EVIDENCE=false
```
Adjust port/path to match your local installation. Use only a local instance you own and authorize. The target guard rejects arbitrary external hosts; it is not a network sandbox. Do not configure a redirect or proxy to external services. No shared database reset; synthetic users accumulate in the local DB. Keep local evidence off unless you accept possible synthetic credentials in artifacts.

## Commands
| Command | Purpose |
|---|---|
| `npm run test:smoke` | 7 public-safe smoke tests, Chromium |
| `npm run test:regression` | local regression cases |
| `npm run test:api` | authenticated own-account API checks |
| `npm run test:security` | local session/access regression |
| `npm run test:a11y` | local axe and keyboard checks |
| `npm run test:responsive` | local viewport checks |
| `npm run test:local` | all cases on Chromium (local cases skip unless enabled) |
| `npm run install:all-browsers` then `npm run test:all` | cross-browser matrix (prefer local) |
| `npm run test:headed` / `npm run test:ui` | debug / inspect tests |
| `npm run test:report` | HTML report |
| `npm run report:allure` then `npm run report:open` | Allure report, requires Java |
| `npm run test:list` | list tests without executing |

Optional k6: install from https://grafana.com/docs/k6/latest/set-up/install-k6/ then run in PowerShell with `$env:BASE_URL='http://localhost:8080/parabank/'; $env:ALLOW_LOCAL_TESTS='true'; npm run test:performance`. k6 does not read the .env automatically. This is a 1-VU, 5-second local smoke check. No public performance tests. Postman collection contains only read-only page checks.

## Framework design
`pages/` encapsulates selectors/actions. `fixtures/local.ts` creates isolated synthetic accounts and skips local-only tests before setup. `api/BankApi.ts` observes the own-account AJAX endpoint and uses the same browser session for API calls. `config/safety.cjs` guards targets; `unit/` checks the guard. `docs/` contains test plan, cases, traceability and interview guide. CI validates the framework on pushes/PRs; public smoke execution is manual, not scheduled. For full local integration CI, provision an authorized local ParaBank instance yourself (not bundled).

## Sources and scope
- Reference: https://github.com/Lokesh-0210/Playwright-Automation
- Target: https://github.com/parasoft/parabank and https://parabank.parasoft.com/parabank/index.htm
- Playwright: https://playwright.dev/docs/intro
- Selectors and endpoint patterns were reviewed against ParaBank JSP source; deployed versions may differ. Accessibility/viewport/business-rule assertions can expose real deficiencies. Investigate actual failures rather than weakening tests.

## Local server helper scripts (Windows PowerShell)
If ParaBank `6.0.0-SNAPSHOT` is deployed to `%USERPROFILE%\tools\apache-tomcat-11.0.29` (bound to `127.0.0.1:8080`):
- `.\scripts\start-parabank.ps1` — starts Tomcat and waits for HTTP 200 at `http://localhost:8080/parabank/index.htm`
- `.\scripts\status-parabank.ps1` — verifies listener PID on `127.0.0.1:8080` and HTTP 200 response
- `.\scripts\stop-parabank.ps1` — gracefully shuts down Tomcat and verifies port `8080` release

## Verification status
See `docs/BuildVerification.md`, `docs/TestSummary.md`, and `docs/BugReports.md` for full execution results:
- `npm run typecheck`: passed (`0` errors); `npm run test:unit`: `6/6` passed; `npm run test:list`: `153` tests discovered (`51` scenarios x 3 projects).
- Public smoke (`npm run test:smoke`, Chromium): `7/7` passed (`28.3s`).
- Local Chromium (`npm run test:local`, `http://localhost:8080/parabank/`): `51` executed, `45` passed, `6` failed (`68.5s`) — all 6 failures are documented ParaBank defects (`DEF-01` transfer validation, `DEF-03` WCAG A/AA, `DEF-04` responsive overflow).
- k6 local smoke (`k6 v2.4.0`): `10/10` checks passed, `0.00%` HTTP failures, `p(95)=71.5ms`.
- Cross-browser (`firefox`, `webkit`): pending/blocked on current host due to `C:` drive disk space (`ENOSPC`).
