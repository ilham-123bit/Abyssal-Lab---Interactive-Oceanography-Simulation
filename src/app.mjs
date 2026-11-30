import {openLesson} from './lesson.mjs?v=nereus-3';
import {lessons} from './lesson-data.mjs?v=nereus-3';
import {initialStations,sampleEvidence,readyEvidence} from './instruments.mjs';
import {instrumentPanel,advanceTime,evidenceText} from './instrument-ui.mjs';
import {defaults,model} from './physics.mjs';
import {missions,params,metrics} from './missions.mjs?v=fieldwork';
import {esc,load,persist,valueText,comparison,exportCSV,displayDelta,responsePlot,runLabel} from './notebook.mjs?v=fieldwork';
import {chamber} from './scene.mjs?v=fieldwork';
const app=document.querySelector('#app'),book=load();
let closeLesson=null,scene=null,route='',idx=0,sound=null,noticeTimer,bookMetric=book.metric??'c',bookA=null,bookB=null;
function draft(){
 const d=book.drafts[idx]||(book.drafts[idx]={step:0,inputs:{...defaults},metric:missions[idx].metric,pred:'',direction:'increase',estimate:'',obs:'',explain:'',reference:null,trial:null});
 d.stations??={...initialStations(),profile:d.inputs.upper};
 d.evidence??=[];
 d.trials??=[];
 if(!d.fieldwork && d.step>1 && d.step<5)d.step=1;
 d.fieldwork=true;
 return d;
}
const series=d=>[d.reference,...d.trials].map(run).filter(Boolean);
const evidenceReady=d=>readyEvidence(idx,d.evidence,d.inputs);
function feedback(d,B){
 const evidence=B?.evidence;
 if(!evidence?.length)return '';
 const last=evidence.at(-1);
 const message=[
  ()=>{const peak=evidence.reduce((a,b)=>a.w>b.w?a:b);return 'Strongest upward sample: '+evidenceText(0,peak)+'. Model maximum: '+valueText('lift',B.output.lift)+'. Positive and negative samples mark opposite flanks.'},
  ()=>'Your probe estimate was '+evidenceText(1,last)+'. The theoretical speed was '+valueText('c',B.output.c)+'. Probe times are sampled to whole seconds.',
  ()=>'Your trace pick was '+last.time+' s, '+Math.abs(Number(d.estimate)-last.time).toFixed(0)+' s from your prediction and '+Math.abs(last.predictedByModel-last.time).toFixed(0)+' s from the modelled centre passage.',
  ()=>'In-layer Ri = '+evidence.find(x=>x.ri!==null).ri.toFixed(3)+'. '+(B.output.ri<.25?'The necessary susceptibility criterion is met. Estimating mixing requires additional physics.':'The transition is above the 0.25 threshold. Outside the transition this profile does not evaluate Ri.'),
  ()=>'You sampled '+series(d).length+' settings of '+params[d.variable][0].toLowerCase()+'. Use two run numbers and measured values to justify the trend.'
 ];
 return '<p class="feedback">'+message[idx]()+'</p>';
}
function experimentChart(d,A,B){
 return d.trials.length>=2?responsePlot(d.metric,d.variable,series(d)):comparison(d.metric,A.output[d.metric],B.output[d.metric]);
}

