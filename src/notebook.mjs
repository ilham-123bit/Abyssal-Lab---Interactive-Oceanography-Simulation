import {params,metrics} from './missions.mjs';
const key='abyssal-observatory-v1';
export function load(){try{const x=JSON.parse(localStorage.getItem(key));if(x&&Array.isArray(x.runs)&&Array.isArray(x.completed)&&x.drafts)return x}catch{}return {runs:[],completed:[],drafts:{}}}
export function persist(book){try{localStorage.setItem(key,JSON.stringify(book));return true}catch{return false}}
export const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function valueText(metric,value){const [,unit,places]=metrics[metric];return value.toFixed(places)+(unit?' '+unit:'')}
export function comparison(metric,a,b){
 const max=Math.max(a,b,1e-9);
 return '<div class="graph" aria-label="Run comparison"><p>'+metrics[metric][0]+'</p>'+[a,b].map((v,i)=>'<div class="bar '+(!i?'first':'')+'"><span>Run '+(i?'B':'A')+'</span><i style="width:'+100*v/max+'%"></i><b>'+valueText(metric,v)+'</b></div>').join('')+'</div>';
}
export function exportCSV(book){
 const keys=Object.keys(params),outputs=Object.keys(metrics);
 const rows=[['Mission','Run','Recorded UTC','Prediction','Expected change','Arrival estimate (s)','Observation','Conclusion',...keys.map(k=>params[k][0]+' ('+params[k][1]+')'),...outputs.map(k=>metrics[k][0]+' ('+(metrics[k][1]||'dimensionless')+')')]];
 book.runs.forEach(r=>rows.push([r.mission+1,r.id,r.date,r.pred,r.direction,r.estimate,r.obs,r.conclusion||'',...keys.map(k=>r.inputs[k]),...outputs.map(k=>r.output[k])]));
 const csv=rows.map(row=>row.map(x=>{let s=String(x??'');if(typeof x==='string'&&/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}).join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='abyssal-field-notebook.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
