import { randomSource } from './geography.js';
const T = globalThis.THREE;
export const sunward = new T.Vector3(-.24,.106,-.966).normalize();

export function atmosphere(scene) {
  const sky = new T.Mesh(new T.SphereGeometry(38000,48,24), new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false, uniforms:{sun:{value:sunward}},
    vertexShader:`
      varying vec3 ray;
      void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      uniform vec3 sun;
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        float up=max(d.y,0.);
        float s=clamp(dot(sun,d),0.,1.);
        vec3 color=mix(vec3(.69,.87,.92),vec3(.06,.51,.83),pow(smoothstep(0.,.78,up),.63));
        color=mix(color,vec3(1.,.67,.32),pow(s,18.)*exp(-up*5.)*.83);
        color+=vec3(1.,.54,.15)*pow(s,350.)*.24;
        color=mix(color,vec3(1.,.91,.55),smoothstep(.99943,.99955,s));
        gl_FragColor=vec4(color,1.);
      }
    `
  }));
  scene.add(sky);
  const random=randomSource(306);
  const clouds=[];
  const puffMaterial=new T.MeshStandardMaterial({color:0xfff8e8,emissive:0xe5e7de,emissiveIntensity:.32,roughness:1});
  const puffShape=new T.IcosahedronGeometry(1,1);
  for(let i=0;i<36;i++){
    const cloud=new T.Group();
    cloud.position.set((random()-.5)*16000,360+random()*710,-1450-random()*13000);
    const width=100+random()*270;
    for(let j=0;j<9;j++){
      const puff=new T.Mesh(puffShape,puffMaterial);
      const r=width*(.21+random()*.25);
      puff.position.set((j-4)*width*.16,random()*r*.55,(random()-.5)*width*.5);
      puff.scale.set(r,r*(.44+random()*.28),r*.74);
      cloud.add(puff);
    }
    clouds.push(cloud);
    scene.add(cloud);
  }
  const fill=new T.HemisphereLight(0xc7f4ff,0xc9955d,2.03);
  const sunlight=new T.DirectionalLight(0xffd89b,2.65);
  sunlight.position.copy(sunward).multiplyScalar(1400);
  scene.add(fill,sunlight);
  return (time) => {
    for(const cloud of clouds) cloud.position.x+=.075+Math.sin(time*.16)*.04;
  };
}
