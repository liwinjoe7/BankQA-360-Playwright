# QualityForge (`QualityForge-Playwright`) — SDET Interview Preparation Guide

## 1. Two-Minute Project Explanation

QualityForge (formerly BankQA 360) is a Docker-free TypeScript Playwright test automation framework I configured, validated, and executed against the ParaBank banking application. Its objective is to demonstrate production-grade QA architecture across UI functional flows, REST API contract validation, session security regression, automated WCAG 2.0/2.1 accessibility checks, responsive viewport verification, cross-browser matrix execution, and bounded k6 performance smoke testing—while enforcing strict safety guards so active mutations and security checks never run against the shared public ParaBank demo.

The framework uses a layered architecture: `config/safety.cjs` and `config/env.ts` validate target URLs and restrict local-only mutations to loopback hosts (`localhost`, `127.0.0.1`, `[::1]`) with `ALLOW_LOCAL_TESTS=true`. `pages/` implements six Page Object Model classes (`LoginPage`, `RegisterPage`, `AccountsPage`, `TransferPage`, `BillPayPage`, `LoanPage`) that encapsulate selectors and user actions. `utils/dataFactory.ts` generates isolated UUID-based synthetic customers (trimmed to fit ParaBank's `VARCHAR(20)` database constraint), and `utils/money.ts` converts currency strings into integer cents (`cents()`) to avoid IEEE-754 floating-point drift during transfer assertions.

`fixtures/local.ts` extends Playwright's `test` with an auto-skip guard (`localOnly`) and per-test synthetic customer registration (`user`), ensuring zero ordering dependencies across all 51 authored scenarios (44 local-only + 7 public-safe smoke tests). `api/BankApi.ts` intercepts the UI's own `/services_proxy/bank/customers/{id}/accounts` AJAX call and reuses the browser context's authenticated `APIRequestContext` to validate HTTP status, JSON schema, customer ownership, and UI-to-API data parity.

After standing up a local ParaBank `6.0.0-SNAPSHOT` instance on Apache Tomcat `11.0.29` (bound to `127.0.0.1:8080`) with Java `22.0.2` and HSQLDB `2.7.4`, I executed all 51 scenarios across **Chromium, Firefox, and WebKit** (`153` total executions): **135 passed and 18 failed (`88.24%` pass rate, zero browser-specific compatibility issues)**, where every failure uncovered a genuine ParaBank defect (`DEF-01` transfer form error handling, `DEF-03` WCAG A/AA violations via axe-core, and `DEF-04` fixed-width mobile/tablet overflow), alongside a separate password-length error-attribution bug (`DEF-02`). All results are published in per-browser Playwright HTML/JSON/JUnit reports and a consolidated 153-test Allure report, with GitHub Actions CI (`qa.yml`) enforcing `typecheck`, unit tests, and test discovery on every push.

---

## 2. Five-Minute Live Demonstration Workflow

1. **Safety Guard & Unit Tests (0:00–0:45)**: Open `config/safety.cjs` and `unit/safety.test.cjs`, then run `npm run test:unit` (6/6 pass) and `npm run typecheck` (0 errors) to prove target guard enforcement before any browser launches.
2. **Framework Architecture & Fixtures (0:45–1:45)**: Walk through `fixtures/local.ts`, `pages/AccountsPage.ts`, `utils/dataFactory.ts`, and `utils/money.ts` to show isolated synthetic user provisioning and integer-cent accounting.
3. **Local Environment Check & Live Execution (1:45–3:00)**: Run `.\scripts\status-parabank.ps1` to show local Tomcat (`127.0.0.1:8080`) health, then run `npm run test:api` (6/6 pass) or `npx playwright test tests/functional/transfer.spec.ts --project=chromium` to demonstrate live UI+API parity and real defect detection (`TR-04`/`TR-05`).
4. **Reports & Defect Triage (3:00–4:15)**: Open `reports/html/index.html` (`npm run test:report`) and `reports/allure-report/index.html` (`npm run report:allure`), and walk through `docs/BugReports.md` (`DEF-01`–`DEF-04`) and `docs/RTM.csv`.
5. **CI/CD & Performance (4:15–5:00)**: Show `.github/workflows/qa.yml` (push/PR framework gates vs manual `workflow_dispatch` public smoke) and `performance/smoke.js` k6 threshold results.

---

## 3. Core Framework & QA Concepts

- **Project Objective**: Provide a reproducible, interview-ready SDET portfolio covering functional, API, security, accessibility, responsive, and performance testing for a stateful banking web app without Docker or external test data pollution.
- **Framework Architecture**: Clear separation across `config/` (target safety & env), `pages/` (POM), `fixtures/` (lifecycle & isolation), `api/` (observed REST client), `utils/` (synthetic data & integer-cent math), `tests/` (domain specs), `unit/` (Node native test runner), `performance/` (k6), `postman/` (read-only API checks), `scripts/` (Windows Tomcat lifecycle), `.github/workflows/` (CI), and `docs/` (QA governance).
- **Page Object Model (POM)**: Six classes in `pages/` (`LoginPage`, `RegisterPage`, `AccountsPage`, `TransferPage`, `BillPayPage`, `LoanPage`) expose domain methods (`register()`, `create()`, `balance()`, `submit()`, `confirm()`) so spec files remain readable and locator updates stay localized.
- **Data-Driven Testing**: Loop-based parameterized specs in `auth.spec.ts` (`AU-05`–`AU-08` required fields), `accounts.spec.ts` (`AC-03`–`AC-04` checking/savings), `transfer.spec.ts` (`TR-01`–`TR-03` valid amounts, `TR-04`–`TR-05` invalid inputs), `session.spec.ts` (`SE-01`–`SE-03` protected routes), `a11y.spec.ts` (`AX-01`–`AX-02`), and `layout.spec.ts` (`RS-01`–`RS-03` viewports).
- **Playwright Fixtures**: `fixtures/local.ts` defines `localOnly` (`{ auto: true }` to skip local tests unless `env.localEnabled`), `user` (registers a fresh `customer()`), `accounts` (opens `AccountsPage`), and `login` (`LoginPage`).
- **API Testing**: `api/BankApi.ts` captures the live `/services_proxy/bank/customers/{id}/accounts` response via `page.waitForResponse()`, validates origin and path against `env.baseURL`, and executes authenticated `GET` calls via `page.context().request` to verify status `200`, `application/json`, schema (`assertAccount`), uniqueness, ownership, and UI parity.
- **Smoke and Regression Testing**: `@smoke` (`tests/smoke/public.spec.ts`, 7 read-only public-safe tests) verifies availability and login/registration rendering; `@regression` (44 local tests) validates stateful banking workflows and non-functional quality gates.
- **Security Testing**: `tests/security/session.spec.ts` validates unauthenticated access denial (`overview.htm`, `transfer.htm`, `billpay.htm`), session invalidation on logout (`SE-04`), and cross-context session isolation (`SE-05`) only on loopback targets.
- **Test Isolation**: Every local test uses a fresh `browserContext`, a fresh UUID-generated synthetic customer (`qa_<12 hex>`), `workers: 1`, and `retries: 0` to prevent shared-state collisions and hidden flakiness.
- **Failure Handling**: With `RECORD_LOCAL_EVIDENCE=false`, traces/screenshots are suppressed on local runs to prevent synthetic credential persistence, while `error-context.md` and sanitized `axe-findings` JSON are captured for triage. Failed tests are triaged against JSP/Java source rather than weakening assertions.
- **Allure Reporting**: Configured in `playwright.config.ts` (`['allure-playwright', { resultsDir: 'reports/allure-results' }]`) and generated into `reports/allure-report` via `allure-commandline` (`npm run report:allure`).
- **GitHub Actions**: `.github/workflows/qa.yml` runs `npm ci`, `typecheck`, `test:unit`, and `test:list` on every push/PR with `contents: read`, while `public-smoke` is gated behind `workflow_dispatch` to respect public demo limits.
- **Requirement Traceability Matrix (RTM)**: `docs/RTM.csv` maps all 9 requirement groups (`AC`, `API`, `AU`, `AX`, `BL`, `LN`, `RS`, `SE`, `SM`, `TR`) to all 51 test IDs, spec files, and observed execution outcomes.
- **Defect Life Cycle**: Documented in `docs/BugReports.md` with reproducible steps, expected vs actual behavior, severity vs priority, source-level root cause, sanitized evidence, status, and retest outcome.

---

## 4. 30 Technical Interview Questions & Answers (Codebase-Grounded)

1. **Q: How does `BankQA 360` prevent someone from accidentally running destructive or security tests against the public ParaBank site?**
   A: `config/safety.cjs` (`target()`) parses `BASE_URL` and only sets `localEnabled: true` when `ALLOW_LOCAL_TESTS === 'true'` AND the hostname is strictly `localhost`, `127.0.0.1`, or `[::1]`. It throws on non-HTTP(S) protocols, URL credentials, query/hash params, arbitrary external hosts, or `allow=true` on the public demo. `fixtures/local.ts` reads `env.localEnabled` in an `{ auto: true }` `localOnly` fixture and calls `base.skip(...)` before any `user` fixture runs.

2. **Q: Why is `config/safety.cjs` written in CommonJS instead of TypeScript?**
   A: So Node's built-in `node --test` runner (`unit/safety.test.cjs`) can execute all 6 safety guard unit tests directly with zero build step or external test runner dependencies, while `config/safety.d.cts` provides TypeScript type declarations for `config/env.ts`.

3. **Q: Why does `playwright.config.ts` set `workers: 1` and `retries: 0`?**
   A: ParaBank mutations modify an embedded HSQLDB state (`Sequence` table and account balances) and public demo tests share one hosted instance. `workers: 1` prevents concurrent write contention, and `retries: 0` prevents masking flaky timing issues or duplicating financial transactions on retry.

4. **Q: How do you avoid floating-point rounding bugs when asserting transfer balances?**
   A: `utils/money.ts` exports `cents(value)`, which strips `$` and `,`, validates `/^-?\d+(\.\d{1,2})?$/`, and converts dollar strings into integer cents (`Number(whole) * 100 + Number(fraction.padEnd(2, '0'))`) with `Number.isSafeInteger()` checks. `tests/functional/transfer.spec.ts` asserts `beforeFrom - delta` and `beforeTo + delta` in integer cents.

5. **Q: Why does `TR-01`–`TR-03` use `expect.poll(() => accounts.balance(from))` after opening `Accounts Overview`?**
   A: ParaBank's `overview.htm` populates `#accountTable` asynchronously via an AJAX call after navigation. `expect.poll()` safely retries reading the DOM balance until the AJAX-populated row reflects the updated balance without using `waitForTimeout()`.

6. **Q: How does `RegisterPage` generate unique test users, and what bug did you uncover with it?**
   A: `utils/dataFactory.ts` uses `node:crypto` `randomUUID()` to generate unique `qa_<suffix>` usernames and `Test!<suffix>A9` passwords. Originally `suffix` was 14 chars, making the password 21 chars—which exceeded `Customer.password VARCHAR(20)` in `create.sql` and triggered `DataIntegrityViolationException`, misleadingly logged by `RegisterCustomerController.java` as `"This username already exists."` (`DEF-02`). Shortening `suffix` to 12 chars keeps passwords at 19 chars while preserving 48 bits of randomness.

7. **Q: Explain how `fixtures/local.ts` enforces test isolation.**
   A: Each test receives a fresh Playwright `page` (new `BrowserContext`), and the `user` fixture registers a brand-new synthetic customer via `RegisterPage.register(customer())`. No test shares credentials or relies on another test's created accounts.

8. **Q: How does `BankApi.ts` obtain the authenticated customer ID and endpoint URL?**
   A: `BankApi.fromOverview(page)` sets up `page.waitForResponse(...)` matching `GET /services_proxy/bank/customers/\d+/accounts`, clicks `Accounts Overview`, verifies `response.ok()`, and constructs `BankApi` with `page.context().request` and the observed URL.

9. **Q: What security checks exist inside `BankApi`'s constructor?**
   A: It parses `accountsURL`, checks `env.localEnabled`, verifies `url.origin === new URL(env.baseURL).origin`, and validates the pathname regex `/\/services_proxy\/bank\/customers\/\d+\/accounts$/`. It throws if someone tries to point it at an arbitrary URL or foreign endpoint.

10. **Q: How does `BankApi` share authentication with the browser?**
    A: It uses `page.context().request` (`APIRequestContext` bound to the browser context's cookie jar, e.g. `JSESSIONID`), with `maxRedirects: 0` so unauthenticated redirects cannot silently pass as `200 OK`.

11. **Q: What schema validation does `assertAccount` in `api/BankApi.ts` perform?**
    A: It uses a TypeScript `asserts value is Account` assertion function verifying `id` (number), `customerId` (number), `type` (string), `balance` (number), and `Number.isFinite(balance)`.

12. **Q: Why did `API-04` compare `data.map(x => String(x.id)).sort()` against `AccountsPage.ids()`?**
    A: To verify UI-to-API consistency: every account returned by the backend REST proxy is rendered in `#accountTable`, with no missing, extra, or mismatched IDs.

13. **Q: How does `tests/security/session.spec.ts` test session isolation (`SE-05`)?**
    A: While `user` is logged into the primary `page` context, `SE-05` opens an independent `browser.newContext()`, navigates directly to `overview.htm`, and asserts the login username input is visible and `#accountTable` is hidden.

14. **Q: Why does `SE-01`–`SE-03` check both `loginPanel` visibility and private selector hidden state?**
    A: Checking only that `#accountTable` is hidden could pass on a 500 error page; asserting `#loginPanel input[name="username"]` is visible proves the app redirected/gated the user to authentication rather than crashing.

15. **Q: Why did `TR-04` and `TR-05` fail, and why did you keep them failing?**
    A: In ParaBank's `transfer.jsp`, `#transferForm` submits AJAX without client validation and `showError(xhr)` hides `#showForm` (including `#amount.errors`) to show a generic `#showError` `"An internal error has occurred"`. Keeping `TR-04`/`TR-05` failing documents genuine product defect `DEF-01` rather than weakening assertions to turn red tests green.

16. **Q: What did `@axe-core/playwright` (`AX-01`, `AX-02`) find on ParaBank?**
    A: Both `index.htm` and `register.htm` violated 5 WCAG 2.0/2.1 A/AA rules: `html-has-lang`, `image-alt`, `link-name`, `label` (all login and registration inputs lack programmatic labels), and `color-contrast`. `AX-03` (keyboard Tab navigation) passed.

17. **Q: Why does automated axe-core testing not guarantee full WCAG compliance?**
    A: Automated engines typically detect ~30–50% of WCAG issues (missing labels, contrast, alt attributes); manual screen-reader testing, logical reading order, meaningful link context, and full keyboard trap checks (`AX-03` only checks username -> password Tab) are still required.

18. **Q: Why did `RS-01` (390px) and `RS-02` (768px) fail in `tests/responsive/layout.spec.ts`?**
    A: ParaBank uses a fixed-width CSS layout where `document.documentElement.scrollWidth` evaluates to `876px` regardless of narrower viewports, causing horizontal overflow on mobile and tablet widths (`DEF-04`).

19. **Q: How does `playwright.config.ts` protect synthetic credentials in test artifacts?**
    A: `recordEvidence` in `config/env.ts` is `false` unless both `env.localEnabled` and `RECORD_LOCAL_EVIDENCE === 'true'`. In `playwright.config.ts`, `trace` and `screenshot` are set to `'off'` when `env.localEnabled && !recordEvidence`, preventing synthetic passwords from being captured in local traces.

20. **Q: Why are `reports/*` and `.env` listed in `.gitignore` while `.env.example` and `reports/README.md` are kept?**
    A: `.gitignore` prevents committing local environment overrides, generated reports, or accidental artifacts containing credentials (`!.env.example` and `!reports/README.md` preserve the template and folder placeholder).

21. **Q: What is the difference between `AccountsPage.create()` waiting on `#fromAccountId option` vs `waitForTimeout()`?**
    A: `await expect(this.page.locator('#fromAccountId option').first()).toHaveCount(1)` auto-waits deterministically for the AJAX account dropdown to populate before clicking `Open New Account`, avoiding brittle arbitrary sleeps.

22. **Q: Why does `BillPayPage.submit()` match both `input[type="button"]` and `input[type="submit"]`?**
    A: Different ParaBank versions/JSP pages use `input[type="button"]` or `input[type="submit"]` for form triggers; the combined CSS selector maintains compatibility across ParaBank revisions.

23. **Q: What does `performance/smoke.js` enforce before running k6?**
    A: It checks `__ENV.ALLOW_LOCAL_TESTS === 'true'` and validates `__ENV.BASE_URL` against `/^http:\/\/(localhost|127\.0\.0\.1):\d+\/parabank\/$/`, throwing immediately if pointed at the public demo. Its thresholds require `http_req_failed rate==0`, `p(95)<2000ms`, and `checks rate==1`.

24. **Q: Why is `public-smoke` in `.github/workflows/qa.yml` restricted to `workflow_dispatch`?**
    A: Running live browser tests against `parabank.parasoft.com` on every push/PR would create unnecessary traffic and build flakiness from external demo availability. `framework` job validates `npm ci`, `typecheck`, `test:unit`, and `test:list` on every push/PR instead.

25. **Q: What did `mvn clean install` reveal when building ParaBank locally, and how did you handle it?**
    A: 235 of 236 ParaBank Surefire tests errored with `BindException` on HSQLDB test port `9012` (occupied on the host by `ArmourySocketServer`, PID 18924). We documented this (`ENV-01`), packaged `parabank.war` with `mvn -DskipTests package`, and explicitly noted that `-DskipTests` is not a substitute for passing Java unit tests.

26. **Q: How did you restrict local Apache Tomcat to loopback-only access?**
    A: In `conf/server.xml`, the HTTP connector specifies `address="127.0.0.1"` on port `8080`, and a `RemoteAddrValve` restricts allowed client IPs to `127\.\d+\.\d+\.\d+|::1|0:0:0:0:0:0:0:1`.

27. **Q: What reporters are configured in `playwright.config.ts` and what purpose does each serve?**
    A: `list` (console feedback), `html` (`reports/html` interactive drill-down), `json` (`reports/results.json` machine-readable metrics), `junit` (`reports/junit.xml` CI test integration), and `allure-playwright` (`reports/allure-results` -> `reports/allure-report` executive dashboard & trend view).

28. **Q: Distinguish Severity vs Priority using `DEF-01` and `DEF-03`.**
    A: `DEF-01` (blank transfer crashes form into generic internal error) is High Severity and `P0` Priority because it blocks error recovery on a core financial flow. `DEF-03` (missing form labels / contrast) is High Severity for assistive tech users, prioritized `P2` in this scope alongside functional/security gates.

29. **Q: How do you handle `test:list` returning 153 tests when there are 51 scenarios?**
    A: `playwright.config.ts` defines 3 browser projects (`chromium`, `firefox`, `webkit`), so `51 * 3 = 153` project-level test entries. In local execution (`D:\ms-playwright`), all 153 tests executed (`45/51` passed on Chromium in `68.46s`, `45/51` passed on Firefox in `138.67s`, `45/51` passed on WebKit in `169.76s` — `135/153` overall, `88.24%`, zero browser-specific compatibility defects).

30. **Q: What does `postman/BankQA.postman_collection.json` test, and why doesn't it mutate accounts?**
    A: It executes read-only `GET` checks against `index.htm`, `register.htm`, `services.htm`, `services/bank/openapi.json`, and `services/bank?_wadl&_type=xml` so it remains safe against both public and local targets, while stateful authenticated API contract testing lives in `tests/api/accounts.spec.ts`.
