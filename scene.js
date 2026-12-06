import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.querySelector('#world');
const loading = document.querySelector('#loading');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x030812, 0.018);
const camera = new THREE.PerspectiveCamera(52, innerWidth/innerHeight, .1, 180);
camera.position.set(0, 5.5, 13);
const clock = new THREE.Clock();
const world = new THREE.Group();
scene.add(world);

const mat=(color,metalness=0.4,roughness=.35,emissive=0x000000,intensity=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:intensity});
const dark=mat(0x081827,.82,.3), steel=mat(0x17374b,.78,.24), cyan=mat(0x42dfff,.55,.2,0x13b9e6,2.4), ice=mat(0xbaf8ff,.25,.2,0x65eaff,2.8), violet=mat(0x806bff,.5,.24,0x513bff,2), glass=new THREE.MeshPhysicalMaterial({color:0x0b3047,metalness:.35,roughness:.12,transparent:true,opacity:.48,transmission:.15});
scene.add(new THREE.HemisphereLight(0x8ddfff,0x07101e,1.15));
const key=new THREE.DirectionalLight(0x8bdfff,2.1);key.position.set(7,12,8);scene.add(key);
const rim=new THREE.PointLight(0x168cff,38,42);rim.position.set(-8,5,-9);scene.add(rim);
const violetLight=new THREE.PointLight(0x7257ff,26,35);violetLight.position.set(8,3,-24);scene.add(violetLight);
const coreLight=new THREE.PointLight(0x38dfff,45,28);coreLight.position.set(0,4,2);world.add(coreLight);

function box(parent,w,h,d,material,x,y,z,rx=0,ry=0,rz=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);parent.add(m);return m}
function line(parent,points,material,r=.018){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(12,points.length*8),r,6,false),material);parent.add(mesh);return mesh}
function torus(parent,r,t,material,x,y,z,rx=0,ry=0,rz=0){const m=new THREE.Mesh(new THREE.TorusGeometry(r,t,10,100),material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);parent.add(m);return m}

// A long, open futuristic atrium. Camera travels through it as the visitor scrolls.
box(world,34,.35,100,dark,0,-.35,-39);
const floorGrid=new THREE.GridHelper(34,42,0x1b9fca,0x17415c);floorGrid.position.set(0,-.16,-39);world.add(floorGrid);
box(world,34,.45,100,mat(0x071321,.7,.38),0,13,-39);
for(let side of [-1,1]){
  box(world,.32,13,100,steel,side*16,6.2,-39);
  for(let z=8;z>-88;z-=12){
    box(world,.22,12,.28,cyan,side*15.45,6,z);
    box(world,1.5,.12,1.5,steel,side*14.9,.12,z);
    box(world,.08,10,.08,cyan,side*14.5,5.8,z);
  }
  for(let z=3;z>-90;z-=18){
    const beam=box(world,1.1,.12,14,steel,side*14.8,11.8,z);beam.rotation.z=side*.12;
  }
}
for(let z=7;z>-90;z-=10){
  box(world,30,.12,.18,cyan,0,12.55,z);
  box(world,30,.08,.12,violet,0,.05,z);
}
// overhead cross ribs and suspended luminous conduits
for(let z=5;z>-90;z-=15){
  const rib=box(world,30,.22,.24,steel,0,11.8,z);rib.rotation.z=.025;
  for(let x of [-11,-7,7,11])box(world,.09,.1,1.8,cyan,x,11.55,z);
}

// floating dust / energy particles
const particleCount=1100;const positions=new Float32Array(particleCount*3);
for(let i=0;i<particleCount;i++){positions[i*3]=(Math.random()-.5)*29;positions[i*3+1]=Math.random()*12;positions[i*3+2]=Math.random()*-95+8}
const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
const pMat=new THREE.PointsMaterial({color:0x83eaff,size:.045,transparent:true,opacity:.72,depthWrite:false,blending:THREE.AdditiveBlending});
const particles=new THREE.Points(pGeo,pMat);world.add(particles);

