import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// WebGL-safe scene bootstrap: preserve the page if GPU/WebGL initialization fails.
try {
const canvas=document.querySelector('#world');
const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;

const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(36,1,.1,50);
camera.position.set(0,0,8.5);
scene.add(new THREE.HemisphereLight(0xc7d2fe,0x080914,2.0));
const key=new THREE.PointLight(0x818cf8,42,16);key.position.set(2,3,4);scene.add(key);
const fill=new THREE.PointLight(0x22d3ee,28,14);fill.position.set(-3,-1,2);scene.add(fill);
const group=new THREE.Group();scene.add(group);

const coreMat=new THREE.MeshPhysicalMaterial({color:0x9ca3ff,metalness:.48,roughness:.16,clearcoat:1,clearcoatRoughness:.08,transmission:.12,thickness:.8,emissive:0x292b80,emissiveIntensity:.42});
const wireMat=new THREE.MeshBasicMaterial({color:0x9ba5ff,wireframe:true,transparent:true,opacity:.22});
const indigoMat=new THREE.MeshStandardMaterial({color:0x6366f1,metalness:.55,roughness:.24,emissive:0x3730a3,emissiveIntensity:.8});
const cyanMat=new THREE.MeshStandardMaterial({color:0x67e8f9,metalness:.35,roughness:.2,emissive:0x0891b2,emissiveIntensity:1.1});
const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.48,5),coreMat);group.add(core);
const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(1.62,2),wireMat);group.add(wire);
const inner=new THREE.Mesh(new THREE.IcosahedronGeometry(.72,2),new THREE.MeshStandardMaterial({color:0x11132c,metalness:.7,roughness:.2,wireframe:true,emissive:0x312e81,emissiveIntensity:.65}));group.add(inner);
function ring(radius,tube,material,rx,rz){const m=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,12,120),material);m.rotation.set(rx,0,rz);group.add(m);return m}
const rings=[ring(2.02,.022,indigoMat,.8,.2),ring(2.32,.015,cyanMat,1.35,-.4),ring(1.78,.012,wireMat,.2,.9)];
const nodeGeo=new THREE.SphereGeometry(.065,16,12),nodes=[];
for(let i=0;i<28;i++){
 const a=i*Math.PI*2/28, tilt=(i%3-1)*.28, radius=2.42+(i%4)*.16;
 const node=new THREE.Mesh(nodeGeo,i%3===0?cyanMat:indigoMat);
 node.userData={a,radius,tilt,speed:.22+(i%5)*.035,phase:i*.7};
 group.add(node);nodes.push(node);
}
const links=new THREE.Group();group.add(links);
for(let i=0;i<nodes.length;i+=2){
 const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);
 const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0x818cf8,transparent:true,opacity:.24}));
 links.add(line);nodes[i].userData.line=line;
}
const halo=new THREE.Mesh(new THREE.CircleGeometry(2.8,64),new THREE.MeshBasicMaterial({color:0x4338ca,transparent:true,opacity:.1,side:THREE.DoubleSide}));
halo.position.z=-1.1;group.add(halo);
let px=0,py=0,targetX=0,targetY=0;
canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();targetX=(e.clientX-r.left)/r.width-.5;targetY=(e.clientY-r.top)/r.height-.5},{passive:true});
canvas.addEventListener('pointerleave',()=>{targetX=0;targetY=0},{passive:true});
function resize(){const w=canvas.clientWidth||600,h=canvas.clientHeight||500;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
new ResizeObserver(resize).observe(canvas.parentElement);resize();
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();px+=(targetX-px)*.035;py+=(targetY-py)*.035;
 core.rotation.set(t*.12+py*.16,t*.18+px*.2,t*.08);wire.rotation.set(-t*.1,t*.13,-t*.08);inner.rotation.set(t*.25,-t*.2,t*.1);
 core.scale.setScalar(1+Math.sin(t*1.4)*.025);
 rings[0].rotation.z=t*.16;rings[1].rotation.z=-t*.11;rings[2].rotation.y=t*.19;
 nodes.forEach((n,i)=>{const d=n.userData,a=d.a+t*d.speed;n.position.set(Math.cos(a)*d.radius,Math.sin(a*1.12+d.phase)*.28+Math.sin(a)*d.tilt,Math.sin(a)*d.radius*.42);if(d.line){const p=n.position.clone();d.line.geometry.setFromPoints([p,new THREE.Vector3(0,0,0)]);}});
 group.rotation.y=px*.28;group.rotation.x=-py*.2;const scrollP=Math.min(1,window.scrollY/Math.max(1,document.documentElement.scrollHeight-window.innerHeight));camera.position.x=px*.3+Math.sin(scrollP*Math.PI*2)*.42;camera.position.y=-py*.2+Math.sin(scrollP*Math.PI)*.32;camera.position.z=8.5-scrollP*.45;camera.lookAt(Math.sin(scrollP*Math.PI*2)*.18,Math.cos(scrollP*Math.PI)*.12,0);renderer.render(scene,camera)}
