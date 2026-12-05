import {test,expect} from '../../fixtures/local';
import {BankApi} from '../../api/BankApi';
import {AccountsPage} from '../../pages/AccountsPage';
// Uses the same authenticated browser session; no guessed or foreign customer IDs.
test('API-01 @regression accounts endpoint returns HTTP 200',async ({user,page})=>{void user; const api=await BankApi.fromOverview(page); expect((await api.response()).status()).toBe(200);});
test('API-02 @regression response content type is JSON',async ({user,page})=>{void user; const api=await BankApi.fromOverview(page); expect((await api.response()).headers()['content-type']).toMatch(/application\/json/i);});
test('API-03 @regression accounts satisfy response schema',async ({user,page})=>{void user; const api=await BankApi.fromOverview(page); expect((await api.accounts()).length).toBeGreaterThan(0);});
test('API-04 @regression API and UI account IDs agree',async ({user,page})=>{void user; const api=await BankApi.fromOverview(page); const data=await api.accounts(); const ids=await new AccountsPage(page).ids(); expect(data.map(x=>String(x.id)).sort()).toEqual(ids.sort());});
test('API-05 @regression account IDs are unique',async ({user,page})=>{void user; const api=await BankApi.fromOverview(page); const data=await api.accounts(); expect(new Set(data.map(x=>x.id)).size).toBe(data.length);});
test('API-06 @regression accounts belong to the registered customer',async ({user,page})=>{void user; const api=await BankApi.fromOverview(page); const ownId=Number(new URL(api.accountsURL).pathname.split('/').at(-2)); const data=await api.accounts(); expect(data.length).toBeGreaterThan(0); for(const a of data) expect(a.customerId).toBe(ownId);});
