(()=>{
const {V,R,cam,houses,dirs,solids}=W,$=i=>document.getElementById(i),panel=$('panel'),ADJ=['Jolly','Sparkly','Merry','Snowy','Cosy','Twinkly','Bouncy','Giggly'],E=['🦊','🐻','🐰','🐧','🐱','🦌'];
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},show=(...k)=>panel.replaceChildren(...k),R0=n=>Math.floor(Math.random()*n);
// ---- the planet code lives in the link. Reopening the plain address returns you to your own planet.
const mk=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>'abcdefghjkmnpqrstuvwxyz23456789'[b%31]).join('');
let store={};try{store=JSON.parse(localStorage.carol||'{}')}catch(e){}
let code=location.hash.slice(1).replace(/[^a-z0-9]/gi,'');const invited=code.length>=6&&code!=store.code;if(code.length<6)code=store.code||mk();
const save=()=>{try{localStorage.carol=JSON.stringify(store)}catch(e){}};if(!invited){store.code=code;save()}history.replaceState(null,'','#'+code);addEventListener('hashchange',()=>location.reload());
let kind=store.kind??R0(6),coat=store.coat??R0(6),adj=store.adj??R0(8),me=null,playing=false,friends={},song=null,mode='lobby',near=-1,auto=null,T=0,party=0,balls=[],openPanel='';
const name=o=>ADJ[o.a]+' '+W.KINDS[o.k][0],self=()=>({k:kind,c:coat,a:adj});
let pos=houses[0].spot.clone(),fwd,camF;{const d=dirs[0].clone().addScaledVector(pos,-dirs[0].dot(pos)).normalize();const ax=pos.clone().cross(d).normalize();pos.applyAxisAngle(ax,-.22).normalize();camF=d.addScaledVector(pos,-d.dot(pos)).normalize();fwd=camF.clone().negate()}
let jump=0,jv=0,floor=0,on=null,alt=0,walking=false,hit=0,level=0,want=null,cd=0;
let ht;function hint(t,ms=3500){$('hint').textContent=t;$('hint').style.opacity=t?1:0;$('hint').className=$('status').classList.contains('hide')?'':'low';clearTimeout(ht);if(t)ht=setTimeout(()=>$('hint').style.opacity=0,ms)}
// top row: one button per house, bright once awake. Tap one and the gold arrow leads there.
let goal=-1,region=-1;SONGS.forEach((s,i)=>$('houses').append(el('i',{textContent:W.ICON[i]})));$('houses').append(el('b',{id:'mapbtn',textContent:'Map'}));$('houses').onclick=()=>map();
const dest=i=>i<5?houses[i].spot:W.stops[i];
function lead(i){if(mode!='walk'||fun.busy)return;goal=i;hint(`Follow the gold arrow to ${W.PLACE[i]}, or look for ${W.ICON[i]} in the sky`,4500)}
// flat map of the whole planet; the houses are always in the same places so children can learn it
let drawMap=null;const MAPXY=[[.5,.1],[.82,.36],[.48,.46],[.16,.36],[.36,.85],[.8,.78],[.69,.2],[.29,.2],[.9,.1]];
function spot2(n,w,h){let x=0,y=0,t=0;for(let i=0;i<9;i++){const k=1/(n.angleTo(W.stops[i])**3+1e-6);x+=k*MAPXY[i][0];y+=k*MAPXY[i][1];t+=k}return[x/t*w,y/t*h]}
function map(){if(mode!='walk'||fun.busy)return;modal=true;openPanel='x';const c=el('canvas',{id:'mapc'});show(el('h2',{textContent:'Where shall we go?'}),c,el('p',{textContent:'Tap a place, then follow the gold arrow.',style:'text-align:center;margin-top:6px'}),el('button',{className:'soft',style:'width:100%',id:'mapx',textContent:'Close',onclick:close}));
 function close(){drawMap=null;modal=false;openPanel='x';show()}
 c.onclick=e=>{const b=c.getBoundingClientRect(),i=W.stops.map(d=>{const[x,y]=spot2(d,b.width,b.height);return Math.hypot(x-e.clientX+b.left,y-e.clientY+b.top)}),k=i.indexOf(Math.min(...i));if(i[k]<44){close();lead(k)}};
 const px=Math.min(2,devicePixelRatio),x=c.getContext('2d');drawMap=()=>{const w=c.clientWidth,h=c.clientHeight;if(c.width!=Math.round(w*px)){c.width=Math.round(w*px);c.height=Math.round(h*px)}x.setTransform(px,0,0,px,0,0);x.clearRect(0,0,w,h);x.fillStyle='#dfe8ff';x.beginPath();x.ellipse(w/2,h/2,w*.5,h*.5,0,0,7);x.fill();x.save();x.clip();
  x.strokeStyle='#efb98a';x.lineWidth=7;x.lineCap='round';for(const[a,b]of W.roads){x.beginPath();x.moveTo(MAPXY[a][0]*w,MAPXY[a][1]*h);x.lineTo(MAPXY[b][0]*w,MAPXY[b][1]*h);x.stroke()}x.restore();
  x.textAlign='center';x.textBaseline='middle';W.stops.forEach((d,i)=>{const[a,b]=spot2(d,w,h);x.fillStyle='#'+(i<5?SONGS[i].color:[0xff7fb8,0x7cc8ff,0xb9c8f0,0xffb52e][i-5]).toString(16).padStart(6,'0');x.beginPath();x.arc(a,b,i<6?20:16,0,7);x.fill();if(i<5&&houses[i].awake){x.strokeStyle='#ffd25e';x.lineWidth=5;x.stroke()}x.font=(i<6?22:18)+'px sans-serif';x.fillText(W.ICON[i],a,b+1);x.fillStyle='#33244f';x.font='600 '+(i<6?12:11)+'px Fredoka,sans-serif';x.strokeStyle='#dfe8ff';x.lineWidth=5;x.strokeText(W.PLACE[i],Math.max(46,Math.min(w-46,a)),b+31);x.fillText(W.PLACE[i],Math.max(46,Math.min(w-46,a)),b+31)});
  const who=(n,k,me)=>{const[a,b]=spot2(n,w,h);if(me){x.fillStyle='#fff';x.strokeStyle='#ff4f6d';x.lineWidth=4;x.beginPath();x.arc(a,b,16+Math.sin(T*5)*1.5,0,7);x.fill();x.stroke()}x.fillStyle='#000';x.font=(me?20:17)+'px sans-serif';x.fillText(E[k],a,b+1)};Object.values(friends).forEach(f=>who(f.pos,f.k));who(pos,kind,true)};drawMap()}
