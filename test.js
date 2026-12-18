const assert=require('node:assert/strict');const {defaults,apply}=require('./lib/store');process.env.ADMIN_PIN='test';const s=defaults();const p=s.groups[0].players[0].id;let log={action:'log',log:{person:p,date:'2026-12-14',activity:'Throwing',minutes:30}};assert.throws(()=>apply(s,log,'2026-12-13'));apply(s,log,'2026-12-14');assert.equal(s.logs.length,1);assert.throws(()=>apply(s,log,'2026-12-14'));apply(s,{...log,replace:true},'2026-12-15');assert.equal(s.logs.length,1);assert.throws(()=>apply(s,{...log,log:{...log.log,date:'2027-01-11'}},'2027-01-11'));let groups=structuredClone(s.groups);groups[0].name='Test';apply(s,{action:'settings',pin:'test',groups},'2026-12-14');assert.equal(s.groups[0].name,'Test');groups[0].players.pop();assert.throws(()=>apply(s,{action:'settings',pin:'test',groups},'2026-12-14'));assert.throws(()=>apply(s,{action:'clear',pin:'test'},'2026-12-14'));assert.throws(()=>apply(s,{action:'settings',pin:'bad',groups},'2026-12-13'));console.log('Backend validation checks passed.');

const photo='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAIAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDraKKK/KD7Q//Z';
const photoState=defaults();const photoLog={action:'log',log:{person:p,date:'2026-12-14',activity:'Throwing',minutes:30},photoMode:'replace',photo};
apply(photoState,photoLog,'2026-12-14');let photoId=photoState.logs[0].photoId;assert.match(photoId,/^[a-f0-9-]{36}$/);assert.equal(photoState.logs[0].photo,undefined);
apply(photoState,{...photoLog,photoMode:'keep',replace:true},'2026-12-14');assert.equal(photoState.logs[0].photoId,photoId);
assert.throws(()=>apply(photoState,{...photoLog,replace:true,photo:'data:image/jpeg;base64,AAAA'},'2026-12-14'));
assert.throws(()=>apply(photoState,{...photoLog,replace:true,photo:'data:image/jpeg;base64,'+'A'.repeat(250001)},'2026-12-14'));
apply(photoState,{...photoLog,replace:true},'2026-12-14');assert.notEqual(photoState.logs[0].photoId,photoId);
apply(photoState,{...photoLog,photoMode:'remove',replace:true},'2026-12-14');assert.equal(photoState.logs[0].photoId,undefined);assert.equal(photoState.logs.length,1);
apply(photoState,{action:'delete',person:p,date:'2026-12-14'},'2026-12-14');assert.equal(photoState.logs.length,0);console.log('Photo validation and edit/remove checks passed.');

const {verifyAdmin}=require('./lib/store');assert.doesNotThrow(()=>verifyAdmin('test'));assert.throws(()=>verifyAdmin('wrong'),e=>e.status===403);console.log('PIN verification checks passed.');

// New labels and legacy labels remain valid for existing records.
for(const activity of ['Sprints/Track Workout','Running','Biking','Swimming','Non-Frisbee Sports','Agility/Plyometrics','Pilates','League/Pickup','Yoga/Stretching','Running / Jogging','Pilates / Barre','Hot Yoga']){const x=defaults();apply(x,{action:'log',log:{person:p,date:'2026-12-14',activity,minutes:30}},'2026-12-14');assert.equal(x.logs[0].activity,activity);}
console.log('New and legacy activity checks passed.');

// Photo metadata: existing IDs survive edits, optional captions can be cleared.
const metaState=defaults();const withMeta={...photoLog,photoCategory:'frisbee',photoCaption:'  Throws at the park!  '};
apply(metaState,withMeta,'2026-12-14');const mid=metaState.logs[0].photoId;assert.equal(metaState.logs[0].photoCaption,'Throws at the park!');assert.equal(metaState.logs[0].photoCategory,'frisbee');
apply(metaState,{...photoLog,photoMode:'keep',replace:true},'2026-12-14');assert.equal(metaState.logs[0].photoCaption,'Throws at the park!');assert.equal(metaState.logs[0].photoId,mid);
apply(metaState,{...withMeta,photoMode:'keep',replace:true,photoCategory:'bad'},'2026-12-14');assert.equal(metaState.logs[0].photoCategory,'frisbee');assert.throws(()=>apply(metaState,{...withMeta,replace:true,photoCaption:'a'.repeat(301)},'2026-12-14'));
apply(metaState,{...withMeta,photoMode:'keep',replace:true,photoCaption:'',photoCategory:'other'},'2026-12-14');assert.equal(metaState.logs[0].photoCaption,undefined);assert.equal(metaState.logs[0].photoCategory,'frisbee');assert.equal(metaState.logs[0].photoId,mid);
apply(metaState,{...photoLog,log:{...photoLog.log,activity:'Running'},originalActivity:'Throwing',photoMode:'keep',replace:true,photoCaption:'New caption'},'2026-12-14');assert.equal(metaState.logs[0].photoCategory,'cardio');assert.equal(metaState.logs[0].photoId,mid);assert.equal(metaState.logs[0].photoCaption,'New caption');
apply(metaState,{...photoLog,originalActivity:'Running',photoMode:'remove',replace:true},'2026-12-14');assert.equal(metaState.logs[0].photoCategory,undefined);assert.equal(metaState.logs[0].photoCaption,undefined);assert.equal(metaState.logs[0].photoId,undefined);
console.log('Photo category and caption tests passed.');

