# Test execution summary

## 1. Framework & Unit Verification (2026-12-05)
- **TypeScript semantic check (`npm run typecheck`)**: Passed (`tsc --noEmit`, 0 diagnostics).
- **Framework safety unit tests (`npm run test:unit`)**: **6 passed, 0 failed** (`130.97ms`).
- **Playwright discovery (`npm run test:list`)**: **153 tests discovered** across 9 files (51 scenarios x 3 browser projects: `chromium`, `firefox`, `webkit`).

## 2. Public Demo Smoke Run (`https://parabank.parasoft.com/parabank/`)
- **Date**: 2026-12-05
- **Target**: `https://parabank.parasoft.com/parabank/` (`ALLOW_LOCAL_TESTS=false`)
- **Browser**: Chromium `159.0.8154.6` (`playwright chromium v1255`)
- **Command**: `npm run test:smoke`
- **Results**: **7 executed, 7 passed, 0 failed, 0 skipped** (`SM-01`–`SM-07`)
- **Duration**: `28.3s`

## 3. Authorized Local Full Chromium Run (`http://localhost:8080/parabank/`)
- **Date**: 2026-12-05
- **Target**: `http://localhost:8080/parabank/` (`ALLOW_LOCAL_TESTS=true`, `RECORD_LOCAL_EVIDENCE=false`)
- **Application**: ParaBank `6.0.0-SNAPSHOT` (`parasoft/parabank`) on Apache Tomcat `11.0.29` (bound to `127.0.0.1:8080`), Java `22.0.2`, HSQLDB `2.7.4` (port `9001`)
- **Browser**: Chromium `159.0.8154.6` (`workers: 1`, `retries: 0`)
- **Command**: `npm run test:local`
- **Results**: **51 executed, 45 passed, 6 failed, 0 skipped**
- **Duration**: `68.5s` (`68464ms` in `reports/results.json`; Allure `66326ms`)

### Suite Breakdown (Local Chromium)
| Suite | Executed | Passed | Failed | Skipped | Notes |
|---|---:|---:|---:|---:|---|
| Smoke (`tests/smoke/public.spec.ts`) | 7 | 7 | 0 | 0 | `SM-01`–`SM-07` passed |
| Auth (`tests/functional/auth.spec.ts`) | 10 | 10 | 0 | 0 | `AU-01`–`AU-10` passed after `dataFactory.ts` password length fix |
| Accounts (`tests/functional/accounts.spec.ts`) | 7 | 7 | 0 | 0 | `AC-01`–`AC-07` passed |
| Transfer (`tests/functional/transfer.spec.ts`) | 5 | 3 | 2 | 0 | `TR-01`–`TR-03` passed; `TR-04`, `TR-05` failed (`DEF-01`) |
| Bill Pay & Loan (`tests/functional/bill-loan.spec.ts`) | 5 | 5 | 0 | 0 | `BL-01`–`BL-03`, `LN-01`–`LN-02` passed |
| API (`tests/api/accounts.spec.ts`) | 6 | 6 | 0 | 0 | `API-01`–`API-06` passed |
| Security (`tests/security/session.spec.ts`) | 5 | 5 | 0 | 0 | `SE-01`–`SE-05` passed |
| Accessibility (`tests/accessibility/a11y.spec.ts`) | 3 | 1 | 2 | 0 | `AX-03` passed; `AX-01`, `AX-02` failed (`DEF-03`) |
| Responsive (`tests/responsive/layout.spec.ts`) | 3 | 1 | 2 | 0 | `RS-03` passed; `RS-01`, `RS-02` failed (`DEF-04`) |
| **Total** | **51** | **45** | **6** | **0** | All 6 failures triaged as genuine ParaBank defects |

## 4. Bounded Local Performance Smoke (`performance/smoke.js`)
- **Tool**: `k6 v2.4.0` (`1 VU`, `5s`, `http://localhost:8080/parabank/index.htm`)
- **Results**: `5` HTTP requests (`0.97 req/s`), `http_req_failed: 0.00%` (0/5), `http_req_duration: avg=30.44ms, med=10.15ms, p(95)=71.5ms` (threshold `<2000ms`), `checks: 100.00%` (10/10 passed).

## 5. Blocked / Pending Scope
- **Cross-browser (`firefox`, `webkit`)**: **Blocked** by host `C:` drive disk space (`ENOSPC: no space left on device` during `npx playwright install firefox webkit`; `245.6 MB` free on `C:`, while `D:` has `150.49 GB` free). Setting `PLAYWRIGHT_BROWSERS_PATH=D:\ms-playwright` unblocks browser downloads.
- **ParaBank upstream Java unit tests (`mvn clean install`)**: **Failed/Blocked by host port conflict** — 236 run, 1 passed (`OrderTest`), 235 errors due to `java.net.BindException` on HSQLDB test port `9012` (occupied on host by `ArmourySocketServer`, PID `18924`). WAR packaged via `mvn -DskipTests package`; not counted as application unit test pass.

## 6. Report Locations
- Playwright HTML report: `reports/html/index.html`
- Playwright JSON report: `reports/results.json`
- Playwright JUnit XML: `reports/junit.xml`
- Allure raw results & HTML report: `reports/allure-results/` and `reports/allure-report/index.html`
- Failure error contexts & axe-core attachments: `reports/artifacts/` (local traces/screenshots disabled via `RECORD_LOCAL_EVIDENCE=false`)
