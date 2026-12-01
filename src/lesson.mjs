import {discoveries,nextDiscovery,discoveryGap,discoveryLifetime,progressLabel} from './discoveries.mjs?v=field-discovery';
import {playNarration,playScan,stopNarration} from './ocean-audio.mjs?v=music-forward';
import {voiceKey} from './voice-lines.mjs';
import {fieldKind,bounds,across,below,handles,controlsHtml,controlValue,fieldControls,formatControl,updateControl,seedFish,spawnWildlife,wildlifePosition} from './field-play.mjs?v=field-discovery';
import {lessons} from './lesson-data.mjs?v=midnight-reef';
import {drawField} from './lesson-scene.mjs?v=field-discovery';
import {defaults,model,interfaceDepth} from './physics.mjs';
import {initialStations,verticalFlow,profileAt,pairedProbes,trace,sampleEvidence} from './instruments.mjs';
import {esc,responsePlot} from './notebook.mjs?v=fresh-start';
import {params} from './missions.mjs?v=fieldwork';

const stages=['Discover','Predict','Investigate','Understand','Challenge','Complete'];
const baseMetric=['lift','c','arrival','ri','lift'];
const fresh=i=>({stage:0,demo:false,separated:i!==1,time:0,active:false,pred:null,inputs:{...defaults},stations:initialStations(),samples:[],runs:[],metric:baseMetric[i],variable:i===4?'tide':null,placed:false,adjusted:false});
const makeButton=(label,action,style='lesson-action',extra='')=>'<button type="button" class="'+style+'" data-lesson="'+action+'" '+extra+'>'+label+'</button>';
const signed=value=>(value>=0?'+':'')+value.toFixed(3);