function dress(){if(me)W.scene.remove(me);me=W.critter(kind,coat);me.id=1}
// ---- lobby
function lobby(){dress();const pick=d=>{kind=(kind+d+6)%6;adj=R0(8);lobby();Sound.chime(72+kind)};
 show(el('h2',{textContent:invited?'Your friends are waiting!':'Wake the sleepy houses'}),el('p',{textContent:'Only carols sung together can wake them. Who will you be?'}),
 el('div',{className:'row pick',style:'margin-top:12px'},el('button',{textContent:'‹',ariaLabel:'Previous character',onclick:()=>pick(-1)}),el('b',{textContent:name(self())}),el('button',{textContent:'›',ariaLabel:'Next character',onclick:()=>pick(1)})),
 el('div',{className:'row dots'},...W.COATS.map((c,i)=>el('button',{className:i==coat?'on':'',ariaLabel:'Coat '+(i+1),style:`background:#${c.toString(16)}`,onclick:()=>{coat=i;lobby()}}))),
 el('button',{className:'go',id:'play',textContent:'Play and sing',onclick:begin}),
 el('p',{style:'margin-top:12px;font-size:13px',textContent:'Grown-ups: singing is recorded only during a song, scrambled, and sent to players who have this link so they can hear the choir. Nothing is saved.'}))}
async function begin(){Sound.init();Object.assign(store,{kind,coat,adj});save();show(el('h2',{textContent:'Tap Allow so the houses can hear you'}));
 let ok=true;try{await Sound.openMic()}catch(e){ok=false}
 playing=true;mode='walk';fwd=camF.clone();for(const i of['hud','houses','stick','acts'])$(i).classList.remove('hide');show();openPanel='';me.add(W.tag(name(self()),W.COATS[coat]));
 Net.start(code,hear);hint(ok?'Walk up to a sleepy house':'No microphone here. You can still hum along! Open the link in Safari or Chrome to be scored.',ok?5000:8000)}
$('invite').onclick=async()=>{const url=location.href;try{if(navigator.share)return await navigator.share({title:'Carol Planet',text:'Come sing carols with me!',url})}catch(e){if(e.name=='AbortError')return}try{await navigator.clipboard.writeText(url);hint('Link copied. Send it to your friends!')}catch(e){hint(url,12000)}};
// ---- friends
const send=d=>Net.send(d),int=(v,n)=>Number.isInteger(v)&&v>=0&&v<n,vec=a=>Array.isArray(a)&&a.length==3&&a.every(Number.isFinite)&&a.some(x=>x);
const rd=v=>v.toArray().map(x=>+x.toFixed(4));
function presence(){if(playing)send({t:'p',...self(),p:rd(pos),f:rd(fwd),j:+jump.toFixed(2),r:+(air()||park.zipping),v:+level.toFixed(2),s:song&&!song.over?song.sid:0,g:fun.gid,w:+fun.seated(),h:fun.spot,sl:+more.sledding,k:more.prog,z:+!!crown,l:song&&!song.over?song.live??null:null,q:song&&song.pitch!=null?+song.pitch.toFixed(1):null})}
let tick5=0;setInterval(()=>{if(Object.keys(friends).length||++tick5%5==0)presence()},180);
addEventListener('pagehide',()=>send({t:'bye'}));
function hear(d){const f=friends[d.id];if(playing){fun.hear(d);park.hear(d)}
 if(d.t=='p'){if(!int(d.k,6)||!int(d.c,6)||!int(d.a,8)||!vec(d.p)||!vec(d.f))return;let o=f;if(!o){if(Object.keys(friends).length>=11)return;o=friends[d.id]={m:W.critter(d.k,d.c),pos:V(...d.p).normalize(),fwd:V(...d.f),k:d.k,c:d.c,a:d.a,j:0,hit:0,level:0};o.m.id=R0(99);o.m.add(W.tag(name(o),W.COATS[d.c]));hint(name(o)+' is here!');Sound.chime(72,76,79);W.burst(o.pos.clone().multiplyScalar(R+1),W.COATS[d.c]);awakeNews()}
  if(o.n>d.n)return;Object.assign(o,{n:d.n,tp:V(...d.p).normalize(),tf:V(...d.f),tj:Math.max(0,Math.min(40,+d.j||0)),r:!!d.r,tv:Math.max(0,Math.min(1,+d.v||0)),sid:d.s,g:typeof d.g=='string'?d.g:0,w:!!d.w,sl:!!d.sl,k:+d.k||0,z:!!d.z,h:int(d.h,W.spots.length)?d.h:-1,lv:Number.isFinite(d.l)?Math.max(0,Math.min(100,Math.round(d.l))):null,q:Number.isFinite(d.q)?d.q:null,seen:Date.now()})}
 if(d.t=='hi')awakeNews();
 if(d.t=='awake'&&Array.isArray(d.h))d.h.slice(0,5).forEach((v,i)=>v&&wake(i));
 if(d.t=='sleep'&&!fun.busy)sleep();
 if(d.t=='bye'&&f)drop(d.id);
 if(d.t=='ball'&&vec(d.p)&&vec(d.f)){const b=ball(V(...d.p).normalize(),V(...d.f).normalize(),d.id);b.y=Math.max(0,Math.min(40,+d.y||0));balls.push(b)}
 if(d.t=='start'&&int(d.h,5)&&typeof d.sid=='string'&&playing&&!fun.busy&&(!song||song.over))startSong(d.h,d.sid,f?name(f):'');
 if(song&&d.sid===song.sid){
  if(d.t=='score')song.scores[d.id]={who:f||{k:0,a:0,c:0},v:Number.isFinite(d.v)?Math.max(0,Math.min(100,Math.round(d.v))):null,parts:int(d.parts,60)?d.parts:0,off:Math.max(-1,Math.min(40,+d.off||0))};
  if(d.t=='take'&&int(d.i,60)&&typeof d.b=='string'&&d.b.length<30000){(song.chunks[d.id]=song.chunks[d.id]||[])[d.i]=d.b}}}
