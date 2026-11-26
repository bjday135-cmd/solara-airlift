import { sunward } from './atmosphere.js';
const T=globalThis.THREE;
export function ocean(scene){
  const surface=new T.ShaderMaterial({
    uniforms:{time:{value:0},sun:{value:sunward}},
    vertexShader:`
      varying vec3 world;
      void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}
    `,
    fragmentShader:`
      uniform float time;
      uniform vec3 sun;
      varying vec3 world;
      float wave(vec2 p){
        return sin(p.x*.11+p.y*.143+time*2.2)*.46
          +sin(p.x*.146-p.y*.072-time*1.7)*.35
          +sin(p.y*.33+p.x*.025+time*2.9)*.19;
      }
      void main(){
        vec2 p=world.xz;
        float w=wave(p);
        vec3 n=normalize(vec3((w-wave(p+vec2(1.,0.)))*.75,1.,(w-wave(p+vec2(0.,1.)))*.75));
        vec3 direction=normalize(cameraPosition-world);
        float fresnel=pow(1.-clamp(dot(n,direction),0.,1.),4.);
        float island=exp(-pow((p.x-290.)/730.,2.)-pow((p.y+850.)/535.,2.))
          +.38*exp(-pow((p.x+396.)/310.,2.)-pow((p.y+910.)/331.,2.))
          +.30*exp(-pow((p.x-540.)/300.,2.)-pow((p.y+490.)/320.,2.));
        float shallows=smoothstep(.12,.39,island);
        vec3 color=mix(vec3(.018,.39,.61),vec3(.055,.81,.73),shallows);
        color+=w*vec3(.019,.069,.071);
        color=mix(color,vec3(.21,.64,.76),fresnel*.48);
        float crests=smoothstep(.70,.94,w)*(.21+.24*shallows);
        float shore=(1.-smoothstep(.014,.045,abs(island-.365+sin(p.x*.025+p.y*.058+time*1.8)*.009)))*.63;
        color=mix(color,vec3(.82,.97,.89),max(crests,shore));
        float reflection=max(dot(reflect(-sun,n),direction),0.);
        float glitter=pow(reflection,190.)*.87+pow(reflection,26.)*.17;
        color+=glitter*vec3(1.,.74,.35);
        float dist=length(cameraPosition-world);
        color=mix(color,vec3(.45,.72,.81),smoothstep(3000.,17000.,dist)*.79);
        gl_FragColor=vec4(color,1.);
      }
    `
  });
  const water=new T.Mesh(new T.PlaneGeometry(69000,69000),surface);
  water.rotation.x=-Math.PI/2;
  water.position.y=-.12;
  scene.add(water);
  return (time)=>{surface.uniforms.time.value=time;};
}
