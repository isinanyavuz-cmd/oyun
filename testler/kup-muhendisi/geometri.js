const {start}=require('./tarayici.js');(async()=>{const g=await start(500,500),p=g.p;await p.waitForTimeout(800);
 console.log(await p.evaluate(()=>{const L=Logic,k=()=>new THREE.MeshBasicMaterial(),o=[];let bad=0;
  const ends=g=>{const u=g.userData;u.steps.forEach(s=>s.clash=false);u.pose(5);g.updateMatrixWorld(true);return u.tiles.map(m=>m.localToWorld(new THREE.Vector3()))};
  for(const c of L.ALL){const g=__kup.foldable(c,k),u=g.userData,cl=u.steps.filter(s=>s.clash).length,good=L.folds(c);
   if(good!==(cl===0)){bad++;o.push('çakışma/geçerlilik uyuşmuyor '+JSON.stringify(c))}
   if(good){const r=u.steps.map(s=>s.role);if(r.filter(x=>x==='wall').length!==4||r.filter(x=>x==='top').length!==1){bad++;o.push('rol '+r)}
    const e=ends(g);for(let a=0;a<6;a++)for(let b=0;b<a;b++)if(e[a].distanceTo(e[b])<.6){bad++;o.push('aynı yer')}}}
  for(let i=0;i<300;i++){const q=L.make({t:'opposite'}),u=__kup.foldable(q.net,k,q.marks.indexOf(q.ask)).userData,t=u.steps.find(s=>s.role==='top');if(q.marks[t.i]!==q.answer){bad++;o.push('kapak cevap değil')}}
  return 'geometri hatası: '+bad+' '+o.slice(0,4).join(' ; ')}));await g.end()})();
