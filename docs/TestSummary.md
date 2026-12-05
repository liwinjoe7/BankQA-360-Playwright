# Test execution summary — QualityForge (`QualityForge-Playwright`)

## 1. Framework & Unit Verification (2026-12-05)
- **TypeScript semantic check (`npm run typecheck`)**: Passed (`tsc --noEmit`, 0 diagnostics).
- **Framework safety unit tests (`npm run test:unit`)**: **6 passed, 0 failed**.
- **Playwright discovery (`npm run test:list`)**: **153 tests discovered** across 9 files (51 scenarios x 3 browser projects: `chromium`, `firefox`, `webkit`).

## 2. Public Demo Smoke Run (`https://parabank.parasoft.com/parabank/`)
- **Date**: 2026-12-05
- **Target**: `https://parabank.parasoft.com/parabank/` (`ALLOW_LOCAL_TESTS=false`)
- **Browser**: Chromium `159.0.8154.6`
- **Command**: `npm run test:smoke`
- **Results**: **7 executed, 7 passed, 0 failed, 0 skipped** (`SM-01`–`SM-07`, `28.3s`).

## 3. Cross-Browser Smoke Verification (`http://localhost:8080/parabank/`)
- **Command**: `npx playwright test --grep "@smoke" --project=chromium --project=firefox --project=webkit --workers=1 --retries=0 --global-timeout=180000`
- **Results**: **21 executed, 21 passed, 0 failed, 0 skipped** (`7/7` Chromium, `7/7` Firefox, `7/7` WebKit) in `35.0s`.

## 4. Full Cross-Browser Execution (`http://localhost:8080/parabank/`)
- **Date**: 2026-12-05
- **Target**: `http://localhost:8080/parabank/` (`ALLOW_LOCAL_TESTS=true`, `RECORD_LOCAL_EVIDENCE=false`)
- **Application**: ParaBank `6.0.0-SNAPSHOT` (`parasoft/parabank`) on Apache Tomcat `11.0.29` (bound to `127.0.0.1:8080`), Java `22.0.2`, HSQLDB `2.7.4` (port `9001`)
- **Execution settings**: `workers: 1`, `retries: 0`, `global-timeout: 600000ms` per browser, binaries at `D:\ms-playwright`

| Browser | Executed | Passed | Failed | Skipped | Pass Rate | Duration |
|---|---:|---:|---:|---:|---:|---:|
| Chromium (`159.0.8154.6`) | 51 | 45 | 6 | 0 | 88.24% | 68.46s |
| Firefox (`159.0`) | 51 | 45 | 6 | 0 | 88.24% | 138.67s |
| WebKit (`27.2`) | 51 | 45 | 6 | 0 | 88.24% | 169.76s |
| **Total (All 3 Browsers)** | **153** | **135** | **18** | **0** | **88.24%** | **376.89s** |

### Suite Breakdown (Identical Across Chromium, Firefox, and WebKit)
| Suite | Scenarios | Passed / Browser | Failed / Browser | Skipped | Notes |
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

## 5. Bounded Local Performance Smoke (`performance/smoke.js`)
- **Tool**: `k6 v2.4.0` (`1 VU`, `5s`, `http://localhost:8080/parabank/index.htm`)
- **Results**: `5` HTTP requests (`0.97 req/s`), `http_req_failed: 0.00%` (0/5), `http_req_duration: avg=30.44ms, med=10.15ms, p(95)=71.5ms` (threshold `<2000ms`), `checks: 100.00%` (10/10 passed).

## 6. Upstream ParaBank Java Unit Tests (`mvn clean install`)
- **Status**: Failed/blocked by host port conflict (`236` run, `1` passed `OrderTest`, `235` errors due to `BindException` on HSQLDB test port `9012`, occupied on host by `ArmourySocketServer` PID `18924`). WAR packaged with `mvn -DskipTests package`; not counted as application unit test pass.

## 7. Report Locations
- Consolidated Allure report (153 executions): `reports/allure-report/index.html` (raw `reports/allure-results/`)
- Chromium reports: `reports/browsers/chromium/html/index.html`, `reports/browsers/chromium/results.json`, `reports/browsers/chromium/junit.xml` (archived original also at `reports/archive/chromium-2026-12-05/`)
- Firefox reports: `reports/browsers/firefox/html/index.html`, `reports/browsers/firefox/results.json`, `reports/browsers/firefox/junit.xml`
- WebKit reports: `reports/browsers/webkit/html/index.html`, `reports/browsers/webkit/results.json`, `reports/browsers/webkit/junit.xml`
- Browser comparison summary: `docs/BrowserComparison.md` & `reports/browser-comparison.json`
