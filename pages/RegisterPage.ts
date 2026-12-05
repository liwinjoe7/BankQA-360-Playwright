import { expect, type Page } from '@playwright/test';
import type { Customer } from '../utils/dataFactory';
export class RegisterPage {
  constructor(readonly page: Page) {}
  field(name: string) { return this.page.locator(`input[name="${name}"]`); }
  get submit() { return this.page.locator('input[type="submit"][value="Register"]'); }
  async open() { await this.page.goto('register.htm'); await expect(this.submit).toBeVisible(); }
  async fill(user: Customer, confirm = user.password) {
    const fields = { 'customer.firstName':user.firstName, 'customer.lastName':user.lastName,
      'customer.address.street':user.street, 'customer.address.city':user.city,
      'customer.address.state':user.state, 'customer.address.zipCode':user.zip,
      'customer.phoneNumber':user.phone, 'customer.ssn':user.ssn, 'customer.username':user.username,
      'customer.password':user.password, repeatedPassword:confirm };
    for (const [name,value] of Object.entries(fields)) await this.field(name).fill(value);
  }
  async register(user: Customer) { await this.open(); await this.fill(user); await this.submit.click();
    await expect(this.page.getByRole('link', {name:'Log Out',exact:true})).toBeVisible(); }
}
