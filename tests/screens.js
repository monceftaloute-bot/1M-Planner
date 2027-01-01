const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),W=+process.argv[2],PORT=8200+W;
const mode={old:false};
const srv=http.createServer((q,r)=>{let f=__dirname+'/../planner'+(q.url==='/'?'/index.html':q.url.split('?')[0]);if(mode.old&&q.url==='/')f=__dirname+'/version1.html';if(mode.old&&q.url==='/sw.js'||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':f.endsWith('png')?'image/png':'application/json');r.end(fs.readFileSync(f))}).listen(PORT);
const errs=[];let p0;let ok=(n,c)=>console.log(c?'ok  ':'FAIL',n);
(async()=>{const b=await chromium.launch();
const mk=async(t,o={})=>{const c=await b.newContext({reducedMotion:'reduce',viewport:{width:390,height:844},timezoneId:'UTC',...o});const p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.message));await p.clock.install({time:new Date(t)});await p.goto('http://localhost:'+PORT+'/');return p};
const at=async(p,t)=>{await p.clock.setFixedTime(new Date(t));await p.reload()};
if(W===0){ // upgrade from v1, then a real day by clicks
 mode.old=true;const p=p0=await mk('2027-01-04T06:05:00Z');await p.click('[data-a=woke]');await p.click('nav [data-id=tasks]');await p.click('.adds [data-id=edit]');await p.fill('.t input','My video');await p.click('.cta');
 mode.old=false;await at(p,'2027-01-04T09:40:00Z');
 ok('v1 data kept',await p.evaluate(()=>D().tasks[0].name==='My video'&&D().woke===365&&credited(D())===0));
 await p.click('nav [data-id=gym]');await p.screenshot({path:__dirname+'/out/g0.png'});await p.click('[data-a=ppl]');
 const k=p.locator('#gym .ex').first().locator('input');await k.fill('62,5');await k.press('Tab');const st=p.locator('#gym .ex').first().locator('.sets button');await st.nth(0).click();await st.nth(1).click();await st.nth(1).click();
 ok('sets',await p.evaluate(()=>JSON.stringify(Object.values(D().gym.sets)[0])==='{"kg":62.5,"r":[8,7]}'));await st.nth(3).click();await p.screenshot({path:__dirname+'/out/g1.png'});
 for(let i=0;i<4;i++)await st.nth(1).click();ok('cycle clears or repeats',await p.evaluate(()=>{const r=Object.values(D().gym.sets)[0].r;return r.length===4&&r[2]===null}));
 await p.click('[data-a=gymdone]');ok('gym block done',await p.evaluate(()=>D().blocks.find(b=>b.c==='gym').done));
 await p.click('[data-a=gedit]');await p.click('[data-a=exadd]');await p.keyboard.type('Dips <i>');await p.screenshot({path:__dirname+'/out/g2.png'});await p.click('[data-a=gedit]');ok('exercise added',(await p.textContent('#gym')).includes('Dips <i>'));
 await at(p,'2027-01-04T22:20:00Z');await p.click('[data-a=night]');ok('bed',await p.evaluate(()=>D().bed===1340));
 await at(p,'2027-01-05T06:30:00Z');ok('carry',await p.evaluate(()=>D().tasks.length===1&&D().tasks[0].name==='My video'));await p.click('[data-a=woke]');
 ok('sleep 8h10',await p.evaluate(()=>slept(cur)===490));await p.click('nav [data-id=gym]');ok('next is Pull',await p.evaluate(()=>workout().name==='Pull'));
 await p.click('nav [data-id=week]');await p.click('[data-a=vid]');await p.screenshot({path:__dirname+'/out/w0.png',fullPage:true});
 ok('video',(await p.textContent('#week')).includes('1 / 6'));await p.click('#week .sleep [data-id="2027-01-05"]');await p.fill('#d-bed','00:30');await p.press('#d-bed','Tab');await p.waitForTimeout(100);ok('edit bed past midnight',await p.evaluate(()=>slept(cur)===360));await p.screenshot({path:__dirname+'/out/w1.png'});
 await p.evaluate(()=>{const diff=(a,b,p)=>{if(a&&typeof a==='object'){const o=[];for(const k of new Set([...Object.keys(a),...Object.keys(b||{})]))o.push(...diff(a[k],b?.[k],p+'.'+k));return o}return a===b?[]:[p+' '+a+' -> '+b]};const j=JSON.parse(JSON.stringify(S));restore(JSON.stringify(j));self.df=diff(j,JSON.parse(JSON.stringify(S)),'');self.df=self.df.filter(x=>!x.endsWith("undefined -> false"));self.same=!self.df.length});ok('backup roundtrip',await p.evaluate(()=>self.same));
}else{ // simulated week
 const p=await mk('2027-01-10T20:30:00Z',W===2?{viewport:{width:1280,height:800}}:W===3?{viewport:{width:360,height:640}}:{});
 await p.evaluate(()=>{S=BASE();cur='';ensureDay();ACT.ppl();let n=0;for(let i=4;i<=10;i++){const k='2027-01-'+P2(i);cur=k;S.days[k]={wake:360,up:false,deadline:i===6,did:{},skip:{},miss:[],videos:i===5||i===9?1:0,bed:1350+[0,40,95,0,10,30,0][i-4],tasks:[{id:'t'+i,type:'edit',name:'Edit',est:180,hard:3,fin:false,over:i%2?45:0}],blocks:[]};plan(k,[0,0,430,0,0,520,0][i-4]||360,{woke:true});
  for(const b of D().blocks)if(b.c==='work'?(n++*7)%10<7:b.c!=='rest'&&b.c!=='sleep'&&!(b.c==='gym'&&i===8)){b.done=true;if(b.c!=='work')D().did[kindKey(b)]=true}
  const w=S.gym[n%3];if(i<10){D().gym={w:S.gym[0].id,sets:{[S.gym[0].ex[0].id]:{kg:60+2.5*Math.floor((i-4)/2),r:[8,8]}}}}}S.gym[0].ex[0].kg=65;cur='';ensureDay();save();draw()});
 await p.click('nav [data-id=week]');const H=await p.evaluate(()=>{const w=document.getElementById('week');return[w.scrollHeight,document.documentElement.scrollWidth,innerWidth,[...document.querySelectorAll('#week *,#gym *')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'&&e.clientWidth).map(e=>e.className||e.tagName).slice(0,5)]});console.log(JSON.stringify(H));
 console.log(await p.evaluate(()=>JSON.stringify(Object.keys(S.days).map(k=>losses(k)).map(o=>o&&[o.missed,o.late,o.part]))));
 if(W===1){await p.setViewportSize({width:390,height:H[0]+150});await p.screenshot({path:__dirname+'/out/w2.png'});await p.click('nav [data-id=gym]');await p.click('#gym .chips button');await p.setViewportSize({width:390,height:844});await p.screenshot({path:__dirname+'/out/g3.png'})}
 if(W===2){await p.screenshot({path:__dirname+'/out/m1.png'});await p.click('nav [data-id=gym]');await p.screenshot({path:__dirname+'/out/m2.png'});await p.click('nav [data-id=now]');await p.screenshot({path:__dirname+'/out/m3.png'})}
 if(W===3){await p.click('nav [data-id=gym]');await p.click('#gym .chips button');console.log('gym overflow',await p.evaluate(()=>[...document.querySelectorAll('#gym *,nav *')].filter(e=>e.scrollWidth>e.clientWidth+1&&e.clientWidth).map(e=>e.className||e.tagName)));await p.click('[data-a=wk]',{force:true}).catch(()=>{});
  await p.evaluate(()=>{ACT.early()});console.log('summer',await p.evaluate(()=>['2027-04-20','2027-06-20','2027-08-20'].map(k=>k+' wake '+hm(wakeFor(k))+' bed '+hm(bedTime(k))+' sunrise '+hm(sunrise(k))+' isha '+hm(prayers(k).isha)).join('\n')))}
}
if(W===0)console.log(await p0.evaluate(()=>self.df));console.log('ERR',errs);await b.close();srv.close()})().catch(e=>{console.error(String(e).slice(0,600),errs);process.exit(1)})
