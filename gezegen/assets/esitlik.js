function playRound(){
  const missing=randomInt(2,[9,24,16][level]);
  const k=randomInt(2,level===2?9:7);
  const subtract=current%2===1;
  const value=level===2?missing*k:subtract?k:missing+k;
  const extra=randomInt(1,value-1);
  const slot='<b class="find-value">?</b>';
  const left=level===2?(subtract?k+' × '+slot:slot+' × '+k):
    subtract?(missing+k)+' − '+slot:slot+' + '+k;
  let right=String(value);
  if(level===1 || level===2 && current<4){
    right=current%3===0?(value+extra)+' − '+extra:(value-extra)+' + '+extra;
  }else if(level===2){
    const m=randomInt(2,Math.min(8,value-1));
    const f=Math.floor((value-1)/m);
    right='('+m+' × '+f+') + '+(value-m*f);
  }
  question('İki tarafı eşitle.',`<div class="stage equal-stage">
    <div class="equal-side">${left}</div><b class="equal-sign">=</b><div class="equal-side">${right}</div>
    </div>`,'Soru işaretinin yerine hangi sayı gelmeli?');
  numericOptions(missing,left.replace(slot,missing)+' = '+right,
    level===2?'Sağ tarafı hesapla. Bulduğun sayıyı '+k+' sayısına böl.':
    level===1?'Önce sağ taraftaki işlemi yap. Sonra soldaki eksik sayıyı bul.':
    subtract?'Büyük sayıdan sağdaki sayıyı çıkar.':'Sağdaki sayıdan '+k+' çıkar.');
  $('.choices').addEventListener('click',e=>{
    if(e.target.closest('.right'))$('.find-value').textContent=missing;
  });
}
