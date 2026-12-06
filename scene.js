import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas=document.querySelector('#world');
const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x111a32);
scene.fog=new THREE.Fog(0x111a32,17,31);
const camera=new THREE.PerspectiveCamera(34,1,.1,80);
camera.position.set(0,6.8,14.5);
camera.lookAt(0,1.45,-.1);

scene.add(new THREE.HemisphereLight(0xffffff,0x343c70,2.1));
const sun=new THREE.DirectionalLight(0xc8c4ff,3.2);
sun.position.set(-5,9,7);sun.castShadow=true;
sun.shadow.mapSize.set(1536,1536);
sun.shadow.camera.left=-9;sun.shadow.camera.right=9;sun.shadow.camera.top=9;sun.shadow.camera.bottom=-7;
sun.shadow.bias=-.0003;scene.add(sun);
const windowFill=new THREE.DirectionalLight(0x8c9dff,1.5);windowFill.position.set(6,5,-5);scene.add(windowFill);
const ambient=new THREE.PointLight(0x8e79ff,22,18);ambient.position.set(-4,4,2);scene.add(ambient);

const mats={
 wall:new THREE.MeshStandardMaterial({color:0x20294a,roughness:.92}),
 floor:new THREE.MeshStandardMaterial({color:0x111a32,roughness:.88}),
 wood:new THREE.MeshStandardMaterial({color:0x424d78,roughness:.7}),
 woodLight:new THREE.MeshStandardMaterial({color:0x66719c,roughness:.75}),
 green:new THREE.MeshStandardMaterial({color:0x7668e8,roughness:.82}),
 leaf:new THREE.MeshStandardMaterial({color:0xa29aff,roughness:.85}),
 leafDark:new THREE.MeshStandardMaterial({color:0x5b66ce,roughness:.88}),
 cream:new THREE.MeshStandardMaterial({color:0x303a60,roughness:.7}),
 fabric:new THREE.MeshStandardMaterial({color:0x596b9a,roughness:.9}),
 darkFabric:new THREE.MeshStandardMaterial({color:0x3b466e,roughness:.9}),
 screen:new THREE.MeshStandardMaterial({color:0x151d3d,roughness:.28,metalness:.12}),
 screenUI:new THREE.MeshStandardMaterial({color:0xa9a0ff,emissive:0x6655bd,emissiveIntensity:.65,roughness:.5}),
 metal:new THREE.MeshStandardMaterial({color:0x8c98c8,metalness:.55,roughness:.42}),
 skin:new THREE.MeshStandardMaterial({color:0xc1b5e8,roughness:.82}),
 hair:new THREE.MeshStandardMaterial({color:0x30314f,roughness:.9})
};
const root=new THREE.Group();scene.add(root);
function mesh(geo,mat,x,y,z,parent=root){const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function box(x,y,z,w,h,d,mat,parent=root){return mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent)}
function sphere(x,y,z,r,mat,sx=1,sy=1,sz=1,parent=root){const o=mesh(new THREE.SphereGeometry(r,24,18),mat,x,y,z,parent);o.scale.set(sx,sy,sz);return o}
function cyl(x,y,z,rt,rb,h,mat,parent=root){return mesh(new THREE.CylinderGeometry(rt,rb,h,20),mat,x,y,z,parent)}
function rod(a,b,r,mat,parent=root){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),dir=end.clone().sub(start);const o=mesh(new THREE.CylinderGeometry(r,r,dir.length(),14),mat,...start.clone().add(end).multiplyScalar(.5).toArray(),parent);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());return o}
function roundedPanel(x,y,z,w,h,d,mat,parent=root){return box(x,y,z,w,h,d,mat,parent)}

// Open-plan studio shell with a warm timber floor and a daylight window wall.
box(0,-.13,0,13.8,.25,8.2,mats.floor);
box(0,2.45,-3.95,13.8,5,.18,mats.wall);
box(0,4.95,-.05,13.8,.12,8.1,mats.cream);
for(let x=-6.55;x<=6.56;x+=.22)box(x,2.5,4.08,.035,5,.06,mats.woodLight);
box(-3.65,2.7,-3.82,4.25,3.25,.08,new THREE.MeshStandardMaterial({color:0x303a62,roughness:.25,metalness:.12}));
box(-3.65,2.7,-3.75,4.02,3.02,.035,new THREE.MeshStandardMaterial({color:0x20294a,roughness:.45}));
for(let x of [-5.68,-4.32,-2.96,-1.62])box(x,2.7,-3.68,.055,3.02,.09,mats.cream);
box(-3.65,2.7,-3.61,.055,3.02,.08,mats.cream);
box(-3.65,4.24,-3.61,4.08,.06,.08,mats.cream);
// Framed agency sign.
box(4.15,3.28,-3.78,2.65,1.12,.14,mats.wood);
box(4.15,3.28,-3.68,2.48,.96,.045,mats.cream);
box(4.15,3.48,-3.64,1.4,.035,.02,mats.green);
box(4.15,3.12,-3.64,.92,.025,.02,mats.woodLight);
const signText=new THREE.Group();signText.position.set(4.15,3.29,-3.60);root.add(signText);
function makeTextPlane(text,color,size,x,y,z){
 const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');
 ctx.clearRect(0,0,512,128);ctx.fillStyle=color;ctx.font='600 46px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,64);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
 const p=new THREE.Mesh(new THREE.PlaneGeometry(size,.32),m);p.position.set(x,y,z);signText.add(p);
}
makeTextPlane('RAJON NEURAL','#3e5946',1.9,0,.02,.015);

