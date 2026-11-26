import { ground, strip, towers } from './geography.js';
export const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
export const degrees=(r)=>r*180/Math.PI;
export const heading=(r)=>(Math.round(degrees(r))%360+360)%360;
export const course=(dx,dz)=>Math.atan2(dx,-dz);
export function wind(time){
  return {
    x:2.7+Math.sin(time*.79)*1.9+Math.sin(time*.27)*1.2,
    z:-.9+Math.sin(time*.53)*1.4,
    gust:Math.sin(time*1.03)*.023,
  };
}
const departures=[
  [0,80,680,48,.58,0],
  [-89,61,-124,43,.49,0],
  [304,32,61,36,.27,0],
  [-491,64,-632,39,.42,0],
  [-335,92,109,51,.60,.34],
];
export function newFlight(mission){
  const [x,y,z,speed,throttle,yaw]=departures[mission];
  return {x,y,z,speed,throttle,yaw,pitch:0,bank:0,vertical:0,fuel:mission===0?91:82,
    hull:100,time:0,score:0,touchdown:false,crashed:false,surface:null};
}
export function runwayAt(x,z){
  return Math.abs(x-strip.x)<strip.width/2 && Math.abs(z-strip.z)<strip.length/2;
}
export function fly(p,keys,dt){
  if(p.crashed) return null;
  p.time+=dt;
  const breeze=wind(p.time);
  const rate=(positive,negative)=>Number(positive)-Number(negative);
  const power=rate(keys.has('ShiftLeft')||keys.has('ShiftRight'),keys.has('ControlLeft')||keys.has('ControlRight'));
  p.throttle=clamp(p.throttle+power*dt*.47,0,1);
  if(keys.has('KeyX')) p.fuel=Math.max(0,p.fuel-dt*11);
  const powered=p.fuel>0?p.throttle:0;
  p.fuel=Math.max(0,p.fuel-dt*(.09+powered*powered*1.16));
  const pitch=rate(keys.has('KeyS')||keys.has('ArrowDown'),keys.has('KeyW')||keys.has('ArrowUp'));
  const roll=rate(keys.has('KeyD')||keys.has('ArrowRight'),keys.has('KeyA')||keys.has('ArrowLeft'));
  p.pitch+=(pitch*.44+breeze.gust-p.pitch)*dt*2.1;
  p.bank+=(roll*.91+breeze.gust*2-p.bank)*dt*2.35;
  p.yaw+=Math.sin(p.bank)*dt*(p.surface?.19:.58);
  const braking=p.surface==='runway'&&powered<.33;
  const targetSpeed=p.surface?(braking?0:powered*80):19+powered*57-p.pitch*18;
  p.speed+=(targetSpeed-p.speed)*dt*(p.surface?.36:.29);
  const stall=clamp((29-p.speed)/11,0,1);
  const targetVertical=p.speed*Math.sin(p.pitch)*.72+(powered-.56)*11-stall*15+breeze.gust*22;
  p.vertical+=(targetVertical-p.vertical)*dt*2.35;
  const oldY=p.y;
  p.x+=(Math.sin(p.yaw)*p.speed+(p.surface?0:breeze.x))*dt;
  p.z+=(-Math.cos(p.yaw)*p.speed+(p.surface?0:breeze.z))*dt;
  p.y+=p.vertical*dt;
  const obstruction=towers.find(t=>Math.abs(p.x-t.x)<t.w/2+4&&Math.abs(p.z-t.z)<t.d/2+4);
  if(obstruction && p.y<ground(obstruction.x,obstruction.z)+obstruction.h+3){
    p.crashed=true;
    p.hull=0;
    return 'crash';
  }
  const onStrip=runwayAt(p.x,p.z);
  const terrain=onStrip?strip.y:ground(p.x,p.z);
  const floor=Math.max(0,terrain)+4.05;
  if(p.surface && powered>.68 && p.speed>36 && pitch>0){
    p.surface=null;
    p.y=Math.max(p.y,floor+.35);
  }
  if(p.y>floor && !p.surface) return null;
  if(p.surface && ((p.surface==='runway'&&!onStrip)||(p.surface==='water'&&terrain>.6))){
    p.crashed=true;
    p.hull=0;
    return 'crash';
  }
  p.y=floor;
  if(p.surface) return null;
  const impact=Math.abs(Math.min(0,p.vertical,(p.y-oldY)/dt));
  const aligned=Math.abs(Math.sin(p.yaw))<.23;
  const steady=impact<8.4&&Math.abs(p.bank)<.32&&p.speed<49;
  if(steady && (terrain<=.6 || (onStrip&&aligned))){
    p.surface=onStrip?'runway':'water';
    p.touchdown=onStrip;
    p.hull=Math.max(0,p.hull-Math.max(0,impact-3)*3.2);
    return p.surface;
  }
  p.hull=Math.max(0,p.hull-(32+impact*2+Math.abs(p.bank)*27));
  if(p.hull<=0||terrain>38){
    p.crashed=true;
    p.hull=0;
    return 'crash';
  }
  p.y+=2.7;
  p.vertical=5.5;
  p.speed*=.73;
  return 'hard';
}
