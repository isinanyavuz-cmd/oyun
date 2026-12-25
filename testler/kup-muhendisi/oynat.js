const {start}=require('./tarayici.js');
const [,,W=1024,H=768,A=0,Z=12,mob]=process.argv;(async()=>{
 const g=await start(+W,+H,{reducedMotion:'reduce',...(mob?{hasTouch:true,isMobile:true}:{})}),p=g.p;await p.waitForTimeout(1500);
 const get=(f,a)=>p.evaluate(f,a);const idle=()=>p.waitForFunction(()=>!__kup.P||!__kup.P.busy,null,{timeout:20000});
 // Gerçek dokunuşla küp koy: hedef sütunun ekran yerini kameradan hesaplamak yerine sahneden bul
 await p.evaluate(a=>localStorage.setItem('kup-muhendisi-v1',JSON.stringify({v:1,r:0,s:Array.from({length:12},(_,i)=>i<a?3:0),b:{}})),+A);await p.reload();await p.waitForTimeout(1200);
 await p.click('#start');let seen={};
 for(let l=+A;l<+Z;l++){
  for(let s=0;s<3;s++){if(!s){await p.waitForFunction(()=>__kup.mode==='play'&&__kup.P&&!document.querySelector('#veil.on'),null,{timeout:20000});if(await get(()=>__kup.P.q.t==='lab')){console.log('atölye açıldı, bölüm',l+1);await p.click('#go');}}
   await p.waitForFunction(([l,s])=>__kup.mode==='play'&&__kup.P&&__kup.P.at===s&&!__kup.P.solved&&!document.querySelector('#veil.on'),[l,s],{timeout:20000});
   await p.waitForTimeout(900);
   const t=await get(()=>{const q=__kup.P.q;return q.t+(q.missing?'M':'')+(q.budget?'B':'')+(q.odd?'O':'')+(q.n===4?'4':'')});
   const first=!seen[t];seen[t]=1;
   const kind=await get(()=>__kup.P.q.t);
   if(kind==='build'){
    if(first){await p.click('#go');await p.waitForTimeout(300);await p.click('#hint');await p.waitForTimeout(300);await p.click('#hint');await p.waitForTimeout(200);await p.click('#hint');await p.waitForTimeout(900);}
    await get(()=>{const q=__kup.P.q;for(let x=0;x<q.n;x++)for(let z=0;z<q.n;z++)for(let y=0;y<q.sol[x][z];y++)__kup.change(x,z,true)});await p.waitForTimeout(700);
    await p.click('#go');
   }else if(kind==='count'){
    if(first){await p.click('[data-key="1"]');await p.click('#go');await p.waitForTimeout(200);for(let i=0;i<3;i++){await p.click('#hint');await p.waitForTimeout(900);}}
    for(const c of String(await get(()=>__kup.P.q.answer)))await p.click(`[data-key="${c}"]`);await p.click('#go');
   }else{
    const net=kind==='net',sel=v=>net?`[data-net="${v}"]`:`[data-mark="${v}"]`;
    const fold=async()=>{for(let i=0;i<7&&await get(()=>__kup.P.phase==='fold'&&!__kup.P.solved);i++){await p.click('#go');await p.waitForTimeout(120);}};
    if(first){await p.click('#go');await p.click('#hint');await p.waitForTimeout(100);
     const w=await get(n=>n?(__kup.P.q.answer+1)%4:__kup.P.q.choices.find(m=>m!==__kup.P.q.answer),net);await p.click(sel(w));await p.click('#go');await p.click('#hint');await fold();await p.waitForTimeout(200);
     if(await get(()=>__kup.P.solved||__kup.P.tries!==1))console.log('YANLIŞ CEVAP SAYILMADI');await p.click('#go');await p.waitForTimeout(100);
     await p.click('#open');await p.waitForTimeout(150);for(let i=0;i<4;i++){await p.click('#hint');await p.waitForTimeout(250);}if(await get(()=>__kup.P.solved))console.log('İPUCU ÇÖZDÜ');}
    await p.click(sel(await get(()=>__kup.P.q.answer)));await p.click('#go');await fold();
   }
   await p.waitForFunction(()=>__kup.P.solved,null,{timeout:20000});
   if(first){await p.waitForTimeout(700);}
   const st=await get(()=>__kup.save.s.join());const want=Array.from({length:12},(_,i)=>i<l?3:i===l?s+1:0).join();if(st!==want)console.log('YILDIZ HATASI',st,want);
   await p.waitForTimeout(720);await p.click('#go');
  }
  await p.waitForFunction(()=>__kup.mode==='done'&&!document.querySelector('#veil.on'),null,{timeout:20000});
  
  if(l<+Z-1)await p.click('#doneNext');
 }
 await p.waitForTimeout(500);await p.click('#doneCity');await p.waitForTimeout(1200);
 await p.click('#openBadges');await p.waitForTimeout(400);
 console.log(await get(()=>JSON.stringify(__kup.save)),Object.keys(seen).join(' '));
 console.log('yatay taşma',await get(()=>document.documentElement.scrollWidth>innerWidth));
 await g.end();
})().catch(e=>{console.log('DURDU',e.message);process.exit(1)});
