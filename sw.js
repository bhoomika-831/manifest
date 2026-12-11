importScripts('store.js');
self.addEventListener('push',e=>e.waitUntil((async()=>{
 const S=await settings(),h=(new Date().getUTCHours()+4)%24,hours=[...S.hours].sort((a,b)=>a-b);
 let slot=0,gap=99;hours.forEach((x,i)=>{const g=(h-x+24)%24;if(g<gap){gap=g;slot=i}});
 await self.registration.showNotification('✨',{body:plan(S)[slot].join('\n\n'),icon:'icon.png',data:'./?s='+slot});
})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{
 const url=new URL(e.notification.data,self.registration.scope).href;
 const [w]=await clients.matchAll({type:'window'});
 if(w){await w.focus();return w.navigate(url).catch(()=>{})}
 return clients.openWindow(url)})())});
