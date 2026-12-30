/* CLASS HUB private workspace: Supabase when tables exist, local fallback now. */
(function(){
var SB_URL='https://cswzpefellxkhrxocjby.supabase.co';
var SB_KEY='sb_publishable_pQ45_VqztToPByTrPHuP2w_QkeGtQVD';
var $=function(id){return document.getElementById(id)};
var store={get:function(k,d){try{return JSON.parse(localStorage.getItem('classhub_'+k))||d}catch(e){return d}},set:function(k,v){localStorage.setItem('classhub_'+k,JSON.stringify(v))}};
var user=store.get('user',null), cloud=false;
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function status(m){$('ws-status').innerHTML=m}
function headers(auth){var h={'apikey':SB_KEY,'Content-Type':'application/json'};if(auth&&user&&user.token)h.Authorization='Bearer '+user.token;else h.Authorization='Bearer '+SB_KEY;return h}
async function probe(){try{var r=await fetch(SB_URL+'/rest/v1/class_announcements?select=id&limit=1',{headers:headers(false)});cloud=(r.status!==404)}catch(e){cloud=false}
 status(cloud?'☁️ <b>Cloud connected.</b> Sign in — uploads, discussion, calendar and announcements save for the whole class.':'📱 <b>Working on this device now.</b> Everything below saves on your phone. For whole-class sharing, run <a href="supabase-setup.sql" download>supabase-setup.sql</a> once in Supabase SQL Editor (steps at bottom).');
 renderAll();}
async function sbInsert(table,row){if(!cloud||!user||!user.token)return false;try{var r=await fetch(SB_URL+'/rest/v1/'+table,{method:'POST',headers:Object.assign(headers(true),{Prefer:'return=minimal'}),body:JSON.stringify(row)});return r.ok}catch(e){return false}}
async function sbList(table,order){if(!cloud||!user||!user.token)return null;try{var r=await fetch(SB_URL+'/rest/v1/'+table+'?select=*&order='+order,{headers:headers(true)});return r.ok?await r.json():null}catch(e){return null}}
/* Auth */
window.wsAuth=async function(mode){
 var name=$('ws-name').value.trim(),email=$('ws-email').value.trim(),pw=$('ws-pw').value;
 if(!email||!pw)return status('Enter email + password.');
 var path=mode==='up'?'/auth/v1/signup':'/auth/v1/token?grant_type=password';
 try{var r=await fetch(SB_URL+path,{method:'POST',headers:headers(false),body:JSON.stringify({email:email,password:pw,data:{full_name:name||email.split('@')[0]}})});var d=await r.json();
  if(d.access_token){user={name:name||(d.user&&d.user.user_metadata&&d.user.user_metadata.full_name)||email.split('@')[0],email:email,token:d.access_token,id:d.user.id};store.set('user',user);addMember(user);status('✅ Signed in as <b>'+esc(user.name)+'</b>');renderAll();return}
  if(mode==='up'&&d.id){status('✅ Account created. Check email to confirm, then Sign in.');return}
  status('⚠️ '+(d.msg||d.message||d.error_description||'Could not sign in')+' — or use “Continue on this device”.');
 }catch(e){status('Network problem. Use “Continue on this device”.')}};
window.wsLocal=function(){var name=$('ws-name').value.trim()||'Student';user={name:name,email:$('ws-email').value.trim(),local:true};store.set('user',user);addMember(user);status('✅ Welcome <b>'+esc(name)+'</b> (this device)');renderAll()};
window.wsOut=function(){user=null;store.set('user',null);renderAll();status('Signed out.')};
function addMember(u){var m=store.get('members',[]);if(!m.some(function(x){return x.name===u.name}))m.push({name:u.name,at:Date.now()});store.set('members',m)}
function needUser(){if(user)return true;status('Sign in first (or Continue on this device).');return false}
/* Lists */
var kinds={uploads:{el:'ws-uploads',empty:'No uploads yet.'},posts:{el:'ws-posts',empty:'No discussion yet. Say hello!'},ann:{el:'ws-ann',empty:'No announcements yet.'},events:{el:'ws-events',empty:'No events yet.'},groups:{el:'ws-groups',empty:'No groups yet.'},members:{el:'ws-members',empty:'No members yet.'}};
async function renderAll(){
 $('ws-who').innerHTML=user?'Signed in: <b>'+esc(user.name)+'</b> <button class="btn" onclick="wsOut()">Sign out</button>':'Not signed in';
 var q=($('ws-search').value||'').toLowerCase();
 for(var k in kinds){var items=store.get(k,[]);
  if(cloud&&user&&user.token){var map={uploads:'assignments',posts:'posts',ann:'class_announcements',events:'class_events',groups:'project_groups',members:'class_profiles'};
   var remote=await sbList(map[k],k==='events'?'event_date.asc':'created_at.desc');
   if(remote&&remote.length)items=remote.map(function(r){return{title:r.title||r.full_name||r.name,body:r.body||r.content||r.description||r.details||'',by:r.uploader_name||r.author_name||r.created_by_name||'',date:r.event_date||'',name:r.full_name||r.name,members:r.members||'',fileName:r.file_name||''}});}
  items=items.filter(function(i){return JSON.stringify(i).toLowerCase().includes(q)});
  $(kinds[k].el).innerHTML=items.length?items.map(function(i){return '<div class="item"><b>'+esc(i.title||i.name||i.body)+'</b>'+(i.title&&i.body?esc(i.body)+'<br>':'')+'<small>'+esc([i.date,i.by,i.members,i.fileName].filter(Boolean).join(' · '))+'</small>'+(i.data?' <a download="'+esc(i.fileName)+'" href="'+i.data+'">⬇ Download</a>':'')+'</div>'}).join(''):'<p class="muted">'+kinds[k].empty+'</p>';}
 if(window.lucide)lucide.createIcons();}
window.wsSearch=renderAll;
function addLocal(k,item){var a=store.get(k,[]);a.unshift(item);store.set(k,a)}
window.wsUpload=function(){if(!needUser())return;var f=$('ws-file').files[0],title=$('ws-up-title').value.trim()||(f&&f.name)||'Upload';
 var done=async function(data){addLocal('uploads',{title:title,body:$('ws-up-subject').value,by:user.name,fileName:f?f.name:'',data:data||''});
  await sbInsert('assignments',{title:title,subject:$('ws-up-subject').value,file_path:(user.id||'local')+'/'+(f?f.name:title),file_name:f?f.name:title,uploader_id:user.id,uploader_name:user.name});
  status('✅ Upload saved'+(cloud&&user.token?' to class cloud.':' on this device.'));renderAll()};
 if(f&&f.size<2000000){var r=new FileReader();r.onload=function(){done(r.result)};r.readAsDataURL(f)}else done('')};
window.wsPost=async function(){if(!needUser())return;var b=$('ws-post-body').value.trim();if(!b)return;addLocal('posts',{body:b,by:user.name});await sbInsert('posts',{content:b,author_id:user.id,author_name:user.name});$('ws-post-body').value='';renderAll()};
window.wsAnn=async function(){if(!needUser())return;var t=$('ws-ann-title').value.trim(),b=$('ws-ann-body').value.trim();if(!t||!b)return;addLocal('ann',{title:t,body:b,by:user.name});await sbInsert('class_announcements',{title:t,body:b,author_name:user.name});renderAll()};
window.wsEvent=async function(){if(!needUser())return;var t=$('ws-ev-title').value.trim(),d=$('ws-ev-date').value;if(!t||!d)return;addLocal('events',{title:t,date:d,body:$('ws-ev-body').value,by:user.name});await sbInsert('class_events',{title:t,event_date:d,details:$('ws-ev-body').value,created_by:user.id,created_by_name:user.name});renderAll()};
window.wsGroup=async function(){if(!needUser())return;var t=$('ws-gr-name').value.trim();if(!t)return;addLocal('groups',{title:t,members:$('ws-gr-members').value,body:$('ws-gr-body').value,by:user.name});await sbInsert('project_groups',{name:t,members:$('ws-gr-members').value,description:$('ws-gr-body').value,created_by:user.id,created_by_name:user.name});renderAll()};
document.addEventListener('DOMContentLoaded',probe);
})();