// Every current and historical activity maps to a valid category.
for(const [category,activities] of Object.entries({hi:['Sprints/Track Workout','Sprints / Track Workout','HIIT Workout','Crossfit'],cardio:['Running','Running / Jogging','Biking','Biking / Cycling','Swimming','Swim'],movement:['Non-Frisbee Sports','Hiking','Disc Golf','Dance / Aerobics','Tennis / Pickleball','Hot Yoga'],strength:['Weightlifting','Agility/Plyometrics','Agility / Plyometrics','Climbing','Pilates','Pilates / Barre','PT'],frisbee:['Throwing','League/Pickup','League / Pickup','Goalty'],recovery:['Yoga/Stretching','Yoga / Stretching','Rolling','Walking'],rest:['Rest']})){for(const activity of activities){const x=defaults();apply(x,{...photoLog,log:{...photoLog.log,activity},photoCategory:'other'},'2026-12-14');assert.equal(x.logs[0].photoCategory,category);}}console.log('Automatic category mapping checks passed.');

// Shorter workout minimum: 15 minutes across all active categories, rest exempt.
for (const activity of ['Throwing','Running','Weightlifting','Sprints/Track Workout','Non-Frisbee Sports','Walking','League/Pickup','Running / Jogging']) {
  const entry=minutes=>({action:'log',log:{person:p,date:'2026-12-14',activity,minutes}});
  for (const minutes of [0,14,14.5,15.5,1441]) assert.throws(()=>apply(defaults(),entry(minutes),'2026-12-14'),/15–1440/);
  for (const minutes of [15,20,30,60,1440]) {const x=defaults();apply(x,entry(minutes),'2026-12-14');assert.equal(x.logs[0].minutes,minutes);}
}
const shortRest=defaults();apply(shortRest,{action:'log',log:{person:p,date:'2026-12-14',activity:'Rest',minutes:0}},'2026-12-14');assert.equal(shortRest.logs[0].minutes,0);
console.log('15-minute minimum and rest exemption checks passed.');

// Two independent daily slots. Explicit edit can move an entry if its destination is empty.
const dual=defaults(), entry=(activity,date='2026-12-14')=>({action:'log',log:{person:p,date,activity,minutes:15}});
apply(dual,{...photoLog,photoCaption:'Throw photo'},'2026-12-14');const throwId=dual.logs[0].photoId;
apply(dual,{...entry('Running'),photoMode:'replace',photo,photoCaption:'Run photo'},'2026-12-14');const runId=dual.logs.find(l=>l.activity==='Running').photoId;
assert.equal(dual.logs.length,2);assert.notEqual(throwId,runId);
assert.throws(()=>apply(dual,entry('Weightlifting'),'2026-12-14'),/already exists/);
assert.throws(()=>apply(dual,entry('Rest'),'2026-12-14'),/rest cannot/);
assert.throws(()=>apply(dual,{...entry('Throwing'),replace:true,originalActivity:'Running'},'2026-12-14'),/Only one/);
assert.throws(()=>apply(dual,{action:'delete',person:p,date:'2026-12-14'},'2026-12-14'),/specific workout/);
apply(dual,{...entry('Weightlifting'),originalActivity:'Running',replace:true,photoMode:'keep'},'2026-12-14');assert.equal(dual.logs.find(l=>l.activity==='Weightlifting').photoId,runId);assert.equal(dual.logs.find(l=>l.activity==='Throwing').photoId,throwId);
apply(dual,{action:'delete',person:p,date:'2026-12-14',activity:'Weightlifting'},'2026-12-14');assert.equal(dual.logs.length,1);assert.equal(dual.logs[0].photoId,throwId);
apply(dual,entry('Rest','2026-12-15'),'2026-12-15');apply(dual,{...entry('Throwing','2026-12-15'),replace:true},'2026-12-15');assert.equal(dual.logs.filter(l=>l.date==='2026-12-15').length,1);assert.equal(dual.logs.find(l=>l.date==='2026-12-15').activity,'Throwing');
console.log('Two-workout validation, independent photos, edits and deletes passed.');

