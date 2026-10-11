'use client';
import DateField from '@/components/date-field';
import UserAvatar from '@/components/user-avatar';
import MenuSelect from '@/components/menu-select';
import {useEffect,useMemo,useState} from 'react';
import {createPortal} from 'react-dom';
import {DEPTS,STAGES,type DemoState} from '@/lib/briefly';
import {ACCOUNT_RESPONSE_NOTE,dayKey,demoAnalytics,initializeAnalytics,type AnalyticsFilters,type DataMode,type ResponseKind} from '@/lib/analytics';
import {managerStatistics,managementTeam} from '@/lib/manager-statistics';
import {StatisticsWorkspace,InsightRail,ExportButtons,MetricPanel,HorizontalChart,ColumnChart,DailyActivityChart,RoundsChart,statHours,statNumber,shareLabel} from './statistics-shared';
import ManagerStatisticsPerson from './manager-statistics-person';
import WorkflowProcess from './workflow-process';
import {durationBands} from '@/lib/statistics-distributions';
const topics=[['overview','תמונת מצב'],['process','תהליך ועיכובים'],['response','זמני תגובה'],['clients','לקוחות וסבבים'],['comparison','השוואת עובדות']];
const kindNames:Partial<Record<ResponseKind,string>>={traffic:'מקבלת בריף עד החלטת הטראפיק',wrapup:'מסיום הצוותים עד מסירה לניהול הלקוח',account:'ממסירת הטראפיק עד סגירה או סבב נוסף',message:'מענה להודעות אישיות'};
const dayBefore=(now:number,days:number)=>{const date=new Date(now);date.setDate(date.getDate()-days);return dayKey(date);};
export default function ManagerStatistics({data,managerId,initialPerson='all'}:{data:DemoState;managerId:string;initialPerson?:string}){
 const [clock,setClock]=useState(Date.now),[mode,setMode]=useState<DataMode>('demo'),[tab,setTab]=useState(initialPerson==='all'?'overview':'individual');
 const [person,setPerson]=useState(initialPerson),[period,setPeriod]=useState('30'),[client,setClient]=useState('all'),[department,setDepartment]=useState('all');
 const [from,setFrom]=useState(()=>dayBefore(Date.now(),29)),[to,setTo]=useState(()=>dayKey(Date.now()));
 const [host,setHost]=useState<HTMLElement|null>(null);
 useEffect(()=>{setHost(document.getElementById('personal-stats-topnav'));const timer=setInterval(()=>setClock(Date.now()),60000);return()=>clearInterval(timer);},[]);
 useEffect(()=>{setPerson(initialPerson);setTab(initialPerson==='all'?'overview':'individual');setClient('all');},[managerId,initialPerson]);
 const team=managementTeam(data,managerId),traffic=team.kind==='traffic',label=traffic?'הטראפיק':'ניהול הלקוח';
 const calendarDay=dayKey(clock),store=useMemo(()=>mode==='demo'?demoAnalytics(data,new Date(calendarDay+'T12:00:00')):initializeAnalytics(data).analytics!,[data,mode,calendarDay]);
 const filters:AnalyticsFilters={from,to,client,department,team:'all',member:'all',traffic:'all',account:'all'};
 const selectedPerson=team.people.some(u=>u.id===person)?person:team.people[0]?.id||'';
 const report=useMemo(()=>managerStatistics(data,store,managerId,filters,clock,tab==='individual'?selectedPerson:'all'),[data,store,managerId,from,to,client,department,clock,tab,selectedPerson]);
 const clientChoices=useMemo(()=>managerStatistics(data,store,managerId,{...filters,client:'all'},clock).clients,[data,store,managerId,from,to,department,clock]);
 const picked=team.people.find(u=>u.id===selectedPerson),primary=report.metrics.find(m=>m.kind===(traffic?'traffic':'account'));
 const message=report.metrics.find(m=>m.kind==='message');
 const responseHighlights=traffic?[
  {label:'מכניסת בריף ועד טיפול',value:report.process.totals.trafficDecisionMean,count:report.process.totals.trafficDecisions},
  {label:'מסיום הצוותים עד סגירת הטראפיק',value:report.process.totals.wrapupMean,count:report.metrics.find(m=>m.kind==='wrapup')?.stats.count||0},
  {label:'מענה להודעות אישיות בצ׳אט',value:message?.stats.count?message.stats.mean:null,count:message?.stats.count||0},
  {label:'מחזור חיים ממוצע · עד מסירה לניהול הלקוח',value:report.process.totals.trafficDeliveryMean,count:report.process.totals.trafficDeliveries}
 ]:[
  {label:'השלמות לאחר החזרה',value:report.process.totals.returnResubmittedMean,count:report.process.rows.flatMap(r=>r.returnResubmitted).length},
  {label:'המשך טיפול אחרי מסירה',value:report.process.totals.accountHandlingMean,count:primary?.stats.count||0},
  {label:'מענה להודעות אישיות בצ׳אט',value:message?.stats.count?message.stats.mean:null,count:message?.stats.count||0}
 ];
 const range=(value:string)=>{setPeriod(value);if(value==='custom')return;setFrom(value==='all'?'':dayBefore(clock,Number(value)-1));setTo(dayKey(clock));};
 const teamInsights:{kind:'attention'|'suggestion'|'praise';title:string;text:string;action?:string;actionLabel?:string}[]=[];
 {const rows=report.comparison,pct=(a:number,b:number)=>b?Math.round(a/b*100):0;
  if(report.oldest!==null&&report.oldest>=8)teamInsights.push({kind:'attention',title:'בקשה פתוחה ממתינה '+statHours(report.oldest),text:'זו הבקשה הוותיקה ביותר בצוות. כדאי לבדוק מה מעכב אותה ומי יכולה לטפל בה עכשיו.'});
  const open=rows.reduce((a,p)=>a+p.open,0);if(rows.length>1&&open){const top=[...rows].sort((a,b)=>b.open-a.open)[0],low=[...rows].sort((a,b)=>a.open-b.open)[0],avg=open/rows.length;
   if(top.open>avg*1.2)teamInsights.push({kind:'suggestion',title:'העומס לא מתחלק שווה',text:top.user.name+' מחזיקה '+top.open+' בריפים פתוחים, '+pct(top.open,open)+'% מהצוות, מול '+low.open+' אצל '+low.user.name+'. כדאי לשקול העברה של חלק מהבריפים.',action:'comparison',actionLabel:'להשוואת העובדות'});
   else teamInsights.push({kind:'praise',title:'העומס מאוזן בצוות',text:'הבריפים הפתוחים מתחלקים באופן דומה: '+rows.map(p=>p.user.name.split(' ')[0]+' '+p.open).join(', ')+'.'});}
  const pend=[...rows].sort((a,b)=>b.pending-a.pending)[0];if(pend&&pend.pending>=2&&pend.pending>=rows.reduce((a,p)=>a+p.pending,0)*.6)teamInsights.push({kind:'attention',title:'רוב הבקשות הממתינות אצל '+pend.user.name.split(' ')[0],text:pend.pending+' בקשות ממתינות לטיפולה. כדאי לבדוק אם אפשר לפנות לה זמן או להעביר חלק מהבקשות.'});
  for(const metric of report.metrics){const vals=rows.map(p=>({p,m:p.metrics.find(m=>m.kind===metric.kind)})).filter(x=>x.m&&x.m.stats.count>=5);if(vals.length<2)continue;const avg=vals.reduce((a,x)=>a+x.m!.stats.mean,0)/vals.length;const slow=vals.sort((a,b)=>b.m!.stats.mean-a.m!.stats.mean)[0];if(slow.m!.stats.mean>avg*1.25)teamInsights.push({kind:'suggestion',title:'זמן ארוך מהממוצע אצל '+slow.p.user.name.split(' ')[0],text:kindNames[metric.kind]+': '+statHours(slow.m!.stats.mean)+' בממוצע, מול '+statHours(avg)+' בצוות. כדאי לבדוק אילו בריפים מאריכים את הזמן.'});}
  if(!teamInsights.length)teamInsights.push({kind:'praise',title:'אין חריגות בצוות',text:'בחיתוך הנבחר אין עומס חריג, המתנות ארוכות או זמני טיפול חריגים.'});}
 const go=(id:string)=>{setTab(id);if(id==='individual'&&!selectedPerson)setPerson(team.people[0]?.id||'');};
 const exportRows=()=>[
  ['Briefly · '+label,mode==='demo'?'נתוני המחשה פיקטיביים':'תיעוד הפעולות בדמו'],['מתאריך',from||'תחילת התיעוד','עד תאריך',to],['בחירה',tab==='individual'?picked?.name||'אין עובדות':'כל הצוות'],
  ['עובדת','בריפים בחיתוך','בריפים פתוחים','טיפולים שהושלמו','בקשות ממתינות'],
  ...report.comparison.filter(p=>tab!=='individual'||p.user.id===selectedPerson).map(p=>[p.user.name,p.briefs,p.open,p.handled,p.pending]),[],
  ['סוג טיפול','מקרים שהושלמו','ממוצע שעות','חציון שעות','אחוזון 90 בשעות','ממתינים'],
  ...report.metrics.map(m=>[kindNames[m.kind]||m.kind,m.stats.count,m.stats.count?m.stats.mean:'',m.stats.count?m.stats.median:'',m.stats.count?m.stats.p90:'',m.pending]),[],
  ['מדדי תהליך','ממוצע שעות','מקרים'],...responseHighlights.map(m=>[m.label,m.value??'',m.count]),[],
  ['מצב בריף','מספר בריפים'],...statusDistribution.map(item=>[item.label,item.value]),[],
  ['טווח המתנה','מספר בקשות'],...waitingDistribution.map(item=>[item.label,item.value]),
  [],['הזמנים קלנדריים, כוללים המתנות ואינם שעות עבודה פעילות.']
 ];
 const nav=<div className="personal-view-tabs" role="group" aria-label={'נתוני צוות '+label}>{topics.map(([id,title])=><button type="button" key={id} aria-pressed={tab===id} onClick={()=>go(id)}>{title}</button>)}</div>;
 const statusDistribution=Object.entries(STAGES).map(([id,label])=>({label,value:report.rows.filter(r=>r.state.stage===id).length})).filter(item=>item.value);
 const waitingDistribution=durationBands(report.responses.pending.map(r=>r.hours));
 const pendingCharts=<div className="stats-mini-grid"><div><h4>בקשות ממתינות לפי סוג טיפול</h4><HorizontalChart of="sum" unit="בקשות" items={report.metrics.map(m=>({label:kindNames[m.kind]!,value:m.pending}))}/></div><div><h4>התפלגות משך ההמתנה</h4><HorizontalChart of="sum" unit="בקשות" items={waitingDistribution}/></div></div>;

 return <StatisticsWorkspace className="personal-statistics manager-statistics">
  <div className="statistics-top"><div className="personal-head"><h1>מבט כללי · {label}</h1><div className="personal-head-actions"><div className="stats-mode" role="group" aria-label="מקור הנתונים"><button aria-pressed={mode==='demo'} onClick={()=>setMode('demo')}>נתוני המחשה</button><button aria-pressed={mode==='recorded'} onClick={()=>setMode('recorded')}>תיעוד בדמו</button></div><ExportButtons rows={exportRows} title={'Briefly - '+label+' - '+to}/></div></div>
   <div className="personal-filter-row"><label>תקופה<MenuSelect value={period} onChange={e=>range(e.target.value)}>{[['1','היום'],['7','7 ימים אחרונים'],['30','30 ימים אחרונים'],['90','90 ימים אחרונים'],['365','שנה'],['all','כל התיעוד'],['custom','טווח מותאם']].map(([id,title])=><option key={id} value={id}>{title}</option>)}</MenuSelect></label><label>מתאריך<DateField value={from} onChange={e=>{setFrom(e.target.value);setPeriod('custom');}}/></label><label>עד תאריך<DateField value={to} onChange={e=>{setTo(e.target.value);setPeriod('custom');}}/></label><label>לקוח<MenuSelect value={client} onChange={e=>setClient(e.target.value)}><option value="all">כל לקוחות הצוות</option>{clientChoices.map(c=><option key={c.name}>{c.name}</option>)}</MenuSelect></label><label>סוג בריף<MenuSelect value={department} onChange={e=>setDepartment(e.target.value)}><option value="all">כל הסוגים</option>{Object.entries(DEPTS).filter(([id])=>id!=='combined').map(([id,title])=><option key={id} value={id}>{title}</option>)}</MenuSelect></label></div>
   <p className="stats-note">נתוני הטיפול של {team.people.map(u=>u.name).join(' ו')||'הצוות שלך'} בלבד · הזמנים כוללים המתנות, לילות וסופי שבוע, ואינם שעות עבודה פעילות.</p>
   {host?createPortal(nav,host):nav}
  </div>
  <div className="statistics-scroll" key={tab}>
   {!report.valid&&<p role="alert" className="stats-empty">יש לבחור טווח תאריכים תקין.</p>}
   {!team.people.length&&<p className="stats-empty">לא הוגדרו עובדות בצוות שבאחריותך.</p>}
   {tab==='individual'&&<ManagerStatisticsPerson people={team.people} selectedId={selectedPerson} onSelect={setPerson} role={traffic?'טראפיק':'ניהול לקוח'}/>}
   {['overview','individual'].includes(tab)&&<>
    <section className="personal-kpis" aria-label="סיכום פעילות המחלקה">{[
     [traffic?'מכניסת בריף ועד טיפול':'המשך טיפול אחרי מסירה',statHours(primary?.stats.count?primary.stats.mean:null),(primary?.stats.count||0)+' מקרים שנמדדו'],
     ['בריפים בחיתוך הנבחר',report.briefCount,report.open+' מתוכם פתוחים'],
     ['עברו לסבב נוסף',report.followups,report.briefCount?Math.round(report.followups/report.briefCount*100)+'% מהבריפים בחיתוך':'אין מדידות בתקופה'],
     ['ממוצע מענה בצ׳אט',statHours(message?.stats.count?message.stats.mean:null),(message?.stats.count||0)+' מענים · '+(message?.pending||0)+' ממתינים']
    ].map(([title,value,note])=><article key={title}><span>{title}</span><strong>{value}</strong><small>{note}</small></article>)}</section>
    <div className="personal-chart-grid">
     <MetricPanel wide title="מה קרה בכל יום?" note="בריפים באחריות העובדות שבחיתוך הנבחר"><DailyActivityChart rows={report.daily}/></MetricPanel>
     <MetricPanel title="כמה סבבים עברו הבריפים?" note="כל בריף נספר פעם אחת לפי הסבב בסוף התקופה"><RoundsChart rounds={report.rows.map(r=>r.state.round)}/></MetricPanel>
     <MetricPanel title="ממוצעי התגובה במחלקה" note="אותם מדדי טיפול כמו בסטטיסטיקה האישית; הממוצע מחושב מכל המקרים יחד"><HorizontalChart items={report.metrics.map(m=>({label:kindNames[m.kind]!,value:m.stats.count?m.stats.mean:null,detail:m.stats.count+' מקרים שהושלמו'}))} format={statHours}/></MetricPanel>
     <MetricPanel title="טיפולים שהושלמו לפי סוג"><HorizontalChart of="sum" unit="טיפולים" items={report.metrics.map(m=>({label:kindNames[m.kind]!,value:m.stats.count,detail:m.pending+' בקשות ממתינות'}))}/></MetricPanel>
     <MetricPanel title={traffic?'החלטות הטראפיק':'המשך הטיפול מול הלקוח'}>{traffic?<HorizontalChart of="sum" unit="החלטות" items={[{label:'בריפים ועדכונים שאושרו',value:report.approved},{label:'החזרות להשלמות',value:report.returned}]}/>:<><HorizontalChart items={report.metrics.filter(m=>m.kind==='account').map(m=>({label:'נסגרו או עברו לסבב נוסף',value:m.stats.count,detail:m.pending+' ממתינים להמשך טיפול'}))}/><p className="stats-note">{ACCOUNT_RESPONSE_NOTE}</p></>}</MetricPanel>
     <MetricPanel wide title="התפלגות הבריפים לפי מצב" note="כל בריף נספר פעם אחת לפי מצבו בסוף התקופה שנבחרה"><HorizontalChart of={report.briefCount} items={statusDistribution}/></MetricPanel>
     <MetricPanel wide title="ממתינים לטיפול במחלקה" note="בקשות שמופנות לעובדות הצוות בלבד">{pendingCharts}</MetricPanel>
    </div>
   </>}
   {tab==='process'&&<WorkflowProcess rows={report.process.rows} perspective={traffic?'traffic':'account'} audience="team"/>}
   {tab==='comparison'&&(()=>{const rows=report.comparison;type P=typeof rows[number];
    const mean=(p:P,kind:string)=>{const m=p.metrics.find(m=>m.kind===kind);return m&&m.stats.count?m.stats.mean:null;};
    const box=(title:string,note:string,f:(p:P)=>number|null,fmt0?:(n:number)=>string)=>{const vals=rows.map(f).filter((x):x is number=>x!==null);const avg=vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:null;const total=vals.reduce((a,b)=>a+b,0);const share=!fmt0&&total>0;const fmt=(n:number)=>(fmt0||statNumber)(n)+(share?' · '+statNumber(Math.round(n/total*1000)/10)+'%':'');return <MetricPanel key={title} title={title} note={note}><HorizontalChart items={[...rows.map(p=>({label:p.user.name,value:f(p),detail:p.briefs+' בריפים בחיתוך'}))]} format={fmt} average={avg} averageLabel='ממוצע הצוות' averageFormat={fmt0||statNumber}/></MetricPanel>;};
    return <div className="personal-chart-grid team-compare-grid">{box('בריפים פתוחים','בריפים פתוחים בחיתוך שנבחר',p=>p.open)}{box('טיפולים שהושלמו','כולל מענה להודעות אישיות',p=>p.handled)}{box('בקשות ממתינות','בקשות פתוחות שממתינות לטיפול',p=>p.pending)}{report.metrics.map(metric=>box(({traffic:'מקבלת בריף\nעד החלטת הטראפיק',wrapup:'מסיום הצוותים\nעד מסירה לניהול הלקוח'} as Record<string,string>)[metric.kind]||kindNames[metric.kind]!,'ממוצע זמן הטיפול · באותה תקופה ובאותו חיתוך',p=>mean(p,metric.kind),statHours))}</div>;})()}
   {tab==='response'&&<section className="personal-kpis traffic-response-kpis">{responseHighlights.map(m=><article key={m.label}><span>{m.label}</span><strong>{statHours(m.value)}</strong><small>ממוצע · {m.count} מקרים</small></article>)}</section>}
   {tab==='response'&&<div className="personal-chart-grid">{report.metrics.map(m=><MetricPanel key={m.kind} title={kindNames[m.kind]!} note={m.stats.count+' מקרים שהושלמו · '+m.pending+' ממתינים'}><HorizontalChart items={[{label:'ממוצע',value:m.stats.count?m.stats.mean:null},{label:'חציון',value:m.stats.count?m.stats.median:null},{label:'אחוזון 90',value:m.stats.count?m.stats.p90:null}]} format={statHours}/></MetricPanel>)}<MetricPanel wide title="ניתוח ההמתנות במחלקה">{pendingCharts}</MetricPanel></div>}
   {tab==='clients'&&<div className="personal-chart-grid"><MetricPanel title="התפלגות הסבבים"><RoundsChart rounds={report.rows.map(r=>r.state.round)}/></MetricPanel><MetricPanel title="סבבי המשך לפי לקוח"><HorizontalChart items={report.clients.map(c=>({label:c.name,value:c.followups,valueLabel:shareLabel(c.followups,c.briefs),detail:'מתוך '+c.briefs+' בריפים בחיתוך'}))}/></MetricPanel><MetricPanel title="בריפים באחריות הצוות לפי לקוח"><HorizontalChart of="sum" items={report.clients.map(c=>({label:c.name,value:c.briefs,detail:c.pending+' בקשות ממתינות'}))}/></MetricPanel><MetricPanel title="טיפולים שהושלמו לפי לקוח"><HorizontalChart of="sum" unit="טיפולים" items={report.clients.map(c=>({label:c.name,value:c.handled}))}/></MetricPanel></div>}

   <p className="stats-note">{mode==='demo'?'נתוני המחשה פיקטיביים. ':''}— מציין שאין מדידה מלאה. מדידות שתחילתן אינה ידועה אינן נכללות בממוצעים.{!traffic?' '+ACCOUNT_RESPONSE_NOTE:''}</p>
  </div>
  {tab!=='process'&&<InsightRail><div className="manager-insights">{teamInsights.map((x,i)=><article key={i} className={'personal-insight '+x.kind}><h3>{x.title}</h3><p>{x.text}</p>{x.action&&<button type="button" className="btn" onClick={()=>go(x.action!)}>{x.actionLabel}</button>}</article>)}</div></InsightRail>}
 </StatisticsWorkspace>;
}
