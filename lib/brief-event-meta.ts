import type {Brief} from './briefly';

type EventMeta={time:string;actor?:string;actorName?:string};
function latest(events:EventMeta[]):EventMeta|undefined{
 return events.filter(event=>Number.isFinite(Date.parse(event.time))).sort((a,b)=>Date.parse(b.time)-Date.parse(a.time))[0];
}
export function approvalWaitTime(brief:Brief,source:'studio'|'traffic'):string|undefined{
 if(source==='studio')return brief.studioReview?.status==='pending'?brief.studioReview.submittedAt:undefined;
 if(brief.revision?.status==='pending')return brief.revision.submittedAt;
 if(brief.stage!=='pending')return undefined;
 return latest([
  ...brief.messages.filter(m=>(!m.round||m.round===brief.round)&&(m.workflow?.type==='submitted'||m.noticeContext?.type==='brief-approval')).map(m=>({time:m.time})),
  ...brief.history.filter(h=>/(?:שלחה? את הבריף לאישור|נשלח לאישור טראפיק)/.test(h.text))
 ])?.time;
}
export function freezeEvent(brief:Brief):EventMeta|undefined{
 if(!brief.frozen)return undefined;
 const resumed=latest([
  ...brief.messages.filter(m=>m.workflow?.type==='resumed').map(m=>({time:m.time})),
  ...brief.history.filter(h=>/הסיר(?:ה|\/ה)? את ההקפאה/.test(h.text))
 ]);
 const events:EventMeta[]=[
  ...brief.messages.filter(m=>m.workflow?.type==='frozen').map(m=>({time:m.time,actor:m.author})),
  ...brief.history.flatMap(h=>{const match=h.text.match(/^(.+?) הקפיא(?:ה|\/ה)? את הבריף/);return match?[{time:h.time,actorName:match[1]}]:[]})
 ];
 return latest(events.filter(e=>!resumed||Date.parse(e.time)>Date.parse(resumed.time)));
}
