/* CLASS HUB File Library: local now, Supabase mirror when signed in */
(function(){
var SB='https://cswzpefellxkhrxocjby.supabase.co',KEY='sb_publishable_pQ45_VqztToPByTrPHuP2w_QkeGtQVD';
function get(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){alert('Storage full on this device — file too large for local save. Sign in for cloud storage.');return false}}
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var SEED=[
 {id:'seed1',name:'Dean Office Building — Floor Plans (Ground to Library)',kind:'plans',size:'',by:'CLASS HUB',url:'projects.html#plans',at:'Class showcase'},
 {id:'seed2',name:'Building 3D Model',kind:'3d',size:'',by:'CLASS HUB',url:'3d.html',at:'Class showcase'},
 {id:'seed3',name:'House Design — Plans, Elevations & 3D',kind:'plans',size:'',by:'CLASS HUB',url:'projects.html#house',at:'Class showcase'},
 {id:'seed4',name:'House 3D Model',kind:'3d',size:'',by:'CLASS HUB',url:'house-3d.html',at:'Class showcase'}];
var files=get('ch_lib_files',[]);
function kindOf(name){var e=(name.split('.').pop()||'').toLowerCase();if(e==='dwg'||e==='dxf')return'dwg';if(e==='pdf')return'pdf';if(['jpg','jpeg','png','gif','webp','svg'].indexOf(e)>-1)return'image';return'other'}
function icon(k){return{dwg:'drafting-compass',pdf:'file-text',image:'image',plans:'layers','3d':'box',other:'file'}[k]||'file'}
function fmt(b){if(!b)return'';if(b>1048576)return(b/1048576).toFixed(1)+' MB';if(b>1024)return Math.round(b/1024)+' KB';return b+' B'}
function render(){
 var q=(document.getElementById('libq').value||'').toLowerCase(),f=document.getElementById('libf').value;
 var all=files.concat(SEED).filter(function(x){return(!f||x.kind===f)&&x.name.toLowerCase().indexOf(q)>-1});
 var box=document.getElementById('libgrid');
 if(!all.length){box.innerHTML='<p class="muted">No files yet. Upload the first one.</p>';return}
 box.innerHTML=all.map(function(x){
  var dl=x.data?'<a class="btn" href="'+x.data+'" download="'+esc(x.name)+'"><i data-lucide="download"></i> Download</a>':'<a class="btn" href="'+esc(x.url)+'" target="_blank" rel="noopener"><i data-lucide="external-link"></i> Open</a>';
  var del=x.data?' <button class="toolbtn" onclick="libDel(\''+x.id+'\')"><i data-lucide="trash-2"></i> Delete</button>':'';
  return '<article class="filecard"><span class="fic"><i data-lucide="'+icon(x.kind)+'"></i></span><h3>'+esc(x.name)+'</h3><p>'+esc(x.kind.toUpperCase())+(x.size?' · '+fmt(x.size):'')+' · '+esc(x.by||'Classmate')+'<br>'+esc(x.at||'')+'</p>'+dl+del+'</article>'}).join('');
 if(window.lucide)lucide.createIcons({attrs:{'stroke-width':2}});
 if(localStorage.getItem('ch_lang')==='am'&&window.chLang){/* keep english labels on re-render */}
}
window.libDel=function(id){files=files.filter(function(x){return x.id!==id});set('ch_lib_files',files);render()};
function mirror(name,kind,size){
 var user=get('ch2_user',null);if(!user||!user.token)return;
 fetch(SB+'/rest/v1/library_files',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+user.token,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({name:name,kind:kind,file_size:size,uploaded_by:user.name||'Classmate'})}).catch(function(){});
}
document.getElementById('libq').addEventListener('input',render);
document.getElementById('libf').addEventListener('change',render);
document.getElementById('libup').addEventListener('change',function(e){
 var list=[].slice.call(e.target.files||[]);if(!list.length)return;
 var user=get('ch2_user',null),pending=list.length;
 list.forEach(function(file){
  var r=new FileReader();
  r.onload=function(){
   files.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:file.name,kind:kindOf(file.name),size:file.size,by:user?user.name:'Classmate',at:new Date().toLocaleDateString(),data:r.result});
   mirror(file.name,kindOf(file.name),file.size);
   if(--pending===0){if(set('ch_lib_files',files)){render();if(window.chToast)chToast('Added to library ✓');if(window.chNotify)chNotify('📁 New file in library',list[0].name,'library.html')}}
  };
  r.readAsDataURL(file);
 });
 e.target.value='';
});
render();
})();
