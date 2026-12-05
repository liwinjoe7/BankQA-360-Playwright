# Defect reports — QualityForge (verified against local ParaBank 6.0.0-SNAPSHOT)

All defects below were reproduced and verified against the local ParaBank `6.0.0-SNAPSHOT` deployment (`http://localhost:8080/parabank/`, Apache Tomcat `11.0.29`, Java `22.0.2`) across **Chromium `159.0.8154.6`**, **Firefox `159.0`**, and **WebKit `27.2`** using synthetic test accounts. Test assertions were preserved without weakening. Zero browser-specific compatibility defects were observed.

---

## DEF-01 — Transfer Funds renders generic internal error instead of inline validation on blank or non-numeric amount

- **ID / Summary**: `DEF-01` — Blank or non-numeric transfer amounts bypass inline form validation and display `#showError` ("An internal error has occurred and has been logged.") while hiding `#transferForm`.
- **Environment / Browser / Application Revision**: Local ParaBank `6.0.0-SNAPSHOT` (`http://localhost:8080/parabank/`), Tomcat `11.0.29`, Chromium `159.0.8154.6`, Windows 11.
- **Related Requirement and Test ID**: `TR` (Transfer integrity) — `TR-04`, `TR-05` (`tests/functional/transfer.spec.ts`).
- **Preconditions and Synthetic Test Data**: Logged-in synthetic customer with two owned accounts (`from`, `to`); amount `""` (`TR-04`) or `"abc"` (`TR-05`).
- **Reproduction Steps**:
  1. Navigate to `Transfer Funds` (`transfer.htm`).
  2. Leave `#amount` empty (`""`) or enter `"abc"`.
  3. Select source and destination accounts and click `Transfer`.
- **Expected Result**: Inline validation message inside `#showForm` (e.g., `#amount.errors` defined in `transfer.jsp`) is displayed, `#showForm` remains visible for correction, and `#showResult` remains hidden.
- **Actual Result**: `#transferForm` submit handler in `src/main/webapp/WEB-INF/jsp/content/transfer.jsp` sends `POST services_proxy/bank/transfer?fromAccountId=...&toAccountId=...&amount=...` without client-side validation. The server rejects the invalid input and jQuery's `error` callback invokes `showError(xhr)`, hiding `#showForm` (leaving `#amount.errors` unreachable dead UI) and displaying `<h1>Error!</h1><p class="error">An internal error has occurred and has been logged.</p>`.
- **Severity and Priority**: Severity: High (breaks error recovery and hides form); Priority: P0.
- **Sanitized Evidence**: `reports/artifacts/functional-transfer-TR-04-regression-rejects-blank-amount-chromium/error-context.md`, `reports/artifacts/functional-transfer-TR-05--d7c2e--rejects-non-numeric-amount-chromium/error-context.md`, and `transfer.jsp` lines 9–14, 93–131.
- **Reproducibility**: 100% reproducible across Chromium, Firefox, and WebKit (`TR-04`, `TR-05` consistently fail).
- **Status / Owner**: Open / Application (ParaBank `transfer.jsp`).
- **Retest Outcome**: Pending application fix.

---

## DEF-02 — Registration misattributes password length truncation (`VARCHAR(20)`) as duplicate username

- **ID / Summary**: `DEF-02` — Submitting a registration password longer than 20 characters triggers an HSQLDB data truncation exception that `RegisterCustomerController` catches and displays as `"This username already exists."`
- **Environment / Browser / Application Revision**: Local ParaBank `6.0.0-SNAPSHOT` (`http://localhost:8080/parabank/`), HSQLDB `2.7.4`, Chromium `159.0.8154.6`.
- **Related Requirement and Test ID**: `AU` (Authentication) — discovered during `AU-01`, `AU-02`, `AU-03`, `AU-10` (`tests/functional/auth.spec.ts`).
- **Preconditions and Synthetic Test Data**: Fresh unique synthetic username (`qa_0844f25db58f4d`, 17 chars) and 21-character password (`Test!0844f25db58f4dA9`).
- **Reproduction Steps**:
  1. Open `register.htm`.
  2. Fill all required fields with a brand-new unique username and a 21-character password.
  3. Click `Register`.
- **Expected Result**: Either registration accepts standard-length passwords or form validation rejects passwords > 20 characters with an accurate password length error.
- **Actual Result**: `Customer` table (`create.sql` line 27) enforces `password VARCHAR(20) NOT NULL`, while `register.jsp` / `CustomerFormValidator` performs no length check. HSQLDB throws string-right-truncation, Spring wraps it as `DataIntegrityViolationException`, and `RegisterCustomerController.onSubmit()` (lines 74–76) catches all `DataIntegrityViolationException`s and logs/displays `"This username already exists."` even for a brand-new unique username.
- **Severity and Priority**: Severity: Medium (misleading validation error blocks valid-looking registrations); Priority: P1.
- **Sanitized Evidence**: Tomcat console log `WARN RegisterCustomerController - Username qa_0ea5a4979d8a4b already exists in database`; `create.sql` lines 26–27; `RegisterCustomerController.java` lines 72–80.
- **Reproducibility**: 100% reproducible whenever password > 20 chars.
- **Status / Owner**: Open / Application (`RegisterCustomerController.java` & `register.jsp`). *(Note: Framework test data generator `utils/dataFactory.ts` was corrected from 21-char to 19-char passwords so `AU-01`–`AU-10` pass cleanly against `VARCHAR(20)`.)*
- **Retest Outcome**: `AU-01`–`AU-10` pass with 19-char synthetic passwords; application defect remains open.

