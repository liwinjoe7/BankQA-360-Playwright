# Build and environment verification — QualityForge (`QualityForge-Playwright`)

- **Verification date**: 2026-12-05
- **Runtime environment**: Windows 11 (`amd64`), Node.js `v24.11.1`, npm `11.12.1`, Java JDK `22.0.2` (`C:\Program Files\Java\jdk-22`), Apache Maven `3.9.16`, Apache Tomcat `11.0.29`, Grafana `k6 v2.4.0`.
- **Dependencies & lockfile**: `npm install` completed with 16 packages installed, 0 vulnerabilities, and `package-lock.json` generated.
- **TypeScript semantic check (`npm run typecheck`)**: **Passed** (`tsc --noEmit`, 0 errors).
- **Framework safety unit tests (`npm run test:unit`)**: **6 passed, 0 failed**.
- **Playwright test discovery (`npm run test:list`)**: **153 tests discovered** in 9 spec files (51 authored scenarios across `chromium`, `firefox`, `webkit`).
- **Playwright browsers (`D:\ms-playwright`)**:
  - Chromium `159.0.8154.6` (`chromium-1255`)
  - Firefox `159.0` (`firefox-1572`)
  - WebKit `27.2` (`webkit-2388`)
  *(Relocated browser storage from `C:` to `D:\ms-playwright` with `TEMP`/`TMP=D:\playwright-temp` to resolve `C:` drive `ENOSPC`.)*
- **Local ParaBank build & deployment**:
  - Official `parasoft/parabank` (`6.0.0-SNAPSHOT`) cloned to `C:\Users\snows\parabank-local`.
  - Upstream `mvn clean install` failed on Surefire tests (`236` tests: `1` passed, `235` errors) because `src/test/resources/test-context.xml` binds HSQLDB to port `9012`, occupied on this host by `ArmourySocketServer` (PID `18924`).
  - `parabank-6.0.0-SNAPSHOT.war` packaged via `mvn -DskipTests package` (not treated as unit test verification) and deployed as `parabank.war` to Tomcat `11.0.29` bound strictly to `127.0.0.1:8080` (`RemoteAddrValve` restricted to loopback).
  - `scripts/start-parabank.ps1` updated to spawn Tomcat independently via `Win32_Process` (`Create`), verified via `scripts/status-parabank.ps1` (`HTTP 200` at `http://localhost:8080/parabank/index.htm`).
- **Execution verification**:
  - Public smoke (`npm run test:smoke`, Chromium): **7 passed, 0 failed** (`28.3s`).
  - Cross-browser smoke (`--grep "@smoke"`, Chromium/Firefox/WebKit): **21 passed, 0 failed** (`35.0s`).
  - Full cross-browser local matrix (`workers: 1`, `retries: 0`): **153 executed, 135 passed, 18 failed, 0 skipped (88.24% pass rate)** — Chromium `45/51` (`68.46s`), Firefox `45/51` (`138.67s`), WebKit `45/51` (`169.76s`). All failures are documented ParaBank defects (`DEF-01`, `DEF-03`, `DEF-04`).
  - k6 local smoke (`npm run test:performance`): **10/10 checks passed**, `0.00%` HTTP failures, `p(95)=71.5ms`.
  - Reports generated: per-browser HTML/JSON/JUnit under `reports/browsers/{chromium,firefox,webkit}/`, plus consolidated 153-test Allure report at `reports/allure-report/index.html`.