function drop(id){W.scene.remove(friends[id].m);delete friends[id]}
let newsT=0;function awakeNews(){clearTimeout(newsT);newsT=setTimeout(()=>send({t:'awake',h:houses.map(h=>h.awake)}),300+R0(700))}
function wake(i,loud){const h=houses[i];if(h.awake)return;h.awake=1;$('houses').children[i].className='up';for(let k=0;k<4;k++)setTimeout(()=>W.burst(dirs[i].clone().multiplyScalar(R+3+k*.6),[0xffd25e,SONGS[i].color,0xffffff][k%3],22,4),k*260);if(loud)Sound.chime(72,76,79,84,88)}
function sleep(){houses.forEach((h,i)=>{h.awake=0;h.wake=0;$('houses').children[i].className=''});party=0;hint('Shhh… the houses fell asleep again')}
// ---- singing
function callSong(h){const sid=Net.id+Date.now().toString(36);send({t:'start',h,sid});startSong(h,sid,'')}
function startSong(h,sid,by){drawMap=null;Sound.stop();Sound.wake();const s=SONGS[h],t0=Sound.now()+4.2;song={h,sid,s,t0,scores:{},chunks:{},got:[],total:0,floor:0,hits:new Set(),line:-1,lastP:0,pitch:null};mode='sing';modal=false;auto=null;want=null;
 Sound.countIn(s,t0);Sound.backing(s,t0);Sound.record(t0-.2,t0+s.len+.6);if(by)hint(by+' started a carol. Sing!');
 show(el('div',{className:'row',style:'justify-content:space-between'},el('b',{textContent:s.title}),el('b',{id:'count'})),el('div',{id:'cheer'}),el('div',{id:'words'}),el('div',{id:'next'}),el('canvas',{id:'lane'}),el('div',{id:'live'}))}
function singers(){return Object.values(friends).filter(f=>f.sid==song.sid)}
function doSing(dt){const S=song,s=S.s,t=Sound.now()-S.t0,h=houses[S.h];
 if(t<0){// how loud is the music through this phone's own speaker? ignore anything below that when scoring
  if(t<-1&&Sound.mic)S.floor=Math.max(S.floor,Sound.mic.level);$('count').textContent=Math.ceil(-t/.75)<=4?Math.max(1,Math.ceil(-t/.75)):'Ready?'}
 const li=Math.max(0,s.lines.findLastIndex?s.lines.findLastIndex(l=>t>=l.start-.25):s.lines.reduce((a,l,i)=>t>=l.start-.25?i:a,0)),L=s.lines[li];
 if(li!=S.line){S.line=li;$('words').replaceChildren(...L.syl.filter(x=>x.t!='_').map(x=>el('span',{textContent:x.t+(x.end?' ':'')})));$('next').textContent=s.lines[li+1]?s.lines[li+1].syl.filter(x=>x.t!='_').map(x=>x.t+(x.end?' ':'')).join(''):''}
 liveScores(t,li);
 let w=-1;L.ns.forEach((n,i)=>{if(L.syl[i].t!='_')n.w=++w;else n.w=w});const cur=L.ns.filter(n=>t>=n.at).pop();[...$('words').children].forEach((e,i)=>e.className=cur?i<cur.w?'past':i==cur.w?'now':'':'');
 const gate=S.gate=Math.max(.008,Math.min(.03,S.floor*1.5));
 if(Sound.mic&&t>0&&t<s.len&&t-S.lastP>.07){S.lastP=t;const lag=.09,n=s.notes.find(n=>t-lag>=n.at&&t-lag<n.at+n.d);S.pitch=null;if(n){S.total++;const p=Sound.mic.level>gate?Sound.pitch():null;if(p!=null){S.got.push([p,n.m]);S.pitch=n.m+Sound.wrap(p-n.m);if(Math.abs(p-n.m-12*Math.round((p-n.m)/12))<1.7){if(!S.hits.has(n)&&Math.random()<.7)W.puff('note',me.position.clone().addScaledVector(pos,2.1),pos.clone().multiplyScalar(1.3),W.COATS[coat],.5,1.6);S.hits.add(n)}}}}
 singers().forEach(f=>{if(f.level>.25&&Math.random()<dt*2.5)W.puff(Math.random()<.5?'note':'notes',f.m.position.clone().addScaledVector(f.pos,2.1),f.pos.clone().multiplyScalar(1.3),W.COATS[f.c],.5,1.6)});
 h.wake=Math.max(0,Math.min(.95,t/s.len));lane(t);
 if(t>s.len+.7)endSong()}
// everyone's percentage while they sing, and a cheer after each line
function liveScores(t,li){const S=song;if(Sound.now()-(S.lv||0)<.25)return;S.lv=Sound.now();if(t>0&&Sound.mic)S.live=Sound.liveScore(S.s,S.t0,S.gate);
 const all=[{e:E[kind],n:'You',v:S.live,mic:!!Sound.mic,me:1},...singers().map(f=>({e:E[f.k],n:ADJ[f.a],v:f.lv,mic:f.lv!=null}))],g=all.filter(x=>x.v!=null);
 const box=$('live');while(box.children.length>all.length)box.lastChild.remove();all.forEach((x,i)=>{let c=box.children[i];if(!c)box.append(c=el('div',{className:'lv'},el('span'),el('b'),el('i')));c.children[0].textContent=x.e+' '+x.n;const to=x.v,was=c.val;c.val=to==null?null:was==null?to:Math.round(was+(to-was)*.6+Math.sign(to-was)*.4);c.children[1].textContent=c.val==null?(x.me&&!x.mic?'no mic':'…'):c.val+'%';c.children[2].style.width=(c.val||0)+'%'});
 if(t>0)$('count').textContent=g.length?`Choir ${Math.round(g.reduce((a,x)=>a+x.v,0)/g.length)}%`:'';
 const L=S.s.lines,d=S.cheered||0;if(Sound.mic&&d<L.length&&t>(L[d+1]?L[d+1].start:S.s.len)+.3){S.cheered=d+1;const q=Sound.lineScore(S.s,d),c=$('cheer');c.textContent=q==null?'Sing out!':q>.85?'Perfect!':q>.65?'Beautiful!':q>.45?'Lovely!':'Keep going!';c.className='';void c.offsetWidth;c.className='pop';if(q>.65)W.burst(me.position.clone().addScaledVector(pos,2.4),0xffd25e,12,2.5)}}
