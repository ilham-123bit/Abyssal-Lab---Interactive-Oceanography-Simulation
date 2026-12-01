import {params,metrics} from './missions.mjs?v=fieldwork';
export const notebookStorageKey='abyssal-observatory-v1';
const emptyNotebook=()=>({runs:[],completed:[],drafts:{}});
export function load(){try{const x=JSON.parse(localStorage.getItem(notebookStorageKey));if(x&&Array.isArray(x.runs)&&Array.isArray(x.completed)&&x.drafts)return x}catch{}return emptyNotebook()}
export function persist(book){try{localStorage.setItem(notebookStorageKey,JSON.stringify(book));return true}catch{return false}}
export function resetNotebook(){
 try{localStorage.removeItem(notebookStorageKey);return emptyNotebook()}catch{return null}
}
export const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function valueText(metric,value){const [,unit,places]=metrics[metric];return value.toFixed(places)+(unit?' '+unit:'')}
export function comparison(metric,a,b){
 const max=Math.max(a,b,1e-9);
 return '<div class="graph" aria-label="Run comparison"><p>'+metrics[metric][0]+'</p>'+[a,b].map((v,i)=>'<div class="bar '+(!i?'first':'')+'"><span>Run '+(i?'B':'A')+'</span><i style="width:'+100*v/max+'%"></i><b>'+valueText(metric,v)+'</b></div>').join('')+'</div>';
}
export function exportCSV(book){
 const keys=Object.keys(params),outputs=Object.keys(metrics);
 const rows=[['Mission','Run','Recorded UTC','Prediction','Expected change','Arrival estimate (s)','Observation','Conclusion','Selected outcome','Baseline run','Instrument evidence',...keys.map(k=>params[k][0]+' ('+params[k][1]+')'),...outputs.map(k=>metrics[k][0]+' ('+(metrics[k][1]||'dimensionless')+')')]];
 book.runs.forEach(r=>rows.push([r.mission+1,r.id,r.date,r.pred,r.direction,r.estimate,r.obs,r.conclusion||'',metrics[r.metric]?.[0]||'',r.reference??'',r.evidence?.length?JSON.stringify(r.evidence):'',...keys.map(k=>r.inputs[k]),...outputs.map(k=>r.output[k])]));
 const csv=rows.map(row=>row.map(x=>{let s=String(x??'');if(typeof x==='string'&&/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}).join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='abyssal-field-notebook.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}

export function displayDelta(metric,first,last){
 const digits=metrics[metric][2];
 return Number((Number(last.toFixed(digits))-Number(first.toFixed(digits))).toFixed(digits));
}
export function responsePlot(metric,key,runs){
 if(!key||runs.length<3)return '';
 const sorted=[...runs].sort((a,b)=>a.inputs[key]-b.inputs[key]);
 const xs=sorted.map(r=>r.inputs[key]), ys=sorted.map(r=>r.output[metric]);
 const x=v=>34+227*(v-xs[0])/(xs.at(-1)-xs[0]||1);
 const low=Math.min(...ys), high=Math.max(...ys);
 const y=v=>96-(v-low)/(high-low||1)*77;
 const points=xs.map((v,i)=>x(v)+','+y(ys[i]));
 return '<figure class="response-plot"><svg viewBox="0 0 290 112" role="img" aria-label="Response plotted against '+params[key][0]+'"><path d="M34 14v82h237" fill="none" stroke="#648489"/><polyline points="'+points.join(' ')+'" fill="none" stroke="#86dad1" stroke-width="2"/>'+xs.map((v,i)=>'<circle cx="'+x(v)+'" cy="'+y(ys[i])+'" r="5" fill="#d9fff1"/>').join('')+'</svg><figcaption>'+metrics[metric][0]+' versus '+params[key][0]+'</figcaption><ul>'+sorted.map((r,i)=>'<li>Run #'+r.id+' · '+xs[i]+' '+params[key][1]+' → '+valueText(metric,ys[i])+'</li>').join('')+'</ul></figure>';
}
export function runLabel(r,baseline){
 if(r.baseline)return 'Baseline';
 if(!baseline)return 'Archived conditions';
 return Object.keys(params).filter(k=>baseline.inputs[k]!==r.inputs[k]).map(k=>params[k][0]+' '+r.inputs[k]+' '+params[k][1]).join(', ')||'Identical inputs';
}

export function evidenceText(i,x){
 if(i===0)return x.x+' m · '+x.w.toFixed(3)+' m/s vertical';
 if(i===1)return 'A '+Math.round(x.first)+' s · B '+Math.round(x.second)+' s · '+x.distance+' m / '+x.delay+' s = '+x.speed.toFixed(3)+' m/s';
 if(i===2)return x.time+' s at '+x.receiver+' m';
 if(i===3)return x.depth+' m · '+x.density.toFixed(2)+' kg/m³ · '+x.velocity.toFixed(3)+' m/s · '+(x.ri===null?'outside transition':'Ri '+x.ri.toFixed(3));
 return valueText(x.metric,x.value);
}
