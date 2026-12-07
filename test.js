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
assert.throws(()=>apply(metaState,{...withMeta,replace:true,photoCategory:'bad'},'2026-12-14'));assert.throws(()=>apply(metaState,{...withMeta,replace:true,photoCaption:'a'.repeat(301)},'2026-12-14'));
apply(metaState,{...withMeta,photoMode:'keep',replace:true,photoCaption:'',photoCategory:'other'},'2026-12-14');assert.equal(metaState.logs[0].photoCaption,undefined);assert.equal(metaState.logs[0].photoCategory,'other');assert.equal(metaState.logs[0].photoId,mid);
apply(metaState,{...photoLog,photoMode:'remove',replace:true},'2026-12-14');assert.equal(metaState.logs[0].photoCategory,undefined);assert.equal(metaState.logs[0].photoCaption,undefined);assert.equal(metaState.logs[0].photoId,undefined);
console.log('Photo category and caption tests passed.');