function lane(t){const c=$('lane');if(!c)return;const r=Math.min(2,devicePixelRatio),w=c.clientWidth,h=c.clientHeight;if(c.width!=Math.round(w*r)){c.width=w*r;c.height=h*r}const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,h);const S=song,ms=S.s.notes.map(n=>n.m),lo=Math.min(...ms)-3,hi=Math.max(...ms)+3,X=a=>w*.24+(a-t)*w*.2,Y=m=>h-(Math.max(lo,Math.min(hi,m))-lo)/(hi-lo)*h;
 x.fillStyle='#ffffff18';x.fillRect(w*.24-1.5,0,3,h);S.s.notes.forEach(n=>{const a=X(n.at),b=X(n.at+n.d)-4;if(b<0||a>w)return;const on=t>=n.at&&t<n.at+n.d;x.fillStyle=S.hits.has(n)?'#ffd25e':on?'#fff':'#8f86d8';x.beginPath();const y=Y(n.m),q=on?8:6;x.moveTo(a+q,y-q);x.arcTo(b,y-q,b,y+q,q);x.arcTo(b,y+q,a,y+q,q);x.arcTo(a,y+q,a,y-q,q);x.arcTo(a,y-q,b,y-q,q);x.fill()});
 x.font='26px sans-serif';x.textAlign='center';x.textBaseline='middle';singers().forEach(f=>{if(f.q!=null){x.globalAlpha=.6;x.fillText(E[f.k],w*.1,Y(f.q))}});x.globalAlpha=1;S.y=S.y==null?h/2:S.y+((S.pitch!=null?Y(S.pitch):h/2)-S.y)*.3;x.globalAlpha=S.pitch!=null?1:.55;x.fillText(E[kind],w*.24,S.y);x.globalAlpha=1}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function endSong(){const S=song;S.over=true;mode='wait';S.team=singers().map(f=>Object.entries(friends).find(e=>e[1]==f)[0]);const r=Sound.finishRec(S.s,S.t0,S.gate),v=Sound.mic?(r?r.v:0):null;S.mine=v>0?r:null;
 S.scores[Net.id]={who:self(),v,me:true};wake(S.h,true);awakeNews();houses[S.h].sing=0;show(el('h2',{textContent:'It’s waking up!'}),el('p',{textContent:'Gathering everyone’s voices…'}));
 const data=S.mine?b64(Sound.pack(r.pcm)):'',N=24000,parts=Math.ceil(data.length/N),meta={t:'score',sid:S.sid,v,parts,off:r?+r.off.toFixed(3):0};send({...meta});
 for(let i=0;i<parts;i++){send({t:'take',sid:S.sid,i,b:data.slice(i*N,i*N+N)});await new Promise(r=>setTimeout(r,60))}send({...meta});
 const ready=id=>!friends[id]||S.scores[id]&&(S.chunks[id]||[]).filter(Boolean).length>=S.scores[id].parts;for(let i=0;i<90&&!(i>8&&S.team.every(ready));i++)await new Promise(r=>setTimeout(r,100));
 if(song!=S)return;S.takes=[];if(S.mine)S.takes.push({who:self(),me:true,...S.mine});for(const[id,c]of Object.entries(S.chunks)){const q=S.scores[id];if(!q||!q.parts||c.filter(Boolean).length<q.parts)continue;try{S.takes.push({who:q.who,id,off:q.off,pcm:Sound.unpack(ub(c.join('')))})}catch(e){}}
 S.takes.length?listen():results()}
function listen(rate=1){const S=song;mode='listen';S.rate=rate;Sound.stop();Sound.wake();S.p0=Sound.now()+.5;Sound.playChoir(S.s,S.takes,S.p0,rate);
 show(el('h2',{textContent:rate>1?'Your choir, sung by elves!':rate<1?'Your choir, sung by giants!':S.takes.length>1?`Listen! ${S.takes.length} voices, one choir`:'Listen! That’s you singing'}),el('p',{textContent:S.takes.map(t=>E[t.who.k]+' '+name(t.who)).join('   ')}),el('button',{className:'soft',style:'width:100%',id:'skip',textContent:'See our score',onclick:()=>results()}))}
function results(){const S=song;Sound.stop();mode='result';houses[S.h].sing=0;const all=Object.values(S.scores),g=all.filter(x=>x.v!=null),avg=g.length?Math.round(g.reduce((a,x)=>a+x.v,0)/g.length):null,done=houses.every(h=>h.awake);
 if(avg!=null)Sound.chime(...[60,64,67,72,76,79,84].slice(0,2+Math.round(avg/20)));
 const rows=all.sort((a,b)=>(b.v??-1)-(a.v??-1)).map(x=>el('div',{className:'score'},el('span',{textContent:E[x.who.k]+' '+(x.me?'You':name(x.who))}),el('i',{},el('b')),el('b',{textContent:x.v==null?'hummed':x.v+'%'})));
 show(el('h2',{textContent:avg==null?'The house loved it!':avg>=80?'Superstar choir!':avg>=50?'What a lovely choir!':avg>=20?'Warming up! Sing out louder':'Psst… come closer to the phone'}),...(avg==null?[]:[el('div',{className:'big',id:'group',textContent:avg+'%'})]),...rows,
 el('button',{className:'go',id:'on',textContent:done&&!party?'Everyone is awake!':'Keep exploring',onclick:()=>{song=null;mode='walk';if(me.at)pos.copy(me.at);show();openPanel='x';if(done&&!party)finale()}}),
 el('div',{className:'row'},el('button',{className:'soft',id:'again',textContent:'Sing again',onclick:()=>callSong(S.h)}),...(S.takes&&S.takes.length?[el('button',{className:'soft',textContent:'Hear it again',onclick:()=>listen()})]:[])),...(S.takes&&S.takes.length?[el('div',{className:'row'},el('button',{className:'soft',id:'elves',textContent:'As tiny elves',onclick:()=>listen(1.5)}),el('button',{className:'soft',id:'giants',textContent:'As sleepy giants',onclick:()=>listen(.7)}))]:[]));
 setTimeout(()=>rows.forEach((r,i)=>r.children[1].firstChild.style.width=(all[i].v||0)+'%'),50)}
