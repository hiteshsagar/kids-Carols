// Friends meet through free public message relays, so no phone has to be "the host".
// Everything is encrypted with a key made from the code in the link; relays see only scrambled bytes.
const Net=(()=>{
const RELAYS=window.RELAYS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'];
const id=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join('');
let key,topic,cl=[],n=Date.now(),onmsg=()=>{};const seen=new Map(),enc=new TextEncoder(),dec=new TextDecoder();
async function start(code,cb){onmsg=cb;const h=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(t)));
 key=await crypto.subtle.importKey('raw',await h('carol-key:'+code),'AES-GCM',false,['encrypt','decrypt']);
 topic='carolplanet/'+Array.from(await h('carol-room:'+code),b=>b.toString(16).padStart(2,'0')).join('').slice(0,32);
 cl=RELAYS.map((u,i)=>{const c=mqtt.connect(u,{clientId:'cp'+id+i,keepalive:25,reconnectPeriod:2500,connectTimeout:9000});c.on('connect',()=>c.subscribe(topic,e=>{if(!e)send({t:'hi'})}));c.on('message',(t,p)=>recv(p));c.on('error',()=>{});return c})}
async function send(d){if(!key)return;d.id=id;d.n=++n;const iv=crypto.getRandomValues(new Uint8Array(12)),x=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(d)))),m=new Uint8Array(12+x.length);m.set(iv);m.set(x,12);
 for(const c of cl)if(c.connected)c.publish(topic,m)}
async function recv(p){try{const d=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:p.slice(0,12)},key,p.slice(12))));
 if(typeof d.id!='string'||d.id==id||!Number.isFinite(d.n))return;let s=seen.get(d.id);if(!s)seen.set(d.id,s=new Set());if(s.has(d.n))return;s.add(d.n);if(s.size>600)s.delete(s.values().next().value);onmsg(d)}catch(e){}}
return{id,start,send,get online(){return cl.some(c=>c.connected)}}})();
