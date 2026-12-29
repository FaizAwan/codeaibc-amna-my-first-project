'use strict';
/* Small shared UI helpers: escaping, toasts, modals, confirm dialogs, form fields. */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function toast(msg,type){
  const t=document.createElement('div'); t.className='toast '+(type||''); t.textContent=msg;
  document.getElementById('toastRoot').appendChild(t);
  setTimeout(()=>t.remove(),3500);
}
function openModal(html){
  const root=document.getElementById('modalRoot');
  root.innerHTML='<div class="modal-back"><div class="modal" role="dialog" aria-modal="true">'+html+'</div></div>';
  const back=root.querySelector('.modal-back');
  back.addEventListener('click',e=>{if(e.target===back) closeModal();});
  document.addEventListener('keydown',escClose);
  const f=root.querySelector('input,select,textarea,button'); if(f) f.focus();
}
function escClose(e){if(e.key==='Escape') closeModal();}
function closeModal(){
  document.getElementById('modalRoot').innerHTML='';
  document.removeEventListener('keydown',escClose);
}
function confirmDialog(title,text,onYes,yesLabel){
  openModal('<h3>'+esc(title)+'</h3><p>'+esc(text)+'</p>'+
    '<div class="modal-actions"><button class="btn" data-no>Keep it</button>'+
    '<button class="btn btn-danger" data-yes>'+esc(yesLabel||'Yes, confirm')+'</button></div>');
  document.querySelector('[data-no]').onclick=closeModal;
  document.querySelector('[data-yes]').onclick=()=>{closeModal(); onYes();};
}
/* Build one form field from a module field definition */
function fieldInput(f,value,allValues){
  const v=esc(value==null?'':value);
  if(f.t==='select') return '<select name="'+f.n+'">'+(f.o||[]).map(o=>'<option'+(o===value?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select>';
  if(f.t==='textarea') return '<textarea name="'+f.n+'">'+v+'</textarea>';
  if(f.t==='ref'){
    const rows=api.all(f.ref);
    return '<select name="'+f.n+'"><option value="">— choose —</option>'+
      rows.map(r=>'<option value="'+r.id+'"'+(value==r.id?' selected':'')+'>'+esc(refLabel(f.ref,r))+'</option>').join('')+'</select>';
  }
  const type={number:'number',date:'date',time:'time',tel:'tel',email:'email'}[f.t]||'text';
  return '<input name="'+f.n+'" type="'+type+'" value="'+v+'">';
}
function formHTML(mod,obj){
  const def=MODULES[mod];
  return def.fields.map(f=>{
    const val=obj?obj[f.n]:(f.t==='date'?todayStr():'');
    return '<label>'+esc(f.l)+(f.req?' *':'')+'</label>'+fieldInput(f,val)+
      '<div class="err" data-err="'+f.n+'"></div>';
  }).join('')+(def.hint?'<p class="demo-note">'+esc(def.hint)+'</p>':'');
}
function readForm(mod){
  const out={};
  MODULES[mod].fields.forEach(f=>{
    const el=document.querySelector('[name="'+f.n+'"]');
    out[f.n]=el?el.value.trim():'';
    if(f.t==='ref'&&out[f.n]) out[f.n]=Number(out[f.n]);
    if(f.t==='number'&&out[f.n]!=='') out[f.n]=Number(out[f.n]);
  });
  return out;
}
function showErrors(errors){
  document.querySelectorAll('.err').forEach(e=>e.textContent='');
  Object.keys(errors).forEach(k=>{
    const el=document.querySelector('[data-err="'+k+'"]');
    if(el) el.textContent=errors[k]; else toast(errors[k],'error');
  });
}
function statusBadge(v){
  const cls=/cancel|revers|miss|unpaid|suspend|pending|disabled/i.test(v)?'danger':/paid|active|completed|done|served|yes/i.test(v)?'ok':/waiting|open|trial|new|scheduled/i.test(v)?'warn':'';
  return '<span class="badge '+cls+'">'+esc(v||'—')+'</span>';
}