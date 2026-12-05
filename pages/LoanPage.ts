import { expect, type Page } from '@playwright/test';
export class LoanPage {
  constructor(readonly page: Page) {}
  async open() { await this.page.getByRole('link',{name:'Request Loan',exact:true}).click(); await expect(this.page.locator('#requestLoanForm')).toBeVisible(); }
  async request(amount:string, down:string, account:string) { await this.page.locator('#amount').fill(amount); await this.page.locator('#downPayment').fill(down); await this.page.locator('#fromAccountId').selectOption(account); await this.page.locator('#requestLoanForm input[type="button"]').click(); }
}