// Central AI reactor in the entrance atrium
const reactor=new THREE.Group();reactor.position.set(0,4.3,-1);world.add(reactor);
const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.38,3),new THREE.MeshPhysicalMaterial({color:0x2dcfff,metalness:.25,roughness:.12,emissive:0x0877bb,emissiveIntensity:2.3,clearcoat:1,clearcoatRoughness:.08}));reactor.add(core);
for(let i=0;i<4;i++){const ring=torus(reactor,2.05+i*.42,.025,i%2?violet:cyan,0,0,0,Math.PI/2.5+i*.19,i*.75,i*.33);ring.userData.spin=(i%2?-.2:.16)}
const reactorHalo=new THREE.Mesh(new THREE.CircleGeometry(4.3,64),new THREE.MeshBasicMaterial({color:0x087db8,transparent:true,opacity:.09,side:THREE.DoubleSide}));reactorHalo.rotation.x=-Math.PI/2;reactorHalo.position.y=-2.4;reactor.add(reactorHalo);
for(let i=0;i<8;i++){const a=i*Math.PI/4;const orb=new THREE.Mesh(new THREE.SphereGeometry(.09,12,12),i%2?ice:violet);orb.position.set(Math.cos(a)*3.2,Math.sin(a)*1.5,Math.sin(a)*3.2);reactor.add(orb)}

// Robot guide NEO — articulated mesh-built character, not a flat icon.
const robot=new THREE.Group();robot.position.set(-3.1,0,4.1);robot.scale.setScalar(1.05);world.add(robot);
const torso=box(robot,1.05,1.25,.65,steel,0,1.25,0);torso.geometry= new THREE.BoxGeometry(1.05,1.25,.65);
box(robot,.78,.72,.16,dark,0,1.34,.38);
const chest=box(robot,.28,.28,.06,ice,0,1.38,.49);chest.material=cyan;
const neck= new THREE.Mesh(new THREE.CylinderGeometry(.18,.22,.22,16),steel);neck.position.y=1.98;robot.add(neck);
const head=new THREE.Group();head.position.set(0,2.45,0);robot.add(head);
const helmet=new THREE.Mesh(new THREE.SphereGeometry(.62,28,22),steel);helmet.scale.set(1.12,.88,.82);head.add(helmet);
const face=new THREE.Mesh(new THREE.BoxGeometry(.88,.38,.13),dark);face.position.set(0,-.04,.48);head.add(face);
for(let x of [-.22,.22]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.075,16,12),ice);eye.position.set(x,.0,.56);head.add(eye);const glow=new THREE.PointLight(0x56eaff,.7,1.6);glow.position.copy(eye.position);head.add(glow)}
const mouth=box(head,.2,.025,.03,cyan,0,-.2,.56);
for(let s of [-1,1]){
 const ear=box(head,.12,.3,.22,cyan,s*.68,0,0);ear.rotation.z=s*.12;
 const arm=new THREE.Group();arm.position.set(s*.66,1.65,0);robot.add(arm);
 const upper=new THREE.Mesh(new THREE.CylinderGeometry(.14,.18,.58,12),steel);upper.position.y=-.25;upper.rotation.z=s*.16;arm.add(upper);
 const joint=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),cyan);joint.position.y=-.56;arm.add(joint);
 const fore=new THREE.Mesh(new THREE.CylinderGeometry(.11,.14,.48,12),steel);fore.position.set(s*.04,-.82,.02);fore.rotation.z=-s*.08;arm.add(fore);
 const hand=new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),dark);hand.position.set(s*.05,-1.1,.03);arm.add(hand);
 arm.userData.side=s;robot.userData.arms??=[];robot.userData.arms.push(arm);
 const leg=new THREE.Group();leg.position.set(s*.28,.68,0);robot.add(leg);
 const thigh=new THREE.Mesh(new THREE.CylinderGeometry(.17,.2,.55,12),steel);thigh.position.y=-.25;leg.add(thigh);
 const knee=new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),cyan);knee.position.y=-.54;leg.add(knee);
 const shin=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,.48,12),steel);shin.position.y=-.79;leg.add(shin);
 const foot=box(leg,.42,.18,.58,dark,0,-1.08,.13);leg.userData.side=s;robot.userData.legs??=[];robot.userData.legs.push(leg);
}
const antenna=new THREE.Group();antenna.position.set(0,.52,0);head.add(antenna);
const stalk=new THREE.Mesh(new THREE.CylinderGeometry(.025,.04,.32,8),cyan);stalk.position.y=.15;antenna.add(stalk);
const beacon=new THREE.Mesh(new THREE.SphereGeometry(.1,14,12),ice);beacon.position.y=.34;antenna.add(beacon);
const robotLight=new THREE.PointLight(0x34dfff,5,8);robotLight.position.set(0,2.2,1);robot.add(robotLight);

