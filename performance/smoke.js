import http from 'k6/http';
import { check, sleep } from 'k6';
// k6 has its own environment; requires explicit opt-in and an exact loopback origin.
const base = __ENV.BASE_URL || '';
if (__ENV.ALLOW_LOCAL_TESTS !== 'true' || !/^http:\/\/(localhost|127\.0\.0\.1):\d+\/parabank\/$/.test(base)) throw new Error('Set explicit local HTTP ParaBank BASE_URL and ALLOW_LOCAL_TESTS=true');
export const options = { vus: 1, duration: '5s', maxRedirects: 0, thresholds: { http_req_failed: ['rate==0'], http_req_duration: ['p(95)<2000'], checks: ['rate==1'] } };
export default function () { const r=http.get(base+'index.htm',{timeout:'5s',redirects:0}); check(r,{'HTTP 200':x=>x.status===200,'bank page':x=>x.body.includes('ParaBank')}); sleep(1); }
