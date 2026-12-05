# Manual testing — representative test cases

Local-only cases verified against local ParaBank `6.0.0-SNAPSHOT` (`http://localhost:8080/parabank/`, Chromium `159.0.8154.6`) on 2026-12-05 using synthetic accounts.

| ID | Preconditions | Steps | Expected result | Actual result / Status | Priority |
|---|---|---|---|---|---|
| MAN-01 | Homepage accessible | Open homepage; inspect login form | Username and password inputs and submit are visible; password is masked | Matches `SM-01`–`SM-04` (**Passed** on public & local) | P0 |
| MAN-02 | Local fresh account | Register with unique synthetic values (`<= 20` char password); log out; log in again | Registration succeeds and valid credentials establish a session | Matches `AU-01`–`AU-02` (**Passed**; note `DEF-02` if password > 20 chars) | P0 |
| MAN-03 | Local registration form | Leave first name blank; fill all other fields; submit | Required field error; no successful registration | Matches `AU-05` (**Passed**) | P1 |
| MAN-04 | Local signed-in synthetic user with two owned accounts | Record both balances; transfer $0.01; reload overview | Source decreases by one cent and destination increases by one cent | Matches `TR-02` (**Passed**) | P0 |
| MAN-05 | Local signed-in synthetic user | Open Bill Pay; enter unequal account and confirmation; submit | Validation explains mismatch; no payment confirmation | Matches `BL-03` (**Passed**) | P0 |
| MAN-06 | Local signed-in synthetic user | Log out; navigate to account overview | Private account information is not displayed | Matches `SE-04` (**Passed**) | P0 |
| MAN-07 | Local homepage | Navigate from username field using Tab; observe focus | Keyboard focus moves logically to password and can reach submit | Matches `AX-03` (**Passed**) | P2 |
| MAN-08 | Local homepage | Emulate 390px viewport; inspect form and navigation | Login is usable without unintended horizontal scrolling | **Failed** (`DEF-04`: `scrollWidth = 876px` at 390px viewport, matches `RS-01`) | P2 |
