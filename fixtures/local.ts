import { test as base, expect } from '@playwright/test';
import { env } from '../config/env';
import { customer, type Customer } from '../utils/dataFactory';
import { RegisterPage } from '../pages/RegisterPage';
import { AccountsPage } from '../pages/AccountsPage';
import { LoginPage } from '../pages/LoginPage';
export const test = base.extend<{ localOnly: void; user: Customer; accounts: AccountsPage; login: LoginPage }>({
  localOnly: [async ({}, use) => { base.skip(!env.localEnabled, 'Requires owned loopback ParaBank and ALLOW_LOCAL_TESTS=true'); await use(); }, {auto:true}],
  user: async ({ page }, use) => { const user=customer(); await new RegisterPage(page).register(user); await use(user); },
  accounts: async ({ page, user }, use) => { void user; const accounts=new AccountsPage(page); await accounts.open(); await use(accounts); },
  login: async ({ page }, use) => { await use(new LoginPage(page)); }
});
export { expect };