// Three distinct 3D service platforms down the atrium, each with its own holographic construct.
const serviceZones=[];
function platform(z,index,title,kind){
 const g=new THREE.Group();g.position.set(0,0,z);world.add(g);
 const base=box(g,12,.5,8,dark,0,.1,0);base.position.y=.05;
 const trim=box(g,11.8,.055,7.8,index===1?violet:cyan,0,.33,0);
 for(let x of [-5.5,5.5])for(let zz of [-3.5,3.5]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.7,12),cyan);p.position.set(x,.55,zz);g.add(p)}
 // holographic portal frame
 const portal=new THREE.Group();portal.position.set(0,2.8,-1.4);g.add(portal);
 const frame= new THREE.Mesh(new THREE.TorusGeometry(2.05,.065,10,64),index===1?violet:cyan);frame.scale.set(1.35,1,1);portal.add(frame);
 const inner=new THREE.Mesh(new THREE.CircleGeometry(1.8,48),new THREE.MeshBasicMaterial({color:index===1?0x4c36b8:0x087eaa,transparent:true,opacity:.13,side:THREE.DoubleSide}));inner.scale.x=1.35;portal.add(inner);
 const pedestal=box(g,2.1,1.3,2.1,steel,0,.95,1.7);torus(g,1.2,.025,cyan,0,1.65,1.7,Math.PI/2,0,0);
 if(kind==='agent'){
   const orb=new THREE.Mesh(new THREE.DodecahedronGeometry(.78,2),ice);orb.position.set(0,2.5,1.7);g.add(orb);orb.userData.float=true;serviceZones.push(orb);
   for(let i=0;i<3;i++){const r=torus(g,1.05+i*.23,.018,i===1?violet:cyan,0,2.5,1.7,Math.PI/2+i*.4,i*.7,0);r.userData.spin=.3+i*.12}
 }else if(kind==='automation'){
   for(let i=0;i<5;i++){const beam=box(g,.13,1.1+i*.25,.13,cyan,-1.5+i*.75,1.1+i*.125,1.7);beam.userData.pulse=i*.7;serviceZones.push(beam)}
   line(g,[[-2,2.5,1.7],[-1,3.2,1.7],[0,2.6,1.7],[1,3.5,1.7],[2,2.7,1.7]],violet,.035);
 }else{
   const cube=new THREE.Mesh(new THREE.BoxGeometry(1.25,1.25,1.25),new THREE.MeshPhysicalMaterial({color:0x247da5,metalness:.7,roughness:.16,emissive:0x07516d,emissiveIntensity:1.2,wireframe:false}));cube.position.set(0,2.5,1.7);g.add(cube);cube.userData.spinCube=true;serviceZones.push(cube);
   const edges=new THREE.LineSegments(new THREE.EdgesGeometry(cube.geometry),new THREE.LineBasicMaterial({color:0x9ff5ff}));cube.add(edges);
 }
 const label=box(g,4,.08,.08,ice,0,5.2,-1.3);
 g.userData.label=title;g.userData.portal=portal;g.userData.index=index;serviceZones.push(g);
}
platform(-17,0,'AI AGENTS','agent');platform(-34,1,'AUTOMATION','automation');platform(-51,2,'SOFTWARE','software');

