const {timingSafeEqual,randomUUID}=require('node:crypto');
const START='2026-12-14', END='2027-01-10', KEY='melee:winter:2026:v1';
const THEMES=[['Team 1','🐮'],['Team 2','🪩'],['Team 3','🌵'],['Team 4','🍊'],['Team 5','🪻'],['Team 6','🤠']];
const ACTIVITIES=new Set('HIIT Workout|Sprints / Track Workout|Crossfit|Running / Jogging|Biking / Cycling|Swim|Disc Golf|Dance / Aerobics|Tennis / Pickleball|Hiking|Hot Yoga|Agility / Plyometrics|Weightlifting|Climbing|Pilates / Barre|Throwing|League / Pickup|Goalty|Yoga / Stretching|PT|Rolling|Walking|Rest|Sprints/Track Workout|Running|Biking|Swimming|Non-Frisbee Sports|Agility/Plyometrics|Pilates|League/Pickup|Yoga/Stretching'.split('|'));
// Derive photo metadata from the workout, never from a client-selected category.
const ACTIVITY_CATEGORY=new Map(Object.entries({
 hi:['Sprints/Track Workout','Sprints / Track Workout','HIIT Workout','Crossfit'],
 cardio:['Running','Running / Jogging','Biking','Biking / Cycling','Swimming','Swim'],
 movement:['Non-Frisbee Sports','Hiking','Disc Golf','Dance / Aerobics','Tennis / Pickleball','Hot Yoga'],
 strength:['Weightlifting','Agility/Plyometrics','Agility / Plyometrics','Climbing','Pilates','Pilates / Barre','PT'],
 frisbee:['Throwing','League/Pickup','League / Pickup','Goalty'],
 recovery:['Yoga/Stretching','Yoga / Stretching','Rolling','Walking'],
 rest:['Rest']
}).flatMap(([category,activities])=>activities.map(activity=>[activity,category])));
const ACTIVITY_ALIASES={'Sprints / Track Workout':'Sprints/Track Workout','Running / Jogging':'Running','Biking / Cycling':'Biking','Swim':'Swimming','Agility / Plyometrics':'Agility/Plyometrics','Pilates / Barre':'Pilates','League / Pickup':'League/Pickup','Yoga / Stretching':'Yoga/Stretching'};
const activityKey=a=>ACTIVITY_ALIASES[a]||a;
function target(logs,l,originalActivity){
 const day=logs.filter(x=>x.person===l.person&&x.date===l.date);
 if(originalActivity!==undefined){const old=day.find(x=>x.activity===originalActivity);check(old,'Original workout no longer exists. Refresh and retry.',409);return old;}
 return day.find(x=>activityKey(x.activity)===activityKey(l.activity))||day.find(x=>x.activity==='Rest');
}
const defaults=()=>({groups:THEMES.map(([name,emoji],i)=>({id:'g'+i,name,emoji,logo:'',players:Array.from({length:[3,4,5,4,3,5][i]},(_,j)=>({id:`p${i}-${j}`,name:`Player ${i+1}.${j+1}`}))})),logs:[],start:START,end:END,demo:false});
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function check(test,message,status=400){if(!test)throw Object.assign(new Error(message),{status});}
function validDate(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;}
function admin(pin){const secret=process.env.ADMIN_PIN;check(secret,'Admin PIN has not been configured.',503);const a=Buffer.from(String(pin||'')),b=Buffer.from(secret);check(a.length===b.length&&timingSafeEqual(a,b),'Incorrect admin PIN.',403);}
function validPhotoId(id){return typeof id==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(id);}
function photoBytes(data){check(typeof data==='string'&&data.length<=250000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(data),'Invalid photo. Use a compressed JPEG.');const b=Buffer.from(data.slice(23),'base64');check(b.length>4&&b[0]===255&&b[1]===216&&b[2]===255&&b[b.length-2]===255&&b[b.length-1]===217,'Invalid JPEG image.');return b;}
const MAX_PHOTOS=5;
function photoIds(l){return Array.isArray(l?.photoIds)?l.photoIds.filter(validPhotoId):validPhotoId(l?.photoId)?[l.photoId]:[];}
function photoPlan(a,old,newIds){
 const prior=photoIds(old), added=[];let ids=[];
 if(a.photoItems!==undefined){
  check(Array.isArray(a.photoItems)&&a.photoItems.length<=MAX_PHOTOS,'Choose up to 5 photos per workout.');
  for(const item of a.photoItems){
   check(item&&typeof item==='object'&&!Array.isArray(item),'Invalid photo item.');
   if(item.id!==undefined){check(item.data===undefined&&prior.includes(item.id),'Photo does not belong to this workout.');ids.push(item.id);}
   else{photoBytes(item.data);const id=newIds[added.length];check(validPhotoId(id),'Invalid photo ID.');added.push({id,data:item.data});ids.push(id);}
  }
 }else{
  const mode=a.photoMode??'keep';check(['keep','remove','replace'].includes(mode),'Invalid photo action.');
  if(mode==='keep')ids=prior;
  if(mode==='replace'){photoBytes(a.photo);const id=newIds[0];check(validPhotoId(id),'Invalid photo ID.');ids=[id];added.push({id,data:a.photo});}
 }
 check(new Set(ids).size===ids.length,'Duplicate photo ID.');return {ids,added};
}
function apply(s,a,now=today(),newPhotoId=randomUUID()){
 check(a&&typeof a==='object','Invalid request.'); const ids=new Set(s.groups.flatMap(g=>g.players.map(p=>p.id)));
 if(a.action==='settings'||a.action==='clear')admin(a.pin);
 if(a.action==='log'){
  const l=a.log||{}, {person,date,activity,minutes}=l;
  check(ids.has(person),'Unknown player.');check(validDate(date)&&date>=START&&date<=END&&date<=now,'Choose a challenge date that has already occurred.');check(ACTIVITIES.has(activity),'Unknown activity.');check(activity==='Rest'||Number.isInteger(minutes)&&minutes>=15&&minutes<=1440,'Workout duration must be 15–1440 minutes.');
  const old=target(s.logs,l,a.originalActivity);check(!old||a.replace===true,'Workout already exists; refresh and confirm replacement.',409);
  const others=s.logs.filter(x=>x!==old&&x.person===person&&x.date===date);
  check(!others.some(x=>x.activity==='Rest'||activity==='Rest'),'Rest cannot be combined with workouts.',409);
  check(!others.some(x=>activityKey(x.activity)===activityKey(activity)),'That activity already exists for this day. Edit the existing entry instead.',409);
  const newIds=Array.isArray(newPhotoId)?newPhotoId:[newPhotoId,...Array.from({length:4},()=>randomUUID())];
  const {ids:photos}=photoPlan(a,old,newIds);
  let meta={};if(photos.length){const caption=a.photoCaption??old?.photoCaption;meta.photoCategory=ACTIVITY_CATEGORY.get(activity);if(caption!==undefined){check(typeof caption==='string'&&caption.length<=300,'Photo caption must be 300 characters or fewer.');if(caption.trim())meta.photoCaption=caption.trim();}}
  const saved={person,date,activity,minutes:activity==='Rest'?0:minutes,...(photos.length?{photoId:photos[0],photoIds:photos,...meta}:{})};
  if(old)s.logs=s.logs.map(x=>x===old?saved:x);else s.logs.push(saved);
 }else if(a.action==='delete'){
  check(ids.has(a.person)&&validDate(a.date),'Invalid player or date.');const day=s.logs.filter(x=>x.person===a.person&&x.date===a.date);check(a.activity!==undefined||day.length<=1,'Select the specific workout to delete.',409);s.logs=s.logs.filter(x=>x.person!==a.person||x.date!==a.date||(a.activity!==undefined&&x.activity!==a.activity));
 }else if(a.action==='settings'){
  check(Array.isArray(a.groups)&&a.groups.length===6,'Exactly six teams required.');
  const groups=a.groups.map((g,i)=>{
   check(g&&g.id==='g'+i&&typeof g.name==='string'&&g.name.trim().length>0&&g.name.length<=60,'Invalid team name or ID.');
   check(typeof g.emoji==='string'&&g.emoji.length<=16,'Invalid mascot.');check(typeof g.logo==='string'&&g.logo.length<=100000&&(!g.logo||/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(g.logo)),'Invalid logo.');
   check(Array.isArray(g.players)&&g.players.length>=3&&g.players.length<=5,'Each team needs 3–5 players.');
   const players=g.players.map(p=>{check(p&&typeof p.id==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(p.id)&&typeof p.name==='string'&&p.name.trim().length>0&&p.name.length<=60,'Invalid player.');return {id:p.id,name:p.name.trim()};});
   return {id:g.id,name:g.name.trim(),emoji:g.emoji,logo:g.logo,players};
  });
  const ps=groups.flatMap(g=>g.players), newids=new Set(ps.map(p=>p.id));check(newids.size===ps.length&&new Set(ps.map(p=>p.name.toLowerCase())).size===ps.length,'Player names and IDs must be unique.');
  check(s.logs.every(l=>newids.has(l.person)),'Cannot remove players with logs.');
  check(now<START||JSON.stringify(groups.map(g=>g.players))===JSON.stringify(s.groups.map(g=>g.players)),'Rosters are locked; only team names, mascots and logos can change.');s.groups=groups;
 }else if(a.action==='clear'){check(now<START,'Cannot clear all logs once the challenge starts.');s.logs=[];}
 else check(false,'Unknown action.');return s;
}
async function redis(...cmd){const url=process.env.UPSTASH_REDIS_REST_URL,token=process.env.UPSTASH_REDIS_REST_TOKEN;check(url&&token,'Shared database not configured.',503);let r=await fetch(url,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(cmd),cache:'no-store'});if(!r.ok)throw Object.assign(new Error('Database unavailable.'),{status:503});let data=await r.json();if(data.error)throw Object.assign(new Error('Database unavailable.'),{status:503});return data.result;}
async function getRaw(){let raw=await redis('GET',KEY);if(raw===null){await redis('SET',KEY,JSON.stringify(defaults()),'NX');raw=await redis('GET',KEY);}check(typeof raw==='string','Unable to load shared state.',503);return raw;}
async function read(){return JSON.parse(await getRaw());}
const photoKey=id=>KEY+':photo:'+id;
async function readPhoto(id){check(validPhotoId(id),'Invalid photo ID.');const data=await redis('GET',photoKey(id));check(typeof data==='string','Photo not found.',404);return photoBytes(data);}
async function mutate(action){
 const newIds=Array.from({length:MAX_PHOTOS},()=>randomUUID());
 for(let i=0;i<6;i++){
  const raw=await getRaw(),before=JSON.parse(raw),next=apply(JSON.parse(raw),action,today(),newIds);
  const remaining=new Set(next.logs.flatMap(photoIds));
  const deleted=[...new Set(before.logs.flatMap(photoIds))].filter(id=>!remaining.has(id));
  const added=action.action==='log'?photoPlan(action,target(before.logs,action.log,action.originalActivity),newIds).added:[];
  const keys=[KEY,...added.map(x=>photoKey(x.id)),...deleted.map(photoKey)];
  const ok=await redis('EVAL',"if redis.call('GET', KEYS[1]) ~= ARGV[1] then return 0 end; local n=tonumber(ARGV[3]); for i=1,n do redis.call('SET', KEYS[i+1], ARGV[i+3]) end; for i=n+2,#KEYS do redis.call('DEL', KEYS[i]) end; redis.call('SET', KEYS[1], ARGV[2]); return 1",keys.length,...keys,raw,JSON.stringify(next),String(added.length),...added.map(x=>x.data));
  if(ok===1)return next;
 }
 check(false,'Another player updated the challenge. Please retry.',409);
}
function send(res,code,data){res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');return res.status(code).json(data);}
function failure(res,e){return send(res,e.status||503,{error:e.status?e.message:'Shared database unavailable. Try again.'});}
module.exports={defaults,apply,read,readPhoto,mutate,send,failure,verifyAdmin:admin};
