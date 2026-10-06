import type {MetricRecord} from './analytics';

// One lifecycle per brief: first recorded Traffic receipt through the latest
// completed handoff as of the report cutoff, including waits and all rounds.
// A brief currently back with Traffic is still open and is excluded.
export function trafficDeliveryHours(record:MetricRecord,start:number,end:number):number[]{
 const events=record.events.filter(event=>Date.parse(event.at)<end).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
 const finished=events.findLast(event=>event.finished&&event.phase==='account');
 if(!finished||Date.parse(finished.at)<start)return [];
 const received=events.find(event=>event.phase==='traffic');
 if(!received||received.kind==='baseline')return [];
 const incomplete=events.some(event=>event.kind==='baseline'&&event.phase!=='draft'&&Date.parse(event.at)<=Date.parse(finished.at));
 const reopened=events.some(event=>Date.parse(event.at)>Date.parse(finished.at)&&!['account','draft','closed'].includes(event.phase));
 const hours=(Date.parse(finished.at)-Date.parse(received.at))/3600000;
 return !incomplete&&!reopened&&Number.isFinite(hours)&&hours>=0?[hours]:[];
}
