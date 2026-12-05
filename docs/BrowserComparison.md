# Cross-Browser Comparison Summary — QualityForge (`QualityForge-Playwright`)

- **Application Under Test**: ParaBank `6.0.0-SNAPSHOT` (`http://localhost:8080/parabank/`, Apache Tomcat `11.0.29`, Java `22.0.2`, HSQLDB `2.7.4`)
- **Configuration**: `workers: 1`, `retries: 0`, `ALLOW_LOCAL_TESTS=true`, `RECORD_LOCAL_EVIDENCE=false`, browser binaries stored at `D:\ms-playwright`
- **Unique Test Scenarios**: `51` across 9 spec files (`153` total cross-browser executions)

## Browser Matrix Summary

| Browser Project | Version | Executed | Passed | Failed | Skipped | Pass Rate | Duration | Report Path |
|---|---|---:|---:|---:|---:|---:|---:|---|
| Chromium | `159.0.8154.6` (`chromium-1255`) | 51 | 45 | 6 | 0 | 88.24% | 68.46s | `reports/browsers/chromium/html/index.html` |
| Firefox | `159.0` (`firefox-1572`) | 51 | 45 | 6 | 0 | 88.24% | 138.67s | `reports/browsers/firefox/html/index.html` |
| WebKit | `27.2` (`webkit-2388`) | 51 | 45 | 6 | 0 | 88.24% | 169.76s | `reports/browsers/webkit/html/index.html` |
| **Consolidated Total** | **All 3 engines** | **153** | **135** | **18** | **0** | **88.24%** | **376.89s** | `reports/allure-report/index.html` |

## Cross-Browser Smoke Verification (`--grep "@smoke"`)
- **Executed**: `21` (`7` scenarios x `3` browsers)
- **Passed**: `21` (`7/7` Chromium, `7/7` Firefox, `7/7` WebKit)
- **Failed / Skipped**: `0 / 0` (`35.0s`)

## Failure Parity Analysis Across Browsers
| Test ID | Suite | Chromium | Firefox | WebKit | Classification | Defect ID |
|---|---|---|---|---|---|---|
| `TR-04` | Transfer (blank amount) | Failed | Failed | Failed | Application defect (`transfer.jsp` `#showError`) | `DEF-01` |
| `TR-05` | Transfer (non-numeric `"abc"`) | Failed | Failed | Failed | Application defect (`transfer.jsp` `#showError`) | `DEF-01` |
| `AX-01` | Accessibility (`index.htm`) | Failed | Failed | Failed | Application defect (5 WCAG A/AA rules) | `DEF-03` |
| `AX-02` | Accessibility (`register.htm`) | Failed | Failed | Failed | Application defect (5 WCAG A/AA rules) | `DEF-03` |
| `RS-01` | Responsive (`390x844`) | Failed | Failed | Failed | Application defect (`scrollWidth = 876px`) | `DEF-04` |
| `RS-02` | Responsive (`768x1024`) | Failed | Failed | Failed | Application defect (`scrollWidth = 876px`) | `DEF-04` |

## Browser Compatibility Defects
- **Count**: **0** browser-specific defects. All 45 functional, API, security, keyboard-focus, and desktop-viewport scenarios passed identically across Chromium, Firefox, and WebKit, and all 6 failing scenarios failed identically across all 3 engines due to ParaBank application defects.
- **Transient Infrastructure Note (Resolved)**: An initial WebKit run (`task-445`) failed on tests #28–#51 after the managed foreground Tomcat daemon (`task-421`) was canceled mid-run; [scripts/start-parabank.ps1](scripts/start-parabank.ps1) was updated to launch Tomcat independently via `Win32_Process`, and the full 51-test WebKit suite was re-executed cleanly (`45 passed, 6 failed`).
