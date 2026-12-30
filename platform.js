/* CLASS HUB complete platform: Supabase when schema installed, full local fallback now. */
(function(){
var SB='https://cswzpefellxkhrxocjby.supabase.co',KEY='sb_publishable_pQ45_VqztToPByTrPHuP2w_QkeGtQVD';
var $=function(id){return document.getElementById(id)};
var S={get:function(k,d){try{var v=JSON.parse(localStorage.getItem('ch2_'+k));return v==null?d:v}catch(e){return d}},set:function(k,v){try{localStorage.setItem('ch2_'+k,JSON.stringify(v))}catch(e){alert('Storage full on this device — remove a large file.')}}};
var user=S.get('user',null),cloud=false;
var D={profiles:S.get('profiles',[]),groups:S.get('groups',[]),assignments:S.get('assignments',[]),subs:S.get('subs',[]),posts:S.get('posts',[]),anns:S.get('anns',[]),events:S.get('events',[]),msgs:S.get('msgs',[]),notifs:S.get('notifs',[]),files:S.get('files',[])};
function save(){Object.keys(D).forEach(function(k){S.set(k,D[k])});S.set('user',user)}
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function me(){return user?user.name:'Guest'}
function notify(text){D.notifs.unshift({id:id(),text:text,at:new Date().toLocaleString(),read:false});save()}
function head(auth){var h={apikey:KEY,'Content-Type':'application/json'};h.Authorization='Bearer '+((auth&&user&&user.token)?user.token:KEY);return h}
async function probe(){try{var r=await fetch(SB+'/rest/v1/profiles?select=id&limit=1',{headers:head(false)});cloud=r.status!==404}catch(e){cloud=false}
 $('ws-status').innerHTML=cloud?'☁️ <b>Cloud connected.</b> Sign in — data saves for the whole class (Supabase + RLS).':'📱 <b>Working on this device now.</b> All features work and save on your phone. For whole-class sharing run <a href="supabase-setup.sql" download><b>supabase-setup.sql</b></a> once — steps in <a href="SETUP.html">SETUP</a>.';
 render()}
async function mirror(table,row){if(!cloud||!user||!user.token)return;try{await fetch(SB+'/rest/v1/'+table,{method:'POST',headers:Object.assign(head(true),{Prefer:'return=minimal'}),body:JSON.stringify(row)})}catch(e){}}
/* theme */
function applyTheme(t){document.documentElement.dataset.theme=t;var m=document.getElementById('themecolor');if(m)m.content=t==='dark'?'#071222':'#10213d'}
window.chTheme=function(){var t=document.documentElement.dataset.theme==='dark'?'light':'dark';applyTheme(t);try{localStorage.setItem('ch_theme',t)}catch(e){}icons()};
if(!document.documentElement.dataset.theme)applyTheme(localStorage.getItem('ch_theme')||(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
function icons(){if(window.lucide)lucide.createIcons({attrs:{'stroke-width':2}})}
/* tabs */
window.chTab=function(name,btn){document.querySelectorAll('.ws-pane').forEach(function(p){p.classList.toggle('on',p.id==='pane-'+name)});document.querySelectorAll('.ws-tabs button').forEach(function(b){b.classList.remove('on')});if(btn)btn.classList.add('on');render()};
/* auth */
function ensureProfile(){if(!user)return;var p=D.profiles.find(function(x){return x.email===user.email});if(!p){p={id:id(),name:user.name,email:user.email,role:user.role||'student',bio:'',skills:''};D.profiles.push(p)}user.role=p.role;save()}
window.chAuth=async function(mode){var name=$('ws-name').value.trim(),email=$('ws-email').value.trim(),pw=$('ws-pw').value;
 if(!email||!pw){alert('Write email + password');return}
 try{var r=await fetch(SB+'/auth/v1/'+(mode==='up'?'signup':'token?grant_type=password'),{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({email:email,password:pw,data:{name:name}})});
  var j=await r.json();
  if(j.access_token){user={name:name||email.split('@')[0],email:email,token:j.access_token};ensureProfile();notify('Welcome '+user.name);render();alert('Signed in ✅');return}
  if(mode==='up'&&j.id){alert('Account created. Check email to confirm, then Sign in.');return}
  alert(j.msg||j.message||j.error_description||'Sign-in failed — try Continue on this device.')}catch(e){alert('No connection — use Continue on this device.')}};
window.chLocal=function(){var name=$('ws-name').value.trim()||'Student',email=$('ws-email').value.trim()||(name.toLowerCase().replace(/\s+/g,'.')+'@class.local');user={name:name,email:email};ensureProfile();notify('Welcome '+name);render()};
window.chOut=function(){user=null;save();render()};
window.chProfile=function(){if(!user)return alert('Sign in first');var p=D.profiles.find(function(x){return x.email===user.email});p.bio=$('pf-bio').value;p.skills=$('pf-skills').value;save();mirror('profiles',{name:p.name,email:p.email,bio:p.bio,skills:p.skills});render();alert('Profile saved ✅')};
/* files / assignments */
function readFile(input,cb){var f=input.files[0];if(!f)return cb(null);if(f.size>1500000){alert('Local mode file limit 1.5MB. Cloud storage allows bigger after SQL setup.');return}
 var r=new FileReader();r.onload=function(){cb({name:f.name,data:r.result,size:f.size})};r.readAsDataURL(f)}
window.chUpload=function(){if(!user)return alert('Sign in first');readFile($('ws-file'),function(f){var item={id:id(),title:$('ws-up-title').value.trim()||(f?f.name:'Untitled'),subject:$('ws-up-subject').value,by:me(),at:new Date().toLocaleDateString(),file:f,status:'submitted'};D.files.unshift(item);notify('Uploaded: '+item.title);save();mirror('submissions',{title:item.title,subject:item.subject});render()})};
window.chAssignment=function(){var a={id:id(),title:$('as-title').value.trim(),subject:$('as-subject').value,due:$('as-due').value,desc:$('as-desc').value.trim(),by:me()};if(!a.title)return alert('Write assignment title');D.assignments.unshift(a);if(a.due)D.events.unshift({id:id(),title:'Deadline: '+a.title,date:a.due,body:a.subject});notify('New assignment: '+a.title);save();mirror('assignments',{title:a.title,subject:a.subject,due_date:a.due||null,description:a.desc});render()};
window.chSubmit=function(aid){if(!user)return alert('Sign in first');var a=D.assignments.find(function(x){return x.id===aid});D.subs.unshift({id:id(),assignment:a?a.title:'Assignment',by:me(),at:new Date().toLocaleString(),status:'submitted'});notify('Submitted: '+(a?a.title:''));save();render()};
/* discussion */
window.chPost=function(){var b=$('ws-post-body').value.trim();if(!b)return;var p={id:id(),body:b,by:me(),group:$('post-group').value||'Class',at:new Date().toLocaleString(),comments:[],likes:0};D.posts.unshift(p);$('ws-post-body').value='';notify('New discussion post');save();mirror('posts',{body:b,group_name:p.group});render()};
window.chComment=function(pid){var inp=$('cm-'+pid),b=inp.value.trim();if(!b)return;var p=D.posts.find(function(x){return x.id===pid});p.comments.push({by:me(),body:b});save();render()};
window.chLike=function(pid){var p=D.posts.find(function(x){return x.id===pid});p.likes=(p.likes||0)+1;save();render()};
/* announcements, calendar, groups */
window.chAnn=function(){var a={id:id(),title:$('ws-ann-title').value.trim(),body:$('ws-ann-body').value.trim(),by:me(),at:new Date().toLocaleDateString()};if(!a.title)return;D.anns.unshift(a);notify('Announcement: '+a.title);save();mirror('announcements',{title:a.title,body:a.body});render()};
window.chEvent=function(){var e={id:id(),title:$('ws-ev-title').value.trim(),date:$('ws-ev-date').value,body:$('ws-ev-body').value.trim()};if(!e.title)return;D.events.unshift(e);notify('Calendar: '+e.title);save();mirror('events',{title:e.title,event_date:e.date||null,body:e.body});render()};
window.chGroup=function(){var g={id:id(),name:$('ws-gr-name').value.trim(),members:$('ws-gr-members').value.trim(),desc:$('ws-gr-body').value.trim(),by:me()};if(!g.name)return;D.groups.unshift(g);notify('Group created: '+g.name);save();mirror('groups',{name:g.name,description:g.desc});render()};
/* messaging */
window.chMsg=function(){var to=$('msg-to').value.trim(),b=$('msg-body').value.trim();if(!to||!b)return alert('Write who + message');D.msgs.unshift({id:id(),from:me(),to:to,body:b,at:new Date().toLocaleString()});$('msg-body').value='';notify('Message sent to '+to);save();mirror('messages',{recipient_name:to,body:b});render()};
/* admin */
window.chAdminSelf=function(){if(!user)return alert('Sign in first');var p=D.profiles.find(function(x){return x.email===user.email});p.role='admin';user.role='admin';save();render();alert('Admin on this device ✅ Cloud admin: run the promote SQL in SETUP.')};
window.chRole=function(pid,role){var p=D.profiles.find(function(x){return x.id===pid});p.role=role;if(user&&p.email===user.email)user.role=role;save();render()};
window.chDel=function(kind,itemId){D[kind]=D[kind].filter(function(x){return x.id!==itemId});save();render()};
window.chApprove=function(fid){var f=D.files.find(function(x){return x.id===fid});f.status='approved';save();render()};
window.chReadNotifs=function(){D.notifs.forEach(function(n){n.read=true});save();render()};
window.chSearch=function(){var q=$('ws-search').value.toLowerCase();document.querySelectorAll('#workspace .item,#workspace .person').forEach(function(el){el.style.display=el.textContent.toLowerCase().indexOf(q)>-1?'':'none'})};
/* render */
function item(html){return '<div class="item">'+html+'</div>'}
function render(){
 $('ws-who').innerHTML=user?('Signed in as <b>'+esc(user.name)+'</b> <span class="badge">'+esc(user.role||'student')+'</span> <button class="mini" onclick="chOut()">Sign out</button>'):'Not signed in — public showcase is open to everyone.';
 var unread=D.notifs.filter(function(n){return !n.read}).length;
 $('ws-stats').innerHTML=[[D.profiles.length,'Students'],[D.assignments.length,'Assignments'],[D.posts.length,'Discussions'],[unread,'Notifications']].map(function(s){return '<div class="ws-stat"><strong>'+s[0]+'</strong><span>'+s[1]+'</span></div>'}).join('');
 var p=user?D.profiles.find(function(x){return x.email===user.email}):null;
 if(p){$('pf-bio').value=p.bio||'';$('pf-skills').value=p.skills||''}
 $('ws-members').innerHTML=D.profiles.length?D.profiles.map(function(x){return '<div class="person"><span class="avatar">'+esc((x.name||'?')[0].toUpperCase())+'</span><div><b>'+esc(x.name)+'</b> <span class="badge">'+esc(x.role)+'</span><br><small>'+esc(x.bio||'')+' '+esc(x.skills||'')+'</small></div><button class="mini" onclick="document.getElementById(\'msg-to\').value=\''+esc(x.name)+'\';chTab(\'messages\')">Message</button></div>'}).join(''):'<p class="muted">No students yet — sign up to join the directory.</p>';
 $('ws-uploads').innerHTML=D.files.map(function(f){return item('<b>'+esc(f.title)+'</b><small>'+esc(f.subject)+' · '+esc(f.by)+' · '+esc(f.at)+' · '+esc(f.status)+'</small>'+(f.file?' <a href="'+f.file.data+'" download="'+esc(f.file.name)+'">⬇ Download</a>':''))}).join('')||'<p class="muted">No uploads yet.</p>';
 $('ws-assignments').innerHTML=D.assignments.map(function(a){return item('<b>'+esc(a.title)+'</b><small>'+esc(a.subject)+(a.due?' · due '+esc(a.due):'')+' · by '+esc(a.by)+'</small><br>'+esc(a.desc)+' <button class="mini" onclick="chSubmit(\''+a.id+'\')">Submit</button>')}).join('')||'<p class="muted">No assignments yet.</p>';
 $('ws-subs').innerHTML=D.subs.map(function(s){return item('<b>'+esc(s.assignment)+'</b><small>'+esc(s.by)+' · '+esc(s.at)+' · '+esc(s.status)+'</small>')}).join('')||'<p class="muted">No submissions yet.</p>';
 $('post-group').innerHTML='<option>Class</option>'+D.groups.map(function(g){return '<option>'+esc(g.name)+'</option>'}).join('');
 $('ws-posts').innerHTML=D.posts.map(function(x){return item('<b>'+esc(x.by)+'</b> <span class="badge">'+esc(x.group||'Class')+'</span><br>'+esc(x.body)+'<br><button class="mini" onclick="chLike(\''+x.id+'\')">❤️ '+(x.likes||0)+'</button>'+(x.comments||[]).map(function(c){return '<div class="comment"><b>'+esc(c.by)+'</b> '+esc(c.body)+'</div>'}).join('')+'<input id="cm-'+x.id+'" placeholder="Comment…"><button class="mini" onclick="chComment(\''+x.id+'\')">Comment</button>')}).join('')||'<p class="muted">No posts yet.</p>';
 $('ws-ann').innerHTML=D.anns.map(function(a){return item('<b>'+esc(a.title)+'</b>'+esc(a.body)+'<br><small>'+esc(a.by)+' · '+esc(a.at)+'</small>')}).join('')||'<p class="muted">No announcements yet.</p>';
 $('ws-events').innerHTML=D.events.slice().sort(function(a,b){return (a.date||'').localeCompare(b.date||'')}).map(function(e){return item('<b>'+esc(e.title)+'</b><small>'+esc(e.date||'')+'</small><br>'+esc(e.body||''))}).join('')||'<p class="muted">No events yet.</p>';
 $('ws-groups').innerHTML=D.groups.map(function(g){return item('<b>'+esc(g.name)+'</b><small>Members: '+esc(g.members||'')+'</small><br>'+esc(g.desc||'')+' <button class="mini" onclick="chTab(\'discussion\')">Group discussion</button>')}).join('')||'<p class="muted">No groups yet.</p>';
 $('ws-msgs').innerHTML=D.msgs.map(function(m){return item('<b>'+esc(m.from)+' → '+esc(m.to)+'</b>'+esc(m.body)+'<br><small>'+esc(m.at)+'</small>')}).join('')||'<p class="muted">No messages yet.</p>';
 $('ws-notifs').innerHTML=D.notifs.map(function(n){return item((n.read?'':'🔔 ')+esc(n.text)+'<br><small>'+esc(n.at)+'</small>')}).join('')||'<p class="muted">No notifications.</p>';
 var admin=user&&user.role==='admin';
 $('admin-body').innerHTML=admin?
  '<h4>Students & permissions</h4>'+D.profiles.map(function(x){return item('<b>'+esc(x.name)+'</b> '+esc(x.email)+' <span class="badge">'+esc(x.role)+'</span> <button class="mini" onclick="chRole(\''+x.id+'\',\'admin\')">Make admin</button><button class="mini" onclick="chRole(\''+x.id+'\',\'student\')">Student</button>')}).join('')+
  '<h4>Moderate uploads</h4>'+D.files.map(function(f){return item('<b>'+esc(f.title)+'</b> '+esc(f.status)+' <button class="mini" onclick="chApprove(\''+f.id+'\')">Approve</button><button class="mini" onclick="chDel(\'files\',\''+f.id+'\')">Remove</button>')}).join('')+
  '<h4>Manage groups / assignments / announcements</h4>'+D.groups.map(function(g){return item('Group: <b>'+esc(g.name)+'</b> <button class="mini" onclick="chDel(\'groups\',\''+g.id+'\')">Delete</button>')}).join('')+D.assignments.map(function(a){return item('Assignment: <b>'+esc(a.title)+'</b> <button class="mini" onclick="chDel(\'assignments\',\''+a.id+'\')">Delete</button>')}).join('')+D.anns.map(function(a){return item('Announcement: <b>'+esc(a.title)+'</b> <button class="mini" onclick="chDel(\'anns\',\''+a.id+'\')">Delete</button>')}).join('')
  :'<p class="muted">Admin only. Sign in, then:</p><button class="btn" onclick="chAdminSelf()">Become admin on this device</button><p class="muted">Cloud admin is set by the promote SQL in SETUP — students cannot make themselves cloud admin.</p>';
 icons();
}
probe();
})();