// Workstations: oak desks, screens, keyboards, task lamps and upholstered chairs.
const agents=[];
function desk(x,z){
 box(x,.98,z,2.35,.14,.94,mats.wood);
 for(const dx of [-1.02,1.02])box(x+dx,.48,z,.09,.92,.09,mats.metal);
 box(x,.89,z+.08,1.9,.035,.72,mats.woodLight);
 box(x,1.58,z-.31,1.02,.7,.085,mats.screen);
 box(x,1.58,z-.255,.9,.57,.025,mats.screenUI);
 for(let i=0;i<4;i++)box(x-.2,1.73-i*.105,z-.235,.44-(i%2)*.1,.018,.012,i===1?mats.cream:mats.green);
 box(x,1.18,z-.31,.11,.23,.1,mats.metal);
 box(x,1.06,z-.31,.48,.035,.26,mats.metal);
 // keyboard and notebook
 box(x,.91,z+.33,.72,.025,.25,mats.cream);
 box(x+.73,.91,z+.28,.36,.035,.26,mats.green);
 // task lamp
 cyl(x-.83,1.16,z-.18,.035,.045,.34,mats.metal);
 rod([x-.83,1.32,z-.18],[x-.55,1.62,z-.22],.025,mats.metal);
 sphere(x-.55,1.63,z-.22,.12,mats.woodLight,.9,.6,.9);
 // office chair
 cyl(x,.52,z+1.12,.34,.34,.12,mats.darkFabric);
 cyl(x,.27,z+1.12,.07,.07,.42,mats.metal);
 box(x,.94,z+1.43,.68,.76,.16,mats.fabric);
 for(let dx of [-.42,.42])rod([x+dx,.6,z+1.12],[x+dx,.95,z+1.12],.045,mats.metal);
}
function makeWorker(x,z,shirt,accent){
 const g=new THREE.Group();g.position.set(x,0,z);root.add(g);
 const bodyMat=new THREE.MeshStandardMaterial({color:shirt,roughness:.78});
 const accentMat=new THREE.MeshStandardMaterial({color:accent,roughness:.7});
 // Friendly, softly stylized AI coworker with human proportions, no armor/neon.
 const torso=mesh(new THREE.CapsuleGeometry(.26,.58,6,14),bodyMat,0,1.22,0,g);
 sphere(0,1.92,0,.245,mats.skin,1,.96,.9,g);
 sphere(0,2.08,-.035,.25,mats.hair,1,.42,.94,g);
 sphere(-.085,1.94,.211,.022,mats.hair,.8,.8,.45,g);
 sphere(.085,1.94,.211,.022,mats.hair,.8,.8,.45,g);
 cyl(0,1.62,0,.08,.08,.14,mats.skin,g);
 // arms resting forward as if working
 rod([-.25,1.42,.02],[-.38,1.13,.37],.075,bodyMat,g);
 rod([.25,1.42,.02],[.38,1.13,.37],.075,bodyMat,g);
 sphere(-.39,1.1,.39,.075,mats.skin,1,1,1,g);
 sphere(.39,1.1,.39,.075,mats.skin,1,1,1,g);
 rod([-.13,.82,0],[-.14,.22,.08],.09,mats.darkFabric,g);
 rod([.13,.82,0],[.14,.22,.08],.09,mats.darkFabric,g);
 box(0,1.51,.14,.18,.08,.04,accentMat,g);
 g.userData.phase=agents.length*1.7;agents.push(g);return g;
}
desk(-3.25,-.78);desk(0,-.78);desk(3.25,-.78);
makeWorker(-3.25,.05,0x6475b7,0xbbb5ff);
makeWorker(0,.05,0x6d75c5,0xc1bcff);
makeWorker(3.25,.05,0x7770aa,0xd0c8ff);

