// Music, microphone, scoring and the recorded choir.
const Sound=(()=>{
let ac,out,wet,mic=null,rec=null,live=[],choirNodes=[];const RATE=12000,hz=m=>440*2**((m-69)/12);
function init(){if(ac)return ac.resume();ac=new(window.AudioContext||window.webkitAudioContext)();const comp=ac.createDynamicsCompressor();comp.connect(ac.destination);out=ac.createGain();out.gain.value=.9;out.connect(comp);
 const n=ac.sampleRate*1.8,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3}
 wet=ac.createConvolver();wet.buffer=b;const wg=ac.createGain();wg.gain.value=.35;wet.connect(wg).connect(comp);return ac.resume()}
function env(g,w,d,v,a=.01){g.gain.setValueAtTime(0,w);g.gain.linearRampToValueAtTime(v,w+a);g.gain.exponentialRampToValueAtTime(.0008,w+d)}
function tone(m,w,d,v,type='sine',keep){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=hz(m);env(g,w,d,v);o.connect(g);g.connect(out);g.connect(wet);o.start(w);o.stop(w+d+.05);if(keep)keep.push(o)}
const bell=(m,w,d,v,k)=>{tone(m,w,d+.5,v,'sine',k);tone(m+12,w,d*.6+.2,v*.35,'sine',k);tone(m+19,w,.18,v*.15,'sine',k)};
function noise(d,f,v){if(!ac)return;const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length)**2;const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;g.gain.value=v;s.connect(q).connect(g).connect(out);s.start()}
// rate above 1 is faster and higher (elves), below 1 slower and deeper (giants)
function backing(s,t0,vol=1,rate=1){const k=live,up=12*Math.log2(rate),B=s.spb/rate;
 s.notes.forEach(n=>bell(n.m+12+up,t0+n.at/rate,n.d/rate,.13*vol,k));
 s.chordList.forEach(c=>{for(let b=0;b<c.beats;b++){const w=t0+c.at/rate+b*B;if(b%(s.pickup?3:4)==0)tone(36+up+c.tones[0]+(c.tones[0]<5?12:0),w,B*1.8,.2*vol,'triangle',k);else c.tones.forEach(t=>tone(60+up+t,w,B*.8,.045*vol,'triangle',k))}})}
function countIn(s,t0){const c=s.chordList[0];for(let i=4;i>0;i--){const w=t0-i*.75;c.tones.forEach(t=>tone(60+t,w,.6,.07,'triangle',live));bell(84,w,.1,.09,live)}bell(s.notes[0].m+12,t0-3.75,1.2,.12,live)}
function stop(){for(const l of[live,choirNodes])for(const n of l)try{n.stop()}catch(e){}live=[];choirNodes=[]}
async function openMic(){if(!navigator.mediaDevices)throw Error('none');try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch(e){}
 const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:true}});
 const src=ac.createMediaStreamSource(st),p=ac.createScriptProcessor(2048,1,1),mute=ac.createGain();mute.gain.value=0;src.connect(p);p.connect(mute).connect(ac.destination);
 mic={src,p,st,level:0,buf:new Float32Array(2048)};p.onaudioprocess=e=>{const x=e.inputBuffer.getChannelData(0);mic.buf.set(x);let r=0;for(const v of x)r+=v*v;mic.level=Math.sqrt(r/x.length);
  if(rec){const now=ac.currentTime-x.length/ac.sampleRate;if(now>=rec.from&&now<rec.to){if(rec.t0==null)rec.t0=now;for(const v of x){rec.sum+=v;rec.n++;rec.ph+=RATE/ac.sampleRate;if(rec.ph>=1){rec.ph-=1;rec.data.push(rec.sum/rec.n);rec.sum=0;rec.n=0}}}}};
 st.getAudioTracks()[0].onended=()=>{mic=null}}
const record=(from,to)=>{rec=mic?{from,to,t0:null,sum:0,n:0,ph:0,data:[]}:null};
function finishRec(s,t0,gate){const r=rec;if(!r||!r.data.length){rec=null;return null}const off=recOff(t0),q=score(s,follow(s,r.data,off,r.track||[],gate));rec=null;return{off:off-q.lag,pcm:Float32Array.from(r.data),v:q.v}}
const pitch=()=>mic?pitchOf(mic.buf,ac.sampleRate):null;
function pitchOf(b,sr){const lo=Math.floor(sr/1000),hi=Math.ceil(sr/110),W=b.length-hi,c=[];let max=0;
 for(let l=lo;l<=hi;l++){let a=0,e=0;for(let i=0;i<W;i+=2){a+=b[i]*b[i+l];e+=b[i]*b[i]+b[i+l]*b[i+l]}c[l]=2*a/(e||1);if(c[l]>max)max=c[l]}
 if(max<.6)return null;let l=lo+1;while(l<hi&&!(c[l]>.9*max&&c[l]>=c[l-1]&&c[l]>=c[l+1]))l++;const p=c[l-1],q=c[l],r=c[l+1]??q,k=p-2*q+r;return 69+12*Math.log2(sr/(l+(k?(p-r)/(2*k):0))/440)}
