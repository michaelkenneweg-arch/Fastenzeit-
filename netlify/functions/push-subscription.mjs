import {getStore} from '@netlify/blobs';
const headers={'Content-Type':'application/json','Cache-Control':'no-store'};
const respond=(v,status=200)=>new Response(JSON.stringify(v),{status,headers});
export default async req=>{
 if(req.method!=='POST')return respond({error:'POST required'},405);
 let body;try{body=await req.json()}catch{return respond({error:'Invalid JSON'},400)}
 const {deviceId,subscription,enabled,startReminder=true,endReminder=true,schedule,nextEnd}=body;
 if(!/^[a-f0-9-]{36}$/.test(deviceId||''))return respond({error:'Invalid installation identifier'},400);
 const store=getStore({name:'fastenzeit-push',consistency:'strong'});
 if(enabled===false){await store.delete(deviceId);return respond({ok:true,enabled:false})}
 if(!subscription || !/^https:\/\//.test(subscription.endpoint||'') || !subscription.keys?.auth || !subscription.keys?.p256dh)return respond({error:'Invalid subscription'},400);
 if(!Array.isArray(schedule)||schedule.length!==7||schedule.some(s=>!/^([01]\d|2[0-3]):[0-5]\d$/.test(s?.start||'')))return respond({error:'Invalid weekly schedule'},400);
 if(nextEnd!==null && nextEnd!==undefined && (!Number.isFinite(nextEnd)||nextEnd<Date.now()-86400000||nextEnd>Date.now()+5*86400000))return respond({error:'Invalid next end time'},400);
 const prior=await store.get(deviceId,{type:'json'});
 await store.setJSON(deviceId,{subscription, schedule:schedule.map(s=>({start:s.start})), startReminder:Boolean(startReminder),endReminder:Boolean(endReminder),nextEnd:nextEnd||null,lastStartSent:prior?.lastStartSent||'',lastEndSent:prior?.lastEndSent||''});
 return respond({ok:true,enabled:true});
};
export const config={path:'/api/push-subscription'};
