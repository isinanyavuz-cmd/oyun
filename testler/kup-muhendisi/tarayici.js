const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'../../kup-muhendisi');
const TY={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml'};
exports.start=async(w,h,opt={})=>{
 const srv=http.createServer((q,r)=>{const f=path.join(ROOT,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TY[f.split('.').pop()]||'text/plain'});r.end(fs.readFileSync(f))}).listen(0);
 await new Promise(r=>srv.once('listening',r));
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,...opt});const p=await ctx.newPage();
 const errs=[];p.on('pageerror',e=>errs.push('HATA '+e.message));p.on('console',m=>{if(m.type()==='error'||/shader|THREE/.test(m.text()))errs.push(m.type()+' '+m.text())});p.on('requestfailed',r=>errs.push('istek '+r.url().slice(0,90)+' '+r.failure()?.errorText));
 await p.goto('http://localhost:'+srv.address().port+'/?test');
 return {p,ctx,errs,url:'http://localhost:'+srv.address().port+'/?test',end:async()=>{console.log(errs.length?errs.join('\n'):'hata yok');await b.close();srv.close()}};
};
