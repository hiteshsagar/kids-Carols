// Two independent routes, both used at once; repeats are dropped:
//  1. free public message relays  2. direct phone-to-phone links, introduced by the PeerJS cloud on port 443.
// No phone is "the host", so anyone can leave without ending the game.
// Everything is encrypted with a key made from the code in the link; relays see only scrambled bytes.
const Net=(()=>{
const RELAYS=window.RELAYS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const id=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join('');
let key,topic,cl=[],n=Date.now(),onmsg=()=>{};const seen=new Map(),enc=new TextEncoder(),dec=new TextDecoder();
async function start(code,cb){onmsg=cb;const h=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(t)));
 key=await crypto.subtle.importKey('raw',await h('carol-key:'+code),'AES-GCM',false,['encrypt','decrypt']);
 topic='carolplanet/'+Array.from(await h('carol-room:'+code),b=>b.toString(16).padStart(2,'0')).join('').slice(0,32);
 cl=RELAYS.map((u,i)=>{const c=mqtt.connect(u,{clientId:'cp'+id+i,keepalive:25,reconnectPeriod:2500,connectTimeout:9000});c.on('connect',()=>c.subscribe(topic,e=>{if(!e)send({t:'hi'})}));c.on('message',(t,p)=>recv(p));c.on('error',()=>{});return c});direct(0)}
// each player takes the first free of 8 numbered seats, then links to everyone already seated
const SEATS=8;let peer,links=new Map(),seated=false;const opt=()=>Object.assign({debug:0},window.PEER_OPTS||{});
function direct(seat){if(!window.Peer||!window.RTCPeerConnection)return;const base='carolp-'+topic.slice(12),p=peer=new Peer(base+'-'+seat,opt());let dead=false;const again=(s,ms)=>{if(dead)return;dead=true;seated=false;p.destroy();setTimeout(()=>direct(s),ms)};
 const link=c=>{c.on('open',()=>{links.set(c.peer,c);send({t:'hi'})});c.on('data',d=>recv(new Uint8Array(d)));c.on('close',()=>{if(links.get(c.peer)==c)links.delete(c.peer)});c.on('error',()=>{})};
 const reach=()=>{if(dead||p.disconnected)return;for(let i=0;i<SEATS;i++){const id=base+'-'+i;if(i!=seat&&!links.has(id))link(p.connect(id,{serialization:'raw',reliable:true}))}};
 p.on('open',()=>{seated=true;reach();const iv=setInterval(()=>dead?clearInterval(iv):links.size||reach(),20000)});p.on('connection',link);p.on('disconnected',()=>{seated=false;setTimeout(()=>{if(!dead&&!p.destroyed)try{p.reconnect()}catch(e){}},2500)});
 p.on('error',e=>{if(e.type=='unavailable-id')again((seat+1)%SEATS,seat==SEATS-1?4000:100);else if(e.type!='peer-unavailable'&&!links.size)again(seat,5000)})}
async function send(d){if(!key)return;d.id=id;d.n=++n;const iv=crypto.getRandomValues(new Uint8Array(12)),x=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(d)))),m=new Uint8Array(12+x.length);m.set(iv);m.set(x,12);
 for(const c of cl)if(c.connected)c.publish(topic,m);for(const l of links.values())if(l.open)try{l.send(m)}catch(e){}}
async function recv(p){try{const d=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:p.slice(0,12)},key,p.slice(12))));
 if(typeof d.id!='string'||d.id==id||!Number.isFinite(d.n))return;let s=seen.get(d.id);if(!s)seen.set(d.id,s=new Set());if(s.has(d.n))return;s.add(d.n);if(s.size>600)s.delete(s.values().next().value);onmsg(d)}catch(e){}}
return{id,start,send,get online(){return seated||cl.some(c=>c.connected)}, get routes(){return{relays:cl.filter(c=>c.connected).length,direct:links.size,seated}}}})();
