// Approximate geographic waypoints; not navigational or confirmed transport paths.
const RM={
London:[51.507,-0.128],Tashkent:[41.30,69.24],Samarkand:[39.65,66.96],Bukhara:[39.77,64.42],Khiva:[41.38,60.36],Urgench:[41.55,60.63],Almaty:[43.24,76.89],Bishkek:[42.87,74.60],"Issyk-Kul":[42.65,77.08],Karakol:[42.49,78.39],Naryn:[41.43,76.0],"Tash Rabat":[40.82,75.29],Torugart:[40.55,75.40],Kashgar:[39.47,75.99],"Karakul Lake":[38.44,75.06],Tashkurgan:[37.77,75.23],Turpan:[42.95,89.19],Dunhuang:[40.14,94.66],Jiayuguan:[39.77,98.29],Zhangye:[38.93,100.45],Beijing:[39.90,116.40],Ulaanbaatar:[47.92,106.92],Gobi:[43.57,104.43],Seoul:[37.57,126.98],Gyeongju:[35.86,129.22],Busan:[35.18,129.08],Fukuoka:[33.59,130.40],Hiroshima:[34.39,132.46],Miyajima:[34.30,132.32],Kyoto:[35.01,135.77],Tokyo:[35.68,139.76],Shanghai:[31.23,121.47]};
const RL={1:["flight","London","Tashkent"],3:["rail","Tashkent","Samarkand"],6:["rail","Samarkand","Bukhara"],8:["road","Bukhara","Khiva"],10:["road","Khiva","Urgench"],12:["road","Almaty","Bishkek"],13:["road","Bishkek","Issyk-Kul"],14:["road","Issyk-Kul","Karakol"],16:["road","Karakol","Naryn"],17:["road","Naryn","Tash Rabat"],18:["road","Tash Rabat","Torugart","Kashgar"],22:["road","Kashgar","Karakul Lake","Tashkurgan"],23:["road","Tashkurgan","Karakul Lake","Kashgar"],24:["rail","Kashgar","Turpan"],27:["rail","Turpan","Dunhuang"],30:["rail","Dunhuang","Jiayuguan"],32:["rail","Jiayuguan","Zhangye"],33:["flight","Zhangye","Beijing"],36:["tbd","Beijing","Ulaanbaatar"],38:["flight","Ulaanbaatar","Gobi"],41:["flight","Gobi","Ulaanbaatar"],42:["flight","Ulaanbaatar","Seoul"],45:["rail","Seoul","Gyeongju"],47:["rail","Gyeongju","Busan"],48:["ferry","Busan","Fukuoka"],49:["rail","Fukuoka","Hiroshima"],50:["ferry","Hiroshima","Miyajima","Hiroshima"],51:["rail","Hiroshima","Kyoto"],53:["rail","Kyoto","Tokyo"],55:["flight","Tokyo","Shanghai"],56:["flight","Shanghai","London"]};
const RC={flight:"#8056b3",rail:"#167b91",road:"#ad5934",ferry:"#2674bb",tbd:"#68717b"};
let rv={x:0,y:0,w:1000,h:480},rd=1,rf="all",drag=null;
const rp=n=>{const [lat,lon]=RM[n];return [(lon+8)*6.5,(64-lat)*9]};
function routeMapInit(){
 const s=document.getElementById("routeSvg");if(s.dataset.ready)return;s.dataset.ready="1";
 const region=document.getElementById("routeRegion");[...new Set(T.map(d=>d.country))].forEach(n=>region.add(new Option(n,n)));const sel=document.getElementById("routeDay");T.forEach(d=>sel.add(new Option("Day "+d.day+" · "+d.route,d.day)));
 const ns="http://www.w3.org/2000/svg";
 function el(tag,attrs,parent=s){const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));parent.append(e);return e}
 // Geographic grid, not a basemap.
 for(let lon=0;lon<=140;lon+=20){let x=(lon+8)*6.5;el("line",{x1:x,y1:0,x2:x,y2:480,stroke:"#b9c8ca","stroke-width":1});el("text",{x:x+3,y:15,fill:"#52656b","font-size":12}).textContent=lon+"°E"}
 for(let lat=20;lat<=60;lat+=10){let y=(64-lat)*9;el("line",{x1:0,y1:y,x2:1000,y2:y,stroke:"#b9c8ca","stroke-width":1});el("text",{x:3,y:y-3,fill:"#52656b","font-size":12}).textContent=lat+"°N"}
 const legs=Object.entries(RL).map(([d,l])=>[+d,...l]);legs.push([10,"flight","Urgench","Almaty"]);
 legs.forEach(([d,m,...names])=>{const pts=names.map(n=>rp(n).join(",")).join(" ");const p=el("polyline",{points:pts,fill:"none",stroke:RC[m],"stroke-width":2.5,"stroke-dasharray":m==="road"?"5 3":"9 5","vector-effect":"non-scaling-stroke","data-mode":m,"data-day":d});p.classList.add("routeLeg")});
 Object.keys(RM).forEach(n=>{const [x,y]=rp(n),g=el("g",{transform:"translate("+x+" "+y+")",tabindex:0,role:"button","aria-label":n,"data-place":n});el("circle",{r:9,fill:"#fff",stroke:"#102a43","stroke-width":2},g);el("text",{x:9,y:-8,fill:"#102a43","font-size":16,"paint-order":"stroke",stroke:"#eef4f2","stroke-width":3},g).textContent=n;const choose=()=>{const days=T.filter(d=>d.route.includes(n)||RL[d.day]?.slice(1).includes(n)||(n==="Urgench"&&d.day===10));routeSelect(days[0]?.day||1,true)};g.onclick=choose;g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose()}}});
 s.addEventListener("pointerdown",e=>{if(e.target.closest("[data-place]"))return;drag={x:e.clientX,y:e.clientY,v:{...rv}};s.setPointerCapture(e.pointerId)});
 s.addEventListener("pointermove",e=>{if(!drag)return;const k=Math.max(rv.w/s.clientWidth,rv.h/s.clientHeight);rv.x=drag.v.x-(e.clientX-drag.x)*k;rv.y=drag.v.y-(e.clientY-drag.y)*k;routeView()});
 ["pointerup","pointercancel"].forEach(t=>s.addEventListener(t,()=>drag=null));
 s.addEventListener("wheel",e=>{e.preventDefault();routeZoom(e.deltaY<0?1.3:1/1.3)},{passive:false});
 routeSelect(1,false);routeView();routeGestures(s);
}
function routeView(){document.getElementById("routeSvg").setAttribute("viewBox",[rv.x,rv.y,rv.w,rv.h].join(" "))}
function routeZoom(f){const w=Math.max(45,Math.min(1000,rv.w/f)),h=w*.48;rv={x:rv.x+(rv.w-w)/2,y:rv.y+(rv.h-h)/2,w,h};routeView()}
function routeReset(){rv={x:0,y:0,w:1000,h:480};routeView()}
function routeFilter(v){rf=v;document.querySelectorAll(".routeLeg").forEach(p=>p.style.display=v==="all"||p.dataset.mode===v?"":"none")}
function routeSelect(n,focus=true){
 rd=Number(n);const d=T[rd-1];if(!d)return;document.getElementById("routeDay").value=rd;
 const l=RL[rd],names=l?l.slice(1):Object.keys(RM).filter(n=>d.route.includes(n));if(rd===10)names.push("Almaty");
 document.querySelectorAll(".routeLeg").forEach(p=>{p.setAttribute("stroke-width",+p.dataset.day===rd?4:2);p.setAttribute("opacity",+p.dataset.day===rd?1:.55)});
 document.querySelectorAll("[data-place]").forEach(g=>g.querySelector("circle").setAttribute("fill",names.includes(g.dataset.place)?"#e6b65d":"#fff"));
 document.getElementById("routeDetails").textContent="Hotel: "+d.hotel+" · Morning: "+d.morning+" · Afternoon: "+d.afternoon+" · Evening: "+d.evening;document.getElementById("routeInfo").textContent="Day "+rd+" · "+d.date+" · "+d.route+" — "+d.transport+" ("+d.journeyTime+"). Provisional.";
 if(focus&&names.length){const pts=names.map(rp),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),w=Math.min(1000,Math.max(70,Math.max(...xs)-Math.min(...xs)+80,(Math.max(...ys)-Math.min(...ys)+40)/.48));rv={x:(Math.min(...xs)+Math.max(...xs)-w)/2,y:(Math.min(...ys)+Math.max(...ys)-w*.48)/2,w,h:w*.48};routeView()}
}
function routeExternal(){maps(T[rd-1].route.split(" → ").pop())}

