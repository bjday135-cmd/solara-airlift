export const strip = { x: 304, z: -385, width: 72, length: 486, y: 7 };
export const depot = { x: -75, z: -409, r: 46 };
export const hiker = { x: -478, z: -919, r: 64 };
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
export function ground(x,z) {
  const coast = hill(x,z,290,-850,705,502) + .38*hill(x,z,-396,-910,300,322)
    + .30*hill(x,z,540,-490,294,308) + .037*Math.sin(x*.018+z*.011) + .025*Math.sin(z*.032-x*.013);
  const middle = Math.max(0,coast-.41);
  const ridges = hill(x,z,590,-1050,287,211)*244 + hill(x,z,256,-1140,260,194)*301
    + hill(x,z,-168,-970,203,178)*160 + hill(x,z,818,-820,234,156)*118;
  const land = (coast-.37)*45 + middle*(ridges + 15*Math.sin(x*.037)*Math.sin(z*.043));
  const landing = clamp((100-Math.abs(x-strip.x))/53) * clamp((340-Math.abs(z-strip.z))/80);
  const delivery = clamp((76-Math.hypot(x-depot.x,z-depot.z))/27);
  const rescue = clamp((88-Math.hypot(x-hiker.x,z-hiker.z))/27);
  const islet = (hill(x,z,-810,-1255,173,202)-.42)*84;
  return Math.max(land*(1-landing)+strip.y*landing, islet)*(1-delivery)*(1-rescue)+6*delivery+16*rescue;
}
