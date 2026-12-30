(function(){
document.querySelectorAll('.panel,.stat,.tile,.welcome').forEach(function(el){el.classList.add('reveal')});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08});document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)})}
else document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in')});
// Home: recent updates
var stats=document.querySelector('.stats');
if(stats&&location.pathname.indexOf('projects')<0&&document.getElementById('home')){
 var p=document.createElement('section');p.className='panel reveal in';
 p.innerHTML='<h2>Recent updates</h2><p class="muted">Latest in CLASS HUB</p><div class="recent">'+
 '<div class="info"><h3>Projects together</h3><p>Plans and both 3D models now live in Projects.</p><p><a href="projects.html">Open Projects →</a></p></div>'+
 '<div class="info"><h3>Student workspace</h3><p>Assignments, discussion, messages, calendar and groups.</p><p><a href="workspace.html">Open Workspace →</a></p></div>'+
 '<div class="info"><h3>House design</h3><p>Plans, elevations and interactive house 3D.</p><p><a href="projects.html#house">Open House →</a></p></div></div>';
 stats.after(p);
}
// Projects category chips
var cat=document.getElementById('cat');
if(cat){
 var chips=document.createElement('div');chips.className='chips';
 [['','All'],['3d','3D models'],['plans','Plans & elevations'],['info','Information']].forEach(function(c,i){
  var b=document.createElement('button');b.className='chip'+(i===0?' on':'');b.textContent=c[1];
  b.onclick=function(){cat.value=c[0];cat.dispatchEvent(new Event('change'));chips.querySelectorAll('.chip').forEach(function(x){x.classList.remove('on')});b.classList.add('on')};
  chips.appendChild(b)});
 cat.closest('.toolbar').after(chips);
}
// Fullscreen + open controls for 3D iframes
document.querySelectorAll('iframe.model').forEach(function(f){
 var bar=document.createElement('div');bar.className='tools';
 var full=document.createElement('button');full.className='toolbtn';full.innerHTML='<i data-lucide="maximize"></i> Full screen 3D';
 full.onclick=function(){if(f.requestFullscreen)f.requestFullscreen();else window.open(f.src,'_blank')};
 var open=document.createElement('a');open.className='toolbtn';open.href=f.getAttribute('src');open.innerHTML='<i data-lucide="external-link"></i> Open full page';
 bar.appendChild(full);bar.appendChild(open);f.after(bar);
});
// Plan zoom / download / fullscreen tools
[['planbox','planimg','building-plan'],['hbox','himg','house-sheet']].forEach(function(cfg){
 var box=document.getElementById(cfg[0]),img=document.getElementById(cfg[1]);if(!box||!img)return;
 var bar=document.createElement('div');bar.className='tools';
 function btn(label,icon,fn){var b=document.createElement('button');b.className='toolbtn';b.innerHTML='<i data-lucide="'+icon+'"></i> '+label;b.onclick=fn;bar.appendChild(b)}
 btn('Zoom','zoom-in',function(){box.classList.toggle('zoom')});
 btn('Download sheet','download',function(){if(!img.src)return;var a=document.createElement('a');a.href=img.src;a.download=cfg[2]+'.jpg';a.click()});
 btn('Full screen','maximize',function(){if(box.requestFullscreen)box.requestFullscreen()});
 box.after(bar);
});
if(window.lucide)lucide.createIcons({attrs:{'stroke-width':2}});
})();
