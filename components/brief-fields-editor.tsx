'use client';
import {useState,type FormEvent} from 'react';
import MenuSelect from '@/components/menu-select';
import {ChevronDown,Pencil,Plus,Trash2} from 'lucide-react';
import {Input} from '@/components/ui/input';
import {Textarea} from '@/components/ui/textarea';
import {Checkbox} from '@/components/ui/checkbox';
import {Popover,PopoverTrigger,PopoverContent} from '@/components/ui/popover';
import {DEPTS,saveBriefFields,type BriefField,type BriefFieldPlacement,type DemoState} from '@/lib/briefly';

const id=()=> 'field-'+(typeof crypto.randomUUID==='function'?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join(''));
const types:Record<BriefField['type'],string>={text:'טקסט קצר',textarea:'טקסט ארוך',number:'מספר',date:'תאריך',select:'רשימת בחירה'};
const placements:[BriefFieldPlacement,string][]=[
 ['title','אחרי הכותרת'],['identity','אחרי שורת הלקוח ושם הבריף'],['brief-meta','אחרי סוג הבריף, מספרו ומועד ההגשה'],
 ['background','אחרי הרקע ומטרת הבריף'],['task','אחרי המשימה עכשיו'],['roles','אחרי בעלי התפקידים הנדרשים'],
 ['details','אחרי הגורמים המאשרים'],['deliverables','אחרי התוצרים הנדרשים'],['bottom','אחרי החומרים והקישורים']
];
const blank=(formId='brief'):BriefField=>({id:id(),formId,label:'',help:'',type:'text',required:false,departments:[],options:[],enabled:true,placement:formId==='brief'?'details':'bottom'});

