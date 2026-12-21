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
apply(metaState,{...photoLog,originalActivity:'Running',photoMode:'remove',replace:true},'2026-12-14');assert.equal(metaState.logs[0].photoCategory,undefined);assert.equal(metaState.logs[0].photoCaption,'New caption');assert.equal(metaState.logs[0].photoId,undefined);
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

// Different activities on the same date are independent; an explicit edit cannot overwrite another activity.
const dual=defaults(), entry=(activity,date='2026-12-14')=>({action:'log',log:{person:p,date,activity,minutes:15}});
apply(dual,{...photoLog,photoCaption:'Throw photo'},'2026-12-14');const throwId=dual.logs[0].photoId;
apply(dual,{...entry('Running'),photoMode:'replace',photo,photoCaption:'Run photo'},'2026-12-14');const runId=dual.logs.find(l=>l.activity==='Running').photoId;
assert.equal(dual.logs.length,2);assert.notEqual(throwId,runId);
apply(dual,{...entry('Weightlifting'),photoMode:'replace',photo,photoCaption:'Lift photo'},'2026-12-14');
const liftId=dual.logs.find(l=>l.activity==='Weightlifting').photoId;
assert.equal(dual.logs.length,3);
assert.notEqual(liftId,runId);assert.notEqual(liftId,throwId);
assert.throws(()=>apply(dual,entry('Running'),'2026-12-14'),/already exists/);
assert.throws(()=>apply(dual,entry('Running / Jogging'),'2026-12-14'),/already exists/);
assert.throws(()=>apply(dual,entry('Rest'),'2026-12-14'),/rest cannot/i);
assert.throws(()=>apply(dual,{...entry('Throwing'),replace:true,originalActivity:'Running'},'2026-12-14'),/already exists/);
assert.throws(()=>apply(dual,{...entry('Weightlifting'),replace:true,originalActivity:'Running'},'2026-12-14'),/already exists/);
assert.throws(()=>apply(dual,{...entry('Running'),replace:true,photoItems:[{id:liftId}]},'2026-12-14'),/does not belong/);
assert.equal(dual.logs.find(l=>l.activity==='Running').photoId,runId);
assert.equal(dual.logs.find(l=>l.activity==='Weightlifting').photoId,liftId);
assert.throws(()=>apply(dual,{action:'delete',person:p,date:'2026-12-14'},'2026-12-14'),/specific workout/);
apply(dual,{...entry('Biking'),originalActivity:'Running',replace:true,photoMode:'keep'},'2026-12-14');
assert.equal(dual.logs.find(l=>l.activity==='Biking').photoId,runId);
assert.equal(dual.logs.find(l=>l.activity==='Throwing').photoId,throwId);
assert.equal(dual.logs.find(l=>l.activity==='Weightlifting').photoId,liftId);
apply(dual,{action:'delete',person:p,date:'2026-12-14',activity:'Weightlifting'},'2026-12-14');
assert.equal(dual.logs.length,2);
assert.equal(dual.logs.find(l=>l.activity==='Throwing').photoId,throwId);
assert.equal(dual.logs.find(l=>l.activity==='Biking').photoId,runId);
apply(dual,entry('Rest','2026-12-15'),'2026-12-15');apply(dual,{...entry('Throwing','2026-12-15'),replace:true},'2026-12-15');assert.equal(dual.logs.filter(l=>l.date==='2026-12-15').length,1);assert.equal(dual.logs.find(l=>l.date==='2026-12-15').activity,'Throwing');
console.log('Multi-workout validation, independent photos, duplicate prevention, edits and deletes passed.');

// Test actual browser scoring function, not a duplicate implementation.
const fs=require('node:fs'),vm=require('node:vm');const script=fs.readFileSync('public/index.html','utf8').split('<script>')[1].split('</script>')[0];
const prefix=script.slice(0,script.indexOf('async function init()'));const context=vm.createContext({location:{protocol:'file:'},console});vm.runInContext(prefix,context);
const logs=[];for(let d=14;d<=20;d++){logs.push({person:p,date:`2026-12-${d}`,activity:'Throwing',minutes:15});if(d<=17)logs.push({person:p,date:`2026-12-${d}`,activity:d%2===0?'Running':'Weightlifting',minutes:15});}
const score=arr=>{context.input=arr;return vm.runInContext('scored(input)',context)};
assert.equal(score(logs).reduce((n,l)=>n+l.points,0),11);
assert.equal(score(logs.filter(l=>l.activity==='Throwing')).reduce((n,l)=>n+l.points,0),7);
assert.equal(score(logs.filter(l=>l.date==='2026-12-14')).reduce((n,l)=>n+l.points,0),2);
assert.equal(score([entry('Running').log,entry('Weightlifting').log]).reduce((n,l)=>n+l.points,0),2);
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
apply(multi,{...multiAction,photoItems:[]},'2026-12-14');assert.equal(multi.logs[0].photoIds,undefined);assert.equal(multi.logs[0].photoId,undefined);assert.equal(multi.logs[0].photoCaption,'Five pictures');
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

