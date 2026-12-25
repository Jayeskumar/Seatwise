// The example hall has two four-seat blocks per row. Only the front and back
// rows have level access in this fictional plan. No accessible space is inferred.
export const rows=['A','B','C','D','E','F'];
export const seats=rows.flatMap((row,r)=>Array.from({length:8},(_,j)=>({
 id:row+(j+1),row,r,j,aisle:[0,3,4,7].includes(j),level:r===0||r===5,
 bay:(r===0||r===5) && (j===0||j===7)
})));
export const initial=['A4','A6','B1','B2','B6','C3','C4','D5','E1','E8','F3','F8'];
export const settings={count:3,bay:true,step:true,aisle:false,zone:'front'};
export function search(q,taken=initial){
 if (!Number.isInteger(q.count)||q.count<1||q.count>4||!['front','back','middle'].includes(q.zone) ||
    ['bay','step','aisle'].some(k=>typeof q[k]!=='boolean'))throw new Error('Use 1–4 people, a front, middle or back preference and explicit access needs.');
 const excluded={occupied:0,notStepFree:0,bay:0,aisle:0};
 const results=[];
 for(let i=0;i<seats.length;i++){
    const first=seats[i];
    if(first.j%4+q.count>4)continue;
    const block=seats.slice(i,i+q.count);
    if(block.some(s=>taken.includes(s.id))){excluded.occupied++;continue}
    if(q.step&&!first.level){excluded.notStepFree++;continue}
    if(block.filter(s=>s.bay).length!==Number(q.bay)){excluded.bay++;continue}
    if(q.aisle&&!block.some(s=>s.aisle&&!s.bay)){excluded.aisle++;continue}
    const ids=block.map(s=>s.id);
    const distance=Math.abs(first.r-({front:0,middle:2.5,back:5})[q.zone]);
    const center=Math.abs(first.j+(q.count-1)/2-3.5);
    results.push({ids,row:first.row,level:first.level,distance,rank:10*distance+center,
        spaces:block.filter(s=>s.bay).map(s=>s.id),aisleSeats:block.filter(s=>s.aisle&&!s.bay).map(s=>s.id)});
 }
 results.sort((a,b)=>a.rank-b.rank||a.ids[0].localeCompare(b.ids[0]));
 return {results,excluded};
}
// Plain-language names for the exclusion counts, in the order the rules are checked.
export const reasons={occupied:'seat taken',notStepFree:'not step-free',bay:'wrong bay count',aisle:'no aisle seat'};
export function explain(excluded){
 return 'Each block is checked once and counted under the first rule it fails: '+
    Object.entries(reasons).map(([k,label])=>label+' '+(excluded[k]||0)).join(', ')+'. No block crosses the aisle.';
}
// "Next option" only has something to show when two or more groups match.
export function optionNote(n){
 if(n>1)return 'Next option steps through all '+n+' matching groups.';
 return (n===1?'Only one group fits':'No group fits')+' these needs, so there is no next option.';
}
export function createPlanner(){
 let q={...settings},taken=[...initial],version=1,pick=null;
 const read=()=>({version,request:{...q},occupied:[...taken],selected:pick?.ids.slice()||[],...search(q,taken)});
 function update(next){
    search(next,taken); q={...next};version++;pick=null;return read();
 }
 function toggle(id){
    if(!seats.some(s=>s.id===id))throw Error("Unknown position");
    taken=taken.includes(id)?taken.filter(s=>s!==id):[...taken,id];return update(q);
 }
 function preview(ids,rev){
    if(rev!==version)return {ok:false,reason:"Map changed. Read the room again."};
    const found=search(q,taken).results.find(r=>r.ids.join(',')===ids.join(','));
    if(!found)return {ok:false,reason:"This group fails the current request."};
    pick=found;version++;
    return {ok:true,...read(),notice:'Highlighted locally. No reservation made.'};
 }
 return {read,update,toggle,preview};
}
export const planner=createPlanner();
