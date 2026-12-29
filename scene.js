const modes = ['Descansar','Almoçar','Brincar','Dormir','Passear','Café','Trabalhar','Academia','Pedir almoço'];
const schedule = [3,3,3,3,3,3,3,5,5,6,6,6,1,6,6,6,6,6,7,7,0,2,3,3];
function activityAt(hour,minute) {
  return hour===11 && minute>=45 ? 8 : schedule[hour];
}
function draw(ctx, frame, mode = 0, night = [0,2,3,7].includes(mode), code = 0) {
  const box = (x,y,w,h,c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x,y,w,h);
  };
  const ink='#573344', fur='#ff9741', cream='#fff1cc', rose='#ed7185';
  const sleep=mode===3, eat=mode===1, play=mode===2, walk=mode===4;
  const wave=[0,1,2,1,0,-1,-2,-1][frame%8];
  const lift=Math.abs(wave);
  const clouds=code>=2, rain=code>=51;
  const wood=night?'#704765':'#b86552';
  box(0,0,80,80,night?'#695683':clouds?'#d6beca':'#ffcbb2');
  for(let x=2;x<80;x+=6) box(x,0,1,49,night?'#735d91':clouds?'#cab1c1':'#ffbba9');
  box(0,48,80,32,wood);
  for(let y=51;y<79;y+=7){
    box(0,y,80,6,night?'#96627a':'#eaa074');
    for(let x=y%2?14:3;x<80;x+=26) box(x,y,1,6,wood);
  }
  // Window, curtains and a hanging moon
  box(5,5,33,33,wood);
  box(6,6,31,30,cream);
  const sky=night?(rain?'#20213d':'#30355f'):(clouds?'#839bb9':'#8bd4de');
  box(8,8,27,26,sky);
  if(!rain){
    box(12,11,6,7,'#ffdf77');
    if(night) box(14,10,5,6,sky);
  }
  if(night&&!clouds) {
    for(const [x,y] of [[26,12],[30,18],[16,26],[27,29]]) box(x,y,1,1,cream);
  }
  if(clouds||code===1){
    const cloud=night?'#827aa4':rain?'#b7c1d2':'#f7ede6';
    for(const [x,y] of [[22,12],[9,17],[22,25]].slice(0,clouds?3:1)){
      box(x+3,y,5,2,cloud); box(x,y+2,11,3,cloud);
    }
  }
  if(rain) for(let i=0;i<12;i++){
    const y=9+(frame*3+i*7)%22;
    box(10+i*2,y,1,3,night?'#98b8ed':'#e3ffff');
  }
  box(20,7,2,28,cream); box(7,21,29,2,cream);
  for(let y=6;y<36;y++) {
    const w=2+Math.floor(Math.abs(25-y)/4);
    box(4,y,w,1,rose); box(39-w,y,w,1,rose);
  }
  box(3,36,37,3,wood);
  box(51,25,26,3,wood);
  for(let i=0;i<3;i++){
    box(53+i*4,16-i,3,9+i,[rose,cream,'#438d84'][i]);
    box(53+i*4,21,3,1,ink);
  }
  box(68,19,6,6,cream); box(67,19,8,2,rose);
  box(70,10,2,9,'#346c5d'); box(66,12,5,4,'#599b66'); box(71,9,5,4,'#75bd77');
  for(const [y,w,c] of [[55,53,ink],[54,53,rose],[57,63,rose],[60,69,rose],[59,57,cream],[61,61,cream],[62,54,'#ffad99']])
    box(Math.floor((80-w)/2),y,w,76-y-(w===53?0:2),c);
  const x=walk?13+Math.abs(12-frame)*2:play?32:27;
  const y=sleep?50:play?38-lift*2:40;
  const rect=(a,b,w,h,c)=>box(x+a,y+b,w,h,c);
  // Tail and body
  for(const d of [0,1]){
    for(let i=0;i<11;i++){
      const tx=19+Math.min(i,6)+Math.round(wave*i/10);
      const ty=(sleep?9:16)-Math.max(0,i-5)*2;
      rect(tx+d,ty+d,6-2*d,6-2*d,d?(i>8?cream:fur):ink);
    }
  }
  rect(4,9,21,sleep?7:14,ink); rect(5,10,19,sleep?5:12,fur);
  if(!sleep) rect(9,14,8,8,cream);
  for(const i of [0,1]) rect(4+i*12-(play&&!i?lift*3:0),sleep?14:21+(walk&&i===frame%2?2:0),6,3,cream);
  const dy=eat?5+lift*2:sleep?Math.floor(frame%12/6):0;
  const head=(a,b,w,h,c)=>rect(a,b+dy,w,h,c);
  for(const a of [1,16]){
    for(let j=0;j<6;j++) head(a+(a===1?0:5-j),j-5,j+2,1,ink);
    head(a+2,-2,3,3,rose);
  }
  head(0,0,24,14,ink); head(2,14,20,2,ink);
  head(1,1,22,12,fur); head(3,13,18,2,fur);
  for(const a of [8,11,14]) head(a,1,2,3,'#da6228');
  for(const a of [5,16]){
    if(sleep||frame%24===0||eat&&lift===2) head(a-1,8,4,1,ink);
    else head(a,6,2,3,ink);
    head(a-1,10,4,2,rose);
  }
  head(11,9,2,2,ink); head(10,11,4,1,ink);
  if(mode===5){
    // Breakfast table, toast and steaming coffee
    box(17,63,46,5,wood); box(18,63,44,2,cream);
    box(23,58,12,6,ink); box(24,59,10,4,'#ffbf60');
    box(27,60,4,2,cream);
    box(50,56,6,6,ink); box(51,57,4,4,cream);
    box(41,54,11,10,ink); box(42,55,9,8,rose);
    box(43,55,7,2,'#814730'); box(45,59,3,2,cream);
    for(let j=0;j<3;j++) box(47+wave*(j%2),51-j*2-lift,2,2,cream);
  }
  if(mode===6){
    // Laptop, code and typing paws
    box(12,65,56,5,wood); box(12,65,56,2,cream);
    box(16,48,21,17,ink); box(18,50,17,12,'#353458');
    for(let i=0;i<4;i++) box(20+i%2*2,52+i*2,5+(frame+i)%6,1,[rose,'#97efd2',cream,rose][i]);
    box(15,63,37,2,ink); box(37,62,14,1,'#aba1c2');
    for(let i=0;i<2;i++) box(38+7*i,59+(frame+i)%2,5,3,cream);
    box(56,56,7,9,rose); box(57,57,5,2,ink);
  }
  if(mode===7){
    head(0,1,24,2,'#53c8b7'); head(21,0,3,4,cream);
    box(9,66,62,4,'#497886');
    for(const a of [17,49]){
      const h=51+wave*3;
      box(a+5,h+1,4,61-h,fur);
      box(a,h,14,2,ink);
      for(const b of [a,a+10]){
        box(b,h-3,4,8,ink); box(b+1,h-2,2,6,'#b28ee9');
      }
      box(a+5,h-1,4,4,cream);
    }
  }
  if(mode===8){
    // A paw waves next to an empty bowl and a fish-shaped wish.
    const paw=50+wave;
    box(22,paw,7,9,ink); box(23,paw+1,5,7,cream);
    box(24,paw+3,3,2,rose);
    box(31,65,17,3,ink); box(33,68,13,3,rose); box(33,66,13,1,cream);
    if(wave>0) head(10,11,4,3,ink);
    const top=20-lift;
    box(39,top,22,14,ink); box(37,top+2,26,10,ink);
    box(40,top+1,20,12,cream); box(38,top+3,24,8,cream);
    box(43,top+13,4,2,ink); box(41,top+15,3,2,ink);
    box(43,top+5,10,5,rose); box(45,top+4,6,7,rose);
    box(45,top+6,2,2,ink);
    for(let i=0;i<4;i++) box(53+i,top+7-i,1,1+2*i,rose);
  }
  if(eat){
    box(30,63,15,3,wood); box(28,65,19,3,ink); box(30,67,15,4,rose); box(36,68,3,2,cream);
  }
  if(play){
    const bx=19+wave*3, by=61-lift;
    box(8,70,15,1,ink); box(bx,by,10,9,ink); box(bx+1,by+1,8,7,'#599b99');
    for(let i=0;i<6;i++) box(bx+2+i,by+6-i,2,1,cream);
  }
  if(sleep){
    const z=43-Math.floor(frame%12/2);
    box(50,z,5,1,cream); box(50,z+4,5,1,cream);
    for(let i=1;i<4;i++) box(54-i,z+i,1,1,cream);
  }
}
const brasilia = new Intl.DateTimeFormat('pt-BR',{
  timeZone:'America/Sao_Paulo',hourCycle:'h23',hour:'2-digit',minute:'2-digit'
});
if(typeof module !== 'undefined') module.exports=Object.assign(draw,{schedule,modes,activityAt,brasilia});
else {
  const ctx=document.querySelector('canvas').getContext('2d');
  ctx.translate(0,21);
  ctx.scale(3,3);
  const select=document.querySelector('select');
  modes.forEach((name,i)=>select.add(new Option(name,i)));
  let frame=1;
  function render(){
    const time=brasilia.format(new Date());
    const mode=select.value==='auto'?activityAt(...time.split(':').map(Number)):Number(select.value);
    document.querySelector('output').value=time+' · '+modes[mode];
    const sky=skyState(time);
    draw(ctx,frame,mode,sky.night,sky.code);
    drawPanel(ctx,time);
  }
  window.render=render;
  select.onchange=render;
  document.querySelector('#sky').onchange=render;
  refreshWeather();
  render();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    setInterval(()=>{frame=frame%24+1;render()},150);
  else setInterval(render,10000);
}
