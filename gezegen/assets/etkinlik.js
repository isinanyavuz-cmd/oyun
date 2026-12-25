// Birden fazla doğru dokunuş gerektiren turlarda diğer seçimleri açık tut.
function retry(message){
  missed=true;
  feedback.className='feedback hint';
  feedback.textContent=message;
  tone([310,220]);
}
function progressTone(){
  feedback.textContent='';
  feedback.className='feedback';
  tone([580,740]);
}
const tokens=['Yıldız','Kalp','Elmas','Ay','Yonca','Şimşek'];
function gem(index){
  return `<img class="gem" src="../assets/sekiller/${index}.webp" alt="${tokens[index]}" draggable="false">`;
}
const animals=['Deniz kaplumbağası','Palyaço balığı','Ahtapot','Denizatı','Denizyıldızı','Yengeç',
  'Balina','Denizanası','Melek balığı','Deniz kabuğu','Yunus','Balon balığı'];
function animal(index,flip=false){
  return `<img class="swimmer${flip?' flipped':''}" src="../assets/deniz/${index}.webp" alt="${animals[index]}" draggable="false">`;
}
function coordinates(i,size){
  return (Math.floor(i/size)+1)+'. satır, '+(i%size+1)+'. sütun';
}
