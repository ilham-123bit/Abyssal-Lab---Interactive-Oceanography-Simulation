import {lessons} from './lesson-data.mjs?v=nereus-3';
import {drawField} from './lesson-scene.mjs?v=nereus-3';
import {defaults,model} from './physics.mjs';
import {initialStations,verticalFlow,profileAt,pairedProbes,trace,sampleEvidence} from './instruments.mjs';
import {displayDelta,esc,responsePlot,valueText} from './notebook.mjs?v=fieldwork';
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
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rate=reduced?1000:390;
  let frame=0,previous=0,lastPaint=0;
  let narrator=book.narrator??false;
  let nextText='',lastNarrated='';
  const current=()=>model(state.inputs);
  const resolveRun=(p,evidence)=>({inputs:{...p},output:model(p),evidence});
  const choiceText=()=>state.pred===info.answer?'That fits what you saw.':info.hint;
  const record=(measurement)=>state.samples.push(measurement);

  function investigation(){
    const p=state.inputs,m=current(),samples=state.samples;
    if(i===0){
      if(!state.adjusted)return ['Strengthen the tidal current. Watch the arrows on both sides of the ridge.','Increase the current','adjust'];
      if(samples.length===0)return ['Place the meter on the near slope. It measures how fast water is pushed upward.','Sample near slope','near'];
      if(samples.length===1)return ['Move the meter to the far slope. Check whether the water there moves upward or downward.','Sample far slope','far'];
      return ['The meter showed '+signed(samples[0].w)+' m/s on the near slope and '+signed(samples[1].w)+' m/s on the far slope. Positive means up. Negative means down.','Explain the evidence','findings'];
    }
    if(i===1){
      if(!state.adjusted)return ['Increase the density difference. The water stays in two layers.','Increase density difference','adjust'];
      if(!state.placed)return ['Place two wave probes. A probe detects the wave as it passes. Place one closer to the ridge and one farther away.','Place near and far probes','place'];
      if(state.active)return ['Follow the bright dot. It marks the same part of the wave moving past both stations.','',null];
      if(!samples.length)return ['Let the same part of the wave pass both probes. Their clocks give us the travel time.','Track the wave past both probes','run'];
      const x=samples[0];
      return ['The probes were '+x.distance+' m apart. The same feature took '+x.delay+' seconds to travel between them. That gives '+x.speed.toFixed(3)+' m/s.','Explain the evidence','findings'];
    }
    if(i===2){
      if(!state.placed)return ['Place the receiver farther downstream. Then you’ll estimate its arrival time from how far the wave has to travel.','Place the far receiver','place'];
      if(!state.arrivalGuess)return ['The pulse travels at about one metre each model second. For a receiver '+p.distance+' metres away, which estimate is closest?','',null];
      if(state.active)return ['Keep your eye on the dip as it approaches the receiver. The clock is accelerated.','',null];
      if(state.time<m.arrival)return ['Send the wave. Watch the dip reach the receiver to unlock its depth record.','Send the wave','run'];
      if(!samples.length)return ['Pick the deepest point on the receiver trace. That’s when the centre of the dip passed.','',null];
      return ['You marked '+samples[0].time+' model seconds. Your numeric prediction was '+state.arrivalGuess+' model seconds.','Explain the evidence','findings'];
    }
    if(i===3){
      if(!state.adjusted)return ['Speed up the lower layer. Watch for a change near the line between the layers.','Increase the speed difference','adjust'];
      if(!samples.length)return ['Take a sample at the boundary. The meter compares how fast the layers slide past one another.','Sample the boundary','inside'];
      if(samples.length===1)return ['Move down into the lower layer and compare with your first sample.','Sample the lower layer','outside'];
      return ['The water speeds differ between the boundary and the lower sample. The orange curls represent possible instability where the speeds change rapidly.','Explain the evidence','findings'];
    }
    if(!state.variable)return ['Choose what to investigate. You’ll change just one setting and use the same instrument each time.','',null];
    if(state.runs.length>=3)return ['Compare the three results. Look for a consistent change as you increase your chosen setting.','Explain the evidence','findings'];
    if(!state.runs.length||p[state.variable]!==state.runs.at(-1).inputs[state.variable])return ['Record this setting at the survey station. You have '+state.runs.length+' of three runs.','Record survey run','survey'];
    return ['Increase your chosen setting and leave everything else fixed.','Increase '+params[state.variable][0].toLowerCase(),'adjust'];
  }

  function result(){
    if(i===0)return 'With the stronger current, the meter read '+signed(state.samples[0].w)+' m/s on the near slope and '+signed(state.samples[1].w)+' m/s on the far slope.';
    if(i===1)return 'Your probe estimate was '+state.samples[0].speed.toFixed(3)+' m/s. The model’s theoretical speed was '+current().c.toFixed(3)+' m/s.';
    if(i===2)return 'Your pick was '+state.samples[0].time+' s. It was '+Math.abs(state.samples[0].time-state.arrivalGuess)+' s from your prediction and '+Math.round(Math.abs(state.samples[0].time-current().arrival))+' s from the modelled centre passage.';
    if(i===3)return 'Your sample at the boundary gave Ri = '+state.samples[0].ri.toFixed(3)+'. The sample farther down was outside the transition, where this model does not evaluate Ri.';
    return params[state.variable][0]+' changed from '+state.runs[0].inputs[state.variable]+' to '+state.runs[2].inputs[state.variable]+' '+params[state.variable][1]+'. Your measured response changed by '+valueText(state.metric,displayDelta(state.metric,state.runs[0].output[state.metric],state.runs[2].output[state.metric]))+'.';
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
      const [text,label,action]=investigation();
      let controls=action?makeButton(label,action):'';
      if(i===2&&state.placed&&!state.arrivalGuess)controls=choices([500,1900,4500].map(t=>t+' model seconds'),'guess');
      if(i===2&&state.time>=current().arrival&&!state.active&&!state.samples.length)controls=traceChoices()+makeButton('Replay pulse','run','lesson-choice');
      if(i===4&&!state.variable)controls=choices(['Tidal current → upward push','Density difference → wave speed'],'survey-type');
      return [text,state.tip||'',controls];
    }
    if(section===3)return [info.explanation,result(),makeButton('Try the knowledge challenge','next')];
    if(section===4)return [info.challenge,state.wrong?'Take another look. '+info.explanation:'',choices(info.challengeChoices,'challenge')];
    return ['Expedition complete. '+info.term+' is now in your field notes.',result(),makeButton(i<4?'Next expedition':'Back to expeditions','next-mission')+makeButton('Field notebook','notebook','lesson-choice')+makeButton('Replay expedition','restart','lesson-choice')];
  }
  function traceChoices(){
    const m=current();
    const good=Math.round(m.arrival/10)*10;
    const candidates=[good-360,good,good+330];
    const values=trace(state.inputs);
    const candidateSummary=candidates.map(t=>t+' seconds: '+values.find(v=>v.time===t).displacement.toFixed(1)+' metres down').join(', ');
    const first=values[0].time,last=values.at(-1).time;
    const x=t=>16+256*(t-first)/(last-first);
    const points=values.map(v=>x(v.time)+','+(10+52*v.displacement/state.inputs.amplitude));
    return '<figure class="lesson-trace"><svg viewBox="0 0 285 75" role="img" aria-label="Recorded depth trace. '+candidateSummary+'."><path d="M16 6v59h256" fill="none" stroke="#709da5"/><polyline points="'+points.join(' ')+'" fill="none" stroke="#ffce8f" stroke-width="2"/>'+candidates.map(t=>'<path d="M'+x(t)+' 8v56" stroke="#aabbbd" stroke-dasharray="3 2"/>').join('')+'</svg><figcaption>Model time runs left to right. Deeper points appear lower.</figcaption></figure>'+choices(candidates.map(t=>t+' s'),'pick');
  }

  function fieldPins(){
    if(!state.demo)return '';
    if(i===0&&state.stage===2&&state.adjusted&&state.samples.length<2)return '<div class="lesson-pins">'+(state.samples.length?'<span class="lesson-pin near">Near slope sampled</span>'+makeButton('Far slope','far','lesson-pin far'):makeButton('Near slope','near','lesson-pin near')+'<span class="lesson-pin far">Far slope</span>')+'</div>';
    if(i===1&&state.stage===2&&state.adjusted&&!state.placed)return '<div class="lesson-pins">'+makeButton('Deploy probes','place','lesson-pin probe-b')+'</div>';
    if(i===2&&state.stage===2&&!state.placed)return '<div class="lesson-pins">'+makeButton('Far receiver site','place','lesson-pin receiver-pin')+'</div>';
    if(i===1&&state.placed)return '<div class="lesson-pins"><span class="lesson-pin probe-a">Probe A</span><span class="lesson-pin probe-b">Probe B</span></div>';
    if(i===2&&state.placed)return '<div class="lesson-pins"><span class="lesson-pin receiver-pin">Receiver</span></div>';
    if(i===3&&state.stage===2&&state.adjusted)return '<div class="lesson-pins">'+makeButton('Boundary','inside','lesson-pin layer-pin')+makeButton('Lower water','outside','lesson-pin lower-pin')+'</div>';
    if(i===4&&state.variable&&state.stage===2)return '<div class="lesson-pins">'+makeButton('Survey station','survey','lesson-pin survey-pin')+'</div>';
    return '';
  }

  function speak(){
    if(!narrator||!('speechSynthesis'in window)||lastNarrated===nextText)return;
    lastNarrated=nextText;
    speechSynthesis.cancel();
    const speech=new SpeechSynthesisUtterance(nextText);
    speech.rate=.92;speech.lang='en';
    speechSynthesis.speak(speech);
  }
  function refresh(announce=false){
    const [prompt,detail,actions]=guide();
    nextText=prompt+' '+detail;
    app.querySelector('.lesson-prompt').textContent=prompt;
    app.querySelector('.lesson-detail').textContent=detail;
    app.querySelector('.lesson-actions').innerHTML=actions;
    app.querySelector('.expedition').classList.toggle('has-chart',i===2&&state.stage===2&&state.time>=current().arrival||i===4&&state.runs.length>=3);
    app.querySelector('.lesson-stage').textContent=stages[state.stage];
    app.querySelector('.lesson-progress').value=state.stage+1;
    app.querySelector('.lesson-equipment').innerHTML=fieldPins();
    const plot=app.querySelector('.lesson-results');
    plot.innerHTML=i===4&&state.runs.length>=3?responsePlot(state.metric,state.variable,state.runs.map((run,j)=>({...run,id:j+1}))):'';
    if(announce){
      const promptHeading=app.querySelector('.lesson-prompt');
      promptHeading.focus({preventScroll:true});
      if(matchMedia('(max-width: 760px)').matches&&window.scrollY>50)window.scrollTo(0,50);
    }
    save();
    speak();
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
      if(!('speechSynthesis'in window))return;
      narrator=!narrator;book.narrator=narrator;
      button.textContent=narrator?'Narration on':'Narration off';
      button.setAttribute('aria-pressed',String(narrator));
      if(!narrator)speechSynthesis.cancel();else lastNarrated='';
      refresh();return;
    }
    if(action==='demo'){state.demo=true;state.separated=true;state.time=0;state.active=i===2}
    if(action==='mix')state.separated=!state.separated;
    if(action==='demo-shear'){state.inputs.shear=state.inputs.shear>.5?defaults.shear:.85;state.demoShearSeen=true};
    if(action==='next'){state.stage++;state.active=false;}
    if(action==='predict')state.pred=n;
    if(action==='begin'){state.stage=2;state.inputs={...defaults};state.separated=i!==4;state.time=0;state.active=false;if(i===4)state.variable=null}
    if(action==='adjust'){
      const key=i===0?'tide':i===1?'contrast':i===3?'shear':state.variable;
      state.inputs[key]=Number((state.inputs[key]+(key==='shear'?.5:key==='contrast'?.6:.25)).toFixed(2));
      state.adjusted=true;
    }
    if(action==='near'&&state.samples.length===0){state.stations.meter=-250;record({x:-250,w:verticalFlow(-250,state.inputs)})}
    if(action==='far'&&state.samples.length===1){state.stations.meter=250;record({x:250,w:verticalFlow(250,state.inputs)})}
    if(action==='place'){state.placed=true;if(i===2)state.inputs.distance=1750}
    if(action==='guess')state.arrivalGuess=[500,1900,4500][n];
    if(action==='run'){state.time=0;state.active=true;if(i===2)state.samples=[]}
    if(action==='pick'){
      const time=Math.round(current().arrival/10)*10+[-360,0,330][n];
      const sample=sampleEvidence(2,state.inputs,state.stations,state.time,time,'arrival');
      if(sample)record(sample);else state.tip='Look for the lowest of the three marked points.';
    }
    if(action==='inside'&&state.samples.length===0)record({depth:state.inputs.upper,...profileAt(state.inputs.upper,state.inputs)});
    if(action==='outside'&&state.samples.length===1)record({depth:state.inputs.upper+25,...profileAt(state.inputs.upper+25,state.inputs)});
    if(action==='survey-type'){state.variable=n?'contrast':'tide';state.metric=n?'c':'lift';state.separated=!!n}
    if(action==='survey'&&state.runs.length<3&&(!state.runs.length||state.runs.at(-1).inputs[state.variable]!==state.inputs[state.variable])){
      const evidence=sampleEvidence(4,state.inputs,state.stations,0,null,state.metric);state.runs.push(resolveRun(state.inputs,[evidence]));
    }
    if(action==='findings'){state.stage=3;state.active=false}
    if(action==='challenge'){
      state.wrong=n!==info.challengeAnswer;
      if(!state.wrong){state.stage=5;archive()}
    }
    if(action==='next-mission')return go(i<4?'expedition/'+(i+2):'missions');
    if(action==='notebook')return go('book');
    if(action==='restart'){state=book.lessons[i]=fresh(i);previous=0}
    refresh(!['predict','mix','demo-shear','guess','restart'].includes(action));
  }
  app.innerHTML='<div class="shell">'+header()+'<main class="expedition expedition-'+i+'"><section class="expedition-scene" aria-label="Underwater field view"><div class="expedition-heading"><p>'+info.location+'</p><h1>'+info.title+'</h1></div><canvas aria-label="Animated schematic of the ocean experiment"></canvas><div class="lesson-equipment"></div><div class="expedition-instrument"><span>Model illustration</span><output class="lesson-clock"></output></div></section><aside class="nereus"><div class="nereus-top"><div class="nereus-avatar" aria-hidden="true">N</div><div><b>NEREUS</b><span class="lesson-stage"></span></div><button class="tool narration" data-lesson="speak" aria-pressed="'+narrator+'">Narration '+(narrator?'on':'off')+'</button></div><progress class="lesson-progress" aria-label="Expedition progress" max="6"></progress><div class="nereus-body"><h2 class="lesson-prompt" tabindex="-1"></h2><p class="lesson-detail" role="status"></p><div class="lesson-results"></div><div class="lesson-actions"></div></div></aside></main></div>';
  const canvas=app.querySelector('.expedition canvas'),clock=app.querySelector('.lesson-clock');
  app.addEventListener('click',click);
  if(!('speechSynthesis'in window))app.querySelector('.narration').hidden=true;

  function render(now){
    frame=requestAnimationFrame(render);
    if(now-lastPaint<33)return;
    const elapsed=previous?Math.max(0,(now-previous)/1000):0;
    lastPaint=previous=now;
    if(state.active){
      const end=i===1?pairedProbes(state.stations.a,state.stations.b,state.inputs).second+2:current().arrival+35;
      state.time=Math.min(end,state.time+elapsed*rate);
      if(state.time>=end){
        state.active=false;
        if(i===1)record(sampleEvidence(1,state.inputs,state.stations,state.time,null,'c'));
        refresh();
      }
    }else if(state.demo&&(i===0||i===1&&!state.placed))state.time=(state.time+Math.min(.1,elapsed)*55)%2000;
    const text=i===2&&state.stage===2&&state.active?Math.max(0,Math.ceil((current().arrival-state.time)/rate))+' s until passage':(i===1&&state.placed||i===2&&state.demo)?Math.round(state.time)+' model s':'';
    if(clock.textContent!==text)clock.textContent=text;
    drawField(canvas,state,i,reduced?0:now/1000);
  }
  refresh();frame=requestAnimationFrame(render);
  return ()=>{cancelAnimationFrame(frame);app.removeEventListener('click',click);if(narrator)window.speechSynthesis?.cancel()};
}
