const START=new Date(TRIP.start+"T09:00:00+01:00"),CAP=TRIP.cap;let day=1;
let E=JSON.parse(localStorage.getItem("sr56.expenses")||"[]"),N=JSON.parse(localStorage.getItem("sr56.notes")||"{}"),B=JSON.parse(localStorage.getItem("sr56.bookings")||"{}"),D=JSON.parse(localStorage.getItem("sr56.documents")||"[]");
const safe=s=>String(s??"").replace(/[&<>"\x27]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","\x27":"&#39;"}[c]));
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],money=n=>"£"+Number(n||0).toLocaleString("en-GB",{maximumFractionDigits:0});
function nav(id,b){$$(".screen").forEach(x=>x.classList.remove("active"));$("#"+id).classList.add("active");$$("nav button").forEach(x=>x.classList.remove("active"));if(b)b.classList.add("active");if(id==="bookings")bookings();if(id==="budget")budget();if(id==="documents")docs();if(id==="more")backupStatus();if(id==="map"&&typeof routeMapInit==="function")routeMapInit();scrollTo(0,0)}
function toast(t){let x=$("#toast");x.textContent=t;x.style.display="block";setTimeout(()=>x.style.display="none",2000)}
function maps(q){open("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(q),"_blank")}
function home(){let diff=START-new Date();day=diff>0?1:Math.min(56,Math.max(1,Math.floor(-diff/86400000)+1));let d=T[day-1];$("#route").textContent=d.route;$("#activity").textContent=d.morning+" · "+d.afternoon;$("#country").textContent=d.country;$("#hday").textContent="Day "+day;$("#count").textContent=diff>0?Math.floor(diff/86400000)+" days "+Math.floor((diff%86400000)/3600000)+" hours":"Day "+day+" of 56";$("#prog").style.width=(day/56*100)+"%";let planned=T.reduce((s,x)=>s+x.planned,0);$("#budgetLeft").textContent=money(CAP-planned)}
function journey(){let h="",c="";T.forEach(d=>{if(c!==d.country){c=d.country;h+=`<h3 class="section">${c}</h3>`}h+=`<button class="day" onclick="openDay(${d.day})"><span class="num">${d.day}</span><span class="copy"><span class="country">${d.date}</span><b>${d.route}</b><em>${d.morning}</em></span><b>›</b></button>`});$("#journey").innerHTML=h}
function openDay(n){day=n;let d=T[n-1],st=B[d.id]||d.status;$("#detail").innerHTML=`<button class="back" onclick="nav('journeyScreen')">‹ Journey</button><div class="country">${d.country} · ${d.date}</div><h1>Day ${n}</h1><h2>${d.route}</h2><div class="card timeline"><label>TIMELINE</label><div><b>Morning</b><p>${d.morning}</p></div><div><b>Afternoon</b><p>${d.afternoon}</p></div><div><b>Evening</b><p>${d.evening}</p></div></div><div class="card"><label>STAY</label><h3>${d.hotel}</h3><button class="soft" onclick='maps(${JSON.stringify(d.hotel+" "+d.route)})'>Open hotel in Maps ↗</button></div><div class="card"><label>TRANSPORT / TICKET</label><h3>${d.transport}</h3><p>${d.journeyTime}</p><div class="status">Status: <b>${st}</b></div><button class="soft" onclick="nav('bookings')">Manage booking status →</button></div><div class="card" id="schedulePanel"></div><div class="card"><label>PLANNED COST</label><h3>${money(d.planned)} pp</h3></div><div class="card"><label>MAP</label><button class="soft" onclick='maps(${JSON.stringify(d.route)})'>Open this day in Maps ↗</button></div><div class="card"><label>JOURNAL NOTE</label><textarea id="note">${safe(N[n]||"")}</textarea><button class="primary" onclick="saveNote(${n})">Save offline</button></div>`;nav("detail");scheduleDisplay(n)}
function saveNote(n){N[n]=$("#note").value;localStorage.setItem("sr56.notes",JSON.stringify(N));snapshot();toast("Note saved offline")}
function bookings(){let booked=0;$("#bookingList").innerHTML=T.map(d=>{let s=B[d.id]||"Estimated";if(s==="Booked"||s==="Paid")booked++;return `<div class="card booking"><span class="country">Day ${d.day} · ${d.country}</span><h3>${d.route}</h3><p>${d.transport}</p><button class="soft" onclick="openDay(${d.day});document.getElementById('schedulePanel').scrollIntoView({block:'start'})">Travel schedule · ${scheduleSummary(d)} →</button><select onchange="setBooking('${d.id}',this.value)"><option ${s==="Estimated"?"selected":""}>Estimated</option><option ${s==="Quoted"?"selected":""}>Quoted</option><option ${s==="Booked"?"selected":""}>Booked</option><option ${s==="Paid"?"selected":""}>Paid</option></select></div>`}).join("");$("#bookedCount").textContent=booked+" / 56"}
function setBooking(id,v){B[id]=v;localStorage.setItem("sr56.bookings",JSON.stringify(B));snapshot();bookings();toast("Booking status updated")}
function budget(){let planned=T.reduce((s,x)=>s+x.planned,0),actual=E.reduce((s,x)=>s+x.a,0),by={};T.forEach(x=>by[x.country]=(by[x.country]||0)+x.planned);$("#budgetSummary").textContent=money(planned)+" planned · "+money(CAP-planned)+" reserve · "+money(actual)+" actual spend logged";$("#countryBudget").innerHTML=Object.entries(by).map(([c,v])=>`<div class="row"><span>${c}</span><b>${money(v)}</b></div>`).join("")}
function addExpense(){let d=$("#ed").value.trim(),a=Number($("#ea").value),c=$("#ec").value;if(!d||!Number.isFinite(a)||a<=0)return toast("Enter description and amount");E.push({id:Date.now(),d,a,c,day});localStorage.setItem("sr56.expenses",JSON.stringify(E));snapshot();$("#ed").value="";$("#ea").value="";expenses();home();toast("Expense saved offline")}
function expenses(){let total=E.reduce((s,e)=>s+e.a,0);$("#spent").textContent="£"+total.toFixed(2);$("#expenseList").innerHTML=E.length?E.map(e=>`<div class="row"><span>${safe(e.d)}<br><small>Day ${safe(e.day)} · ${safe(e.c)}</small></span><b>£${e.a.toFixed(2)}</b></div>`).join(""):"<p>No expenses yet.</p>"}
function addDoc(){let n=$("#docName").value.trim(),r=$("#docRef").value.trim();if(!n)return toast("Enter a document name");D.push({id:Date.now(),name:n,ref:r});localStorage.setItem("sr56.documents",JSON.stringify(D));snapshot();$("#docName").value="";$("#docRef").value="";docs();toast("Document reference saved offline")}
function docs(){$("#docList").innerHTML=D.length?D.map(x=>`<div class="card"><h3>${safe(x.name)}</h3><p>${safe(x.ref||"No reference added")}</p></div>`).join(""):"<div class='card'><p>No document references yet.</p></div>"}
function notify(){if(!("Notification"in window))return toast("Notifications unavailable");Notification.requestPermission().then(p=>toast(p==="granted"?"Alerts enabled":"Permission not granted"))}
function install(){toast("iPhone: Share → Add to Home Screen. Android: browser menu → Install app.")}

function exportBackup(){
 if(scheduleLoadError)return toast("Travel schedules could not be read. Restore a valid backup first.");
 const payload=backupPayload();
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="SilkRoute56-backup-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("Backup file prepared");
}
async function importBackup(input){
 const file=input.files&&input.files[0];if(!file)return;
 try{
  if(file.size>2000000)throw Error("Backup file exceeds 2 MB");
  const payload=JSON.parse(await file.text()),d=payload.data;
  if(payload.format!=="silkroute56-backup"||![1,2].includes(payload.version)||!d||!Array.isArray(d.expenses)||!Array.isArray(d.documents)||!d.notes||typeof d.notes!=="object"||Array.isArray(d.notes)||!d.bookings||typeof d.bookings!=="object"||Array.isArray(d.bookings))throw Error("Not a supported SilkRoute 56 backup");
  if(d.expenses.length>10000||d.documents.length>10000||d.expenses.some(x=>!x||typeof x.d!=="string"||typeof x.a!=="number"||!Number.isFinite(x.a)||x.a<0||typeof x.c!=="string")||d.documents.some(x=>!x||typeof x.name!=="string"||typeof x.ref!=="string")||Object.values(d.notes).some(x=>typeof x!=="string")||Object.values(d.bookings).some(x=>!["Estimated","Quoted","Booked","Paid"].includes(x)))throw Error("Backup contains invalid records");
  if(payload.version===2&&!validSchedules(d.schedules))throw Error("Backup contains invalid travel schedules");
  const prompt=payload.version===2?"Restore this backup? This will REPLACE your current expenses, notes, booking statuses, document references and travel schedules on this device.":"Restore this older backup? This will REPLACE expenses, notes, booking statuses and document references but KEEP your current travel schedules.";
  if(!confirm(prompt))return;
  if(!snapshot())throw Error("Could not make a recovery point; save a backup and try again");
  const entries=[["sr56.expenses",d.expenses],["sr56.notes",d.notes],["sr56.bookings",d.bookings],["sr56.documents",d.documents]];
  if(payload.version===2)entries.push([SCHEDULE_KEY,d.schedules]);
  const previous=entries.map(([k])=>[k,localStorage.getItem(k)]);
  try{entries.forEach(([k,v])=>localStorage.setItem(k,JSON.stringify(v)))}
  catch(e){previous.forEach(([k,v])=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v));throw e}
  location.reload();
 }catch(e){toast("Restore failed: "+e.message)}finally{input.value=""}
}


const HISTORY="sr56.recovery.v1", CLOUD="sr56.cloudConfirmed.v1";
function backupPayload(){return {format:"silkroute56-backup",version:2,exportedAt:new Date().toISOString(),data:{expenses:E,notes:N,bookings:B,documents:D,schedules:S}}}
function history(){try{const h=JSON.parse(localStorage.getItem(HISTORY)||"[]");return Array.isArray(h)?h:[]}catch{return []}}
function snapshot(){
 try{
  if(scheduleLoadError)return true; // Do not create a misleading empty schedule snapshot.
  const p=backupPayload(),h=history(),encoded=JSON.stringify(p.data);
  if(h[0]&&JSON.stringify(h[0].data)===encoded)return true;
  h.unshift(p);h.splice(10);
  while(h.length>1&&JSON.stringify(h).length>1000000)h.pop();
  localStorage.setItem(HISTORY,JSON.stringify(h));return true;
 }catch(e){toast("Local recovery snapshot could not be saved. Export a backup.");return false}
}
function backupStatus(){
 const h=history(),last=localStorage.getItem(CLOUD),latest=h[0];
 const overdue=!last||Date.now()-Date.parse(last)>=86400000;
 const changed=latest&&(!last||Date.parse(latest.exportedAt)>Date.parse(last));
 $("#backupStatus").textContent=(last?"Last confirmed iCloud save: "+new Date(last).toLocaleString("en-GB"):"No confirmed iCloud backup yet")+(overdue||changed?" — backup recommended.":" — up to date.")+(latest?" Local snapshot: "+new Date(latest.exportedAt).toLocaleString("en-GB"):"");
 const list=$("#snapshotList");list.replaceChildren();
 h.forEach((p,i)=>{const b=document.createElement("button");b.className="soft";b.textContent="Restore "+new Date(p.exportedAt).toLocaleString("en-GB");b.onclick=()=>restoreSnapshot(i);list.appendChild(b)});
}
function confirmCloudSaved(){if(confirm("Have you checked that the backup file is saved in iCloud Drive?")){localStorage.setItem(CLOUD,new Date().toISOString());backupStatus()}}
async function shareBackup(){
 if(scheduleLoadError)return toast("Travel schedules could not be read. Restore a valid backup first.");
 const p=backupPayload(),f=new File([JSON.stringify(p,null,2)],"SilkRoute56-backup-"+new Date().toISOString().slice(0,10)+".json",{type:"application/json"});
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:"SilkRoute 56 backup"});toast("Check iCloud Drive, then mark backup saved.")}else exportBackup()}catch(e){if(e.name!=="AbortError")exportBackup()}
}
async function restoreSnapshot(i){
 const p=history()[i];if(!p)return;
 const f=new File([JSON.stringify(p)],"recovery.json",{type:"application/json"});
 await importBackup({files:[f],value:""});
}
function backupReminder(){
 const last=localStorage.getItem(CLOUD),h=history(),changed=h[0]&&(!last||Date.parse(h[0].exportedAt)>Date.parse(last));
 const today=new Date().toDateString();
 if((changed||!last||Date.now()-Date.parse(last)>=86400000)&&localStorage.getItem("sr56.reminderDay")!==today){
 localStorage.setItem("sr56.reminderDay",today);toast("Backup recommended: More → Backup & restore");
 }
}

journey();expenses();docs();home();snapshot();backupReminder();setInterval(()=>{home();backupReminder()},60000);if("serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js");