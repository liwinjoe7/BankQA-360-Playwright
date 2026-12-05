import { test, expect } from '../../fixtures/local';
import { RegisterPage } from '../../pages/RegisterPage';
import { customer } from '../../utils/dataFactory';
test('AU-01 @regression registration establishes session', async ({user,page}) => { await expect(page.getByRole('link',{name:'Log Out',exact:true})).toBeVisible(); await expect(page.locator('#rightPanel')).toContainText(/account was created successfully/i); await expect(page.locator('#rightPanel')).toContainText(user.username); });
test('AU-02 @regression valid credentials login after logout', async ({user,login,page}) => { await login.logout(); await login.login(user.username,user.password); await expect(page.getByRole('link',{name:'Accounts Overview',exact:true})).toBeVisible(); });
test('AU-03 @regression invalid password rejected', async ({user,login,page}) => { await login.logout(); await login.login(user.username,'WrongSyntheticPassword!'); await expect(page.locator('#rightPanel .error')).toBeVisible(); await expect(page.getByRole('link',{name:'Log Out',exact:true})).toHaveCount(0); });
test('AU-04 @regression blank login rejected', async ({login,page}) => { await login.open(); await login.login('',''); await expect(page.locator('#rightPanel .error')).toBeVisible(); });
for(const [id,field] of [['AU-05','firstName'],['AU-06','lastName'],['AU-07','username'],['AU-08','password']] as const){
 test(`${id} @regression registration requires ${field}`,async ({page})=>{const p=new RegisterPage(page); await p.open(); const u=customer(); u[field]=''; await p.fill(u); await p.submit.click(); await expect(page.locator(`[id="customer.${field}.errors"]`)).toBeVisible();});
}
test('AU-09 @regression mismatched passwords rejected',async ({page})=>{const p=new RegisterPage(page); await p.open(); await p.fill(customer(),'different'); await p.submit.click(); await expect(page.locator('[id="repeatedPassword.errors"]')).toBeVisible();});
test('AU-10 @regression duplicate username rejected',async ({user,login,page})=>{await login.logout(); const p=new RegisterPage(page); await p.open(); await p.fill({...customer(),username:user.username}); await p.submit.click(); await expect(page.locator('[id="customer.username.errors"]')).toBeVisible();});
