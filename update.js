// Run by GitHub every hour: writes data.json with the two feeds a web page is not allowed to read, the buoys'
// water temperature and National Grid's outages, plus the forecast as a fallback. Keeps old values when a feed fails.
const fs=require('fs'),{Feeds}=require('./feeds.js'),{get,json,num}=Feeds;
const KUBRA='https://kubra.io/',STORM='stormcenter/api/v1/stormcenters/9cb2e5b7-d321-4575-a552-4ae7078cbc31/views/ec79df5b-2c54-4fb9-a86a-b20775678236/currentState?preview=false',TOWNS='79022884-6650-43fd-b8a3-e5baa5e15bde';
const skip=e=>console.log('skipped:',e.message);
async function buoy(id,ext,col){
 const L=(await(await get(`https://www.ndbc.noaa.gov/data/realtime2/${id}.${ext}`)).text()).trim().split('\n').map(s=>s.trim().split(/\s+/)),k=L[0].indexOf(col);
 for(const c of L.slice(2)){const v=parseFloat(c[k]),at=Date.UTC(c[0],c[1]-1,c[2],c[3],c[4]);
  if(Date.now()-at>24*36e5)break;if(isFinite(v)&&v>-3&&v<35)return{temp:Math.round((v*1.8+32)*10)/10,at,src:'NDBC '+id}}
 throw new Error('no recent water temperature at '+id);
}
// The nearest buoy first, the next ones only if it has nothing
async function water(){
 for(const b of[['44073','ocean','OTMP'],['44098','txt','WTMP'],['44029','ocean','OTMP']])try{return{water:await buoy(...b)}}catch(e){skip(e)}
 return{};
}
async function power(){
 const s=await json(KUBRA+STORM),r=await json(KUBRA+s.data.interval_generation_data+'/public/reports/'+TOWNS+'_report.json');
 const etr=e=>{const t=Date.parse(e);return t?new Date(t).toLocaleString('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',minute:'2-digit'}).replace(',',''):e?'being assessed':undefined};
 const towns=['Newbury','Newburyport'].map(n=>{const a=r.file_data.areas.find(a=>a.name===n.toUpperCase());return a&&num(a.cust_a&&a.cust_a.val)&&num(a.cust_s)?{n,out:a.cust_a.val,of:a.cust_s,etr:a.cust_a.val?etr(a.etr):undefined}:null});
 if(towns.includes(null)||!num(s.updatedAt))throw new Error('town outage list has changed');
 return{power:{at:s.updatedAt,towns}};
}
(async()=>{
 let d={};try{d=JSON.parse(fs.readFileSync('data.json','utf8'))}catch{}
 const today=new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'}),kept=d.days||[];
 for(const p of await Promise.all([water(),Feeds.days(),power()].map(p=>p.catch(e=>(skip(e),{})))))Object.assign(d,p);
 // after 6 PM the forecast no longer lists today, so keep the morning's entry for it
 if(d.days&&d.days!==kept&&d.days.length)d.days=[...kept.filter(q=>q.d>=today&&q.d<d.days[0].d),...d.days];else d.days=kept;
 fs.writeFileSync('data.json',JSON.stringify(d,null,1)+'\n');console.log(JSON.stringify(d.water),d.days.length+' days');
})();