let show2=0;function finale(){party=1;show2=T+45;hint('Merry Christmas! The whole planet is singing',9000);Sound.stop();const s=SONGS[0];Sound.backing(s,Sound.now()+.4,1.2);houses.forEach(h=>h.sing=1);setTimeout(()=>houses.forEach(h=>h.sing=0),s.len*1000+500);setTimeout(()=>{if(mode=='walk'&&!fun.busy)card('The whale is ready to fly!','Climb on together and drop presents down the chimneys.',[['Ride the whale',fun.callRide,'fly'],['Later',null]])},15000)}
// a card at the top that stays until it is answered
let modal=false;function card(title,text,btns){drawMap=null;modal=!!title;openPanel='x';if(!title)return show();show(el('h2',{textContent:title}),el('p',{textContent:text||''}),...btns.map(([t,fn,id],i)=>el('button',{className:i?'soft':'go',style:i?'width:100%':'',id:id||'',textContent:t,onclick:()=>{modal=false;openPanel='x';show();if(fn)fn()}})))}
function menu(){if(mode!='walk'||fun.busy)return;const all=houses.every(h=>h.awake);modal=true;openPanel='x';const go=(ic,t,fn,id,off)=>el('button',{className:'tile'+(off?' off':''),id,onclick:()=>{if(off)return hint('Wake all five houses first, then the whale will fly',2500);modal=false;openPanel='x';show();fn()}},el('span',{textContent:ic}),el('b',{textContent:t}));
 show(el('h2',{textContent:'What shall we play?'}),el('div',{className:'tiles'},go('🙈','Hide and seek',fun.callHide,'hide'),go('❄️','Snowball fight',fun.callFight,'fight'),go('🛷','Sled race',more.callRace,'sled'),go('🗝️','Treasure hunt',more.callHunt,'hunt'),go('🐋','Whale ride',fun.callRide,'fly',!all),go('🎡','Frosty Park',()=>lead(5),'gopark')),el('button',{className:'soft',style:'width:100%',textContent:'Close',onclick:()=>{modal=false;openPanel='x';show()}}))}$('games').onclick=menu;
const grow=(m,s,dt)=>m.scale.setScalar(m.scale.x+(s-m.scale.x)*Math.min(1,dt*4));
const park=Park({pos,friends,send,hint,name,redraw(){openPanel='x'},lift(h){jump=h;jv=0},get on(){return on},get fwd(){return fwd}});
let crown=0;const more=More({pos,friends,send,hint,name,card,redraw(){openPanel='x'},crown(){crown=1},quiet:()=>$('hint').style.opacity=='0',stick:()=>[sx+(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0),sy-(keys.arrowdown||keys.s?1:0)],firework:(...a)=>park.firework(...a),park:(x,z)=>park.at(x,z),get walking(){return walking},get alt(){return jump},get fwd(){return fwd},get camF(){return camF},get mode(){return mode},set mode(m){mode=m;auto=null;song=null}});
const fun=Games({get more(){return more},pos,friends,send,hint,name,card,get fwd(){return fwd},get camF(){return camF},get mode(){return mode},set mode(m){mode=m;auto=null;song=null},land(){pos.copy(houses[0].spot).applyAxisAngle(dirs[0],(Math.random()-.5)*1.2).normalize();camF.copy(dirs[0]);flat(camF,pos);fwd.copy(camF)}});

// ---- walking about
const stick=$('stick'),knob=stick.firstChild,keys={};let sx=0,sy=0;const drag=e=>{const r=stick.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/46,y=(e.clientY-r.top-r.height/2)/46,l=Math.hypot(x,y);if(l>1){x/=l;y/=l}sx=x;sy=-y;knob.style.transform=`translate(${x*38}px,${y*38}px)`};
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);auto=null;drag(e)};stick.onpointermove=e=>stick.hasPointerCapture(e.pointerId)&&drag(e);stick.onpointerup=stick.onpointercancel=()=>{sx=sy=0;knob.style.transform=''};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1;if(e.key==' ')hop();if(e.key=='f')toss()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const hop=()=>{if(mode=='walk'&&!air()&&!park.zipping){jv=7;jump+=.02;Sound.noise(.08,900,.15)}};$('jump').onpointerdown=hop;
function ball(p,f,by){const m=W.add('s',W.mat(0xffffff),0,0,0,W.scene,.17);Sound.noise(.12,1500,.12);return{m,ax:p.clone().cross(f).normalize(),p,t:0,by}}
function toss(){if(mode!='walk'||cd>0)return;cd=.35;let f=fwd.clone(),best=.6;for(const o of Object.values(friends)){const d=o.pos.clone().addScaledVector(pos,-o.pos.dot(pos)).normalize(),a=d.angleTo(fwd);if(a<best&&pos.angleTo(o.pos)<.9){best=a;f=d}}balls.push(ball(pos.clone(),f,Net.id));balls[balls.length-1].y=jump;send({t:'ball',p:rd(pos),f:rd(f),y:+jump.toFixed(1)})}$('snowball').onpointerdown=toss;
let down=null;const ray=new W.T3.Raycaster(),cv=$('world');cv.onpointerdown=e=>down=[e.clientX,e.clientY];cv.onpointerup=e=>{if(!down||mode!='walk'||Math.hypot(e.clientX-down[0],e.clientY-down[1])>12)return;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);
 const hh=ray.intersectObjects(houses.map(h=>h.g),true)[0],g=ray.intersectObject(W.planet)[0];if(hh&&(!g||hh.distance<g.distance)){const i=houses.findIndex(h=>{let o=hh.object;while(o){if(o==h.g)return true;o=o.parent}});auto=houses[i].spot.clone()}else if(g)auto=g.point.clone().normalize();if(auto)W.puff('dot',auto.clone().multiplyScalar(R+.2),V(),0xffd25e,.9,.6)};
