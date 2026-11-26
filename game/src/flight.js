import { atmosphere } from './atmosphere.js';
import { ocean } from './ocean.js';
import { buildIsland } from './island.js';
import { buildHarbor } from './harbor.js';
import { buildSkyline } from './skyline.js';
import { makeAircraft } from './aircraft.js';
import { makeGates, particleSystem, payloadView } from './effects.js';
import { fly, newFlight, heading, course } from './dynamics.js';
import { objective, performAction, startSortie, updateSortie } from './sorties.js';
import { instruments } from './instruments.js';
import { engineAudio } from './engine-audio.js';

const T=globalThis.THREE;
const canvas=document.getElementById('view');
const renderer=new T.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=.94;
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(57,1,.7,52000);
const sky=atmosphere(scene),water=ocean(scene);
buildIsland(scene);
buildHarbor(scene);
buildSkyline(scene);
const {plane,prop}=makeAircraft(scene);
const gates=makeGates(scene),payload=payloadView(scene),particles=particleSystem(scene);
const audio=engineAudio();
const keys=new Set();
const marker=document.getElementById('marker');
const cameraTarget=new T.Vector3(),cameraGoal=new T.Vector3(),worldTarget=new T.Vector3();
let state=newFlight(0),sortie=startSortie(0),paused=false,muted=true,mode=0,shake=0,accumulator=0,time=0;
let placeCamera=true,pendingAction=false;

function select(mission){
  state=newFlight(mission);
  sortie=startSortie(mission);
  particles.reset();
  shake=0;
  paused=false;
  mode=0;
  placeCamera=true;
  pendingAction=false;
  keys.clear();
}
const updateInstruments=instruments(select);
const controlCodes=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight',
  'ShiftLeft','ShiftRight','ControlLeft','ControlRight','Space','KeyX','KeyC','KeyM','KeyP','KeyR']);
window.addEventListener('keydown',event=>{
  const key=event.code;
  if(!controlCodes.has(key)||event.metaKey) return;
  event.preventDefault();
  keys.add(key);
  if(event.repeat) return;
  if(key==='KeyP') paused=!paused;
  if(key==='KeyC'){mode=(mode+1)%3;placeCamera=true;}
  if(key==='KeyM') muted=audio.toggle();
  if(key==='KeyR') select(sortie.index);
  if(key==='Space'&&!paused) pendingAction=true;
});
window.addEventListener('keyup',event=>keys.delete(event.code));
window.addEventListener('blur',()=>keys.clear());
function resize(){
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight,false);
}
window.addEventListener('resize',resize);
resize();

function step(dt){
  const previous={x:state.x,y:state.y,z:state.z};
  const event=fly(state,keys,dt);
  if(pendingAction){
    performAction(sortie,state);
    pendingAction=false;
  }
  if(event==='crash'||event==='hard'){
    particles.burst(state.x,state.y,state.z,event==='crash');
    shake=event==='crash'?1.6:.6;
  }
  updateSortie(sortie,state,previous,dt,event,particles.burst);
  particles.update(dt,state);
  shake=Math.max(0,shake-dt);
}
function positionView(dt){
  const p=state, x=Math.sin(p.yaw), z=-Math.cos(p.yaw);
  plane.position.set(p.x,p.y,p.z);
  plane.rotation.set(p.pitch,-p.yaw,-p.bank,'YXZ');
  plane.visible=mode!==2&&!p.crashed;
  prop.rotation.z+=dt*(8+p.throttle*55);
  const offset=[48,37,-1.5][mode];
  const side=mode===1?34:0;
  cameraGoal.set(p.x-x*offset-z*side,p.y+[19,12,2.65][mode],p.z-z*offset+x*side);
  camera.position.lerp(cameraGoal,placeCamera?1:1-Math.exp(-dt*6.8));
  placeCamera=false;
  if(shake>0){
    camera.position.x+=Math.sin(time*119)*shake*1.5;
    camera.position.y+=Math.sin(time*151)*shake;
  }
  const lead=mode===1?62:98;
  cameraTarget.set(p.x+x*lead,p.y-(mode===1?20:12)+p.pitch*36,p.z+z*lead);
  camera.lookAt(cameraTarget);
  camera.updateMatrixWorld();
}
function drawTarget(){
  const target=objective(sortie);
  const p=state;
  marker.hidden=!target||sortie.complete||p.crashed;
  if(marker.hidden) return;
  worldTarget.set(...target).project(camera);
  const dx=target[0]-p.x,dz=target[2]-p.z;
  const away=Math.sin(p.yaw)*dx-Math.cos(p.yaw)*dz<0;
  const label=['GATE '+(sortie.progress+1),'DEPOT','RUNWAY 36',sortie.carrying?'DEPOT':'DISTRESS BEACON'][sortie.index];
  const dist=Math.round(Math.hypot(dx,dz));
  if(away||Math.abs(worldTarget.x)>.92||Math.abs(worldTarget.y)>.71){
    marker.style.left='50%';
    marker.style.top='23%';
    marker.textContent=`◇ ${label}  ·  ${heading(course(dx,dz))}°  ·  ${dist} M`;
    return;
  }
  marker.style.left=`${(worldTarget.x*.5+.5)*100}%`;
  marker.style.top=`${(-worldTarget.y*.5+.5)*100}%`;
  marker.innerHTML=`◇<br>${label} · ${dist} M`;
}
let previousFrame=performance.now(),nextHud=0;
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.max(0,Math.min(.05,(now-previousFrame)/1000));
  previousFrame=now;
  if(!paused){
    accumulator+=dt;
    while(accumulator>=1/90){step(1/90);accumulator-=1/90;}
    time+=dt;
    sky(time);
    water(time);
  }
  positionView(Math.max(.001,dt));
  gates(sortie,time);
  payload(sortie.crates);
  drawTarget();
  audio.update(state.throttle,!paused&&!state.crashed&&state.fuel>0);
  if(now>=nextHud){
    updateInstruments(state,sortie,paused,muted);
    nextHud=now+65;
  }
  renderer.render(scene,camera);
}
requestAnimationFrame(frame);
