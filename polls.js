/* CLASS HUB Polls + Study Notes: local now, Supabase mirror when signed in */
(function(){
var SB='https://cswzpefellxkhrxocjby.supabase.co',KEY='sb_publishable_pQ45_VqztToPByTrPHuP2w_QkeGtQVD';
function get(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
var polls=get('ch_polls',[{id:'seed',q:'Which drawing skill should we practice next?',opts:[{t:'Line weights',v:0},{t:'Stairs in plan',v:0},{t:'One-point perspective',v:0}],by:'CLASS HUB',at:'Class poll'}]);
var voted=get('ch_voted',{});
var notes=get('ch_notes',[{id:'seed',title:'Line weights — quick note',body:'Thick = walls cut by the plan.\nMedium = doors and windows.\nThin = dimensions and hatching.\nSave this for your next assignment.',by:'CLASS HUB',at:'Study note'}]);
function mirror(table,row){var u=get('ch2_user',null);if(!u||!u.token)return;fetch(SB+'/rest/v1/'+table,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+u.token,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(row)}).catch(function(){})}
function renderPolls(){
 var box=document.getElementById('polls');
 if(!polls.length){box.innerHTML='<p class="muted">No polls yet. Create the first poll.</p>';return}
 box.innerHTML=polls.map(function(p){
  var total=p.opts.reduce(function(a,o){return a+o.v},0);
  var opts=p.opts.map(function(o,i){
   var pct=total?Math.round(o.v/total*100):0;
   if(voted[p.id]!=null)return '<div><strong>'+esc(o.t)+'</strong> — '+o.v+' ('+pct+'%)<div class="pollbar"><i style="width:'+pct+'%"></i></div></div>';
   return '<button class="polopt" onclick="vote(\''+p.id+'\','+i+')">'+esc(o.t)+'</button>'}).join('');
  return '<article class="tile" style="margin-bottom:14px"><span class="tag">Poll</span><h3>'+esc(p.q)+'</h3><p>'+esc(p.by)+' · '+esc(p.at)+' · '+total+' Votes</p>'+opts+(p.id!=='seed'?' <button class="toolbtn" onclick="delPoll(\''+p.id+'\')">Delete</button>':'')+'</article>'}).join('');
}
window.vote=function(pid,i){var p=polls.filter(function(x){return x.id===pid})[0];if(!p||voted[pid]!=null)return;p.opts[i].v++;voted[pid]=i;set('ch_polls',polls);set('ch_voted',voted);mirror('poll_votes',{poll_question:p.q,choice:p.opts[i].t});renderPolls();if(window.chToast)chToast('Vote counted ✓')};
window.delPoll=function(pid){polls=polls.filter(function(x){return x.id!==pid});set('ch_polls',polls);renderPolls()};
window.addOpt=function(){var d=document.createElement('input');d.className='field poll-opt';d.placeholder='Option';document.getElementById('opts').appendChild(d)};
window.createPoll=function(){
 var q=document.getElementById('pollq').value.trim();
 var opts=[].slice.call(document.querySelectorAll('.poll-opt')).map(function(i){return i.value.trim()}).filter(Boolean);
 if(!q||opts.length<2){alert('Write a question and at least 2 options.');return}
 var u=get('ch2_user',null);
 polls.unshift({id:id(),q:q,opts:opts.map(function(t){return{t:t,v:0}}),by:u?u.name:'Classmate',at:new Date().toLocaleDateString()});
 set('ch_polls',polls);mirror('polls',{question:q,options:opts.join(' | '),created_by:u?u.name:'Classmate'});
 document.getElementById('pollq').value='';document.querySelectorAll('.poll-opt').forEach(function(i){i.value=''});
 renderPolls();if(window.chToast)chToast('Poll created ✓');if(window.chNotify)chNotify('🗳️ New class poll',q,'polls.html');
};
function renderNotes(){
 var q=(document.getElementById('noteq').value||'').toLowerCase();
 var list=notes.filter(function(n){return(n.title+' '+n.body).toLowerCase().indexOf(q)>-1});
 var box=document.getElementById('notes');
 if(!list.length){box.innerHTML='<p class="muted">No notes yet. Write the first note.</p>';return}
 box.innerHTML=list.map(function(n){return '<article class="tile" style="margin-bottom:14px"><span class="tag">Note</span><h3>'+esc(n.title)+'</h3><p>'+esc(n.by)+' · '+esc(n.at)+'</p><p class="note">'+esc(n.body)+'</p>'+(n.id!=='seed'?' <button class="toolbtn" onclick="delNote(\''+n.id+'\')">Delete</button>':'')+'</article>'}).join('');
}
window.delNote=function(nid){notes=notes.filter(function(x){return x.id!==nid});set('ch_notes',notes);renderNotes()};
window.createNote=function(){
 var t=document.getElementById('notet').value.trim(),b=document.getElementById('noteb').value.trim();
 if(!t||!b){alert('Write a title and note.');return}
 var u=get('ch2_user',null);
 notes.unshift({id:id(),title:t,body:b,by:u?u.name:'Classmate',at:new Date().toLocaleDateString()});
 set('ch_notes',notes);mirror('study_notes',{title:t,body:b,author:u?u.name:'Classmate'});
 document.getElementById('notet').value='';document.getElementById('noteb').value='';
 renderNotes();if(window.chToast)chToast('Note saved ✓');
};
document.getElementById('noteq').addEventListener('input',renderNotes);
renderPolls();renderNotes();
})();
