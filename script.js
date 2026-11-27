const PLANS = [
  {name:'Basic',price:799,duration:'1 Month',features:['Gym floor access','Locker facility','General workout guidance']},
  {name:'Standard',price:1999,duration:'3 Months',features:['All Basic benefits','Personal workout plan','Cardio & strength zone'],featured:true},
  {name:'Premium',price:5999,duration:'12 Months',features:['All Standard benefits','Personal trainer sessions','Diet consultation']}
];
const $ = id => document.getElementById(id);
const today = new Date().toISOString().slice(0,10);
let members = JSON.parse(localStorage.getItem('fitzone-members') || '[]');
let attendance = JSON.parse(localStorage.getItem('fitzone-attendance') || '{}');
const money = n => '₹' + Number(n).toLocaleString('en-IN');
const initials = name => name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase();
const save = () => {localStorage.setItem('fitzone-members',JSON.stringify(members));localStorage.setItem('fitzone-attendance',JSON.stringify(attendance));};
const isPresent = id => (attendance[today]||[]).includes(id);
function memberCell(m){return `<div class="member-cell"><span class="mini-avatar">${initials(m.name)}</span>${escapeHtml(m.name)}</div>`;}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function render(){
  $('total-members').textContent=members.length;
  $('present-today').textContent=members.filter(m=>isPresent(m.id)).length;
  $('active-plans').textContent=PLANS.length;
  $('monthly-revenue').textContent=money(members.reduce((sum,m)=>sum+(PLANS.find(p=>p.name===m.plan)?.price||0),0));
  $('recent-members').innerHTML=members.slice(-5).reverse().map(m=>`<tr><td>${memberCell(m)}</td><td>${escapeHtml(m.phone)}</td><td>${escapeHtml(m.plan)}</td><td><span class="status">Active</span></td></tr>`).join('') || `<tr><td colspan="4" class="empty-state">No members added yet.</td></tr>`;
  renderMembers();renderAttendance();
}
function renderMembers(){
  const q=$('member-search').value.toLowerCase();
  const filtered=members.filter(m=>[m.name,m.email,m.phone,m.plan].some(v=>v.toLowerCase().includes(q)));
  $('member-count').textContent=`${filtered.length} member${filtered.length===1?'':'s'}`;
  $('members-empty').hidden=filtered.length!==0;
  $('members-table').innerHTML=filtered.map(m=>`<tr><td>${memberCell(m)}<small style="display:block;color:#aaa;margin:4px 0 0 38px">${escapeHtml(m.email)}</small></td><td>${escapeHtml(m.phone)}</td><td>${m.joinDate}</td><td>${escapeHtml(m.plan)}</td><td><span class="status">Active</span></td><td><button class="action-btn" data-delete="${m.id}">Remove</button></td></tr>`).join('');
}
function renderAttendance(){
  const q=$('attendance-search').value.toLowerCase();
  const filtered=members.filter(m=>m.name.toLowerCase().includes(q));
  const count=members.filter(m=>isPresent(m.id)).length;
  $('attendance-count').textContent=`${count} present today`;
  $('attendance-empty').hidden=members.length!==0;
  $('attendance-table').innerHTML=filtered.map(m=>`<tr><td>${memberCell(m)}</td><td>${escapeHtml(m.plan)}</td><td><span class="status ${isPresent(m.id)?'':'absent'}">${isPresent(m.id)?'Present':'Not marked'}</span></td><td><button class="action-btn" data-attendance="${m.id}">${isPresent(m.id)?'Undo':'Mark Present'}</button></td></tr>`).join('');
}
function showToast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400);}
function go(page){
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===page));
  document.querySelectorAll('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.page===page));
  $('page-title').textContent=({dashboard:'Dashboard',members:'Members',plans:'Membership Plans',attendance:'Attendance'})[page];
  if(page==='members')renderMembers();if(page==='attendance')renderAttendance();
}
document.querySelectorAll('.nav-link').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();go(a.dataset.page);}));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
$('member-search').addEventListener('input',renderMembers);
$('attendance-search').addEventListener('input',renderAttendance);
function openModal(){$('member-modal').classList.add('open');$('member-modal').setAttribute('aria-hidden','false');}
function closeModal(){$('member-modal').classList.remove('open');$('member-modal').setAttribute('aria-hidden','true');}
$('open-member-modal').addEventListener('click',openModal);
$('close-modal').addEventListener('click',closeModal);$('cancel-modal').addEventListener('click',closeModal);
$('member-modal').addEventListener('click',e=>{if(e.target===$('member-modal'))closeModal();});
$('member-form').addEventListener('submit',e=>{
  e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());
  if(members.some(m=>m.email.toLowerCase()===data.email.toLowerCase())){showToast('This email is already registered.');return;}
  members.push({...data,id:Date.now().toString()});save();render();e.target.reset();$('member-modal').querySelector('[name="joinDate"]').value=today;closeModal();showToast('Member added successfully!');
});
document.addEventListener('click',e=>{
  const del=e.target.closest('[data-delete]');
  if(del){const m=members.find(x=>x.id===del.dataset.delete);if(confirm(`Remove ${m.name} from the member list?`)){members=members.filter(x=>x.id!==del.dataset.delete);Object.keys(attendance).forEach(d=>attendance[d]=attendance[d].filter(id=>id!==del.dataset.delete));save();render();showToast('Member removed.');}}
  const att=e.target.closest('[data-attendance]');
  if(att){attendance[today]=attendance[today]||[];const id=att.dataset.attendance;attendance[today]=isPresent(id)?attendance[today].filter(x=>x!==id):[...attendance[today],id];save();render();showToast(isPresent(id)?'Attendance marked present.':'Attendance mark removed.');}
});
function renderPlans(){
  $('plans-grid').innerHTML=PLANS.map(p=>`<article class="plan-card ${p.featured?'featured':''}"><span class="plan-tag">${p.featured?'MOST POPULAR':'MEMBERSHIP PLAN'}</span><h3>${p.name}</h3><p style="color:#999;font-size:11px">${p.duration} access</p><div class="plan-price">${money(p.price)} <small>/ ${p.duration.toLowerCase()}</small></div><ul>${p.features.map(f=>`<li>${f}</li>`).join('')}</ul><button class="${p.featured?'primary-btn':'secondary-btn'}" data-select-plan="${p.name}">Choose ${p.name}</button></article>`).join('');
  $('member-plan').innerHTML=PLANS.map(p=>`<option value="${p.name}">${p.name} — ${money(p.price)}</option>`).join('');
}
$('plans-grid').addEventListener('click',e=>{const b=e.target.closest('[data-select-plan]');if(b){$('member-plan').value=b.dataset.selectPlan;go('members');openModal();}});
$('today').textContent=new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
$('attendance-date').textContent=new Date().toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});
$('member-form').elements.joinDate.value=today;
renderPlans();render();
