'use strict';
/* Realistic demo data. Everything is clearly sample data for a fictional clinic. */
function seedDB(){
  let id=1; const nid=()=>id++;
  const D={_seq:1000};
  const mk=(mod,arr)=>D[mod]=arr.map(o=>Object.assign({id:nid()},o));
  mk('branches',[{name:'Gulberg Main',city:'Lahore',phone:'042-111-222-333',address:'12-C Main Blvd, Gulberg'},{name:'DHA Branch',city:'Lahore',phone:'042-111-222-444',address:'Sector Y, DHA Phase 3'}]);
  mk('doctors',[
    {name:'Dr. Ayesha Khan',specialty:'General Physician',phone:'0300-1234567',fee:1500,branch:1},
    {name:'Dr. Bilal Ahmed',specialty:'Pediatrician',phone:'0301-2345678',fee:1800,branch:1},
    {name:'Dr. Sana Malik',specialty:'Dermatologist',phone:'0333-3456789',fee:2500,branch:2},
    {name:'Dr. Omar Farooq',specialty:'Cardiologist',phone:'0345-4567890',fee:3000,branch:2}]);
  mk('schedules',[
    {doctor:1,day:'Monday',start:'09:00',end:'13:00',branch:1},{doctor:1,day:'Wednesday',start:'09:00',end:'13:00',branch:1},
    {doctor:2,day:'Monday',start:'10:00',end:'14:00',branch:1},{doctor:3,day:'Tuesday',start:'11:00',end:'15:00',branch:2},
    {doctor:4,day:'Thursday',start:'09:00',end:'12:00',branch:2}]);
  mk('patients',[
    {code:'P-001',name:'Fatima Noor',phone:'0321-1111111',gender:'Female',dob:'1990-04-12',blood:'A+',address:'Model Town, Lahore'},
    {code:'P-002',name:'Ahmed Raza',phone:'0321-2222222',gender:'Male',dob:'1985-09-30',blood:'O+',address:'Johar Town, Lahore'},
    {code:'P-003',name:'Zainab Ali',phone:'0321-3333333',gender:'Female',dob:'2015-01-22',blood:'B+',address:'DHA Phase 5, Lahore'},
    {code:'P-004',name:'Hassan Iqbal',phone:'0321-4444444',gender:'Male',dob:'1978-07-08',blood:'AB+',address:'Gulberg, Lahore'},
    {code:'P-005',name:'Maryam Shah',phone:'0321-5555555',gender:'Female',dob:'2000-11-05',blood:'A-',address:'Township, Lahore'},
    {code:'P-006',name:'Usman Tariq',phone:'0321-6666666',gender:'Male',dob:'1993-03-17',blood:'O-',address:'Cantt, Lahore'}]);
  mk('appointments',[
    {patient:1,doctor:1,date:'2025-01-06',time:'09:30',status:'Completed',notes:'Fever follow-up'},
    {patient:2,doctor:2,date:'2025-01-06',time:'10:30',status:'Completed',notes:'Child vaccination check'},
    {patient:3,doctor:3,date:'2025-01-07',time:'11:00',status:'Scheduled',notes:'Skin rash'},
    {patient:4,doctor:4,date:'2025-01-09',time:'09:30',status:'Scheduled',notes:'Chest pain review'},
    {patient:5,doctor:1,date:'2025-01-10',time:'10:00',status:'Scheduled',notes:''}]);
  mk('tokens',[
    {appointment:1,number:1,date:'2025-01-06',status:'Served'},
    {appointment:2,number:2,date:'2025-01-06',status:'Served'},
    {appointment:3,number:1,date:'2025-01-07',status:'Waiting'}]);
  mk('visits',[
    {patient:1,doctor:1,date:'2025-01-06',complaint:'Fever and body ache for 3 days',notes:'Viral illness suspected'},
    {patient:2,doctor:2,date:'2025-01-06',complaint:'Routine check-up',notes:'Growth on track'}]);
  mk('vitals',[
    {visit:1,bp:'120/80',pulse:92,temp:100.4,weight:58,height:162},
    {visit:2,bp:'110/70',pulse:88,temp:98.6,weight:24,height:112}]);
  mk('diagnoses',[{visit:1,name:'Acute viral fever',icd:'J06.9',notes:'Symptomatic treatment'},{visit:2,name:'Healthy child check',icd:'Z00.1',notes:''}]);
  mk('prescriptions',[
    {visit:1,doctor:1,date:'2025-01-06',items:'Paracetamol 500mg — 1 tablet three times daily\nORS sachets — twice daily',instructions:'Complete the course, return if fever persists beyond 3 days.'},
    {visit:2,doctor:2,date:'2025-01-06',items:'Multivitamin syrup — 5ml daily',instructions:'Give after breakfast.'}]);
  mk('medicines',[
    {name:'Paracetamol',form:'Tablet',strength:'500mg',price:30},{name:'Amoxicillin',form:'Capsule',strength:'500mg',price:120},
    {name:'ORS',form:'Syrup',strength:'Sachet',price:25},{name:'Cetirizine',form:'Tablet',strength:'10mg',price:40},
    {name:'Ibuprofen',form:'Tablet',strength:'400mg',price:60},{name:'Ventolin',form:'Injection',strength:'Inhaler',price:550},
    {name:'Multivitamin',form:'Syrup',strength:'120ml',price:210},{name:'Betadine',form:'Ointment',strength:'30g',price:180}]);
  mk('lab_requests',[
    {patient:1,test:'Complete Blood Count (CBC)',date:'2025-01-06',status:'Completed',result:'Mild leucocytosis'},
    {patient:4,test:'Lipid profile',date:'2025-01-09',status:'Pending',result:''}]);
  mk('documents',[
    {patient:1,title:'CBC report January',type:'Report',date:'2025-01-06',link:'reports/cbc-p001.pdf'},
    {patient:3,title:'Skin photos',type:'Scan',date:'2025-01-07',link:'reports/skin-p003.jpg'}]);
  mk('followups',[
    {patient:1,doctor:1,date:'2025-01-13',reason:'Fever recheck',status:'Open'},
    {patient:4,doctor:4,date:'2025-01-16',reason:'Discuss lipid results',status:'Open'}]);
  mk('services',[
    {name:'General consultation',category:'Consultation',fee:1500},{name:'Pediatric consultation',category:'Consultation',fee:1800},
    {name:'CBC test',category:'Lab',fee:800},{name:'Lipid profile',category:'Lab',fee:1500},
    {name:'Wound dressing',category:'Procedure',fee:700},{name:'ECG',category:'Procedure',fee:1200}]);
  mk('invoices',[
    {patient:1,date:'2025-01-06',items:'General consultation + CBC',amount:2300,status:'Paid'},
    {patient:2,date:'2025-01-06',items:'Pediatric consultation',amount:1800,status:'Paid'},
    {patient:4,date:'2025-01-09',items:'Cardiology consultation + ECG',amount:4200,status:'Unpaid'}]);
  mk('payments',[
    {invoice:1,amount:2300,method:'Cash',date:'2025-01-06',status:'Active'},
    {invoice:2,amount:1800,method:'Card',date:'2025-01-06',status:'Active'}]);
  mk('expenses',[
    {title:'January clinic rent',category:'Rent',amount:85000,date:'2025-01-01',status:'Active'},
    {title:'Medical supplies restock',category:'Supplies',amount:23500,date:'2025-01-03',status:'Active'}]);
  mk('certificates',[
    {patient:1,type:'Sick leave',date:'2025-01-06',issued_by:'Dr. Ayesha Khan',body:'Patient is advised three days of rest from 6 to 8 January 2025.'}]);
  mk('users',[
    {name:'Hina (Reception)',email:'reception@sehat.demo',role:'Receptionist',status:'Active'},
    {name:'Dr. Ayesha Khan',email:'ayesha@sehat.demo',role:'Doctor',status:'Active'},
    {name:'Fatima Noor',email:'fatima@patient.demo',role:'Patient',status:'Active'},
    {name:'Clinic Admin',email:'admin@sehat.demo',role:'Admin',status:'Active'}]);
  mk('settings',[
    {key:'Clinic name',value:'Sehat Clinic'},{key:'Currency',value:'PKR'},{key:'Appointment slot',value:'30 minutes'},{key:'Tax percent',value:'0'}]);
  mk('notifications',[
    {title:'Low stock alert',message:'ORS sachets are below the reorder level.',date:'2025-01-07',read:'No'},
    {title:'Follow-up due',message:'Fatima Noor follow-up is due on 13 January.',date:'2025-01-07',read:'No'}]);
  mk('audit',[]);
  mk('messages',[
    {name:'Sara Ahmed',email:'sara@example.com',subject:'Appointment for mother',message:'Can I book a Saturday slot for my mother?',date:'2025-01-05',status:'New'}]);
  mk('plans',[
    {name:'Clinic Starter',price:6000,features:'1 branch, up to 3 users, appointments, billing, patient files',status:'Active'},
    {name:'Clinic Pro',price:12000,features:'3 branches, 10 users, lab requests, reports, certificates',status:'Active'},
    {name:'Hospital',price:25000,features:'Unlimited branches and users, full SaaS panel',status:'Active'}]);
  mk('tenants',[
    {name:'Sehat Clinic',owner:'Clinic Admin',email:'admin@sehat.demo',plan:1,status:'Active'},
    {name:'Al-Shifa Family Clinic',owner:'Dr. Kamran',email:'kamran@alshifa.demo',plan:2,status:'Trial'}]);
  mk('subscriptions',[
    {tenant:1,plan:1,start:'2025-01-01',end:'2025-01-31',status:'Active'},
    {tenant:2,plan:2,start:'2025-01-05',end:'2025-02-04',status:'Active'}]);
  mk('subscription_payments',[
    {subscription:1,amount:6000,date:'2025-01-01',method:'Bank transfer',status:'Active'}]);
  return D;
}