// Extra daily activities stay logged, but cannot exceed the daily points cap.
const dailyFixture=defaults();
for(const activity of ['Running','Weightlifting','PT','Hiking','Throwing'])apply(dailyFixture,entry(activity),'2026-12-14');
assert.equal(dailyFixture.logs.length,5);
const dailyBefore=JSON.stringify(dailyFixture);
const dailyScore=score(dailyFixture.logs);
assert.equal(sum(dailyScore),2);
assert.equal(dailyScore.find(l=>l.activity==='Throwing').points,1);
assert.equal(dailyScore.find(l=>l.activity==='Running').points,1);
assert.equal(dailyScore.find(l=>l.activity==='Weightlifting').points,0);
assert.equal(sum(score(dailyFixture.logs.filter(l=>l.activity!=='Throwing'))),2);
assert.equal(sum(score([entry('Running').log,entry('Running / Jogging').log,entry('Running').log])),1);
assert.equal(JSON.stringify(dailyFixture),dailyBefore);
const restFixture=defaults();
apply(restFixture,entry('Rest'),'2026-12-14');
apply(restFixture,{...entry('PT'),replace:true},'2026-12-14');
apply(restFixture,entry('Walking'),'2026-12-14');
assert.equal(restFixture.logs.length,2);
assert.throws(()=>apply(restFixture,{...entry('Rest'),replace:true},'2026-12-14'),/Rest cannot/);
assert.equal(sum(score(restFixture.logs)),2);
// When an earlier activity is over its category cap, the next eligible one
// earns credit, still limited to two per day.
const crowded=[entry('Running',dates[0]).log,entry('Biking',dates[1]).log,entry('Running',dates[2]).log,entry('PT',dates[2]).log,entry('Hiking',dates[2]).log,entry('Walking',dates[2]).log];
const crowdedScores=score(crowded).filter(l=>l.date===dates[2]);
assert.deepEqual(Array.from(crowdedScores,l=>l.points),[0,1,1,0]);
// Four weeks of non-throwing activity can also satisfy 14/week but never exceed 28 overall.
// Use a week with valid categories and 14 distinct eligible activities across seven days:
const noThrowWeek=[['Running','Weightlifting'],['PT','Hiking'],['Biking','Pilates'],['Non-Frisbee Sports','Walking'],['Sprints/Track Workout','League/Pickup'],['HIIT Workout','League/Pickup'],['Goalty','League/Pickup']];
const noThrowLogs=dates.flatMap((date,i)=>noThrowWeek[i%7].map(activity=>({person:p,date,activity,minutes:15})));
assert.equal(sum(score(noThrowLogs.slice(0,14))),14);
assert.equal(sum(score(noThrowLogs)),28);
console.log('Multi-activity scoring, two/day without throwing, throwing priority, aliases, automatic cap eligibility and 14/28 limits passed.');

// Exercise the actual frontend's workout form and API payload with synthetic state.
// Test-only DOM and fetch adapter; never calls a production database.
async function testWorkoutForm(){
  const elements=new Map();
  const element=id=>{
    if(!elements.has(id)){
      elements.set(id,{value:'',dataset:{},innerHTML:'',textContent:'',disabled:false,classList:{toggle(){},add(){},remove(){}},querySelectorAll(){return []},focus(){}});
    }
    return elements.get(id);
  };
  const server=defaults();
  apply(server,{...entry('Running'),photoMode:'replace',photo,photoCaption:'Run photo'},'2026-12-19');
  apply(server,{...entry('Weightlifting'),photoMode:'replace',photo,photoCaption:'Lift photo'},'2026-12-19');
  const runPhoto=server.logs[0].photoId,liftPhoto=server.logs[1].photoId;
  const requests=[];
  const browser=vm.createContext({
    console,location:{protocol:'https:'},document:{getElementById:element,querySelectorAll(){return []},addEventListener(){}},
    window:{scrollTo(){}},setTimeout(){},clearTimeout(){},setInterval(){},confirm(){return true},
    fetch:async (url,options)=>{
      assert.equal(url,'/api/action');
      const request=JSON.parse(options.body);requests.push(request);
      try{return {ok:true,json:async()=>structuredClone(apply(server,request,'2026-12-19'))}}
      catch(e){return {ok:false,json:async()=>({error:e.message})}}
    }
  });
  browser.initialState=structuredClone(server);
  const execute=src=>vm.runInContext(src,browser);
  execute(script.replace(/init\(\);\s*$/,''));
  execute("state=initialState;shared=true;selectedPerson='p0-0';today=()=> '2026-12-19';tab='log';render=()=>preview()");
  element('date').value='2026-12-14';element('duration').value='30';
  element('activity').value='Running';execute('preview()');
  assert.equal(element('submit-workout').textContent,'Save changes');
  assert.equal(execute('draftPhotos[0].id'),runPhoto);
  element('activity').value='Weightlifting';execute('preview()');
  assert.equal(execute('draftPhotos[0].id'),liftPhoto);
  element('activity').value='Hiking';execute('preview()');
  assert.equal(execute('draftPhotos.length'),0);
  assert.equal(element('submit-workout').textContent,'Save workout');
  assert.equal(element('submit-workout').disabled,false);
  assert.match(element('preview').textContent,/0 points for this activity/);
  execute("draftPhotos=[{data:"+JSON.stringify(photo)+"}]; $('photo-caption').value='Hike photo'");
  await execute("$('workout').onsubmit({preventDefault(){}})");
  assert.equal(requests.length,1);assert.equal(requests[0].replace,false);
  assert.equal(server.logs.length,3);
  const hikePhoto=server.logs.find(l=>l.activity==='Hiking').photoId;
  assert.equal(server.logs.find(l=>l.activity==='Running').photoId,runPhoto);
  assert.equal(server.logs.find(l=>l.activity==='Weightlifting').photoId,liftPhoto);
  assert.equal(server.logs.find(l=>l.activity==='Hiking').photoCaption,'Hike photo');
  // Edit the running duration without moving or affecting the other activities.
  execute("tab='log';editTarget={person:'p0-0',date:'2026-12-14',activity:'Running'};resetPhotoDraft()");
  element('activity').value='Running';element('duration').value='50';execute('preview()');
  assert.equal(execute('draftPhotos[0].id'),runPhoto);
  await execute("$('workout').onsubmit({preventDefault(){}})");
  assert.equal(requests.length,2);assert.equal(requests[1].originalActivity,'Running');
  assert.equal(server.logs[0].minutes,50);
  assert.equal(server.logs[0].photoId,runPhoto);
  assert.equal(server.logs[1].photoId,liftPhoto);
  assert.equal(server.logs[2].photoId,hikePhoto);
  console.log('Workout-form preview, separate photo drafts, saving extra workouts, and safe edits passed.');
}
testWorkoutForm().catch(error=>{console.error(error);process.exitCode=1});

