const categories = {
  'Tümü':'grid', 'BİLSEM':'brain', 'Bilim':'flask', 'Matematik':'math', 'Dikkat':'focus'
};
const games = [
  ['Şekil Örüntüleri','BİLSEM','sekil-oruntuleri'],
  ['Gezegen Avı','Bilim','gezegen-avi'],
  ['Hızlı İşlem','Matematik','hizli-islem'],
  ['Hafıza Kartları','Dikkat','hafiza-kartlari'],
  ['Farklı Olanı Bul','Dikkat','farkli-olani-bul'],
  ['Bilim Laboratuvarı','Bilim','bilim-laboratuvari'],
  ['Küp Sayma','BİLSEM','kup-sayma'],
  ['Sayı Dizileri','Matematik','sayi-dizileri'],
  ['Parça Birleştirme','BİLSEM','parca-birlestirme'],
  ['Terazi','Bilim','terazi'],
  ['Meyveli İşlem','Matematik','meyveli-islem'],
  ['Ok Yolu','Dikkat','ok-yolu'],
  ['Simetri','BİLSEM','simetri'],
  ['Gölge Bulma','Bilim','golge-bulma'],
  ['Sayı Makinesi','Matematik','sayi-makinesi'],
  ['Görsel Hafıza','Dikkat','gorsel-hafiza'],
  ['Döndürme','BİLSEM','dondurme'],
  ['Şeffaf Kâğıt','Bilim','seffaf-kagit'],
  ['Mini Sudoku','Matematik','mini-sudoku'],
  ['Farkı Bul','Dikkat','farki-bul'],
  ['Şekil Tablosu','BİLSEM','sekil-tablosu'],
  ['Sayı Hafızası','Dikkat','sayi-hafizasi'],
  ['Ayna Görüntüsü', 'Bilim', 'ayna-goruntusu'],
  ['Şekil Şifresi', 'Matematik', 'sekil-sifresi'],
  ['Şekil Benzetmesi', 'BİLSEM', 'sekil-benzetmesi'],
  ['Aynısını Bul', 'Dikkat', 'aynisini-bul'],
  ['Küp Açılımı', 'Bilim', 'kup-acilimi'],
  ['Eşitlik', 'Matematik', 'esitlik'],
  ['Desen Tamamlama', 'BİLSEM', 'desen-tamamlama'],
  ['Üst Üste Çizgiler', 'Dikkat', 'ust-uste-cizgiler'],
  ['Katlama', 'Bilim', 'katlama'],
  ['Şekil Sayma', 'Matematik', 'sekil-sayma'],
  ['Küpün Yüzünü Bul', 'BİLSEM', 'kupun-yuzunu-bul'],
  ['Küp Görünümü', 'Matematik', 'kup-gorunumu'],
  ['Şifre Çözme', 'Dikkat', 'sifre-cozme'],
  ['Devre Kurma', 'Bilim', 'devre-kurma'],
  ['Sayı Piramidi', 'Matematik', 'sayi-piramidi'],
  ['Kim Nerede?', 'BİLSEM', 'kim-nerede']
].map(([name,category,id],index)=>({name,category,id,index}));
const favorites = new Set(read('favoriler',[]));
let filter = 'Tümü', onlyFavorites = false;
const chips = $('.filters'), grid = $('.cards');
Object.entries(categories).forEach(([label,symbol]) => {
  const btn = document.createElement('button');
  btn.innerHTML = icon(symbol)+label;
  btn.onclick = () => {filter = label; tone(); render();};
  chips.append(btn);
});
function favLabel(game) {
  return game.name + (favorites.has(game.id)?' oyununu favorilerden çıkar':' oyununu favorilere ekle');
}
// Seçili seviyede kazanılmış en iyi sonuç. Hiç oynanmamış oyunda rozet görünmez.
function recordBadge(game) {
  const best = read('rekor-'+game.id+(level?'-'+levelIds[level]:''),null);
  if (!Number.isFinite(best)) return '';
  if (game.id==='hafiza-kartlari') return `<span class="record">${icon('star')}${best} hamle</span>`;
  const total = game.id==='hizli-islem' ? 10 : game.id==='parca-birlestirme' ? [8,6,4][level] : 8;
  const stars = Math.min(best,total);
  return `<span class="record${stars===total?' full':''}" role="img" aria-label="Rekorun ${total} üzerinden ${stars} yıldız">${icon('star')}${stars} / ${total}</span>`;
}
function render() {
  $('#favorites').setAttribute('aria-pressed',onlyFavorites);
  $('#list-title').firstChild.nodeValue = onlyFavorites?'Favorilerim':'Oyunlar';
  [...chips.children].forEach(b=>b.setAttribute('aria-pressed',b.textContent===filter));
  const shown = games.filter(g=>(!onlyFavorites || favorites.has(g.id)) && (filter==='Tümü'||g.category===filter));
  $('#total').textContent = shown.length;
  grid.innerHTML = shown.map((g,i)=>`
    <article class="card">
      <a class="launch" href="${levelLink('oyunlar/'+g.id+'.html')}">
        <div class="cover"><img src="assets/kapak-${g.index}.webp" alt="" width="828" height="462"${i<8?'':' loading="lazy"'}>${recordBadge(g)}</div>
        <div class="details">
          <div><h3>${g.name}</h3><span class="tag ${categories[g.category]}">${icon(categories[g.category])}${g.category}</span></div>
          <span class="play">${icon('play')}</span>
        </div>
      </a>
      <button class="like" aria-pressed="${favorites.has(g.id)}" aria-label="${favLabel(g)}">${icon('heart')}</button>
    </article>`).join('');
  if (!shown.length) {
    grid.innerHTML = `<div class="empty">${icon('heart')}<h3>${favorites.size?'Bu kategoride favorin yok.':'Henüz favorin yok.'}</h3><p>Sevdiğin bir oyunun kalbine dokun, burada görünsün.</p><button>Tüm oyunları göster</button></div>`;
    $('.empty button').onclick = () => $('#favorites').click();
  }
  grid.querySelectorAll('.like').forEach((btn,i)=>{
    const g = shown[i];
    btn.onclick = () => {
      if(favorites.has(g.id)) favorites.delete(g.id);
      else favorites.add(g.id);
      save('favoriler',[...favorites]);
      tone(favorites.has(g.id)?[660,880]:[440]);
      if (onlyFavorites) {render(); return;}
      btn.setAttribute('aria-pressed',favorites.has(g.id));
      btn.setAttribute('aria-label',favLabel(g));
    };
  });
}
$('#favorites').onclick = () => {
  onlyFavorites = !onlyFavorites; filter = 'Tümü'; tone(); render();
};
grid.addEventListener('click',event => {
  const a = event.target.closest('.launch');
  if(a && location.protocol==='file:') a.search=levelLink('')+(level?'&':'?')+(sound?'sesli':'sessiz');
});
$('#random').onclick = () => {
  const links = grid.querySelectorAll('a');
  if(links.length) links[Math.floor(Math.random()*links.length)].click();
  else {
    const url=new URL(levelLink('oyunlar/'+games[Math.floor(Math.random()*games.length)].id+'.html'),location.href);
    if(!sound)url.searchParams.set('sessiz','');
    location.href=url;
  }
};
levelGroup.addEventListener('change',render);
window.addEventListener('pageshow',e=>{
  if(!e.persisted)return;
  level=Math.max(0,levelIds.indexOf(read('seviye',levelIds[level])));
  showLevel();
  render();
});
render();