const mission=()=>missions[idx], run=id=>book.runs.find(r=>r.id===id),idstr=i=>String(i+1).padStart(2,'0');
const logo='<svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m3 17 15-13 15 13-15 13z M3 22l15 12 15-12 M9 17l9-8 9 8-9 8z M12 18l6-4 6 4"/></svg>';
const go=path=>{if(location.hash.slice(1)===path)render();else location.hash=path};
const btn=(label,action,cls='ghost',extra='')=>'<button class="'+cls+'" data-act="'+action+'" '+extra+'>'+label+'</button>';
const link=(s,r,cls='nav')=>btn(s,'go:'+r,cls);
function announce(s){const el=document.querySelector('#notice');el.textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.textContent='',3400)}
function save(){if(!persist(book))announce('Storage unavailable. Export CSV before closing this tab.')}
function header(landing=false){return '<header class="top '+(landing?'intro':'')+'"><button class="brand" data-act="go:home" aria-label="ABYSSAL LAB home">'+logo+' ABYSSAL LAB</button>'+(landing?'<div class="status"><i class="dot"></i> Observatory online</div>':'<nav aria-label="Research navigation">'+[['hub','Station'],['missions','Missions'],['book','Notebook']].map(([p,s])=>link(s,p,'nav '+(route===p?'on':''))).join('')+'</nav>')+'</header>'}
const foot=()=>'<footer class="foot"><span>Internal-Wave Observatory</span>'+btn('Model notes','notes','link')+'</footer>';
function shell(html,kind=''){app.innerHTML='<div class="shell '+kind+'">'+html+'</div>'}
function home(){shell('<div class="hero" aria-hidden="true"></div><div class="motepane" aria-hidden="true">'+Array.from({length:31},(_,i)=>'<i class="mote" style="left:'+i*37%100+'%;top:'+i*53%100+'%;animation-delay:-'+i*.7+'s"></i>').join('')+'</div>'+header(true)+'<main class="landingmain"><div><div class="kicker">Internal-Wave Observatory</div><h1>ABYSSAL <span>LAB</span></h1><p class="tagline">Explore the invisible forces that move our oceans.</p>'+link('Enter Observatory &nbsp; →','hub','primary')+'</div><aside class="heroaside"><small>FIELD ENVIRONMENT</small><strong>Submarine ridge</strong></aside></main><footer class="foot"><span>Oceanography &nbsp;/&nbsp; Research simulation</span>'+btn((sound?'◖ Sound on':'◖ Sound off'),'sound','sound')+'</footer>','landing')}
function hub(){shell(header()+'<main class="page"><div class="hubhero"><div class="kicker">Research station</div><h1>The Observatory</h1><p class="lead">Explore five underwater expeditions with NEREUS, your guide to waves you can’t see from the surface.</p>'+link('Select an expedition →','missions','primary')+'</div>'+[
 ['book','Experimental notebook',book.runs.length+' saved runs · Predictions, evidence and conclusions'],
 ['research','Research mode','Advanced controls and independent measurement'],
 ['notes','Science library','Model equations, assumptions and references']
 ].map(([p,title,sub])=>btn('<span><b>'+title+'</b><small>'+sub+'</small></span><span class="end">↗</span>',p==='notes'?p:'go:'+p,'rowlink')).join('')+'</main>'+foot())}
