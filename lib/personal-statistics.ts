import {dailyActivity,lifecycle,matchesFocus,mean,type DailyActivity} from './statistics-metrics';
import {roundCompletions,ORG_ROLES,type DemoState,type OrgUser,type OrgRole} from './briefly';
import {buildAnalytics,dayKey,distribution,splitSession,type AnalyticsStore,type ResponseItem} from './analytics';
import {collectPersonalProcess,summarizeProcess,type ProcessBrief,type ProcessTotals} from './personal-process';

export type PersonalPeriod='day'|'week'|'month'|'year';
export type PersonalSource='demo'|'recorded';
export interface PersonalFilters {client?:string;department?:string;focus?:string;}
export interface PersonalBriefRow {department:string;finalRound:number;late:boolean;lifeHours:number|null;partial:boolean;open:boolean;id:number;client:string;title:string;hours:number|null;responseHours:number|null;rounds:number;followup:boolean;returned:boolean;pending:boolean;}
export interface PersonalResponse {decision?:ResponseItem['decision'];start:string;end:string;kind:ResponseItem['kind'];hours:number;briefId:number;client:string;title:string;}
export interface PersonalInsight {kind:'praise'|'attention'|'suggestion';title:string;text:string;}
export interface PersonalSnapshot {
 name:string;role:string;roleKey:OrgRole;period:PersonalPeriod;source:PersonalSource;from:string;to:string;since:string;hasWorkSessions:boolean;
 hours:number|null;briefs:number;rounds:number;followups:number;followupRate:number|null;returned:number;activeDays:number;avgHours:number|null;
 handled:number;responseMean:number|null;summaryMean:number|null;summaryCount:number;pending:number;oldestPending:number|null;
 responseKinds:{kind:ResponseItem['kind'];count:number;mean:number|null;pending:number}[];
 clients:{name:string;briefs:number;hours:number|null;followups:number}[];
 briefRows:PersonalBriefRow[];responses:PersonalResponse[];
 daily:DailyActivity[];
 trend:{key:string;label:string;hours:number;handled:number;briefs:number}[];
 peerResponses:{kind:ResponseItem['kind'];mean:number|null}[];
 comparison:{available:boolean;hoursPerBrief:number|null;followupRate:number|null;responseMean:number|null};
 prior:{from:string;to:string;hours:number|null;avgHours:number|null;responseMean:number|null;followupRate:number|null;responseKinds:{kind:ResponseItem['kind'];mean:number|null;count:number}[]}|null;
 process:{rows:ProcessBrief[];totals:ProcessTotals}|null;
 insights:PersonalInsight[];excludedLongSessions:number;
}
const hour=3600000;
const sameJob=(a:OrgUser,b:OrgUser)=>a.role===b.role&&(a.role!=='studio'||(a.job||'סטודיו')===(b.job||'סטודיו'));
const filters=(from:string,to:string)=>({from,to,client:'all',department:'all',team:'all',member:'all',traffic:'all',account:'all'});
function bounds(period:PersonalPeriod,now:Date){
 const today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),from=new Date(today),to=dayKey(today);
 if(period==='week')from.setDate(from.getDate()-6);
 if(period==='month')from.setDate(from.getDate()-29);
 if(period==='year')from.setDate(from.getDate()-364);
 return {from:dayKey(from),to,start:from.getTime(),end:now.getTime(),days:Math.round((today.getTime()-from.getTime())/86400000)+1};
}
type Scoped={rows:PersonalBriefRow[];responses:PersonalResponse[];pending:{kind:ResponseItem['kind'];hours:number;briefId:number;client:string;title:string}[];hours:number|null;summaryTimes:number[];activeDays:number;excludedLongSessions:number;trend:PersonalSnapshot['trend'];daily:DailyActivity[]};
function scoped(s:DemoState,store:AnalyticsStore,user:OrgUser,period:PersonalPeriod,start:string,to:string,now:number,selection:PersonalFilters={}):Scoped{
 const base=buildAnalytics(s,store,{...filters(start,to),client:selection.client||'all',department:selection.department||'all'},now),result={...base,rows:base.rows.filter(r=>matchesFocus(r,selection.focus||'all'))},{start:begin,end}=result;
 const worker=!!user.memberId,trend=new Map<string,PersonalSnapshot['trend'][number]>();
 const keyFor=(at:number)=>period==='year'?dayKey(at).slice(0,7):period==='day'?new Date(at).getHours().toString().padStart(2,'0'):dayKey(at);
 const labels=(key:string)=>period==='year'?key.slice(5)+'/'+key.slice(2,4):period==='day'?key+':00':key.slice(8,10)+'.'+key.slice(5,7);
 if(period==='day'){for(let n=0;n<24;n++){const key=String(n).padStart(2,'0');trend.set(key,{key,label:labels(key),hours:0,handled:0,briefs:0});}}
 else if(period==='year'){const a=new Date(begin);a.setDate(1);for(let i=0;i<13&&a.getTime()<end;i++){const key=dayKey(a).slice(0,7);trend.set(key,{key,label:labels(key),hours:0,handled:0,briefs:0});a.setMonth(a.getMonth()+1);}}
 else {const a=new Date(begin);a.setHours(0,0,0,0);for(let i=0;i<(period==='week'?7:30);i++){const key=dayKey(a);trend.set(key,{key,label:labels(key),hours:0,handled:0,briefs:0});a.setDate(a.getDate()+1);}}
 const rows:PersonalBriefRow[]=[],responses:PersonalResponse[]=[],pending:Scoped['pending']=[],days=new Set<string>();
 let hours=0,excludedLongSessions=0;const summaryTimes:number[]=[];const completedByBrief=new Map<number,number>();
 for(const row of result.rows){
  const entries=(row.record.responses||[]).filter(r=>r.personId===user.id);
  const myResponses=entries.filter(r=>r.outcome==='handled'&&r.end&&Date.parse(r.end)>=begin&&Date.parse(r.end)<end&&!r.baseline);
  const open=entries.filter(r=>(!r.end||Date.parse(r.end)>=end)&&Date.parse(r.start)<end);
  for(const r of myResponses){const time=(Date.parse(r.end!)-Date.parse(r.start))/hour;if(time<0||!Number.isFinite(time))continue;responses.push({decision:r.decision,start:r.start,end:r.end!,kind:r.kind,hours:time,briefId:row.brief.id,client:row.brief.client,title:row.brief.title});const key=keyFor(Date.parse(r.end!));if(trend.has(key))trend.get(key)!.handled++;completedByBrief.set(row.brief.id,(completedByBrief.get(row.brief.id)||0)+time);}
  for(const r of open)pending.push({kind:r.kind,hours:Math.max(0,(end-Date.parse(r.start))/hour),briefId:row.brief.id,client:row.brief.client,title:row.brief.title});
  const mine=row.record.sessions.filter(w=>worker&&w.memberId===user.memberId&&Date.parse(w.start)<end&&(!w.end||Date.parse(w.end)>begin));
  const safe=mine.filter(w=>{if(!w.end&&(end-Date.parse(w.start))/hour>12){excludedLongSessions++;return false;}return true;});
  const slices=safe.flatMap(w=>splitSession(w,row.brief.id,begin,end)),personalHours=slices.reduce((n,w)=>n+w.hours,0);
  for(const slice of slices){hours+=slice.hours;days.add(slice.day);const key=keyFor(Date.parse(slice.start)>Date.parse(slice.day+'T00:00:00')?Date.parse(slice.start):Date.parse(slice.day+'T12:00:00'));if(period==='day'){const left=Math.max(begin,Date.parse(slice.start)),right=Math.min(end,Date.parse(slice.end||new Date(end).toISOString()));for(let t=left;t<right;){const edge=new Date(t);edge.setMinutes(0,0,0);edge.setHours(edge.getHours()+1);const next=Math.min(right,edge.getTime());const k=keyFor(t);if(trend.has(k))trend.get(k)!.hours+=(next-t)/hour;t=next;}}else if(trend.has(key))trend.get(key)!.hours+=slice.hours;}
  const summaries=[...(row.brief.memberSummaries||[]),...roundCompletions(row.brief).flatMap(c=>c.memberSummaries||[])].filter((v,i,a)=>a.findIndex(x=>x.memberId===v.memberId&&x.role===v.role&&x.round===v.round&&x.savedAt===v.savedAt)===i);
  for(const summary of summaries){
   if(summary.memberId!==user.memberId||Date.parse(summary.savedAt)<begin||Date.parse(summary.savedAt)>=end)continue;
   const finished=row.brief.messages.filter(m=>m.memberId===user.memberId&&m.memberRole===summary.role&&m.round===summary.round&&m.workStatus==='done'&&Date.parse(m.time)<=Date.parse(summary.savedAt)).at(-1);
   if(finished)summaryTimes.push((Date.parse(summary.savedAt)-Date.parse(finished.time))/hour);
  }
  const owned=(['traffic','trafficManager'].includes(user.role)&&(row.brief.trafficId||'traffic')===user.id)||(['account','accountManager'].includes(user.role)&&(row.brief.accountId||'account')===user.id);
  const relevant=owned||personalHours>0||myResponses.length>0||open.length>0;
  if(!relevant)continue;
  const touched=[...mine.map(w=>w.round),...entries.filter(r=>Date.parse(r.start)<end).map(r=>r.round)].filter(n=>n>0),first=Math.min(...touched);
  const followup=Number.isFinite(first)&&row.record.events.some(e=>e.round>first&&e.kind!=='baseline'&&Date.parse(e.at)>=begin&&Date.parse(e.at)<end);
  const returned=Number.isFinite(first)&&row.record.events.some(e=>e.returned&&e.round>=first&&Date.parse(e.at)>=begin&&Date.parse(e.at)<end);
  const roundCount=new Set([...mine.map(w=>w.round),...myResponses.map(r=>r.round)]).size;
  const life=lifecycle(row,end);
  rows.push({department:row.brief.department,finalRound:row.state.round,late:row.overdue||row.lateFinishes.length>0,lifeHours:life.hours,partial:life.partial,open:life.open,id:row.brief.id,client:row.brief.client,title:row.brief.title,hours:worker?personalHours:null,responseHours:myResponses.length?completedByBrief.get(row.brief.id)||0:null,rounds:roundCount,followup,returned,pending:open.length>0});
  const bucketKeys=new Set([...slices.map(w=>period==='year'?w.day.slice(0,7):period==='day'?keyFor(Date.parse(w.start)):w.day),...myResponses.map(r=>keyFor(Date.parse(r.end!)))]);
  for(const key of bucketKeys)if(trend.has(key))trend.get(key)!.briefs++;
 }
 return {daily:dailyActivity(result.rows.filter(r=>rows.some(p=>p.id===r.brief.id)),begin,end),rows,responses,pending,hours:worker?hours:null,summaryTimes,activeDays:days.size,excludedLongSessions,trend:[...trend.values()].sort((a,b)=>a.key.localeCompare(b.key))};
}
// Results are reused for the same history, person, period, filters and minute, so reopening the page is instant.
const snapshotCache=new WeakMap<AnalyticsStore,Map<string,PersonalSnapshot>>();
export function personalStatistics(s:DemoState,store:AnalyticsStore,userId:string,period:PersonalPeriod,source:PersonalSource,now=Date.now(),selection:PersonalFilters={}):PersonalSnapshot{
 const key=[userId,period,source,Math.floor(now/60000),JSON.stringify(selection),s.briefs.length,s.organization?.users.length].join('|');
 let byStore=snapshotCache.get(store);if(!byStore){byStore=new Map();snapshotCache.set(store,byStore);}
 const hit=byStore.get(key);if(hit)return hit;
 const out=computePersonalStatistics(s,store,userId,period,source,now,selection);if(byStore.size>40)byStore.clear();byStore.set(key,out);return out;
}
function computePersonalStatistics(s:DemoState,store:AnalyticsStore,userId:string,period:PersonalPeriod,source:PersonalSource,now=Date.now(),selection:PersonalFilters={}):PersonalSnapshot{
 const user=s.organization?.users.find(u=>u.id===userId);if(!user)throw new Error('פרופיל המשתמש אינו זמין.');
 const synthetic=store.demoBriefs?{...s,briefs:store.demoBriefs}:s,{from,to,start,end,days}=bounds(period,new Date(now));
 const current=scoped(synthetic,store,user,period,from,to,now,selection),rows=current.rows,completed=current.responses,waiting=current.pending;
 const responseMean=mean(completed.filter(r=>r.kind==='message').map(r=>r.hours)),summaryMean=current.summaryTimes.length?distribution(current.summaryTimes).mean:null;
 const followups=rows.filter(r=>r.followup).length,followupRate=rows.length?followups/rows.length:null,handled=completed.length;
 const clients=[...new Set(rows.map(r=>r.client))].map(name=>{const mine=rows.filter(r=>r.client===name);return {name,briefs:mine.length,hours:current.hours===null?null:mine.reduce((n,r)=>n+(r.hours||0),0),followups:mine.filter(r=>r.followup).length};}).sort((a,b)=>(b.hours??b.briefs)-(a.hours??a.briefs));
 const peerUsers=s.organization!.users.filter(u=>u.active&&u.id!==user.id&&sameJob(u,user)),eligible=peerUsers.map(peer=>({peer,stat:scoped(synthetic,store,peer,period,from,to,now,selection)})).filter(x=>x.stat.rows.length>=5&&(x.stat.hours!==null&&x.stat.rows.some(r=>(r.hours||0)>0)||x.stat.responses.length>=5));
 const comparable=eligible.length>=3,means=(values:number[])=>values.length>=3?values.reduce((a,b)=>a+b,0)/values.length:null;
 const comparison={available:comparable,hoursPerBrief:comparable?means(eligible.map(x=>{const timed=x.stat.rows.filter(r=>(r.hours||0)>0);return timed.length?x.stat.hours!/timed.length:null;}).filter((n):n is number=>n!==null)):null,followupRate:comparable?means(eligible.map(x=>x.stat.rows.filter(r=>r.followup).length/x.stat.rows.length)):null,responseMean:comparable?means(eligible.map(x=>x.stat.responses.filter(r=>r.kind==='message').length>=5?mean(x.stat.responses.filter(r=>r.kind==='message').map(r=>r.hours)):null).filter((n):n is number=>n!==null)):null};
 const before=new Date(start);before.setDate(before.getDate()-days);const priorEnd=new Date(start-1),covered=Date.parse(store.since)<=before.getTime();
 const previous=covered?scoped(synthetic,store,user,period,dayKey(before),dayKey(priorEnd),start,selection):null;
 const activeKinds=['traffic','account','approval','wrapup','message'] as const;
 const previousTimed=previous?.rows.filter(r=>(r.hours||0)>0)||[];
 const prior=previous?{from:dayKey(before),to:dayKey(priorEnd),hours:previous.hours,avgHours:previousTimed.length&&previous.hours!==null?previous.hours/previousTimed.length:null,
  responseMean:mean(previous.responses.filter(r=>r.kind==='message').map(r=>r.hours)),followupRate:previous.rows.length?previous.rows.filter(r=>r.followup).length/previous.rows.length:null,
  responseKinds:activeKinds.map(kind=>{const measured=previous.responses.filter(r=>r.kind===kind&&(kind!=='traffic'||r.decision==='approved'));return {kind,count:measured.length,mean:mean(measured.map(r=>r.hours))};})}:null;
 const responseKinds=activeKinds.map(kind=>{const items=completed.filter(r=>r.kind===kind&&(kind!=='traffic'||r.decision==='approved'));return {kind,count:items.length,mean:items.length?distribution(items.map(r=>r.hours)).mean:null,pending:waiting.filter(r=>r.kind===kind).length};}).filter(item=>item.count||item.pending);
 const peerResponses=activeKinds.map(kind=>({kind,mean:comparable?means(eligible.map(x=>{const measured=x.stat.responses.filter(r=>r.kind===kind&&(kind!=='traffic'||r.decision==='approved'));return measured.length>=5?mean(measured.map(r=>r.hours)):null;}).filter((v):v is number=>v!==null)):null}));
 const processRows=collectPersonalProcess(synthetic,store,user,from,to,now).filter(r=>rows.some(b=>b.id===r.id)),process=processRows.length?{rows:processRows,totals:summarizeProcess(processRows)}:null;
 const insights:PersonalInsight[]=[];
 if(completed.filter(r=>r.kind==='message').length>=5&&prior?.responseMean&&responseMean!==null&&responseMean<prior.responseMean*.95)insights.push({kind:'praise',title:'התגובה שלך נעשתה מהירה יותר',text:'ממוצע זמן המענה בצ׳אט קצר לפחות ב־5% לעומת התקופה המקבילה הקודמת. כדאי לשמר את אופן התעדוף שעזר לך.'});
 if(completed.filter(r=>r.kind==='message').length>=5&&comparison.responseMean&&responseMean!==null&&responseMean<comparison.responseMean*.95)insights.push({kind:'praise',title:'זמינות גבוהה ביחס לממוצע',text:'ממוצע זמן התגובה שלך בצ׳אט קצר מהממוצע האנונימי של בעלי אותו תפקיד.'});
 if(rows.length>=5&&prior?.followupRate!==null&&prior?.followupRate!==undefined&&followupRate!==null&&followupRate<prior.followupRate-.1)insights.push({kind:'praise',title:'פחות בריפים המשיכו לסבב נוסף',text:'שיעור הבריפים שעברו לסבב נוסף ירד ביותר מ־10 נקודות אחוז ביחס לתקופה הקודמת. זו מגמה חיובית לבדיקה, בלי להסיק מי גרם לשינוי.'});
 if(rows.length>=5&&comparison.followupRate!==null&&followupRate!==null&&followupRate<comparison.followupRate-.1)insights.push({kind:'praise',title:'פחות סבבי המשך מהממוצע',text:'שיעור הבריפים שבהם השתתפת והמשיכו לסבב נוסף נמוך מהממוצע האנונימי בתפקיד המקביל.'});
 const responseLabels={traffic:'אישור בריפים',wrapup:'סגירת בריפים אחרי סיום הצוותים',account:'טיפול אחרי מסירה',approval:'אישור תוצרים',message:'מענה בצ׳אט'};
 for(const peer of peerResponses.filter(p=>p.kind!=='message')){const own=responseKinds.find(r=>r.kind===peer.kind);if(own&&own.count>=5&&own.mean!==null&&peer.mean&&own.mean<peer.mean*.95)insights.push({kind:'praise',title:responseLabels[peer.kind]+' מהיר מהממוצע בתפקיד',text:'הממוצע שלך נמוך ב־'+Math.round((1-own.mean/peer.mean)*100)+'% מממוצע העמיתים באותו תפקיד ובאותו חיתוך, על סמך '+own.count+' מקרים שלך. כדאי לשמר את התיאום שאפשר זאת.'});}
 const slow=waiting.filter(r=>r.hours>Math.max(2,(responseMean||0)*2));if(slow.length)insights.push({kind:'attention',title:slow.length+' פניות מחכות מעבר לרגיל',text:'הוותיקה שבהן מחכה '+Math.round(Math.max(...slow.map(r=>r.hours))*10)/10+' שעות. כדאי לבדוק תחילה מה דרוש כדי לקדם את המענה.'});
 if(current.excludedLongSessions)insights.push({kind:'attention',title:'זמן עבודה פתוח דורש בדיקה',text:current.excludedLongSessions+' מקטעי עבודה פתוחים מעל 12 שעות לא נכללו בסיכום השעות. בדקו אם נשכחה פעולת סיום.'});
 if(rows.length>=5&&followupRate!==null&&followupRate>.3){const c=clients.find(x=>x.followups>=2);insights.push({kind:'suggestion',title:'כדאי לבדוק את סבבי ההמשך',text:(c?'אצל '+c.name+' היו '+c.followups+' בריפים עם סבב נוסף. ':'')+'בדקו אם הערות ואישורים מרוכזים לפני מעבר לביצוע. סבב נוסף אינו מעיד לבדו על איכות העבודה שלך.'});}
 if(current.hours!==null&&clients.length&&current.hours>0&&clients[0].hours!>current.hours*.5)insights.push({kind:'suggestion',title:'ריכוז שעות אצל '+clients[0].name,text:'יותר ממחצית זמן העבודה המתועד היה בלקוח הזה. כדאי לבחון את פיזור המשימות ואת המורכבות של הבריפים.'});
 if(process&&process.totals.completed>=5&&process.totals.late===0)insights.unshift({kind:'praise',title:'המסירות המתועדות עמדו במועד',text:'כל '+process.totals.completed+' הסבבים שנמסרו בתקופה זו עמדו במועד המתועד. זו תוצאה של התהליך המשותף סביב הבריפים שבאחריותך.'});
 if(process&&process.totals.late>=2)insights.push({kind:'attention',title:process.totals.late+' מסירות עברו את המועד',text:'כדאי לפתוח את הבריפים המסומנים ולבדוק באיזה שלב נוצר העיכוב. איחור במסירה אינו מעיד לבדו על מי שגרם לו.'});
 if(process&&process.totals.returned>=2){const client=process.rows.find(r=>r.returned>=2)?.client;insights.push({kind:'suggestion',title:'החזרות להשלמות חוזרות בתהליך',text:(client?'אצל '+client+' נרשמו כמה החזרות. ':'')+'כדאי לבדוק אילו פרטים חסרו בבריף או השתנו אחרי השליחה, ולשפר את הבדיקה לפני אישור.'});}
 if(process&&process.totals.frozen>=2)insights.push({kind:'attention',title:process.totals.frozen+' הקפאות בתקופה',text:'כדאי לבדוק אם ההקפאות קשורות לאישורים, לתוצרים או לשינויים בבריף. הנתונים אינם מתעדים סיבת שורש באופן אוטומטי.'});

 if(!insights.length)insights.push({kind:'suggestion',title:'התמונה האישית עוד נבנית',text:'כשתצטבר פעילות מתועדת בתקופה הזו, יופיעו כאן מגמות, דגשים והמלצות המבוססים על הנתונים שלך.'});
 const timed=rows.filter(r=>(r.hours||0)>0);
 return {peerResponses,daily:current.daily,name:user.name,role:user.job||ORG_ROLES[user.role],roleKey:user.role,period,source,from,to,since:store.since,hasWorkSessions:!!user.memberId,hours:current.hours,briefs:rows.length,rounds:rows.reduce((n,r)=>n+r.rounds,0),followups,followupRate,returned:rows.filter(r=>r.returned).length,activeDays:current.activeDays,avgHours:timed.length&&current.hours!==null?current.hours/timed.length:null,handled,responseMean,summaryMean,summaryCount:current.summaryTimes.length,pending:waiting.length,oldestPending:waiting.length?Math.max(...waiting.map(r=>r.hours)):null,responseKinds,clients,briefRows:rows.sort((a,b)=>(b.hours??b.responseHours??0)-(a.hours??a.responseHours??0)),responses:completed.sort((a,b)=>b.hours-a.hours),trend:current.trend,comparison,prior,process,insights,excludedLongSessions:current.excludedLongSessions};
}
