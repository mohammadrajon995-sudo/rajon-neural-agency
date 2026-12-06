import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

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
const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.22,5),coreMat);group.add(core);
const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(1.34,2),wireMat);group.add(wire);
const inner=new THREE.Mesh(new THREE.IcosahedronGeometry(.72,2),new THREE.MeshStandardMaterial({color:0x11132c,metalness:.7,roughness:.2,wireframe:true,emissive:0x312e81,emissiveIntensity:.65}));group.add(inner);
function ring(radius,tube,material,rx,rz){const m=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,12,120),material);m.rotation.set(rx,0,rz);group.add(m);return m}
const rings=[ring(1.78,.018,indigoMat,.8,.2),ring(2.08,.012,cyanMat,1.35,-.4),ring(1.55,.009,wireMat,.2,.9)];
const nodeGeo=new THREE.SphereGeometry(.065,16,12),nodes=[];
for(let i=0;i<18;i++){
 const a=i*Math.PI*2/18, tilt=(i%3-1)*.28, radius=2.15+(i%4)*.16;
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
 group.rotation.y=px*.28;group.rotation.x=-py*.2;camera.position.x=px*.3;camera.position.y=-py*.2;camera.lookAt(0,0,0);renderer.render(scene,camera)}
animate();