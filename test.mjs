import assert from 'node:assert/strict';
import {initial,rows,search,seats,createPlanner,explain,optionNote,reasons} from './planner.js';
import {registerActions} from './site-actions.js';
let n=0;
for(let count=1;count<=4;count++)for(const zone of ['front','back','middle'])for(const bay of [false,true])for(const step of [false,true])for(const aisle of [false,true]){
 const {results,excluded}=search({count,zone,bay,step,aisle});
 // Every block is either a result or counted under exactly one exclusion reason.
 assert.equal(Object.values(excluded).reduce((a,b)=>a+b,0)+results.length,rows.length*2*(5-count));
 for(const row of results){
  assert.equal(row.ids.length,count);
  const s=row.ids.map(id=>seats.find(x=>x.id===id));
  assert(s.every(x=>!initial.includes(x.id)&&x.row===row.row&&Math.floor(x.j/4)===Math.floor(s[0].j/4)));
  assert.equal(row.spaces.length,+bay);
  assert(!aisle||row.aisleSeats.length);
  assert(!step||row.level);
 }
 assert(results.every((x,i)=>!i||x.rank>=results[i-1].rank));n++;
}
const p=createPlanner(),first=p.read();
assert.deepEqual(first.results[0].ids,['A1','A2','A3']);
assert(p.preview(first.results[0].ids,first.version).ok);
p.toggle("A2");assert(!p.preview(first.results[0].ids,first.version).ok);
assert(!p.preview(['A1','A2','A3'],p.read().version).ok);
assert.equal(p.read().results.length,0);
assert.throws(()=>p.update({...first.request,count:10}));
const a={};registerActions({register:t=>a[t.name]=t});
assert.deepEqual(a.read_room.execute().request,first.request);
assert(!a.preview_group.execute({ids:['F4'],version:0}).ok);
assert.deepEqual(Object.keys(first.excluded),Object.keys(reasons));
const why=explain(first.excluded);
assert.match(why,/seat taken \d+, not step-free \d+, wrong bay count \d+, no aisle seat \d+\./);
assert(!/level/.test(why));
// The default needs leave exactly one group, so the page turns Next option off and says why.
assert.equal(first.results.length,1);
assert.equal(optionNote(1),'Only one group fits these needs, so there is no next option.');
assert.equal(optionNote(0),'No group fits these needs, so there is no next option.');
assert.equal(optionNote(3),'Next option steps through all 3 matching groups.');
console.log(n,'configurations, stale maps, empty results, invalid requests, both tools, the plain-language reasons and the next-option note passed');
