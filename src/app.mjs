import {discoveries,discoveryProgress,progressLabel} from './discoveries.mjs?v=field-discovery';
import {musicOn,pauseMusic,startMusic} from './ocean-audio.mjs?v=sound-default';
import {openLesson} from './lesson.mjs?v=sound-default';
import {lessons} from './lesson-data.mjs?v=midnight-reef';
import {missions,params,metrics} from './missions.mjs?v=fieldwork';
import {esc,load,persist,resetNotebook,notebookStorageKey,valueText,comparison,exportCSV,responsePlot,runLabel,evidenceText} from './notebook.mjs?v=fresh-start';
const app=document.querySelector('#app');
let book=load(),closeLesson=null,route='',idx=0,noticeTimer,bookMetric=book.metric??'c',bookA=null,bookB=null;
const mission=()=>missions[idx], run=id=>book.runs.find(r=>r.id===id);
const logo='<svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m3 17 15-13 15 13-15 13z M3 22l15 12 15-12 M9 17l9-8 9 8-9 8z M12 18l6-4 6 4"/></svg>';
const go=path=>{if(location.hash.slice(1)===path)render();else location.hash=path};
const btn=(label,action,cls='ghost',extra='')=>'<button class="'+cls+'" data-act="'+action+'" '+extra+'>'+label+'</button>';
const link=(s,r,cls='nav')=>btn(s,'go:'+r,cls);
function announce(s){const el=document.querySelector('#notice');el.textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.textContent='',3400)}
function save(){if(!persist(book))announce('Storage unavailable. Export CSV before closing this tab.')}
const musicLabel=(playing,reminder)=>reminder?(playing?'Turn off sound':'Turn on sound'):(playing?'♫ On':'♫ Off');
function musicControl(reminder=false){
 const playing=musicOn();
 return btn(musicLabel(playing,reminder),'sound','tool global-audio'+(reminder?' sound-reminder-toggle':''),
  'aria-label="Ocean audio" aria-pressed="'+playing+'"'+(reminder?' aria-describedby="sound-tip"':''));
}
function header(landing=false){return '<header class="top '+(landing?'intro':'')+'"><button class="brand" data-act="go:home" aria-label="ABYSSAL LAB home">'+logo+' ABYSSAL LAB</button>'+(landing?'<div class="status"><i class="dot"></i> Observatory online</div>':'<nav aria-label="Expedition navigation">'+[['hub','Station'],['missions','Missions'],['book','Notebook']].map(([p,s])=>link(s,p,'nav '+(route===p?'on':''))).join('')+'</nav>'+musicControl())+'</header>'}
const foot=()=>'<footer class="foot"><span>Internal-Wave Observatory</span>'+btn('Model notes','notes','link')+'</footer>';
function shell(html,kind=''){app.innerHTML='<div class="shell '+kind+'">'+html+'</div>'}
function soundReminder(){return '<div class="sound-reminder">'+musicControl(true)+'<span id="sound-tip">For a more immersive experience</span></div>'}
function home(){shell('<div class="hero" aria-hidden="true"></div><div class="motepane" aria-hidden="true">'+Array.from({length:31},(_,i)=>'<i class="mote" style="left:'+i*37%100+'%;top:'+i*53%100+'%;animation-delay:-'+i*.7+'s"></i>').join('')+'</div>'+header(true)+'<main class="landingmain"><div><div class="kicker">Internal-Wave Observatory</div><h1>ABYSSAL <span>LAB</span></h1><p class="tagline">Explore the invisible forces that move our oceans.</p>'+link('Enter Observatory &nbsp; →','hub','primary')+soundReminder()+'<p class="landing-discovery">Try to discover all 20 animals and 10 deep-sea features as you go!</p></div><aside class="heroaside"><small>FIELD ENVIRONMENT</small><strong>Submarine ridge</strong></aside></main><footer class="foot"><span>Oceanography &nbsp;/&nbsp; Underwater expedition</span>'+musicControl()+'</footer>','landing')}
function hub(){shell(header()+'<main class="page"><div class="hubhero"><div class="kicker">Research station</div><h1>The Observatory</h1><p class="lead">Explore five underwater expeditions with NEREUS, your guide to waves you can’t see from the surface.</p>'+link('Select an expedition →','missions','primary')+'</div>'+[
 ['book','Experimental notebook',book.runs.length+' saved runs · Predictions, evidence and conclusions'],
 ['notes','Science library','Model equations, assumptions and references']
 ].map(([p,title,sub])=>btn('<span><b>'+title+'</b><small>'+sub+'</small></span><span class="end">↗</span>',p==='notes'?p:'go:'+p,'rowlink')).join('')+'</main>'+foot())}
