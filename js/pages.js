'use strict';
/* Dashboard, public pages, reports, dynamic-upgrade page, SaaS demo screens. */
function kpi(label,val){return '<div class="card"><div class="kpi">'+val+'</div><div class="kpi-label">'+esc(label)+'</div></div>';}
function renderDashboard(){
  const v=document.getElementById('view');
  const today=todayStr();
  const todays=api.all('appointments').filter(a=>a.date===today&&a.status!=='Cancelled').length;
  const unpaid=api.all('invoices').filter(i=>i.status==='Unpaid').reduce((s,i)=>s+Number(i.amount||0),0);
  const revenue=api.all('payments').filter(p=>p.status==='Active').reduce((s,p)=>s+Number(p.amount||0),0);
  const expenses=api.all('expenses').filter(e=>e.status==='Active').reduce((s,e)=>s+Number(e.amount||0),0);
  v.innerHTML=
    '<div class="banner"><p><strong>Do you want to make this DYNAMIC?</strong> Right now all data lives only in this browser. See how to upgrade to a live server.</p><a class="btn btn-accent" href="#/dynamic">Learn more</a></div>'+
    '<h1>Clinic dashboard</h1><p>Every number below is calculated live from your own data.</p>'+
    '<div class="grid g4">'+kpi('Total patients',api.all('patients').length)+kpi('Appointments today',todays)+
      kpi('Payments received (PKR)',revenue.toLocaleString())+kpi('Unpaid invoices (PKR)',unpaid.toLocaleString())+
      kpi('Active expenses (PKR)',expenses.toLocaleString())+kpi('Doctors',api.all('doctors').length)+
      kpi('Open lab requests',api.all('lab_requests').filter(l=>l.status==='Pending').length)+
      kpi('Open follow-ups',api.all('followups').filter(f=>f.status==='Open').length)+'</div>'+
    '<div class="grid g2" style="margin-top:var(--s4)">'+
      '<div class="card"><h3>Today and upcoming appointments</h3>'+miniTable('appointments',['patient','doctor','date','time','status'])+'</div>'+
      '<div class="card"><h3>Recent activity (audit log)</h3>'+miniTable('audit',['ts','user','action','module'])+'</div>'+
    '</div>'+
    '<div class="card" style="margin-top:var(--s3)"><h3>Reports and data</h3><p>Print a report, or back up everything.</p>'+
      '<a class="btn btn-primary" href="#/reports">Open reports</a> '+
      '<button class="btn" id="expBtn">Export JSON</button> '+
      '<button class="btn" id="impBtn">Import JSON</button> '+
      '<button class="btn" id="resetBtn">Reset demo data</button></div>';
  document.getElementById('expBtn').onclick=exportJSON;
  document.getElementById('impBtn').onclick=importJSON;
  document.getElementById('resetBtn').onclick=()=>confirmDialog('Reset demo data?','This replaces everything with the original sample data.',()=>{api.reset();toast('Demo data restored.','success');renderDashboard();},'Yes, reset');
}
function miniTable(mod,cols){
  const rows=api.all(mod).slice(0,5);
  if(!rows.length) return '<p class="kpi-label">No records yet.</p>';
  return '<div class="table-wrap"><table><thead><tr>'+cols.map(c=>'<th>'+esc((MODULES[mod].fields.find(f=>f.n===c)||{}).l||c)+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(r=>'<tr>'+cols.map(c=>{
      const f=MODULES[mod].fields.find(f=>f.n===c)||{};
      let v=r[c]; if(f.t==='ref') v=refLabel(f.ref,api.get(f.ref,r[c]));
      return '<td>'+esc(v==null||v===''?'—':v)+'</td>';}).join('')+'</tr>').join('')+'</tbody></table></div>';
}
function exportJSON(){
  const blob=new Blob([api.exportJSON()],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='clinic-data.json'; a.click();
  toast('Data exported as JSON.','success');
}
function importJSON(){
  openModal('<h3>Import data</h3><p>Paste a previously exported JSON file content. This replaces all current data.</p>'+
    '<textarea id="impTxt" style="min-height:140px"></textarea><div class="modal-actions">'+
    '<button class="btn" data-cancel>Cancel</button><button class="btn btn-primary" data-go>Import</button></div>');
  document.querySelector('[data-cancel]').onclick=closeModal;
  document.querySelector('[data-go]').onclick=()=>{
    if(api.importJSON(document.getElementById('impTxt').value)){closeModal();toast('Data imported.','success');renderDashboard();}
    else toast('That is not valid exported data.','error');
  };
}
function renderReports(){
  document.getElementById('view').innerHTML=
    '<h1>Printable reports</h1><p>Use your browser print dialog (Ctrl/Cmd+P) after pressing Print.</p>'+
    '<div class="toolbar no-print"><button class="btn btn-primary" onclick="window.print()">Print reports</button>'+
    '<button class="btn" id="expBtn2">Export JSON</button></div>'+
    '<div class="card" style="margin-bottom:var(--s3)"><h3>Patient list</h3>'+miniTable('patients',['code','name','phone','gender'])+'</div>'+
    '<div class="card" style="margin-bottom:var(--s3)"><h3>Invoices</h3>'+miniTable('invoices',['patient','date','amount','status'])+'</div>'+
    '<div class="card"><h3>Payments</h3>'+miniTable('payments',['invoice','amount','method','date','status'])+'</div>';
  document.getElementById('expBtn2').onclick=exportJSON;
}
function renderDynamic(){
  document.getElementById('public').innerHTML=
  '<div class="wrap section"><h1>Do you want to make this DYNAMIC?</h1>'+
  '<div class="demo-note">Demo notice: this build never collects real passwords or card details. Any values you type stay in your own browser.</div>'+
  '<p>Right now every record — patients, appointments, invoices — is saved in your browser\'s localStorage. It works offline, but the data lives only on this device: no other user can see it, and clearing the browser erases it.</p>'+
  '<h2>The next step: Python and PostgreSQL</h2><p>To get real logins, many users at once, and a live server, the same screens connect to a Python (Flask) backend with a PostgreSQL database.</p>'+
  '<h2>Upgrade steps</h2><ol class="steps">'+
  '<li>Replace <strong>js/data.js</strong> with a small API client that calls the server instead of localStorage — no screen needs to change.</li>'+
  '<li>Build a Flask API with one endpoint per module: list, get, create, update, delete.</li>'+
  '<li>Create the PostgreSQL schema (patients, appointments, invoices…) in schema.sql and run it on the server.</li>'+
  '<li>Add real authentication: hashed passwords with bcrypt, role-based access for receptionist, doctor and patient.</li>'+
  '<li>Deploy to a live server with HTTPS so many users can work at the same time.</li></ol>'+
  '<p><a class="btn btn-primary" href="#/home">Back to home</a></p></div>';
}
/* ---- SaaS demo screens ---- */
function renderPricing(){
  document.getElementById('public').innerHTML=
  '<div class="wrap section"><h1>Simple pricing</h1><p>One plan to start, room to grow. Prices in Pakistani Rupees, per clinic, per month.</p>'+
  '<div class="grid g2"><div class="card plan-card"><h3>Clinic Starter</h3><div class="price">PKR 6,000<span style="font-size:1rem;color:var(--muted)"> / month</span></div>'+
  '<ul><li>1 branch, up to 3 users</li><li>Appointments, tokens and patient files</li><li>Invoices and payments</li><li>Email support</li></ul>'+
  '<a class="btn btn-primary" href="#/signup">Start free trial</a></div>'+
  '<div class="card plan-card"><h3>Clinic Pro</h3><div class="price">PKR 12,000<span style="font-size:1rem;color:var(--muted)"> / month</span></div>'+
  '<ul><li>3 branches, 10 users</li><li>Lab requests and certificates</li><li>Printable reports</li><li>Priority support</li></ul>'+
  '<a class="btn" href="#/signup">Talk to us</a></div></div>'+
  '<div class="demo-note">Demo only — no payment is taken and no card details are ever requested on this site.</div></div>';
}
function renderLogin(){
  document.getElementById('public').innerHTML=
  '<div class="wrap section" style="max-width:480px"><h1>Log in</h1>'+
  '<div class="demo-note">Demo only: choose a role to explore. Passwords are never stored or sent anywhere.</div>'+
  '<form id="loginForm"><label>Name</label><input name="name" required>'+
  '<label>Role</label><select name="role">'+Object.keys(ROLE_MODULES).map(r=>'<option>'+r+'</option>').join('')+'</select>'+
  '<label>Password (demo — not stored)</label><input type="password" name="pw" placeholder="anything works">'+
  '<p><button class="btn btn-primary" style="width:100%">Enter demo</button></p></form>'+
  '<p>New clinic? <a href="#/signup">Sign up</a></p></div>';
  document.getElementById('loginForm').addEventListener('submit',e=>{
    e.preventDefault();
    const f=new FormData(e.target);
    if(!String(f.get('name')).trim()){toast('Please enter a name.','error');return;}
    setSession({name:f.get('name').trim(),role:f.get('role')});
    toast('Welcome, '+f.get('name').trim()+' ('+f.get('role')+')','success');
    location.hash='#/app';
  });
}
function renderSignup(){
  document.getElementById('public').innerHTML=
  '<div class="wrap section" style="max-width:520px"><h1>Sign up your clinic</h1>'+
  '<div class="demo-note">Demo only: this creates sample records in your browser. No real account, email or payment is used.</div>'+
  '<form id="suForm"><label>Clinic name *</label><input name="clinic" required>'+
  '<label>Owner name *</label><input name="owner" required>'+
  '<label>Email *</label><input name="email" type="email" required>'+
  '<label>Password (demo — not stored)</label><input type="password" name="pw">'+
  '<p><button class="btn btn-primary" style="width:100%">Create demo clinic</button></p></form></div>';
  document.getElementById('suForm').addEventListener('submit',e=>{
    e.preventDefault();
    const d=Object.fromEntries(new FormData(e.target));
    const res=api.create('tenants',{name:d.clinic,owner:d.owner,email:d.email,plan:1,status:'Trial'});
    if(res.errors){toast(Object.values(res.errors)[0],'error');return;}
    toast('Demo clinic created — now log in.','success'); location.hash='#/login';
  });
}
function renderTenant(){
  const s=session()||{name:'Guest',role:'Admin'};
  const t=api.all('tenants')[0]||{};
  document.getElementById('view').innerHTML=
  '<h1>Tenant dashboard</h1><p>Signed in as '+esc(s.name)+' — this is what a clinic owner sees after subscribing.</p>'+
  '<div class="grid g4">'+kpi('Subscription status',esc(t.status||'—'))+kpi('Plan',esc((api.get('plans',t.plan)||{}).name||'—'))+
  kpi('Users',api.all('users').length)+kpi('Branches',api.all('branches').length)+'</div>'+
  '<div class="card" style="margin-top:var(--s3)"><h3>Your subscription</h3>'+miniTable('subscriptions',['tenant','plan','start','end','status'])+'</div>';
}
function renderSuper(){
  document.getElementById('view').innerHTML=
  '<h1>Super admin panel</h1><p>Platform view across all clinics. Manage plans, tenants and their payments.</p>'+
  '<div class="grid g4">'+kpi('Tenants',api.all('tenants').length)+kpi('Active subscriptions',api.all('subscriptions').filter(x=>x.status==='Active').length)+
  kpi('MRR (PKR)',api.all('subscriptions').filter(x=>x.status==='Active').reduce((s,x)=>s+(api.get('plans',x.plan)||{price:0}).price,0).toLocaleString())+
  kpi('Contact messages',api.all('messages').length)+'</div>'+
  '<div class="card" style="margin-top:var(--s3)"><h3>Tenants</h3>'+miniTable('tenants',['name','owner','plan','status'])+'</div>';
}