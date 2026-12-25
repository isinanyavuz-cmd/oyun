const icons = {
  heart: '<path d="M20.4 5.3c-2.3-2.3-6-2.2-8.4.7-2.4-2.9-6.1-3-8.4-.7C1 7.9 1.7 12 4.1 14.6l6.6 6a2 2 0 0 0 2.6 0l6.6-6c2.4-2.6 3.1-6.7.5-9.3Z"/>',
  sound: '<path d="m11 4-6 5H2v6h3l6 5zM15 8a6 6 0 0 1 0 8M18 4.5a10 10 0 0 1 0 15"/>',
  mute: '<path d="m11 4-6 5H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
  shuffle: '<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4.2-3M14.8 9Q17 6 18 6h3m-3-3 3 3-3 3"/>',
  play: '<path fill="currentColor" d="M6.5 5c0-1.8 1.4-2.4 2.9-1.5l11 7c1.3.8 1.3 2.2 0 3l-11 7c-1.5.9-2.9.3-2.9-1.5z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  brain: '<path d="M12 6c0-5-6-5-6 0q-4 1-3 5c-2 3-1 6 2 7 0 5 7 5 7 1V6c0-5 6-5 6 0q4 1 3 5c2 3 1 6-2 7 0 5-7 5-7 1M6 6q0 2 2 3m10-3q0 2-2 3M5 18q0-3 3-3m11 3q0-3-3-3"/>',
  flask: '<path d="M8 3h8m-7 0v6L3 19q-.9 2 2 2h14q2.9 0 2-2L15 9V3M6.5 13.5c4-3 7.5 3 11 0"/>',
  math: '<path d="M3 6.5h7M6.5 3v7M15 6.5h6M4 15l5 5m0-5-5 5m11-4h6m-6 4h6"/>',
  focus: '<circle cx="12" cy="12" r="9.7"/><circle cx="12" cy="12" r="5.7"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/>',
  back: '<path d="M21 12H3m8-8-8 8 8 8"/>',
  again: '<path d="M3 11a9 9 0 1 1 2.5 7M3 4v7h7"/>',
  star: '<path d="m12 2 3 6.2 7 1-5 4.9 1.2 7L12 18l-6.2 3.1L7 14 2 9.2l7-1z" fill="currentColor"/>'
};
function icon(name) {
  return '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">'+icons[name]+'</svg>';
}
const $ = selector => document.querySelector(selector);
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem('enes-'+key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem('enes-'+key,JSON.stringify(value)); } catch {}
}
let sound = read('ses',true);
if(location.protocol === "file:" && location.search) sound = !location.search.includes("sessiz");
let audio;
function tone(notes=[520]) {
  if (!sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
  notes.forEach((freq,i) => {
    const t = audio.currentTime+i*.105;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(.001,t);
    gain.gain.exponentialRampToValueAtTime(.075,t+.01);
    gain.gain.exponentialRampToValueAtTime(.001,t+.22);
    osc.connect(gain).connect(audio.destination);
    osc.start(t); osc.stop(t+.23);
  });
}
function updateSound() {
  const btn = $('.sound');
  btn.innerHTML = icon(sound?'sound':'mute');
  btn.title = sound?'Sesi kapat':'Sesi aç';
  btn.setAttribute('aria-label',btn.title);
}
$('.sound').onclick = () => {
  sound = !sound; save('ses',sound); updateSound(); tone([440,660]);
};
updateSound();
window.addEventListener('pageshow',e => {
  if (e.persisted) {sound = read('ses',sound); updateSound();}
});
if (location.protocol === 'file:' && document.body.dataset.game) {
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link) {
      link.search=sound?'?sesli':'?sessiz';
      if(link.pathname.endsWith('/gezegen/index.html'))link.search+='&seviye='+levelIds[level];
    }
  });
}
