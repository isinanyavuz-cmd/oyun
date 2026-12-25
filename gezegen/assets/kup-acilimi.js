// Her kare için sağ, yukarı ve dış yönlerini tut. İşaretli 1, 2, 3 sayıları
// üç uzay eksenini gösterir. Ortak kenardan geçerken 90 derece katla.
function faceNormals(net){
  const basis=[[1,2,3]];
  const queue=[0];
  for(const i of queue){
    const [right,up,out]=basis[i];
    const [x,y]=net[i];
    const sides=[
      [x+1,y,[-out,up,right]], [x-1,y,[out,up,-right]],
      [x,y+1,[right,out,-up]], [x,y-1,[right,-out,up]]
    ];
    for(const [a,b,axes] of sides){
      const j=net.findIndex(([c,r])=>c===a&&r===b);
      if(j>=0 && !basis[j]){basis[j]=axes;queue.push(j);}
    }
  }
  return basis.map(axes=>axes[2]);
}
function cubeRight(up,front){
  const axis=6-Math.abs(up)-Math.abs(front);
  const sign=Math.abs(up)%3+1===Math.abs(front)?1:-1;
  return axis*sign*Math.sign(up*front);
}
function playRound(){
  const x=level===0?1:randomInt(0,3),y=level===0?1:randomInt(0,3);
  let net=[[0,1],[1,1],[2,1],[3,1],[x,0],[y,2]];
  const turned=level && current%2;
  if(turned)net=net.map(([c,r])=>[2-r,c]);
  const normals=faceNormals(net);
  const symbols=shuffle(range(6));
  const front=level?randomInt(0,5):pick([0,1,2,3]);
  const up=pick(range(6).filter(i=>Math.abs(normals[i])!==Math.abs(normals[front])));
  const side=normals.indexOf(cubeRight(normals[up],normals[front]));
  const goal=level===2?side:normals.indexOf(-normals[front]);
  const name=i=>tokens[symbols[i]];
  const tile=(pos,i,color)=>`<g transform="matrix(${pos})">
    <rect width="100" height="100" rx="9" fill="${color}" stroke="#fff" stroke-width="3"/>
    ${i===null?'<text x="50" y="71" fill="#6232ae" text-anchor="middle" font-weight="1000" font-size="62">?</text>':
      `<image href="../assets/sekiller/${symbols[i]}.webp" x="12" y="12" width="76" height="76"/>`}
    </g>`;
  const cube=reveal=>`<svg viewBox="0 0 210 190" aria-hidden="true">
      ${tile('.95 .38 -.95 .38 105 5',up,'#fefbff')}
      ${tile('.95 .38 0 1 10 43',front,'#d8eaff')}
      ${tile('.95 -.38 0 1 105 81',level===2&&!reveal?null:side,level===2?'#ffec8b':'#c9bcfa')}
    </svg>`;
  const squares=net.map(([c,r],i)=>`<button data-face="${i}" style="grid-column:${c+1};grid-row:${r+1}"
    ${i===front||level===2&&i===up?'disabled':''}>${gem(symbols[i])}</button>`).join('');
  question(level===2?'Sağ yüzde hangi şekil var?':'Karşı yüzde hangi şekil var?',`
    <div class="stage cube-stage">
      <div class="cube-sample">${cube(false)}</div>
      <div class="net" style="--cols:${turned?3:4};--rows:${turned?4:3}">${squares}</div>
    </div>`,level===2?`Önde ${name(front)}, üstte ${name(up)} var. Sağdaki yüzü açılımdan seç.`:
      `Öndeki ${name(front)} şeklinin tam arkasına gelen yüzü açılımdan seç.`);
  const buttons=Array.from(board.querySelectorAll('.net button'));
  buttons.forEach((btn,i)=>btn.onclick=()=>{
    if(i!==goal){
      wrong(level===2?'Öndeki şekli kendine doğru tut. Üstteki şekli yukarı getir. Sağında ne kaldı?':
        'Karşılıklı yüzler ortak kenar paylaşmaz. Öndeki yüze komşu olanları ele.',btn);
      return;
    }
    if(level===2)$('.cube-sample').innerHTML=cube(true);
    correct(level===2?'Sağdaki şekil '+name(i)+'!':name(front)+' ile '+name(i)+' karşılıklı iki yüzde.',btn);
  });
}