// Goal display is separate from the actual scoring maximums.
function testWeeklyGoalPresentation(){
 const elements=new Map();
 const get=id=>{
  if(!elements.has(id))elements.set(id,{value:'',innerHTML:'',textContent:'',dataset:{},classList:{toggle(){},add(){},remove(){}},querySelectorAll(){return []},focus(){}});
  return elements.get(id);
 };
 const display=vm.createContext({console,location:{protocol:'file:'},document:{getElementById:get,querySelectorAll(){return []},addEventListener(){}},window:{scrollTo(){}},setTimeout(){},clearTimeout(){},setInterval(){}});
 vm.runInContext(script.replace(/init\(\);\s*$/,''),display);
 const run=src=>vm.runInContext(src,display);
 assert.equal(run('WEEK_GOAL'),7);
 assert.equal(run('WEEK_MAX'),14);
 assert.equal(run('CHALLENGE_MAX'),28);
 const card=(n,total=n)=>run('weeklyGoalStat('+n+','+total+')');
 assert.match(card(0),/7 points to the weekly goal/);
 assert.match(card(6),/1 point to the weekly goal/);
 assert.match(card(7),/<b>7<\/b><span class="goal-denom">\/ 7 point goal/);
 assert.match(card(7),/Weekly goal reached!/);
 assert.match(card(7),/width:100%/);
 assert.match(card(7),/Weekly maximum: 14 points/);
 assert.match(card(10),/Ahead of goal!/);
 assert.match(card(10),/3 points above the weekly goal/);
 assert.match(card(14),/7 points above the weekly goal/);
 assert.match(card(0,28),/Challenge goal reached!/);
 assert.doesNotMatch(card(0,28),/7 points to the weekly goal/);
 // Build a real weekly leaderboard using unequal team sizes and actual logs.
 display.sampleDates=dates;
 display.sampleWeek=ptWeekActivities;
 run(`state=defaults(); today=()=> '2026-12-20';period='week';selectedWeek=START;
 for(const [i,g] of state.groups.entries()){
   const count=i===0?7:i===1?10:i===2?14:3;
   for(const p of g.players){for(let j=0;j<7;j++){
     const date=sampleDates[j];
     if(j<Math.min(7,count))state.logs.push({person:p.id,date,activity:'Throwing',minutes:15});
     if(j<count-7)state.logs.push({person:p.id,date,activity:sampleWeek[j],minutes:15});
   }}
 }
 selectedPerson=state.groups[0].players[0].id;personalWeek=START;renderBoard();renderProgress();`);
 const before=run('JSON.stringify(state)');
 assert.match(get('race-ticks').innerHTML,/left:50%">7 goal/);
 assert.match(get('race-lanes').innerHTML,/aria-valuenow="7.00"/);
 assert.match(get('race-lanes').innerHTML,/Goal met/);
 assert.match(get('race-lanes').innerHTML,/Ahead!/);
 assert.match(get('race-lanes').innerHTML,/class="race-goal-marker"/);
 assert.match(get('race-lanes').innerHTML,/aria-valuemax="14"/);
 assert.match(get('teams').innerHTML,/Weekly goal reached!/);
 assert.match(get('teams').innerHTML,/\+3.00 pts\/player above goal/);
 assert.match(get('personal-stats').innerHTML,/Weekly goal reached!/);
 assert.doesNotMatch(get('personal-stats').innerHTML,/<b>7\/14<\/b>/);
 // Switch to overall view and confirm it still runs from 0 to 28.
 run("period='all';renderBoard()");
 assert.match(get('race-lanes').innerHTML,/aria-valuemax="28"/);
 assert.doesNotMatch(get('race-lanes').innerHTML,/class="race-goal-marker"/);
 assert.doesNotMatch(get('race-ticks').innerHTML,/7 goal/);
 assert.match(get('race-goal').textContent,/Challenge goal: 28/);
 assert.equal(run('JSON.stringify(state)'),before);
 console.log('Weekly goal display, milestone and bonus labels, team averages, overall view and unchanged state passed.');
}
testWeeklyGoalPresentation();

// Gallery renders one post for each workout, including independent workouts on the
// same day. Test shared photo IDs, legacy photos, carousel controls and filters.
function testGalleryCarousel(){
 const elements=new Map(),cards=[],opened=[];
 const get=id=>{
  if(!elements.has(id))elements.set(id,{value:'all',innerHTML:'',textContent:'',dataset:{},classList:{toggle(){},add(){},remove(){}},querySelectorAll(){return []},focus(){}});
  return elements.get(id);
 };
 const id=i=>String(i).padStart(8,'0')+'-0000-4000-8000-000000000000';
 const grid=get('photo-grid');let writes=0,html='';
 Object.defineProperty(grid,'innerHTML',{get:()=>html,set:value=>{
   html=value;writes++;cards.length=0;
   for(const match of value.matchAll(/<article class="photo-card" data-post-index="(\d+)">([\s\S]*?)<\/article>/g)){
     const buttons=Array.from(match[2].matchAll(/data-photo-index="(\d+)"/g),b=>({dataset:{photoIndex:b[1]}}));
     const listeners={},track={clientWidth:320,scrollLeft:0,addEventListener:(type,fn)=>listeners[type]=fn,scrollTo({left}){this.scrollLeft=left;listeners.scroll()}};
     const prev={},next={},counter={};
     const nodes={'.photo-track':track,'.carousel-prev':prev,'.carousel-next':next,'.carousel-position':counter};
     cards.push({dataset:{postIndex:match[1]},buttons,track,prev,next,counter,listeners,querySelector:s=>buttons.length>1?nodes[s]:null,querySelectorAll:()=>buttons});
   }
 }});
 grid.querySelectorAll=()=>cards;
 const display=vm.createContext({console,location:{protocol:'file:'},document:{getElementById:get,querySelectorAll(){return []},addEventListener(){}},window:{scrollTo(){}},setTimeout(){},clearTimeout(){},setInterval(){},capture:(l,i)=>opened.push([l.activity,i])});
 vm.runInContext(script.replace(/init\(\);\s*$/,''),display);
 const run=src=>vm.runInContext(src,display);
 display.fixtures=[
  {person:'p0-0',date:'2026-12-18',activity:'Hiking',minutes:120,photoIds:[id(1),id(2),id(3)],photoCaption:'Hike caption <safe>'},
  {person:'p0-0',date:'2026-12-18',activity:'Throwing',minutes:15,photoId:id(4),photoCaption:'Throw caption'},
  {person:'p1-0',date:'2026-12-21',activity:'Weightlifting',minutes:30,photoIds:[id(5),id(6),id(7),id(8),id(9)],photoCaption:'Lift caption'},
  {person:'p0-0',date:'2026-12-17',activity:'Running',minutes:15}
 ];
 run("state=defaults();state.logs=fixtures;shared=true;openPhoto=(l,i)=>capture(l,i);renderGallery()");
 const before=run('JSON.stringify(state)');
 assert.equal(cards.length,3);assert.equal(get('gallery-count').textContent,'3 posts · 9 photos');
 assert.equal((html.match(/Hike caption/g)||[]).length,1);
 assert.match(html,/Hike caption &lt;safe&gt;/);
 assert.equal((html.match(/class="photo-meta"/g)||[]).length,3);
 assert.equal((html.match(/class="photo-carousel"/g)||[]).length,2);
 assert.equal(cards[0].buttons.length,5);assert.equal(cards[1].buttons.length,3);assert.equal(cards[2].buttons.length,1);
 // Arrow clicks and an independent swipe update each post's own position.
 const lift=cards[0],hike=cards[1],throwing=cards[2];
 assert.equal(lift.counter.textContent,'1 / 5');assert.equal(lift.prev.disabled,true);
 hike.next.onclick();assert.equal(hike.counter.textContent,'2 / 3');assert.equal(lift.counter.textContent,'1 / 5');
 hike.track.scrollLeft=640;hike.listeners.scroll();assert.equal(hike.counter.textContent,'3 / 3');assert.equal(hike.next.disabled,true);
 hike.buttons[2].onclick();throwing.buttons[0].onclick();assert.deepEqual(opened,[['Hiking',2],['Throwing',0]]);
 hike.prev.onclick();assert.equal(hike.counter.textContent,'2 / 3');
 let prevented=false;hike.listeners.keydown({key:'ArrowLeft',preventDefault(){prevented=true}});
 assert.equal(prevented,true);assert.equal(hike.counter.textContent,'1 / 3');
 // No periodic refresh reset when nothing has changed.
 hike.next.onclick();run('renderGallery()');assert.equal(writes,1);assert.equal(hike.counter.textContent,'2 / 3');
 assert.equal(run('JSON.stringify(state)'),before);
 get('gallery-category').value='movement';run('renderGallery()');
 assert.equal(cards.length,1);assert.equal(get('gallery-count').textContent,'1 post · 3 photos');
 get('gallery-category').value='all';get('gallery-week').value='2026-12-14';run('renderGallery()');
 assert.equal(cards.length,2);assert.equal(get('gallery-count').textContent,'2 posts · 4 photos');
 get('gallery-group').value='g1';run('renderGallery()');assert.equal(cards.length,0);assert.equal(get('gallery-count').textContent,'0 posts · 0 photos');
 // Local/demo photo arrays and the original singular photo field.
 get('gallery-group').value='all';get('gallery-week').value='all';
 run("shared=false;state.logs=[{person:'p0-0',date:'2026-12-18',activity:'Hiking',minutes:20,photos:['data:image/jpeg;base64,AAAA','data:image/jpeg;base64,BBBB']},{person:'p0-0',date:'2026-12-18',activity:'Throwing',minutes:15,photo:'data:image/jpeg;base64,CCCC'}];renderGallery()");
 assert.equal(cards.length,2);assert.equal(get('gallery-count').textContent,'2 posts · 3 photos');
 console.log('Gallery grouping, shared and legacy photos, one caption per workout, carousel navigation, filters and unchanged state passed.');
}
testGalleryCarousel();

// Admin-only excused ranges modify availability, never the stored workout/photo history.
{
 const e=defaults(), person='p1-0';
 const mark={action:'excuse',person,start:'2026-12-21',end:'2026-12-27',pin:'test'};
 apply(e,{...photoLog,log:{...photoLog.log,person,date:'2026-12-20'}},'2026-12-21');
 apply(e,{action:'log',log:{person,date:'2026-12-21',activity:'Rest',minutes:0}},'2026-12-21');
 const history=JSON.stringify(e.logs),roster=JSON.stringify(e.groups);
 assert.throws(()=>apply(e,{...mark,pin:'wrong'},'2026-12-21'),/Incorrect admin PIN/);
 assert.throws(()=>apply(e,{...mark,start:'2026-12-20'},'2026-12-21'),/includes a logged workout/);
 assert.throws(()=>apply(e,{...mark,start:'2026-12-13'},'2026-12-21'),/valid date range/);
 assert.throws(()=>apply(e,{...mark,end:'2026-12-20'},'2026-12-21'),/valid date range/);
 assert.throws(()=>apply(e,{...mark,end:'2027-02-01'},'2026-12-21'),/valid date range/);
 assert.throws(()=>apply(e,{...mark,person:'fake'},'2026-12-21'),/Unknown player/);
 apply(e,mark,'2026-12-21');
 assert.deepEqual(e.excused,[{person,start:mark.start,end:mark.end}]);
 assert.equal(JSON.stringify(e.logs),history);assert.equal(JSON.stringify(e.groups),roster);
 assert.throws(()=>apply(e,mark,'2026-12-21'),/overlapping excused range/);
 assert.throws(()=>apply(e,{action:'log',log:{person,date:'2026-12-21',activity:'Throwing',minutes:15}},'2026-12-21'),/Excused recovery/);
 assert.throws(()=>apply(e,{action:'log',log:{person,date:'2026-12-21',activity:'Rest',minutes:0},replace:true},'2026-12-21'),/Excused recovery/);
 const teams=structuredClone(e.groups);teams[1].name='Renamed team';
 apply(e,{action:'settings',groups:teams,pin:'test'},'2026-12-21');
 assert.equal(e.excused.length,1);assert.equal(JSON.stringify(e.logs),history);
 assert.throws(()=>apply(e,{...mark,action:'unexcuse',pin:'wrong'},'2026-12-21'),/Incorrect admin PIN/);
 apply(e,{...mark,action:'unexcuse'},'2026-12-21');
 assert.equal(e.excused.length,0);assert.equal(JSON.stringify(e.logs),history);
 console.log('Admin excused dates authorization, validation, range conflicts, roster and workout/photo preservation passed.');
}
function testExcusedScoring(){
 const elements=new Map();
 const get=id=>{
  if(!elements.has(id))elements.set(id,{value:'',innerHTML:'',textContent:'',dataset:{},classList:{toggle(){},add(){},remove(){}},querySelectorAll(){return []},focus(){}});
  return elements.get(id);
 };
 const display=vm.createContext({console,location:{protocol:'file:'},document:{getElementById:get,querySelectorAll(){return []},addEventListener(){}},window:{scrollTo(){}},setTimeout(){},clearTimeout(){},setInterval(){}});
 vm.runInContext(script.replace(/init\(\);\s*$/,''),display);
 const run=src=>vm.runInContext(src,display);
 run("state=defaults();today=()=> '2026-12-20';selectedWeek=START;personalWeek=START;period='week';state.excused=[{person:'p1-0',start:START,end:'2026-12-20'}];state.logs.push({person:'p1-0',date:START,activity:'Rest',minutes:0});for(const p of state.groups[1].players.slice(1))for(let j=0;j<7;j++)state.logs.push({person:p.id,date:addDays(START,j),activity:'Throwing',minutes:15});");
 const before=run('JSON.stringify(state)');
 assert.equal(run("points('p1-0',START)"),0);
 assert.equal(run("scoredFor('p1-0',START).filter(l=>l.excused).length"),7);
 assert.equal(run("teamStats(state.groups[1],1,START).eligiblePlayers"),3);
 assert.equal(run("teamStats(state.groups[1],1,START).avg"),7);
 assert.equal(run("teamStats(state.groups[1],1,null).eligiblePlayers"),3.75);
 assert.equal(run("teamStats(state.groups[1],1,null).avg"),21/3.75);
 run("selectedPerson='p1-0';renderBoard();renderProgress()");
 assert.match(get('race-lanes').innerHTML,/3 eligible equiv\./);
 assert.match(get('race-lanes').innerHTML,/aria-valuenow="7.00"/);
 assert.match(get('teams').innerHTML,/Excused/);
 assert.match(get('personal-stats').innerHTML,/No workouts needed this week/);
 assert.match(get('history').innerHTML,/🤕 Excused recovery/);
 assert.doesNotMatch(get('history').innerHTML,/data-edit=/);
 assert.equal(run('JSON.stringify(state)'),before);
 // Partial week: four players with one excused for three days -> 25 eligible player-days.
 run("state.excused[0].end='2026-12-16';for(let j=3;j<7;j++)state.logs.push({person:'p1-0',date:addDays(START,j),activity:'Throwing',minutes:15})");
 assert.equal(run("teamStats(state.groups[1],1,START).eligiblePlayers"),25/7);
 assert.equal(run("teamStats(state.groups[1],1,START).total"),25);
 assert.ok(Math.abs(run("teamStats(state.groups[1],1,START).avg")-7)<1e-10);
 assert.equal(run("excusedCount('p1-0',START)"),3);
 assert.equal(run("points('p1-0',START)"),4);
 run("renderProgress()");
 assert.match(get('personal-stats').innerHTML,/\/ 4 point goal/);
 assert.match(get('excused-progress-note').textContent,/3 excused days/);
 assert.match(run("invalid({person:'p1-0',date:START,activity:'Throwing',minutes:15})"),/Excused recovery/);
 // Fully excused team is not ranked, and all old entries are retained.
 run("state=defaults();state.excused=state.groups[0].players.map(p=>({person:p.id,start:START,end:END}));renderBoard()");
 assert.equal(run("teamStats(state.groups[0],0,START).eligibleDays"),0);
 assert.equal(run("teamStats(state.groups[0],0,null).avg"),0);
 assert.match(get('race-lanes').innerHTML,/aria-label="Team 1"[\s\S]*?<b>—<\/b><span>Excused<\/span>/);
 assert.match(get('teams').innerHTML,/No eligible player-days/);
 // Legacy state has no new field and retains prior scoring behavior.
 run("state=defaults();");
 assert.equal(run("excusedCount('p1-0',START)"),0);
 assert.equal(run("teamStats(state.groups[1],1,START).eligiblePlayers"),4);
 console.log('Excused day scoring, date-weighted weekly/overall team eligibility, progress UI, full-team exclusion, and legacy state passed.');
}
testExcusedScoring();

// Self-service recovery is a separate one-day action, not a workout or a range.
{
 const s=defaults(),person='p1-0',date='2026-12-18',now='2026-12-21';
 apply(s,{action:'log',log:{person,date,activity:'Rest',minutes:0}},now);
 const prior=JSON.stringify(s.logs);
 const mark={action:'excuse-day',person,date};
 for(const bad of ['2026-12-13','2026-12-22','2026-12-32','2027-01-11'])assert.throws(()=>apply(s,{...mark,date:bad},now),/challenge date/);
 assert.throws(()=>apply(s,{...mark,person:'missing'},now),/Unknown player/);
 apply(s,mark,now);assert.deepEqual(s.excused,[{person,start:date,end:date,source:'player'}]);
 assert.equal(JSON.stringify(s.logs),prior);
 assert.throws(()=>apply(s,mark,now),/already excused/);
 assert.throws(()=>apply(s,{action:'log',log:{person,date,activity:'Throwing',minutes:15}},now),/Excused recovery/);
 apply(s,{...mark,action:'unexcuse-day'},now);
 assert.equal(s.excused.length,0);assert.equal(JSON.stringify(s.logs),prior);
 apply(s,{...mark,date:'2026-12-20'},now);
 apply(s,{...mark,date:'2026-12-21'},now);
 assert.equal(s.excused.length,2);
 // No double-excusing and no removal of admin ranges by a non-admin user.
 apply(s,{action:'excuse',person,start:'2026-12-22',end:'2026-12-28',pin:'test'},now);
 assert.throws(()=>apply(s,{...mark,date:'2026-12-22'},'2026-12-23'),/already excused/);
 assert.throws(()=>apply(s,{...mark,action:'unexcuse-day',date:'2026-12-22'},'2026-12-23'),/admin-set range/);
 apply(s,{action:'excuse',person,start:'2026-12-19',end:'2026-12-19',pin:'test'},now);
 assert.throws(()=>apply(s,{...mark,action:'unexcuse-day',date:'2026-12-19'},now),/admin-set range/);
 // Admin can remove a self-logged day as well.
 apply(s,{action:'unexcuse',person,start:'2026-12-20',end:'2026-12-20',pin:'test'},now);
 assert.equal(s.excused.some(r=>r.start==='2026-12-20'),false);
 // No workouts or photos are deleted/reclassified by marking.
 apply(s,{action:'log',log:{person,date:'2026-12-17',activity:'Throwing',minutes:15},photoMode:'replace',photo},now);
 const withPhoto=JSON.stringify(s.logs);
 assert.throws(()=>apply(s,{...mark,date:'2026-12-17'},now),/active workout/);
 assert.equal(JSON.stringify(s.logs),withPhoto);
 console.log('Player self-excuse and removal, one-day validation, admin-range protection and existing photo preservation passed.');
}

async function testSelfExcusedForm(){
 const elements=new Map(),requests=[];
 const get=id=>{
  if(!elements.has(id))elements.set(id,{value:'',innerHTML:'',textContent:'',dataset:{},disabled:false,classes:new Set(),classList:{toggle(name,on){const c=elements.get(id).classes;if(on)c.add(name);else c.delete(name)},add(){},remove(){}},querySelectorAll(){return []},focus(){}});
  return elements.get(id);
 };
 const server=defaults();
 apply(server,{action:'log',log:{person:'p1-0',date:'2026-12-17',activity:'Running',minutes:30},photoMode:'replace',photo},'2026-12-21');
 apply(server,{action:'excuse',person:'p1-0',start:'2026-12-19',end:'2026-12-20',pin:'test'},'2026-12-21');
 const history=JSON.stringify(server.logs);
 const ctx=vm.createContext({console,location:{protocol:'https:'},document:{getElementById:get,querySelectorAll(){return []},addEventListener(){}},window:{scrollTo(){}},setTimeout(){},clearTimeout(){},setInterval(){},confirm(){return true},
  fetch:async(url,o)=>{
   const a=JSON.parse(o.body);requests.push(a);
   try{return {ok:true,json:async()=>structuredClone(apply(server,a,'2026-12-21'))}}catch(e){return {ok:false,json:async()=>({error:e.message})}}
  }
 });
 ctx.initialState=structuredClone(server);
 const run=src=>vm.runInContext(src,ctx);
 run(script.replace(/init\(\);\s*$/,''));
 run("state=initialState;shared=true;selectedPerson='p1-0';today=()=> '2026-12-21';tab='log';render=()=>preview()");
 get('activity').value='Excused recovery';get('date').value='2026-12-18';get('duration').value='';
 run('preview()');
 assert.equal(get('submit-workout').textContent,'Mark excused day');
 assert.equal(get('submit-workout').disabled,false);
 assert.equal(get('duration-label').classes.has('hidden'),true);
 assert.equal(get('workout-upload').classes.has('hidden'),false);
 assert.match(get('preview').textContent,/different from ordinary rest days\). This date is excluded/);
 get('photo-caption').value='Taking it easy';run('draftPhotos=[{data:'+JSON.stringify(photo)+'}]');
 await run("$('workout').onsubmit({preventDefault(){}})");
 assert.deepEqual(requests[0],{action:'excuse-day',person:'p1-0',date:'2026-12-18',photoItems:[{data:photo}],photoCaption:'Taking it easy'});
 assert.equal(server.excused.find(r=>r.start==='2026-12-18').photoCaption,'Taking it easy');
 assert.equal(JSON.stringify(server.logs),history);
 assert.equal(run("excusedCount('p1-0',START)"),3);
 assert.equal(run("teamStats(state.groups[1],1,START).eligiblePlayers"),25/7);
 assert.equal(get('remove-excused-day').classes.has('hidden'),false);
 run("personalWeek=START;renderProgress()");
 assert.match(get('history').innerHTML,/data-remove-excused=/);
 run("profilePerson='p1-0';profileWeek=START;renderProgress();profilePerson=null");
 assert.doesNotMatch(get('history').innerHTML,/data-remove-excused=/);
 const assigned=server.excused.find(r=>r.start==='2026-12-18').photoId;
 assert.equal(get('photo-caption').value,'Taking it easy');get('photo-caption').value='New recovery caption';
 await run("$('workout').onsubmit({preventDefault(){}})");
 assert.deepEqual(requests[1],{action:'edit-excuse-day',person:'p1-0',date:'2026-12-18',photoItems:[{id:assigned}],photoCaption:'New recovery caption'});
 assert.equal(server.excused.find(r=>r.start==='2026-12-18').photoCaption,'New recovery caption');
 await run("$('remove-excused-day').onclick()");
 assert.deepEqual(requests[2],{action:'unexcuse-day',person:'p1-0',date:'2026-12-18'});
 assert.equal(run("excusedCount('p1-0',START)"),2);
 assert.equal(JSON.stringify(server.logs),history);
 get('date').value='2026-12-19';run('preview()');
 assert.equal(get('remove-excused-day').classes.has('hidden'),true);
 assert.match(get('excused-log-note').textContent,/Ask an admin/);
 get('date').value='2026-12-17';run('preview()');
 assert.equal(get('submit-workout').disabled,true);
 assert.match(get('preview').textContent,/active workout is already logged/);
 console.log('Self-service workout dropdown, payload, optional photo and hidden duration fields, undo and read-only profile tests passed.');
}
testSelfExcusedForm().catch(err=>{console.error(err);process.exitCode=1});

