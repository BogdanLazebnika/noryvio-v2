import assert from 'node:assert/strict';
import { localContactMiddleware } from '../src/editorial/dev-contact.mjs';
import { pageModel } from '../src/editorial/site.mjs';
import { Readable } from 'node:stream';
const endpoint='https://worker.example.test/';
const origin='http://localhost:4321';
async function run({status=200,answer={ok:true},requestOrigin=origin,fail=false,method='POST',target=endpoint}={}){
 let called=false, output;
 const body=Buffer.from('--test\r\nContent-Disposition: form-data; name="cf-turnstile-response"\r\n\r\ntest-token\r\n--test--\r\n');
 const req=Readable.from([body]);Object.assign(req,{url:'/__noryvio_contact',method,headers:{host:'localhost:4321',origin:requestOrigin,'content-type':'multipart/form-data; boundary=test'},socket:{remoteAddress:'127.0.0.1'}});
 const res={headersSent:false,writeHead(status,headers){this.headersSent=true;output={status,headers}},end(s){output.body=JSON.parse(s)}};
 await localContactMiddleware(target,async(url,options)=>{called=true;assert.equal(url,endpoint);assert.equal(options.headers.Origin,origin);assert.equal(options.headers['Content-Type'],req.headers['content-type']);assert.deepEqual(options.body,body);assert.equal(options.redirect,'manual');if(fail)throw new Error('mock');return new Response(JSON.stringify(answer),{status})})(req,res,()=>assert.fail('unexpected next'));
 return {...output,called};
}
assert.equal((await run()).body.ok,true);
assert.deepEqual((await run({status:403,answer:{ok:false,error:'origin_denied'}})).body,{ok:false,error:'origin_denied'});
assert.equal((await run({status:200,answer:{ok:false}})).status,502);
assert.equal((await run({fail:true})).body.error,'worker_unreachable');
assert.equal((await run({requestOrigin:'https://other.example'})).called,false);
assert.equal((await run({method:'GET'})).status,405);
assert.equal((await run({target:''})).status,503);
assert.equal((await run({status:302})).status,502);
assert.match(pageModel({route:'contact',lang:'uk',endpoint,sitekey:'testkey',localContact:true}).body,/data-endpoint="\/__noryvio_contact"/);
assert.match(pageModel({route:'contact',lang:'uk',endpoint,sitekey:'testkey'}).body,/data-endpoint="https:\/\/worker\.example\.test\/"/);
console.log('10 local-contact checks passed. Mock upstream only; no real submission.');
