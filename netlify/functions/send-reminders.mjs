import {getStore} from '@netlify/blobs';
import webpush from 'web-push';
export const config={schedule:'* * * * *'};
const tz='Europe/Berlin';
function localParts(t){const p=new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(t));const x=Object.fromEntries(p.map(v=>[v.type,v.value]));return {...x,minutes:+x.hour*60 + +x.minute,dayIndex:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(x.weekday),key:`${x.year}-${x.month}-${x.day}`}}
const within=(t,at)=>t>=at&&t-at<120000;
export default async ()=>{
 if(!process.env.VAPID_PUBLIC_KEY||!process.env.VAPID_PRIVATE_KEY)return;
 webpush.setVapidDetails(process.env.VAPID_SUBJECT||'mailto:notifications@example.com',process.env.VAPID_PUBLIC_KEY,process.env.VAPID_PRIVATE_KEY);
 const store=getStore({name:'fastenzeit-push',consistency:'strong'});
 const t=Date.now(),local=localParts(t),list=await store.list();
 for(const item of list.blobs){try{
  const rec=await store.get(item.key,{type:'json'});if(!rec?.subscription)continue;
  let message=null,key='',type='';
  if(rec.endReminder && rec.nextEnd && within(t,rec.nextEnd-600000) && rec.lastEndSent!==String(rec.nextEnd)){
    message={title:'FastenZeit · Almost there!',body:'Just 10 minutes until your fasting goal is reached.',tag:'fastenzeit-end-'+rec.nextEnd};key=String(rec.nextEnd);type='end';
  }else if(rec.startReminder){
    const s=rec.schedule?.[local.dayIndex];if(s){const [h,m]=s.start.split(':').map(Number),notice=(h*60+m-10+1440)%1440;
      if(local.minutes===notice && rec.lastStartSent!==local.key){message={title:'FastenZeit · Fasting starts soon',body:'Your planned fasting window starts in 10 minutes.',tag:'fastenzeit-start-'+local.key};key=local.key;type='start'}
    }
  }
  if(message){try{
    await webpush.sendNotification(rec.subscription,JSON.stringify({...message,url:'/'}),{TTL:1800,urgency:'normal'});
    if(type==='start')rec.lastStartSent=key;else rec.lastEndSent=key;
    await store.setJSON(item.key,rec);
  }catch(e){if(e.statusCode===404||e.statusCode===410)await store.delete(item.key);else console.warn('Push failed',e.statusCode||e.message)}}
 }catch(e){console.warn('Reminder processing error',e.message)}}
};
