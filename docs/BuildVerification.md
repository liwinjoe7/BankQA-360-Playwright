# Build and environment verification

- **Verification date**: 2026-12-05
- **Runtime environment**: Windows 11 (`amd64`), Node.js `v24.11.1`, npm `11.12.1`, Java JDK `22.0.2` (`C:\Program Files\Java\jdk-22`), Apache Maven `3.9.16`, Apache Tomcat `11.0.29`, Grafana `k6 v2.4.0`.
- **Dependencies & lockfile**: `npm install` completed with 16 packages installed, 0 vulnerabilities, and `package-lock.json` generated.
- **TypeScript semantic check (`npm run typecheck`)**: **Passed** (`tsc --noEmit`, 0 errors).
- **Framework safety unit tests (`npm run test:unit`)**: **6 passed, 0 failed** (`130.97ms`).
- **Playwright test discovery (`npm run test:list`)**: **153 tests discovered** in 9 spec files (51 authored scenarios across `chromium`, `firefox`, `webkit`).
- **Playwright browsers**: Chromium `159.0.8154.6` (`playwright chromium v1255`) installed and verified. Firefox (`firefox-1572`) and WebKit failed to install on `C:` due to `ENOSPC: no space left on device` (`245.6 MB` free on `C:`).
- **Local ParaBank build & deployment**:
  - Official `parasoft/parabank` (`6.0.0-SNAPSHOT`) cloned to `C:\Users\snows\parabank-local`.
  - Upstream `mvn clean install` failed on Surefire tests (236 tests: 1 passed, 235 errors) because `src/test/resources/test-context.xml` binds HSQLDB to port `9012`, which is occupied on this host by `ArmourySocketServer` (PID `18924`), causing `java.net.BindException` and `EOFException`.
  - `parabank-6.0.0-SNAPSHOT.war` was packaged with `mvn -DskipTests package` (not treated as unit test verification) and deployed as `parabank.war` to Tomcat `11.0.29` bound strictly to `127.0.0.1:8080` (`RemoteAddrValve` restricted to loopback).
  - Tomcat startup and HSQLDB (`2.7.4`, port `9001`) initialization completed cleanly with HTTP 200 at `http://localhost:8080/parabank/index.htm`.
- **Execution verification**:
  - Public smoke (`npm run test:smoke`, Chromium): **7 passed, 0 failed** (`28.3s`).
  - Local full Chromium (`npm run test:local`): **51 executed, 45 passed, 6 failed, 0 skipped** (`68.5s`). All 6 failures are documented in `docs/BugReports.md`.
  - k6 local smoke (`npm run test:performance`): **10/10 checks passed**, `0.00%` HTTP failures, `p(95)=71.5ms`.
  - Reports generated: `reports/html/index.html`, `reports/results.json`, `reports/junit.xml`, and `reports/allure-report/index.html` (`npm run report:allure`).
