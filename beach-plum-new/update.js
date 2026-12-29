// Run by GitHub every hour: writes data.json with the water temperature (the buoy site can't be read
// from a web page), plus the day's forecast and power figures as a fallback. Keeps old values when a feed fails.
const fs=require('fs'),{Feeds}=require('./feeds.js');
async function buoy(id,ext,col){
 const r=await fetch(`https://www.ndbc.noaa.gov/data/realtime2/${id}.${ext}`);if(!r.ok)throw new Error(r.status+' buoy '+id);
 const L=(await r.text()).trim().split('\n').map(s=>s.trim().split(/\s+/)),k=L[0].indexOf(col);
 for(const c of L.slice(2)){const v=parseFloat(c[k]),at=Date.UTC(c[0],c[1]-1,c[2],c[3],c[4]);
  if(Date.now()-at>24*36e5)break;if(isFinite(v)&&v>-3&&v<35)return{temp:Math.round((v*1.8+32)*10)/10,at,src:'NDBC '+id}}
 throw new Error('no recent water temperature at '+id);
}
(async()=>{
 let d={};try{d=JSON.parse(fs.readFileSync('data.json','utf8'))}catch{}
 const say=e=>console.log('skipped:',e.message),t0=new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'});
 for(const b of[['44073','ocean','OTMP'],['44098','txt','WTMP'],['44029','ocean','OTMP']]){try{d.water=await buoy(...b);break}catch(e){say(e)}}
 // after 6 PM the forecast no longer lists today, so keep the morning's entry for it
 try{const f=await Feeds.days(),old=(d.days||[]).filter(q=>q.d>=t0&&!f.days.some(x=>x.d===q.d)&&q.d<f.days[0].d);d.days=[...old,...f.days]}catch(e){say(e)}
 try{Object.assign(d,await Feeds.power())}catch(e){say(e)}
 fs.writeFileSync('data.json',JSON.stringify(d,null,1)+'\n');console.log(JSON.stringify(d.water),(d.days||[]).length+' days');
})();
