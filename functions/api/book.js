import {ALL,MASTERS} from '../../public/services.js';
export async function onRequestPost({request,env}){
 const reply=(o,s=200)=>Response.json(o,{status:s});
 const b=await request.json().catch(()=>null);
 if(!b||b.website)return reply({ok:false},400);
 const name=String(b.name||'').trim().slice(0,60),phone=String(b.phone||'').trim().slice(0,25);
 const master=['m','k'].includes(b.master)&&MASTERS[b.master],list=ALL.filter(s=>Array.isArray(b.services)&&b.services.includes(s[0]));
 if(!name||phone.replace(/\D/g,'').length<10||!master||!list.length||!/^\d{4}-\d\d-\d\d$/.test(b.date)||!/^\d\d:\d\d$/.test(b.time))return reply({ok:false},400);
 const row={name,phone,master:master[0],date:b.date,time:b.time,services:list.map(s=>s[1]),total:list.reduce((a,s)=>a+s[3],0),lang:b.lang==='ru'?'ru':'uk'};
 const post=async(url,headers,body)=>{try{return(await fetch(url,{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(body)})).ok}catch{return false}};
 const saved=await post(`${env.SUPABASE_URL}/rest/v1/bookings`,{apikey:env.SUPABASE_SERVICE_KEY,authorization:`Bearer ${env.SUPABASE_SERVICE_KEY}`},row);
 const notified=await post(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,{},{chat_id:env.TELEGRAM_CHAT_ID,text:`✂️ Новий запис\n${name}, ${phone}\nМайстер: ${row.master}\n${row.date} о ${row.time}\n${row.services.join(', ')}\nОрієнтовно: ${row.total} грн${saved?'':'\n⚠️ Не збережено в Supabase'}`});
 const ok=saved||notified;
 return reply({ok,notified},ok?200:502);
}
