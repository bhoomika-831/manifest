const $=s=>document.querySelector(s),main=$('#main');
let S,rec,stream,queue=[],qi=0;
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const btn=(t,fn,cls)=>{const b=el('button',t,cls);b.onclick=fn;return b};

const player=new Audio();
function play(lines,blobs,i=0){if(i===0){speechSynthesis.cancel();player.pause()}if(i>=lines.length)return;const next=()=>play(lines,blobs,i+1);
 if(blobs[i]){player.src=URL.createObjectURL(blobs[i]);player.onended=next;player.play();return}
 const u=new SpeechSynthesisUtterance(lines[i]);u.rate=.85;u.onend=next;speechSynthesis.speak(u)}

async function record(text,b){
 if(rec&&rec.state==='recording'){rec.stop();return}
 try{const s=await navigator.mediaDevices.getUserMedia({audio:true}),chunks=[];rec=new MediaRecorder(s);
  rec.ondataavailable=e=>chunks.push(e.data);
  rec.onstop=async()=>{s.getTracks().forEach(t=>t.stop());await put('audio:'+text,new Blob(chunks,{type:rec.mimeType}));today()};
  rec.start();b.textContent='Stop'}catch(e){alert('Please allow microphone access.')}}

async function today(){const slots=plan(S),lines=[...new Set(slots.flat())],blobs=await Promise.all(lines.map(t=>get('audio:'+t)));
 const tapped=new URLSearchParams(location.search).get('s');
 const orb=btn('\u25B6',()=>play(lines,blobs),'orb');orb.setAttribute('aria-label','Listen to all');
 const card=el('div','','card');card.append(el('div','Tap the words to listen','theme'));
 lines.forEach((text,i)=>{const row=el('div','','line'+(tapped!==null&&(slots[tapped]||[]).includes(text)?' now':'')),p=el('p',text,'a'+(text.length>150?' long':''));p.onclick=()=>play([text],[blobs[i]]);
  const r=btn(blobs[i]?'Re-record':'Record my voice',()=>record(text,r),'q small');
  row.append(p,r,btn('Mirror',()=>mirror([text]),'q small'));card.append(row)});
 main.replaceChildren(el('h1','manifest'),el('div','come back to yourself daily','sub'),orb,btn('Start mirror work',()=>mirror(lines)),card);
 const now=main.querySelector('.now');if(now)now.scrollIntoView({block:'center'})}

function edit(){const area=(list,height)=>{const t=el('textarea');t.value=list.join('\n');t.style.height=height;return t};
 const read=t=>t.value.split('\n').map(x=>x.trim()).filter(Boolean);
 const morning=area(S.morning||[],'16vh'),twice=area(S.twice||[],'22vh'),once=area(S.lines,'40vh');
 main.replaceChildren(el('h1','Your affirmations'),el('p','Morning','theme'),morning,el('p','Twice a day','theme'),twice,el('p','All others, one per line','theme'),once,
  btn('Save',async()=>{const m=read(morning),t=read(twice),l=read(once);if(m.length||t.length||l.length){S.morning=m;S.twice=t;S.lines=l;await put('settings',S)}today()},'on'))}

const cron=()=>'0 '+S.hours.map(h=>(h+20)%24).sort((a,b)=>a-b).join(',')+' * * *';
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');

async function enable(){
 if(!('PushManager'in window))return alert('Open the app from your Home Screen icon first (iOS 16.4 or later).');
 if(await Notification.requestPermission()!=='granted')return alert('Notifications were not allowed.');
 const reg=await navigator.serviceWorker.ready;
 const kp=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
 const pub=await crypto.subtle.exportKey('raw',kp.publicKey),jwk=await crypto.subtle.exportKey('jwk',kp.privateKey);
 const old=await reg.pushManager.getSubscription();if(old)await old.unsubscribe();
 const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pub});
 const test=b64(crypto.getRandomValues(new Uint8Array(12)));
 await put('code',JSON.stringify({endpoint:sub.endpoint,publicKey:b64(pub),jwk,test}));setup()}

async function copy(t){try{await navigator.clipboard.writeText(t);alert('Copied')}catch(e){prompt('Copy this:',t)}}

async function setup(){const code=await get('code');main.replaceChildren(el('h1','Reminders'));
 const c=el('div','','card');c.append(el('div','Times (Dubai)','theme'),el('p','Each reminder brings a different affirmation.','hint'));
 S.hours.forEach((h,i)=>{const row=el('div',''),s=el('select');for(let n=0;n<24;n++){const o=el('option',String(n).padStart(2,'0')+':00');o.value=n;s.append(o)}s.value=h;
  s.onchange=async()=>{const n=+s.value;if(S.hours.includes(n)){s.value=S.hours[i];return alert('Pick a different hour for each.')}S.hours[i]=n;await put('settings',S);setup()};
  row.append(s);c.append(row)});
 const d=el('div','','card');d.append(el('div','Notifications','theme'),el('p','Do this inside the Home Screen app.','hint'),btn(code?'Create a new code':'Turn on notifications',enable));
 if(code)d.append(btn('Copy secret code',()=>copy(code)),btn('Copy test word',()=>copy(JSON.parse(code).test),'q'));
 d.append(el('p','Cloudflare schedule: '+cron(),'hint'),btn('Copy schedule',()=>copy(cron()),'q'));
 main.append(c,d)}

async function mirror(list){queue=list;qi=0;$('#mirror').style.display='block';$('#mt').textContent='Look into your eyes. Breathe, then say:\n\n'+list[0];$('#mt').style.whiteSpace='pre-line';
 $('#mn').textContent='Next';
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}});$('video').srcObject=stream}catch(e){alert('Camera is off. You can still practise with a real mirror.')}}
$('#mn').onclick=()=>{qi++;if(qi>=queue.length)return $('#mx').onclick();$('#mt').textContent=queue[qi];if(qi===queue.length-1)$('#mn').textContent='Finish'};
$('#mx').onclick=()=>{stream&&stream.getTracks().forEach(t=>t.stop());stream=null;$('#mirror').style.display='none'};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>({today,edit,setup})[b.dataset.v]());
settings().then(s=>{S=s;today()});