// Test actual browser scoring function, not a duplicate implementation.
const fs=require('node:fs'),vm=require('node:vm');const script=fs.readFileSync('public/index.html','utf8').split('<script>')[1].split('</script>')[0];
const prefix=script.slice(0,script.indexOf('async function init()'));const context=vm.createContext({location:{protocol:'file:'},console});vm.runInContext(prefix,context);
const logs=[];for(let d=14;d<=20;d++){logs.push({person:p,date:`2026-12-${d}`,activity:'Throwing',minutes:15});if(d<=17)logs.push({person:p,date:`2026-12-${d}`,activity:d%2===0?'Running':'Weightlifting',minutes:15});}
const score=arr=>{context.input=arr;return vm.runInContext('scored(input)',context)};
assert.equal(score(logs).reduce((n,l)=>n+l.points,0),11);
assert.equal(score(logs.filter(l=>l.activity==='Throwing')).reduce((n,l)=>n+l.points,0),7);
assert.equal(score(logs.filter(l=>l.date==='2026-12-14')).reduce((n,l)=>n+l.points,0),2);
assert.equal(score([entry('Running').log,entry('Weightlifting').log]).reduce((n,l)=>n+l.points,0),1);
assert.equal(score([entry('Throwing').log,entry('Rest').log]).reduce((n,l)=>n+l.points,0),1);
assert.equal(score([...logs,...logs.map(l=>({...l,date:l.date.replace(/-(\d+)$/,(_,d)=>'-'+(Number(d)+7))}))]).reduce((n,l)=>n+l.points,0),22);
console.log('Frontend weekly, daily, rest and multiweek scoring checks passed.');

// Flexible challenge scoring: 14 per week and 28 per person overall.
const dates=Array.from({length:28},(_,i)=>new Date(Date.UTC(2026,11,14+i)).toISOString().slice(0,10));
const otherActivities=['Running','Weightlifting','Hiking','Sprints/Track Workout','Running','Weightlifting','Hiking'];
const full=dates.flatMap((date,i)=>[{person:p,date,activity:'Throwing',minutes:15},{person:p,date,activity:otherActivities[i%7],minutes:15}]);
const sum=arr=>arr.reduce((n,l)=>n+l.points,0);
assert.equal(sum(score(full.slice(0,14))),14);
assert.equal(sum(score(full)),28);
assert.equal(sum(score([...full].reverse())),28);
assert.equal(sum(score(full).filter(l=>l.date>='2026-12-28')),0);
assert.equal(sum(score(full.filter(l=>l.activity==='Throwing'))),28);
const p2='p0-1';
assert.equal(sum(score([...full,...full.map(l=>({...l,person:p2}))])),56);
// Busy first week, then make up points later.
const flexible=full.filter(l=>l.date>='2026-12-21'||(l.date==='2026-12-14'&&l.activity==='Throwing'));
assert.equal(sum(score(flexible)),28);
assert.equal(sum(score(flexible).filter(l=>l.date>='2027-01-04')),0+0); // cap reached during week 3

context.fullLogs=full;vm.runInContext("state=defaults(); state.logs=fullLogs; today=()=> '2027-01-10'",context);
context.personId=p;
assert.equal(vm.runInContext("points(personId,null)",context),28);
assert.deepEqual(Array.from(vm.runInContext("[START,addDays(START,7),addDays(START,14),LAST].map(w=>points(personId,w))",context)),[14,14,0,0]);
assert.equal(vm.runInContext("scoredFor(personId,LAST).reduce((s,l)=>s+l.points,0)",context),0);
// Removing earlier credit makes later workouts eligible again.
assert.equal(sum(score(full.slice(14)).filter(l=>l.date>='2026-12-28')),14);
console.log('14-point weekly cap, 28-point overall cap, catch-up, per-player and weekly-view tests passed.');

