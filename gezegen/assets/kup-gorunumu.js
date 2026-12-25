// Her satır arkadan öne, her rakam o karedeki kulenin yüksekliği.
const buildings=[
  [['211'],['121'],['112'],['212'],['221'],['122'],['321'],['231']],
  [
    ['321','211','110'],['332','221','100'],['231','121','110'],['312','211','111'],
    ['322','310','210'],['331','221','120'],['232','211','200'],['322','221','121']
  ],
  [
    ['4321','3211','2210','1100'],['4421','3311','2111','2100'],
    ['4332','3321','2211','1000'],['4221','3211','3200','2100'],
    ['4433','3221','3110','2100'],['4322','3222','3100','1000'],
    ['4331','4320','2210','2110'],['4422','3321','3210','1110']
  ]
];
const blockPaint=[
  ['#ffe08a','#ffb525','#e8840f','sarı'],
  ['#82eaff','#12bded','#0781d6','mavi'],
  ['#ffa5cd','#ff5499','#d32c70','pembe'],
  ['#d4a6ff','#ad6aff','#7135d0','mor']
];
function construction(grid,view){
  const rows=grid.length,cols=grid[0].length,base=Math.max(...grid.flat())*34+4;
  const width=(rows+cols)*32, floor=base+width/2, corner=cols*32;
  const defs=blockPaint.map(([top,front,right],i)=>`
    <linearGradient id="face${i}" x2="0" y2="1">
      <stop stop-color="${top}"/><stop offset=".28" stop-color="${front}"/><stop offset="1" stop-color="${right}"/>
    </linearGradient>`).join('');
  let tiles='', stacks='';
  grid.forEach((row,r)=>row.forEach((height,c)=>{
    const x=(rows+c-r)*32,y=base+(c+r)*16;
    tiles+=`<path d="M${x} ${y}l32 16-32 16-32-16Z" fill="#e4ebff" stroke="#b4c7f1" stroke-width="1.5"/>`;
    for(let z=1;z<=height;z++){
      const [top,front,right]=blockPaint[z-1];
      stacks+=`<g transform="translate(${x} ${y-34*z})" data-row="${r}" data-col="${c}" data-layer="${z}" stroke="white" stroke-width="1.6" stroke-linejoin="round">
        <path d="M0 32L-32 16V50L0 66Z" fill="url(#face${z-1})"/>
        <path d="M0 32L32 16V50L0 66Z" fill="${right}"/>
        <path d="M0 0L32 16L0 32L-32 16Z" fill="${top}"/>
        <path d="M-25 16L0 4L25 16" stroke="#fff9" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M5 35L27 24" stroke="${front}" fill="none" stroke-width="4" stroke-linecap="round"/>
      </g>`;
    }
  }));
  function label(side,x,y,angle){
    const active=view===side;
    return `<g transform="translate(${x} ${y}) rotate(${angle})" fill="${active?'#6936db':'#556d9e'}">
      ${active?'<path d="M-9 -14L0 -23L9 -14Z"/>':''}
      <rect x="-27" y="-12" width="54" height="24" rx="12" stroke="#fff" stroke-width="2"/>
      <text y="5" text-anchor="middle" font-size="15" font-weight="1000" fill="white">${side==='front'?'ÖN':'SAĞ'}</text>
    </g>`;
  }
  return `<svg viewBox="-10 0 ${width+20} ${floor+40}" role="img" aria-label="Ön kenarı solda, sağ kenarı sağda görülen küp yapısı" data-view="${view}" data-rows="${rows}" data-cols="${cols}">
    <defs>${defs}</defs>
    <path d="M0 ${floor-cols*16}l${corner} ${cols*16} ${rows*32} -${rows*16}v8l-${rows*32} ${rows*16}-${corner} -${cols*16}Z" fill="#8aa6dc"/>
    ${tiles}${stacks}
    ${label('front',corner/2-9,floor-cols*8+29,26.565)}
    ${rows>1?label('right',corner+rows*16+9,floor-rows*8+29,-26.565):''}
  </svg>`;
}
function silhouette(grid,view){
  if(view==='top')return grid.flat();
  if(view==='right')return grid.map(row=>Math.max(...row)).reverse();
  return grid[0].map((_,c)=>Math.max(...grid.map(row=>row[c])));
}
function otherViews(answer,top,max){
  // Her yanlış seçenekte en az bir kulenin yeri veya yüksekliği değişir.
  const candidates=[];
  for(const i of range(answer.length)){
    for(const d of [-1,1]){
      if(answer[i]+d<(top?0:1) || answer[i]+d>max)continue;
      const copy=answer.slice();
      copy[i]+=d;
      candidates.push(copy);
    }
  }
  const mirror=answer.slice().reverse();
  if(!top && mirror.join()!==answer.join())candidates.push(mirror);
  return shuffle([answer,...shuffle(candidates).slice(0,3)]);
}
function playRound(){
  const grid=buildings[level][order[current]].map(row=>Array.from(row,Number));
  const view=['front',current%2?'right':'front',['front','right','top'][current%3]][level];
  const title={front:'Önden',right:'Sağdan',top:'Üstten'}[view];
  const top=view==='top';
  const goal=silhouette(grid,view),height=Math.max(...goal);
  const cols=view==='right'?grid.length:grid[0].length;
  const rows=top?grid.length:Math.max(2,height);
  const instruction={
    front:'ÖN yazan kenardan bak. Her sütunda kaç kat görürsün?',
    right:'SAĞ yazan kenardan bak. Yapının önü solunda kalsın.',
    top:'ÖN yazan kenarı altta tut. Her kulenin tepesindeki rengi bul.'
  }[view];
  function projection(values){
    const description=top?values.map(v=>v?blockPaint[v-1][3]:'boş').join(', '):values.join(', ')+' kat';
    const tiles=range(rows*cols).map(i=>{
      const layer=rows-Math.floor(i/cols);
      const color=top?values[i]:values[i%cols]>=layer?layer:0;
      return `<i data-layer="${color}"></i>`;
    }).join('');
    return `<span class="elevation" role="img" aria-label="${description}" style="--columns:${cols}">${tiles}</span>`;
  }
  question(title+' nasıl görünür?',`<div class="blueprint">${construction(grid,view)}</div>`,instruction);
  const hint=top?'Sol alttan başla. Boş karelere ve tepelerin renklerine dikkat et.':
    'Aynı hizadaki en yüksek kuleyi bul. Soldaki ilk sütun '+goal[0]+' katlı.';
  const success=top?'Harika! Her kulenin üst rengini doğru buldun.':
    'Doğru! Soldan sağa kat sayıları '+goal.join(', ')+'.';
  options(otherViews(goal,top,rows),goal,success,hint,projection,'views');
}
