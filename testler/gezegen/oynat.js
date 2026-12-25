// Bütün oyunları üç seviyede tarayıcıda oynayıp bitiren deneme. Playwright ister.
// Çalıştırma: node testler/gezegen/oynat.js
const {chromium}=require('playwright');
const fs=require('fs'),http=require('http'),path=require('path');
const root=path.resolve(__dirname,'../../gezegen');
const mt={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.ttf':'font/ttf'};
http.createServer((q,r)=>{
  const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));
  if(!p.startsWith(root+path.sep)){r.writeHead(403);r.end();return;}
  fs.readFile(p,(e,d)=>{
    if(e){r.writeHead(404);r.end();}
    else{r.writeHead(200,{'content-type':mt[path.extname(p)]||'text/plain'});r.end(d);}
  });
}).listen(8126,'127.0.0.1');
const B='http://127.0.0.1:8126/';
async function player(g){
  const t0=Date.now(),all=s=>[...document.querySelectorAll(s)];
  let S;
  if(g==='devre-kurma'){const f=buildCircuit;buildCircuit=(...a)=>S=f(...a);}
  if(g==='kim-nerede'){const f=buildClues;buildClues=(...a)=>S=f(...a);}
  if(g==='sayi-piramidi'){const f=buildPyramid;buildPyramid=(...a)=>S=f(...a);}
  begin();
  while(Date.now()-t0<25000){
    if(all('.result').length)return {ok:1,t:all('.result p')[0].innerText.replace(/\n/g,' ')};
    const n=all('.feedback .primary')[0];
    if(n){n.click();continue;}
    if(g==='devre-kurma'){
      if(current===0){all('.light-up')[0].click();if(!all('.hint').length)return {bad:'ipucu yok'};}
      S.tiles.forEach((t,i)=>{const s=S.solved[i];if(s)while(t.turn!==s.turn)all('.wire-board')[0].children[i].click();});
      all('.light-up')[0].click();
    }else if(g==='kim-nerede'){
      const put=o=>o.forEach((r,k)=>{all('[data-animal="'+k+'"]')[0].click();all('[data-room]')[r].click();});
      if(current===0){put(S.places.map(x=>S.n-1-x));all('.check-rooms')[0].click();if(!all('.unmet').length)return {bad:'ipucu yok'};}
      put(S.places);all('.check-rooms')[0].click();
    }else if(g==='sayi-piramidi'){
      for(const s of S.steps){
        if(current===0&&s===S.steps[0])all('.brick-keys button').find(b=>b.textContent!=s.value).click();
        const k=all('.brick-keys button');
        if(k.length!==4||new Set(k.map(b=>b.textContent)).size!==4)return {bad:'seçenek'};
        k.find(b=>b.textContent==s.value).click();
      }
    }else if(g==='sayi-hafizasi'){
      const d=all('.digit-screen span').map(x=>x.textContent);
      if(level===2)d.reverse();
      all('.hide-digits')[0].click();
      d.forEach(x=>all('[data-digit="'+x+'"]')[0].click());
      all('.confirm')[0].click();
    }else{
      const c=all('.board button:not(:disabled),.board path[data-slot]:not(.locked)');
      if(c.length)c[Math.floor(Math.random()*c.length)].dispatchEvent(new MouseEvent('click',{bubbles:true}));
      if(Math.random()<.1)await new Promise(r=>setTimeout(r,1));
    }
  }
  return {bad:'bitmedi',round:document.querySelector('.round').textContent};
}
(async()=>{
  const b=await chromium.launch(),jobs=[];
  for(const f of fs.readdirSync(root+'/oyunlar'))for(const lv of ['kolay','orta','zor'])jobs.push([f.replace('.html',''),lv]);
  const count=jobs.length,show=['devre-kurma','sayi-piramidi','kim-nerede','sayi-hafizasi','parca-birlestirme'];
  let ok=0;
  async function worker(){
    let j;
    while((j=jobs.shift())){
      const [g,lv]=j,c=await b.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'});
      await c.addInitScript(()=>{const s=setTimeout;window.setTimeout=(f,t,...a)=>s(f,Math.min(t||0,1),...a);window.AudioContext=undefined;});
      const p=await c.newPage(),e=[];
      p.on('pageerror',x=>e.push(x.message));
      p.on('response',r=>{if(r.status()>=400)e.push(r.url());});
      await p.goto(B+'oyunlar/'+g+'.html?seviye='+lv);
      const r=await p.evaluate(player,g);
      if(show.includes(g)||!r.ok)console.log(g,lv,JSON.stringify(r));
      if(r.ok&&!e.length)ok++;else console.log('SORUN',g,lv,e);
      await c.close();
    }
  }
  await Promise.all([worker(),worker(),worker(),worker()]);
  console.log('tamam',ok,'/',count);
  await b.close();
  process.exit(ok===count?0:1);
})();
