import { ground, rings, strip, depot, hiker } from './geography.js';
import { heading, wind } from './dynamics.js';
import { sorties, inReleaseBox } from './sorties.js';
const byId=(id)=>document.getElementById(id);
const mint='#83efdc',gold='#ffc776',white='#edf9f7';
const pad=(x,n=3)=>String(Math.round(x)).padStart(n,'0');
const tau=Math.PI*2;

function write(ctx,text,x,y,size,color=white,align='center'){
  ctx.font=`700 ${size}px ui-monospace, monospace`;
  ctx.fillStyle=color;
  ctx.textAlign=align;
  ctx.fillText(text,x,y);
}
function stroke(ctx,color,width,x1,y1,x2,y2){
  ctx.strokeStyle=color;
  ctx.lineWidth=width;
  ctx.beginPath();
  ctx.moveTo(x1,y1);
  ctx.lineTo(x2,y2);
  ctx.stroke();
}
function face(ctx,x,label,paint){
  ctx.save();
  ctx.translate(x,43);
  ctx.beginPath();
  ctx.arc(0,0,39,0,tau);
  ctx.fillStyle='#2d4751';
  ctx.fill();
  ctx.strokeStyle='#a5b8b8';
  ctx.lineWidth=.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0,0,35,0,tau);
  ctx.clip();
  ctx.fillStyle='#0a1c28';
  ctx.fillRect(-40,-40,80,80);
  paint();
  ctx.restore();
  write(ctx,label,x,96,9,mint);
}
function marks(ctx,count,major,angle){
  for(let i=0;i<count;i++){
    const a=angle(i);
    const inner=i%major===0?27:30.5;
    stroke(ctx,white,i%major===0?1.4:.8,Math.sin(a)*inner,-Math.cos(a)*inner,Math.sin(a)*33,-Math.cos(a)*33);
  }
}
function needle(ctx,angle,len,color,width){
  stroke(ctx,color,width,-Math.sin(angle)*5,Math.cos(angle)*5,Math.sin(angle)*len,-Math.cos(angle)*len);
  ctx.beginPath();
  ctx.arc(0,0,3.1,0,tau);
  ctx.fillStyle=color;
  ctx.fill();
}
function drawDialBank(ctx,p){
  ctx.clearRect(0,0,398,98);
  face(ctx,43,'AIRSPEED',()=>{
    const at=(i)=>-2.34+i*4.68/24;
    marks(ctx,25,6,at);
    for(let i=0;i<=24;i+=6) write(ctx,String(i*5),Math.sin(at(i))*20,-Math.cos(at(i))*20+2.5,7);
    needle(ctx,at(Math.min(24,p.speed*1.944/5)),25,gold,1.9);
    write(ctx,'KT',0,21,7,mint);
  });
  face(ctx,147,'ATTITUDE',()=>{
    ctx.save();
    ctx.rotate(-p.bank);
    ctx.translate(0,p.pitch*70);
    ctx.fillStyle='#248ec1';
    ctx.fillRect(-65,-85,130,85);
    ctx.fillStyle='#ac7248';
    ctx.fillRect(-65,0,130,85);
    stroke(ctx,white,1.6,-66,0,66,0);
    for(const y of [-20,-11,11,20]) stroke(ctx,'#f0ffffbd',1,-(y%2?8:14),y,y%2?8:14,y);
    ctx.restore();
    marks(ctx,12,3,i=>i*tau/12);
    stroke(ctx,gold,2.9,-26,2,-10,2);
    stroke(ctx,gold,2.9,10,2,26,2);
    write(ctx,'●',0,4,9,gold);
  });
  face(ctx,251,'ALTIMETER',()=>{
    marks(ctx,50,5,i=>i*tau/50);
    for(let i=0;i<10;i++) write(ctx,String(i),Math.sin(i*tau/10)*21,-Math.cos(i*tau/10)*21+2.3,7);
    const feet=p.y*3.28084;
    needle(ctx,feet/1000*tau,28,gold,1.6);
    needle(ctx,feet/10000*tau,17,white,2.4);
    write(ctx,'FT',0,14,7,mint);
  });
  face(ctx,355,'COMPASS',()=>{
    marks(ctx,36,3,i=>i*tau/36-p.yaw);
    ['N','E','S','W'].forEach((letter,i)=>{
      const a=i*tau/4-p.yaw;
      write(ctx,letter,Math.sin(a)*21,-Math.cos(a)*21+3,9,i===0?gold:white);
    });
    stroke(ctx,mint,2.3,0,-9,0,11);
    stroke(ctx,mint,2.3,-9,0,9,0);
    stroke(ctx,gold,2,0,-34,0,-26);
  });
}
const mapPoint=(x,z)=>[(x+970)*.076,(z+1570)*.057];
function point(ctx,x,z,r,color){
  const [u,v]=mapPoint(x,z);
  ctx.beginPath();
  ctx.arc(u,v,r,0,tau);
  ctx.fillStyle=color;
  ctx.fill();
}
function mapBackground(){
  const canvas=document.createElement('canvas');
  canvas.width=182;
  canvas.height=147;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#133d53';
  ctx.fillRect(0,0,182,147);
  for(let v=0;v<147;v+=1) for(let u=0;u<182;u+=1){
    const y=ground(u/.076-970,v/.057-1570);
    if(y<0) continue;
    ctx.fillStyle=y<8?'#c5a77b':y<40?'#407c66':y<85?'#458b66':'#69a974';
    ctx.fillRect(u,v,1,1);
  }
  for(let x=15;x<182;x+=25) stroke(ctx,'#c4fafa22',1,x,0,x,147);
  for(let y=10;y<147;y+=25) stroke(ctx,'#c4fafa22',1,0,y,182,y);
  const [x,y]=mapPoint(strip.x,strip.z);
  ctx.fillStyle='#fce3a9';
  ctx.fillRect(x-2,y-14,4,28);
  point(ctx,depot.x,depot.z,2.6,mint);
  point(ctx,hiker.x,hiker.z,2.8,'#ff7259');
  return canvas;
}
export function instruments(onSelect){
  const ctx=byId('dials').getContext('2d');
  const map=document.querySelector('#map canvas').getContext('2d');
  const basemap=mapBackground();
  const buttons=sorties.map((s,i)=>{
    const control=document.createElement('button');
    control.textContent=s.tab;
    control.addEventListener('click',()=>{onSelect(i);control.blur();});
    document.querySelector('nav').append(control);
    return control;
  });
  const systems=['FUEL','HULL','POWER'].map(label=>{
    const row=document.createElement('div');
    row.className='system';
    row.innerHTML=`<label>${label}<span></span></label><div><b></b></div>`;
    byId('systems').append(row);
    return [row.querySelector('span'),row.querySelector('b')];
  });
  let dispatchStamp='';
  return function update(p,s,paused,muted){
    buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',s.index===i));
    byId('speed').textContent=pad(p.speed*1.944);
    byId('alt').textContent=pad(p.y*3.281,4);
    const remaining=Math.max(0,Math.ceil(Number.isFinite(s.until)?s.until-p.time:p.time));
    byId('clock').textContent=`${pad(Math.floor(remaining/60),2)}:${pad(remaining%60,2)}  ·  ${pad(p.score,5)} PTS`;
    const compass=heading(p.yaw);
    const breeze=wind(p.time);
    byId('bearing').innerHTML=`HDG <strong>${pad(compass)}°</strong> ${['N','NE','E','SE','S','SW','W','NW'][Math.round(compass/45)%8]} · WIND ${Math.round(Math.hypot(breeze.x,breeze.z)*1.944)} KT`;
    systems.forEach(([value,bar],i)=>{
      const percent=[p.fuel,p.hull,p.throttle*100][i];
      value.textContent=`${Math.round(percent)}%`;
      bar.style.width=`${percent}%`;
      bar.style.background=percent<24&&i<2?'#ff785f':'';
    });
    let badge=['GATES '+s.progress+'/8','ON PAD '+s.hits+'/3','RUNWAY 36',s.carrying?'PASSENGER ABOARD':'LOCATE THE BEACON','OPEN PATROL'][s.index];
    if(s.complete) badge='SORTIE COMPLETE';
    const ready=s.index===1&&!s.complete&&inReleaseBox(p);
    const stamp=JSON.stringify([s.index,badge,s.tasks,ready,muted]);
    if(stamp!==dispatchStamp){
      dispatchStamp=stamp;
      const mission=sorties[s.index];
      const tasks=mission.tasks.map((task,i)=>`<li class="${s.tasks[i]?'done':i===mission.tasks.findIndex((_,j)=>!s.tasks[j])?'current':''}"><b>${s.tasks[i]?'✓':'◇'}</b>${task}</li>`).join('');
      byId('dispatch').innerHTML=`<small>${badge}</small><h2>${mission.name}</h2><p>${ready?'<b style="color:#83efdc">RELEASE NOW · SPACE</b>':mission.guide}</p><ol>${tasks}</ol>`;
      document.querySelector('footer').lastElementChild.previousElementSibling.innerHTML=`<kbd>M</kbd> Audio ${muted?'off':'on'}`;
    }
    byId('callout').textContent=paused?'PAUSED · PRESS P':p.crashed?'AIRCRAFT LOST · R TO RESTART':!s.complete&&p.time>s.until?'TIME EXPIRED · R TO RESTART':p.time<s.signal?s.last:'';
    drawDialBank(ctx,p);
    map.drawImage(basemap,0,0);
    if(s.index===0) rings.forEach(([x,,z],i)=>point(map,x,z,i===s.progress?3:1.7,i<s.progress?mint:gold));
    const [u,v]=mapPoint(p.x,p.z);
    map.save();
    map.translate(Math.max(6,Math.min(176,u)),Math.max(6,Math.min(141,v)));
    map.rotate(p.yaw);
    map.fillStyle=white;
    map.beginPath();
    map.moveTo(0,-7);
    map.lineTo(4,5);
    map.lineTo(0,3);
    map.lineTo(-4,5);
    map.closePath();
    map.fill();
    map.restore();
  };
}
