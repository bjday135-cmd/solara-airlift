import { ground, randomSource, towers } from './geography.js';
import { box, solid } from './models.js';

const T=globalThis.THREE;

function glassFacade(levels, seed, color){
  const canvas=document.createElement('canvas');
  canvas.width=96;
  canvas.height=levels*12;
  const ctx=canvas.getContext('2d');
  const random=randomSource(seed);
  ctx.fillStyle=color;
  ctx.fillRect(0,0,canvas.width,canvas.height);
  for(let floor=0;floor<levels;floor++){
    for(let bay=0;bay<6;bay++){
      const x=3+bay*15, y=floor*12+1;
      const glint=random();
      ctx.fillStyle=glint>.92?'#ffe0a0':glint>.4?'#306889':'#1c4667';
      ctx.fillRect(x,y,13,8);
      ctx.fillStyle=glint>.54?'#9cc9ce':'#52829b';
      ctx.fillRect(x+1,y,11,2);
    }
    ctx.fillStyle='#203849';
    ctx.fillRect(0,floor*12+10,96,1);
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  return new T.MeshStandardMaterial({map:texture,roughness:.79});
}

export function buildSkyline(scene){
  const stone=[0xe2c7a0,0xf3d9aa,0xc7d3d1,0xd8a38a];
  for(const [i,{x,z,w,d,h}] of towers.entries()){
    const floor=ground(x,z);
    const frame=stone[i%stone.length];
    box(scene,0xc1ab8b,x,floor+.5,z,w+12,5,d+13);
    const setback=h*.19;
    const towerHeight=h-setback;
    const shell=glassFacade(Math.round(towerHeight/3.4),184+i*51,['#c1b49c','#bcad96','#b0c1c4','#c4aa8e'][i%4]);
    const roof=new T.MeshStandardMaterial({color:frame,roughness:.92});
    solid(scene,new T.BoxGeometry(w,towerHeight,d),[shell,shell,roof,roof,shell,shell],x,floor+towerHeight/2,z);
    box(scene,frame,x,floor+towerHeight,z,w+2,1.8,d+2);
    const crown=glassFacade(Math.max(3,Math.round(setback/3.4)),321+i*39,'#c4c5b6');
    solid(scene,new T.BoxGeometry(w*.71,setback,d*.72),[crown,crown,roof,roof,crown,crown],x,floor+towerHeight+setback/2,z);
    box(scene,frame,x,floor+h,z,w*.75,2,d*.76);
    for(const sx of [-1,1]) for(const sz of [-1,1]){
      box(scene,frame,x+sx*w*.49,floor+towerHeight/2,z+sz*d*.49,.85,towerHeight,.85);
    }
  }
}