addEventListener('pointerdown',()=>Sound.wake());document.addEventListener('visibilitychange',()=>document.hidden||Sound.wake());document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
const air=()=>jump>floor+.06;
function vertical(dt){if(mode!='walk'){park.stop();jump=jv=floor=0;on=null;return}const z=park.carry(dt);if(z!=null){jump=z;jv=4;floor=-9;on=null;camF.lerp(fwd,Math.min(1,dt*2));flat(camF,pos);return}
 const was=park.floorAt(pos,jump);if(jump>was.f+.02||jv>0){jump+=jv*dt;jv=Math.max(-17,jv-16*dt);on=null;if(jv<=0&&jump<=was.f){jump=was.f;on=was.on;Sound.noise(.07,500,.12);jv=park.landed(on);if(jv){jump+=.02;on=null}else jv=0}}else{jump=was.f;on=was.on;jv=0}floor=was.f;park.stand(jv>0?null:on,jump,dt);park.board(jump)}
function turnBy(ax,a){pos.applyAxisAngle(ax,a).normalize();fwd.applyAxisAngle(ax,a);camF.applyAxisAngle(ax,a)}
const flat=(v,n)=>v.addScaledVector(n,-v.dot(n)).normalize();
const iceV=V(),flatV=(v,n)=>v.addScaledVector(n,-v.dot(n));let ice=0;
function step(dt){if(park.zipping)return;let x=sx+(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0),y=sy+(keys.arrowup||keys.w?1:0)-(keys.arrowdown||keys.s?1:0);if(x||y)auto=null;const l=Math.min(1,Math.hypot(x,y));let dir=null,sp=0;
 if(l>.12){dir=camF.clone().multiplyScalar(y).addScaledVector(camF.clone().cross(pos),x).normalize();sp=(region==5||fun.busy&&!more.busy?5.8:7.4)*l}else if(auto){const a=pos.angleTo(auto);if(a<.025)auto=null;else{dir=flat(auto.clone(),pos);sp=Math.min(8,a*R*4+.6)}}
 if(more.icy(pos)&&jump<.3){iceV.lerp(dir?dir.clone().multiplyScalar(8.5):V(),Math.min(1,dt*(dir?2:.7)));flatV(iceV,pos);const k=iceV.length();if(k>.3){if(dir)fwd.lerp(dir,Math.min(1,dt*7));flat(fwd,pos);dir=iceV.clone().normalize();sp=k;ice=1}else{dir=null;ice=0}}else{ice=0;iceV.set(0,0,0);if(dir)iceV.copy(dir).multiplyScalar(sp)}
 walking=!!dir;if(dir){const before=pos.clone();if(!ice)fwd.lerp(dir,Math.min(1,dt*11));flat(fwd,pos);turnBy(pos.clone().cross(dir).normalize(),sp*dt/R);
  park.bump(pos,jump);for(const s of solids){if(jump>(s.h||3))continue;const a=pos.angleTo(s.n)*R;if(a<s.r+.32){const ax=s.n.clone().cross(pos).normalize();pos.applyAxisAngle(ax,(s.r+.32-a)/R).normalize();if(auto){const side=pos.clone().cross(flat(s.n.clone(),pos)),k=side.dot(dir)<0?-1:1;turnBy(pos.clone().cross(side.multiplyScalar(k)).normalize(),sp*dt/R)}}}
  if(auto&&before.angleTo(pos)*R<sp*dt*.15&&(auto.stuck=(auto.stuck||0)+1)>25)auto=null;const c=camF.dot(fwd);camF.lerp(fwd,dt*(c<-.5?.15:1.5));if(Math.random()<dt*7&&!air())W.puff('dot',pos.clone().multiplyScalar(R+.1),pos.clone().multiplyScalar(.5),0xffffff,.3,.5);if((T*3.5|0)!=((T-dt)*3.5|0)&&!air())Sound.noise(.06,2600,.035)}
 flat(fwd,pos);if(!l&&!auto&&near>=0){const d=flat(dirs[near].clone(),pos);if(camF.dot(d)<-.98)camF.addScaledVector(d.clone().cross(pos),.1);camF.lerp(d,Math.min(1,dt*2.2));if(!walking)fwd.lerp(d,Math.min(1,dt*3));flat(fwd,pos)}flat(camF,pos)}
// a gold arrow in the snow points to the nearest sleepy house
const arrow=new W.T3.Group();W.scene.add(arrow);{const a=W.add('cone',W.glow(0xffd25e),0,.12,0,arrow,.3,.7,.08,false);a.rotation.x=1.57}
function guide(){let b=-1,d=99;if(goal>=0&&pos.angleTo(dest(goal))*R<(goal<5?2.5:goal==5?9:5))goal=-1;if(goal>=0){b=goal;d=pos.angleTo(dest(b))*R}else houses.forEach((h,i)=>{const x=pos.angleTo(h.spot)*R;if(!h.awake&&x<d){d=x;b=i}});
 if(mode=='walk'&&!fun.busy){const far=[5,6,7].find(i=>pos.angleTo(W.stops[i])*R<[22,11,9][i-5]),r=far??W.nearest(pos);if(r!=region&&(r>=5||pos.angleTo(dirs[r])*R<11)){if(region>=0)hint(`${W.ICON[r]} Welcome to ${W.PLACE[r]}`,2600);region=r}}
 $('houses').classList.toggle('quiet',mode!='walk'||fun.busy);[...$('houses').children].forEach((e,i)=>e.classList.toggle('goal',i==b&&mode=='walk'&&!fun.busy));if(drawMap&&mode=='walk')drawMap();
 const H=more.arrow;if(H){b=5;d=pos.angleTo(H)*R}arrow.visible=H?mode=='walk'&&d>3:mode=='walk'&&(region!=5||goal>=0)&&!fun.busy&&!modal&&b>=0&&d>5;if(!arrow.visible)return;const to=flat((H||dest(b)).clone(),pos),p=pos.clone().multiplyScalar(R).addScaledVector(to,1.7+Math.sin(T*5)*.15).normalize();W.frame(arrow,p,to)}
