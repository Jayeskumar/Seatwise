import {planner,seats,explain,optionNote} from './planner.js';
const el=id=>document.getElementById(id);
const button=(label,fn)=>{const b=document.createElement('button'); b.textContent=label;b.onclick=fn;return b};
const ids=['count','zone','bay','step','aisle'];
function draw(){
 const {version,occupied,selected,results,excluded}=planner.read();
 const grid=el("grid");grid.replaceChildren();
 const show=(r)=>{const x=planner.preview(r.ids,version);if(x.ok)draw();else el("feedback").textContent=x.reason};
 seats.forEach(s=>{
  if(s.j===4)grid.append(document.createElement("span"));
  const b=button(s.id,()=>{planner.toggle(s.id);el('answer').textContent='';draw();el('pos-'+s.id).focus()});
  b.id='pos-'+s.id;
  b.className=[s.bay?'bay':'',occupied.includes(s.id)?'used':'',selected.includes(s.id)?'pick':''].join(' ');
  b.setAttribute('aria-label',s.id+(s.bay?' bay':' seat')+(occupied.includes(s.id)?' taken':' open')+(selected.includes(s.id)?' highlighted':''));
  grid.append(b);
 });
 el("feedback").textContent=selected.length?'Preview · '+selected.join(' + ')+' · No booking':"No selection · Room version "+version;
 el("quantity").textContent=results.length+' matching group'+(results.length===1?'':'s');
 const list=el("options");list.replaceChildren();
 results.slice(0,3).forEach((r,i)=>{
  const b=button((i+1)+'   /   '+r.ids.join('  +  ')+'     ·    Preview',()=>show(r));
  b.classList.toggle('chosen',r.ids.join()==selected.join());list.append(b);
 });
 el('reason').textContent=results.length?'Closest row first, then nearest the center. Showing up to three.':'No group fits all needs. Check the map with the venue. No requirement was dropped.';
 el('next').disabled=results.length<2;el('next-hint').textContent=optionNote(results.length);
 for (const id of ['best','next','why'])el(id).onclick=()=>{
  if(id==='why'){el('answer').textContent=explain(excluded);return}
  if(!results.length){el('answer').textContent='No compatible group. The request stays intact.';return}
  const i=id==='best'?0:(results.findIndex(r=>r.ids.join()===selected.join())+1)%results.length;
  show(results[i]);el('answer').textContent='Option '+(i+1)+' of '+results.length+' · '+results[i].ids.join(', ');
 };
}
for(const id of ids)el(id).onchange=()=>{
 planner.update({count:+el('count').value,zone:el('zone').value,bay:el('bay').checked,step:el('step').checked,aisle:el('aisle').checked});
 el('answer').textContent='';draw();
};
el('reset').onclick=()=>location.reload();
// The chat sits far below the map. When the agent highlights a group, scroll just enough
// to show the map from the stage line down to the preview line, so the highlight is seen.
function showMap(){
 const top=document.querySelector('.stage').getBoundingClientRect().top-16,bottom=el('feedback').getBoundingClientRect().bottom+16;
 const d=top<0?top:bottom>innerHeight?Math.min(bottom-innerHeight,top):0;
 if(Math.abs(d)>1)scrollBy({top:d,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
document.addEventListener('seatwise-change',()=>{el('answer').textContent='';draw();showMap()});
draw();
try{
 const {boot}=await import('./runtime/index.js');
 const base=new URL('./',import.meta.url);
 await boot('#agent-app',{originUrl:base.href,sandboxWorkerUrl:new URL('runtime/sandbox-worker.js',base).href});
 el('assistant-status').textContent='Runtime ready. Connect a model below for natural language.';
}catch(e){el('assistant-status').textContent='Runtime unavailable. The local map and commands still work.';console.error(e)}