// Caption-only entries keep the same points as the matching activity. Photos and
// captions can be independently added, removed or edited, including excused days.
{
 const c=defaults(),person='p0-0',date='2026-12-18',now='2026-12-21';
 const a={action:'log',log:{person,date,activity:'Running',minutes:30}};
 apply(c,{...a,photoCaption:'  Caption without image  '},now);
 assert.equal(c.logs[0].photoCaption,'Caption without image');assert.equal(c.logs[0].photoId,undefined);
 assert.throws(()=>apply(c,{...a,replace:true,photoCaption:'x'.repeat(301)},now),/300 characters/);
 assert.throws(()=>apply(c,{...a,replace:true,photoCaption:42},now),/Caption must/);
 apply(c,{...a,replace:true,photoItems:[{data:photo}]},now);const id=c.logs[0].photoId;
 assert.equal(c.logs[0].photoCaption,'Caption without image');
 apply(c,{...a,replace:true,photoItems:[],photoCaption:'Without photo again'},now);
 assert.equal(c.logs[0].photoId,undefined);assert.equal(c.logs[0].photoCaption,'Without photo again');
 apply(c,{...a,replace:true,photoCaption:''},now);assert.equal(c.logs[0].photoCaption,undefined);
 const e={action:'excuse-day',person,date:'2026-12-19'};
 assert.throws(()=>apply(c,{...e,photoCaption:'x'.repeat(301)},now),/300 characters/);
 assert.throws(()=>apply(c,{...e,photoItems:[{id}]},now),/does not belong/);
 apply(c,{...e,photoCaption:'Caption only recovery'},now);
 const originalLogs=JSON.stringify(c.logs);
 assert.equal(c.excused[0].photoId,undefined);assert.equal(c.excused[0].photoCaption,'Caption only recovery');
 apply(c,{...e,action:'edit-excuse-day',photoItems:[{data:photo},{data:photo}]},now);
 const ids=c.excused[0].photoIds.slice();
 assert.equal(ids.length,2);assert.equal(c.excused[0].photoCaption,'Caption only recovery');
 apply(c,{...e,action:'edit-excuse-day',photoItems:[{id:ids[1]}],photoCaption:'Resting today'},now);
 assert.equal(c.excused[0].photoIds.length,1);assert.equal(c.excused[0].photoId,ids[1]);
 apply(c,{...e,action:'edit-excuse-day',photoItems:[]},now);
 assert.equal(c.excused[0].photoId,undefined);assert.equal(c.excused[0].photoCaption,'Resting today');
 apply(c,{...e,action:'edit-excuse-day',photoCaption:''},now);
 assert.equal(c.excused[0].photoCaption,undefined);assert.equal(c.excused.length,1);
 assert.equal(JSON.stringify(c.logs),originalLogs);
 apply(c,{action:'excuse',person,start:'2026-12-21',end:'2026-12-21',pin:'test'},now);
 assert.throws(()=>apply(c,{action:'edit-excuse-day',person,date:'2026-12-21',photoCaption:'Not authorized'},now),/Only a self-logged/);
 console.log('Independent caption/photo persistence, excused-day attachments, edit validation and workout preservation passed.');
}

