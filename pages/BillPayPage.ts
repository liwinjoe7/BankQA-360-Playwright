import { expect, type Page } from '@playwright/test';
export class BillPayPage {
  constructor(readonly page: Page) {}
  async open() { await this.page.getByRole('link',{name:'Bill Pay',exact:true}).click(); await expect(this.page.locator('#billpayForm')).toBeVisible(); }
  async fill(account: string, confirm: string, amount: string) {
    const fields={'payee.name':'Synthetic Utility','payee.address.street':'100 Test Avenue','payee.address.city':'Test City','payee.address.state':'CA','payee.address.zipCode':'00000','payee.phoneNumber':'2025550100','payee.accountNumber':account,verifyAccount:confirm,amount};
    for(const [name,value] of Object.entries(fields)) await this.page.locator(`#billpayForm input[name="${name}"]`).fill(value);
  }
  async submit() { await this.page.locator('#billpayForm input[type="button"], #billpayForm input[type="submit"]').click(); }
}