animate();

// Persistent full-page neural constellation: dense but GPU-light point field.
const bgCanvas=document.querySelector('#universe');
if(bgCanvas){
 const bgRenderer=new THREE.WebGLRenderer({canvas:bgCanvas,alpha:true,antialias:false,powerPreference:'high-performance'});
 bgRenderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));
 const bgScene=new THREE.Scene();
 const bgCamera=new THREE.PerspectiveCamera(58,1,.1,120);
 bgCamera.position.z=24;
 const count=1250,positions=new Float32Array(count*3),base=new Float32Array(count*3),phases=new Float32Array(count);
 for(let i=0;i<count;i++){
  const i3=i*3,rad=5+Math.random()*23,angle=Math.random()*Math.PI*2;
  base[i3]=Math.cos(angle)*rad; base[i3+1]=(Math.random()-.5)*18; base[i3+2]=(Math.random()-.5)*20-5;
  positions[i3]=base[i3];positions[i3+1]=base[i3+1];positions[i3+2]=base[i3+2];phases[i]=Math.random()*Math.PI*2;
 }
 const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
 const pMat=new THREE.PointsMaterial({color:0x9ba8ff,size:.035,transparent:true,opacity:.72,depthWrite:false,blending:THREE.AdditiveBlending});
 const galaxy=new THREE.Points(pGeo,pMat);bgScene.add(galaxy);
 const cursor=new THREE.Vector2(0,0),target=new THREE.Vector2(0,0);
 window.addEventListener('pointermove',e=>{target.x=(e.clientX/innerWidth-.5)*2;target.y=-(e.clientY/innerHeight-.5)*2},{passive:true});
 let scroll=0;window.addEventListener('scroll',()=>{scroll=window.scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)},{passive:true});
 function bgResize(){const w=innerWidth,h=innerHeight;bgRenderer.setSize(w,h,false);bgCamera.aspect=w/h;bgCamera.updateProjectionMatrix()}
 window.addEventListener('resize',bgResize,{passive:true});bgResize();
 const bgClock=new THREE.Clock();
 function animateBg(){requestAnimationFrame(animateBg);const t=bgClock.getElapsedTime();cursor.lerp(target,.035);
  const attr=pGeo.attributes.position;
  for(let i=0;i<count;i++){const j=i*3;const dx=base[j]-cursor.x*5,dy=base[j+1]-cursor.y*4,dist=Math.sqrt(dx*dx+dy*dy)+.001;const influence=Math.max(0,1-dist/8);const ripple=Math.sin(t*.8+phases[i]+dist*.45)*.12;
   attr.array[j]=base[j]+dx/dist*influence*.85;
   attr.array[j+1]=base[j+1]+dy/dist*influence*.85+ripple;
   attr.array[j+2]=base[j+2]+Math.sin(t*.22+phases[i])*0.12;
  }
  attr.needsUpdate=true;galaxy.rotation.y=t*.008+scroll*.22;galaxy.rotation.x=Math.sin(t*.08)*.025+cursor.y*.025;
  bgCamera.position.x=cursor.x*.24;bgCamera.position.y=cursor.y*.18+Math.sin(scroll*Math.PI*2)*.4;bgCamera.position.z=24-scroll*.7;bgCamera.lookAt(0,0,-3);
  bgRenderer.render(bgScene,bgCamera);
 }
 animateBg();
}

} catch (error) {
 console.warn('[RAJON NEURAL] 3D scene unavailable; keeping the static page background.', error);
 document.querySelectorAll('#world,#universe').forEach(canvas=>{ if(canvas) canvas.style.display='none'; });
}
