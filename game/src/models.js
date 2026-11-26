const T=globalThis.THREE;
const materials=new Map();
export function material(color){
  if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.64}));
  return materials.get(color);
}
export function solid(group,geometry,color,x,y,z){
  const mesh=new T.Mesh(geometry,typeof color==='number'?material(color):color);
  mesh.position.set(x,y,z);
  group.add(mesh);
  return mesh;
}
export function box(group,color,x,y,z,w,h,d){
  return solid(group,new T.BoxGeometry(w,h,d),color,x,y,z);
}
export function tube(group,color,start,end,radius){
  const a=new T.Vector3(...start), b=new T.Vector3(...end);
  const axis=b.clone().sub(a);
  const segment=solid(group,new T.CylinderGeometry(radius,radius,axis.length(),8),color,0,0,0);
  segment.position.copy(a).lerp(b,.5);
  segment.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
  return segment;
}
export function lamp(color){
  return new T.MeshBasicMaterial({color});
}
