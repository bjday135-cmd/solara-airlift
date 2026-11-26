import { solid,box,tube,lamp } from './models.js';
const T=globalThis.THREE;
function section(rings){
  const shape=new T.LatheGeometry(rings.map(([r,y])=>new T.Vector2(r,y)),24);
  shape.rotateX(Math.PI/2);
  return shape;
}
function foil(length,depth,thickness){
  const shape=new T.Shape();
  shape.moveTo(-length/2,depth*.24);
  shape.lineTo(length/2,depth*.24);
  shape.lineTo(length/2-1,-depth*.55);
  shape.lineTo(length/2-3,-depth*.68);
  shape.lineTo(3,-depth*.48);
  shape.lineTo(-3,-depth*.48);
  shape.lineTo(-length/2+3,-depth*.68);
  shape.lineTo(-length/2+1,-depth*.55);
  shape.closePath();
  const mesh=new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:true,bevelThickness:.17,bevelSize:.22,bevelSegments:1});
  mesh.rotateX(Math.PI/2);
  return mesh;
}
export function makeAircraft(scene){
  const plane=new T.Group();
  scene.add(plane);
  const ivory=0xffead4, coral=0xf85d33, ink=0x183546, metal=0x9fbbc0;
  solid(plane,section([[0,-9],[1.3,-8.4],[1.84,-6],[2.1,-3],[2,1],[1.35,5],[.68,9],[.11,11]]),ivory,0,0,0);
  solid(plane,section([[1.72,-7.3],[1.89,-5.8],[2.02,-4.5]]),coral,0,0,0);
  solid(plane,new T.SphereGeometry(1,24,12),0x214755,0,1.41,-3.1).scale.set(1.82,1.33,3.6);
  solid(plane,foil(32,5.7,.32),ivory,0,2.52,-.6);
  solid(plane,foil(13,3.4,.26),ivory,0,.69,7.2);
  const tail=new T.Shape();
  tail.moveTo(4.6,.18);
  tail.lineTo(6.4,2.5);
  tail.lineTo(8.9,5.1);
  tail.lineTo(10.4,5);
  tail.lineTo(10.1,.2);
  tail.closePath();
  const fin=new T.ExtrudeGeometry(tail,{depth:.37,bevelEnabled:true,bevelSize:.1,bevelThickness:.07,bevelSegments:1});
  fin.rotateY(-Math.PI/2);
  solid(plane,fin,coral,.18,0,0);
  for(const sign of [-1,1]){
    const x=sign*4.3;
    solid(plane,section([[0,-8.4],[.65,-7.4],[1.12,-4.1],[1.22,1.5],[.91,5.2],[.2,8]]),ivory,x,-2.87,.25).scale.y=.72;
    box(plane,coral,x,-2.65,-1,2.1,.14,9.3);
    tube(plane,metal,[x,-2.44,-4.4],[sign*1.2,-.4,-4],.24);
    tube(plane,metal,[x,-2.44,3.7],[sign*1.2,-.26,2.2],.23);
    tube(plane,ink,[sign*1.45,-.65,.9],[sign*9,2.35,.12],.14);
    box(plane,coral,sign*14.8,2.37,-.42,2.05,.44,4.35);
    box(plane,ink,sign*8,2.34,1.49,8.6,.13,.35);
    box(plane,coral,sign*1.4,-.35,2.2,.13,.28,5.7);
    solid(plane,new T.SphereGeometry(.48,12,8),lamp(sign<0?0xff644c:0x78ffc4),sign*16,2.35,-.7);
  }
  const prop=new T.Group();
  prop.position.set(0,0,-9.2);
  plane.add(prop);
  solid(prop,new T.SphereGeometry(.62,16,10),coral,0,0,-.08);
  for(let i=0;i<3;i++){
    const blade=new T.Group();
    blade.rotation.z=i*Math.PI*2/3;
    prop.add(blade);
    box(blade,ink,0,1.9,0,.31,3,.13).rotation.z=.09;
    box(blade,ivory,-.14,3.32,0,.29,.38,.14);
  }
  return {plane,prop};
}
