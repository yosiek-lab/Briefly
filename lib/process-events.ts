import type {ProcessBrief} from './personal-process';

const eventTypes=[['returned','החזרות להשלמות'],['frozen','הקפאות'],['late','מסירות באיחור'],['followups','סבבי המשך']] as const;
type EventRow=Pick<ProcessBrief,'id'|'returned'|'frozen'|'late'|'followups'>;

export function processEventMetrics(rows:EventRow[]){
 const total=new Set(rows.map(row=>row.id)).size;
 return eventTypes.map(([key,label])=>{
  const count=rows.reduce((sum,row)=>sum+row[key],0);
  const affected=new Set(rows.filter(row=>row[key]>0).map(row=>row.id)).size;
  const percentage=total?100*affected/total:null;
  const share=percentage===null?'—':percentage.toLocaleString('he-IL',{maximumFractionDigits:1})+'%';
  return {label,value:percentage,eventCount:count,percentage,affected,total,valueLabel:affected.toLocaleString('he-IL')+' בריפים',valueDetail:total?share+' מ-'+total.toLocaleString('he-IL')+' בריפים':'אין בריפים בסינון'};
 });
}
