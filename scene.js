import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas=document.querySelector('#world');
const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.22;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;

const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x111a38,.035);
const camera=new THREE.PerspectiveCamera(33,1,.1,60);
camera.position.set(0,2.35,10.5);
camera.lookAt(0,1.8,0);

scene.add(new THREE.HemisphereLight(0xcbd6ff,0x1c2050,2.1));
const key=new THREE.DirectionalLight(0xd8d2ff,3.5);key.position.set(-4,7,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);
const rim=new THREE.PointLight(0x7967ff,38,15);rim.position.set(3,3,1);scene.add(rim);
const cyan=new THREE.PointLight(0x4e9dff,28,13);cyan.position.set(-3,2,-2);scene.add(cyan);
const stage=new THREE.Group();scene.add(stage);
const mat=(color,metalness=.25,roughness=.32,emissive=0,ei=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:ei});
const shell=new THREE.MeshPhysicalMaterial({color:0xe7eaff,metalness:.22,roughness:.23,clearcoat:1,clearcoatRoughness:.12});
const dark=mat(0x171d3c,.65,.22);
const purple=mat(0x8d78ff,.38,.25,0x6550ff,.7);
const cyanMat=mat(0x7ce8ff,.3,.22,0x31baff,1.4);
const floorMat=mat(0x141d3a,.35,.38);
function add(geo,m,x,y,z,parent=stage){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function sphere(x,y,z,r,m,sx=1,sy=1,sz=1,parent=stage){const o=add(new THREE.SphereGeometry(r,32,24),m,x,y,z,parent);o.scale.set(sx,sy,sz);return o}
function rod(a,b,r,m,parent=stage){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const o=add(new THREE.CylinderGeometry(r,r,d.length(),24),m,...A.clone().add(B).multiplyScalar(.5).toArray(),parent);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o}
function ring(x,y,z,r,t,m,rx=0,parent=stage){const o=add(new THREE.TorusGeometry(r,t,12,100),m,x,y,z,parent);o.rotation.x=rx;return o}

// Floating holographic stage and concentric energy rings.
const platform=add(new THREE.CylinderGeometry(2.5,2.8,.16,96),floorMat,0,.08,0);
ring(0,.19,0,2.25,.018,purple);
ring(0,.205,0,1.85,.012,cyanMat);
const halo=ring(0,2.85,-.5,1.65,.022,purple,.15);
const halo2=ring(0,2.85,-.55,1.9,.012,cyanMat,.15);
for(let i=0;i<36;i++){const a=i*Math.PI*2/36;const dot=sphere(Math.cos(a)*2.08,.2,Math.sin(a)*2.08,.025,i%3===0?cyanMat:purple,.8,.8,.8);dot.userData.a=a;}

// ARIA: a friendly, premium humanoid AI assistant, centered and prominent.
const aria=new THREE.Group();aria.position.set(0,.18,0);stage.add(aria);
const body=new THREE.Group();aria.add(body);
sphere(0,1.65,0,.58,shell,.82,1.1,.68,body);
add(new THREE.CapsuleGeometry(.43,.7,8,24),shell,0,1.05,0,body);
sphere(0,2.82,0,.68,shell,1,.96,.9,body);
sphere(0,2.8,.49,.48,dark,1,.66,.2,body);
const faceGlow=add(new THREE.PlaneGeometry(.73,.43),new THREE.MeshBasicMaterial({color:0x252b59,transparent:true,opacity:.88}),0,2.82,.66,body);
sphere(-.17,2.86,.69,.052,cyanMat,.8,1,.5,body);
sphere(.17,2.86,.69,.052,cyanMat,.8,1,.5,body);
const mouth=ring(0,2.69,.68,.11,.012,cyanMat,0,body);mouth.scale.set(1,.35,1);
ring(0,3.36,0,.18,.035,purple,Math.PI/2,body);
sphere(0,3.58,0,.12,purple,.8,1.2,.8,body);
// chest badge and glowing center.
sphere(0,1.7,.54,.16,purple,.9,1,.45,body);
sphere(0,1.7,.65,.06,cyanMat,.8,1,.5,body);
// arms with shoulder joints, upper/lower segments. One arm raised in a welcoming gesture.
const leftArm=new THREE.Group();leftArm.position.set(-.48,2.12,0);body.add(leftArm);
sphere(0,0,0,.19,purple);
rod([0,-.08,0],[-.34,-.45,.02],.14,shell,leftArm);
sphere(-.34,-.45,.02,.15,purple,1,1,1,leftArm);
rod([-.34,-.45,.02],[-.52,-.78,.28],.105,shell,leftArm);
sphere(-.52,-.8,.3,.15,shell,.9,.75,.8,leftArm);
const rightArm=new THREE.Group();rightArm.position.set(.48,2.12,0);body.add(rightArm);
sphere(0,0,0,.19,purple);
rod([0,-.08,0],[.42,.05,.05],.14,shell,rightArm);
sphere(.42,.05,.05,.15,purple,1,1,1,rightArm);
rod([.42,.05,.05],[.68,.38,.22],.105,shell,rightArm);
sphere(.68,.39,.23,.15,shell,.9,.75,.8,rightArm);
// legs and feet
for(const x of [-.25,.25]){
 rod([x, .75,0],[x*1.1,.22,.03],.15,shell,body);
 add(new THREE.SphereGeometry(.23,24,18),dark,x*1.1,.15,.22,body).scale.set(1,.55,1.45);
}

// Two hovering hologram orbs and orbiting particles around the assistant.
const orb1=sphere(-1.55,2.55,-.15,.19,purple);
const orb2=sphere(1.58,1.35,-.2,.13,cyanMat);
ring(-1.55,2.55,-.15,.29,.012,cyanMat,.6);
ring(1.58,1.35,-.2,.22,.012,purple,.6);

// Abstract distant light columns give the scene cinematic depth.
for(let i=0;i<7;i++){
 const x=(i-3)*1.05;
 const geo=new THREE.CylinderGeometry(.008,.08,3.6,12,1,true);
 const beam=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:i%2?0x6862ff:0x3b8fff,transparent:true,opacity:.1,side:THREE.DoubleSide}));
 beam.position.set(x,1.8,-2.9-Math.abs(i-3)*.12);stage.add(beam);
}

