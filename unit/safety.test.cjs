const {test}=require('node:test'); const assert=require('node:assert/strict'); const {target,PUBLIC}=require('../config/safety.cjs');
test('public target defaults to read-only',()=>assert.deepEqual(target(),{baseURL:PUBLIC,localEnabled:false}));
test('normalizes loopback base',()=>assert.deepEqual(target('http://localhost:8080/parabank',true),{baseURL:'http://localhost:8080/parabank/',localEnabled:true}));
test('rejects local-only mode on public demo',()=>assert.throws(()=>target(PUBLIC,true)));
test('rejects arbitrary hosts',()=>assert.throws(()=>target('https://example.com/parabank/')));
test('rejects deceptive host suffix',()=>assert.throws(()=>target('http://localhost.example.com/parabank/',true)));
test('rejects URL credentials and query strings',()=>{assert.throws(()=>target('http://user:pass@localhost:8080/parabank/'));assert.throws(()=>target('http://localhost:8080/parabank/?x=1'));});
