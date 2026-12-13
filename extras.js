// Harbor Heat extras: planes, guns, gun shop, city detail, day and night
const group=(x,y,z,p=scene)=>{const g=new V.Group();g.position.set(x,y,z);p.add(g);return g};
const towers=scene.children.filter(m=>m.isMesh&&m.scale.x==18&&m.scale.z==18&&m.scale.y>1.5).map(m=>[m.position.x,m.position.z,m.scale.y]);

// Detail: rooftops, street lamps, crosswalks, clouds
const glow=new V.MeshLambertMaterial({color:'#fff3b0',emissive:'#000'});
towers.forEach(([x,z,h],i)=>{box(18.6,.6,18.6,'#6b6f76',x,h+.2,z);box(4,2,3,'#9aa0a6',x-4,h+1.4,z+3);if(i%3==0){box(.3,7,.3,'#444',x+4,h+4,z-4);box(.8,.8,.8,'#e2483d',x+4,h+7.8,z-4)}
 box(4,3.2,.2,'#4a3428',x,1.6,z+9.1);box(5,.4,1.6,['#e2483d','#1fab89','#ffb52e'][i%3],x,3.6,z+9.6)});
for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){const x=i*60-300,z=j*60-300;box(.35,7,.35,'#2d3138',x+8,3.5,z+8);const b=box(1.1,.6,1.1,'#fff',x+8,7.2,z+8);b.material=glow;
 for(let s=-5;s<=5;s+=2.5){box(1.2,.05,3,'#e8e8e8',x+s,.14,z-9);box(3,.05,1.2,'#e8e8e8',x-9,.15,z+s)}}
const clouds=[...Array(28)].map(()=>{const g=group(Math.random()*900-450,110+Math.random()*50,Math.random()*900-450);for(let i=0;i<4;i++)box(10+Math.random()*14,5,8+Math.random()*8,'#ffffff',i*7-10,Math.random()*3,Math.random()*6,g);return g});

// Planes
function planeModel(c){const g=group(0,0,0);box(1.8,1.8,9,c,0,1.8,0,g);box(1.2,1.2,1.4,'#333',0,1.8,5,g);box(14,.25,2.4,c,0,2,.8,g);box(5,.2,1.4,c,0,2.2,-4,g);box(.25,2.2,1.6,'#e2483d',0,3.6,-4,g);box(1.4,.8,2,'#bfe3ef',0,3,1,g);
 g.prop=box(4,.3,.15,'#111',0,1.8,5.8,g);for(const x of[-1.6,1.6]){box(.2,1,.2,'#555',x,.8,1,g);box(.35,.8,.8,'#111',x,.4,1,g)}return g}
const baseCar=car;car=(c,police)=>String(c).startsWith('plane')?planeModel(c.slice(5)):baseCar(c,police);
const planes=[[0,40,'#f4f4f4'],[240,-120,'#ffd45a'],[-240,120,'#3a86ff']].map(([x,z,c])=>{const o={x,z,a:0,v:0,sp:0,y:0,c:'plane'+c,home:[x,z],g:planeModel(c)};o.g.position.set(x,0,z);label('Plane',o.g,6,6);return o});
let fl=null;
function land(){fl.sp=fl.y=0;P.car=null;P.y=0;move(P,Math.cos(fl.a)*3,-Math.sin(fl.a)*3,.5);fl=null}
function lost(f){f.x=f.home[0];f.z=f.home[1];f.y=f.sp=0;f.a=0;f.g.position.set(f.x,0,f.z);f.g.rotation.set(0,0,0)}

// Guns
shops.push({n:'Ammo Shed',px:-41,pz:172,c:'#556b2f'});box(6,3.5,2,'#556b2f',-41,1.75,169);solids.push([-41,169,3,1]);label('Ammo Shed',scene,6,12).position.set(-41,6,170);
const W=[null,{n:'Pistol',wait:.4,dmg:2,wide:1.6},{n:'SMG',wait:.1,dmg:1,wide:1.6},{n:'Scatter gun',wait:.8,dmg:4,wide:4}];
save.guns=save.guns||[1];save.ammo=save.ammo??60;let gun=1,cool=0,mouse=0,fx=[];
goods['Ammo Shed']=[['60 ammo',30,()=>save.ammo+=60],['SMG',250,()=>save.guns.push(2)],['Scatter gun',400,()=>save.guns.push(3)]];
function fire(){const w=W[gun];if(!w||cool>0||P.car&&P.car!==fl)return;if(!save.ammo){cool=1;return say('Out of ammo. Visit the Ammo Shed.')}save.ammo--;cool=w.wait;
 const a=fl?fl.a:yaw,sx=Math.sin(a),sz=Math.cos(a);P.a=a;let best=fl?160:70,hit=null;
 const test=(o,x,z)=>{const dx=x-P.x,dz=z-P.z,f=dx*sx+dz*sz;if(f>1&&f<best&&Math.abs(dx*sz-dz*sx)<w.wide){best=f;hit=o}};
 peds.forEach(p=>p.down>0||test(p,p.g.position.x,p.g.position.z));cops.forEach(c=>test(c,c.x,c.z));traffic.forEach(c=>test(c,c.g.position.x,c.g.position.z));
 for(let d=2;d<best&&!fl;d+=1)if(blocked(P.x+sx*d,P.z+sz*d,.1)){best=d;hit=null}
 const y=P.y+2,end=new V.Vector3(P.x+sx*best,fl&&hit?1:y,P.z+sz*best),m=new V.Line(new V.BufferGeometry().setFromPoints([new V.Vector3(P.x+sx,y,P.z+sz),end]),new V.LineBasicMaterial({color:'#fff27a'}));scene.add(m);fx.push([m,.07]);
 if(!hit)return;const spark=box(.8,.8,.8,'#ffb52e',end.x,end.y,end.z);fx.push([spark,.15]);
 if(peds.includes(hit)){hit.down=12;hit.g.rotation.x=-1.57;wanted=Math.min(3,wanted+1);calm=0}
 else if(cops.includes(hit)){hit.hp=(hit.hp??8)-w.dmg;if(hit.hp<=0){scene.remove(hit.g);cops.splice(cops.indexOf(hit),1);wanted=Math.max(0,wanted-1);save.money+=20}}
 else{hit.s=0;wanted=Math.max(wanted,1);calm=0}}