// Floating UI chips are 3D planes with canvas-rendered interface labels.
function labelTexture(top,bottom,accent){
 const c=document.createElement('canvas');c.width=512;c.height=180;const g=c.getContext('2d');
 g.fillStyle='rgba(15,23,51,.92)';g.fillRect(0,0,512,180);
 g.strokeStyle='rgba(151,139,255,.65)';g.lineWidth=3;g.strokeRect(2,2,508,176);
 g.fillStyle=accent;g.font='bold 24px Arial';g.fillText(top,28,58);
 g.fillStyle='#b9c5e8';g.font='22px Arial';g.fillText(bottom,28,112);
 g.fillStyle='#78e9d6';g.beginPath();g.arc(465,42,9,0,Math.PI*2);g.fill();
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}
function uiCard(x,y,z,top,bottom,accent,w=1.8){const m=new THREE.MeshBasicMaterial({map:labelTexture(top,bottom,accent),transparent:true,side:THREE.DoubleSide});const o=add(new THREE.PlaneGeometry(w,.63),m,x,y,z);return o}
const cardA=uiCard(-2.15,3.5,-.65,'AI ASSISTANT','Ready to welcome','#b7aaff',1.75);
const cardB=uiCard(2.05,2.35,-.65,'AUTOMATION','Workflows connected','#87dfff',1.75);
const cardC=uiCard(-1.95,.95,-.45,'TEAM STATUS','4 specialists online','#b7aaff',1.65);

// Stage glow discs.
const glow=new THREE.Mesh(new THREE.CircleGeometry(3.6,64),new THREE.MeshBasicMaterial({color:0x655cff,transparent:true,opacity:.09,side:THREE.DoubleSide}));
glow.rotation.x=-Math.PI/2;glow.position.y=.01;stage.add(glow);

let px=0,py=0;
canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5},{passive:true});
function resize(){const w=canvas.clientWidth||canvas.parentElement.clientWidth||700;const h=canvas.clientHeight||canvas.parentElement.clientHeight||500;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
new ResizeObserver(resize).observe(canvas.parentElement);resize();
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();
 aria.position.y=.12+Math.sin(t*1.45)*.045;
 aria.rotation.y=px*.22;
 body.rotation.z=Math.sin(t*.9)*.018;
 rightArm.rotation.z=-.12+Math.sin(t*1.5)*.06;
 leftArm.rotation.z=.12+Math.sin(t*1.1)*.035;
 halo.rotation.z=t*.18;halo2.rotation.z=-t*.13;
 orb1.position.y=2.55+Math.sin(t*1.3)*.18;orb2.position.y=1.35+Math.sin(t*1.7+1)*.15;
 cardA.position.y=3.5+Math.sin(t*.8)*.07;cardB.position.y=2.35+Math.sin(t*.9+1)*.08;cardC.position.y=.95+Math.sin(t*1.1+2)*.06;
 camera.position.x=px*.5;camera.position.y=2.35-py*.25;camera.lookAt(0,1.85,0);
 renderer.render(scene,camera)}
animate();