// ---- everything, every frame
function line(all,i,h){const n=all.length,gap=n>5?.78:1.12,sp=houses[h].spot,to=flat(dirs[h].clone(),sp),right=to.clone().cross(sp);return{p:sp.clone().multiplyScalar(R).addScaledVector(right,(i-(n-1)/2)*gap).normalize(),to,n}}
let last=0;function loop(ms){const dt=Math.min(.05,(ms-last)/1000||.016);last=ms;T+=dt;cd-=dt;hit=Math.max(0,hit-dt);const stage=['sing','wait','listen','result'].includes(mode);fun.tick(dt,T);
 const raw=Sound.mic?Math.min(1,Math.max(0,Sound.mic.level-.008)*14):0;level+=(raw-level)*Math.min(1,dt*14);
 if(mode=='walk')step(dt);else walking=false;if(mode=='hidden'){camF.applyAxisAngle(pos,-(sx+(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0))*dt*2);flat(camF,pos)}for(const[m,s,z]of[[me,mode=='sled',!!crown],...Object.values(friends).map(f=>[f.m,f.sl,f.z])])if(m){m.sled.visible=s;m.crown.visible=z;if(m.hat)m.hat.visible=!z}guide(dt);$('hint').className=$('status').classList.contains('hide')?'':'low';if(me)me.visible=mode!='hidden';for(const f of Object.values(friends))if(f.h>=0)f.m.visible=false;else if(mode!='count')f.m.visible=true;vertical(dt);
 for(const[id,f]of Object.entries(friends)){if(Date.now()-f.seen>7000){drop(id);continue}f.walk=f.pos.distanceTo(f.tp)>.006;f.pos.lerp(f.tp,Math.min(1,dt*7)).normalize();f.fwd.lerp(f.tf,Math.min(1,dt*7));f.j+=(f.tj-f.j)*Math.min(1,dt*12);f.level+=(f.tv-f.level)*Math.min(1,dt*10);f.hit=Math.max(0,f.hit-dt)}
 if(mode=='sing')doSing(dt);
 const pt=mode=='listen'?(Sound.now()-song.p0)*song.rate:0,talk=(id,mine)=>{const t=song.takes.find(t=>mine?t.me:t.id==id);return t?Math.min(1,Sound.loud(t,pt)*2.5):0};
 if(stage){const S=song,team=[[Net.id,me,null]].concat(Object.entries(friends).filter(([id,f])=>f.sid==S.sid||S.team&&S.team.includes(id)).map(([i,f])=>[i,f.m,f])).sort((a,b)=>a[0]<b[0]?-1:1),out=camF.clone().negate();
  const mid=line(team,(team.length-1)/2,S.h);pos.lerp(mid.p,Math.min(1,dt*5)).normalize();camF.lerp(mid.to,Math.min(1,dt*5));flat(camF,pos);fwd.copy(camF);
  team.forEach(([id,m,f],i)=>{const l=line(team,i,S.h);m.at=m.at||(f?f.pos:pos).clone();m.at.lerp(l.p,Math.min(1,dt*6)).normalize();W.frame(m,m.at,out);grow(m,mode=='listen'?song.rate>1?.62:song.rate<1?1.25:1:1,dt);W.animate(m,T+i*.2,{sing:mode!='result',level:mode=='listen'?talk(id,!f):f?f.level:level})});
  Object.values(friends).forEach(f=>{if(!team.some(t=>t[2]==f)){f.m.at=null;W.frame(f.m,f.pos,f.fwd,f.j);W.animate(f.m,T,f)}});houses[S.h].sing=mode=='listen'?1:0;
  if(mode=='listen'){if(Math.random()<dt*3)W.puff('notes',dirs[S.h].clone().multiplyScalar(R+2.5),dirs[S.h].clone().multiplyScalar(1.5),SONGS[S.h].color,.8,2);if(pt>S.s.len+.8)results()}
 }else{const crew=[[Net.id,me,fun.seated()],...Object.entries(friends).map(([i,f])=>[i,f.m,f.w])].filter(x=>x[2]).sort((a,b)=>a[0]<b[0]?-1:1);crew.forEach(([,m],i)=>{m.at=null;grow(m,1,dt);fun.sit(m,i,T)});
  if(me&&!fun.seated()){me.at=null;grow(me,1,dt);W.frame(me,pos,fwd,jump);W.animate(me,T,{walk:walking&&!air()&&!ice,level,air:air(),hit})}for(const f of Object.values(friends)){if(f.w)continue;f.m.at=null;grow(f.m,1,dt);W.frame(f.m,f.pos,f.fwd,f.j);W.animate(f.m,T,{walk:f.walk&&!f.sl,level:f.level,air:f.r,hit:f.hit})}}
 for(let i=balls.length;i--;){const b=balls[i];b.t+=dt;const p=b.p.clone().applyAxisAngle(b.ax,b.t*9/R);b.m.position.copy(p).multiplyScalar(R+1+(b.y||0)+b.t*2.6-b.t*b.t*4.4);let boom=b.m.position.length()<R;
  const hx=houses.findIndex((h,k)=>p.angleTo(dirs[k])*R<1.9);if(hx>=0){boom=true;houses[hx].shake=.6;Sound.chime(55,51)}
  if(b.by!=Net.id&&p.angleTo(pos)*R<.6&&mode=='walk'&&Math.abs(b.m.position.length()-R-1-jump)<1.5){boom=true;hit=.6;hint('Splat!',900)}for(const[id,f]of Object.entries(friends))if(id!=b.by&&p.angleTo(f.pos)*R<.6){boom=true;f.hit=.6;if(b.by==Net.id){fun.tag(id);fun.splat(id)}}fun.elfHit(b,p)&&(boom=true);W.spots.forEach((s,k)=>{if(!boom&&p.angleTo(s.n)*R<s.r){boom=true;s.wob=.4;if(b.by==Net.id)fun.lookIn(k)}});
  if(boom){W.burst(b.m.position.clone(),0xffffff,14,2.2);Sound.noise(.15,700,.3);W.scene.remove(b.m);balls.splice(i,1)}}
 if(party&&T<show2&&Math.random()<dt*1.7){const d=.55+Math.random()*.3,ax=pos.clone().cross(camF.clone().applyAxisAngle(pos,(Math.random()-.5)*1.1)).normalize();park.firework(pos.clone().applyAxisAngle(ax,d),R0(6),R0(3))}
 if(!party&&playing&&mode=='walk'&&!modal&&!fun.busy&&houses.every(h=>h.awake))finale();
 if(party){if(Math.random()<dt*.4)W.burst(pos.clone().multiplyScalar(R+5+Math.random()*3).addScaledVector(camF,5).addScaledVector(camF.clone().cross(pos),(Math.random()-.5)*8),W.COATS[R0(6)],26,4)}
 if(mode=='walk'&&!modal&&!fun.busy){if(near<0||pos.angleTo(houses[near].spot)*R>2.3)near=houses.findIndex(h=>pos.angleTo(h.spot)*R<1.6);const z=near<0?park.zone()||more.zone():null,k=z?z.key:near<0?'':near+'-'+houses[near].awake+'-'+party;if(k!=openPanel){openPanel=k;if(z)show(...z.make(el));else if(near<0)show();else{const h=near,s=SONGS[h],nap=!houses[h].awake;show(el('h2',{textContent:nap?`${s.house} House is fast asleep`:`${s.house} House is wide awake`}),el('p',{textContent:s.title}),el('button',{className:'go',id:'sing',textContent:nap?'Sing to wake it up':'Sing together',onclick:()=>callSong(h)}),...(party?[el('button',{className:'soft',style:'width:100%',textContent:'Put the houses back to sleep',onclick:()=>{send({t:'sleep'});sleep()}})]:[]))}}}
 if(playing){const n=Object.keys(friends).length;$('who').textContent=!Net.online?'Finding friends…':n?`${n+1} carollers`:'Just you so far';for(const i of['stick','acts'])$(i).classList.toggle('hide',mode!='walk'&&!((mode=='hidden'||mode=='sled')&&i=='stick'));$('games').classList.toggle('hide',fun.busy);panel.classList.toggle('top',mode=='walk');if(mode!='walk'&&mode!='hidden'&&mode!='sled'&&(sx||sy)){sx=sy=0;knob.style.transform=''}}
 // camera
 for(const m of[me,...Object.values(friends).map(f=>f.m)])m.children.forEach(c=>{if(c.isSprite)c.visible=mode=='walk'&&m!=me&&!fun.secret});
 alt+=((mode=='walk'?Math.max(0,floor>=0&&!park.zipping?floor+(jump-floor)*.35:jump):0)-alt)*Math.min(1,dt*6);W.blob.visible=mode=='walk'&&air();if(W.blob.visible){const f=Math.max(0,park.floorAt(pos,jump).f);W.blob.position.copy(pos).multiplyScalar(R+f+.06);W.blob.quaternion.setFromUnitVectors(V(0,0,1),pos)}
 const base=pos.clone().multiplyScalar(R+alt),n=stage?1+singers().length:1;let w,look;
 if(mode=='lobby'){w=base.clone().addScaledVector(pos,1.9).addScaledVector(camF,-4.6).addScaledVector(camF.clone().cross(pos),Math.sin(T*.4)*.8);look=base.clone().addScaledVector(pos,1.15);fwd.copy(camF).negate()}
 else if(fun.seated()){({w,look}=fun.camera())}
 else if(stage){w=base.clone().addScaledVector(pos,2.6).addScaledVector(camF,-5.6-Math.max(0,n-2)*1.1).addScaledVector(camF.clone().cross(pos),Math.sin(T*.5)*.7);look=base.clone().addScaledVector(pos,1.7)}
 else if(more.view()){const v=more.view();w=v.w;look=v.look;if(!walking){camF.lerp(v.dir,Math.min(1,dt*3));flat(camF,pos)}}
 else if(mode=='sled'){w=base.clone().addScaledVector(pos,3.7).addScaledVector(camF,-7);look=base.clone().addScaledVector(pos,1).addScaledVector(camF,4)}
 else if(mode=='hidden'){w=base.clone().addScaledVector(pos,4.4).addScaledVector(camF,-6.2);look=base.clone().addScaledVector(pos,1).addScaledVector(camF,2.5)}
 else{w=base.clone().addScaledVector(pos,5.6).addScaledVector(camF,-8.2);look=base.clone().addScaledVector(pos,.9).addScaledVector(camF,2)}
 if(mode=='walk')houses.forEach((h,i)=>{const d=dirs[i],up=w.dot(d),o=w.clone().addScaledVector(d,-up),r=o.length();if(up>0&&up<R+h.top+.6&&r<3&&r>.01)w.addScaledVector(o,(3-r)/r)});// never film from inside a house
 const e=mode=='lobby'?1:Math.min(1,dt*(mode=='sled'?9:5)),fv=50+(mode=='sled'?Math.max(0,more.speed-6)*1.5:0);if(Math.abs(cam.fov-fv)>.05){cam.fov+=(fv-cam.fov)*Math.min(1,dt*4);cam.updateProjectionMatrix()}want=want||look.clone();cam.position.lerp(w,e);if(cam.position.length()<R+1.5)cam.position.setLength(R+1.5);want.lerp(look,Math.min(1,dt*7));cam.up.lerp(pos,Math.min(1,dt*7)).normalize();cam.lookAt(want);W.tick(dt,T,pos,camF,party,alt);park.tick(dt,T);more.tick(dt,T);requestAnimationFrame(loop)}
lobby();requestAnimationFrame(loop);
window.__game={more,setAlt:h=>{jump=h;jv=0},dbg:()=>[pos,fwd,camF,want].map(v=>v.toArray().map(x=>+x.toFixed(2))).concat([alt,floor,jv]),park,hop,get alt(){return jump},get on(){return on},keys,look:v=>{camF.copy(flat(v.clone(),pos))},face:v=>{fwd.copy(flat(v.clone(),pos))},fun,at:v=>{pos.copy(v).normalize()},peer:()=>Object.values(friends)[0],get s(){return{mode,song,friends:Object.keys(friends).length,awake:houses.map(h=>h.awake),online:Net.online,got:song&&song.got.length}},goto:i=>{auto=houses[i].spot.clone()},wakeAll5:()=>houses.forEach((h,i)=>wake(i)),wakeAll:()=>houses.forEach((h,i)=>i<4&&wake(i))};
})();
