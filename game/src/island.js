import { ground, randomSource, strip, depot, hiker, towers } from './geography.js';
const T=globalThis.THREE;
const pigments={
  sand:new T.Color(0xeec783), grass:new T.Color(0x5c9b3b),
  forest:new T.Color(0x227152), stone:new T.Color(0x777b70), crown:new T.Color(0xb7a984)
};

function terrain(scene){
  const mesh=new T.PlaneGeometry(3000,2520,230,210);
  mesh.rotateX(-Math.PI/2);
  mesh.translate(245,0,-850);
  const vertices=mesh.attributes.position;
  const colors=[];
  const tint=new T.Color();
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i), z=vertices.getZ(i), y=ground(x,z);
    vertices.setY(i,y);
    const green=T.MathUtils.smoothstep(y,5,20);
    const patch=.51+.22*Math.cos(x*.043-z*.021)+.20*Math.sin(x*.065+z*.054);
    const slope=Math.hypot(ground(x+4,z)-y,ground(x,z+4)-y)/4;
    tint.copy(pigments.grass).lerp(pigments.forest,patch).lerp(pigments.sand,1-green);
    const exposed=Math.max(T.MathUtils.smoothstep(slope,.64,1.39)*.84,T.MathUtils.smoothstep(y,173,255)*.87);
    tint.lerp(pigments.stone,exposed*green);
    tint.lerp(pigments.crown,T.MathUtils.smoothstep(y,255,380)*.56);
    tint.multiplyScalar(.89+.14*Math.sin(x*.25+z*.15)**2);
    colors.push(tint.r,tint.g,tint.b);
  }
  mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  mesh.computeVertexNormals();
  scene.add(new T.Mesh(mesh,new T.MeshStandardMaterial({vertexColors:true,roughness:.96})));
}

function palmGeometry(){
  const points=[];
  for(let i=0;i<7;i++){
    const theta=i*Math.PI*2/7;
    const ray=new T.Vector3(Math.cos(theta),0,Math.sin(theta));
    const cross=new T.Vector3(-ray.z,0,ray.x);
    for(let j=0;j<7;j++){
      const a=j/7,b=(j+1)/7;
      const leaf=(t)=>ray.clone().multiplyScalar(t*10).setY(14+Math.sin(t*Math.PI)*3-t*4);
      const start=leaf(a),end=leaf(b);
      const width=Math.sin(b*Math.PI)*1.8;
      for(const sign of [-1,1]){
        const margin=end.clone().addScaledVector(cross,sign*width);
        margin.y-=.75;
        for(const vertex of [start,end,margin]) points.push(vertex.x,vertex.y,vertex.z);
      }
    }
  }
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.Float32BufferAttribute(points,3));
  shape.computeVertexNormals();
  return shape;
}

function vegetation(scene){
  const random=randomSource(29);
  const spots=[];
  for(let i=0;i<5600;i++){
    const x=random()*2070-850,z=-150-random()*1390;
    const y=ground(x,z);
    const nearStrip=Math.abs(x-strip.x)<91&&Math.abs(z-strip.z)<290;
    const nearDepot=Math.hypot(x-depot.x,z-depot.z)<77;
    const nearHiker=Math.hypot(x-hiker.x,z-hiker.z)<72;
    const harbor=x>30&&x<245&&z>-565&&z<-200;
    const downtown=towers.some(t=>Math.abs(x-t.x)<t.w/2+10&&Math.abs(z-t.z)<t.d/2+10);
    if(y<3||y>180||downtown||nearStrip||nearDepot||nearHiker||harbor||
        (y>30&&Math.sin(x*.022+z*.014)<-.24)) continue;
    spots.push([x,y,z,.53+random()*1.05,random()*7]);
  }
  const trunkShape=new T.CylinderGeometry(.35,.74,14,6);
  trunkShape.translate(.7,7,0);
  const trunks=new T.InstancedMesh(trunkShape,new T.MeshStandardMaterial({color:0x98734e}),spots.length);
  const fronds=new T.InstancedMesh(palmGeometry(),new T.MeshStandardMaterial({side:T.DoubleSide,color:0xffffff,roughness:.92}),spots.length);
  const pose=new T.Object3D();
  const greens=[0x267644,0x458b35,0x5b9a33,0x387949,0x779b38];
  spots.forEach(([x,y,z,size,angle],i)=>{
    pose.position.set(x,y,z);
    pose.rotation.set(0,angle,Math.sin(i)*.12);
    pose.scale.setScalar(size);
    pose.updateMatrix();
    trunks.setMatrixAt(i,pose.matrix);
    fronds.setMatrixAt(i,pose.matrix);
    fronds.setColorAt(i,new T.Color(greens[i%greens.length]));
  });
  scene.add(trunks,fronds);
}

function farIslands(scene) {
  const random=randomSource(491);
  for(const [x,z,width,height] of [[-3100,-5300,1450,380],[1300,-6400,1680,500],[3900,-7450,2500,470],[-5300,-6700,2200,550],[-880,-7700,960,170]]){
    const mesh=new T.CircleGeometry(1,43);
    mesh.rotateX(-Math.PI/2);
    const p=mesh.attributes.position;
    p.setXYZ(0,x,height,z);
    for(let i=1;i<p.count;i++){
      const a=i/(p.count-1)*Math.PI*2;
      p.setXYZ(i,x+Math.sin(a)*width*(.73+random()*.30),-8,z+Math.cos(a)*width*.40);
    }
    mesh.computeVertexNormals();
    scene.add(new T.Mesh(mesh,new T.MeshBasicMaterial({color:0x6c9ba0,side:T.DoubleSide})));
  }
}

export function buildIsland(scene){
  terrain(scene);
  vegetation(scene);
  farIslands(scene);
}
