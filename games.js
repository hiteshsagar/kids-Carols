// Hide and seek, and the whale sleigh ride. game.js hands over its state through `g`.
const Games=(g=>{
const {V,R,houses,dirs,solids,whale}=W,COUNT=window.T_COUNT||20,SEEK=window.T_SEEK||100,LEG=7.6,ROUTE=[0,1,4,3,0,2,4,1,0],FLY=LEG*(ROUTE.length-1),HI=R+8.2;
let hs=null,ride=null,gifts=[];const now=()=>Date.now()/1000,status=document.getElementById('status');
const say=t=>{status.textContent=t;status.classList.toggle('hide',!t)};
const flat=(v,n)=>v.addScaledVector(n,-v.dot(n)).normalize();
// ---------------------------------------------------------------- hide and seek
function callHide(){const d={gid:Date.now().toString(36)+Net.id,seed:Math.floor(Math.random()*1e6)};g.send({t:'hide',...d});startHide(d.gid,d.seed,Net.id)}
function startHide(gid,seed,seeker){endHide();const trees=solids.slice(5),elves=[0,1,2].map(i=>{const s=trees[(seed*(i+3)+i*31)%trees.length],side=flat(V(Math.sin(seed+i),Math.cos(seed*2+i),Math.sin(seed*3)),s.n),n=s.n.clone().applyAxisAngle(s.n.clone().cross(side).normalize(),.95/R),m=W.critter(2,3);m.id=i;m.scale.setScalar(.62);return{n,f:side,m,id:'e'+i}});
 hs={gid,seeker,elves,t0:now(),phase:'count',found:new Set(),hid:[],mine:seeker==Net.id,giggle:0};g.card(null);g.mode=hs.mine?'count':'walk';Sound.chime(72,79,84);g.hint(hs.mine?'Close your eyes and count!':'Quick, hide! Trees and houses are good spots',5000)}
function endHide(){if(!hs)return;hs.elves.forEach(e=>W.scene.remove(e.m));hs=null;say('');if(g.mode=='count')g.mode='walk';for(const f of Object.values(g.friends))f.m.visible=true}
const looking=()=>hs&&hs.phase=='seek'&&(hs.mine||hs.found.has(Net.id));
function tag(id){if(!looking()||hs.found.has(id)||id==hs.seeker||!(id[0]=='e'&&id.length==2||hs.hid.includes(id)))return;g.send({t:'found',gid:hs.gid,who:id});found(id)}
function found(id){if(!hs||hs.found.has(id))return;hs.found.add(id);const e=hs.elves.find(e=>e.id==id),f=g.friends[id];if(!e&&!f&&id!=Net.id)return;const at=e?e.n:f?f.pos:g.pos;W.burst(at.clone().multiplyScalar(R+1.2),0xffd25e,24,4);Sound.chime(76,79,84,88);g.hint(id==Net.id?'Found you! Now help find the others':e?'You found a giggling elf!':'Found '+g.name(f)+'!')}
function tickHide(dt,T){const t=now()-hs.t0;hs.elves.forEach((e,i)=>{const hit=hs.found.has(e.id);W.frame(e.m,e.n,e.f);W.animate(e.m,T+i,{sing:hit,level:hit?.6:0});e.m.visible=!(hs.mine&&hs.phase=='count')});
 if(hs.phase=='count'){const left=Math.ceil(COUNT-t);say(hs.mine?`Counting… ${left}`:`Hide! ${left}`);if(hs.mine&&left!=hs.last){hs.last=left;Sound.chime(left<4?84:72)}for(const f of Object.values(g.friends))f.m.visible=!hs.mine;
  if(t>=COUNT){hs.phase='seek';for(const f of Object.values(g.friends))f.m.visible=true;hs.hid=Object.keys(g.friends).filter(i=>g.friends[i].g==hs.gid&&i!=hs.seeker);if(!hs.mine)hs.hid.push(Net.id);if(hs.mine)g.mode='walk';Sound.chime(72,76,79,84);g.hint(hs.mine?'Ready or not, here I come! Snowballs tag from far away':'Shhh! Stay hidden',4000)}return}
 const all=[...hs.elves.map(e=>e.id),...hs.hid.filter(i=>i==Net.id||g.friends[i])],left=all.filter(i=>!hs.found.has(i)),sec=Math.ceil(COUNT+SEEK-t),place=i=>i==Net.id?g.pos:i[0]=='e'&&i.length==2?hs.elves.find(e=>e.id==i).n:g.friends[i].pos;
 if(looking()){let d=99;for(const i of left){const x=place(i).angleTo(g.pos)*R;d=Math.min(d,x);if(x<1.15)tag(i)}say(`${left.length} hiding · ${d<4?'Boiling hot!':d<8?'Warm':d<14?'Chilly':'Freezing'} · ${sec}`)}else say(`Stay hidden · ${sec}`);
 if((hs.giggle+=dt)>11){hs.giggle=0;for(const i of left){const p=place(i);W.puff('note',p.clone().multiplyScalar(R+2),p.clone().multiplyScalar(1.6),0xffd25e,.7,2.2);if(p.angleTo(g.pos)*R<13)Sound.chime(91,88,91)}}
 if(!left.length||sec<=0||hs.seeker!=Net.id&&!g.friends[hs.seeker]){const won=!left.length,gone=sec>0&&!won,safe=left.map(i=>i==Net.id?'You':i[0]=='e'&&i.length==2?'an elf':g.name(g.friends[i])),secs=Math.round(t-COUNT);endHide();Sound.chime(72,76,79,84,88);
  g.card(won?`Everyone found in ${secs} seconds!`:gone?'The seeker went home':'Time’s up!',won?'Brilliant searching.':'Still hidden: '+safe.join(', '),[['I’ll seek next',callHide,'nexthide'],['Done',null]])}}
// ---------------------------------------------------------------- whale sleigh ride
function path(u){const x=Math.max(0,Math.min(ROUTE.length-1.001,u/LEG)),i=Math.floor(x),t=x-i,P=k=>dirs[ROUTE[Math.max(0,Math.min(ROUTE.length-1,k))]],a=P(i-1),b=P(i),c=P(i+1),d=P(i+2),q=(w0,w1,w2,w3)=>V().addScaledVector(a,w0).addScaledVector(b,w1).addScaledVector(c,w2).addScaledVector(d,w3);
 const n=q(-.5*t+t*t-.5*t**3,1-2.5*t*t+1.5*t**3,.5*t+2*t*t-1.5*t**3,-.5*t*t+.5*t**3).normalize(),f=flat(q(-.5+2*t-1.5*t*t,-5*t+4.5*t*t,.5+4*t-4.5*t*t,-t+1.5*t*t),n);return{n,f}}
const rings=dirs.map((d,i)=>{const m=W.add('t',W.glow(0xffd25e),0,0,0,W.scene,1.7,1.7,.4,false);m.position.copy(d).multiplyScalar(R+houses[i].top+.7);m.quaternion.setFromUnitVectors(V(0,0,1),d);m.visible=false;return m});
function callRide(){const rid=Date.now().toString(36)+Net.id;g.send({t:'ride',rid});startRide(rid)}
function startRide(rid){endHide();ride={rid,t0:now()+3.5,tally:{},cd:0};g.mode='ride';g.card(null);Sound.stop();let at=Sound.now()+3.5;for(const i of[1,0,2]){Sound.backing(SONGS[i],at);at+=SONGS[i].len+.3}g.hint('Hold on tight! Drop presents over the gold rings',5000);
 const b=document.createElement('button');b.className='go';b.id='drop';b.textContent='Drop a present';b.onpointerdown=drop;const c=document.createElement('h2');c.id='tally';c.style.textAlign='center';document.getElementById('panel').replaceChildren(c,b)}
function drop(){if(!ride||ride.cd>0)return;ride.cd=.4;const u=+(now()-ride.t0).toFixed(2);g.send({t:'gift',rid:ride.rid,u});gift(u,Net.id)}
function over(n){return dirs.findIndex(d=>d.angleTo(n)*R<2.6)}
function gift(u,by){const n=path(u).n,h=over(n),m=new W.T3.Group(),c=W.COATS[Math.floor(Math.abs(u)*10)%6];W.add(new W.T3.BoxGeometry(.8,.7,.8),W.mat(c),0,0,0,m);W.add(new W.T3.BoxGeometry(.84,.72,.2),W.mat(0xfff3c4),0,0,0,m);W.add(new W.T3.BoxGeometry(.2,.72,.84),W.mat(0xfff3c4),0,0,0,m);for(const x of[-.16,.16])W.add('t',W.mat(0xfff3c4),x,.44,0,m,.15);W.scene.add(m);gifts.push({m,n:h<0?n:n.clone().lerp(dirs[h],.6).normalize(),h,t:0,by,rid:ride.rid})}
function tickRide(dt){const u=now()-ride.t0,{n,f}=path(u);ride.cd-=dt;ride.n=n;ride.f=f;g.pos.copy(n);g.fwd.copy(f);g.camF.copy(f);rings.forEach((r,i)=>{r.visible=true;r.scale.setScalar(1.7+(over(n)==i?.35:0)+Math.sin(now()*4)*.08)});
 const team=Object.values(ride.tally).reduce((a,b)=>a+b,0),c=document.getElementById('tally'),b=document.getElementById('drop');if(c)c.textContent=u<0?'Hold on tight!':`${team} present${team==1?'':'s'} delivered`;if(b){const on=over(n)>=0;b.textContent=on?'Now! Drop it!':'Drop a present';b.style.background=on?'#2fae72':'';b.style.boxShadow=on?'0 5px 0 #1f8253':''}
 if(u>FLY+1.5){const tally=ride.tally;ride=null;rings.forEach(r=>r.visible=false);g.mode='walk';g.land();Sound.stop();Sound.chime(72,76,79,84,88);const who=i=>i==Net.id?'You':g.friends[i]?g.name(g.friends[i]):'A friend';
  g.card(`${team} presents delivered!`,Object.entries(tally).sort((a,b)=>b[1]-a[1]).map(([i,k])=>`${who(i)}: ${k}`).join(' · ')||'Try dropping when the button turns green.',[['Fly again',callRide,'flyagain'],['Back to the snow',null]])}}
// ---------------------------------------------------------------- both
function tick(dt,T){if(hs)tickHide(dt,T);if(ride)tickRide(dt);
 for(let i=gifts.length;i--;){const p=gifts[i];p.t+=dt;const h=HI-1.4-p.t*p.t*4.2,floor=R+(p.h<0?.3:houses[p.h].top-.6);p.m.position.copy(p.n).multiplyScalar(h);p.m.quaternion.setFromUnitVectors(V(0,1,0),p.n);p.m.rotateY(p.t*5);if(h<=floor){W.burst(p.m.position.clone(),p.h<0?0xffffff:0xffd25e,p.h<0?10:26,p.h<0?2:4);if(p.h>=0){houses[p.h].shake=.35;Sound.chime(79,84,91);if(ride&&ride.rid==p.rid)ride.tally[p.by]=(ride.tally[p.by]||0)+1}else Sound.noise(.12,600,.2);W.scene.remove(p.m);gifts.splice(i,1)}}
 const s=hs&&hs.phase=='count'?hs.mine?g:g.friends[hs.seeker]:null;W.pose=ride?{n:ride.n,f:ride.f,h:HI}:s?{n:s.pos,f:s.fwd,h:HI+3}:null}
const seated=()=>g.mode=='ride'||g.mode=='count';
function sit(m,i,T){const p=V(i%2?-.55:.55,1.12,.1-Math.floor(i/2)*.72);if(g.mode=='count'||hs)p.x=0;whale.updateMatrixWorld();m.position.copy(whale.localToWorld(p));m.quaternion.copy(whale.quaternion);W.animate(m,T+i*.3,{level:0,air:!!ride,sing:!!ride});if(!ride)m.eyes.forEach(e=>e.scale.y=.1)}
function camera(){const n=g.mode=='ride'?ride.n:g.pos,f=g.mode=='ride'?ride.f:g.fwd,c=whale.position.clone();return g.mode=='ride'?{w:c.clone().addScaledVector(f,-13).addScaledVector(n,8.5),look:c.clone().addScaledVector(f,2).addScaledVector(n,-.6)}:{w:c.clone().addScaledVector(f,7.5).addScaledVector(n,3.6).addScaledVector(f.clone().cross(n),2.5),look:c.clone().addScaledVector(n,2.2)}}
function hear(d){const free=g.mode=='walk'&&!ride;
 if(d.t=='hide'&&typeof d.gid=='string'&&Number.isInteger(d.seed)&&d.seed>=0&&d.seed<1e6&&(free||g.mode=='count')&&(!hs||hs.phase=='count'&&d.gid<hs.gid))startHide(d.gid,d.seed,d.id);
 if(d.t=='found'&&hs&&d.gid===hs.gid&&typeof d.who=='string')found(d.who);
 if(d.t=='ride'&&typeof d.rid=='string'&&free)startRide(d.rid);
 if(d.t=='gift'&&ride&&d.rid===ride.rid&&Number.isFinite(d.u)&&d.u>-4&&d.u<FLY+2&&gifts.length<60)gift(d.u,d.id)}
return{tick,hear,callHide,callRide,tag,seated,sit,camera,get busy(){return!!(hs||ride)},get gid(){return hs?hs.gid:0},get elves(){return hs&&hs.phase=='seek'?hs.elves:[]},get secret(){return!!hs},get s(){return{hs:hs&&{phase:hs.phase,found:[...hs.found],hid:hs.hid,mine:hs.mine},ride:ride&&{u:now()-ride.t0,tally:ride.tally,over:ride.n?over(ride.n):-1}}}}});