export function openLesson(app,i,book,save,go,header){
  const info=lessons[i];
  book.lessons??={};
  let state=book.lessons[i]??=fresh(i);
  // A partially watched animation may be replayed after a navigation or reload.
  state.active=false;
  state.direction??=1;state.rate??=1;state.view??={currents:true,layers:true,tracers:true};state.view.labels??=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rate=reduced?1000:390;
  let frame=0,previous=0,lastPaint=0,drag=null,encounter=null,encounterUntil=0,nextEncounter=performance.now()+discoveryGap;
  const sightings=book.sightings??=[];
  let narrator=book.narrator??true;
  const schools=seedFish();
  let lastDiscovery,lastWildX=null,lastNarrated='';
  const current=()=>model(state.inputs);
  const resolveRun=(p,evidence)=>({inputs:{...p},output:model(p),evidence});
  const choiceText=()=>state.pred===null?'':'Prediction saved. Check it against what you observe.';
  const record=(measurement)=>state.samples.push(measurement);

  function investigation(){
    const p=state.inputs,m=current(),samples=state.samples;
    if(i===0){
      if(!state.adjusted)return ['Drag the ridge or move the current slider. Watch the arrows rise and fall over the seabed.','',null];
      const uphill=samples.find(x=>x.w>0),downhill=samples.find(x=>x.w<0);
      if(!uphill||!downhill)return ['Drag the current meter to '+(!uphill?'the slope where the arrows point upward':'the opposite slope where the arrows point downward')+'. Take a sample there.','Sample current meter','meter'];
      return ['The two sides gave '+signed(uphill.w)+' and '+signed(downhill.w)+' m/s. Positive means up and negative means down.','Explain the evidence','findings'];
    }
    if(i===1){
      if(!state.adjusted)return ['Change density difference or drag the boundary between the layers. Look for a change in the wave.','',null];
      if(!state.placed)return ['Drag a probe to a new position or move one using its slider. The two probes time the same feature as it passes.','',null];
      if(state.active)return ['Follow the bright dot as it crosses both probes.','',null];
      if(!samples.length)return ['Send a wave past both probes.','Send a wave past the probes','run'];
      const x=samples[0];
      return ['The probes were '+x.distance+' m apart. The wave took '+x.delay+' model seconds to travel between them.','Explain the evidence','findings'];
    }
    if(i===2){
      if(!state.placed)return ['Drag the receiver to a different distance. Change the dip size if you want to see how it affects the wave.','',null];
      if(!state.arrivalGuess)return ['The pulse travels at about one metre each model second. Estimate how many model seconds it will take to reach the receiver '+p.distance+' metres away.','',null];
      if(state.active)return ['Track the bright marker at the centre of the dip until it reaches the receiver.','',null];
      if(state.time<m.arrival)return ['Start the pulse. You can use playback speed to watch it more closely or reach the receiver faster.','Send the wave','run'];
      if(!samples.length)return ['Move the trace cursor to the deepest point. That’s when the centre of the dip passed.','',null];
      return ['You marked '+samples[0].time+' model seconds. Your prediction was '+state.arrivalGuess+'.','Explain the evidence','findings'];
    }
    if(i===3){
      if(!state.adjusted)return ['Change either current speed. Try to make the layers slide past one another fast enough to see orange curls.','',null];
      const inside=samples.some(a=>a.ri!==null),outside=samples.some(a=>a.ri===null);
      if(!inside||!outside)return ['Drag the sampler '+(!inside?'onto the boundary':'farther into either layer')+' and record a sample. The position slider works too.','Sample water','water'];
      return ['Compare the two sampling depths. The model measures shear in the narrow transition. The curls illustrate where instability is possible.','Explain the evidence','findings'];
    }
    if(!state.variable)return ['Choose what to investigate. You’ll change just one setting and use the same instrument each time.','',null];
    if(state.runs.length>=3)return ['Compare the three results. Look for a consistent change as the setting gets larger.','Explain the evidence','findings'];
    if(!state.runs.some(run=>run.inputs[state.variable]===p[state.variable]))return ['Record this setting at the survey station. You have '+state.runs.length+' of three runs.','Record survey run','survey'];
    return ['Move the slider to a setting you have not sampled. Leave everything else fixed.','',null];
  }

  function result(){
    if(i===0)return 'The meter read '+state.samples.map(x=>signed(x.w)+' m/s at '+x.x+' m').join(' and ')+'.';
    if(i===1)return 'Your probe estimate was '+state.samples[0].speed.toFixed(3)+' m/s. The model’s theoretical speed was '+current().c.toFixed(3)+' m/s.';
    if(i===2)return 'Your pick was '+state.samples[0].time+' s. It was '+Math.abs(state.samples[0].time-state.arrivalGuess)+' s from your prediction and '+Math.round(Math.abs(state.samples[0].time-current().arrival))+' s from the modelled centre passage.';
    if(i===3)return 'Your sample at the boundary gave Ri = '+state.samples.find(x=>x.ri!==null).ri.toFixed(3)+'. The sample farther down was outside the transition, where this model does not evaluate Ri.';
    return params[state.variable][0]+' changed from '+Math.min(...state.runs.map(x=>x.inputs[state.variable]))+' to '+Math.max(...state.runs.map(x=>x.inputs[state.variable]))+' '+params[state.variable][1]+'. Your three runs are shown in order of the varied setting.';
  }

  function choices(items,prefix,selected=null){
    return '<div class="lesson-choices">'+items.map((item,j)=>makeButton(esc(item),prefix+':'+j,'lesson-choice',selected===j?'aria-pressed="true"':'')).join('')+'</div>';
  }
  function guide(){
    const section=state.stage;
    if(section===0){
      if(!state.demo)return [info.intro,info.demo,makeButton(info.demoAction,'demo')];
      const demoControls=i===1?makeButton(state.separated?'Mix water':'Separate the layers','mix','lesson-choice'):i===3?makeButton(state.inputs.shear>.5?'Reset the currents':'Speed up the lower layer','demo-shear','lesson-choice'):i===2?makeButton('Replay practice pulse','demo','lesson-choice'):'';
      return [info.demoResult,'',demoControls+(i!==3||state.demoShearSeen?makeButton('Make a prediction','next'):'')];
    }
    if(section===1)return [info.prediction,state.pred===null?'':choiceText(),
      choices(info.choices,'predict',state.pred)+(state.pred===null?'':makeButton('Try it in the ocean','begin'))];
    if(section===2){
      if(state.sandbox)return ['Try another setting and watch what changes. Use the instruments or inspect any creature that drifts into view.',state.tip||'',
        (i===1||i===2?makeButton('Send another wave','run','lesson-choice'):'')+
        (i===0?makeButton('Sample current meter','meter','lesson-choice'):i===3?makeButton('Sample water','water','lesson-choice'):'')+
        makeButton('Back to expeditions','missions')];
      const [text,label,action]=investigation();
      let controls=action?makeButton(label,action):'';
      if(i===2&&state.placed&&!state.arrivalGuess)controls='<label class="field-guess">Arrival estimate (model seconds)<input aria-label="Arrival estimate" data-guess type="number" min="1" inputmode="numeric" placeholder="Enter an estimate"></label>'+makeButton('Save arrival estimate','guess');
      if(i===2&&state.time>=current().arrival&&!state.active&&!state.samples.length)controls=tracePicker()+makeButton('Replay pulse','run','lesson-choice');
      if(i===4&&!state.variable)controls=choices(['Tidal current → upward push','Density difference → wave speed'],'survey-type');
      return [text,state.tip||'',controls];
    }
    if(section===3)return [info.explanation,result(),makeButton('Try the knowledge challenge','next')];
    if(section===4){
      if(i===4)return ['Read your plot from the smallest setting to the largest. What happened to the response you measured?',state.wrong?'Check the three points again. Compare the left and right endpoints.':'',choices(['It rose','It fell','It did not change'],'challenge')];
      return [info.challenge,state.wrong?info.hint+' Try again.':'',choices(info.challengeChoices,'challenge')];
    }
    return ['Expedition complete. '+info.term+' is now in your field notes.',result(),makeButton(i<4?'Next expedition':'Back to expeditions','next-mission')+makeButton('Field notebook','notebook','lesson-choice')+makeButton('Replay expedition','restart','lesson-choice')+makeButton('Keep exploring','sandbox','lesson-choice')];
  }
  function tracePicker(){
    const values=trace(state.inputs),first=values[0].time,last=values.at(-1).time;
    const x=t=>16+256*(t-first)/(last-first);
    const points=values.map(v=>x(v.time)+','+(10+52*v.displacement/state.inputs.amplitude));
    const position=state.pick??first;
    return '<figure class="lesson-trace"><svg viewBox="0 0 285 75" role="img" aria-label="Recorded depth trace. Model time increases from left to right."><path d="M16 6v59h256" fill="none" stroke="#709da5"/><polyline points="'+points.join(' ')+'" fill="none" stroke="#ffce8f" stroke-width="2"/><path class="trace-hair" d="M'+x(position)+' 8v56" stroke="#fff"/></svg><figcaption>Deeper points appear lower.</figcaption></figure><label class="field-slider"><span>Trace cursor</span><output>'+position+' s</output><input type="range" data-trace aria-label="Trace cursor" min="'+first+'" max="'+last+'" step="10" value="'+position+'"></label>'+makeButton('Record arrival','pick');
  }

  function renderHandles(){
    const layer=app.querySelector('.lesson-equipment');
    const wanted=handles(i,state);
    if(layer.children.length!==wanted.length||wanted.some((item,j)=>layer.children[j]?.dataset.drag!==item.key)){
      layer.replaceChildren(...wanted.map(item=>{
        const target=document.createElement('button');
        target.type='button';target.className='lesson-pin field-handle';
        target.dataset.drag=item.key;target.textContent=item.label;
        target.setAttribute('aria-label',item.label+(item.key==='survey'?'':' · drag or use slider'));
        return target;
      }));
    }
    const kind=fieldKind(i,state);
    wanted.forEach(({key,x,z},j)=>{
      const node=layer.children[j];
      node.style.left=Math.max(12,Math.min(86,across(x,kind)))+'%';
      node.style.top=below(z)+'%';
      node.classList.toggle('targeted',key===drag?.key);
    });
  }

  function controlPanel(){
    const list=fieldControls(i,state).join(',');
    const controls=app.querySelector('.field-controls');
    if(controls.dataset.keys===list)return;
    controls.dataset.keys=list;
    controls.innerHTML=controlsHtml(i,state);
    app.querySelector('.field-tools').hidden=!list;
  }

  function resetTrial(key){
    if(key==='rate')return;
    state.tip='';
    if(['meter','profile'].includes(key))return;
    if(['a','b','distance'].includes(key))state.placed=true;
    if(!['a','b','distance'].includes(key))state.adjusted=true;
    if(i!==4){
      state.samples=[];state.time=0;state.active=false;state.pick=null;
      if(i===2)state.arrivalGuess=null;
    }
  }

  function changeControl(key,value){
    if(!updateControl(state,key,value))return;
    resetTrial(key);
    const slider=app.querySelector('[data-control="'+key+'"]');
    if(slider){slider.value=controlValue(state,key);slider.parentElement.querySelector('output').textContent=formatControl(key,controlValue(state,key));}
    if(key==='fast'||key==='slow'){
      const other=key==='fast'?'slow':'fast';
      const peer=app.querySelector('[data-control="'+other+'"]');
      peer.parentElement.querySelector('output').textContent=formatControl(other,controlValue(state,other));
    }
  }
  function speak(prompt,repeat=false){
    if(!narrator)return;
    const key=voiceKey(i,state,prompt);
    if(lastNarrated===key&&!repeat)return;
    lastNarrated=key;
    audioStatus.textContent='';
    playNarration(key,{repeat}).catch(error=>{
      if(!app.contains(canvas))return;
      lastNarrated='';
      audioStatus.textContent=error.name==='NotAllowedError'?'Tap Play voice to start narration.':'Narration couldn’t start. Tap Play voice to retry.';
    });
  }
  function refresh(announce=false){
    const [prompt,detail,actions]=guide();
    app.querySelector('.lesson-prompt').textContent=prompt;
    app.querySelector('.lesson-detail').textContent=detail;
    app.querySelector('.lesson-actions').innerHTML=actions;
    app.querySelector('.expedition').classList.toggle('has-chart',i===2&&state.stage===2&&state.time>=current().arrival||i===4&&state.runs.length>=3);
    app.querySelector('.lesson-stage').textContent=stages[state.stage];
    app.querySelector('.lesson-progress').value=state.stage+1;
    renderHandles();controlPanel();
    const plot=app.querySelector('.lesson-results');
    plot.innerHTML=i===4&&state.runs.length>=3?responsePlot(state.metric,state.variable,state.runs.map((run,j)=>({...run,id:j+1}))):'';
    if(announce){
      const promptHeading=app.querySelector('.lesson-prompt');
      promptHeading.focus({preventScroll:true});
      if(matchMedia('(max-width: 760px)').matches&&window.scrollY>50)window.scrollTo(0,50);
    }
    save();
    speak(prompt);
  }
  function archive(){
    if(state.archived)return;
    const records=i===4?state.runs:[resolveRun(defaults,[]),resolveRun(state.inputs,state.samples)];
    let id=(book.runs.at(-1)?.id??0)+1,reference=id;
    records.forEach(({inputs,output,evidence},j)=>{
      const direction=[['increase','decrease','stay similar'],['decrease','increase','stay similar'],['decrease','stay similar','increase'],['decrease','increase','stay similar']][i]?.[state.pred]??'not assessed';
      book.runs.push({id:id++,mission:i,date:new Date().toISOString(),baseline:j===0,reference:j===0?null:reference,
        inputs,output,evidence,metric:state.metric,pred:info.choices[state.pred],direction,estimate:state.arrivalGuess??'',
        obs:j===0?'Guided expedition baseline':result(),conclusion:j===records.length-1?info.explanation:''});
    });
    book.metric=state.metric;state.archived=true;
  }

  function click(e){
    const button=e.target.closest('[data-lesson]');
    if(!button)return;
    const [action,arg]=button.dataset.lesson.split(':');
    const n=Number(arg);
    state.tip='';
    if(action==='speak'){
      narrator=!narrator;book.narrator=narrator;
      button.textContent=narrator?'Narration on':'Narration off';
      button.setAttribute('aria-pressed',String(narrator));
      audioStatus.textContent='';app.querySelector('[data-lesson="voice-replay"]').hidden=!narrator;
      if(!narrator)stopNarration();else lastNarrated='';
      refresh();return;
    }
    if(action==='voice-replay'){audioStatus.textContent='';speak(app.querySelector('.lesson-prompt').textContent,true);return}
    if(action==='demo'){state.demo=true;state.separated=true;state.time=0;state.active=i===2}
    if(action==='mix')state.separated=!state.separated;
    if(action==='demo-shear'){state.inputs.shear=state.inputs.shear>.5?defaults.shear:.85;state.demoShearSeen=true};
    if(action==='next'){state.stage++;state.active=false;}
    if(action==='predict')state.pred=n;
    if(action==='begin'){state.stage=2;state.inputs={...defaults};state.separated=i!==4;state.time=0;state.active=false;if(i===4)state.variable=null}
    if(action==='meter'){
      const x=state.stations.meter,w=verticalFlow(x,{...state.inputs,tide:state.direction*state.inputs.tide});
      state.samples=state.samples.filter(a=>Math.sign(a.w)!==Math.sign(w));record({x,w,direction:state.direction});
      state.tip='Meter reading '+signed(w)+' m/s at '+x+' m.';
    }
    if(action==='guess'){
      const estimate=Number(app.querySelector('[data-guess]').value);
      if(!Number.isFinite(estimate)||estimate<=0){state.tip='Enter a positive time in model seconds.';refresh();return}
      state.arrivalGuess=Math.round(estimate);
    }
    if(action==='run'){state.time=0;state.active=true;state.samples=[];state.pick=null;}
    if(action==='pick'){
      const sample=sampleEvidence(2,state.inputs,state.stations,state.time,state.pick,'arrival');
      if(sample)record(sample);else state.tip='Follow the curve down, then back up. Move the cursor to the bottom of the dip.';
    }
    if(action==='water'){
      const at=state.stations.profile,data=profileAt(at,state.inputs);
      state.samples=state.samples.filter(a=>(a.ri===null)!==(data.ri===null));
      record({depth:at,...data});
      state.tip='At '+at+' m, the current is '+data.velocity.toFixed(2)+' m/s. '+(data.ri===null?'Outside the transition.':'Inside the transition.');
    }
    if(action==='survey-type'){state.variable=n?'contrast':'tide';state.metric=n?'c':'lift';state.separated=!!n}
    if(action==='survey'&&state.runs.length<3&&!state.runs.some(run=>run.inputs[state.variable]===state.inputs[state.variable])){
      const evidence=sampleEvidence(4,state.inputs,state.stations,0,null,state.metric);state.runs.push(resolveRun(state.inputs,[evidence]));
    }
    if(action==='findings'){state.stage=3;state.active=false}
    if(action==='challenge'){
      let answer=info.challengeAnswer;
      if(i===4){
        const sorted=[...state.runs].sort((a,b)=>a.inputs[state.variable]-b.inputs[state.variable]);
        const delta=sorted.at(-1).output[state.metric]-sorted[0].output[state.metric];
        answer=delta>0?0:delta<0?1:2;
      }
      state.wrong=n!==answer;
      if(!state.wrong){state.stage=5;archive()}
    }
    if(action==='next-mission')return go(i<4?'expedition/'+(i+2):'missions');
    if(action==='missions')return go('missions');
    if(action==='overlay'){
      state.view[arg]=!state.view[arg];
      button.setAttribute('aria-pressed',String(state.view[arg]));save();return;
    }
    if(action==='inspect'&&encounter!==null){
      const index=encounter.species;
      const item=discoveries[index];
      clearEncounter(performance.now());
      playScan(index%10).catch(()=>{audioStatus.textContent='The scan sound couldn’t play.'});
      if(!sightings.includes(item.name))sightings.push(item.name);
      const card=app.querySelector('.wild-card');
      card.textContent='Discovered '+item.name+' · '+item.note;
      app.querySelector('.field-discovery-progress').textContent=progressLabel(sightings);
      if(e.detail===0)card.focus({preventScroll:true});
      save();return;
    }
    if(action==='sandbox'){state.sandbox=true;state.stage=2;state.active=false;state.archived=true}
    if(action==='notebook')return go('book');
    if(action==='restart'){state=book.lessons[i]=fresh(i);state.direction=1;state.rate=1;state.view={currents:true,layers:true,tracers:true,labels:true};previous=0}
    refresh(!['predict','mix','demo-shear','guess','restart'].includes(action));
  }
  if(!state.gameplay&&state.stage===2&&!state.sandbox){
    state.samples=[];state.adjusted=false;state.placed=false;state.time=0;state.arrivalGuess=null;state.inputs={...defaults};
  }
  state.gameplay=true;
  app.innerHTML='<div class="shell">'+header()+'<main class="expedition expedition-'+i+'"><section class="expedition-scene" aria-label="Underwater field view"><div class="expedition-heading"><p>'+info.location+'</p><h1>'+info.title+'</h1></div><canvas aria-label="Animated schematic of the ocean experiment"></canvas><div class="lesson-equipment"></div><button class="wild-signal" data-lesson="inspect" hidden></button><div class="expedition-instrument"><span>Model + illustrated habitat</span><output class="lesson-clock"></output></div></section><aside class="nereus"><div class="nereus-top"><div class="nereus-avatar" aria-hidden="true">N</div><div><b>NEREUS</b><span class="lesson-stage"></span></div><button class="tool narration" data-lesson="speak" aria-pressed="'+narrator+'">Narration '+(narrator?'on':'off')+'</button></div><progress class="lesson-progress" aria-label="Expedition progress" max="6"></progress><div class="nereus-body"><div class="voice-controls"><button data-lesson="voice-replay" class="tool" '+(narrator?'':'hidden')+'>Play voice</button><span class="lesson-audio-status" role="status"></span></div><p class="field-discovery-progress">'+progressLabel(sightings)+'</p><p class="wild-card" role="status" tabindex="-1"></p><h2 class="lesson-prompt" tabindex="-1"></h2><p class="lesson-detail" role="status"></p><div class="lesson-results"></div><div class="lesson-actions"></div><fieldset class="field-tools" hidden><legend>Ocean controls</legend><div class="field-controls"></div><div class="field-toggles">'+Object.entries(state.view).map(([key,val])=>makeButton(key.charAt(0).toUpperCase()+key.slice(1),'overlay:'+key,'tool','aria-pressed="'+val+'"')).join('')+'</div></fieldset></div></aside></main></div>';
  const canvas=app.querySelector('.expedition canvas'),clock=app.querySelector('.lesson-clock');
  const field=app.querySelector('.expedition-scene'), wildlife=app.querySelector('.wild-signal');
  const audioStatus=app.querySelector('.lesson-audio-status');
  function clearEncounter(now){
    encounter=null;wildlife.hidden=true;nextEncounter=now+discoveryGap;
  }
  function input(e){
    const key=e.target.dataset.control;
    if(key){changeControl(key,Number(e.target.value));return}
    if(!e.target.hasAttribute('data-trace'))return;
    state.pick=Number(e.target.value);
    const x=16+256*(state.pick-Number(e.target.min))/(Number(e.target.max)-Number(e.target.min));
    app.querySelector('.trace-hair').setAttribute('d','M'+x+' 8v56');
    e.target.parentElement.querySelector('output').textContent=state.pick+' s';
  }
  function keyboard(e){
    const key=e.target.dataset.drag;
    if(key==='survey'){if(e.key==='Enter'||e.key===' '){e.preventDefault();app.querySelector('[data-lesson="survey"]')?.click()}return}
    if((e.key==='Enter'||e.key===' ')&&key){e.preventDefault();app.querySelector('[data-control="'+key+'"]')?.focus();}
  }
  function startDrag(e){
    const target=e.target.closest('[data-drag]');
    if(!target||e.button!==0)return;
    e.preventDefault();const key=target.dataset.drag;
    if(key==='survey'){app.querySelector('[data-lesson="survey"]')?.click();return}
    drag={key,start:e.clientY,value:controlValue(state,key)};
    field.setPointerCapture(e.pointerId);
  }
  function moveDrag(e){
    if(!drag)return;
    const r=canvas.getBoundingClientRect(),[left,right]=bounds(fieldKind(i,state));
    const x=left+(e.clientX-r.left)/r.width*(right-left);
    const z=((e.clientY-r.top)/r.height*100-12)/.1925;
    const key=drag.key;
    const value=key==='ridge'?drag.value+(drag.start-e.clientY)/r.height*400/.77:key==='tide'?drag.value+(drag.start-e.clientY)/140:key==='upper'||key==='profile'?z:x;
    changeControl(key,value);
  }
  function stopDrag(){
    if(!drag)return;drag=null;refresh();
  }
  app.addEventListener('input',input);
  app.addEventListener('change',stopControl);
  function stopControl(e){if(e.target.dataset.control)refresh()}
  field.addEventListener('pointerdown',startDrag);
  field.addEventListener('pointermove',moveDrag);
  field.addEventListener('pointerup',stopDrag);
  field.addEventListener('pointercancel',stopDrag);
  field.addEventListener('keydown',keyboard);
  app.addEventListener('click',click);

  function render(now){
    frame=requestAnimationFrame(render);
    if(now-lastPaint<33)return;
    const elapsed=previous?Math.max(0,(now-previous)/1000):0;
    lastPaint=previous=now;
    if(state.active){
      const end=i===1?pairedProbes(state.stations.a,state.stations.b,state.inputs).second+2:current().arrival+35;
      state.time=Math.min(end,state.time+elapsed*rate*state.rate);
      if(state.time>=end){
        state.active=false;
        if(i===1){const evidence=sampleEvidence(1,state.inputs,state.stations,state.time,null,'c');if(evidence)record(evidence)}
        refresh();
      }
    }else if(state.demo&&(i===0||i===1&&!state.placed))state.time=(state.time+Math.min(.1,elapsed)*55)%2000;
    const text=i===2&&state.stage===2&&state.active?Math.max(0,Math.ceil((current().arrival-state.time)/(rate*state.rate)))+' s until passage':(i===1&&state.placed||i===2&&state.demo)?Math.round(state.time)+' model s':'';
    if(clock.textContent!==text)clock.textContent=text;
    if(encounter&&now>=encounterUntil&&document.activeElement!==wildlife)clearEncounter(now);
    if(!encounter&&now>=nextEncounter){
      const index=nextDiscovery(i,sightings,lastDiscovery);
      encounter=spawnWildlife(index,lastWildX,fieldKind(i,state),state.inputs.ridge);
      lastWildX=encounter.x;lastDiscovery=index;
      encounterUntil=now+discoveryLifetime;
      const item=discoveries[index];
      wildlife.style.setProperty('--wild-glow',item.color);
      wildlife.classList.toggle('benthic',item.benthic===true);
      wildlife.textContent='Inspect '+item.name;
      wildlife.hidden=false;
    }
    const seconds=reduced?0:now/1000;
    if(encounter){
      const {x,y}=wildlifePosition(encounter,seconds);
      wildlife.style.left=Math.max(23,Math.min(77,x*100))+'%';
      wildlife.style.top=y*100+'%';
    }
    drawField(canvas,state,i,seconds,encounter,schools);
    renderHandles();
  }
  refresh();frame=requestAnimationFrame(render);
  return ()=>{cancelAnimationFrame(frame);app.removeEventListener('click',click);app.removeEventListener('input',input);app.removeEventListener('change',stopControl);stopNarration()};
}
