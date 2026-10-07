'use client';
import UserAvatar from '@/components/user-avatar';
import MenuSelect from '@/components/menu-select';
import WorkflowFormCatalog from '@/components/workflow-form-catalog';
import BriefFieldsEditor from '@/components/brief-fields-editor';
import {useState} from 'react';
import {Plus,Pencil} from 'lucide-react';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {Input} from '@/components/ui/input';
import {Checkbox} from '@/components/ui/checkbox';
import {DEPTS,ORG_ROLES,saveBriefDepartment,type BriefDepartment,type DemoState} from '@/lib/briefly';
const id=(prefix:string)=>prefix+'-'+(typeof crypto.randomUUID==='function'?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join(''));
export default function BriefConfiguration({data,onChange}:{data:DemoState;onChange:(update:(s:DemoState)=>DemoState)=>void}){
 const [editing,setEditing]=useState<BriefDepartment|null>(null);
 const departments=data.organization?.briefDepartments||[];
 return <div className="brief-configuration"><div className="admin-pastel-head"><div className="admin-pastel-title"><h2>טפסים וסוגי בריפים</h2><p>הטפסים וההודעות בתהליך, מי ממלא כל אחד, ואילו שדות נוספים מופיעים בו</p></div></div><WorkflowFormCatalog data={data} previewVersion={JSON.stringify(data.organization?.briefFields||[])} editor={(formId,title)=><BriefFieldsEditor key={formId} formId={formId} title={title} data={data} onChange={onChange}/>}/>
 <section className="configuration-section"><div className="admin-section-title"><div><h2>מחלקות וסוגי בריפים</h2><p>מחלקה חדשה תופיע בבחירת סוג הבריף. אנשי הצוות שתבחרו יהיו זמינים לשיבוץ בה.</p></div>X</div>
 <div className="configuration-departments">{['creative','studio','combined'].map(key=><div className="configuration-department" key={key}><strong>{DEPTS[key]}</strong><span>סוג בריף קיים</span></div>)}{departments.map(d=><div className="configuration-department" key={d.id}><header><strong>{d.name}</strong><button className="admin-icon-button" aria-label={'עריכת מחלקה '+d.name} onClick={()=>setEditing(d)}><Pencil size={17}/></button></header><span>{d.enabled?'מופיע בסוגי הבריפים':'מוסתר מבריפים חדשים'}</span><p>מנהל מחלקה: {data.organization?.users.find(u=>u.id===d.managerId)?.name||'לא הוגדר'}</p><p>{d.memberIds.map(mid=>data.members.find(m=>m.id===mid)?.name).filter(Boolean).join(' · ')||'טרם נבחרו אנשי צוות'}</p></div>)}</div></section>
 {editing&&<DepartmentEditor value={editing} data={data} onClose={()=>setEditing(null)} onSave={d=>{onChange(s=>saveBriefDepartment(s,d));setEditing(null);}}/>}
 </div>;
}
export function DepartmentEditor({value,data,onClose,onSave}:{value:BriefDepartment;data:DemoState;onClose:()=>void;onSave:(d:BriefDepartment)=>void}){
 const [draft,setDraft]=useState(()=>structuredClone(value)),[error,setError]=useState('');
 const members=data.members.filter(m=>data.organization?.users.some(u=>u.memberId===m.id&&u.active));
 const managers=data.organization?.users.filter(u=>u.active&&['accountManager','trafficManager','studioManager','creativeDirector'].includes(u.role))||[];
 return <Dialog open onOpenChange={open=>!open&&onClose()}><DialogContent className="admin-modal" dir="rtl"><DialogTitle>{data.organization?.briefDepartments?.some(d=>d.id===value.id)?'עריכת מחלקה':'מחלקה חדשה'}</DialogTitle><DialogDescription className="admin-modal-subtitle">שם, מנהל/ת ואנשי הצוות שיופיעו בשיבוץ</DialogDescription><form onSubmit={e=>{e.preventDefault();try{onSave(draft);}catch(e){setError((e as Error).message);}}}><div className="admin-modal-scroll"><div className="admin-form-grid"><label>שם המחלקה וסוג הבריף<Input required autoFocus value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label><label>מנהל/ת המחלקה<MenuSelect value={draft.managerId||''} onChange={e=>setDraft({...draft,managerId:e.target.value})}><option value="">בחירת מנהל/ת</option>{managers.map(u=><option key={u.id} value={u.id}>{u.name} · {u.job||u.jobTitle||ORG_ROLES[u.role]}</option>)}</MenuSelect></label></div><label className="configuration-check"><Checkbox checked={draft.enabled} onCheckedChange={v=>setDraft({...draft,enabled:v===true})}/>הצגה ברשימת סוגי הבריפים</label><fieldset><legend>אנשי צוות במחלקה</legend><div className="configuration-member-options">{members.map(m=><label key={m.id}><Checkbox checked={draft.memberIds.includes(m.id)} onCheckedChange={v=>setDraft({...draft,memberIds:v===true?[...draft.memberIds,m.id]:draft.memberIds.filter(id=>id!==m.id)})}/><UserAvatar id={data.organization?.users.find(u=>u.memberId===m.id)?.id||m.id} name={m.name} className="admin-avatar"/><span>{m.name}<small>{m.role==='קופירייטרים'?'קופי':m.role}</small></span></label>)}</div></fieldset></div>{error&&<p className="admin-error" role="alert">{error}</p>}<div className="admin-modal-actions"><button className="btn green" type="submit">שמירת המחלקה</button></div></form></DialogContent></Dialog>;
}
