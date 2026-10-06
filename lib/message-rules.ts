import type {Message} from './briefly';

export function isRoundSummaryMessage(m:Message){if(m.system===false&&!m.kind)return false;return m.kind==='round-summary'||/(?:^|\n)סיכום סבב \d+\s*\n/.test(m.text);}
// Old generated notices are recognized on read, without reclassifying human conversations.
export function isSystemMessage(m:Message){if(['brief-return','revision-return','brief-assignment','brief-receipt'].includes(m.kind||''))return false;if(m.system===false&&!m.kind)return false;return !!m.system||!!m.kind||isRoundSummaryMessage(m)||m.id.startsWith('round-chat-')&&/^סבב \d+ הסתיים\./.test(m.text)||/^(?:noa-review-|studio-review-|noa-completed-|completion-)/.test(m.id)||/^(?:הבריף נסגר סופית|עודכנו הערות הטראפיק בסיכום|ההקפאה הוסרה באישור|בריף מוקפא -|נשלח עדכון לבריף הפעיל|נשלחו תיקונים לבריף המוקפא|הבריף עודכן באישור|הבריף הוחזר להשלמות:|העדכון הוחזר להשלמות:)/.test(m.text);}
export function normalizeSystemMessage(m:Message):Message{
 if(!isSystemMessage(m))return m;
 let text=m.text.replace(/\s*(?:אנא עדכני|נא לעדכן) אם (?:אפשר לסגור או שנדרש סבב נוסף|נדרש סבב נוסף או שאפשר לסגור)\.?/g,'');
 text=text.replace(/^.+?, הביצוע הסתיים והבריף ממתין להמשך טיפולך\. סיכום סבב (\d+) זמין בבריף\./,'סבב $1 הסתיים. החומרים וסיכום הסבב הועברו לניהול הלקוח.');
 text=text.replace('נדרש אישורך לפני העברתו לצוותים.','העדכון ממתין לאישור הטראפיק לפני העברתו לצוותים.').replace('יש לבדוק את השינויים ולאשר חזרה לעבודה או להחזיר לתיקונים נוספים.','העדכון ממתין להחלטת הטראפיק.');
 return {...m,text,system:true,recipient:'all',recipients:undefined,resolved:true};
}
// Legacy "all" means chat-only. "everyone" is an explicit recipient snapshot at send time.
export function messageTargets(m:Message){return isSystemMessage(m)||m.recipient==='all'?[]:m.recipient==='everyone'?(m.recipients||[]):[m.recipient];}
export function messageResolvedFor(m:Message,id:string){return m.recipient==='everyone'?!!m.resolutions?.[id]:m.resolved;}
export function resolveMessageFor(m:Message,id:string,time=new Date().toISOString()):Message{
 // Assignment receipt is acknowledged explicitly, never by viewing, replying or dismissing.
 if(m.kind==='brief-assignment')return m;
 if(!messageTargets(m).includes(id))return m;
 if(m.recipient!=='everyone')return {...m,resolved:true,resolvedBy:id,resolvedAt:time};
 const resolutions={...m.resolutions,[id]:time};
 return {...m,resolutions,resolved:(m.recipients||[]).every(target=>!!resolutions[target])};
}
