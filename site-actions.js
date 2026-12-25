import {planner} from './planner.js';
export function registerActions(actions){
 actions.register({name:"read_room",effect:"read",description:"Read the current anonymous request, occupied seats, highlighted plan, map version, ranked valid groups and exclusion counts (each block counted under the first rule it fails: occupied, notStepFree, bay, aisle). A bay replaces one seat. Rank is lower for closer rows and then more central seats.",
 inputSchema:{type:"object",properties:{},additionalProperties:false},execute:()=>planner.read()});
 actions.register({name:"preview_group",effect:"write",description:"Reversibly highlight one exact group from read_room on the local map at the returned version. Never a reservation. Only when the visitor requests a preview.",
 inputSchema:{type:"object",properties:{ids:{type:"array",items:{type:"string"},minItems:1,maxItems:4},version:{type:"integer"}},required:["ids","version"],additionalProperties:false},
 execute:({ids,version})=>{const x=planner.preview(ids,version);if(x.ok)document.dispatchEvent(new Event('seatwise-change'));return x;}});
}