function thumbnail(i){const colors=['#97d8c0','#9bcfe1','#f1c47c','#ca9f86','#b1d9bb'];let paths='';for(let j=0;j<6;j++){let points=[];for(let x=0;x<=108;x+=2){const val=[Math.exp(-((x-58)**2)/240)*19,Math.tanh((x-54)/19)*6,Math.exp(-((x-58)**2)/68)*-15,Math.sin(x/7+j*.4)*7,Math.sin(x/13)*6+x*.04][i];points.push(x+','+(44-j*5-val*(1-j*.07)))}paths+='<polyline points="'+points.join(' ')+'" fill="none" stroke="'+colors[i]+'" opacity="'+(.36+j*.10)+'"/>'}return '<svg class="thumb" viewBox="0 0 108 56" preserveAspectRatio="none" aria-hidden="true">'+paths+'</svg>'}
function expeditions(){
 const playlist=lessons.map((lesson,i)=>link(thumbnail(i)+'<span><b>'+lesson.title+'</b><small>'+lesson.location+'</small></span><span class="end code">'+((book.lessons?.[i]?.stage===5||book.lessons?.[i]?.archived)?'Complete':book.lessons?.[i]?'Resume':'Explore')+' ›</span>','expedition/'+(i+1),'missionrow')).join('');
 shell(header()+'<main class="page guided-index"><p class="eyebrow">Guided by NEREUS</p><h1>Choose an expedition</h1><p class="lead">Start at the ridge and follow the water. Each expedition gives you one new way to observe an invisible wave.</p><div class="missions">'+playlist+'</div>'+'</main>'+foot());
}
function selectMetric(chosen){return Object.entries(metrics).map(([k,[name]])=>'<option value="'+k+'" '+(chosen===k?'selected':'')+'>'+name+'</option>').join('')}
function resetControls(){return `<section class="panel reset-panel" aria-labelledby="reset-title">
 <h2 id="reset-title">Start over</h2>
 <p>Clear this browser’s saved runs, animal and feature discoveries, and progress in all five expeditions.</p>
 ${btn('Reset all progress','reset-open','tool reset-button')}
 <dialog class="reset-dialog" aria-labelledby="reset-confirm-title" aria-describedby="reset-description">
  <h2 id="reset-confirm-title">Reset all progress?</h2>
  <p id="reset-description">This permanently deletes your saved runs, animal and feature discoveries, and expedition progress on this browser. Export a CSV first if you want to keep a copy of your runs.</p>
  <div class="actions">
   ${btn('Cancel','reset-cancel','tool','autofocus')}
   ${btn('Delete progress and start over','reset-confirm','tool reset-button reset-confirm')}
  </div>
 </dialog>
 </section>`;}
function notebookDiscoveries(){
 const sightings=book.sightings??[];
 const collection=discoveryProgress(sightings);
 const groups=['Animals','Deep-sea features'].map((label,i)=>{
  const {found,total}=collection[i];
  const list=discoveries.filter(item=>Boolean(item.feature)===Boolean(i)).map(item=>{
   const found=sightings.includes(item.name);
   return '<li><span>'+esc(item.name)+'</span><small>'+(found?'Discovered':'Undiscovered')+'</small></li>';
  }).join('');
  return '<details><summary>'+label+' · '+found+'/'+total+'</summary><ul>'+list+'</ul></details>';
 }).join('');
 return '<section class="panel field-collection" aria-labelledby="collection-title"><h2 id="collection-title">Discoveries</h2><p class="field-discovery-progress">'+progressLabel(sightings)+'</p>'+groups+'</section>';
}
function notebook(){bookMetric=book.metric??bookMetric;let all=book.runs;let b=run(bookB)||all[all.length-1],a=run(bookA)||run(b?.reference)||all[Math.max(0,all.length-2)];const group=b?.reference?[run(b.reference),...all.filter(r=>r.reference===b.reference)].filter(Boolean):[];const variable=group.length>2?Object.keys(params).find(k=>group[0].inputs[k]!==b.inputs[k]):null;
 const options=id=>all.map(r=>'<option value="'+r.id+'" '+(id===r.id?'selected':'')+'>#'+r.id+' · '+missions[r.mission].name+' · '+esc(runLabel(r,run(r.reference)))+'</option>').join('');
 shell(header()+'<main class="page"><div class="eyebrow">Research archive</div><h1>Field notebook</h1><p class="lead">Predictions, observations and measurements saved in this browser.</p>'+notebookDiscoveries()+'<div class="panel">'+(all.length?'<div class="actions">'+btn('Export CSV','export','primary')+'</div><div class="bookform">'+[['A',a],['B',b]].map(([s,r])=>'<label>Run '+s+'<select data-book="'+s+'">'+options(r.id)+'</select></label>').join('')+'<label>Outcome<select data-book="metric">'+selectMetric(bookMetric)+'</select></label></div>'+comparison(bookMetric,a.output[bookMetric],b.output[bookMetric])+responsePlot(bookMetric,variable,group)+all.slice().reverse().map(r=>'<details class="bookrun"><summary>#'+r.id+' · '+missions[r.mission].name+' · '+esc(runLabel(r,run(r.reference)))+'</summary><p><b>Prediction</b> '+esc(r.pred)+'</p><p><b>Observation</b> '+esc(r.obs)+'</p>'+(r.conclusion?'<p><b>Conclusion</b> '+esc(r.conclusion)+'</p>':'')+'<p>'+Object.keys(params).map(k=>params[k][0]+' '+r.inputs[k]+' '+params[k][1]).join(' · ')+'</p>'+(r.evidence?.length?'<ul>'+r.evidence.map(x=>'<li>'+evidenceText(r.mission,x)+'</li>').join('')+'</ul>':'')+Object.keys(metrics).map(k=>'<p>'+metrics[k][0]+' · '+valueText(k,r.output[k])+'</p>').join('')+'</details>').join(''):'<p class="empty">Record a baseline in any mission to start your notebook.</p>'+link('Choose a mission','missions','primary'))+'</div>'+resetControls()+'</main>'+foot())}
