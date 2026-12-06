import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const canvas=document.querySelector('#world');
const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,100);camera.position.set(0,0,10);
scene.add(new THREE.AmbientLight(0x9cc9df,1.3));const key=new THREE.DirectionalLight(0xb5eaff,2.2);key.position.set(4,6,7);scene.add(key);
const rim=new THREE.PointLight(0x378dff,20,22);rim.position.set(-4,1,3);scene.add(rim);
const root=new THREE.Group();scene.add(root);
const metal=new THREE.MeshStandardMaterial({color:0x263c52,metalness:.86,roughness:.22});
const dark=new THREE.MeshStandardMaterial({color:0x0b1725,metalness:.7,roughness:.28});
const glow=new THREE.MeshStandardMaterial({color:0x9cecff,emissive:0x4acfff,emissiveIntensity:2.1,metalness:.35,roughness:.2});
const violet=new THREE.MeshStandardMaterial({color:0x9a8cff,emissive:0x5144df,emissiveIntensity:1.5,metalness:.4,roughness:.25});
function add(mesh,parent=root){parent.add(mesh);return mesh}
function sphere(r,mat,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,40,32),mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);return add(m)}
function torus(r,t,mat,x,y,z,rx=0,ry=0,rz=0){const m=new THREE.Mesh(new THREE.TorusGeometry(r,t,12,100),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return add(m)}
// A refined floating neural instrument: layered machined rings around a glass-like core.
const core=sphere(.95,new THREE.MeshPhysicalMaterial({color:0x3c9fc7,metalness:.3,roughness:.12,emissive:0x0877a7,emissiveIntensity:1.4,clearcoat:1,clearcoatRoughness:.08}),0,0,0,1,1,.78);
const inner=sphere(.48,glow,0,0,.15,.9,1,.8);
const ringA=torus(1.48,.035,glow,0,0,0,.85,.2,.22);
const ringB=torus(1.78,.018,metal,0,0,0,1.28,-.3,.4);
const ringC=torus(2.08,.025,violet,0,0,0,.55,.55,-.2);
const ringD=torus(1.18,.012,glow,0,0,0,1.55,.3,.1);
const axis=new THREE.Group();add(axis);axis.rotation.set(.45,.2,.3);
for(let i=0;i<4;i++){const a=i*Math.PI/2;const bead=sphere(.075, i%2?violet:glow,Math.cos(a)*2.05,Math.sin(a)*2.05,0);bead.parent=axis;axis.add(bead)}
// Minimal floating measurement ticks and tiny satellite nodes.
const satellites=[];
for(let i=0;i<6;i++){const a=i*Math.PI/3;const g=new THREE.Group();g.position.set(Math.cos(a)*2.5,Math.sin(a)*1.55,Math.sin(a*2)*.3);add(g);const s=sphere(.09,i%2?violet:glow,0,0,0);s.parent=g;g.add(s);const halo=torus(.17,.012,metal,0,0,0,Math.PI/2,0,0);halo.parent=g;g.add(halo);satellites.push(g)}
// Thin orbit lines, deliberately restrained.
const grid=new THREE.GridHelper(9,30,0x31516a,0x1a2c3e);grid.position.set(0,-2.55,0);grid.material.transparent=true;grid.material.opacity=.32;add(grid);
const floorRing=torus(3.05,.009,metal,0,-2.4,0,Math.PI/2,0,0);
const particlesN=280;const pos=new Float32Array(particlesN*3);for(let i=0;i<particlesN;i++){pos[i*3]=(Math.random()-.5)*9;pos[i*3+1]=(Math.random()-.5)*6;pos[i*3+2]=(Math.random()-.5)*4}
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));const pts=new THREE.Points(pg,new THREE.PointsMaterial({color:0x9bdfff,size:.018,transparent:true,opacity:.55}));add(pts);
let px=0,py=0;addEventListener('pointermove',e=>{px=(e.clientX/innerWidth-.5);py=(e.clientY/innerHeight-.5)},{passive:true});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(innerWidth,innerHeight)});
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();root.rotation.y=px*.12+Math.sin(t*.22)*.035;root.rotation.x=-py*.08;ringA.rotation.z=t*.16;ringB.rotation.x=.3+Math.sin(t*.2)*.08;ringB.rotation.z=-t*.11;ringC.rotation.y=t*.13;ringD.rotation.z=-t*.2;axis.rotation.y=t*.12;axis.rotation.x=.4+Math.sin(t*.3)*.1;core.rotation.y=-t*.08;inner.scale.setScalar(.92+Math.sin(t*1.2)*.035);satellites.forEach((s,i)=>{const a=t*(.12+i*.012)+i*Math.PI/3;s.position.x=Math.cos(a)*2.5;s.position.y=Math.sin(a)*1.55;s.position.z=Math.sin(a*2)*.3});pts.rotation.y=t*.012;renderer.render(scene,camera)}
animate();