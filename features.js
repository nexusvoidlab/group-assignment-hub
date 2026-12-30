/* CLASS HUB features: Amharic/English toggle + browser push notifications */
(function(){
var DICT={
"Home":"መነሻ","Projects":"ፕሮጀክቶች","Resources":"መርጃዎች","Announcements":"ማስታወቂያዎች","Workspace":"የተማሪ ክፍል",
"Dashboard":"ዳሽቦርድ","Assignments":"ምደባዎች","Discussion":"ውይይት","Messages":"መልዕክቶች","Calendar":"ቀን መቁጠሪያ",
"Groups":"ቡድኖች","Admin":"አስተዳዳሪ","Setup":"ማዋቀር","Menu":"ምናሌ","Dark / Light":"ጨለማ / ብርሃን",
"File Library":"የፋይል ቤተ-መጽሐፍት","Library":"ቤተ-መጽሐፍት","Polls & Notes":"ድምጽ እና ማስታወሻ","Games":"ጨዋታዎች","Tower Builder Game":"የግንብ ግንባታ ጨዋታ","Polls":"ድምጾች","Study Notes":"የጥናት ማስታወሻ",
"About CLASS HUB":"ስለ CLASS HUB","Explore CLASS HUB":"CLASS HUBን ይመልከቱ","Recent updates":"የቅርብ ጊዜ ዝማኔዎች",
"Open Projects":"ፕሮጀክቶችን ክፈት","Workspace Sign In":"ወደ ተማሪ ክፍል ግባ","Upload Assignment":"ምደባ ስቀል",
"Calendar Deadlines":"የመጨረሻ ቀናት","Resources Search":"መርጃ ፈልግ","Search projects":"ፕሮጀክት ፈልግ",
"House Design":"የቤት ዲዛይን","Student Workspace":"የተማሪ ክፍል","Explore Building 3D":"ህንጻውን በ3D ይመልከቱ",
"Building Projects & 3D":"የህንጻ ፕሮጀክቶች እና 3D","Floor Plans":"የወለል ፕላኖች","Open Plans →":"ፕላኖችን ክፈት →",
"Open House →":"ቤቱን ክፈት →","Open Workspace →":"የተማሪ ክፍል ክፈት →","Open Projects →":"ፕሮጀክቶችን ክፈት →",
"3D models & floor plans":"3D ሞዴሎች እና የወለል ፕላኖች","Your student account":"የተማሪ መለያዎ","Submit your work":"ስራዎን ያስገቡ",
"Class discussion":"የክፍል ውይይት","Deadlines & events":"የመጨረሻ ቀናት እና ዝግጅቶች","Find learning materials":"የመማሪያ ቁሳቁስ ፈልግ",
"Search files…":"ፋይል ፈልግ…","Search notes…":"ማስታወሻ ፈልግ…","All":"ሁሉም","Images":"ምስሎች","Download":"አውርድ",
"Upload file":"ፋይል ስቀል","Add to library":"ወደ ቤተ-መጽሐፍት ጨምር","Create poll":"ድምጽ ፍጠር","Add option":"አማራጭ ጨምር",
"Poll question":"የድምጽ ጥያቄ","Save note":"ማስታወሻ አስቀምጥ","Note title":"የማስታወሻ ርዕስ","Write your note…":"ማስታወሻዎን ይጻፉ…",
"Votes":"ድምጾች","Delete":"ሰርዝ","Search":"ፈልግ","Notifications on":"ማሳወቂያ በርቷል","Enable notifications":"ማሳወቂያ አብራ",
"Latest in CLASS HUB":"በCLASS HUB የቅርብ ጊዜ","Projects together":"ፕሮጀክቶች በአንድ ላይ",
"Plans and both 3D models now live in Projects.":"ፕላኖች እና ሁለቱም 3D ሞዴሎች አሁን በፕሮጀክቶች ውስጥ ናቸው።",
"Assignments, discussion, messages, calendar and groups.":"ምደባዎች፣ ውይይት፣ መልዕክቶች፣ ቀን መቁጠሪያ እና ቡድኖች።",
"Plans, elevations and interactive house 3D.":"ፕላኖች፣ እይታዎች እና የቤት 3D።",
"Welcome to our class showcase. Explore the building in interactive 3D, see every floor plan, and open the house design with its plans, elevations and 3D model. Share the link with classmates, teachers and friends.":"ወደ ክፍላችን ማሳያ እንኳን ደህና መጡ። ህንጻውን በ3D ይመልከቱ፣ የወለል ፕላኖችን ይመልከቱ፣ የቤት ዲዛይኑንም ይክፈቱ። ሊንኩን ለክፍል ጓደኞች እና መምህራን ያጋሩ።",
"Our class building project for everyone to see — building 3D, floor plans, house design and building facts in one place.":"የክፍላችን የህንጻ ፕሮጀክት ለሁሉም — የህንጻ 3D፣ የወለል ፕላኖች፣ የቤት ዲዛይን በአንድ ቦታ።",
"Dean's Office Building in interactive 3D.":"የዲን ቢሮ ህንጻ በ3D።","Ground to Third Library at 1:50.":"ከምድር እስከ ሦስተኛ ቤተ-መጽሐፍት በ1:50።",
"House 3D, plans and elevations.":"የቤት 3D፣ ፕላኖች እና እይታዎች።",
"DWG, PDF and image files for our class. Search, filter, upload and download.":"ለክፍላችን DWG፣ PDF እና ምስል ፋይሎች። ይፈልጉ፣ ይስቀሉ፣ ያውርዱ።",
"Vote in class polls and keep study notes together.":"በክፍል ድምጽ ይስጡ፣ የጥናት ማስታወሻም በአንድ ላይ ይያዙ።",
"No files yet. Upload the first one.":"እስካሁን ፋይል የለም። የመጀመሪያውን ይስቀሉ።",
"No polls yet. Create the first poll.":"እስካሁን ድምጽ የለም። የመጀመሪያውን ይፍጠሩ።",
"No notes yet. Write the first note.":"እስካሁን ማስታወሻ የለም። የመጀመሪያውን ይጻፉ።"};
var REV={};Object.keys(DICT).forEach(function(k){REV[DICT[k]]=k});
var lang='en';try{lang=localStorage.getItem('ch_lang')||'en'}catch(e){}
function translate(to){
 document.documentElement.lang=to==='am'?'am':'en';
 var map=to==='am'?DICT:REV;
 var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(function(n){var t=n.nodeValue.trim();if(map[t])n.nodeValue=n.nodeValue.replace(t,map[t])});
 document.querySelectorAll('[placeholder]').forEach(function(el){var p=el.getAttribute('placeholder');if(map[p])el.setAttribute('placeholder',map[p])});
 var lb=document.getElementById('langbtn');if(lb)lb.textContent=to==='am'?'EN':'አማርኛ';
}
window.chLang=function(){lang=lang==='am'?'en':'am';try{localStorage.setItem('ch_lang',lang)}catch(e){}translate(lang);toast(lang==='am'?'አማርኛ በርቷል':'English on')};
window.chToast=function(m){var t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}t.textContent=m;t.classList.add('show');setTimeout(function(){t.classList.remove('show')},3200)};
var toast=window.chToast;
/* ---- Notifications ---- */
function supported(){return 'Notification' in window}
function bellState(){var b=document.getElementById('bellbtn');if(!b)return;var on=supported()&&Notification.permission==='granted';b.classList.toggle('on',on);b.title=on?'Notifications on':'Enable notifications'}
window.chNotify=function(title,body,url){
 if(!supported()||Notification.permission!=='granted')return;
 var opts={body:body||'',icon:'icon.svg',badge:'icon.svg',data:{url:url||'index.html'}};
 if('serviceWorker' in navigator){navigator.serviceWorker.ready.then(function(r){r.showNotification(title,opts)}).catch(function(){try{new Notification(title,opts)}catch(e){}})}
 else{try{new Notification(title,opts)}catch(e){}}
};
window.chBell=function(){
 if(!supported()){toast('Notifications not supported on this browser');return}
 if(Notification.permission==='granted'){window.chNotify('CLASS HUB','Notifications are on. Announcements and deadlines will appear here.');toast('Notifications on 🔔');return}
 if(Notification.permission==='denied'){toast('Blocked — allow notifications in browser settings');return}
 Notification.requestPermission().then(function(p){bellState();if(p==='granted'){window.chNotify('CLASS HUB','Welcome! Announcements and deadlines will appear here.');toast('Notifications on 🔔')}else toast('Notifications not allowed')});
};
function checkAlerts(){
 if(!supported()||Notification.permission!=='granted')return;
 var seen={};try{seen=JSON.parse(localStorage.getItem('ch_notified')||'{}')}catch(e){}
 function get(k){try{return JSON.parse(localStorage.getItem('ch2_'+k)||'[]')}catch(e){return[]}}
 var changed=false;
 get('anns').slice(0,5).forEach(function(a){var key='ann-'+(a.id||a.title);if(!seen[key]){seen[key]=1;changed=true;window.chNotify('📣 '+(a.title||'Announcement'),a.body||'','announcements.html')}});
 var now=Date.now();
 get('events').forEach(function(ev){var d=ev.date||ev.event_date;if(!d)return;var t=new Date(d).getTime();if(t>=now-864e5&&t-now<3*864e5){var key='ev-'+(ev.id||ev.title)+'-'+d;if(!seen[key]){seen[key]=1;changed=true;window.chNotify('⏰ Deadline soon: '+(ev.title||'Event'),'Date: '+d,'workspace.html#calendar')}}});
 if(changed)try{localStorage.setItem('ch_notified',JSON.stringify(seen))}catch(e){}
}
/* inject buttons into top row */
function inject(){
 var row=document.querySelector('.toprow');if(!row||document.getElementById('langbtn'))return;
 var lb=document.createElement('button');lb.id='langbtn';lb.className='langbtn';lb.textContent=lang==='am'?'EN':'አማርኛ';lb.onclick=window.chLang;lb.setAttribute('aria-label','Language / ቋንቋ');
 var bb=document.createElement('button');bb.id='bellbtn';bb.className='bellbtn';bb.innerHTML='<i data-lucide="bell"></i>';bb.onclick=window.chBell;bb.setAttribute('aria-label','Notifications');
 var theme=row.querySelector('.themebtn');
 if(theme){row.insertBefore(bb,theme);row.insertBefore(lb,theme)}else{row.appendChild(lb);row.appendChild(bb)}
 if(window.lucide)lucide.createIcons({attrs:{'stroke-width':2}});
 bellState();
}
inject();
if(lang==='am')translate('am');
setTimeout(checkAlerts,1500);
})();
