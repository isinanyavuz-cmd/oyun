// Tüm oyunlarda aynı seçim kullanılır. Sayfa ilk kez açıldığında Kolay seçilidir.
const levels=['Kolay','Orta','Zor'];
const levelIds=['kolay','orta','zor'];
const levelGroup=$('.levels');
const levelParam=new URLSearchParams(location.search).get('seviye');
let level=Math.max(0,levelIds.indexOf(levelParam || read('seviye','kolay')));

function showLevel(){
  document.body.dataset.level=levelIds[level];
  Array.from(levelGroup.children).forEach((btn,i)=>btn.setAttribute('aria-pressed',i===level));
}
function levelLink(url){
  return level ? url+'?seviye='+levelIds[level] : url;
}
levels.forEach((label,i)=>{
  const btn=document.createElement('button');
  btn.type='button';
  btn.innerHTML='<span aria-hidden="true"><i></i><i></i><i></i></span>'+label;
  btn.title=document.body.dataset.game ? label+' seviyesinde baştan oyna' : label+' seviyesini seç';
  btn.onclick=()=>{
    if(level===i)return;
    level=i;
    save('seviye',levelIds[level]);
    if(location.protocol!=='file:' && (document.body.dataset.game || levelParam)){
      const url=new URL(location.href);
      url.searchParams.set('seviye',levelIds[level]);
      history.replaceState(null,'',url);
    }
    tone([440,554,659].slice(0,level+1));
    showLevel();
    levelGroup.dispatchEvent(new Event('change'));
  };
  levelGroup.append(btn);
});
showLevel();
if(levelIds.includes(levelParam))save('seviye',levelParam);