export default function BriefFieldsEditor({data,onChange,formId='brief',title='הבריף'}:{data:DemoState;onChange:(update:(s:DemoState)=>DemoState)=>void;formId?:string;title?:string}){
 const allFields=data.organization?.briefFields||[];
 const fields=allFields.filter(f=>(f.formId||'brief')===formId);
 const [draft,setDraft]=useState<BriefField>(()=>blank(formId)),[editingId,setEditingId]=useState<string|null>(null),[deletingId,setDeletingId]=useState<string|null>(null),[locationOpen,setLocationOpen]=useState(false),[error,setError]=useState('');
 const update=(patch:Partial<BriefField>)=>setDraft(value=>({...value,...patch}));
 const reset=()=>{setDraft(blank(formId));setEditingId(null);setDeletingId(null);setError('');};
 const save=(next:BriefField[])=>{try{onChange(s=>saveBriefFields(s,[...allFields.filter(f=>(f.formId||'brief')!==formId),...next.map(f=>({...f,formId}))]));setError('');return true;}catch(e){setError((e as Error).message);return false;}};
 const submit=(e:FormEvent)=>{e.preventDefault();const next=editingId?fields.map(f=>f.id===editingId?draft:f):[...fields,draft];if(save(next))reset();};
 const remove=(field:BriefField)=>{if(save(fields.filter(f=>f.id!==field.id))){setDeletingId(null);if(editingId===field.id)reset();}};
 const edit=(field:BriefField)=>{setDraft({...field,options:[...field.options],departments:[...field.departments]});setEditingId(field.id);setError('');};
 const toggleDepartment=(key:string,checked:boolean)=>update({departments:checked?draft.departments.length?[...draft.departments,key]:[key]:draft.departments.filter(d=>d!==key).length?draft.departments.filter(d=>d!==key):[]});
 return <div className="workflow-field-editor" dir="rtl">
  <div className="workflow-editor-heading"><h3>שדות נוספים בטופס</h3><button type="button" className="workflow-add-field" onClick={reset}><Plus size={14}/>הוספת שדה</button></div>
  <p className="workflow-core-note">שדות הבסיס והפעולות של הטופס נשארים במקומם. שדות חדשים יישמרו יחד עם הפעולה ויופיעו בפרטי הבריף.</p>
  <form className="workflow-field-form" onSubmit={submit}>
   <h4>{editingId?'עריכת שדה':'שדה '+(fields.length+1)}</h4>
   <label>כותרת השדה<Input autoComplete="off" value={draft.label} onChange={e=>update({label:e.target.value})} placeholder="למשל: בקשות מיוחדות מהלקוח"/></label>
   <label>טקסט הסבר קצר<Textarea rows={2} value={draft.help||''} onChange={e=>update({help:e.target.value})} placeholder="הסבר קצר למילוי השדה"/></label>
   <label>סוג השדה<MenuSelect value={draft.type} onChange={e=>update({type:e.target.value as BriefField['type']})}>{Object.entries(types).map(([key,label])=><option value={key} key={key}>{label}</option>)}</MenuSelect></label>
   {draft.type==='select'&&<label>אפשרויות לבחירה - כל אפשרות בשורה<Textarea rows={3} value={draft.options.join('\n')} onChange={e=>update({options:e.target.value.split('\n')})}/></label>}
   <div className="workflow-field-row"><span>חובת מילוי</span><label className="workflow-required-check"><Checkbox checked={draft.required} onCheckedChange={v=>update({required:v===true})}/>שדה חובה</label></div>
   <div className="workflow-field-row"><span>רלוונטיות</span><Popover><PopoverTrigger asChild><button type="button" className="workflow-picker-button" aria-label="בחירת סוגי הבריפים הרלוונטיים">{!draft.departments.length?'כל הבריפים':draft.departments.map(d=>DEPTS[d]||d).join(' · ')}<ChevronDown size={16}/></button></PopoverTrigger><PopoverContent dir="rtl" align="start" className="workflow-options-popover"><strong>רלוונטיות השדה</strong><label><Checkbox checked={!draft.departments.length} onCheckedChange={v=>{if(v===true)update({departments:[]});}}/>כל הבריפים</label>{Object.entries(DEPTS).map(([key,label])=><label key={key}><Checkbox checked={draft.departments.includes(key)} onCheckedChange={v=>toggleDepartment(key,v===true)}/>{label}</label>)}</PopoverContent></Popover></div>
   {formId==='brief'&&<div className="workflow-field-row"><span>מיקום בטופס</span><Popover open={locationOpen} onOpenChange={setLocationOpen}><PopoverTrigger asChild><button type="button" className="workflow-picker-button" aria-label="בחירת מיקום השדה בטופס">{placements.find(([key])=>key===(draft.placement||'bottom'))?.[1]}<ChevronDown size={16}/></button></PopoverTrigger><PopoverContent dir="rtl" align="start" className="workflow-options-popover workflow-placement-popover"><strong>מיקום בטופס</strong>{placements.map(([key,label])=><button type="button" className={draft.placement===key?'chosen':''} onClick={()=>{update({placement:key});setLocationOpen(false);}} key={key}>{label}</button>)}</PopoverContent></Popover></div>}
   <label className="workflow-visible-check"><Checkbox checked={draft.enabled} onCheckedChange={v=>update({enabled:v===true})}/>מוצג בטופס</label>
   {error&&<p className="admin-error" role="alert">{error}</p>}
   <div className="workflow-editor-actions"><button type="submit" className="btn green">{editingId?'שמירת שינויים':'אישור והוספה'}</button><button type="button" className="btn" onClick={reset}>ביטול</button></div>
  </form>
  {!!fields.length&&<div className="workflow-added-fields"><h4>שדות שנוספו</h4>{fields.map((field,i)=><div className="workflow-added-field" key={field.id}><span>שדה {i+1} - {field.label}{!field.enabled?' (מוסתר)':''}</span><div>{deletingId===field.id?<><button type="button" onClick={()=>remove(field)}>לאשר מחיקה</button><button type="button" onClick={()=>setDeletingId(null)}>ביטול</button></>:<><button type="button" onClick={()=>edit(field)} aria-label={'עריכת '+field.label}><Pencil size={14}/> עריכה</button><button type="button" onClick={()=>setDeletingId(field.id)} aria-label={'מחיקת '+field.label}><Trash2 size={14}/> מחיקה</button></>}</div></div>)}</div>}
 </div>;
}
