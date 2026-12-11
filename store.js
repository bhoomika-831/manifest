// Shared by the page and the service worker. Everything stays on the phone.
// Placeholders only. Paste your own in the app's Edit screen so they stay on your phone.
const DEFAULTS={lines:['I am open to good things today.','Things are working out for me.','I am enough as I am.','I am grateful for what I have.','I welcome new opportunities.'],morning:[],twice:[],hours:[8,11,14,17,21]};
function db(){return new Promise((ok,no)=>{const r=indexedDB.open('affirm',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function get(k){const d=await db();return new Promise((ok,no)=>{const r=d.transaction('kv').objectStore('kv').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function put(k,v){const d=await db();return new Promise((ok,no)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>ok();t.onerror=()=>no(t.error)})}
async function settings(){const s=await get('settings');return s&&Array.isArray(s.lines)?s:structuredClone(DEFAULTS)}
const day=()=>Math.floor((Date.now()+4*36e5)/864e5);
// Five reminders for today, in time order; each is a list of lines.
// Morning lines go in the first one. Up to two "twice" lines get two reminders each.
function plan(S,d=day()){
 const morning=S.morning||[],marked=(S.twice||[]).slice(0,2),rest=[...S.lines,...(S.twice||[]).slice(2)];
 let seed=7;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
 for(let i=rest.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]]}
 const out=Array(5).fill(null),where=morning.length?[[1,4],[2,3]]:[[0,4],[1,3]];
 if(morning.length)out[0]=morning;
 marked.forEach((l,m)=>where[m].forEach(i=>out[i]=[l]));
 const free=out.filter(x=>!x).length,pool=rest.length?rest:[...marked,...morning];let n=0;
 return out.map(x=>x||[pool[(d*free+n++)%pool.length]])}
