'use strict';
/* Generic CRUD screen used by all 28 modules: list, search, filter, sort,
   pagination, detail view, create/update form, delete or cancel/reverse. */
const crudState={};
function renderModule(mod){
  const def=MODULES[mod]; if(!def) return renderNotFound();
  const st=crudState[mod]=crudState[mod]||{page:1,search:'',sort:null,dir:'asc',filterBy:'',filter:''};
  const res=api.list(mod,{page:st.page,search:st.search,sort:st.sort,dir:st.dir,filterBy:st.filterBy,filter:st.filter});
  const view=document.getElementById('view');
  const cols=(def.fields.length>5?def.fields.slice(0,5):def.fields).concat(def.fields.filter(f=>f.n==='status'));
  const filterField=def.fields.find(f=>f.t==='select');
  view.innerHTML=
    '<h1>'+esc(def.title)+'</h1>'+
    (def.readOnly?'<p class="demo-note">This log is written automatically by the system and cannot be edited or deleted.</p>':'')+
    '<div class="toolbar no-print">'+
      '<div class="grow"><label for="srch">Search</label><input id="srch" placeholder="Search…" value="'+esc(st.search)+'"></div>'+
      (filterField?'<div><label>Filter by '+esc(filterField.l)+'</label><select id="flt"><option value="">All</option>'+
        filterField.o.map(o=>'<option'+(st.filter===o?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select></div>':'')+
      '<button class="btn btn-primary" id="addBtn">'+(def.soft?'New record':'Add '+esc(def.title.replace(/s$/,'').toLowerCase()))+'</button>'+
    '</div>'+
    (res.total===0?
      '<div class="card empty"><strong>Nothing here yet</strong>'+(def.readOnly?'Actions you take will appear in this log automatically.':'No records match your search. Create the first one or clear the search.')+'</div>'
      :
      '<div class="table-wrap"><table><thead><tr>'+
      cols.map(f=>'<th data-sort="'+f.n+'">'+esc(f.l)+(st.sort===f.n?(st.dir==='asc'?' ▲':' ▼'):'')+'</th>').join('')+
      '</tr></thead><tbody>'+
      res.rows.map(r=>'<tr data-id="'+r.id+'">'+
        cols.map(f=>{
          let v=r[f.n];
          if(f.t==='ref') v=refLabel(f.ref,api.get(f.ref,r[f.n]));
          if(f.n==='status') return '<td>'+statusBadge(v)+'</td>';
          return '<td>'+esc(v==null||v===''?'—':v)+'</td>';
        }).join('')+'</tr>').join('')+
      '</tbody></table></div>'+
      '<div class="pager no-print"><span>'+res.total+' record(s)</span><span>'+
        '<button class="btn btn-sm" id="prev"'+(res.page<=1?' disabled':'')+'>Prev</button> '+
        'Page '+res.page+' of '+res.pages+' '+
        '<button class="btn btn-sm" id="next"'+(res.page>=res.pages?' disabled':'')+'>Next</button></span></div>');
  /* wire up */
  document.getElementById('srch').addEventListener('input',e=>{st.search=e.target.value;st.page=1;renderModule(mod);document.getElementById('srch').focus();});
  const flt=document.getElementById('flt');
  if(flt) flt.addEventListener('change',e=>{st.filter=e.target.value;st.filterBy=filterField.n;st.page=1;renderModule(mod);});
  view.querySelectorAll('th[data-sort]').forEach(th=>th.addEventListener('click',()=>{
    const k=th.dataset.sort; st.dir=(st.sort===k&&st.dir==='asc')?'desc':'asc'; st.sort=k; renderModule(mod);}));
  view.querySelectorAll('tbody tr').forEach(tr=>tr.addEventListener('click',()=>detailModal(mod,Number(tr.dataset.id))));
  const prev=document.getElementById('prev'),next=document.getElementById('next');
  if(prev) prev.onclick=()=>{st.page--;renderModule(mod);};
  if(next) next.onclick=()=>{st.page++;renderModule(mod);};
  const add=document.getElementById('addBtn');
  if(add) add.onclick=()=>formModal(mod,null);
}
function detailModal(mod,id){
  const def=MODULES[mod],r=api.get(mod,id); if(!r) return;
  openModal('<h3>'+esc(def.title.replace(/s$/,''))+' detail</h3><dl class="kv">'+
    def.fields.map(f=>{
      let v=r[f.n];
      if(f.t==='ref') v=refLabel(f.ref,api.get(f.ref,r[f.n]));
      if(f.n==='status') v=r.status+' '+(r.reason?'(reason: '+r.reason+')':'');
      return '<dt>'+esc(f.l)+'</dt><dd>'+esc(v==null||v===''?'—':v)+'</dd>';
    }).join('')+'</dl><div class="modal-actions">'+
    (def.readOnly?'<button class="btn" data-x>Close</button>':
      '<button class="btn" data-x>Close</button>'+
      '<button class="btn" data-edit>Edit</button>'+
      '<button class="btn '+(def.soft?'':'btn-danger')+'" data-del>'+esc(def.soft||'Delete')+'</button>')+
    '</div>');
  document.querySelector('[data-x]').onclick=closeModal;
  const ed=document.querySelector('[data-edit]'); if(ed) ed.onclick=()=>{closeModal();formModal(mod,r);};
  const del=document.querySelector('[data-del]');
  if(del) del.onclick=()=>askRemove(mod,r);
}
function askRemove(mod,r){
  const def=MODULES[mod];
  if(def.soft){
    openModal('<h3>'+esc(def.soft)+' this record?</h3><p>Financial and subscription records are never erased. They stay in the list with a cancelled or reversed status and a reason.</p>'+
      '<label>Reason *</label><textarea id="reasonTxt"></textarea><div class="err" id="reasonErr"></div>'+
      '<div class="modal-actions"><button class="btn" data-no>Go back</button><button class="btn btn-danger" data-go>'+esc(def.soft)+'</button></div>');
    document.querySelector('[data-no]').onclick=closeModal;
    document.querySelector('[data-go]').onclick=()=>{
      const reason=document.getElementById('reasonTxt').value.trim();
      if(!reason){document.getElementById('reasonErr').textContent='A reason is required.';return;}
      closeModal(); const res=api.remove(mod,r.id,reason);
      if(res.ok){toast(def.soft+'d successfully.','success'); renderModule(mod);} else toast(res.errors._,'error');
    };
  }else{
    confirmDialog('Delete this record?','This will permanently remove it from the list. This cannot be undone.',()=>{
      const res=api.remove(mod,r.id);
      if(res.ok){toast('Deleted successfully.','success'); renderModule(mod);} else toast(res.errors._,'error');
    },'Yes, delete');
  }
}
function formModal(mod,obj){
  const def=MODULES[mod];
  openModal('<h3>'+(obj?'Edit':'New')+' — '+esc(def.title)+'</h3><form id="mForm" novalidate>'+
    formHTML(mod,obj)+'<div class="modal-actions">'+
    '<button type="button" class="btn" data-cancel>Cancel</button>'+
    '<button type="submit" class="btn btn-primary">'+(obj?'Save changes':'Create')+'</button></div></form>');
  document.querySelector('[data-cancel]').onclick=closeModal;
  document.getElementById('mForm').addEventListener('submit',e=>{
    e.preventDefault();
    const data=readForm(mod);
    const res=obj?api.update(mod,obj.id,data):api.create(mod,data);
    if(res.errors){showErrors(res.errors);toast('Please fix the highlighted fields.','error');return;}
    closeModal(); toast(obj?'Record updated.':'Record created.','success'); renderModule(mod);
  });
}
function renderNotFound(){
  document.getElementById('view').innerHTML='<div class="card empty"><strong>Page not found</strong>Use the sidebar to pick a module.</div>';
}