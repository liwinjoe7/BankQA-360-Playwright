import {expect,type APIRequestContext,type Page} from '@playwright/test';
import {env} from '../config/env';
export type Account = {id:number;customerId:number;type:string;balance:number};
export function assertAccount(value: unknown): asserts value is Account {
  expect(value).toEqual(expect.objectContaining({id:expect.any(Number),customerId:expect.any(Number),type:expect.any(String),balance:expect.any(Number)}));
  expect(Number.isFinite((value as Account).balance)).toBeTruthy();
}
export class BankApi {
  constructor(readonly request:APIRequestContext,readonly accountsURL:string){
    const url=new URL(accountsURL); if(!env.localEnabled || url.origin!==new URL(env.baseURL).origin || !/\/services_proxy\/bank\/customers\/\d+\/accounts$/.test(url.pathname)) throw new Error('Only observed own-account endpoint on local target permitted');
  }
  static async fromOverview(page:Page){
    const responsePromise=page.waitForResponse(r=>r.request().method()==='GET' && /\/services_proxy\/bank\/customers\/\d+\/accounts$/.test(new URL(r.url()).pathname));
    await page.getByRole('link',{name:'Accounts Overview',exact:true}).click(); const response=await responsePromise;
    expect(response.ok()).toBeTruthy(); return new BankApi(page.context().request,response.url());
  }
  async response(){return this.request.get(this.accountsURL,{headers:{Accept:'application/json'},maxRedirects:0,timeout:10_000});}
  async accounts():Promise<Account[]>{const response=await this.response(); expect(response.ok()).toBeTruthy(); const data:unknown=await response.json(); expect(Array.isArray(data)).toBeTruthy(); const list=data as unknown[]; list.forEach(assertAccount); return list as Account[];}
}
