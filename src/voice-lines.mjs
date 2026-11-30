import {lessons} from './lesson-data.mjs';

export const voiceLines=Object.fromEntries(lessons.flatMap((lesson,i)=>{
 const n=i+1;
 return [
  [n+'-welcome',lesson.intro+' '+lesson.demo],
  [n+'-demonstrate',lesson.demoResult],
  [n+'-predict',lesson.prediction],
  [n+'-understand',lesson.explanation],
  [n+'-challenge',lesson.challenge]
 ];
}).concat(Object.entries({
 'field-ridge':'Drag the ridge crest or change the strength of the current. Follow the arrows, then use the current meter to sample both slopes.',
 'field-density':'Change the density difference or the depth of the boundary. Move a probe and send a wave past both probes to time it.',
 'field-receiver':'Move the receiver and estimate how long the pulse will take to reach it. Send the wave and follow it across the scene.',
 'field-trace':'The pulse has arrived. Move the cursor to the deepest point on the trace. That is where the centre of the dip passed.',
 'field-shear':'Change the speed of either current. Move the sampler into the boundary, then sample farther into either layer.',
 'field-survey':'Choose your investigation. Take three readings at different settings of one variable, then compare the points on your plot.',
 'field-evidence':'You have enough evidence to compare the results. Look at your readings before opening the explanation.',
 'complete':'Expedition complete. Your observations are in the field notebook. You can keep exploring or choose another expedition.',
 'explore':'Try another setting and watch what changes. Take another reading, or inspect a creature if one comes into view.'
})));

export function voiceKey(mission,state,prompt){
 const prefix=String(mission+1)+'-';
 if(state.stage===0)return prefix+(state.demo?'demonstrate':'welcome');
 if(state.stage===1)return prefix+'predict';
 if(state.stage===3)return prefix+'understand';
 if(state.stage===4)return prefix+'challenge';
 if(state.stage===5)return 'complete';
 if(state.sandbox)return 'explore';
 if(mission===2&&prompt.startsWith('Move the trace cursor'))return 'field-trace';
 if(prompt.startsWith('The two sides gave')||prompt.startsWith('The probes were')||prompt.startsWith('You marked')||prompt.startsWith('Compare the two')||prompt.startsWith('Compare the three'))return 'field-evidence';
 return 'field-'+['ridge','density','receiver','shear','survey'][mission];
}