// Holographic data panels floating at different depths
for(let i=0;i<8;i++){
 const z=-9-i*10;const side=i%2?1:-1;const panel=new THREE.Group();panel.position.set(side*(7.2+(i%3)*.6),4.1,z);panel.rotation.y=side===1?-.2:.2;world.add(panel);
 const plate= new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.9),new THREE.MeshBasicMaterial({color:i%2?0x211b54:0x073b55,transparent:true,opacity:.4,side:THREE.DoubleSide}));panel.add(plate);
 const edges=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(3.2,1.9)),new THREE.LineBasicMaterial({color:i%2?0x9b88ff:0x5ceaff,transparent:true,opacity:.9}));panel.add(edges);
 for(let n=0;n<5;n++){const b=box(panel,.12+Math.random()*.9,.035,.02,i%2?violet:cyan,-1.1+n*.42,-.45+Math.random()*.8,.02);b.userData.bob=Math.random()*3}
 panel.userData.float=true;
}

// Entrance concentric portal behind the reactor
for(let i=0;i<3;i++){const arch=torus(world,5.5+i*.75,.055,i===1?violet:cyan,0,4.2,-5-i*.18,0,0,0);arch.scale.y=1.15}
for(let i=0;i<12;i++){const a=i*Math.PI/6;const p=box(world,.08,.08,1.2,cyan,Math.cos(a)*5.5,4.2+Math.sin(a)*5.5,-5);p.rotation.z=-a}

// Camera path is tied to page scroll; scroll reveals each 3D sector in sequence.
const stops=[{z:13,x:0,y:5.5,look:0},{z:-9,x:0,y:5,look:-17},{z:-27,x:0,y:5,look:-34},{z:-45,x:0,y:5,look:-51},{z:-61,x:0,y:5,look:-66},{z:-72,x:0,y:5,look:-76}];
let scrollTarget=0,scrollNow=0,pointerX=0,pointerY=0;
function updateScroll(){const max=document.documentElement.scrollHeight-innerHeight;scrollTarget=max>0?scrollY/max:0}
addEventListener('scroll',updateScroll,{passive:true});updateScroll();
addEventListener('pointermove',e=>{pointerX=(e.clientX/innerWidth-.5);pointerY=(e.clientY/innerHeight-.5)},{passive:true});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.setSize(innerWidth,innerHeight)});
const smooth=(a,b,t)=>a+(b-a)*t;
function animate(){
 requestAnimationFrame(animate);
 const t=clock.getElapsedTime();scrollNow=smooth(scrollNow,scrollTarget,reduced?.12:.045);
 const scaled=scrollNow*(stops.length-1),idx=Math.min(stops.length-2,Math.floor(scaled)),mix=scaled-idx,a=stops[idx],b=stops[idx+1];
 const z=smooth(a.z,b.z,mix),x=smooth(a.x,b.x,mix),y=smooth(a.y,b.y,mix);
 camera.position.x=x+pointerX*.65;camera.position.y=y-pointerY*.35+Math.sin(t*.22)*.12;camera.position.z=z;
 camera.lookAt(pointerX*.45,3.4,z-13);
 reactor.rotation.y=t*.18;reactor.rotation.x=Math.sin(t*.25)*.08;core.rotation.y=-t*.28;core.rotation.x=t*.16;
 reactor.children.forEach(o=>{if(o.userData.spin)o.rotation.z=t*o.userData.spin});
 head.rotation.y=Math.sin(t*.7)*.16;head.rotation.x=Math.sin(t*.9)*.06;
 robot.position.y=Math.sin(t*1.7)*.09;
 robot.userData.arms?.forEach(arm=>{arm.rotation.z=arm.userData.side*(.08+Math.sin(t*1.6)*.07)});
 robot.userData.legs?.forEach(leg=>{leg.rotation.x=Math.sin(t*1.7+(leg.userData.side>0?Math.PI:0))*.035});
 serviceZones.forEach(o=>{if(o.userData.float){o.rotation.y=t*.35;o.position.y=2.5+Math.sin(t*1.2)*.18}if(o.userData.spinCube){o.rotation.x=t*.28;o.rotation.y=t*.4}if(o.userData.spin){o.rotation.z=t*o.userData.spin}if(o.userData.pulse!==undefined)o.scale.y=1+Math.sin(t*2+o.userData.pulse)*.18});
 world.children.forEach(o=>{if(o.userData.float){o.position.y=4.1+Math.sin(t*.8+o.position.z)*.13}});
 particles.rotation.y=t*.006;
 renderer.render(scene,camera);
}
animate();
setTimeout(()=>loading.classList.add('hide'),700);