---

## DEF-03 — Home and Registration pages fail automated WCAG 2.0/2.1 Level A & AA checks

- **ID / Summary**: `DEF-03` — `index.htm` and `register.htm` violate multiple WCAG 2.0/2.1 A/AA rules detected by `@axe-core/playwright`.
- **Environment / Browser / Application Revision**: Local ParaBank `6.0.0-SNAPSHOT`, Chromium `159.0.8154.6`, `@axe-core/playwright 4.10.2`.
- **Related Requirement and Test ID**: `AX` (Accessibility) — `AX-01`, `AX-02` (`tests/accessibility/a11y.spec.ts`).
- **Preconditions and Synthetic Test Data**: Unauthenticated browser context visiting `index.htm` and `register.htm`.
- **Reproduction Steps**:
  1. Navigate to `index.htm` (`AX-01`) or `register.htm` (`AX-02`).
  2. Run `new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()`.
- **Expected Result**: Zero automated WCAG A/AA violations.
- **Actual Result**: 5 violation categories reported on both pages:
  - `html-has-lang` (serious): `<html>` missing `lang` attribute.
  - `image-alt` (critical): `.admin` image missing `alt` text.
  - `link-name` (serious): `#topPanel > a:nth-child(1)` has no discernible text.
  - `label` (critical): login inputs (`username`, `password`) and all 11 registration form inputs lack programmatic `<label>` associations (`13` nodes on `register.htm`).
  - `color-contrast` (serious): `.caption`, `.captionone`–`.captionthree`, `.visit > li:nth-child(1)`, `a[href$="parasoft.com/"]`, and registration table `<b>` labels fail minimum contrast ratios.
- **Severity and Priority**: Severity: High (critical/serious barriers for assistive technologies); Priority: P2.
- **Sanitized Evidence**: `axe-findings` JSON attachments in `reports/artifacts/accessibility-a11y-AX-01-*` and `AX-02-*`.
- **Reproducibility**: 100% reproducible across Chromium, Firefox, and WebKit (`AX-01`, `AX-02`).
- **Status / Owner**: Open / Application (ParaBank JSP templates & CSS).
- **Retest Outcome**: Pending application fix.

---

## DEF-04 — Fixed-width layout causes horizontal overflow on mobile (390px) and tablet (768px) viewports

- **ID / Summary**: `DEF-04` — `index.htm` renders with `document.documentElement.scrollWidth = 876px`, causing horizontal scrolling on `390x844` and `768x1024` viewports.
- **Environment / Browser / Application Revision**: Local ParaBank `6.0.0-SNAPSHOT`, Chromium `159.0.8154.6`, Firefox `159.0`, WebKit `27.2`.
- **Related Requirement and Test ID**: `RS` (Responsive layout) — `RS-01`, `RS-02` (`tests/responsive/layout.spec.ts`).
- **Preconditions and Synthetic Test Data**: Browser viewport set to `390x844` (`RS-01`) or `768x1024` (`RS-02`).
- **Reproduction Steps**:
  1. Set viewport width to `390` or `768`.
  2. Navigate to `index.htm`.
  3. Measure `document.documentElement.scrollWidth`.
- **Expected Result**: `scrollWidth <= viewportWidth` (no unintended horizontal overflow).
- **Actual Result**: `scrollWidth` measures `876px` at both `390px` and `768px` viewports (`RS-03` at `1366px` passes).
- **Severity and Priority**: Severity: Medium (poor mobile/tablet usability); Priority: P2.
- **Sanitized Evidence**: `reports/artifacts/responsive-layout-RS-01-*` and `RS-02-*`.
- **Reproducibility**: 100% reproducible across Chromium, Firefox, and WebKit (`RS-01`, `RS-02`).
- **Status / Owner**: Open / Application (ParaBank fixed-width CSS).
- **Retest Outcome**: Pending application fix.

---

## ENV-01 — Upstream ParaBank Maven Surefire suite fails due to host port 9012 conflict

- **ID / Summary**: `ENV-01` — Running `mvn clean install` on `parasoft/parabank` fails 235 of 236 Surefire tests with `BindException` on port `9012`.
- **Environment**: Windows 11 host, Maven `3.9.16`, Java `22.0.2`.
- **Root Cause**: `src/test/resources/test-context.xml` (line 220) and `src/test/resources/jdbc*.properties` hardcode HSQLDB test port `9012`, which is bound on the host by `ArmourySocketServer` (PID `18924`).
- **Impact**: `mvn -DskipTests package` was used strictly to build `parabank.war` and is **not** counted as a passing ParaBank Java unit test run.
