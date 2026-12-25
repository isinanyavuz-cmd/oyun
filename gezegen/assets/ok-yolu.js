function playRound(){
  const size = (current<4 ? 4 : 5)+level;
  const steps = 3+current+4*level;
  const directions = [
    {dx:1,dy:0,angle:0,name:'Sağa'}, {dx:0,dy:1,angle:90,name:'Aşağı'},
    {dx:-1,dy:0,angle:180,name:'Sola'}, {dx:0,dy:-1,angle:270,name:'Yukarı'}
  ];
  // Kendini kesmeyen, sınırların içinde kalan bir rota üret.
  const path = [randomInt(0,size*size-1)], arrows = [];
  function extend(){
    if(arrows.length===steps) return true;
    const from = path[path.length-1];
    for(const d of shuffle(directions)){
      const x = from%size+d.dx, y = Math.floor(from/size)+d.dy;
      const to = y*size+x;
      if(x<0 || y<0 || x>=size || y>=size || path.includes(to)) continue;
      path.push(to); arrows.push(d);
      if(extend()) return true;
      arrows.pop(); path.pop();
    }
    return false;
  }
  extend();
  const end = path[steps];
  const trail = arrows.map(d=>`
    <span class="arrow-key" data-angle="${d.angle}" aria-label="${d.name}" role="img">
      <svg viewBox="0 0 32 32" style="transform:rotate(${d.angle}deg)" aria-hidden="true">
        <path fill="white" d="M4 12h12V6q0-3 3-1l10 9q2 2 0 4l-10 9q-3 2-3-1v-6H4q-2 0-2-2v-4q0-2 2-2"/>
      </svg>
    </span>`).join('');
  const cells = range(size*size).map(i=>`
    <button aria-label="${Math.floor(i/size)+1}. satır, ${i%size+1}. sütun${i===path[0]?', robotun başlangıcı':''}" class="${i===path[0]?'start':''}"></button>`).join('');
  question('Robot hangi kareye ulaşır?',
    `<div class="route"><div class="commands" style="--cols:${steps>10?Math.ceil(steps/2):steps}">${trail}</div>
      <div class="map" style="--size:${size}">${cells}
        <img class="robot" src="../assets/oyuncak/robot.webp" alt="">
      </div></div>`,
    steps>10?'Okları üst sıradan başlayarak soldan sağa izle. Robot nerede durur?':
      'Her ok bir adım. Robotun duracağı kareyi seç.');
  const robot = $('.robot'), keys = board.querySelectorAll('.arrow-key');
  const squares = board.querySelectorAll('.map button');
  function position(i){
    robot.style.transform='translate('+(i%size*100)+'%, '+(Math.floor(i/size)*100)+'%)';
  }
  position(path[0]);
  let attempts=0;
  squares.forEach((btn,i)=>{
    btn.onclick=()=>{
      if(i!==end){
        attempts++;
        const first = Math.min(attempts,steps-1);
        squares[path[first]].classList.add('clue');
        keys[first-1].classList.add('used');
        wrong(first+'. adımdaki kareyi işaretledim. Kalan okları oradan izle.',btn);
        return;
      }
      feedback.textContent='';
      feedback.className='feedback';
      squares.forEach(cell=>{
        cell.disabled=true;
        cell.classList.remove('wrong','clue');
      });
      btn.innerHTML=icon('star');
      keys.forEach(key=>key.classList.remove('used'));
      const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : [320,255,205][level];
      let step=0;
      function walk(){
        if(step===steps){
          correct('Hedefe ulaştın! Robot '+steps+' adım attı.',btn);
          return;
        }
        squares[path[step]].classList.add('visited');
        keys[step].classList.add('used');
        position(path[++step]);
        tone([360+step*40]);
        timeout=setTimeout(walk,delay);
      }
      robot.classList.add('walking');
      walk();
    };
  });
}