// Multi-photo workouts: legacy entries, selective edits, caps, captions and ownership.
const multi=defaults();apply(multi,photoLog,'2026-12-14');const legacyId=multi.logs[0].photoId;delete multi.logs[0].photoIds;
const multiAction={...photoLog,replace:true,photoItems:[{id:legacyId},...Array.from({length:4},()=>({data:photo}))],photoCaption:'Five pictures'};
apply(multi,multiAction,'2026-12-14');const five=multi.logs[0].photoIds.slice();assert.equal(five.length,5);assert.equal(five[0],legacyId);assert.equal(new Set(five).size,5);assert.equal(multi.logs[0].photoCaption,'Five pictures');
assert.throws(()=>apply(multi,{...multiAction,photoItems:[...multiAction.photoItems,{data:photo}]},'2026-12-14'),/up to 5/);
assert.throws(()=>apply(multi,{...multiAction,photoItems:[{id:legacyId},{id:legacyId}]},'2026-12-14'),/Duplicate/);
assert.throws(()=>apply(multi,{...multiAction,photoItems:[{id:runId}]},'2026-12-14'),/does not belong/);
assert.throws(()=>apply(multi,{...multiAction,photoItems:[{data:'invalid'}]},'2026-12-14'),/Invalid photo/);
apply(multi,{...multiAction,photoItems:undefined,photoMode:'keep'},'2026-12-14');assert.deepEqual(multi.logs[0].photoIds,five);
apply(multi,{...multiAction,photoItems:[{id:five[1]},{id:five[3]},{data:photo}],photoCaption:undefined},'2026-12-14');assert.equal(multi.logs[0].photoIds.length,3);assert.deepEqual(multi.logs[0].photoIds.slice(0,2),[five[1],five[3]]);assert.equal(multi.logs[0].photoId,five[1]);assert.equal(multi.logs[0].photoCaption,'Five pictures');
assert.equal(sum(score(multi.logs)),1);
apply(multi,{...multiAction,photoItems:[]},'2026-12-14');assert.equal(multi.logs[0].photoIds,undefined);assert.equal(multi.logs[0].photoId,undefined);assert.equal(multi.logs[0].photoCaption,undefined);
console.log('Five-photo cap, legacy compatibility, ownership, selective retention, removal, caption and scoring tests passed.');

// PT belongs to Strength Focused even for previously saved workouts.
// Legacy photo category metadata is ignored for display/scoring.
const ptDates=dates.slice(0,7);
const ptWeekActivities=['PT','Weightlifting','Hiking','Running','Walking','Biking','Pilates'];
const ptWeek=ptDates.flatMap((date,i)=>[
  {person:p,date,activity:'Throwing',minutes:15},
  {person:p,date,activity:ptWeekActivities[i],minutes:15}
]);
assert.equal(sum(score(ptWeek)),14); // seven throws + seven different-day activities
const ptRestWeek=ptWeek.filter(l=>l.date!==ptDates[6]).concat({person:p,date:ptDates[6],activity:'Rest',minutes:0});
assert.equal(sum(score(ptRestWeek)),13); // a rest day replaces both active slots
const savedPt={person:p,date:ptDates[0],activity:'PT',minutes:70,photoId:legacyId,photoIds:[legacyId],photoCategory:'recovery',photoCaption:'Existing PT photo'};
context.savedPt=savedPt;
assert.equal(vm.runInContext("catOf('PT').id",context),'strength');
assert.equal(vm.runInContext("photoCategory(savedPt).id",context),'strength');
const mixed=[
 savedPt,
 {person:p,date:ptDates[1],activity:'Weightlifting',minutes:30},
 {person:p,date:ptDates[2],activity:'PT',minutes:20},
 {person:p,date:ptDates[3],activity:'Walking',minutes:15},
 {person:p,date:ptDates[4],activity:'Climbing',minutes:30},
 {person:p,date:dates[7],activity:'PT',minutes:20}
];
const savedBefore=JSON.stringify(mixed);
assert.equal(vm.runInContext("catOf('PT').cap",context),3);
assert.deepEqual(Array.from(score(mixed),l=>l.points),[1,1,1,1,0,1]);
assert.equal(JSON.stringify(mixed),savedBefore);
const ptState=defaults();ptState.logs=[structuredClone(savedPt)];
apply(ptState,{action:'log',log:{person:p,date:savedPt.date,activity:'PT',minutes:75},replace:true,originalActivity:'PT',photoMode:'keep'},'2026-12-18');
assert.equal(ptState.logs[0].photoCategory,'strength');
assert.deepEqual(ptState.logs[0].photoIds,[legacyId]);
assert.equal(ptState.logs[0].photoCaption,'Existing PT photo');
console.log('PT reclassification, legacy photo preservation, shared strength cap, recovery availability, and 14-point week checks passed.');
