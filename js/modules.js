'use strict';
/* Module definitions: one object per module drives the generic CRUD screens.
   t: text|number|date|time|tel|email|select|textarea|ref  req: required
   soft: cancel/reverse instead of delete. readOnly: list only. */
const MODULES = {
  patients:{title:'Patients',group:'Clinical Care',fields:[
    {n:'code',l:'Patient ID',t:'text',req:1},{n:'name',l:'Full name',t:'text',req:1},
    {n:'phone',l:'Phone',t:'tel',req:1},{n:'gender',l:'Gender',t:'select',o:['Male','Female','Other']},
    {n:'dob',l:'Date of birth',t:'date'},{n:'blood',l:'Blood group',t:'text'},{n:'address',l:'Address',t:'text'}]},
  doctors:{title:'Doctors',group:'Clinical Care',fields:[
    {n:'name',l:'Full name',t:'text',req:1},{n:'specialty',l:'Specialty',t:'text',req:1},
    {n:'phone',l:'Phone',t:'tel'},{n:'fee',l:'Consultation fee (PKR)',t:'number',req:1},
    {n:'branch',l:'Branch',t:'ref',ref:'branches'}]},
  schedules:{title:'Doctor schedules',group:'Clinical Care',fields:[
    {n:'doctor',l:'Doctor',t:'ref',ref:'doctors',req:1},{n:'day',l:'Day',t:'select',o:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],req:1},
    {n:'start',l:'Start time',t:'time',req:1},{n:'end',l:'End time',t:'time',req:1},{n:'branch',l:'Branch',t:'ref',ref:'branches'}]},
  appointments:{title:'Appointments',group:'Clinical Care',fields:[
    {n:'patient',l:'Patient',t:'ref',ref:'patients',req:1},{n:'doctor',l:'Doctor',t:'ref',ref:'doctors',req:1},
    {n:'date',l:'Date',t:'date',req:1},{n:'time',l:'Time',t:'time',req:1},
    {n:'status',l:'Status',t:'select',o:['Scheduled','Completed','Cancelled']},{n:'notes',l:'Notes',t:'text'}],
    hint:'The same doctor, date and time can never be booked twice.'},
  tokens:{title:'Tokens',group:'Clinical Care',fields:[
    {n:'appointment',l:'Appointment',t:'ref',ref:'appointments',req:1},{n:'number',l:'Token number',t:'number',req:1},
    {n:'date',l:'Date',t:'date',req:1},{n:'status',l:'Status',t:'select',o:['Waiting','Called','Served']}]},
  visits:{title:'Visits',group:'Clinical Care',fields:[
    {n:'patient',l:'Patient',t:'ref',ref:'patients',req:1},{n:'doctor',l:'Doctor',t:'ref',ref:'doctors',req:1},
    {n:'date',l:'Date',t:'date',req:1},{n:'complaint',l:'Chief complaint',t:'text',req:1},{n:'notes',l:'Notes',t:'textarea'}]},
  vitals:{title:'Vitals',group:'Clinical Care',fields:[
    {n:'visit',l:'Visit',t:'ref',ref:'visits',req:1},{n:'bp',l:'Blood pressure',t:'text',req:1},
    {n:'pulse',l:'Pulse (bpm)',t:'number'},{n:'temp',l:'Temperature (°F)',t:'number'},
    {n:'weight',l:'Weight (kg)',t:'number'},{n:'height',l:'Height (cm)',t:'number'}]},
  diagnoses:{title:'Diagnoses',group:'Clinical Care',fields:[
    {n:'visit',l:'Visit',t:'ref',ref:'visits',req:1},{n:'name',l:'Diagnosis',t:'text',req:1},
    {n:'icd',l:'ICD code',t:'text'},{n:'notes',l:'Notes',t:'textarea'}]},
  prescriptions:{title:'Prescriptions',group:'Clinical Care',fields:[
    {n:'visit',l:'Visit',t:'ref',ref:'visits',req:1},{n:'doctor',l:'Doctor',t:'ref',ref:'doctors',req:1},
    {n:'date',l:'Date',t:'date',req:1},{n:'items',l:'Medicines (one per line)',t:'textarea',req:1},
    {n:'instructions',l:'Instructions',t:'textarea'}]},
  medicines:{title:'Medicines list',group:'Clinical Care',fields:[
    {n:'name',l:'Medicine',t:'text',req:1},{n:'form',l:'Form',t:'select',o:['Tablet','Syrup','Capsule','Injection','Ointment']},
    {n:'strength',l:'Strength',t:'text'},{n:'price',l:'Price (PKR)',t:'number',req:1}]},
  lab_requests:{title:'Lab requests',group:'Clinical Care',fields:[
    {n:'patient',l:'Patient',t:'ref',ref:'patients',req:1},{n:'test',l:'Test',t:'text',req:1},
    {n:'date',l:'Date',t:'date',req:1},{n:'status',l:'Status',t:'select',o:['Pending','Completed']},{n:'result',l:'Result summary',t:'textarea'}]},
  documents:{title:'Patient documents',group:'Clinical Care',fields:[
    {n:'patient',l:'Patient',t:'ref',ref:'patients',req:1},{n:'title',l:'Title',t:'text',req:1},
    {n:'type',l:'Type',t:'select',o:['Report','Scan','Referral','Other']},{n:'date',l:'Date',t:'date'},
    {n:'link',l:'File reference / link',t:'text'}]},
  followups:{title:'Follow-ups',group:'Clinical Care',fields:[
    {n:'patient',l:'Patient',t:'ref',ref:'patients',req:1},{n:'doctor',l:'Doctor',t:'ref',ref:'doctors',req:1},
    {n:'date',l:'Due date',t:'date',req:1},{n:'reason',l:'Reason',t:'text',req:1},
    {n:'status',l:'Status',t:'select',o:['Open','Done','Missed']}]},
  certificates:{title:'Certificates',group:'Clinical Care',fields:[
    {n:'patient',l:'Patient',t:'ref',ref:'patients',req:1},{n:'type',l:'Type',t:'select',o:['Medical fitness','Sick leave','Vaccination'],req:1},
    {n:'date',l:'Date',t:'date',req:1},{n:'issued_by',l:'Issued by',t:'text',req:1},{n:'body',l:'Certificate text',t:'textarea',req:1}]},
  services:{title:'Services and fees',group:'Billing',fields:[
    {n:'name',l:'Service',t:'text',req:1},{n:'category',l:'Category',t:'select',o:['Consultation','Lab','Procedure','Other']},
    {n:'fee',l:'Fee (PKR)',t:'number',req:1}]},
  invoices:{title:'Invoices',group:'Billing',soft:'Cancel',fields:[
    {n:'patient',l:'Patient',t:'ref',ref:'patients',req:1},{n:'date',l:'Date',t:'date',req:1},
    {n:'items',l:'Items',t:'text',req:1},{n:'amount',l:'Amount (PKR)',t:'number',req:1},
    {n:'status',l:'Status',t:'select',o:['Unpaid','Paid','Cancelled']},{n:'reason',l:'Cancel reason',t:'text'}]},
  payments:{title:'Payments',group:'Billing',soft:'Reverse',fields:[
    {n:'invoice',l:'Invoice',t:'ref',ref:'invoices',req:1},{n:'amount',l:'Amount (PKR)',t:'number',req:1},
    {n:'method',l:'Method',t:'select',o:['Cash','Card','Bank transfer']},{n:'date',l:'Date',t:'date',req:1},
    {n:'status',l:'Status',t:'select',o:['Active','Reversed']},{n:'reason',l:'Reverse reason',t:'text'}]},
  expenses:{title:'Expenses',group:'Billing',soft:'Cancel',fields:[
    {n:'title',l:'Title',t:'text',req:1},{n:'category',l:'Category',t:'select',o:['Rent','Salaries','Supplies','Utilities','Other']},
    {n:'amount',l:'Amount (PKR)',t:'number',req:1},{n:'date',l:'Date',t:'date',req:1},
    {n:'status',l:'Status',t:'select',o:['Active','Cancelled']},{n:'reason',l:'Cancel reason',t:'text'}]},
  users:{title:'Users and roles',group:'Administration',fields:[
    {n:'name',l:'Name',t:'text',req:1},{n:'email',l:'Email',t:'email',req:1},
    {n:'role',l:'Role',t:'select',o:['Receptionist','Doctor','Patient','Admin'],req:1},
    {n:'status',l:'Status',t:'select',o:['Active','Disabled']}]},
  branches:{title:'Branches',group:'Administration',fields:[
    {n:'name',l:'Branch name',t:'text',req:1},{n:'city',l:'City',t:'text',req:1},
    {n:'phone',l:'Phone',t:'tel'},{n:'address',l:'Address',t:'text'}]},
  settings:{title:'Settings',group:'Administration',fields:[
    {n:'key',l:'Setting',t:'text',req:1},{n:'value',l:'Value',t:'text',req:1}]},
  notifications:{title:'Notifications',group:'Administration',fields:[
    {n:'title',l:'Title',t:'text',req:1},{n:'message',l:'Message',t:'textarea',req:1},
    {n:'date',l:'Date',t:'date',req:1},{n:'read',l:'Read?',t:'select',o:['No','Yes']}]},
  audit:{title:'Audit log',group:'Administration',readOnly:true,fields:[
    {n:'ts',l:'When',t:'text'},{n:'user',l:'User',t:'text'},{n:'action',l:'Action',t:'text'},
    {n:'module',l:'Module',t:'text'},{n:'detail',l:'Detail',t:'text'}]},
  messages:{title:'Contact messages',group:'Administration',fields:[
    {n:'name',l:'From',t:'text',req:1},{n:'email',l:'Email',t:'email',req:1},
    {n:'subject',l:'Subject',t:'text',req:1},{n:'message',l:'Message',t:'textarea',req:1},
    {n:'date',l:'Date',t:'date'},{n:'status',l:'Status',t:'select',o:['New','Read']}]},
  tenants:{title:'Tenants',group:'SaaS',fields:[
    {n:'name',l:'Clinic name',t:'text',req:1},{n:'owner',l:'Owner',t:'text',req:1},
    {n:'email',l:'Email',t:'email',req:1},{n:'plan',l:'Plan',t:'ref',ref:'plans'},
    {n:'status',l:'Status',t:'select',o:['Trial','Active','Suspended']}]},
  plans:{title:'Plans',group:'SaaS',fields:[
    {n:'name',l:'Plan',t:'text',req:1},{n:'price',l:'Price (PKR/month)',t:'number',req:1},
    {n:'features',l:'Features',t:'textarea',req:1},{n:'status',l:'Status',t:'select',o:['Active','Retired']}]},
  subscriptions:{title:'Subscriptions',group:'SaaS',soft:'Cancel',fields:[
    {n:'tenant',l:'Tenant',t:'ref',ref:'tenants',req:1},{n:'plan',l:'Plan',t:'ref',ref:'plans',req:1},
    {n:'start',l:'Start date',t:'date',req:1},{n:'end',l:'End date',t:'date'},
    {n:'status',l:'Status',t:'select',o:['Active','Cancelled']},{n:'reason',l:'Cancel reason',t:'text'}]},
  subscription_payments:{title:'Subscription payments',group:'SaaS',soft:'Reverse',fields:[
    {n:'subscription',l:'Subscription',t:'ref',ref:'subscriptions',req:1},{n:'amount',l:'Amount (PKR)',t:'number',req:1},
    {n:'date',l:'Date',t:'date',req:1},{n:'method',l:'Method',t:'select',o:['Bank transfer','Card']},
    {n:'status',l:'Status',t:'select',o:['Active','Reversed']},{n:'reason',l:'Reverse reason',t:'text'}]}
};
const ROLE_MODULES={
  'Receptionist':['patients','doctors','schedules','appointments','tokens','visits','vitals','diagnoses','prescriptions','medicines','lab_requests','documents','followups','certificates','services','invoices','payments','expenses','users','branches','settings','notifications','audit','messages'],
  'Doctor':['patients','doctors','schedules','appointments','tokens','visits','vitals','diagnoses','prescriptions','medicines','lab_requests','documents','followups','certificates','notifications','audit'],
  'Patient':['patients','appointments','prescriptions','lab_requests','documents','followups','certificates','invoices','payments'],
  'Admin':Object.keys(MODULES),
  'Super Admin':Object.keys(MODULES)
};