function thumbnail(i){const colors=['#97d8c0','#9bcfe1','#f1c47c','#ca9f86','#b1d9bb'];let paths='';for(let j=0;j<6;j++){let points=[];for(let x=0;x<=108;x+=2){const val=[Math.exp(-((x-58)**2)/240)*19,Math.tanh((x-54)/19)*6,Math.exp(-((x-58)**2)/68)*-15,Math.sin(x/7+j*.4)*7,Math.sin(x/13)*6+x*.04][i];points.push(x+','+(44-j*5-val*(1-j*.07)))}paths+='<polyline points="'+points.join(' ')+'" fill="none" stroke="'+colors[i]+'" opacity="'+(.36+j*.10)+'"/>'}return '<svg class="thumb" viewBox="0 0 108 56" preserveAspectRatio="none" aria-hidden="true">'+paths+'</svg>'}
function research(){shell(header()+'<main class="page"><div class="eyebrow">Internal-wave field programme</div><h1>Research mode</h1><p class="lead">Use advanced instruments and model settings after exploring the guided expeditions.</p><div class="missions">'+missions.map((m,i)=>btn(thumbnail(i)+'<span class="number">'+idstr(i)+'</span><span><b>'+m.name+'</b><small>'+m.field+' · '+m.minutes+' min</small><small class="objective">'+m.objective+'</small></span><span class="end code">'+(book.completed.includes(i)?'Complete':book.drafts[i]?'Resume':'Enter')+' ›</span>','go:lab/'+(i+1),'missionrow')).join('')+'</div></main>'+foot())}
function expeditions(){
 const playlist=lessons.map((lesson,i)=>link(thumbnail(i)+'<span><b>'+lesson.title+'</b><small>'+lesson.location+'</small></span><span class="end code">'+(book.lessons?.[i]?.stage===5?'Complete':book.lessons?.[i]?'Resume':'Explore')+' ›</span>','expedition/'+(i+1),'missionrow')).join('');
 shell(header()+'<main class="page guided-index"><p class="eyebrow">Guided by NEREUS</p><h1>Choose an expedition</h1><p class="lead">Start at the ridge and follow the water. Each expedition gives you one new way to observe an invisible wave.</p><div class="missions">'+playlist+'</div>'+link('Advanced research mode','research','ghost')+'</main>'+foot());
}
const steps=['Predict','Configure','Observe','Compare','Explain','Discovery'];
function fields(d){return mission().keys.map(k=>{let [name,unit,min,max]=params[k];return '<div><span>'+name+'</span><div class="stepper">'+btn('−','adjust:'+k+':-1','', 'aria-label="Decrease '+name+'" '+(d.inputs[k]<=min?'disabled':''))+'<output>'+d.inputs[k]+' '+unit+'</output>'+btn('+','adjust:'+k+':1','', 'aria-label="Increase '+name+'" '+(d.inputs[k]>=max?'disabled':''))+'</div></div>'}).join('')}
function formText(label,key,value){return '<label>'+label+'<textarea data-field="'+key+'" maxlength="1200">'+esc(value)+'</textarea></label>'}
function selectMetric(chosen){return Object.entries(metrics).map(([k,[name]])=>'<option value="'+k+'" '+(chosen===k?'selected':'')+'>'+name+'</option>').join('')}
function rail(){const d=draft(),m=mission(),k=d.metric,A=run(d.reference),B=run(d.trial),o=model(d.inputs);let body='';
 if(d.step===0)body='<h2>Make a prediction</h2><p>'+m.objective+' '+m.challenge+'</p>'+(idx===4?'<label>Measured outcome<select data-field="metric">'+selectMetric(k)+'</select></label>':'')+formText('My prediction', 'pred',d.pred)+'<label>Compared with the baseline, the outcome will<select data-field="direction">'+['increase','decrease','stay similar'].map(s=>'<option '+(d.direction===s?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'+(idx===2?'<label>Predicted arrival (s)<input type="number" data-field="estimate" min="1" value="'+esc(d.estimate)+'"></label>':'')+btn(idx===4?'Sample baseline at survey station':'Record baseline & configure','baseline','primary');
 if(d.step===1)body='<h2>Configure the trial</h2><p>Baseline '+metrics[k][0].toLowerCase()+': <b>'+valueText(k,A.output[k])+'</b>. Change '+(idx===4?'one input':'a condition')+' and run again.</p>'+fields(d)+btn('Launch trial','launch','primary sticky-action');
 if(d.step===2)body='<h2>Collect field evidence</h2>'+instrumentPanel(idx,d)+btn(d.paused?'Resume motion':'Pause motion','pause')+btn(idx===2?'Record trace pick':'Record instrument sample','measure','primary')+
  formText('What changed in the scene or instruments?', 'obs',d.obs)+btn(idx===4?'Save run':'Save observation & compare','observe','primary sticky-action',evidenceReady(d)?'':'disabled');
 if(d.step===3)body='<h2>Compare the evidence</h2>'+experimentChart(d,A,B)+feedback(d,B)+'<p>Run #'+A.id+' is the reference. Run #'+B.id+' is '+esc(runLabel(B,A))+'.</p>'+btn('Explain the difference','explain','primary');
 if(d.step===4)body='<h2>Defend your conclusion</h2>'+experimentChart(d,A,B)+formText(idx===4?'Cite two run numbers and values. Explain the trend.':'Use measurements and explain the mechanism.', 'explain',d.explain)+btn('Complete investigation','complete','primary');
 return '<div class="eyebrow">'+steps[d.step]+' · '+idstr(idx)+'</div>'+body;
}
function readings(){const d=draft(),o=model(d.inputs),keys=[...new Set([d.metric,idx===3?'c':idx===2?'sol':'ri'])];return keys.map(k=>'<div class="read"><small>'+metrics[k][0]+'</small><b>'+valueText(k,o[k])+'</b></div>').join('')+'<div class="read"><small>Model time</small><b class="clock">0 s</b></div>'+(idx===2||idx===4&&['arrival','sol'].includes(d.metric)?'<div class="read"><small>Receiver</small><b class="receiver">Ready</b></div>':'')}
function lab(){const d=draft();if(d.step===5){go('discovery/'+(idx+1));return}shell(header()+'<main class="chamber mission-'+idx+'"><section class="stage" aria-label="Simulation chamber"><div class="stagehead"><div><div class="eyebrow">Simulation chamber / '+idstr(idx)+'</div><h1>'+mission().name+'</h1></div><span class="code">45×</span></div><div class="viewport"><canvas class="ocean" aria-label="Orbitable bathymetry, wave interface and tidal flow"></canvas><canvas class="section" hidden aria-label="Scientific vertical cross-section"></canvas><div class="instrument-overlay" aria-label="Field instruments"></div></div><div class="stagefoot"><div class="tools">'+[['orbit','Orbit'],['overhead','Overhead'],['section','Cross-section']].map(([k,s])=>btn(s,'view:'+k,'tool '+(k==='orbit'?'on':''))).join('')+btn('−','zoom:1','tool','aria-label="Zoom out"')+btn('+','zoom:-1','tool','aria-label="Zoom in"')+btn('Interface','layer','chip','aria-pressed="true"')+btn('Flow','flow','chip','aria-pressed="true"')+'</div><span class="scene-status">Drag to orbit · relief exaggerated</span><div class="legend"><span><i style="background:#86a99c"></i>Seabed</span><span><i style="background:#7af2df"></i>Interface</span><span><i style="background:#f3c479"></i>Current</span></div></div><div class="readings">'+readings()+'</div></section><aside class="rail"><button class="drawer" data-act="fold" aria-expanded="true">Experiment controls <span>⌃</span></button><div class="railbody">'+rail()+'</div></aside></main>');scene=chamber(app,()=>({inputs:d.inputs,output:model(d.inputs),stations:d.stations,expedition:idx,mission:idx===4&&['arrival','sol'].includes(d.metric)?2:idx===4&&d.metric==='ri'?3:idx}),placeInstrument);if(d.step===2&&idx<4||idx===2&&d.step===1)useSection();scene.play(d.step===2&&!d.paused)}
function refreshRail(){app.querySelector('.railbody').innerHTML=rail();app.querySelector('.readings').innerHTML=readings();app.querySelector('.railbody').scrollTop=0;save()}
function record(d,baseline){const id=(book.runs.at?book.runs.at(-1):book.runs[book.runs.length-1])?.id+1||1;book.runs.push({id,mission:idx,date:new Date().toISOString(),baseline,reference:baseline?null:d.reference,metric:d.metric,evidence:baseline?[]:d.evidence.slice(),pred:d.pred,direction:d.direction,estimate:d.estimate,obs:baseline?'Baseline conditions':d.obs,inputs:{...d.inputs},output:model(d.inputs)});return id}
function discover(){const d=draft(),A=run(d.reference),B=run(d.trial);if(!A||!B||d.step!==5){go('lab/'+(idx+1));return}const k=d.metric,delta=displayDelta(k,A.output[k],B.output[k]);const direction=Math.abs(delta)<1e-9?'stay similar':delta>0?'increase':'decrease';
 shell(header()+'<main class="page"><div class="eyebrow">Scientific discovery / Expedition '+idstr(idx)+'</div><h1>'+mission().name+'</h1><section class="panel"><h2>Investigation complete</h2><p>'+mission().discovery+'</p>'+experimentChart(d,A,B)+feedback(d,B)+'<p class="feedback">'+(direction===d.direction?'Your prediction agrees with this trial.':'Your result differs from the predicted direction.')+' You predicted “'+esc(d.direction)+'”. The change in displayed model values was '+valueText(k,delta)+'.'+'</p><h3>Your conclusion</h3><p>'+esc(d.explain)+'</p><div class="actions">'+(idx<4?link('Next expedition →','lab/'+(idx+2),'primary'):link('Open notebook','book','primary'))+btn('Repeat mission','repeat')+link('Mission list','missions','ghost')+'</div></section></main>'+foot())}
function notebook(){bookMetric=book.metric??bookMetric;let all=book.runs;let b=run(bookB)||all[all.length-1],a=run(bookA)||run(b?.reference)||all[Math.max(0,all.length-2)];const group=b?.reference?[run(b.reference),...all.filter(r=>r.reference===b.reference)].filter(Boolean):[];const variable=group.length>2?Object.keys(params).find(k=>group[0].inputs[k]!==b.inputs[k]):null;
 const options=id=>all.map(r=>'<option value="'+r.id+'" '+(id===r.id?'selected':'')+'>#'+r.id+' · '+missions[r.mission].name+' · '+esc(runLabel(r,run(r.reference)))+'</option>').join('');
 shell(header()+'<main class="page"><div class="eyebrow">Research archive</div><h1>Field notebook</h1><p class="lead">Predictions, observations and measurements saved in this browser.</p><div class="panel">'+(all.length?'<div class="actions">'+btn('Export CSV','export','primary')+'</div><div class="bookform">'+[['A',a],['B',b]].map(([s,r])=>'<label>Run '+s+'<select data-book="'+s+'">'+options(r.id)+'</select></label>').join('')+'<label>Outcome<select data-book="metric">'+selectMetric(bookMetric)+'</select></label></div>'+comparison(bookMetric,a.output[bookMetric],b.output[bookMetric])+responsePlot(bookMetric,variable,group)+all.slice().reverse().map(r=>'<details class="bookrun"><summary>#'+r.id+' · '+missions[r.mission].name+' · '+esc(runLabel(r,run(r.reference)))+'</summary><p><b>Prediction</b> '+esc(r.pred)+'</p><p><b>Observation</b> '+esc(r.obs)+'</p>'+(r.conclusion?'<p><b>Conclusion</b> '+esc(r.conclusion)+'</p>':'')+'<p>'+Object.keys(params).map(k=>params[k][0]+' '+r.inputs[k]+' '+params[k][1]).join(' · ')+'</p>'+(r.evidence?.length?'<ul>'+r.evidence.map(x=>'<li>'+evidenceText(r.mission,x)+'</li>').join('')+'</ul>':'')+Object.keys(metrics).map(k=>'<p>'+metrics[k][0]+' · '+valueText(k,r.output[k])+'</p>').join('')+'</details>').join(''):'<p class="empty">Record a baseline in any mission to start your notebook.</p>'+link('Choose a mission','missions','primary'))+'</div></main>'+foot())}
function render(){closeLesson?.();closeLesson=null;scene?.destroy();scene=null;let [page,n]=location.hash.slice(1).split('/');route=page||'home';idx=Math.min(4,Math.max(0,(parseInt(n)||1)-1));if(route==='expedition')closeLesson=openLesson(app,idx,book,save,path=>{bookMetric=book.metric??bookMetric;go(path)},header);else ({home,hub,missions:expeditions,research,lab,book:notebook,discovery:discover}[route]||home)();window.scrollTo(0,0);document.title=(['lab','expedition'].includes(route)?mission().name+' · ':'')+'ABYSSAL LAB';}
function soundToggle(){try{if(sound){sound.close();sound=null}else{sound=new (window.AudioContext||window.webkitAudioContext)();const o=sound.createOscillator(),g=sound.createGain();o.frequency.value=53;g.gain.value=.028;o.connect(g);g.connect(sound.destination);o.start();sound.resume()}home()}catch{announce('Audio unavailable on this device.')}}
function useSection(){
 scene.view('section');
 app.querySelectorAll('[data-act^="view:"]').forEach(el=>el.classList.toggle('on',el.dataset.act==='view:section'));
}
function keepRailPosition(){
 const rail=app.querySelector('.railbody'),top=rail.scrollTop;
 refreshRail();rail.scrollTop=top;
}
function placeInstrument(x,z){
 const d=draft();
 if(d.step!==2&&!(idx===2&&d.step===1))return;
 const clamp=(value,lo,hi,step)=>Math.max(lo,Math.min(hi,Math.round(value/step)*step));
 if(idx===0)d.stations.meter=clamp(x,-650,650,25);
 if(idx===1){
   if(Math.abs(x-d.stations.a)<Math.abs(x-d.stations.b))d.stations.a=clamp(x,100,1000,50);
   else d.stations.b=clamp(x,1100,2350,50);
   d.evidence=[];
 }
 if(idx===2){
   if(d.step!==1)return;
   d.inputs.distance=clamp(x,500,3000,250);
 }
 if(idx===3)d.stations.profile=clamp(z,50,170,1);
 if(idx<4)keepRailPosition();
}
app.addEventListener('input',e=>{
 const key=e.target.dataset.station;
 if(!key)return;
 const d=draft(),value=Number(e.target.value);
 if(key==='pick'){
   d.pick=value;
   const cursor=app.querySelector('.trace-cursor');
   const x=16+228*(value-Number(e.target.min))/(Number(e.target.max)-Number(e.target.min));
   cursor.setAttribute('d','M'+x+' 9v74');cursor.removeAttribute('hidden');
 } else {
   d.stations[key]=value;
   if(idx===1){d.evidence=[];app.querySelector('.samples').replaceChildren();app.querySelector('[data-act="observe"]').disabled=true}
 }
 e.target.parentElement.querySelector('output').textContent=value+' '+(key==='pick'?'s':'m');
 save();
});
app.addEventListener('input',e=>{const f=e.target.dataset.field;if(f){draft()[f]=e.target.value;save()}});
app.addEventListener('change',e=>{const k=e.target.dataset.book;if(!k)return;if(k==='A')bookA=+e.target.value;else if(k==='B')bookB=+e.target.value;else {bookMetric=e.target.value;book.metric=bookMetric;save()}notebook()});
app.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const [act,arg,val]=el.dataset.act.split(':');if(act==='go')return go(arg);if(act==='sound')return soundToggle();if(act==='notes'){location.href='./model.html';return}if(act==='export')return exportCSV(book);
 const d=draft();if(act==='fold'){const closed=app.querySelector('.rail').classList.toggle('fold');el.setAttribute('aria-expanded',String(!closed));el.lastElementChild.textContent=closed?'⌄':'⌃';return}
 if(act==='view'){scene.view(arg);app.querySelectorAll('[data-act^="view:"]').forEach(x=>x.classList.toggle('on',x===el));return}
 if(act==='zoom'){scene.zoom(+arg);return}if(act==='flow'||act==='layer'){el.setAttribute('aria-pressed',String(act==='flow'?scene.flow():scene.layers()));return}
 if(act==='repeat'){delete book.drafts[idx];save();go('lab/'+(idx+1));return}
 if(act==='baseline'){if(!d.pred.trim()||(idx===2&&!(+d.estimate>0)))return announce('Enter your prediction'+(idx===2?' and a positive arrival estimate.':'.'));d.reference=record(d,true);if(idx===4)run(d.reference).evidence=[sampleEvidence(4,d.inputs,d.stations,0,null,d.metric)];d.step=1;if(idx===2)useSection()}
 if(act==='adjust'){let [,,lo,hi,inc]=params[arg];d.inputs[arg]=Math.max(lo,Math.min(hi,+(d.inputs[arg]+inc*Number(val)).toFixed(3)));const top=app.querySelector('.railbody').scrollTop;refreshRail();app.querySelector('.railbody').scrollTop=top;const same=app.querySelector('[data-act="'+el.dataset.act+'"]');same?.focus({preventScroll:true});return}
 if(act==='launch'){const A=run(d.reference),count=Object.keys(params).filter(k=>A.inputs[k]!==d.inputs[k]).length;if(!count||idx===4&&count!==1)return announce('Change '+(idx===4?'exactly one input.':'at least one input.'));if(idx===4){
   const variable=Object.keys(params).find(k=>A.inputs[k]!==d.inputs[k]);
   if(d.variable&&variable!==d.variable)return announce('Continue varying '+params[d.variable][0].toLowerCase()+'.');
   if(series(d).some(r=>r.inputs[variable]===d.inputs[variable]))return announce('Choose a setting that you have not sampled yet.');
   d.variable=variable;
 }
 d.step=2;d.evidence=[];d.pick=null;d.obs='';d.paused=false;scene.reset();scene.play(true);
 if(idx<4)useSection();}
 if(act==='pause'){d.paused=!d.paused;scene.play(!d.paused)}
 if(act==='advance'){scene.seek(advanceTime(idx,d));d.paused=true;scene.play(false);keepRailPosition();return}
 if(act==='replay'){scene.reset();d.evidence=[];d.pick=null;d.paused=false;scene.play(true);keepRailPosition();return}
 if(act==='measure'){
   if(d.step!==2)return announce('Launch a trial before recording evidence.');
   const sample=sampleEvidence(idx,d.inputs,d.stations,scene.now(),d.pick,d.metric);
   if(!sample)return announce(idx===2?'After the pulse centre passes, place the trace cursor on the deepest point.':'Wait for the same phase to reach both probes.');
   if(!d.evidence.some(x=>JSON.stringify(x)===JSON.stringify(sample)))d.evidence.push(sample);
   keepRailPosition();return;
 }
 if(act==='observe'){
   if(!evidenceReady(d))return announce('Collect the required instrument evidence.');
   if(!d.obs.trim())return announce('Record an observation before comparing.');
   d.trial=record(d,false);d.trials.push(d.trial);bookMetric=d.metric;book.metric=d.metric;bookA=d.reference;bookB=d.trial;
   d.step=idx===4&&d.trials.length<2?1:3;
   if(d.step===1)announce('Trial saved. Change the same parameter and sample again.');
   scene.play(false);
 }
 if(act==='explain')d.step=4;
 if(act==='complete'){if(d.step!==4||!evidenceReady(d)||(idx===4&&d.trials.length<2))return announce('Finish collecting the required evidence.');if(!d.explain.trim())return announce('Add a conclusion supported by the measurements.');if(idx===4&&series(d).filter(r=>d.explain.includes('#'+r.id+' ')||new RegExp('#'+r.id+'(?![0-9])').test(d.explain)).length<2)return announce('Cite two run numbers as #1, #2, and so on, using your own run numbers.');run(d.trial).conclusion=d.explain;d.step=5;if(!book.completed.includes(idx))book.completed.push(idx);save();go('discovery/'+(idx+1));return}
 refreshRail();
});
window.addEventListener('hashchange',render);render();