// Full storage transaction simulation: attached recovery photos are retained by
// unrelated updates and removed only when detached; workout photos remain safe.
async function testRecoveryPhotoStorage(){
 const {mutate,readPhoto}=require('./lib/store');
 const originalFetch=global.fetch,oldUrl=process.env.UPSTASH_REDIS_REST_URL,oldToken=process.env.UPSTASH_REDIS_REST_TOKEN,RealDate=Date;
 const key='melee:winter:2026:v1',data=new Map([[key,JSON.stringify(defaults())]]);
 process.env.UPSTASH_REDIS_REST_URL='https://mock.invalid';process.env.UPSTASH_REDIS_REST_TOKEN='test';
 global.Date=class extends RealDate{constructor(...a){super(...(a.length?a:['2026-12-21T18:00:00Z']))}static now(){return new RealDate('2026-12-21T18:00:00Z').getTime()}};
 global.fetch=async(url,options)=>{
  assert.equal(url,'https://mock.invalid');const args=JSON.parse(options.body);let result;
  if(args[0]==='GET')result=data.get(args[1])??null;
  else if(args[0]==='EVAL'){
   const count=Number(args[2]),keys=args.slice(3,3+count),argv=args.slice(3+count);
   assert.equal(data.get(keys[0]),argv[0]);
   const n=Number(argv[2]);for(let i=0;i<n;i++)data.set(keys[i+1],argv[i+3]);
   for(let i=n+1;i<keys.length;i++)data.delete(keys[i]);data.set(keys[0],argv[1]);result=1;
  }else throw Error('Unexpected mock command '+args[0]);
  return {ok:true,json:async()=>({result})};
 };
 try{
  const person='p0-0',log={action:'log',log:{person,date:'2026-12-18',activity:'Throwing',minutes:15},photoItems:[{data:photo}],photoCaption:'Original'};
  let state=await mutate(log);const original=state.logs[0].photoId;assert.ok((await readPhoto(original)).length);
  const e={person,date:'2026-12-19'};
  state=await mutate({action:'excuse-day',...e,photoItems:[{data:photo},{data:photo}],photoCaption:'Recovery'});
  const ids=state.excused[0].photoIds;for(const id of ids)assert.ok((await readPhoto(id)).length);
  state=await mutate({action:'log',log:{person,date:'2026-12-20',activity:'Walking',minutes:15},photoCaption:'Text-only'});
  for(const id of ids)assert.ok((await readPhoto(id)).length);
  state=await mutate({action:'edit-excuse-day',...e,photoItems:[{id:ids[1]}]});
  assert.equal(state.excused[0].photoCaption,'Recovery');assert.equal(data.has(key+':photo:'+ids[0]),false);
  assert.ok((await readPhoto(ids[1])).length);
  state=await mutate({action:'unexcuse-day',...e});
  assert.equal(data.has(key+':photo:'+ids[1]),false);assert.ok((await readPhoto(original)).length);
  assert.equal(state.logs[0].photoCaption,'Original');assert.equal(state.logs[1].photoCaption,'Text-only');
  console.log('Atomic recovery photo upload, retention, deletion and original storage preservation passed.');
 }finally{global.fetch=originalFetch;global.Date=RealDate;if(oldUrl===undefined)delete process.env.UPSTASH_REDIS_REST_URL;else process.env.UPSTASH_REDIS_REST_URL=oldUrl;if(oldToken===undefined)delete process.env.UPSTASH_REDIS_REST_TOKEN;else process.env.UPSTASH_REDIS_REST_TOKEN=oldToken;}
}
testRecoveryPhotoStorage().catch(err=>{console.error(err);process.exitCode=1});