function render(){closeLesson?.();closeLesson=null;let [page,n]=location.hash.slice(1).split('/');route=({lab:'expedition',discovery:'expedition',research:'missions'}[page]??page)||'home';idx=Math.min(4,Math.max(0,(parseInt(n)||1)-1));if(route==='expedition')closeLesson=openLesson(app,idx,book,save,path=>{bookMetric=book.metric??bookMetric;go(path)},header);else ({home,hub,missions:expeditions,book:notebook}[route]||home)();window.scrollTo(0,0);document.title=(route==='expedition'?mission().name+' · ':'')+'ABYSSAL LAB';}
function syncSoundControls(){
 const playing=musicOn();
 app.querySelectorAll('[data-act="sound"]').forEach(control=>{
  control.textContent=musicLabel(playing,control.classList.contains('sound-reminder-toggle'));
  control.setAttribute('aria-pressed',String(playing));
 });
}
let startOnGesture=true;
async function startDefaultSound(){
 if(book.oceanSound===false)return;
 try{await startMusic();startOnGesture=false;}
 catch{/* Browsers may require a tap before playing audio. */}
 syncSoundControls();
}
document.addEventListener('click',event=>{
 if(!startOnGesture||book.oceanSound===false||event.target.closest('[data-act="sound"]'))return;
 startOnGesture=false;
 if(!musicOn())void startDefaultSound();
},true);

async function soundToggle(button){
 startOnGesture=false;
 button.disabled=true;
 try{
  if(musicOn()){pauseMusic();book.oceanSound=false;}
  else {await startMusic();book.oceanSound=true;}
  save();
 }catch{announce('Audio couldn’t start. Tap Ocean audio again to retry.')}
 finally{button.disabled=false;syncSoundControls();}
}
function returnToStart(freshBook){
 closeLesson?.();closeLesson=null;
 book=freshBook;bookMetric='c';bookA=null;bookB=null;
 pauseMusic();
 startOnGesture=true;
 history.replaceState(history.state,'',location.pathname+location.search);
 render();
 app.querySelector('[data-act="go:hub"]').focus();
 void startDefaultSound();
 announce('Progress cleared. Ready for a new expedition.');
}
app.addEventListener('change',e=>{const k=e.target.dataset.book;if(!k)return;if(k==='A')bookA=+e.target.value;else if(k==='B')bookB=+e.target.value;else {bookMetric=e.target.value;book.metric=bookMetric;save()}notebook()});
app.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const [act,arg]=el.dataset.act.split(':');if(act==='go')return go(arg);if(act==='sound')return soundToggle(el);if(act==='notes'){location.href='./model.html';return}if(act==='export')return exportCSV(book);
 if(act==='reset-open')return app.querySelector('.reset-dialog').showModal();
 if(act==='reset-cancel')return app.querySelector('.reset-dialog').close();
 if(act==='reset-confirm'){
  const freshBook=resetNotebook();
  if(freshBook)return returnToStart(freshBook);
  app.querySelector('.reset-dialog').close();
  announce('Couldn’t clear saved progress. Check this browser’s storage settings.');
 }
});
window.addEventListener('storage',event=>{
 if(event.key===notebookStorageKey&&event.newValue===null)returnToStart(load());
});
window.addEventListener('hashchange',render);render();void startDefaultSound();
