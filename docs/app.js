import { profiles, scenarios } from "./data.js";
const $ = id => document.getElementById(id);
let profile = profiles.kart;
let laps = profile.laps;
let reference = profile.reference;
let record = laps[8].time;
const titles = {report:'Raport sesji',coach:'Trener AI',progress:'Postępy',data:'Architektura'};
const format = value => value.toFixed(2).replace('.', ',') + ' s';
const loss = value => (value ? '+' : '') + format(value);
let lap = 7, sector = 1, time = 0, replay = 0, lastFrame = 0, view = 'report';
let flowTimer, demoTimer, answerMode;
const canvas = $('track'), ctx = canvas.getContext('2d');
const points = [[.22,.72],[.13,.65],[.105,.48],[.15,.28],[.29,.21],[.39,.40],[.49,.43],[.57,.22],[.69,.16],[.83,.24],[.89,.38],[.81,.49],[.68,.46],[.63,.65],[.72,.80],[.61,.87],[.48,.76],[.36,.74]];
const samples = [];
for(let i=0;i<points.length;i++){
  const p = [-1,0,1,2].map(n=>points[(i+n+points.length)%points.length]);
  for(let j=0;j<20;j++){
    const t=j/20;
    samples.push([0,1].map(k=>{
      const [a,b,c,d]=p.map(pt=>pt[k]);
      return .5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
    }));
  }
}
function draw(){
  const {width:w,height:h}=canvas.getBoundingClientRect();
  if(!w || !h)return;
  const scale=window.devicePixelRatio || 1;
  if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
    canvas.width=Math.round(w*scale);
    canvas.height=Math.round(h*scale);
  }
  ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
  function stroke(coordinates,color,width,closed=false){
    ctx.beginPath();
    coordinates.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    if(closed)ctx.closePath();
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
  }
  for(let x=0;x<w;x+=24)stroke([[x,0],[x,h]],'#233239',.6);
  for(let y=0;y<h;y+=24)stroke([[0,y],[w,y]],'#233239',.6);
  const road=samples.map(([x,y])=>[x*w,y*h]);
  const driver=road.map(([x,y],i)=>[x+Math.sin(i*.038)*4,y+3]);
  stroke(road,'#536351',26,true);stroke(road,'#28362e',23,true);
  const edge=[0,112,250,360];
  stroke(road.slice(edge[sector],edge[sector+1]+1).concat(sector===2?[road[0]]:[]),'#465635',21);
  stroke(road,'#91abff',2,true);stroke(driver,'#d4fc71',2,true);
  ctx.font='600 12px system-ui';ctx.fillStyle='#b9c9b9';ctx.fillText('START',w*.21,h*.72+30);
  ctx.fillStyle=sector===1?'#d4fc71':'#b9c9b9';ctx.fillText(profile.focus.toUpperCase(),w*.64,h*.12);
  function position(cumulative){
    let elapsed=time;
    for(let i=0;i<3;i++){
      if(elapsed<cumulative[i])return Math.floor(edge[i]+(edge[i+1]-edge[i])*elapsed/cumulative[i]);
      elapsed-=cumulative[i];
    }
    return 0;
  }
  for(const [path,index,col] of [[road,position(reference),'#91abff'],[driver,position(reference.map((s,i)=>s+laps[lap].sectors[i])),'#d4fc71']]){
    const [x,y]=path[index];
    ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#121a15';ctx.lineWidth=2;ctx.stroke();
  }
}
function updateTime(){
  $('seek').value=time;$('clock').value=format(time);draw();
}
function pause(){
  cancelAnimationFrame(replay); replay=0; $('play').textContent='Odtwórz';
}
function play(){
  if(replay){pause();return}
  if(time>=laps[lap].time)time=0;
  $('play').textContent='Wstrzymaj';
  lastFrame=performance.now();
  function frame(now){
    time=Math.min(laps[lap].time,time+(now-lastFrame)*laps[lap].time/12000);
    lastFrame=now;updateTime();
    if(time>=laps[lap].time){pause();return}
    replay=requestAnimationFrame(frame);
  }
  replay=requestAnimationFrame(frame);
}
function updateAnswer(){
  const difference=laps[lap].sectors[1];
  $('answer').textContent=answerMode==='evidence'
    ? (difference ? 'Sektor 2 był wolniejszy od sektora referencyjnego o '+format(difference)+'. ' + profile.evidence : 'Wybrane okrążenie jest rekordem osobistym i stanowi punkt odniesienia dla pozostałych okrążeń.')
    : answerMode==='measure' ? 'Porównaj czas sektora 2 w kilku przejazdach na tym samym torze, przy podobnych warunkach.' : '';
}
function updateReport(){
  const selected=laps[lap], difference=selected.sectors[sector];
  $('legend').textContent='Okrążenie '+lap;
  $('lap-time').textContent=format(selected.time);
  $('lap-delta').textContent=lap===8?'Rekord osobisty tej sesji':loss(selected.time-record)+' względem rekordu';
  document.querySelectorAll('[data-lap]').forEach(button=>button.setAttribute('aria-pressed',Number(button.dataset.lap)===lap));
  document.querySelectorAll('[data-sector]').forEach((button,i)=>{
    button.setAttribute('aria-pressed',i===sector);button.querySelector('b').textContent=loss(selected.sectors[i]);
  });
  $('sector-title').textContent=sector===1?profile.focus:'Sektor '+(sector+1);
  $('sector-note').textContent=difference ? (sector===1?'Tu wypada największa różnica względem rekordu. ':'Różnica czasu względem rekordu. ')+loss(difference) : 'Wybrane okrążenie jest punktem odniesienia.';
  $('coach-note').textContent=lap===8
    ? 'Zachowaj to okrążenie jako punkt odniesienia. W następnej sesji sprawdź, czy potrafisz powtórzyć linię w sektorze 2 i zbliżyć się do czasu z tej sesji.'
    : profile.coach;
  $('seek').max=selected.time;updateTime();updateAnswer();
}
function show(next){
  pause(); clearInterval(flowTimer); $('flow-play').disabled=false;
  view=next;
  for(const id in titles){const el=$(id);el.hidden=id!==view;el.classList.remove('enter')}
  const current=$(view);void current.offsetWidth;current.classList.add('enter');
  $('title').textContent=titles[view];
  document.querySelectorAll('[data-view]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.view===view));
  if(view==='report')draw();
}
function animateFlow(){
  clearInterval(flowTimer);
  const steps=[...document.querySelectorAll('.step')];
  let index=0;
  $('flow-play').disabled=true;
  function paint(){
    steps.forEach((step,i)=>{step.classList.toggle('active',i===index);step.classList.toggle('done',i<index)});
    if(index===steps.length){clearInterval(flowTimer);$('flow-play').disabled=false;$('flow-status').textContent='Raport i wskazówka są gotowe.';return}
    $('flow-status').textContent='Etap '+(index+1)+' z '+steps.length;
    index++;
  }
  paint();flowTimer=setInterval(paint,1000);
}
function stopDemo(){
  clearTimeout(demoTimer);demoTimer=0;$('demo').textContent='Odtwórz demo';
}
$('demo').onclick=()=>{
  if(demoTimer){stopDemo();pause();clearInterval(flowTimer);$('flow-play').disabled=false;return}
  lap=7;sector=1;time=0;updateReport();show('report');play();
  $('demo').textContent='Zatrzymaj prezentację';
  const timeline=[['coach',12000],['progress',6000],['data',6500]];
  function advance(){
    const next=timeline.shift();
    if(!next){stopDemo();return}
    show(next[0]);if(view==='data')animateFlow();
    demoTimer=setTimeout(advance,next[1]);
  }
  demoTimer=setTimeout(advance,12500);
};
$('play').onclick=()=>{stopDemo();play()};
$('seek').oninput=()=>{stopDemo();pause();time=Number($('seek').value);updateTime()};
$('flow-play').onclick=()=>{stopDemo();animateFlow()};
document.querySelectorAll('[data-view],[data-go]').forEach(b=>b.onclick=()=>{stopDemo();show(b.dataset.view || b.dataset.go)});
document.querySelectorAll('[data-lap]').forEach(b=>b.onclick=()=>{stopDemo();pause();lap=Number(b.dataset.lap);time=0;updateReport()});
document.querySelectorAll('[data-sector]').forEach(b=>b.onclick=()=>{
  stopDemo();pause();sector=Number(b.dataset.sector);
  time=reference.slice(0,sector).reduce((total,part,i)=>total+part+laps[lap].sectors[i],0);
  updateReport();
});
document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{stopDemo();answerMode=b.dataset.answer;updateAnswer()});
document.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>{
  stopDemo();document.querySelectorAll('[data-rate]').forEach(option=>option.setAttribute('aria-pressed',option===b));
  $('rating').textContent='Ocena przyjęta w tej demonstracji.';
});
new ResizeObserver(draw).observe(canvas);
function renderProfile(){
  $('venue').textContent = profile.label + ' · ' + profile.venue;
  $('record').textContent = 'Rekord ' + format(record);
  $('sensor').textContent = profile.sensor;
  $('timing').textContent = profile.timing;
  canvas.setAttribute('aria-label', 'Mapa demonstracyjna. Dwa znaczniki porównują pozycję pojazdu podczas wybranego okrążenia i rekordu. Punkt analizy: ' + profile.focus + '.');
  const times = [record + 1.55, record + 1.10, record + .76, record];
  const base = Math.floor(record) - 3;
  $('trend').textContent = 'Ten sam tor · poprawa o ' + format(times[0] - record) + ' od pierwszej sesji';
  $('chart').replaceChildren(...times.map((value, i) => {
    const row = document.createElement('div');
    row.className = 'bar';
    const name = document.createElement('span');
    name.textContent = 'Sesja ' + (i + 1);
    const bar = document.createElement('i');
    bar.style.width = 100 * (value - base) / (times[0] - base) + '%';
    const duration = document.createElement('b');
    duration.textContent = format(value);
    row.append(name, bar, duration);
    return row;
  }));
  document.querySelectorAll('[data-rate]').forEach(button => button.setAttribute('aria-pressed', false));
  $('rating').textContent = '';
  updateReport();
}

$('discipline').onchange = () => {
  stopDemo();
  pause();
  profile = profiles[$('discipline').value];
  laps = profile.laps;
  reference = profile.reference;
  record = laps[8].time;
  lap = 7;
  sector = 1;
  time = 0;
  answerMode = null;
  renderProfile();
};

function showScale(key){
  const scenario = scenarios[key];
  $('active-users').textContent = scenario.users.toLocaleString('pl-PL');
  $('partner-tracks').textContent = scenario.tracks;
  $('unit-cost').textContent = scenario.unitCost.toLocaleString('pl-PL', {style:'currency',currency:'PLN'});
  document.querySelectorAll('[data-scale]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.scale===key));
}

document.querySelectorAll('[data-scale]').forEach(button=>button.onclick=()=>showScale(button.dataset.scale));
showScale('start');
renderProfile();
