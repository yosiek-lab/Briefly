import type {DemoState} from './briefly';
import {dayKey,type AnalyticsFilters} from './analytics.ts';
export type QueryGroup='client'|'person'|'day'|'month'|'brief';
export type QueryMetric='briefs'|'hours'|'rounds'|'returns'|'late';
export type StatsQuery={ok:true;filters:AnalyticsFilters;group:QueryGroup;metric:QueryMetric;description:string[]}|{ok:false;message:string};
// A deliberately bounded demo parser, not an LLM. Unsupported requests fail visibly.
export function interpretStatsQuery(input:string,s:DemoState,now=new Date()):StatsQuery{
 const q=input.trim().replace(/[?״"׳']/g,'').replace(/\s+/g,' ');
 const fail=(message:string):StatsQuery=>({ok:false,message});
 if(!q)return fail('כתבו מה תרצו לבדוק.');
 if(/למה|מדוע|סיב(?:ה|ות)|רווח|עלו(?:ת|יות)|שכר|משכורת|יעיל|איכות|הכי טוב|הכי גרוע|מחק|סיסמ/.test(q))return fail('הדמו יכול לפלח כמויות, שעות, סבבים, איחורים והשלמות. סיבות, איכות ועלויות דורשות מידע נוסף שאינו מתועד.');
 if(!/בריפ|שעות|זמן עבודה|סבב|השלמות|איחור/.test(q))return fail('הבקשה עדיין אינה נתמכת בדמו. נסו למשל: ״פילוח הבריפים שיניב אשואל עבד עליהם בחודש האחרון לפי לקוחות״.');
 if(/סיימ|נסגר|נמסר|הוקפ|ממתינ|אושר|המתנ|תגובה|אישור|הכי|ממוצע|חציון/.test(q))return fail('הניסוח הזה עדיין אינו נתמך בתיבה. מדדי סיום, ממוצעים וזמני תגובה זמינים בלשוניות הניתוח שמתחתיה.');
 if(/\d{1,4}[./-]\d{1,2}|ינואר|פברואר|מרץ|אפריל|מאי|יוני|יולי|אוגוסט|ספטמבר|אוקטובר|נובמבר|דצמבר/.test(q))return fail('לתאריכים מפורשים השתמשו בפילטרי התאריך בעמוד. בתיבה אפשר לבקש היום, השבוע, החודש, החודש הקודם או מספר ימים אחרונים.');
 const normalize=(text:string)=>text.replace(/[?״"׳']/g,'');
 const matchedMembers=s.members.filter(m=>q.includes(normalize(m.name))||q.split(' ').some(w=>[m.name.split(' ')[0],'ש'+m.name.split(' ')[0],'ל'+m.name.split(' ')[0]].includes(w)));
 if(matchedMembers.length>1)return fail('זוהו כמה אנשי צוות. בדמו אפשר לבקש אדם אחד בכל שאלה, או להשוות באותו מקצוע במסך ״אנשים ותפוקה״.');
 const member=matchedMembers[0];
 const clients=[...new Set(s.briefs.map(b=>b.client).filter(Boolean))].filter(c=>q.includes(normalize(c)));
 if(clients.length>1)return fail('להשוואת כמה לקוחות השתמשו בכרטיס ההשוואה במסך ״לקוחות וסבבים״. בתיבה אפשר לבחור לקוח אחד או את כלל הלקוחות.');
 const namedTarget=/בריפים? (?:ש[א-ת]+|של [א-ת]+)|(?:שעות|העבודה) של [א-ת]+|לקוח [א-ת]+/.test(q)&&!/בריפים? ש(?:הוחזרו|נסגרו|איחרו|נמסרו|טופלו|בוצעו)|של (?:כל|הצוות|הלקוחות|הבריפים)/.test(q);
 if(namedTarget&&!member&&!clients.length)return fail('לא זוהה שם של איש צוות או לקוח מתוך הדמו. כתבו את השם המלא כפי שמופיע במערכת.');
 const to=dayKey(now),fromDate=new Date(now);fromDate.setDate(fromDate.getDate()-29);let from=dayKey(fromDate),until=to,period='30 הימים האחרונים';
 if(/היום/.test(q)){from=to;period='היום';}
 else if(/אתמול/.test(q)){fromDate.setTime(now.getTime());fromDate.setDate(fromDate.getDate()-1);from=until=dayKey(fromDate);period='אתמול';}
 else if(/החודש הקודם|חודש שעבר/.test(q)){const d=new Date(now.getFullYear(),now.getMonth(),0);until=dayKey(d);from=until.slice(0,7)+'-01';period='החודש הקודם';}
 else if(/החודש/.test(q)&&!/האחרון/.test(q)){from=to.slice(0,7)+'-01';period='החודש';}
 else if(/השבוע/.test(q)){const d=new Date(now);d.setDate(d.getDate()-d.getDay());from=dayKey(d);period='השבוע';}
 else if(/שבוע האחרון/.test(q)){const d=new Date(now);d.setDate(d.getDate()-6);from=dayKey(d);period='7 הימים האחרונים';}
 else if(/כל התקופה|כל התיעוד/.test(q)){from='';period='כל התיעוד';}
 const days=q.match(/(\d+) (?:הימים|ימים) (?:האחרונים|אחרונים)/);if(days){const n=Number(days[1]);if(n<1||n>365)return fail('בחרו תקופה בין יום אחד לשנה.');const d=new Date(now);d.setDate(d.getDate()-n+1);from=dayKey(d);period=n+' הימים האחרונים';}
 if(/השנה|שנה האחרונה/.test(q))return fail('לניתוח שנתי בחרו טווח תאריכים בפילטרים. התיבה תומכת כעת בימים, שבוע וחודש.');
 let group:QueryGroup=/לפי לקוח/.test(q)?'client':/לפי (?:איש|אנשי|עובד)|כל (?:איש צוות|עובד)/.test(q)?'person':/לפי יום|יומי/.test(q)?'day':/לפי חודש|חודשי/.test(q)?'month':'brief';
 if(/לפי/.test(q)&&group==='brief'&&!/לפי בריף|לפי בריפים/.test(q))return fail('החלוקה הנתמכת היא לפי לקוח, איש צוות, יום, חודש או בריף.');
 const metric:QueryMetric=/השלמות|הוחזר/.test(q)?'returns':/איחור|איחרו|דדליין|דד ליין/.test(q)?'late':/סבב/.test(q)?'rounds':/שעות|זמן עבודה/.test(q)?'hours':'briefs';
 if((group==='day'||group==='month')&&metric!=='hours'&&metric!=='briefs')return fail('הפילוח היומי והחודשי בתיבה תומך כרגע בשעות עבודה או בכמות בריפים עם עבודה מתועדת.');
 if(group==='person'&&['returns','late'].includes(metric))return fail('החזרות ואיחורים נמדדים ברמת הבריף. זמני טיפול של בעלי תפקידים זמינים במסך ״זמני תגובה״.');
 const profession=!member&&/ארטים|אנשי ארט/.test(q)?'ארט':!member&&/אנשי קופירייטרים/.test(q)?'קופירייטרים':undefined;
 const workedOnly=!!member||!!profession||/עבד|טיפל/.test(q)||metric==='hours'||group==='person'||group==='day'||group==='month';
 const filters:AnalyticsFilters={from,to:until,client:clients[0]||'all',department:'all',team:'all',member:member?.id||'all',traffic:'all',account:'all',workedOnly,profession};
 return {ok:true,filters,group,metric,description:[member?.name||profession||'כל אנשי הצוות',clients[0]||'כל הלקוחות',period,workedOnly?'רק בריפים עם עבודה מתועדת בתקופה':'בריפים בטיפול או בפעילות בתקופה']};
}
