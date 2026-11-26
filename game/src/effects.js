import { rings, randomSource } from './geography.js';
import { solid, lamp, box } from './models.js';
const T=globalThis.THREE;
export function makeGates(scene) {
  const gates=rings.map(([x,y,z])=>{
    const gate=new T.Group();
    gate.position.set(x,y,z);
    scene.add(gate);
    const rim=solid(gate,new T.TorusGeometry(46,1.85,10,72),lamp(0xffb942),0,0,0);
    solid(gate,new T.TorusGeometry(49.7,.39,5,72),lamp(0xffd87b),0,0,0);
    solid(gate,new T.TorusGeometry(41.5,.40,5,72),lamp(0xffae3a),0,0,0);
    for(let i=0;i<16;i++){
      const angle=i*Math.PI/8;
      const tab=box(gate,0xf7a340,Math.cos(angle)*46,Math.sin(angle)*46,.1,3.8,1.1,3.3);
      tab.rotation.z=angle;
      solid(gate,new T.SphereGeometry(.83,6,5),lamp(0xfff0bf),Math.cos(angle)*46,Math.sin(angle)*46,2);
    }
    return {gate,rim};
  });
  return (sortie,time)=>{
    gates.forEach(({gate,rim},i)=>{
      gate.visible=sortie.index===0&&i>=sortie.progress&&i<sortie.progress+4;
      rim.material.color.setHex(i===sortie.progress?(Math.sin(time*4)>0?0xffc35b:0xffb14a):0xdc9e49);
    });
  };
}
export function payloadView(scene){
  const meshes=new Map();
  function crate(){
    const group=new T.Group();
    scene.add(group);
    box(group,0xcb7d3b,0,0,0,3.8,3.1,3.8);
    for(const x of [-1.3,1.3]) box(group,0xffcf86,x,0,0,.35,3.26,3.97);
    const parachute=new T.Group();
    group.add(parachute);
    const cloth=new T.SphereGeometry(7.1,20,8,0,Math.PI*2,0,Math.PI/2);
    solid(parachute,cloth,0xf67c52,0,9.5,0).scale.y=.56;
    for(let i=0;i<8;i++){
      const line=new T.BufferGeometry().setFromPoints([new T.Vector3(0,.8,0),new T.Vector3(Math.cos(i*Math.PI/4)*6.8,9.6,Math.sin(i*Math.PI/4)*6.8)]);
      parachute.add(new T.Line(line,new T.LineBasicMaterial({color:0xffecd4})));
    }
    return {group,parachute};
  }
  return (crates)=>{
    for(const [data,mesh] of meshes){
      if(crates.includes(data)) continue;
      scene.remove(mesh.group);
      mesh.group.traverse(obj=>obj.geometry?.dispose());
      meshes.delete(data);
    }
    for(const data of crates){
      if(!meshes.has(data)) meshes.set(data,crate());
      const {group,parachute}=meshes.get(data);
      group.position.set(data.x,data.y,data.z);
      parachute.visible=!data.settled;
    }
  };
}
export function particleSystem(scene){
  const rand=randomSource(419);
  const capacity=720;
  const positions=new Float32Array(capacity*3);
  const colors=new Float32Array(capacity*3);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(positions,3));
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  const pointMaterial=new T.ShaderMaterial({
    vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec3 tint;
      void main(){
        tint=color;
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(310./max(1.,-p.z),1.7,16.);
      }`,
    fragmentShader:`
      varying vec3 tint;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(tint,pow(max(0.,1.-r),1.5)*.85);
      }`
  });
  const cloud=new T.Points(geo,pointMaterial);
  cloud.frustumCulled=false;
  scene.add(cloud);
  const particles=[];
  let delay=0;
  const dust=(x,y,z,vx,vy,vz,life,tint)=>{
    if(particles.length<capacity) particles.push({x,y,z,vx,vy,vz,life,total:life,tint});
  };
  function burst(x,y,z,fire){
    for(let i=0;i<(fire?230:124);i++){
      const a=rand()*Math.PI*2, speed=8+rand()*(fire?79:41);
      dust(x,y,z,Math.cos(a)*speed,(rand()-.36)*speed,Math.sin(a)*speed,.4+rand()*1.2,
        fire?[1,.23+rand()*.51,.09]:[1,.63+rand()*.28,.23+rand()*.6]);
    }
  }
  function update(dt,p){
    delay-=dt;
    if(delay<=0&&!p.crashed&&p.fuel>0&&p.throttle>.13){
      delay=.039;
      for(const side of [-1,1]) dust(p.x+side*2,p.y-.72,p.z+1,(rand()-.5)*2,rand()*.8,1,.44+rand()*.37,[.52,.74,.81]);
    }
    for(let i=particles.length-1;i>=0;i--){
      const q=particles[i];
      q.life-=dt;
      if(q.life<=0){particles.splice(i,1);continue;}
      q.x+=q.vx*dt;
      q.y+=q.vy*dt;
      q.z+=q.vz*dt;
    }
    particles.forEach((q,i)=>{
      positions.set([q.x,q.y,q.z],i*3);
      colors.set(q.tint.map(c=>c*q.life/q.total),i*3);
    });
    geo.attributes.position.needsUpdate=true;
    geo.attributes.color.needsUpdate=true;
    geo.setDrawRange(0,particles.length);
  }
  return {burst,update,reset:()=>{particles.length=0;}};
}
