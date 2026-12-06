import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const canvas=document.querySelector('#world');
const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.1,100);camera.position.set(0,1.1,10);
scene.add(new THREE.HemisphereLight(0xffffff,0x9aab9d,2));const key=new THREE.DirectionalLight(0xfff3df,2.3);key.position.set(-4,7,7);scene.add(key);const fill=new THREE.DirectionalLight(0xc3e4ff,1.5);fill.position.set(6,3,2);scene.add(fill);
const root=new THREE.Group();root.position.set(0,.15,0);scene.add(root);
const mat=(c,m=.25,r=.55)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r});
const wall=mat(0xe5e7df),wood=mat(0x9b8062),plant=mat(0x55765b),leaf=mat(0x759779),fabric=mat(0xd0d7cf),screen=mat(0x263c42,.2,.3),screenGlow=new THREE.MeshStandardMaterial({color:0xa6d4c0,emissive:0x52866d,emissiveIntensity:.65});
function box(p,w,h,d,m,x,y,z,rx=0,ry=0,rz=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o}
function sphere(p,r,m,x,y,z,sx=1,sy=1,sz=1){const o=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o}
function cylinder(p,rt,rb,h,m,x,y,z){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,16),m);o.position.set(x,y,z);p.add(o);return o}
function plantPot(x,z){cylinder(root,.22,.28,.35,wood,x,.18,z);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const l=sphere(root,.16,leaf,x+Math.cos(a)*.22,.62+Math.random()*.25,z+Math.sin(a)*.18,.65,1.9,.5);l.rotation.z=Math.cos(a)*.5;l.rotation.x=Math.sin(a)*.3}cylinder(root,.025,.035,.45,plant,x,.55,z)}
// Warm open-plan studio floor and rear wall.
box(root,13,.22,8,mat(0xd7d8cf),0,-.18,0);
box(root,13,5,.18,wall,0,2.3,-3.9);
box(root,4.4,3.2,.12,mat(0xb7c8c2),-3.9,2.15,-3.78);
box(root,4.1,2.9,.06,mat(0xd9e5df),-3.9,2.15,-3.69);
for(let i=0;i<3;i++){box(root,.05,2.9,.08,wall,-5.25+i*1.35,2.15,-3.62)}
// framed agency wordmark / wall artwork
box(root,2.5,1.05,.12,wood,3.2,3.1,-3.72);
box(root,2.38,.93,.04,mat(0xf6f3eb),3.2,3.1,-3.63);
box(root,1.35,.04,.025,plant,3.2,3.23,-3.59);
box(root,.85,.025,.025,wood,3.2,3.05,-3.59);
// Work desks, slim monitors, ergonomic chairs, and agent silhouettes.
const agents=[];
function makeAgent(x,z,shirt,role){
 const g=new THREE.Group();g.position.set(x,0,z);root.add(g);
 // torso, head, neck
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.25,.62,5,10),mat(shirt));body.position.y=1.12;g.add(body);
 cylinder(g,.09,.09,.16,mat(0xd5a982),0,1.55,0);
 sphere(g,.25,mat(0xd8b394),0,1.83,0,1,.95,.9);
 // hair cap and face
 sphere(g,.255,mat(0x44382f),0,1.98,-.025,1,.45,.92);
 sphere(g,.026,mat(0x25302d),-.09,1.84,.22,.8,1,.6);sphere(g,.026,mat(0x25302d),.09,1.84,.22,.8,1,.6);
 // arms reaching toward keyboard
 const armMat=mat(shirt);const arm1=cylinder(g,.075,.09,.52,armMat,-.32,1.18,.25);arm1.rotation.z=-.72;
 const arm2=cylinder(g,.075,.09,.52,armMat,.32,1.18,.25);arm2.rotation.z=.72;
 sphere(g,.075,mat(0xd8b394),-.48,1.0,.48);sphere(g,.075,mat(0xd8b394),.48,1.0,.48);
 const legMat=mat(0x394b48);cylinder(g,.1,.12,.72,legMat,-.13,.38,0);cylinder(g,.1,.12,.72,legMat,.13,.38,0);
 // subtle idle motion phase
 g.userData.phase=Math.random()*6.28;g.userData.role=role;agents.push(g);return g
}
function desk(x,z,w=2.25){
 box(root,w,.12,.85,wood,x,.92,z);
 for(let sx of [-w/2+.12,w/2-.12])box(root,.07,.88,.07,mat(0x7c766b),x+sx,.45,z);
 box(root,.05,.04,.65,mat(0x5b554b),x,.82,z);
 // display and stand
 box(root,.95,.62,.075,screen,x,.1+1.38,z-.28);
 box(root,.82,.48,.025,screenGlow,x,1.38,z-.235);
 box(root,.09,.2,.09,mat(0x777d76),x,1.02,z-.28);
 box(root,.4,.035,.25,mat(0x777d76),x, .9,z-.28);
 // screen UI lines and charts
 for(let i=0;i<4;i++)box(root,.42-(i%2)*.09,.018,.012, i===2?mat(0x7e9f87):mat(0xb9c9bd),x-.16,1.52-i*.075,z-.215);
}
desk(-3.1,-.55);desk(0,-.55);desk(3.1,-.55);
makeAgent(-3.1,.5,0x718b7c,'research');makeAgent(0,.5,0x667f92,'automation');makeAgent(3.1,.5,0x9a806d,'design');
// chairs
for(let x of [-3.1,0,3.1]){cylinder(root,.36,.36,.12,mat(0x46534e),x,.55,1.15);cylinder(root,.08,.08,.48,mat(0x46534e),x,.28,1.15);box(root,.62,.68,.12,mat(0x596a61),x,.95,1.48)}
// Reception desk and friendly presenter robot: rounded, approachable, not sci-fi.
box(root,2.2,.85,.75,mat(0xc4b49e),-4.5,.43,2.55);
box(root,2.12,.07,.7,mat(0xf2eee5),-4.5,.88,2.55);
const presenter=new THREE.Group();presenter.position.set(-4.4,0,1.35);root.add(presenter);
const pBody=new THREE.Mesh(new THREE.CapsuleGeometry(.29,.62,5,12),mat(0xe8e9e2));pBody.position.y=1.1;presenter.add(pBody);
sphere(presenter,.32,mat(0xf0f0e9),0,1.93,0,1.05,.9,.9);
const face=new THREE.Mesh(new THREE.SphereGeometry(.25,24,18),mat(0x354b4a));face.scale.set(1,.6,.3);face.position.set(0,1.91,.23);presenter.add(face);
for(let x of [-.09,.09])sphere(presenter,.027,mat(0xc3f0dc),x,1.94,.45);
const smile=new THREE.Mesh(new THREE.TorusGeometry(.065,.009,8,20,Math.PI),mat(0xc3f0dc));smile.position.set(0,1.85,.45);presenter.add(smile);
cylinder(presenter,.06,.08,.15,mat(0xd4d8d1),0,1.62,0);
const armL=cylinder(presenter,.075,.09,.48,mat(0xe8e9e2),-.37,1.2,.05);armL.rotation.z=-.5;const armR=cylinder(presenter,.075,.09,.48,mat(0xe8e9e2),.37,1.2,.05);armR.rotation.z=.5;
sphere(presenter,.09,mat(0xc3d9ce),.55,1.35,.12);
const plant1=plantPot(-5.5,-2.8),plant2=plantPot(5.5,-2.8),plant3=plantPot(5.5,2.4);
 // small collaborative table with laptop and notebooks
