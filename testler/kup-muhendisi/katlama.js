const {start}=require('./tarayici.js');
(async()=>{
 const g=await start(960,720,{reducedMotion:'reduce'}),p=g.p;await p.waitForTimeout(900);
 const out=await p.evaluate(()=>{
  const L=Logic,k=()=>new THREE.MeshBasicMaterial(),o=[];let bad=0;
  const fail=m=>{bad++;o.push(m)};
  const world=(g,i)=>{g.updateMatrixWorld(true);return g.userData.tiles[i].getWorldPosition(new THREE.Vector3())};
  const dist=(a,b)=>a.distanceTo(b);
  if(__kup.snapAng(0.05)!==0)fail('snap 0');
  if(Math.abs(__kup.snapAng(Math.PI/2-0.05)-Math.PI/2)>1e-9)fail('snap 90');
  if(__kup.snapAng(0.7)!==0.7)fail('serbest açı');
  for(const cells of L.ALL){
   const grp=__kup.foldable(cells,k),u=grp.userData;
   if(u.steps.length!==5)fail('adım sayısı '+cells);
   u.pose(0);if(!u.flat())fail('pose 0 düz değil');
   u.pose(5);if(!u.shut())fail('pose 5 kapalı değil');
   const parent=u.steps.find(s=>u.steps.some(c=>c.parent===s.i));
   const child=parent&&u.steps.find(c=>c.parent===parent.i);
   u.pose(0);
   const c0=world(grp,child.i),p0=world(grp,parent.i);
   u.setAng(u.stepOf(parent.i),Math.PI/2);
   const c1=world(grp,child.i),p1=world(grp,parent.i);
   if(dist(p0,p1)<.2)fail('ebeveyn kalkmadı '+JSON.stringify(cells));
   if(dist(c0,c1)<.2)fail('çocuk ebeveynle gitmedi '+JSON.stringify(cells));
   if(Math.abs(u.steps.find(s=>s.i===child.i).ang)>1e-6)fail('çocuk açısı değişti');
   const rel0=c0.clone().sub(p0).length(),rel1=c1.clone().sub(p1).length();
   if(Math.abs(rel0-rel1)>.08)fail('çocuk uzaklığı bozuldu');
   u.setAng(u.stepOf(child.i),Math.PI/3);
   if(Math.abs(u.steps.find(s=>s.i===parent.i).ang-Math.PI/2)>1e-6)fail('çocuk ebeveyni bozdu');
   u.steps.forEach((_,i)=>u.setAng(i,Math.PI/2));
   if(!u.shut()||Math.abs(u.t-5)>1e-6)fail('elle kapanmadı');
   grp.updateMatrixWorld(true);
   const ends=u.tiles.map(m=>m.getWorldPosition(new THREE.Vector3()));
   let clash=0;for(let a=0;a<6;a++)for(let b=0;b<a;b++)if(ends[a].distanceTo(ends[b])<.35)clash++;
   if(L.folds(cells)!==(clash===0))fail('geçerlilik/çakışma '+JSON.stringify(cells));
   u.pose(2);if(u.manual)fail('pose manual bırakmadı');
   if(u.steps[0].ang<1||u.steps[2].ang>1e-6)fail('sıralı pose bozuldu');
  }
  return {bad,o:o.slice(0,8)};
 });
 console.log('kinematik hata',out.bad,out.o.join(' ; '));
 await p.click('#labOpen');await p.waitForTimeout(700);
 await p.evaluate(()=>{const s=document.getElementById('fold');s.value=0;s.dispatchEvent(new Event('input',{bubbles:true}));});
 await p.waitForTimeout(900);
 const face=await p.evaluate(()=>{
  const u=__kup.P.g.userData,cam=__kup.cam,view=document.getElementById('view').getBoundingClientRect();
  const proj=m=>{const v=m.getWorldPosition(new THREE.Vector3()).project(cam);return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight}};
  __kup.cam.updateMatrixWorld();
  for(const s of u.steps){const a=proj(u.tiles[s.i]);
   if(a.x>view.left+20&&a.x<view.right-20&&a.y>view.top+20&&a.y<view.bottom-70&&document.elementFromPoint(a.x,a.y)?.id==='c'){
    u.setAng(u.stepOf(s.i),Math.PI/2); const b=proj(u.tiles[s.i]); u.pose(0); return {x:a.x,y:a.y,tx:b.x,ty:b.y,i:s.i,k:u.stepOf(s.i)};
   }}
  return null;
 });
 if(!face){console.log('KATLAMA HATA görünür yüz yok');await g.end();process.exit(1)}
 await p.mouse.move(face.x,face.y);await p.mouse.move(face.x+2,face.y+1);await p.waitForTimeout(80);
 const hover=await p.evaluate(()=>document.getElementById('c').classList.contains('fold'));
 await p.mouse.down();await p.mouse.move(face.tx,face.ty,{steps:14});await p.mouse.up();await p.waitForTimeout(250);
 const dragged=await p.evaluate(k=>({ang:__kup.P.g.userData.steps[k].ang,manual:__kup.P.g.userData.manual,bar:!!document.getElementById('fold'),open:document.getElementById('open')&&!document.getElementById('open').disabled,close:document.getElementById('close')&&!document.getElementById('close').disabled}),face.k);
 console.log('sürükleme',JSON.stringify({hover,face,dragged}));
 await p.evaluate(()=>{const s=document.getElementById('fold');s.value=0;s.dispatchEvent(new Event('input',{bubbles:true}));});
 await p.waitForTimeout(200);
 await p.mouse.move(face.x,face.y);await p.mouse.down();await p.mouse.move(face.tx,face.ty,{steps:14});await p.mouse.up();await p.waitForTimeout(250);
 await p.click('#close');await p.waitForTimeout(250);
 const afterAuto=await p.evaluate(()=>({manual:__kup.P.g.userData.manual,folded:__kup.P.g.userData.steps.filter(s=>s.ang>1).length,t:__kup.P.g.userData.t}));
 await p.click('#open');await p.waitForTimeout(250);
 const afterOpen=await p.evaluate(()=>__kup.P.g.userData.steps.filter(s=>s.ang>.2).length);
 await p.evaluate(()=>{const s=document.getElementById('fold');s.value=500;s.dispatchEvent(new Event('input',{bubbles:true}));});
 await p.waitForTimeout(80);
 const slid=await p.evaluate(()=>({shut:__kup.P.g.userData.shut(),t:__kup.P.g.userData.t,manual:__kup.P.g.userData.manual}));
 console.log('otomatik',JSON.stringify({afterAuto,afterOpen,slid}));
 const uiBad=(!hover?1:0)+(dragged.ang<.2?1:0)+(!dragged.bar||!dragged.open||!dragged.close?1:0)+(afterAuto.folded<1?1:0)+(afterOpen>=afterAuto.folded?1:0)+(slid.shut?0:1);
 if(out.bad||uiBad){console.log('KATLAMA HATA');await g.end();process.exit(1)}
 console.log('TAMAM');await g.end();
})().catch(e=>{console.log('DURDU',e.message);process.exit(1)});
