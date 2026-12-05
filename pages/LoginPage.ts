import { expect, type Page } from '@playwright/test';
export class LoginPage {
  constructor(readonly page: Page) {}
  get username() { return this.page.locator('#loginPanel input[name="username"]'); }
  get password() { return this.page.locator('#loginPanel input[name="password"]'); }
  get submit() { return this.page.locator('#loginPanel input[type="submit"]'); }
  async open() { await this.page.goto('index.htm'); await expect(this.username).toBeVisible(); }
  async login(username: string, password: string) {
    await this.username.fill(username); await this.password.fill(password); await this.submit.click();
  }
  async logout() { await this.page.getByRole('link', { name: 'Log Out', exact: true }).click(); await expect(this.username).toBeVisible(); }
}
