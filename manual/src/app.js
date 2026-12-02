(function(){
// Adaptado del manual de referencia (App Compromisos v0.5). SIDE e INDEX se arman leyendo el DOM.
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const APP="Gestión de Objetivos VP RRII";

// ---- estructura a partir del contenido
const SIDE=$$(".page").filter(p=>p.id!=="home").map(p=>({id:p.id,t:p.dataset.title,a:p.id.startsWith("a"),
  s:$$("h2[id]",p).map(h=>({id:h.id,t:h.textContent.replace(/^#/,"").trim()}))}));
const INDEX=[];
SIDE.forEach(c=>{const p=document.getElementById(c.id);let cur=null,buf=[];
  const flush=()=>{if(cur)INDEX.push({ch:c.id,id:cur.id,c:c.t,s:cur.t,t:buf.join(" ").replace(/\s+/g," ").trim()})};
  [...p.children].forEach(el=>{if(el.tagName==="H2"&&el.id){flush();cur={id:el.id,t:el.textContent.replace(/^#/,"").trim()};buf=[]}
    else if(cur)buf.push(el.textContent);else if(el.tagName!=="H1"){cur=cur||null;if(!INDEX.find(x=>x.id===c.id))INDEX.push({ch:c.id,id:c.id,c:c.t,s:c.t,t:el.textContent.replace(/\s+/g," ").trim()})}});
  flush()});
// anclas "#" en cada h2 y navegacion anterior/siguiente
SIDE.forEach((c,i)=>{const p=document.getElementById(c.id);
  $$("h2[id]",p).forEach(h=>{if(!$(".anchor",h))h.insertAdjacentHTML("afterbegin",`<a class="anchor" href="#${c.id}/${h.id}" aria-label="Enlace a esta sección">#</a>`)});
  const prev=SIDE[i-1],next=SIDE[i+1];
  p.insertAdjacentHTML("beforeend",`<nav class="pn">${prev?`<a href="#${prev.id}"><small>Anterior</small>${esc(prev.t)}</a>`:"<span></span>"}${next?`<a href="#${next.id}" class="next"><small>Siguiente</small>${esc(next.t)}</a>`:""}</nav>`)});

const byTitle=p=>SIDE.find(c=>c.t.startsWith(p));
const secByTitle=p=>{for(const c of SIDE){const s=c.s.find(x=>x.t.startsWith(p)||x.t.includes(p));if(s)return{c:c.id,s:s.id}}return null};
const secLink=p=>{const r=secByTitle(p);return r?r.c+"/"+r.s:SIDE[0].id};

// ---- roles y etapas
const ROLES=window.MANUAL_ROLES, STAGES=window.MANUAL_STAGES, ROLECOL=window.MANUAL_ROLECOL;

// ---- tema
const root=document.documentElement;
const savedTheme=store.get("ovp-theme"); if(savedTheme) root.dataset.theme=savedTheme;
$("#themeBtn").onclick=()=>{const dark=getComputedStyle(root).getPropertyValue("--bg").trim()==="#0f171c";const t=dark?"light":"dark";root.dataset.theme=t;store.set("ovp-theme",t)};

// ---- barra lateral
function currentId(){const h=location.hash.replace("#","");return (h.split("/")[0])||"home"}
function buildSide(){
  const cur=currentId();
  let h=`<a href="#home" data-id="home" class="${cur==="home"?"on":""}">Inicio</a><div class="grp">Capítulos</div>`;
  const row=c=>{const on=c.id===cur;return `<a href="#${c.id}" data-id="${c.id}" class="${on?"on":""}">${esc(c.t)}</a>`+(on&&c.s.length?`<div class="sub">${c.s.map(s=>`<a href="#${c.id}/${s.id}" data-sec="${s.id}">${esc(s.t)}</a>`).join("")}</div>`:"")};
  h+=SIDE.filter(c=>!c.a).map(row).join("");
  h+=`<div class="grp">Anexos</div>`+SIDE.filter(c=>c.a).map(row).join("");
  $("#side").innerHTML=h;
}

// ---- ruteo
function route(){
  const [id,sec]=(location.hash.replace("#","")||"home").split("/");
  let page=document.getElementById(id); if(!page||!page.classList.contains("page")){page=$("#home")}
  $$(".page").forEach(p=>p.hidden=p!==page);
  document.title=(page.id==="home"?"":(page.dataset.title+" — "))+"Manual de usuario — "+APP;
  buildSide(); document.body.classList.remove("menu"); $("#results").hidden=true;
  if(sec&&document.getElementById(sec)){document.getElementById(sec).scrollIntoView();flash(document.getElementById(sec))}
  else window.scrollTo(0,0);
  $("#main").focus({preventScroll:true});
  spy();
}
function flash(el){el.animate([{background:"#ffe38a66"},{background:"transparent"}],{duration:1600})}
window.addEventListener("hashchange",route);

// ---- inicio: roles, etapas, accesos
const rolesEl=$("#roles"),panel=$("#rolePanel"),stagesEl=$("#stages");
function renderStages(role){
  stagesEl.innerHTML=STAGES.map(s=>{const c=byTitle(s.n+".");return `<li><a href="#${c?c.id:""}" class="${role&&!s.roles.includes(role)?"dim":""}" style="--c:${s.col}"><b>${esc(s.t)}</b><small>${esc(s.quien)}</small></a></li>`}).join("");
}
rolesEl.innerHTML=Object.keys(ROLES).map(r=>`<button class="role" aria-pressed="false" data-r="${esc(r)}" style="border-top:4px solid ${ROLECOL[r]}"><b>${esc(r)}</b><span>${esc(ROLES[r].short)}</span></button>`).join("");
rolesEl.onclick=e=>{const b=e.target.closest(".role");if(!b)return;
  const r=b.dataset.r,same=b.getAttribute("aria-pressed")==="true";
  $$(".role").forEach(x=>x.setAttribute("aria-pressed","false"));
  if(same){panel.hidden=true;renderStages(null);return}
  b.setAttribute("aria-pressed","true");
  const R=ROLES[r];const mat=byTitle("Anexo A");
  const steps=R.caps.map(n=>byTitle(n+".")).filter(Boolean);
  panel.hidden=false;panel.innerHTML=`<h3>${esc(r)}</h3><p>${esc(R.desc)}</p><div class="mini">Tus capítulos:</div><div class="acts">${steps.map(c=>`<a href="#${c.id}">${esc(c.t)}</a>`).join("")}</div><p class="mini">Antes de empezar leé los capítulos <a href="#${byTitle("2.").id}">2. Conceptos básicos</a> y <a href="#${byTitle("3.").id}">3. Recorrido por las pantallas</a>. Para ver qué podés hacer con tu rol: <a href="#${mat.id}" data-role="${esc(r)}" class="tomat">matriz de permisos</a>.</p>`;
  renderStages(r);setVar(r);
};
panel.onclick=e=>{const a=e.target.closest(".tomat");window.__roleFilter=a?a.dataset.role:null};
renderStages(null);
// ---- variantes de captura por rol: <div class="rolevar"><figure data-rol="X">...</figure>...</div>
function setVar(r){$$(".rolevar").forEach(v=>{const f=$$("figure[data-rol]",v);const t=f.find(x=>x.dataset.rol===r)?r:f[0].dataset.rol;
  f.forEach(x=>x.hidden=x.dataset.rol!==t);$$(".rvtabs button",v).forEach(b=>b.setAttribute("aria-pressed",b.dataset.r===t))});
  if(r)try{localStorage.setItem("ovp-rol",r)}catch(e){}}
$$(".rolevar").forEach(v=>{const bar=document.createElement("div");bar.className="rvtabs";
  bar.innerHTML=`<span>Así se ve con el rol:</span>`+$$("figure[data-rol]",v).map(f=>`<button data-r="${esc(f.dataset.rol)}" style="--rc:${ROLECOL[f.dataset.rol.split(" ")[0]]||"var(--blue)"}">${esc(f.dataset.rol)}</button>`).join("");
  v.prepend(bar);bar.onclick=e=>{const b=e.target.closest("button");if(b)setVar(b.dataset.r)}});
let rolGuardado=null;try{rolGuardado=localStorage.getItem("ovp-rol")}catch(e){}
setVar(rolGuardado);
const quick=[["Primeros pasos","Qué es la aplicación y cómo se usa",byTitle("1.").id],["Cómo usar la interfaz","Paneles, confirmaciones y mensajes",secLink("1.5")],["Cómo se calcula el avance","Resultados clave, iniciativas y objetivos",secLink("2.4")],["Matriz de permisos","Qué podés hacer según tu rol",byTitle("Anexo A").id],["Preguntas frecuentes","Respuestas a las dudas más comunes",secLink("Preguntas frecuentes")],["Mensajes de la aplicación","Confirmaciones, avisos y errores",secLink("Mensajes de confirmación")],["Glosario","Términos usados en la aplicación",byTitle("Anexo B").id],["Próximamente","Funciones que todavía no están disponibles",byTitle("Anexo C").id]];
$("#quick").innerHTML=quick.map(q=>`<a href="#${q[2]}"><b>${q[0]}</b><small>${q[1]}</small></a>`).join("");
$("#ver").textContent=window.MANUAL_VERSION;$("#fecha").textContent=window.MANUAL_FECHA;

// ---- matriz con filtro por rol
(function(){
  const t=$("#matriz");if(!t)return;
  const wrap=t.closest(".tablewrap");const chips=document.createElement("div");chips.className="chips";
  const roles=["Todos",...Object.keys(ROLES)];
  chips.innerHTML=roles.map((r,i)=>`<button aria-pressed="${i===0}">${r}</button>`).join("");
  wrap.parentNode.insertBefore(chips,wrap);
  const cols=$$("thead th",t).map(th=>th.textContent.trim());
  function apply(r){$$("button",chips).forEach(b=>b.setAttribute("aria-pressed",b.textContent===r));
    const ci=cols.indexOf(r);
    $$("tr",t).forEach(tr=>[...tr.children].forEach((td,i)=>{td.hidden=r!=="Todos"&&i>0&&i!==ci}))}
  chips.onclick=e=>{const b=e.target.closest("button");if(b)apply(b.textContent)};
  window.addEventListener("hashchange",()=>{if(window.__roleFilter&&location.hash.slice(1)===t.closest(".page").id){apply(window.__roleFilter);window.__roleFilter=null}});
})();

// ---- buscador
const q=$("#q"),res=$("#results");let sel=-1,hits=[];
function search(v){
  const toks=norm(v).split(/\s+/).filter(x=>x.length>1);if(!toks.length)return[];
  return INDEX.map(x=>{
    const nt=norm(x.t),ns=norm(x.s+" "+x.c);let sc=0;
    for(const t of toks){const a=nt.split(t).length-1,b=ns.includes(t)?1:0;if(!a&&!b)return null;sc+=Math.min(a,6)+b*8}
    return{x,sc,nt,toks}}).filter(Boolean).sort((a,b)=>b.sc-a.sc).slice(0,12);
}
function snippet(h){
  const i=Math.max(0,h.nt.indexOf(h.toks[0])-60);const raw=h.x.t.slice(i,i+170);let s=esc(raw);
  h.toks.forEach(t=>{s=s.replace(new RegExp("("+t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","ig"),"<mark>$1</mark>")});
  return (i>0?"…":"")+s+"…";
}
function show(){
  hits=search(q.value);sel=-1;
  if(!q.value.trim()){res.hidden=true;return}
  res.hidden=false;
  res.innerHTML=hits.length?hits.map((h,i)=>`<a href="#${h.x.ch}${h.x.id!==h.x.ch?"/"+h.x.id:""}" data-i="${i}"><small>${esc(h.x.c)}</small><b>${esc(h.x.s)}</b><div class="sn">${snippet(h)}</div></a>`).join(""):'<a><b>Sin resultados</b><small>Probá con otras palabras, por ejemplo “avance” o “tarea”.</small></a>';
}
q.oninput=show;q.onfocus=show;
q.onkeydown=e=>{const items=$$("a[data-i]",res);
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();sel=(sel+(e.key==="ArrowDown"?1:-1)+items.length)%items.length;items.forEach((a,i)=>a.classList.toggle("sel",i===sel));items[sel]&&items[sel].scrollIntoView({block:"nearest"})}
  else if(e.key==="Enter"&&items.length){location.hash=(items[Math.max(sel,0)]).getAttribute("href");res.hidden=true;q.blur()}
  else if(e.key==="Escape"){res.hidden=true;q.blur()}};
res.onclick=e=>{if(e.target.closest("a[data-i]")){res.hidden=true;q.value=""}};
document.addEventListener("click",e=>{if(!e.target.closest(".search"))res.hidden=true});
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();q.focus();q.select()}});

// ---- zoom de capturas
const lb=$("#lightbox"),lbi=$("img",lb),lbp=$("p",lb);
function openLb(img){lbi.src=img.src;lbi.alt=img.alt;lbp.textContent=img.alt;lb.hidden=false}
document.addEventListener("click",e=>{const im=e.target.closest("figure img");if(im)openLb(im)});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches("figure img"))openLb(e.target);if(e.key==="Escape")lb.hidden=true});
lb.onclick=()=>lb.hidden=true;
$$("figure img").forEach(im=>{im.tabIndex=0;im.loading="lazy";im.decoding="async";
  const f=im.closest("figure");if(f&&!$("figcaption",f))f.insertAdjacentHTML("beforeend",`<figcaption>${esc(im.alt)}</figcaption>`)});

// ---- menu movil, progreso y resaltado de seccion
$("#menuBtn").onclick=()=>document.body.classList.toggle("menu");
$("#scrim").onclick=()=>document.body.classList.remove("menu");
function spy(){
  const h=document.documentElement,p=h.scrollTop/(h.scrollHeight-h.clientHeight||1);$("#progress").style.width=(p*100)+"%";
  const page=$$(".page").find(x=>!x.hidden);if(!page)return;
  let cur=null;$$("h2[id]",page).forEach(x=>{if(x.getBoundingClientRect().top<140)cur=x.id});
  $$("#side .sub a").forEach(a=>a.classList.toggle("on",a.dataset.sec===cur));
}
window.addEventListener("scroll",spy,{passive:true});
route();
})();