function testCaptionPresentation(){
 const elements=new Map();
 const get=id=>{
  if(!elements.has(id))elements.set(id,{value:'',dataset:{},innerHTML:'',textContent:'',disabled:false,classList:{toggle(){},add(){},remove(){}},querySelectorAll(){return []},focus(){}});
  return elements.get(id);
 };
 const ctx=vm.createContext({console,location:{protocol:'file:'},document:{getElementById:get,querySelectorAll(){return []},addEventListener(){}},window:{scrollTo(){}},setTimeout(){},clearTimeout(){},setInterval(){}});
 const run=src=>vm.runInContext(src,ctx);run(script.replace(/init\(\);\s*$/,''));
 run("state=defaults();today=()=> '2026-12-21';selectedPerson='p0-0';personalWeek=START;state.logs=[{person:'p0-0',date:'2026-12-18',activity:'Running',minutes:30,photoCaption:'Text <only>'},{person:'p0-0',date:'2026-12-18',activity:'Throwing',minutes:15}];state.excused=[{person:'p0-0',start:'2026-12-19',end:'2026-12-19',source:'player',photoCaption:'Recovery note'}];");
 get('gallery-group').value='all';get('gallery-week').value='all';get('gallery-category').value='all';
 run('renderGallery();renderProgress()');
 assert.equal(get('gallery-count').textContent,'2 posts · 0 photos');
 assert.match(get('photo-grid').innerHTML,/Text &lt;only&gt;/);
 assert.match(get('photo-grid').innerHTML,/Recovery note/);assert.match(get('photo-grid').innerHTML,/🤕 Excused recovery/);
 assert.match(get('history').innerHTML,/Text &lt;only&gt;/);
 assert.match(get('history').innerHTML,/Recovery note/);
 assert.doesNotMatch(get('photo-grid').innerHTML,/class="photo-open"/);
 assert.equal(run("points('p0-0',START)"),3); // two workout points plus automatic rest
 get('gallery-category').value='excused';run('renderGallery()');
 assert.equal(get('gallery-count').textContent,'1 post · 0 photos');
 get('activity').value='Running';get('date').value='2026-12-18';get('duration').value='30';run('preview()');
 assert.equal(get('photo-caption').value,'Text <only>');
 get('activity').value='Throwing';run('preview()');
 assert.equal(get('photo-caption').value,'');
 get('date').value='2026-12-19';run('preview()');
 assert.equal(get('photo-caption').value,'Recovery note');
 assert.equal(get('submit-workout').textContent,'Save changes');
 console.log('Caption-only feed, activity history, escaped text, category filter and draft isolation passed.');
}
testCaptionPresentation();