// ---- scoring. The voice is followed as it is recorded, so the live score and the final score are the same sum.
const HOP=.08,WIN=640,noteAt=(s,t)=>s.notes.find(n=>t>=n.at&&t<n.at+n.d);
function follow(s,data,off,track,gate){for(let at=.03+track.length*HOP;at<s.len+.25;at+=HOP){const i=Math.floor((at-off)*RATE);if(i+WIN>data.length)break;let p=null;if(i>=0){const w=Float32Array.from(data.slice(i,i+WIN));let r=0;for(const v of w)r+=v*v;if(Math.sqrt(r/WIN)>=gate)p=pitchOf(w,RATE)}track.push([at,p])}return track}
// Try a few delays (every phone hears itself late by a different amount) and any key or octave; keep the best fit.
function fit(s,track){let best={hit:0,lag:0,got:0,total:0};for(const lag of[0,.08,.16,.24]){const g=[];let total=0;for(const[t,p]of track){const n=noteAt(s,t-lag);if(!n)continue;total++;if(p!=null)g.push(wrap(p-n.m))}if(!g.length)continue;for(let k=-6;k<6;k+=.5){const hit=g.filter(d=>Math.abs(wrap(d-k))<1.4).length/g.length;if(hit>best.hit+.01||!best.total)best={hit,lag,got:g.length,total}}}return best}
// what droning one note would earn on this song: that is worth few tune marks
function drone(s){if(s.drone==null){const t=[];for(let at=.03;at<s.len;at+=HOP)t.push([at,60]);s.drone=fit(s,t).hit}return s.drone}
// 30% for singing out, 70% for following the tune
function score(s,track){const f=fit(s,track);if(!f.got)return{v:0,lag:0};const d=drone(s)*.8,tune=Math.max(0,Math.min(1,(f.hit-d)/(1-d)*1.2));return{v:Math.min(100,Math.round(Math.min(1,f.got/f.total*1.4)*(30+70*tune**.6))),lag:f.lag}}
const judge=(s,t,gate)=>score(s,follow(s,t.pcm,t.off,[],gate)).v,recOff=t0=>rec.t0-t0-(ac.outputLatency||ac.baseLatency||.03)-.05;
function liveScore(s,t0,gate){if(!rec||rec.t0==null)return null;rec.track=follow(s,rec.data,recOff(t0),rec.track||[],gate);return rec.track.length<12?null:score(s,rec.track).v}
// how one line went, 0 to 1, or null if nothing was sung
function lineScore(s,li){if(!rec||!rec.track)return null;const T=rec.track,f=fit(s,T),L=s.lines[li],x=T.filter(([t])=>{const n=noteAt(s,t-f.lag);return n&&n.line==li});const g=x.filter(q=>q[1]!=null);return g.length<x.length*.25||!x.length?null:fit(s,x).hit*Math.min(1,g.length/x.length*1.4)}
const wrap=x=>((x%12)+18)%12-6;
// IMA ADPCM: 4 bits a sample, so a 25 second take is about 150 KB.
const IDX=[-1,-1,-1,-1,2,4,6,8],ST=[7];while(ST.length<89)ST.push(Math.min(32767,Math.floor(ST[ST.length-1]*1.1)+1));
function step(s,n){let q=ST[s.i],d=q>>3;if(n&4)d+=q;if(n&2)d+=q>>1;if(n&1)d+=q>>2;s.v=Math.max(-32768,Math.min(32767,s.v+(n&8?-d:d)));s.i=Math.max(0,Math.min(88,s.i+IDX[n&7]))}
function pack(f){let pk=.02;for(const v of f)pk=Math.max(pk,Math.abs(v));const g=30000/pk,o=new Uint8Array(f.length>>1),s={v:0,i:0};
 for(let k=0;k<o.length*2;k++){let d=f[k]*g-s.v,n=0,q=ST[s.i];if(d<0){n=8;d=-d}if(d>=q){n|=4;d-=q}if(d>=q>>1){n|=2;d-=q>>1}if(d>=q>>2)n|=1;step(s,n);o[k>>1]|=k&1?n<<4:n}return o}
function unpack(u){const f=new Float32Array(u.length*2),s={v:0,i:0};for(let k=0;k<f.length;k++){step(s,k&1?u[k>>1]>>4:u[k>>1]&15);f[k]=s.v/32768}return f}
// takes: [{off,pcm}] lined up on one song clock, spread left to right.
function playChoir(s,takes,t0,rate=1){backing(s,t0,.55,rate);takes.forEach((t,i)=>{let r=0;for(const v of t.pcm)r+=v*v;r=Math.sqrt(r/t.pcm.length)||1;const b=ac.createBuffer(1,t.pcm.length,RATE);b.copyToChannel(t.pcm,0);
 const n=ac.createBufferSource(),g=ac.createGain(),hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=140*Math.min(1,rate);n.buffer=b;n.playbackRate.value=rate;g.gain.value=Math.min(8,.16/r)/Math.sqrt(takes.length);n.connect(hp).connect(g);let end=g;
 if(ac.createStereoPanner){end=ac.createStereoPanner();end.pan.value=takes.length>1?(i/(takes.length-1)-.5)*1.2:0;g.connect(end)}end.connect(out);end.connect(wet);const w=t0+t.off/rate;n.start(Math.max(0,w),Math.max(0,(ac.currentTime-w)*rate));choirNodes.push(n)})}
const loud=(t,at)=>{const i=Math.floor((at-t.off)*RATE);let m=0;for(let k=0;k<300;k+=10)m=Math.max(m,Math.abs(t.pcm[i+k]||0));return m};
return{init,openMic,backing,countIn,stop,record,finishRec,pitch,judge,liveScore,lineScore,wrap,pack,unpack,playChoir,loud,noise,
 chime:(...m)=>ac&&m.forEach((x,i)=>bell(x,ac.currentTime+i*.09,.3,.1)),now:()=>ac?ac.currentTime:0,wake:()=>ac&&ac.state!='running'&&ac.resume(),get mic(){return mic}}})();
if(typeof module!='undefined')module.exports=Sound;
