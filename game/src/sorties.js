import { rings, depot, hiker, strip, ground } from './geography.js';
import { wind } from './dynamics.js';

export const sorties=[
  {tab:'Ring Run', name:'Ring Run', guide:'Thread eight amber gates. Bank early to line up the next gate.', tasks:['Clear the offshore gates','Climb along the shoreline','Finish the ridge sweep']},
  {tab:'Supply Drop', name:'Supply Drop', guide:'Press Space when the release cue is green. Chutes drift with the wind.', tasks:['Release three supply crates','Deliver all three to the depot']},
  {tab:'Landing', name:'Runway Landing', guide:'Hold the centerline. Ease off power and keep the wings level.', tasks:['Align with runway 36','Cross the threshold below 100 ft','Touch down inside the runway']},
  {tab:'Rescue', name:'Beacon Rescue', guide:'Fly low over the red beacon and press Space. Bring the hiker to the harbor depot.',tasks:['Locate the beacon','Pick up the hiker','Deliver at the depot']},
  {tab:'Free Flight',name:'Free Flight',guide:'Explore the atoll. A gentle water landing works with the seaplane floats.',tasks:['Explore the coastline','Practice a water landing']},
];
const budgets=[160,145,100,160,Infinity];
export function startSortie(index){
  return {index,progress:0,combo:0,crates:[],hits:0,drops:0,carrying:false,complete:false,tasks:[],until:budgets[index],last:'',signal:0};
}
export function objective(s){
  if(s.index===0) return rings[s.progress] ?? null;
  if(s.index===1||(s.index===3&&s.carrying)) return [depot.x,7,depot.z];
  if(s.index===2) return [strip.x,9,strip.z+145];
  if(s.index===3) return [hiker.x,25,hiker.z];
  return null;
}
function notify(s,p,text){
  s.last=text;
  s.signal=p.time+3.3;
}
export function releasePoint(p,prev){
  const breeze=wind(p.time);
  return {x:p.x,y:p.y-4,z:p.z,
    vx:Math.sin(p.yaw)*p.speed*.31+breeze.x,
    vz:-Math.cos(p.yaw)*p.speed*.31+breeze.z,
    chute:prev ?? null};
}
export function inReleaseBox(p){
  const c=releasePoint(p);
  const duration=Math.max(0,(c.y-7)/15);
  return Math.hypot(c.x+c.vx*duration-depot.x,c.z+c.vz*duration-depot.z)<36;
}
export function performAction(s,p){
  if(p.crashed||s.complete||p.time>s.until) return;
  if(s.index===1){
    if(p.surface) return;
    if(s.crates.some(c=>p.time-c.released<.21)) return;
    s.drops++;
    s.crates.push({...releasePoint(p),released:p.time,settled:false});
    notify(s,p,'PAYLOAD AWAY');
  }
  if(s.index===3){
    const point=s.carrying?depot:hiker;
    const height=p.y-ground(p.x,p.z);
    const close=Math.hypot(p.x-point.x,p.z-point.z)<point.r;
    if(close&&height<53&&p.speed<47){
      s.carrying=!s.carrying;
      s.complete=!s.carrying;
      s.tasks=s.complete?[true,true,true]:[true,true,false];
      p.score+=s.complete?850:350;
      notify(s,p,s.complete?'HIKER SAFELY DELIVERED':'HIKER ABOARD · RETURN TO DEPOT');
    }else{
      notify(s,p,'INSIDE THE MARKER · BELOW 175 FT AGL · BELOW 91 KT');
    }
  }
}
export function updateSortie(s,p,previous,dt,event,burst){
  if(event==='crash') notify(s,p,'AIRCRAFT LOST · R TO RESTART');
  if(event==='hard') notify(s,p,'HARD CONTACT · CHECK HULL');
  if(event==='water') notify(s,p,'WATER LANDING · POWER UP + PULL BACK TO DEPART');
  if(p.crashed||s.complete||p.time>s.until) return;
  if(s.index===0){
    const ring=rings[s.progress];
    if(previous.z>=ring[2]&&p.z<ring[2]){
      const fraction=(previous.z-ring[2])/(previous.z-p.z);
      const x=previous.x+(p.x-previous.x)*fraction,y=previous.y+(p.y-previous.y)*fraction;
      if(Math.hypot(x-ring[0],y-ring[1])<43){
        s.progress++;
        s.combo++;
        p.score+=190+s.combo*45;
        burst(x,y,ring[2],false);
        s.complete=s.progress===rings.length;
        notify(s,p,s.complete?'RING RUN COMPLETE':`GATE ${s.progress} / 8 · COMBO ×${s.combo}`);
      }else{
        s.combo=0;
        notify(s,p,'GATE MISSED · TURN BACK TO RETRY');
      }
    }
    s.tasks=[s.progress>=2,s.progress>=5,s.complete];
  }
  if(s.index===1){
    for(const c of s.crates){
      if(c.settled) continue;
      c.x+=c.vx*dt;
      c.z+=c.vz*dt;
      c.y-=15*dt;
      const floor=Math.max(0,ground(c.x,c.z))+1.8;
      if(c.y>floor) continue;
      c.y=floor;
      c.settled=true;
      if(Math.hypot(c.x-depot.x,c.z-depot.z)<depot.r-3){
        p.score+=365;
        s.hits++;
        s.complete=s.hits===3;
        burst(c.x,c.y,c.z,false);
        notify(s,p,s.complete?'SUPPLIES SECURED':`DELIVERED ${s.hits} / 3`);
      }else notify(s,p,'MISSED THE PAD · GO AROUND FOR ANOTHER PASS');
    }
    s.tasks=[s.drops>=3,s.complete];
  }
  if(s.index===2){
    s.tasks[0] ||= Math.abs(p.x-strip.x)<24 && Math.abs(Math.sin(p.yaw))<.14;
    s.tasks[1] ||= Math.abs(p.x-strip.x)<35 && p.y<30.5 && p.z<strip.z+strip.length/2+12;
    if(p.touchdown){
      s.complete=true;
      s.tasks=[true,true,true];
      p.score+=Math.round(900+p.hull*3+p.fuel*2);
      notify(s,p,'TOUCHDOWN · RUNWAY SECURED');
    }
  }
  if(s.index===3){
    s.tasks[0] ||= Math.hypot(p.x-hiker.x,p.z-hiker.z)<245;
    s.tasks[1] ||= s.carrying||s.complete;
    s.tasks[2]=s.complete;
  }
  if(s.index===4){
    s.tasks[0] ||= p.time>20;
    s.tasks[1] ||= p.surface==='water';
  }
}
