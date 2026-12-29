// Personal schedule overrides are separate from the provisional trip data.
// A day may have multiple ticketed legs and older routes remain recoverable.
const SCHEDULE_KEY="sr56.schedules.v1";
const MODES=["","Flight","Train","Ferry","Car / driver","Bus / coach","Other"];
const FIELDS={mode:20,from:180,to:180,service:80,departDate:10,departTime:5,arriveDate:10,arriveTime:5,reference:120,note:500};
function validDate(v){
 if(!v)return true;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
 const d=new Date(v+"T00:00:00Z");
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v;
}
function validTime(v){return !v||/^([01]\d|2[0-3]):[0-5]\d$/.test(v)}
function validSchedules(rows){
 if(!Array.isArray(rows)||rows.length>300||JSON.stringify(rows).length>600000)return false;
 const keys=new Set();
 return rows.every(r=>{
  if(!r||typeof r.dayId!=="string"||!/^SR56-D(?:0[1-9]|[1-4]\d|5[0-6])$/.test(r.dayId)||typeof r.route!=="string"||!r.route||r.route.length>250||!Array.isArray(r.legs)||!r.legs.length||r.legs.length>12)return false;
  const key=JSON.stringify([r.dayId,r.route]);if(keys.has(key))return false;keys.add(key);
  return r.legs.every(l=>l&&Object.keys(l).length===Object.keys(FIELDS).length&&Object.entries(FIELDS).every(([k,max])=>typeof l[k]==="string"&&l[k].length<=max)&&MODES.includes(l.mode)&&validDate(l.departDate)&&validDate(l.arriveDate)&&validTime(l.departTime)&&validTime(l.arriveTime)&&(!l.departTime||l.departDate)&&(!l.arriveTime||l.arriveDate)&&Object.values(l).some(Boolean));
 });
}
let scheduleLoadError=false;
let S=(()=>{
 try{const raw=localStorage.getItem(SCHEDULE_KEY);if(raw===null)return [];const v=JSON.parse(raw);if(validSchedules(v))return v;}
 catch{}
 scheduleLoadError=true;return [];
})();
function currentSchedule(d){return S.find(r=>r.dayId===d.id&&r.route===d.route)}
function scheduleCount(d){const r=currentSchedule(d);return r?r.legs.length:0}
function scheduleSummary(d){const n=scheduleCount(d);return n? n+" saved leg"+(n===1?"":"s"):"No confirmed details entered"}
function scheduleLegSummary(l,i){
 const title=[l.mode,l.service].filter(Boolean).join(" · ")||"Travel leg "+(i+1);
 const route=[l.from,l.to].filter(Boolean).join(" → ");
 return `<div class="schedule-summary"><b>${safe(title)}</b>${route?`<div>${safe(route)}</div>`:""}${l.departDate?`<div>Depart (local): ${safe(l.departDate)} ${safe(l.departTime)}</div>`:""}${l.arriveDate?`<div>Arrive (local): ${safe(l.arriveDate)} ${safe(l.arriveTime)}</div>`:""}${l.reference?`<div>Booking ref: ${safe(l.reference)}</div>`:""}${l.note?`<div class="schedule-note">${safe(l.note)}</div>`:""}</div>`;
}
function scheduleDisplay(n){
 const d=T[n-1],el=$("#schedulePanel"),r=currentSchedule(d),archives=S.filter(x=>x.dayId===d.id&&x.route!==d.route);
 if(!el)return;
 el.innerHTML=`<label>MY TRAVEL SCHEDULE</label><h3>Actual service details</h3><p>Enter details when confirmed. The original itinerary estimate and booking status stay separate. Times are local at each station/airport; overnight arrivals may use the next date.</p>${scheduleLoadError?`<p role="alert">Saved travel schedules could not be read. Restore a valid backup before editing; existing raw data has not been overwritten.</p>`:""}${r?r.legs.map(scheduleLegSummary).join(""):`<p>No service details saved yet. 2028 schedules remain provisional.</p>`}${archives.length?`<details class="schedule-archive"><summary>Saved details for earlier routes (${archives.length})</summary><p>These do not apply to the current itinerary.</p>${archives.map(a=>`<b>${safe(a.route)}</b>${a.legs.map(scheduleLegSummary).join("")}`).join("")}</details>`:""}<button class="primary" id="editSchedule" ${scheduleLoadError?"disabled":""}>Edit transport</button>`;
 el.querySelector("#editSchedule").onclick=()=>scheduleEditor(n);
}
function blankLeg(){return Object.fromEntries(Object.keys(FIELDS).map(k=>[k,""]))}
function scheduleEditor(n){
 const d=T[n-1],panel=$("#schedulePanel"),old=currentSchedule(d);
 if(scheduleLoadError)return;
 // Inputs live in the form until Save; cancelling does not modify storage.
 panel.innerHTML=`<label>MY TRAVEL SCHEDULE</label><h3>Edit transport</h3><p>Day ${n} · ${safe(d.date)} · ${safe(d.route)}. Add a separate leg for every ticket or transfer. Leave unknown details blank.</p><form id="scheduleForm" class="schedule-form"><div id="scheduleLegs"></div><button type="button" class="soft" id="addScheduleLeg">+ Add another leg</button><p id="scheduleError" role="alert"></p><button class="primary" type="submit">Save schedule offline</button><button class="soft" type="button" id="cancelSchedule">Cancel changes</button></form>`;
 const list=panel.querySelector("#scheduleLegs"),add=panel.querySelector("#addScheduleLeg"),error=panel.querySelector("#scheduleError");
 const renumber=()=>{
  const entries=[...list.children];
  entries.forEach((card,i)=>{
   card.querySelector("legend").textContent="Leg "+(i+1);
   card.querySelector("[data-action=up]").disabled=i===0;
   card.querySelector("[data-action=down]").disabled=i===entries.length-1;
  });
  add.disabled=entries.length>=12;
 };
 function addLeg(l){
  const card=document.createElement("fieldset");card.className="schedule-leg";
  const field=(k,label,type="text")=>`<label>${label}<input name="${k}" type="${type}" ${type==="text"?`maxlength="${FIELDS[k]}"`:""} value="${safe(l[k])}" autocomplete="off"></label>`;
  card.innerHTML=`<legend>Leg</legend><label>Transport type<select name="mode">${MODES.map(m=>`<option value="${safe(m)}" ${m===l.mode?"selected":""}>${safe(m||"Not yet known")}</option>`).join("")}</select></label>${field("from","From (station / airport)")}${field("to","To (station / airport)")}${field("service","Flight / train / service number")}<div class="schedule-times">${field("departDate","Departure date","date")}${field("departTime","Local time","time")}</div><div class="schedule-times">${field("arriveDate","Arrival date","date")}${field("arriveTime","Local time","time")}</div>${field("reference","Booking reference")}<label>Notes<textarea name="note" maxlength="500" rows="2">${safe(l.note)}</textarea></label><div class="schedule-actions"><button type="button" data-action="up" aria-label="Move leg up">↑</button><button type="button" data-action="down" aria-label="Move leg down">↓</button><button type="button" data-action="remove">Remove leg</button></div>`;
  card.querySelector("[data-action=up]").onclick=()=>{if(card.previousElementSibling)list.insertBefore(card,card.previousElementSibling);renumber()};
  card.querySelector("[data-action=down]").onclick=()=>{if(card.nextElementSibling)list.insertBefore(card.nextElementSibling,card);renumber()};
  card.querySelector("[data-action=remove]").onclick=()=>{card.remove();renumber()};
  list.append(card);renumber();
 }
 (old?old.legs:[blankLeg()]).forEach(addLeg);
 add.onclick=()=>{if(list.children.length<12)addLeg(blankLeg())};
 panel.querySelector("#cancelSchedule").onclick=()=>scheduleDisplay(n);
 panel.querySelector("form").onsubmit=(event)=>{
  event.preventDefault();error.textContent="";
  const legs=[...list.children].map(card=>Object.fromEntries(Object.keys(FIELDS).map(k=>[k,card.querySelector(`[name="${k}"]`).value.trim()]))).filter(l=>Object.values(l).some(Boolean));
  const next=S.filter(r=>r.dayId!==d.id||r.route!==d.route);
  if(legs.length)next.push({dayId:d.id,route:d.route,legs});
  if(!validSchedules(next)){error.textContent="Check that each entered time has a date and that dates/fields are valid. A maximum of 12 legs per day is allowed.";return}
  if(!legs.length&&old&&!confirm("Remove all saved legs for this route?"))return;
  try{localStorage.setItem(SCHEDULE_KEY,JSON.stringify(next))}
  catch{error.textContent="Could not save the schedule. Device storage may be full.";return}
  S=next;snapshot();scheduleDisplay(n);toast("Travel schedule saved offline");
 };
}
