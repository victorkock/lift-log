const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fresh=()=>({version:1,profile:{weight:80,height:180,level:'Intermediate',goal:'Muscle growth',priority:'Chest, shoulders, biceps, triceps',protein:160},plan:structuredClone(TEMPLATE),next:0,sessions:[],active:null,body:[],protein:{}});
let S,db,view='home',pick='',timer,end=0;
const day=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
function save(){try{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(S,'state');t.onabort=fail}catch(e){fail()}}
function fail(){$('#err').textContent='Could not save on this device. Export a backup now (More tab) and check free storage.'}
async function boot(){try{const o=indexedDB.open('lift',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');db=await req(o);S=await req(db.transaction('kv').objectStore('kv').get('state'))||fresh();navigator.storage?.persist?.();render()}catch(e){console.error(e);$('#main').textContent='The app could not start: '+e.message+'. Your saved data has not been changed.'}}
function chart(v){if(!v.length)return'<p>No data yet.</p>';const lo=Math.min(...v),span=Math.max(...v)-lo||1;
 const p=v.map((y,i)=>`${v.length<2?150:10+i*280/(v.length-1)},${90-(y-lo)/span*75}`);
 return`<svg viewBox="0 0 300 100" role="img" aria-label="From ${v[0]} to ${v.at(-1)}"><polyline points="${p.join(' ')}"/>${p.map(q=>`<circle cx="${q.split(',')[0]}" cy="${q.split(',')[1]}" r="3"/>`).join('')}</svg><small>Low ${lo}, high ${Math.max(...v)}, latest ${v.at(-1)}</small>`}
function nextDate(){const d=new Date();while(![1,3,5].includes(d.getDay())||S.sessions.some(s=>s.date===day(d)))d.setDate(d.getDate()+1);return d.toDateString().slice(0,10)}
function streak(){let n=0,t=Date.now();for(const s of [...S.sessions].reverse()){if(t-s.ts>4.5*864e5)break;n++;t=s.ts}return n}
const names=()=>[...new Set([...S.plan.flatMap(w=>w.ex),...S.sessions.flatMap(s=>s.ex)].map(e=>e.name))];
const total=s=>s.ex.reduce((t,e)=>t+volume(e),0);
const line=e=>done(e).map(s=>`${s.w}×${s.r}`).join(', ');
const V={
home(){const l=S.sessions.at(-1),week=new Date();week.setDate(week.getDate()-(week.getDay()+6)%7);const w=S.sessions.filter(s=>s.date>=day(week)).length,p=S.protein[day()]||0;
 return`<h1>${esc(S.plan[S.next%S.plan.length].name)}</h1><p>Next session: ${nextDate()}</p>
 <button class="go" data-a="start">${S.active?'Resume workout':'Start workout'}</button>${S.active?'':'<button data-a="skip">Skip this workout</button>'}
 <p>Last: ${l?esc(l.name)+' on '+l.date:'none yet'}</p>
 <div class="grid">${[[S.sessions.filter(s=>s.date.slice(0,7)===day().slice(0,7)).length,'this month'],[streak(),'session streak'],[Math.round(S.sessions.reduce((t,s)=>t+total(s),0)),'kg total volume'],[w+'/3','this week']].map(x=>`<div><b>${x[0]}</b>${x[1]}</div>`).join('')}</div><progress max="3" value="${w}"></progress>
 <h2>Protein ${p} / ${S.profile.protein} g</h2><progress max="${S.profile.protein}" value="${p}"></progress><button data-a="protein" data-n="20">Add 20 g</button><button data-a="protein" data-n="40">Add 40 g</button><button data-a="protein" data-n="-20">Remove 20 g</button>
 <h2>Volume per workout</h2>${chart(S.sessions.map(total))}
 <h2>Records</h2>${names().map(n=>{const h=history(S.sessions,n);return h.length?`<p>${esc(n)}: <strong>${Math.max(...h.map(heaviest))} kg</strong></p>`:''}).join('')||'<p>Finish a workout to set your first records.</p>'}`},
work(){const a=S.active;if(!a)return'<p>No workout in progress. Start one from Home.</p>';
 return`<h1>${esc(a.name)}</h1>`+a.ex.map((e,i)=>{const p=history(S.sessions,e.name).at(-1),o=p?done(p):[];
 return`<section><h2>${esc(e.name)}</h2><p>${e.target} sets, ${e.min}–${e.max} reps${p?'<br>Last: '+line(p):''}</p>${p?`<p class="tip">${advice(p)}</p>`:''}
 ${e.sets.map((s,j)=>{const q=o[j]||o.at(-1)||{w:'',r:''},c=s.done&&o[j]?Math.sign(s.w-q.w||s.r-q.r):0;return`<div class="set c${c}">${j+1}<input inputmode="decimal" aria-label="kg" data-f="${i},${j},w" value="${s.w??''}" placeholder="${q.w} kg"><input inputmode="numeric" aria-label="reps" data-f="${i},${j},r" value="${s.r??''}" placeholder="${q.r} reps"><button data-a="tick" data-i="${i}" data-j="${j}" aria-pressed="${s.done}">✓</button></div>`}).join('')}
 <button data-a="add" data-i="${i}">Add set</button><button data-a="less" data-i="${i}">Remove set</button><label><input type="checkbox" data-f="${i},good" ${e.good?'checked':''}> Good technique</label><input data-f="${i},note" placeholder="Notes" value="${esc(e.note||'')}">${done(e).length?`<p>Volume ${volume(e)} kg. ${advice(e)}</p>`:''}</section>`}).join('')+'<button class="go" data-a="finish">Finish workout</button><button data-a="discard">Discard</button>'},
hist(){const n=pick||names()[0],h=history(S.sessions,n);
 return`<h1>History</h1><select data-f="pick">${names().map(x=>`<option ${x===n?'selected':''}>${esc(x)}</option>`).join('')}</select>${chart(h.map(heaviest))}${h.length?`<p>Personal best: ${Math.max(...h.map(heaviest))} kg. Best volume: ${Math.max(...h.map(volume))} kg.</p>`:''}
 ${h.map((e,i)=>`<p class="c${i?compare(e,h[i-1]):0}">${e.date}: ${line(e)}<br>Volume ${volume(e)} kg${i?', '+['down','no change','up'][compare(e,h[i-1])+1]:''}${e.note?'<br>'+esc(e.note):''}</p>`).reverse().join('')}
 <h2>Past workouts</h2>${[...S.sessions].reverse().map(s=>`<details><summary>${s.date} ${esc(s.name)}</summary>${s.ex.map(e=>`<p>${esc(e.name)}: ${line(e)}</p>`).join('')}</details>`).join('')}`},
body(){return'<h1>Body</h1>'+['Weight kg','Chest cm','Upper arm cm','Waist cm','Shoulders cm'].map(k=>`<h2>${k}</h2><input inputmode="decimal" data-m="${k}" placeholder="New value">${chart(S.body.filter(b=>b.k===k).map(b=>b.v))}${S.body.filter(b=>b.k===k).slice(-5).reverse().map(b=>`<p>${b.date}: ${b.v}</p>`).join('')}`).join('')+'<button class="go" data-a="measure">Save measurements</button>'},
more(){return`<h1>Plan and data</h1><p>One exercise per line: name | sets | min reps | max reps | rest seconds | kg step. Reorder, add or delete lines. Past workouts stay as recorded.</p>
 ${S.plan.map((w,i)=>`<input id="n${i}" value="${esc(w.name)}"><textarea id="p${i}" rows="6">${w.ex.map(e=>esc([e.name,e.sets,e.min,e.max,e.rest,e.step].join(' | '))).join('\n')}</textarea>`).join('')}
 <button class="go" data-a="plan">Save plan</button><button data-a="custom">Add workout</button><button data-a="reset">Restore original plan</button>
 <h2>Backup</h2><button data-a="json">Export backup</button><button data-a="csv">Export CSV</button><label>Import backup <input type="file" accept=".json" data-f="file"></label>`}};
function render(){$('#main').innerHTML=V[view]();document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===view))}
function rest(s){end=Date.now()+s*1000;clearInterval(timer);const f=()=>{const l=Math.ceil((end-Date.now())/1000);$('#rest').hidden=false;$('#time').textContent=l>0?`Rest ${l}s`:'Go';if(l<=0){clearInterval(timer);navigator.vibrate?.(300)}};f();timer=setInterval(f,250)}
function download(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text]));a.download=name;a.click()}
const A={
start(){if(!S.active){const w=S.plan[S.next%S.plan.length];S.active={name:w.name,ex:w.ex.map(e=>({...e,target:e.sets,good:true,note:'',sets:Array.from({length:e.sets},()=>({done:false}))}))}}view='work'},
skip(){S.next=(S.next+1)%S.plan.length},
protein(b){S.protein[day()]=Math.max(0,(S.protein[day()]||0)+ +b.dataset.n)},
tick({dataset:{i,j}}){const e=S.active.ex[i],s=e.sets[j];if(s.done){s.done=false;return}const p=history(S.sessions,e.name).at(-1),q=p&&(done(p)[j]||done(p).at(-1));s.w??=q?.w;s.r??=q?.r;if(s.w==null||!(s.r>0))return alert('Enter weight and reps first.');s.done=true;s.at=Date.now();rest(e.rest)},
add({dataset:{i}}){S.active.ex[i].sets.push({done:false})},
less({dataset:{i}}){const s=S.active.ex[i].sets;if(!s.at(-1)?.done)s.pop()},
finish(){const a=S.active;if(!a.ex.some(e=>done(e).length))return alert('Tick at least one set first.');S.sessions.push({...a,date:day(),ts:Date.now()});S.active=null;S.next=(S.next+1)%S.plan.length;view='home'},
discard(){if(confirm('Discard this workout?')){S.active=null;view='home'}},
measure(){document.querySelectorAll('[data-m]').forEach(x=>{const v=parseFloat(x.value.replace(',','.'));if(v>0)S.body.push({k:x.dataset.m,v,date:day()})})},
plan(){const p=S.plan.map((w,i)=>({name:$('#n'+i).value.trim(),ex:$('#p'+i).value.split('\n').filter(l=>l.trim()).map(l=>{const[n,...v]=l.split('|').map(x=>x.trim()),[sets,min,max,r,step]=v.map(Number);if(!n||!(sets>0&&sets<21&&min>0&&max>=min&&r>0&&step>0))throw Error('Check this line: '+l);return E(n,sets,min,max,r,step)})})).filter(w=>w.ex.length);if(!p.length)throw Error('Keep at least one workout.');S.plan=p;alert('Plan saved')},
custom(){S.plan.push({name:'Custom workout',ex:[E('New exercise',3,8,12)]})},
reset(){if(confirm('Restore the original plan? History is kept.'))S.plan=structuredClone(TEMPLATE),S.next=0},
json(){download(`lift-backup-${day()}.json`,JSON.stringify(S))},
csv(){const q=x=>`"${String(x).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')}"`;download('lift-history.csv',['date,workout,exercise,set,kg,reps,volume,notes',...S.sessions.flatMap(s=>s.ex.flatMap(e=>done(e).map((t,i)=>[s.date,s.name,e.name,i+1,t.w,t.r,t.w*t.r,e.note].map(q).join(','))))].join('\n'))}};
document.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.v){view=b.dataset.v;return render()}if(b.dataset.t){return b.dataset.t==='0'?(clearInterval(timer),$('#rest').hidden=true):rest(Math.max(0,(end-Date.now())/1000)+ +b.dataset.t)}try{A[b.dataset.a](b);save();render()}catch(e){alert(e.message)}};
document.addEventListener('input',({target:t})=>{const f=t.dataset.f;if(!f||f==='pick'||f==='file')return;const[i,j,k]=f.split(','),e=S.active.ex[i];if(k){const v=parseFloat(t.value.replace(',','.'));e.sets[j][k]=v>=0?v:undefined;e.sets[j].done=false;t.parentNode.querySelector('button').setAttribute('aria-pressed',false)}else if(j==='good')e.good=t.checked;else e.note=t.value;save()});
document.addEventListener('change',async({target:t})=>{if(t.dataset.f==='pick'){pick=t.value;render()}if(t.dataset.f==='file'&&t.files[0])try{const d=JSON.parse(await t.files[0].text());if(d.version!==1||!d.profile||!d.protein||![d.plan,d.sessions,d.body].every(Array.isArray)||!d.plan.length||!d.sessions.every(s=>Array.isArray(s.ex)))throw 0;if(confirm('Replace all data on this device with this backup?')){S=d;save();render()}}catch(e){alert('That is not a valid backup. Nothing was changed.')}});
boot();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
