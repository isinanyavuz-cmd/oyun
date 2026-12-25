// node testler/gezegen/mantik.test.js
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const assets=path.resolve(__dirname,'../../gezegen/assets');
const source=name=>fs.readFileSync(path.join(assets,name+'.js'),'utf8');
function load(game,api){
  const context=vm.createContext({document:{body:{dataset:{game}},addEventListener(){}},$:()=>null,level:0});
  const helpers=source('oyun').split('function statusBar')[0];
  vm.runInContext(helpers+source('etkinlik')+source(game),context);
  return {context,...vm.runInContext('({'+api+'})',context)};
}

const {context,pictures,wordLists,pictureClues}=load('sifre-cozme','pictures,wordLists,pictureClues');
for(const [,src] of pictures)assert.ok(fs.existsSync(path.join(assets,src+'.webp')),src);
for(const [level,words] of wordLists.entries()){
  context.level=level;
  assert.ok(new Set(words).size>=8);
  for(const word of words){
    assert.equal(word.length,3+level);
    const clues=pictureClues(word);
    assert.equal(new Set(clues.map(c=>c.name)).size,word.length);
    assert.ok(clues.every(c=>c.name!==word));
    if(level===0)assert.ok(clues.every(c=>c.n===1));
    assert.equal(clues.map(c=>c.name[level===2?c.name.length-c.n:c.n-1]).join(''),word);
  }
}

const {rollFaces,rollRoute}=load('kupun-yuzunu-bul','rollFaces,rollRoute');
const start=[0,1,2,3,4,5];
for(const [move,top] of Object.entries({near:5,far:2,left:1,right:4})){
  assert.equal(rollFaces(start,move)[0],top);
  assert.deepEqual(Array.from(Array(4).fill(move).reduce(rollFaces,start)),start);
}
for(let length=1;length<=5;length++){
  for(let i=0;i<50;i++){
    const path=rollRoute(length);
    assert.equal(path.length,length);
    const visited=new Set([start.join()]);
    const faces=path.reduce((prev,move)=>{
      const next=rollFaces(prev,move);
      visited.add(next.join());
      return next;
    },start);
    assert.equal(visited.size,length+1);
    assert.notEqual(faces[0],start[0]);
  }
}

const {buildings,silhouette,otherViews}=load('kup-gorunumu','buildings,silhouette,otherViews');
const sample=[[3,2,0],[2,1,1]];
assert.equal(silhouette(sample,'front').join(),'3,2,1');
assert.equal(silhouette(sample,'right').join(),'2,3');
assert.equal(silhouette(sample,'top').join(),'3,2,0,2,1,1');
for(const [level,layouts] of buildings.entries()){
  assert.equal(layouts.length,8);
  for(const layout of layouts){
    const grid=layout.map(row=>Array.from(row,Number));
    for(const view of ['front','right','top'].slice(0,level+1)){
      const answer=silhouette(grid,view);
      const choices=otherViews(answer,view==='top',view==='top'?grid.length:Math.max(...answer));
      assert.equal(choices.length,4);
      assert.equal(new Set(choices.map(values=>values.join())).size,4);
      assert.ok(choices.includes(answer));
    }
  }
}
console.log(wordLists.flat().length+' kelime, 250 dönüş dizisi ve 24 küp yapısı doğrulandı.');

// Ayna Görüntüsü: tablo istenen sayıda şekil içermeli, dört yansıma da farklı olmalı.
{
  const {mirrorCells}=load('ayna-goruntusu','mirrorCells');
  for(const [n,counts] of [[2,[2,3]],[3,[4,5]],[4,[7,8]]])for(const count of counts)for(let i=0;i<100;i++){
    const cells=mirrorCells(n,count,[0,1,2,3,4,5]);
    assert.equal(cells.filter(v=>v!==null).length,count);
    const flip=(x,y)=>cells.map((_,k)=>cells[(y?n-1-Math.floor(k/n):Math.floor(k/n))*n+(x?n-1-k%n:k%n)]).join();
    assert.equal(new Set([flip(0,0),flip(1,0),flip(0,1),flip(1,1)]).size,4);
  }
}

// Devre Kurma: tur çözülmemiş başlar, kurulan çözüm iki ucu da ampule bağlar.
{
  const {buildCircuit,circuitState}=load('devre-kurma','buildCircuit,circuitState');
  for(const [n,totals] of [[3,[6,8]],[4,[8,10,12,14]],[5,[12,14,16,18,20]]])for(const total of totals)for(let i=0;i<40;i++){
    const {tiles,solved}=buildCircuit(n,total,1);
    assert.equal(circuitState(tiles,n).closed,false);
    assert.equal(circuitState(solved,n).closed,true);
    solved.forEach((t,k)=>{if(t)assert.equal(tiles[k].type,t.type);});
  }
}

// Sayı Piramidi: her adımın sonucu gerçek değere eşit ve pozitif tam sayı.
{
  const {buildPyramid,brickSums}=load('sayi-piramidi','buildPyramid,brickSums');
  for(const level of [0,1,2])for(let round=0;round<8;round++)for(let i=0;i<40;i++){
    const {rows,answer,values,steps}=buildPyramid(level,round);
    for(const [top,left,right] of brickSums(rows))assert.equal(answer[top],answer[left]+answer[right]);
    assert.equal(steps.length,values.filter(v=>v===null).length);
    for(const {index,value} of steps){assert.equal(value,answer[index]);assert.ok(Number.isInteger(value)&&value>0);}
  }
}

// Kim Nerede?: ipuçlarını sağlayan tek bir sıralama var ve hiçbiri gereksiz değil.
{
  const {buildClues,clueMatches,orders}=load('kim-nerede','buildClues,clueMatches,orders');
  for(const level of [0,1,2])for(let i=0;i<150;i++){
    const {n,places,clues}=buildClues(level);
    const found=clueMatches(clues,orders(n));
    assert.equal(found.length,1);
    assert.equal(found[0].join(),places.join());
    for(const clue of clues)assert.ok(clueMatches(clues.filter(c=>c!==clue),orders(n)).length>1);
  }
}
console.log('Ayna Görüntüsü ve üç yeni oyunun turları doğrulandı.');