// Reception island and ARIA, the welcoming visitor guide.
box(-5.0,.54,2.48,2.45,1.05,.82,mats.woodLight);
box(-5.0,1.09,2.48,2.5,.08,.86,mats.cream);
box(-5.0,.52,2.06,1.3,.045,.025,mats.green);
const aria=new THREE.Group();aria.position.set(-4.95,0,1.35);root.add(aria);
const ariaBodyMat=new THREE.MeshPhysicalMaterial({color:0xe7e9ff,roughness:.26,metalness:.16,clearcoat:.85,clearcoatRoughness:.2});
sphere(0,1.13,0,.31,ariaBodyMat,.95,1.22,.85,aria);
sphere(0,1.94,0,.36,ariaBodyMat,1.04,.9,.9,aria);
const faceMat=new THREE.MeshPhysicalMaterial({color:0x171d3c,roughness:.2,metalness:.24,clearcoat:.9});
sphere(0,1.94,.285,.245,faceMat,1,.61,.22,aria);
const eyeMat=new THREE.MeshStandardMaterial({color:0xc4baff,emissive:0x9c8dff,emissiveIntensity:.45});
sphere(-.085,1.97,.49,.028,eyeMat,1,1,.6,aria);sphere(.085,1.97,.49,.028,eyeMat,1,1,.6,aria);
const smile=new THREE.Mesh(new THREE.TorusGeometry(.062,.009,8,24,Math.PI),eyeMat);smile.position.set(0,1.87,.49);aria.add(smile);
cyl(0,1.59,0,.09,.1,.13,mats.metal,aria);
rod([-.25,1.32,0],[-.49,1.12,.15],.075,ariaBodyMat,aria);
rod([.25,1.32,0],[.52,1.48,.12],.075,ariaBodyMat,aria);
sphere(.54,1.5,.12,.09,mats.green,1,1,1,aria);\n// Soft luminous halo and chest status core make ARIA read clearly as the 3D assistant.\nconst haloMat=new THREE.MeshBasicMaterial({color:0x9b8dff,transparent:true,opacity:.72});\nconst halo=new THREE.Mesh(new THREE.TorusGeometry(.49,.018,10,64),haloMat);halo.position.set(0,1.95,-.08);halo.rotation.y=.18;aria.add(halo);\nconst coreMat=new THREE.MeshStandardMaterial({color:0xb7adff,emissive:0x7865ff,emissiveIntensity:.75,metalness:.25,roughness:.25});\nsphere(0,1.14,.285,.075,coreMat,1,1,0.5,aria);

// Meeting nook with table, chairs and a shared screen.
cyl(1.55,.68,2.55,1.05,1.05,.12,mats.woodLight);
cyl(1.55,.34,2.55,.08,.1,.58,mats.metal);
box(1.55,2.25,-2.72,1.65,1.0,.1,mats.screen);
box(1.55,2.25,-2.65,1.48,.82,.025,mats.screenUI);
for(let i=0;i<3;i++)box(1.1+i*.32,2.16,-2.62,.18,.025,.018,mats.cream);
for(const [x,z] of [[.3,2.7],[2.8,2.7],[1.55,3.55]]){
 cyl(x,.5,z,.28,.28,.1,mats.fabric);cyl(x,.25,z,.055,.055,.42,mats.metal);
 box(x,.85,z+.2,.55,.58,.12,mats.fabric);
}

// Indoor plants with broad leaves and ceramic planters.
function plant(x,z,scale=1){
 cyl(x,.2,z,.24*scale,.28*scale,.38*scale,mats.woodLight);
 cyl(x,.55*scale+.25,z,.035*scale,.045*scale,.5*scale,mats.leafDark);
 for(let i=0;i<7;i++){
  const a=i*Math.PI*2/7, h=.62+(.12*(i%3));
  const l=sphere(x+Math.cos(a)*.22*scale,h*scale,z+Math.sin(a)*.14*scale,.14*scale,mats.leaf, .62,1.75,.55);
  l.rotation.z=-Math.cos(a)*.48;l.rotation.x=Math.sin(a)*.4;
 }
}
plant(-6.0,2.7,1.1);plant(5.8,2.5,1.2);plant(5.9,-2.8,.85);
plant(-1.5,2.9,.75);
// Ceiling pendant lights.
for(const x of [-3.8,0,3.8]){
 cyl(x,4.2,-.7,.025,.025,.5,mats.metal);
 sphere(x,3.9,-.7,.19,mats.cream,1,.42,1);
}

// Soft, restrained idle animation.
const clock=new THREE.Clock();
let pointerX=0,pointerY=0;
window.addEventListener('pointermove',e=>{
 const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
 pointerX=((e.clientX-r.left)/r.width-.5);pointerY=((e.clientY-r.top)/r.height-.5);
},{passive:true});
function resize(){
 const w=canvas.clientWidth||canvas.parentElement.clientWidth||800;
 const h=canvas.clientHeight||canvas.parentElement.clientHeight||450;
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(canvas.parentElement);resize();
function animate(){
 requestAnimationFrame(animate);const t=clock.getElapsedTime();
 agents.forEach((a,i)=>{a.position.y=Math.sin(t*1.2+a.userData.phase)*.012;a.rotation.y=Math.sin(t*.45+a.userData.phase)*.018});
 aria.rotation.y=-.08+pointerX*.1;aria.position.y=Math.sin(t*1.1)*.025;halo.rotation.z=Math.sin(t*.7)*.08;halo.material.opacity=.58+Math.sin(t*1.4)*.12;
 camera.position.x=pointerX*.12;camera.position.y=6.8-pointerY*.08;
 camera.lookAt(0,1.42,-.1);renderer.render(scene,camera);
}
animate();
