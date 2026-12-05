import { expect, type Page } from '@playwright/test';
import { cents } from '../utils/money';
export class AccountsPage {
  constructor(readonly page: Page) {}
  get links() { return this.page.locator('#accountTable tbody a'); }
  async open() { await this.page.getByRole('link',{name:'Accounts Overview',exact:true}).click(); await expect(this.links.first()).toBeVisible(); }
  async ids() { await expect(this.links.first()).toBeVisible(); return (await this.links.allTextContents()).map(x=>x.trim()); }
  async balance(id: string) { const row=this.page.locator('#accountTable tbody tr').filter({has:this.page.getByRole('link',{name:id,exact:true})}); await expect(row).toHaveCount(1); return cents(await row.locator('td').nth(1).innerText()); }
  async create(type: '0'|'1'='1') { await this.page.getByRole('link',{name:'Open New Account',exact:true}).click();
    await expect(this.page.locator('#fromAccountId option').first()).toHaveCount(1);
    await this.page.locator('#type').selectOption(type);
    await this.page.locator('#openAccountForm input[type="button"]').click();
    await expect(this.page.locator('#newAccountId')).toBeVisible();
    const id=(await this.page.locator('#newAccountId').innerText()).trim(); expect(id).toMatch(/^\d+$/); return id; }
  async details(id: string) { await this.page.getByRole('link',{name:id,exact:true}).click(); await expect(this.page.locator('#accountId')).toHaveText(id); }
}
