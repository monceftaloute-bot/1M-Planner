const{chromium}=require('playwright'),adhan=require('adhan'),http=require('http'),fs=require('fs');
const srv=http.createServer((q,r)=>{const f=__dirname+'/../planner'+(q.url==='/'?'/index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':f.endsWith('png')?'image/png':'application/json');r.end(fs.readFileSync(f))}).listen(8140);
(async()=>{const b=await chromium.launch();const errs=[];
const mk=async(t,o={})=>{const c=await b.newContext({viewport:{width:390,height:844},timezoneId:'UTC',deviceScaleFactor:1,...o});const p=await c.newPage();p.on('pageerror',e=>errs.push(t+' '+e.message));await p.clock.install({time:new Date(t)});await p.goto('http://localhost:8140/');return p};
const show=p=>p.evaluate(()=>D().blocks.map(b=>hm(b.s)+'-'+hm(b.e)+' '+label(b)+(b.done?' *':'')).join('\n')+'\nMISS '+D().miss);
let p=await mk('2027-01-02T06:10:00Z');
// prayer maths vs adhan library, whole year
const mine=await p.evaluate(()=>{const o=[];for(let i=0;i<365;i++){const k=new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10);o.push([k,sunTimes(k,0)])}return o});
const pm=adhan.CalculationMethod.Other();pm.fajrAngle=19;pm.ishaAngle=17;let mx=0,late=[];
for(const[k,t]of mine){const[y,m,d]=k.split('-').map(Number);const a=new adhan.PrayerTimes(new adhan.Coordinates(33.5731,-7.5898),new Date(y,m-1,d),pm);for(const q of['fajr','sunrise','dhuhr','asr','maghrib','isha']){const v=a[q].getUTCHours()*60+a[q].getUTCMinutes()+(q==='dhuhr'||q==='maghrib'?5:0);mx=Math.max(mx,Math.abs(v-t[q]))}if(t.sunrise<=360)late.push(k)}
console.log('max diff min',mx,'sunrise<=06:00:',late[0],late.at(-1));console.log('today',await p.evaluate(()=>{const t=sunTimes('2027-01-02',0);return Object.entries(t).map(([k,v])=>k+hm(v)).join(' ')}));
console.log('DEFAULT SAT\n'+await show(p));
// fuzz invariants
console.log('FUZZ',await p.evaluate(()=>{let n=0,bad={};const B=(k,x)=>bad[k]??=x;const R=x=>Math.floor(Math.random()*x);
for(let i=0;i<2500;i++){const k=new Date(Date.UTC(2027,0,1+R(365))).toISOString().slice(0,10);S=BASE();S.days={};cur=k;if(R(2))S.set.early=true;if(R(3)==0)S.set.jumua='13:15';
S.days[k]={wake:wakeFor(k),up:false,deadline:!R(2),did:{},skip:{},miss:[],tasks:Array.from({length:R(6)},()=>({id:uid(),type:'edit',name:'',est:30*(1+R(8)),hard:1+R(3),fin:false})),blocks:[]};plan(k,0);let at=0;
for(let j=0;j<4;j++){const d=S.days[k],T=prayers(k),tag=k+' '+at;n++;let e=0;
for(const x of d.blocks){if(x.s!==e)B('gap',tag);e=x.e;if(x.e<=x.s)B('len',tag);if(x.c==='gym'&&(x.s<480&&x.s>=at||x.e>1320||dow(k)===0))B('gym',tag);
 if(x.s>=at&&x.c!=='pray')for(const q of PR){const s=q==='fajr'?Math.max(T.fajr,d.wake):T[q];if(s>=at&&x.s<s+15&&x.e>s)B('pray '+x.c+q,tag)}
 if(x.s>=bedTime()&&!['sleep','pray'].includes(x.c)&&x.s>=at)B('sleep',tag)}
if(e!==1440)B('end',tag);const w=d.blocks.reduce((a,x)=>a+(x.c==='work'&&(x.done||x.s>=at)?x.e-x.s:0),0);if(w>target(d)+1)B('over',tag+' '+w);
for(const x of d.blocks)if(x.e<=at+300&&R(2)&&x.c!=='rest'&&x.c!=='sleep'&&x.s<at+300){x.done=true;if(x.c!=='work')d.did[kindKey(x)]=true}
at=Math.min(1439,at+1+R(400));plan(k,at,j==0&&R(2)?{woke:true}:{})}}
return n+' plans '+JSON.stringify(bad)}));
console.log('ERR',errs);await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)})
