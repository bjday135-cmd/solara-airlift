import { ground, depot, strip, hiker, randomSource } from './geography.js';
import { solid,box,lamp } from './models.js';
const T=globalThis.THREE;
function line(scene,color,x,z,width,length,height){
  box(scene,color,x,height,z,width,.12,length);
}
function airstrip(scene){
  const {x,y,z,length,width}=strip;
  const asphalt=new T.MeshStandardMaterial({color:0x485561,roughness:.97});
  solid(scene,new T.BoxGeometry(width,.36,length),asphalt,x,y,z);
  const marking=document.createElement('canvas');
  marking.width=128;
  marking.height=64;
  const graphic=marking.getContext('2d');
  graphic.font='bold 51px monospace';
  graphic.textAlign='center';
  graphic.fillStyle='#fff1d6';
  graphic.fillText('36',64,50);
  const texture=new T.CanvasTexture(marking);
  texture.colorSpace=T.SRGBColorSpace;
  solid(scene,new T.PlaneGeometry(27,15),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}),x,y+.29,z+187).rotation.x=-Math.PI/2;
  for(const dx of [-1,1]){
    line(scene,0xffe5ba,x+dx*32,z,1.1,length-8,y+.22);
    for(let dz=-231;dz<=231;dz+=27){
      solid(scene,new T.SphereGeometry(1.15,8,6),lamp(0xffb658),x+dx*37,y+.77,z+dz);
    }
    for(let i=0;i<5;i++){
      line(scene,0xffedcb,x+dx*(4+i*4.5),z+217,2.4,21,y+.22);
      line(scene,0xffedcb,x+dx*(4+i*4.5),z-217,2.4,21,y+.22);
    }
  }
  for(let dz=-170;dz<=170;dz+=27) line(scene,0xffedcb,x,z+dz,.95,13,y+.22);
  for(let i=0;i<5;i++) solid(scene,new T.SphereGeometry(.9,8,6),lamp(0x7fffe2),x-28+i*14,y+.8,z+245);
}
function house(scene,x,z,w,d,h,wall,roof){
  const y=ground(x,z);
  box(scene,wall,x,y+h*.49,z,w,h+1,d);
  const attic=solid(scene,new T.CylinderGeometry(0,1,1,4,1),roof,x,y+h+2,z);
  attic.rotation.y=Math.PI/4;
  attic.scale.set(w*.77,5,d*.77);
  for(let i=-1;i<=1;i++) box(scene,0x216079,x+i*w*.26,y+h*.57,z+d/2+.06,2.6,2.7,.16);
  box(scene,0xffe7bd,x,y+h*.24,z+d/2+.12,2.9,h*.45,.2);
}
function harbor(scene){
  const rng=randomSource(815);
  const colors=[0xff8f70,0x79dbce,0xffd47f,0xfff1cf,0x64b8df];
  for(let j=0;j<6;j++){
    for(let i=0;i<5;i++){
      if(rng()<.15) continue;
      house(scene,62+i*35+rng()*6,-284-j*39,16+rng()*9,17+rng()*9,8+rng()*12,colors[(i+2*j)%5],i%3?0xa7553e:0x315e6b);
    }
  }
  for(let i=0;i<3;i++){
    const x=64+i*47;
    box(scene,0xaa8156,x,2.9,-179,11,1.3,124);
    for(let j=0;j<6;j++){
      box(scene,0x634b43,x-3,.6,-235+j*21,1.2,5.8,1.3);
      box(scene,0x634b43,x+3,.6,-235+j*21,1.2,5.8,1.3);
    }
    const boat=new T.Group();
    boat.position.set(x+14,1,-133-rng()*44);
    boat.rotation.y=rng()*.6-.3;
    scene.add(boat);
    solid(boat,new T.SphereGeometry(1,16,10),colors[i],0,0,0).scale.set(4.9,2.2,16);
    box(boat,0xffede0,0,2.4,-1,7.8,2.4,14);
    box(boat,0x257088,0,4.2,1.3,6,2.3,6);
  }
}
function lighthouse(scene){
  const x=-280,z=-515,y=ground(x,z);
  for(let i=0;i<7;i++) solid(scene,new T.CylinderGeometry(8-i*.47,8.5-i*.47,6.6,20),i%2?0xf27752:0xffeed1,x,y+3+i*6.5,z);
  solid(scene,new T.CylinderGeometry(9,9,2,20),0x233b46,x,y+46,z);
  solid(scene,new T.CylinderGeometry(5,5,6,16),lamp(0xffd58a),x,y+50,z);
  solid(scene,new T.ConeGeometry(8,8,20),0xdd603d,x,y+57,z);
  box(scene,0xfff4cc,x,y+.2,z,31,1,29);
}
function pads(scene){
  const pad=solid(scene,new T.CylinderGeometry(depot.r,depot.r,.55,48),0x376d66,depot.x,6.35,depot.z);
  for(const [width,radius] of [[1.7,42],[.8,30]]){
    solid(scene,new T.RingGeometry(radius-width,radius,48),lamp(0xffd486),pad.position.x,6.66,pad.position.z).rotation.x=-Math.PI/2;
  }
  for(const offset of [-8,8]) line(scene,0xffedcc,depot.x+offset,depot.z,3.5,27,6.7);
  line(scene,0xffedcc,depot.x,depot.z,16,3.5,6.7);
  const red=lamp(0xff604a);
  solid(scene,new T.TorusGeometry(28,.72,6,42),red,hiker.x,16.6,hiker.z).rotation.x=-Math.PI/2;
  solid(scene,new T.CylinderGeometry(.63,.63,9,8),0xe8dac3,hiker.x,20.5,hiker.z);
  solid(scene,new T.SphereGeometry(2,12,8),red,hiker.x,26,hiker.z);
  const beacon=new T.MeshBasicMaterial({color:0xff5544,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide});
  solid(scene,new T.CylinderGeometry(4.9,1.2,54,14,1,true),beacon,hiker.x,52,hiker.z);
  box(scene,0xf67036,hiker.x+8,18.7,hiker.z+5,1.4,3.1,1);
  solid(scene,new T.SphereGeometry(.82,10,7),0xffd8af,hiker.x+8,20.9,hiker.z+5);
}
export function buildHarbor(scene){
  airstrip(scene);
  harbor(scene);
  lighthouse(scene);
  pads(scene);
}
