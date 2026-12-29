'use strict';
/* Storage layer. Screens only call api.* — swap this file for a REST API later
   and no screen needs to change. Data lives in localStorage (this browser only). */
const DB_KEY='cms_db_v1', SESSION_KEY='cms_session_v1';
let DB=null;
function loadDB(){
  try{const raw=localStorage.getItem(DB_KEY); if(raw) DB=JSON.parse(raw);}catch(e){DB=null;}
  if(!DB||!DB._seq){DB=seedDB(); saveDB();}
}
function saveDB(){try{localStorage.setItem(DB_KEY,JSON.stringify(DB));}catch(e){toast('Could not save: storage is full or blocked.','error');}}
function todayStr(){return new Date().toISOString().slice(0,10);}
function nowStr(){const d=new Date();return d.toISOString().slice(0,10)+' '+d.toTimeString().slice(0,5);}
function session(){try{return JSON.parse(localStorage.getItem(SESSION_KEY))||null;}catch(e){return null;}}
function setSession(s){s?localStorage.setItem(SESSION_KEY,JSON.stringify(s)):localStorage.removeItem(SESSION_KEY);}
function refLabel(mod,row){const def=MODULES[mod];const f=def.fields.find(f=>f.t!=='ref');return row?String(row[f.n]||('#'+row.id)):'';}

function validate(mod,obj,excludeId){
  const def=MODULES[mod],errors={};
  def.fields.forEach(f=>{
    const v=(obj[f.n]||'').toString().trim();
    if(f.req&&!v) errors[f.n]=f.l+' is required.';
    if(f.t==='email'&&v&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) errors[f.n]='Enter a valid email.';
    if(f.t==='number'&&v&&isNaN(Number(v))) errors[f.n]='Enter a number.';
  });
  /* Hard business rule: a doctor's date+time slot can never be booked twice. */
  if(mod==='appointments'&&obj.doctor&&obj.date&&obj.time&&obj.status!=='Cancelled'){
    const clash=(DB.appointments||[]).find(a=>a.id!==excludeId&&a.doctor==obj.doctor&&a.date===obj.date&&a.time===obj.time&&a.status!=='Cancelled');
    if(clash) errors.time='That time slot is already booked for this doctor. Pick another time.';
  }
  return errors;
}

const api={
  all(mod){return DB[mod]||[];},
  get(mod,id){return (DB[mod]||[]).find(r=>r.id===id);},
  list(mod,o={}){
    const def=MODULES[mod]; let rows=(DB[mod]||[]).slice();
    if(o.search){const q=o.search.toLowerCase();
      rows=rows.filter(r=>def.fields.some(f=>String(r[f.n]||'').toLowerCase().includes(q)));}
    if(o.filterBy) rows=rows.filter(r=>String(r[o.filterBy]||'')===o.filter);
    if(o.sort){const k=o.sort,d=o.dir==='desc'?-1:1;
      rows.sort((a,b)=>{const x=a[k],y=b[k]; if(x===y)return 0; return (String(x)>String(y)?1:-1)*d;});}
    const per=o.per||8, page=Math.max(1,o.page||1), pages=Math.max(1,Math.ceil(rows.length/per));
    return {rows:rows.slice((page-1)*per,page*per),total:rows.length,page:Math.min(page,pages),per,pages};
  },
  create(mod,obj){
    const errors=validate(mod,obj); if(Object.keys(errors).length) return {errors};
    obj.id=DB._seq++; (DB[mod]=DB[mod]||[]).push(obj);
    if(mod!=='audit') api.audit('Created',mod,obj);
    saveDB(); return {ok:true,data:obj};
  },
  update(mod,id,obj){
    const errors=validate(mod,obj,id); if(Object.keys(errors).length) return {errors};
    const i=(DB[mod]||[]).findIndex(r=>r.id===id); if(i<0) return {errors:{_:'Not found.'}};
    obj.id=id; DB[mod][i]=obj;
    if(mod!=='audit') api.audit('Updated',mod,obj);
    saveDB(); return {ok:true,data:obj};
  },
  remove(mod,id,reason){
    const def=MODULES[mod], row=api.get(mod,id); if(!row) return {errors:{_:'Not found.'}};
    if(def.readOnly) return {errors:{_:'The audit log is read-only.'}};
    if(def.soft){ /* financial / subscription records are never erased */
      row.status=def.soft==='Reverse'?'Reversed':'Cancelled';
      row.reason=reason||'No reason given.';
      api.audit(def.soft,mod,row);
    }else{
      DB[mod]=DB[mod].filter(r=>r.id!==id);
      api.audit('Deleted',mod,row);
    }
    saveDB(); return {ok:true};
  },
  audit(action,mod,row){
    const s=session();
    (DB.audit=DB.audit||[]).unshift({id:DB._seq++,ts:nowStr(),user:s?s.name+' ('+s.role+')':'Guest',
      action,module:MODULES[mod]?MODULES[mod].title:mod,detail:refLabel(mod,row)});
    if(DB.audit.length>400) DB.audit.length=400;
  },
  exportJSON(){return JSON.stringify(DB,null,2);},
  importJSON(text){
    try{const d=JSON.parse(text); if(!d._seq) throw 0; DB=d; saveDB(); return true;}
    catch(e){return false;}
  },
  reset(){DB=seedDB(); saveDB();}
};