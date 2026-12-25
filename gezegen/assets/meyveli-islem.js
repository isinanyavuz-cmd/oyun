function playRound(){
  const fruit = shuffle([
    ['elma','Elma'], ['muz','Muz'], ['cilek','Çilek'],
    ['portakal','Portakal'], ['uzum','Üzüm']
  ]);
  const [a,b,c] = shuffle(range((level?8:5)+Math.floor(current/2)).map(i=>i+2+level));
  const label = i => fruit[i][1];
  const img = i => `<img src="../assets/oyuncak/${fruit[i][0]}.webp" alt="${label(i)}">`;
  function row(left,sign,right,value){
    return `<div class="fruit-row">${img(left)}<b>${sign}</b>${img(right)}<b>=</b><span>${value}</span></div>`;
  }
  if(level){
    const clues=level===1 ? [
      row(0,'+',0,2*a),
      current%2?row(0,'×',1,a*b):row(0,'+',1,a+b),
      b>c?row(1,'−',2,b-c):row(2,'−',1,c-b)
    ] : [row(0,'+',1,a+b),row(1,'+',2,b+c),row(0,'+',2,a+c)];
    const hint=level===1?'İlk toplamı ikiye böl. İkinci meyveyi bulunca üçüncü satırdaki çıkarma işaretine bak.':
      'Üç toplamı topla ve ikiye böl. Bu, üç meyvenin toplamı. İkisinin toplamını çıkarınca üçüncüsü kalır.';
    const [left,right]=[[0,2],[1,2],[0,1]][current%3];
    const x=[a,b,c][left],y=[a,b,c][right];
    const op=current===0 && level===1?'+':'×';
    const answer=op==='+'?x+y:x*y;
    question('Soru işareti yerine hangi sayı gelir?',
      '<div class="fruit-box">'+clues.join('')+row(left,op,right,'?')+'</div>',
      'Aynı meyveler aynı sayıyı gösteriyor.');
    const values=[a,b,c].map((v,i)=>label(i)+' = '+v).join(', ');
    numericOptions(answer,values+' → '+x+' '+op+' '+y+' = '+answer,hint);
    return;
  }
  const clues = [row(0,'+',0,2*a)];
  if(current>=1) clues.push(row(current===1?1:0,'+',1,current===1?2*b:a+b));
  if(current>=5) clues.push(row(1,'+',2,b+c));
  const rounds = [
    [0,null,null,a], [0,'+',1,a+b], [1,'+',1,2*b], [0,'×',1,a*b],
    a>b ? [0,'−',1,a-b] : [1,'−',0,b-a],
    [0,'+',2,a+c], [2,'×',1,c*b], [0,'×',2,a*c]
  ];
  const [left,op,right,answer] = rounds[current];
  const task = op ? row(left,op,right,'?') :
    `<div class="fruit-row">${img(left)}<b>=</b><span>?</span></div>`;
  question('Soru işareti yerine hangi sayı gelir?',
    `<div class="fruit-box">${clues.join('')}${task}</div>`,
    'Aynı meyveler aynı sayıyı gösteriyor.');
  const hint = current===0 ? 'İki meyve eşit. Toplamı ikiye böl.' :
    current===1 ? 'İki satırdaki toplamları ayrı ayrı ikiye böl.' :
    'İlk toplamı ikiye böl. Bulduğun değeri ikinci toplamdan çıkar.'+
      (current>=5?' Üçüncü satırda da aynı yolu izle.':'');
  const values = [a,b,c].slice(0,clues.length).map((v,i)=>label(i)+' = '+v).join(', ');
  const result = op ? ' → '+[a,b,c][left]+' '+op+' '+[a,b,c][right]+' = '+answer : '';
  numericOptions(answer,values+result,hint);
}
