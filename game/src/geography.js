export const strip = { x: 304, z: -385, width: 72, length: 486, y: 7 };
export const depot = { x: -75, z: -409, r: 46 };
export const hiker = { x: -478, z: -919, r: 64 };
export const towers = [
  {x:-387,z:-627,w:42,d:42,h:92},{x:-329,z:-608,w:40,d:37,h:66},
  {x:-275,z:-612,w:38,d:38,h:111},{x:-218,z:-598,w:37,d:34,h:72},
  {x:-402,z:-695,w:40,d:46,h:124},{x:-342,z:-685,w:44,d:42,h:151},
  {x:-273,z:-687,w:43,d:48,h:88},{x:-209,z:-664,w:51,d:42,h:118},
  {x:-152,z:-642,w:40,d:42,h:82},{x:-142,z:-708,w:39,d:40,h:97},
];
export const rings = [
  [0,80,508], [0,80,258], [22,87,5], [107,105,-259],
  [260,116,-526], [498,134,-788], [769,143,-1045], [1062,150,-1310],
];

export function randomSource(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const hill = (x,z,cx,cz,rx,rz) => Math.exp(-(((x-cx)/rx)**2) - ((z-cz)/rz)**2);
const clamp = (v) => Math.min(1, Math.max(0,v));
function ridgePeak(x,z,cx,cz,rx,rz,height){
  const a=(x-cx)/rx, b=(z-cz)/rz;
  const angle=Math.atan2(b,a);
  const edge=1+.13*Math.cos(angle*5)+.09*Math.sin(angle*9);
  const radius=Math.hypot(a,b)/edge;
  return height*Math.max(0,1-radius)**1.35;
}
export function ground(x,z) {
  const coast = hill(x,z,290,-850,705,502) + .38*hill(x,z,-396,-910,300,322)
    + .30*hill(x,z,540,-490,294,308) + .037*Math.sin(x*.018+z*.011) + .025*Math.sin(z*.032-x*.013);
  const middle = Math.max(0,coast-.41);
  const ridges = hill(x,z,590,-1050,287,211)*244 + hill(x,z,256,-1140,260,194)*301
    + hill(x,z,-168,-970,203,178)*160 + hill(x,z,818,-820,234,156)*118;
  const land = (coast-.37)*45 + middle*(ridges + 15*Math.sin(x*.037)*Math.sin(z*.043));
  const summit=ridgePeak(x,z,-72,-1090,279,282,252)
    +ridgePeak(x,z,203,-1195,280,254,275)
    +ridgePeak(x,z,418,-1213,240,231,215)
    +ridgePeak(x,z,556,-1278,210,207,140);
  const landing = clamp((100-Math.abs(x-strip.x))/53) * clamp((340-Math.abs(z-strip.z))/80);
  const delivery = clamp((76-Math.hypot(x-depot.x,z-depot.z))/27);
  const rescue = clamp((88-Math.hypot(x-hiker.x,z-hiker.z))/27);
  const islet = (hill(x,z,-810,-1255,173,202)-.42)*84;
  return Math.max((land+summit)*(1-landing)+strip.y*landing, islet)*(1-delivery)*(1-rescue)+6*delivery+16*rescue;
}
