import { expect, type Page } from '@playwright/test';
export class TransferPage {
  constructor(readonly page: Page) {}
  async open() { await this.page.getByRole('link',{name:'Transfer Funds',exact:true}).click(); await expect(this.page.locator('#fromAccountId option').first()).toHaveCount(1); }
  async submit(amount: string, from: string, to: string) { await this.page.locator('#amount').fill(amount);
    await this.page.locator('#fromAccountId').selectOption(from); await this.page.locator('#toAccountId').selectOption(to);
    await this.page.locator('#transferForm input[type="submit"]').click(); }
  async confirm(from: string,to: string) { await expect(this.page.locator('#showResult')).toBeVisible(); await expect(this.page.locator('#fromAccountIdResult')).toHaveText(from); await expect(this.page.locator('#toAccountIdResult')).toHaveText(to); }
}
