import {test,expect} from '../../fixtures/local';
import {BillPayPage} from '../../pages/BillPayPage';
import {LoanPage} from '../../pages/LoanPage';
test('BL-01 @regression bill pay form available',async ({accounts,page})=>{void accounts; const p=new BillPayPage(page); await p.open(); await expect(page.locator('input[name="payee.name"]')).toBeEditable();});
test('BL-02 @regression required payee validation',async ({accounts,page})=>{void accounts; const p=new BillPayPage(page); await p.open(); await p.submit(); await expect(page.locator('#validationModel-name')).toBeVisible();});
test('BL-03 @regression mismatched beneficiary confirmation rejected',async ({accounts,page})=>{const [id]=await accounts.ids(); const p=new BillPayPage(page); await p.open(); await p.fill(id,id+'1','1.00'); await p.submit(); await expect(page.locator('#validationModel-verifyAccount-mismatch')).toBeVisible(); await expect(page.locator('#billpayForm')).toBeVisible();});
test('LN-01 @regression loan form exposes amount and down payment',async ({accounts,page})=>{void accounts; const p=new LoanPage(page); await p.open(); await expect(page.locator('#amount')).toBeEditable(); await expect(page.locator('#downPayment')).toBeEditable();});
test('LN-02 @regression loan request returns explicit business decision',async ({accounts,page})=>{const [id]=await accounts.ids(); const p=new LoanPage(page); await p.open(); await p.request('100','10',id); await expect(page.locator('#requestLoanResult')).toBeVisible(); await expect(page.locator('#loanStatus')).toHaveText(/approved|denied/i);});
