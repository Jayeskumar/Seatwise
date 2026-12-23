import assert from 'node:assert/strict';
import {initial,search,seats,createPlanner} from './planner.js';
import {registerActions} from './site-actions.js';
let n=0;
for(let count=1;count<=4;count++)for(const zone of ['front','back','middle'])for(const bay of [false,true])for(const step of [false,true])for(const aisle of [false,true]){
 const {results}=search({count,zone,bay,step,aisle});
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
console.log(n,'configurations, stale maps, empty results, invalid requests and both tools passed');
