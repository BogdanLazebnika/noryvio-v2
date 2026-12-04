// Local development only. Never impersonate the production Origin or skip Turnstile.
export const localContactPath = '/__noryvio_contact';
export function contactTarget(value) {
  try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password && !u.hash ? u.href : ''; } catch { return ''; }
}
const isLoopback = value => /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(value || '');
const localPeer = value => ['127.0.0.1','::1','::ffff:127.0.0.1'].includes(value);
const reply = (res, status, body) => { res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}); res.end(JSON.stringify(body)); };
export function localContactMiddleware(endpoint, forward = globalThis.fetch) {
  const target = contactTarget(endpoint);
  return async (req,res,next) => {
    if (req.url !== localContactPath) return next();
    if (req.method !== 'POST') return reply(res,405,{ok:false,error:'method_not_allowed'});
    const host=req.headers.host, origin=req.headers.origin;
    if (!isLoopback(host) || !localPeer(req.socket.remoteAddress) || origin !== `http://${host}`) return reply(res,403,{ok:false,error:'local_origin_required'});
    if (!target) return reply(res,503,{ok:false,error:'endpoint_not_configured'});
    const type=req.headers['content-type'] || '';
    if (!/^multipart\/form-data\s*;/i.test(type)) return reply(res,415,{ok:false,error:'multipart_required'});
    const limit=65536;
    if (Number(req.headers['content-length'])>limit) return reply(res,413,{ok:false,error:'payload_too_large'});
    try {
      const parts=[]; let length=0;
      for await (const chunk of req) { length+=chunk.length; if(length>limit) return reply(res,413,{ok:false,error:'payload_too_large'}); parts.push(chunk); }
      const response=await forward(target,{method:'POST',headers:{'Content-Type':type,Accept:'application/json',Origin:origin},body:Buffer.concat(parts),redirect:'manual',signal:AbortSignal.timeout(20000)});
      // Keep Worker HTTP status and safe diagnostic codes, never echo contact data or tokens.
      let result; try { result=await response.json(); } catch {}
      const raw=result?.error;
      const safe=typeof raw==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(raw)?raw:undefined;
      const ok=response.ok&&result?.ok===true;
      if (response.status>=300&&response.status<400) return reply(res,502,{ok:false,error:'upstream_redirect'});
      const status=response.status>=400?response.status:ok?200:502;
      console.info('[Noryvio local contact] Worker HTTP',response.status,ok?'confirmed':'not confirmed');
      return reply(res,status,{ok,...(!ok?{error:safe||'worker_unconfirmed'}:{})});
    } catch(error) { console.warn('[Noryvio local contact] Worker request failed',error?.name||'Error'); if(!res.headersSent) return reply(res,502,{ok:false,error:'worker_unreachable'}); }
  };
}
