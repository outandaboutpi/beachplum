// Reads the public feeds Beach Plum uses. The page loads this in the browser; update.js uses it on GitHub.
(function(root){
const NWS='https://api.weather.gov/',KUBRA='https://kubra.io/';
const STORM='stormcenter/api/v1/stormcenters/9cb2e5b7-d321-4575-a552-4ae7078cbc31/views/ec79df5b-2c54-4fb9-a86a-b20775678236/currentState?preview=false',TOWNS='79022884-6650-43fd-b8a3-e5baa5e15bde';
const num=v=>typeof v==='number'&&isFinite(v);
async function json(url){const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);
 try{const o={signal:c.signal,cache:'no-store'};if(typeof window==='undefined')o.headers={'User-Agent':'Beach Plum weather page (github.com/outandaboutpi/beachplum)'};
  const r=await fetch(url,o);if(!r.ok)throw new Error(r.status+' '+url);return await r.json()}finally{clearTimeout(t)}}
// "Chance Light Rain then Mostly Cloudy" becomes "Light rain": the first real condition, at most 16 letters
function label(s,night){
 const p=String(s||'').split(/ then /i);let w=p[0];if(/^(slight chance|isolated)/i.test(w)&&p[1])w=p[1];
 for(const[re,out]of[[/thunder|t-?storm/i,'Thunderstorms'],[/blizzard/i,'Blizzard'],[/freezing rain|freezing drizzle/i,'Freezing rain'],[/rain.*snow|snow.*rain|wintry/i,'Rain and snow'],[/sleet/i,'Sleet'],[/snow shower/i,'Snow showers'],[/flurr/i,'Flurries'],[/heavy snow/i,'Heavy snow'],[/light snow/i,'Light snow'],[/snow/i,'Snow'],[/heavy rain/i,'Heavy rain'],[/light rain/i,'Light rain'],[/shower/i,'Showers'],[/drizzle/i,'Drizzle'],[/rain/i,'Rain'],[/fog/i,'Foggy'],[/haze/i,'Hazy'],[/mostly cloudy/i,'Mostly cloudy'],[/partly cloudy/i,'Partly cloudy'],[/partly sunny/i,'Partly sunny'],[/mostly sunny|mostly clear/i,night?'Mostly clear':'Mostly sunny'],[/sunny|clear/i,night?'Clear':'Sunny'],[/cloud|overcast/i,'Cloudy'],[/wind|breez|blust/i,'Windy']])if(re.test(w))return out;
 return w.trim().slice(0,16);
}
async function days(){
 const p=(await json(NWS+'gridpoints/BOX/76,123/forecast')).properties,ps=p.periods,out=[];
 if(Date.now()-Date.parse(p.updateTime)>36*36e5)throw new Error('old forecast');
 ps.forEach((q,i)=>{const n=ps[i+1];if(q.isDaytime&&n&&!n.isDaytime&&num(q.temperature)&&num(n.temperature))out.push({d:q.startTime.slice(0,10),hi:q.temperature,lo:n.temperature,w:label(q.shortForecast)})});
 return{days:out};
}
async function now(){
 const t=Date.now(),q=(await json(NWS+'gridpoints/BOX/76,123/forecast/hourly')).properties.periods.find(q=>Date.parse(q.startTime)<=t&&t<Date.parse(q.endTime));
 if(!q||!num(q.temperature))throw new Error('no current hour');return{temp:q.temperature,text:label(q.shortForecast,!q.isDaytime),at:t};
}
// The "WHAT" line of an alert says what is expected
function what(p){
 const m=/WHAT\.{3}([\s\S]*?)(?:\n\s*\n|\n\s*\*|$)/.exec(p.description||'');let s=(m?m[1]:'').replace(/\s+/g,' ').trim();
 return s.length>180?s.slice(0,180).replace(/\s+\S*$/,'')+'…':s;
}
async function alerts(){
 const f=(await json(NWS+'alerts/active?point=42.815,-70.819')).features,by=new Map();
 for(const{properties:p}of f){if(!p||p.status!=='Actual'||p.messageType==='Cancel')continue;
  const a={n:p.event,from:Date.parse(p.onset||p.effective)||0,to:Date.parse(p.ends||p.expires)||undefined,say:what(p)},b=by.get(a.n);if(!b||(a.to||0)>(b.to||0))by.set(a.n,a)}
 return{alerts:{at:Date.now(),items:[...by.values()]}};
}
async function power(){
 const s=await json(KUBRA+STORM),r=await json(KUBRA+s.data.interval_generation_data+'/public/reports/'+TOWNS+'_report.json');
 const etr=e=>{const t=Date.parse(e);return t?new Date(t).toLocaleString('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',minute:'2-digit'}).replace(',',''):e?'being assessed':undefined};
 const towns=['Newbury','Newburyport'].map(n=>{const a=r.file_data.areas.find(a=>a.name===n.toUpperCase());return a&&num(a.cust_a&&a.cust_a.val)&&num(a.cust_s)?{n,out:a.cust_a.val,of:a.cust_s,etr:a.cust_a.val?etr(a.etr):undefined}:null});
 if(towns.includes(null)||!num(s.updatedAt))throw new Error('town outage list has changed');
 return{power:{at:s.updatedAt,towns}};
}
root.Feeds={days,now,alerts,power,label,json};
})(typeof window==='undefined'?module.exports:window);