function routeFullscreen(force){const p=document.getElementById("routePanel"),on=typeof force==="boolean"?force:!p.classList.contains("routeExpanded");p.classList.toggle("routeExpanded",on);document.body.classList.toggle("routeLocked",on);document.getElementById("routeFull").textContent=on?"Exit full screen":"Expand full screen";if(on)p.scrollTop=0}
function routeStep(delta){const stops=[1,...Object.keys(RL).map(Number).filter(n=>n!==1)];const n=delta>0?stops.find(n=>n>rd):stops.slice().reverse().find(n=>n<rd);if(n)routeSelect(n)}
function routeRegion(country){if(!country)return;const days=T.filter(d=>d.country===country);const names=Object.keys(RM).filter(n=>days.some(d=>d.route.includes(n)||RL[d.day]?.slice(1).includes(n))).filter(n=>n!=="London");if(!names.length)return;routeSelect(days[0].day,false);const pts=names.map(rp),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const w=Math.min(1000,Math.max(80,Math.max(...xs)-Math.min(...xs)+70,(Math.max(...ys)-Math.min(...ys)+40)/.48));rv={x:(Math.min(...xs)+Math.max(...xs)-w)/2,y:(Math.min(...ys)+Math.max(...ys)-w*.48)/2,w,h:w*.48};routeView()}
function routeOnline(){const d=T[rd-1],n=Object.keys(RM).filter(n=>d.route.includes(n)||RL[rd]?.slice(1).includes(n)).pop();const p=RM[n];if(p)open("https://www.openstreetmap.org/#map=11/"+p[0]+"/"+p[1],"_blank","noopener");else routeExternal()}
function routeGestures(s){let distance=0;s.addEventListener("touchstart",e=>{if(e.touches.length===2){drag=null;distance=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);e.preventDefault()}},{passive:false});s.addEventListener("touchmove",e=>{if(e.touches.length===2){e.preventDefault();drag=null;const next=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);if(distance>0&&next>0)routeZoom(next/distance);distance=next}},{passive:false});s.addEventListener("touchend",()=>{distance=0;drag=null});s.addEventListener("touchcancel",()=>{distance=0;drag=null})}
