const E=(name,sets,min,max,rest=60,step=2)=>({name,sets,min,max,rest,step});
const TEMPLATE=[
{name:'Workout A',ex:[E('Incline dumbbell chest press',3,8,12,90),E('Machine chest press',2,8,12,90,5),E('Shoulder press',2,8,12,90),E('Dumbbell lateral raises',2,12,15,60,1),E('Triceps cable pushdown',2,10,12,60,2.5)]},
{name:'Workout B',ex:[E('Lat pulldown',3,8,12,90,5),E('Chest-supported row',2,8,12,90,2.5),E('Leg press',3,10,12,90,10),E('Romanian deadlift',2,8,10,90,5),E('Dumbbell biceps curls',3,10,12)]},
{name:'Workout C',ex:[E('Flat dumbbell chest press',3,8,12,90),E('Cable chest fly',2,12,15,60,2.5),E('Dumbbell lateral raises',3,12,15,60,1),E('Hammer curls',2,10,12),E('Overhead cable triceps extension',2,10,12,60,2.5)]}];
const done=e=>e.sets.filter(s=>s.done);
const volume=e=>done(e).reduce((t,s)=>t+s.w*s.r,0);
const heaviest=e=>Math.max(0,...done(e).map(s=>s.w));
const history=(ss,n)=>ss.flatMap(s=>s.ex.filter(e=>e.name===n&&done(e).length).map(e=>({...e,date:s.date})));
/* 1 better, 0 same, -1 worse: weight first, then total reps */
function compare(a,b){const reps=e=>done(e).reduce((t,s)=>t+s.r,0);return Math.sign(heaviest(a)-heaviest(b)||reps(a)-reps(b))}
function advice(e){const d=done(e);if(!d.length)return'';
 const full=d.length>=e.target&&e.good&&d.every(s=>s.r>=e.max&&s.w===heaviest(e));
 return full?`Try ${heaviest(e)+e.step} kg next time, if your gym has that increment.`:`Stay at ${heaviest(e)} kg and aim for ${e.max} reps.`}
if(typeof module!=='undefined')module.exports={TEMPLATE,volume,heaviest,history,compare,advice};