cylinder(root,.055,.055,.7,mat(0x8a8b80),1.8,.25,2.5);cylinder(root,1.05,1.05,.1,mat(0xc4b49e),1.8,.62,2.5);
box(root,.72,.04,.5,screen,1.8,.72,2.4);box(root,.62,.02,.4,screenGlow,1.8,.75,2.4);
box(root,.42,.025,.28,mat(0xeee4d3),3.05,.7,2.45);
const windowLight=new THREE.PointLight(0xf0e5cf,12,15);windowLight.position.set(-3,4,2);scene.add(windowLight);
const clock=new THREE.Clock();let pointerX=0,pointerY=0;
addEventListener('pointermove',e=>{pointerX=(e.clientX/innerWidth-.5);pointerY=(e.clientY/innerHeight-.5)},{passive:true});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(innerWidth,innerHeight)});
function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();agents.forEach((a,i)=>{a.position.y=Math.sin(t*1.3+a.userData.phase)*.012;a.rotation.y=Math.sin(t*.45+a.userData.phase)*.025});presenter.rotation.y=-.12+pointerX*.12;presenter.position.y=Math.sin(t*1.1)*.018;presenter.rotation.z=Math.sin(t*1.5)*.012;camera.position.x=pointerX*.14;camera.position.y=1.1-pointerY*.08;camera.lookAt(0,1.55,0);renderer.render(scene,camera)}
animate();