const baseBusted=busted;busted=why=>{if(fl&&fl.y>4)return;baseBusted(why)};
const baseKey=onkeydown;onkeydown=e=>{if(e.target.tagName!='INPUT'&&running){
 if(e.code=='KeyF'){if(fl){if(fl.y<1&&fl.sp<8&&!blocked(fl.x,fl.z,2))land();else say('Land on open ground and slow down first.');return}
  const f=!P.car&&planes.find(p=>near(p.x,p.z,8));if(f){fl=f;P.car=f;yaw=f.a;say('Throttle up, then hold Space (Jump) to take off. C (Down) descends.');return}}
 if(e.code=='KeyQ'){do gun=(gun+1)%4;while(gun&&!save.guns.includes(gun));return}}
 baseKey(e)};
onmousedown=e=>{if(document.pointerLockElement&&!e.button)mouse=1};onmouseup=()=>mouse=0;
if(touch)for(const[t,code,x,y]of[['Fire','KeyX',18,238],['Gun','KeyQ',90,166],['Down','KeyC',90,238]]){const b=document.createElement('button');b.textContent=t;b.style.cssText=`right:${x}px;bottom:${y}px`;$('touch').append(b);
 if(code=='KeyQ')b.onclick=()=>onkeydown({code,target:document.body});else{b.onpointerdown=()=>keys[code]=1;b.onpointerup=b.onpointercancel=b.onpointerleave=()=>keys[code]=0}}

let day=.2;const noon=new V.Color('#8fd3e8'),night=new V.Color('#0d1b33');
const baseUpdate=update;update=(dt,t)=>{
 const held=keys;if(fl)keys={};baseUpdate(dt,t);keys=held;
 if(fl&&P.car!==fl){lost(fl);fl=null}
 if(fl){const f=fl;f.sp=Math.max(0,Math.min(90,f.sp+((keys.KeyW?25:0)-(keys.KeyS?30:0)-(f.y?0:4))*dt));if(f.y>0)f.sp=Math.max(f.sp,28);
  const turn=((keys.KeyA?1:0)-(keys.KeyD?1:0))*(f.y?1:Math.min(1,f.sp/10))*1.3*dt;f.a+=turn;yaw=f.a;
  const climb=f.sp>30&&keys.Space?18:keys.KeyC?-18:0;f.y=Math.max(0,Math.min(180,f.y+climb*dt));
  f.x=Math.max(-450,Math.min(450,f.x+Math.sin(f.a)*f.sp*dt));f.z=Math.max(-450,Math.min(450,f.z+Math.cos(f.a)*f.sp*dt));
  const crash=towers.some(([x,z,h])=>f.y<h+1&&Math.abs(f.x-x)<10&&Math.abs(f.z-z)<10)||(f.y<1&&f.sp>10&&(Math.abs(f.x)>312||Math.abs(f.z)>312));
  if(crash){say('Crashed! The plane is back where you found it.');save.hp-=40;lost(f);fl=null;P.car=null;P.x=0;P.z=8;P.y=0}
  else{P.x=f.x;P.z=f.z;P.y=f.y;P.a=f.a;f.g.position.set(f.x,f.y,f.z);f.g.rotation.set(climb>0?-.25:climb<0&&f.y?.25:0,f.a,-turn/dt*.3||0,'YXZ');f.g.prop.rotation.z+=f.sp*dt;
   cam.position.set(f.x-Math.sin(f.a)*24,f.y+10,f.z-Math.cos(f.a)*24);cam.lookAt(f.x,f.y+3,f.z)}}
 if(me){if(!me.gun)me.gun=box(.2,.25,.9,'#111',-.62,1.1,.4,me);me.gun.visible=!!gun}
 cool-=dt;if(mouse||keys.KeyX)fire();
 fx=fx.filter(f=>{if((f[1]-=dt)>0)return true;scene.remove(f[0]);return false});
 traffic.forEach(c=>{if(!c.s&&Math.random()<dt/6)c.s=12});
 day=(day+dt/480)%1;const n=Math.max(0,Math.min(1,.5-Math.sin(day*6.283)*1.6));
 scene.background.copy(noon).lerp(night,n);scene.fog.color.copy(scene.background);sun.intensity=.6*(1-n);scene.children.find(o=>o.isHemisphereLight).intensity=.9-.45*n;
 glow.emissive.setScalar(n);mat('#35566b').emissive.set('#ffd76a').multiplyScalar(n*.8);
 clouds.forEach(c=>c.position.x=(c.position.x+450+dt*3)%900-450)};

const baseHud=hud;hud=()=>{baseHud();$('hud').textContent+=' | '+(gun?W[gun].n+' '+save.ammo:'No gun')+(fl?' | Speed '+Math.round(fl.sp)+', height '+Math.round(fl.y):'');
 if(!P.car&&planes.some(p=>near(p.x,p.z,8))){$('tip').hidden=false;$('tip').textContent='F: fly the plane'}};
$('menu').append('Planes: F to board, W/S throttle, A/D turn, Space climb, C descend. Guns: click or X to fire, Q to switch.');
