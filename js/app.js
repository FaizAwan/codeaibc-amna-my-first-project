'use strict';
/* Router and public pages. Hash routes so double-clicking index.html just works. */
const PUBLIC_ROUTES=['home','about','features','services','contact','pricing','signup','login','dynamic'];
function renderSidebar(){
  const s=session(); const sidebar=document.getElementById('sidebar');
  if(!s){sidebar.innerHTML='';return;}
  const allowed=ROLE_MODULES[s.role]||[];
  const groups={};
  allowed.forEach(m=>{const g=MODULES[m].group;(groups[g]=groups[g]||[]).push(m);});
  sidebar.innerHTML='<a href="#/app" data-nav="app">Dashboard</a>'+
    '<a href="#/reports" data-nav="reports">Reports</a>'+
    (s.role==='Super Admin'?'<a href="#/tenant" data-nav="tenant">Tenant dashboard</a><a href="#/super" data-nav="super">Super admin</a>':'')+
    Object.keys(groups).map(g=>'<div class="side-group">'+esc(g)+'</div>'+
      groups[g].map(m=>'<a href="#/m/'+m+'" data-nav="m/'+m+'">'+esc(MODULES[m].title)+'</a>').join('')).join('')+
    '<div class="side-group">Session</div><a href="#" id="logoutLink">Log out</a>';
  sidebar.querySelectorAll('a[data-nav]').forEach(a=>a.addEventListener('click',()=>{
    sidebar.classList.remove('open');
    sidebar.querySelectorAll('a').forEach(x=>x.classList.remove('active'));
    a.classList.add('active');
  }));
  const lo=document.getElementById('logoutLink');
  if(lo) lo.onclick=e=>{e.preventDefault();setSession(null);toast('Logged out.');location.hash='#/home';};
}
function renderSessionBox(){
  const s=session(),box=document.getElementById('sessionBox');
  box.innerHTML=s?'<span class="badge ok">'+esc(s.role)+'</span>':'<a class="btn btn-sm" href="#/login">Log in</a>';
}
function renderContact(){
  document.getElementById('public').innerHTML=
  '<div class="wrap section" style="max-width:560px"><h1>Contact us</h1><p>Send a message and it will appear in the clinic\'s Contact messages module.</p>'+
  '<form id="ctForm"><label>Your name *</label><input name="name" required>'+
  '<label>Email *</label><input name="email" type="email" required>'+
  '<label>Subject *</label><input name="subject" required>'+
  '<label>Message *</label><textarea name="message" required></textarea>'+
  '<p><button class="btn btn-primary">Send message</button></p></form>'+
  '<div class="card" style="margin-top:var(--s3)"><h3>Clinic</h3><p>Gulberg Main, Lahore<br>042-111-222-333<br>Open Monday to Saturday, 9am to 6pm</p></div></div>';
  document.getElementById('ctForm').addEventListener('submit',e=>{
    e.preventDefault();
    const d=Object.fromEntries(new FormData(e.target));
    const res=api.create('messages',Object.assign(d,{date:todayStr(),status:'New'}));
    if(res.errors){toast(Object.values(res.errors)[0],'error');return;}
    e.target.reset(); toast('Message sent — thank you.','success');
  });
}
function renderPublic(route){
  const P={
    home:'<div class="hero"><div class="wrap"><h1>Run your whole clinic from one calm screen.</h1><p>Sehat Clinic OS keeps appointments, patient files, prescriptions and bills together — built for small clinics in Pakistan.</p><a class="btn btn-primary" href="#/login">Try the demo</a> <a class="btn" href="#/pricing">See pricing</a></div></div>'+
      '<div class="wrap section"><div class="grid g2"><div class="card"><h3>Everything in one place</h3><p>Patients, doctors, tokens, visits, vitals, prescriptions, lab requests and certificates.</p></div><div class="card"><h3>Billing that adds up</h3><p>Services, invoices, payments and expenses — with printable reports.</p></div></div></div>',
    about:'<div class="wrap section"><h1>About</h1><p>Sehat Clinic OS is a demonstration front end for a small-clinic management system. It shows how a receptionist, a doctor and a patient would each work with the same records. This build stores data only in your browser.</p></div>',
    features:'<div class="wrap section"><h1>Features</h1><div class="grid g2">'+
      ['Appointments with double-booking protection','Patient files with documents and history','Prescriptions and lab requests','Invoices, payments and expenses','Printable reports and JSON backup','Roles for receptionist, doctor and patient']
      .map(f=>'<div class="card"><h3>'+f+'</h3></div>').join('')+'</div></div>',
    services:'<div class="wrap section"><h1>Services and fees</h1><p>Sample fee list from the demo data.</p>'+ '<div class="card">'+miniTablePublic()+'</div></div>',
    pricing:'', contact:''
  };
  if(route==='pricing') return renderPricing();
  if(route==='contact') return renderContact();
  document.getElementById('public').innerHTML=P[route]||'';
}
function miniTablePublic(){
  return '<table><thead><tr><th>Service</th><th>Category</th><th>Fee (PKR)</th></tr></thead><tbody>'+
    api.all('services').map(s=>'<tr><td>'+esc(s.name)+'</td><td>'+esc(s.category)+'</td><td>'+Number(s.fee).toLocaleString()+'</td></tr>').join('')+'</tbody></table>';
}
function route(){
  const hash=location.hash.replace(/^#\/?/,'')||'home';
  const shell=document.getElementById('shell'),pub=document.getElementById('public');
  const s=session();
  renderSessionBox();
  if(PUBLIC_ROUTES.includes(hash)){
    shell.hidden=true; pub.hidden=false;
    document.getElementById('menuBtn').hidden=true;
    renderPublic(hash); return;
  }
  pub.hidden=true;
  if(!s){location.hash='#/login';return;}
  shell.hidden=false;
  const menuBtn=document.getElementById('menuBtn'); menuBtn.hidden=false;
  renderSidebar();
  const [ ,a,b]=hash.split('/');
  if(hash==='app') renderDashboard();
  else if(hash==='reports') renderReports();
  else if(hash==='dynamic') renderDynamic();
  else if(hash==='tenant') renderTenant();
  else if(hash==='super') renderSuper();
  else if(a==='m'&&MODULES[b]){
    if(!(ROLE_MODULES[s.role]||[]).includes(b)){renderNotFound();return;}
    renderModule(b);
  }
  else renderNotFound();
  document.getElementById('view').focus({preventScroll:true});
  window.scrollTo(0,0);
}
loadDB();
document.getElementById('menuBtn').addEventListener('click',()=>document.getElementById('sidebar').classList.toggle('open'));
window.addEventListener('hashchange',route);
route();