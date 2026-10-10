'use client';
import {useEffect,useRef,useState,type ChangeEvent,type FormEvent} from 'react';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import UserAvatar from '@/components/user-avatar';
import {demoProfilePhoto} from '@/lib/user-appearance';
import {BACKGROUND_IMAGES,APPEARANCE_COLORS,DEFAULT_APPEARANCE,PANEL_ALPHA_DEFAULT,PANEL_ALPHA_MIN,appearanceImage,type DashboardAppearance} from '@/lib/dashboard-appearance';
import {ORG_ROLES,isFemaleName,type OrgUser} from '@/lib/briefly';
import {listPersonalBackgrounds,savePersonalBackground,removePersonalBackground,type PersonalBackground} from '@/lib/personal-backgrounds';

export type ProfileDetails={firstName:string;lastName:string;email:string;phone:string;jobTitle:string;photo:string|null;demoPortrait?:number;appearance:DashboardAppearance;address?:'m'|'f'};
export default function ProfilePersonalization({user,department,onSave,onClose,onPreview}:{user:OrgUser;department?:string;onSave:(details:ProfileDetails)=>void;onClose:()=>void;onPreview?:(appearance:DashboardAppearance|null)=>void}){
 const initialPhoto=user.photo?{src:user.photo,portrait:user.demoPortrait}:user.photoRemoved?null:demoProfilePhoto(user.id);
 const names=user.name.trim().split(/\s+/),[firstName,setFirstName]=useState(names[0]||''),[lastName,setLastName]=useState(names.slice(1).join(' ')),[email,setEmail]=useState(user.email),[phone,setPhone]=useState(user.phone||''),[jobTitle,setJobTitle]=useState(user.jobTitle||'');
 const [address,setAddress]=useState<'m'|'f'>(user.address||(isFemaleName(user.name)?'f':'m'));
 const [photo,setPhoto]=useState(initialPhoto?.src||null),[portrait,setPortrait]=useState(initialPhoto?.portrait),[appearance,setAppearance]=useState<DashboardAppearance>(user.appearance||DEFAULT_APPEARANCE),[personalBackgrounds,setPersonalBackgrounds]=useState<PersonalBackground[]>([]),[screen,setScreen]=useState<'details'|'appearance'>('details'),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const photoInput=useRef<HTMLInputElement>(null),backgroundInput=useRef<HTMLInputElement>(null),serial=useRef(0),savedAppearance=useRef(user.appearance||DEFAULT_APPEARANCE);
 useEffect(()=>{let mounted=true;(async()=>{try{
  let items=await listPersonalBackgrounds(user.id);
  const current=user.appearance;
  if(current?.type==='image'&&current.value.startsWith('data:')&&!items.some(item=>item.dataUrl===current.value)){
   await savePersonalBackground(user.id,'התמונה האישית שלי',current.value);
   items=await listPersonalBackgrounds(user.id);
  }
  if(mounted)setPersonalBackgrounds(items);
 }catch{if(mounted)setError('לא ניתן לפתוח את מאגר הרקעים האישי בדפדפן הזה.');}})();return()=>{mounted=false;};},[user.id]);
 function previewAppearance(next:DashboardAppearance){setAppearance(next);onPreview?.(next);}
 function appearanceDetails(next:DashboardAppearance):ProfileDetails{return {firstName:names[0]||'',lastName:names.slice(1).join(' '),email:user.email,phone:user.phone||'',jobTitle:user.jobTitle||'',photo:initialPhoto?.src||null,demoPortrait:initialPhoto?.portrait,appearance:next};}
 async function removeImage(item:PersonalBackground){setError('');setBusy(true);try{
  const active=savedAppearance.current.type==='image'&&savedAppearance.current.value===item.dataUrl;
  const selected=appearance.type==='image'&&appearance.value===item.dataUrl;
  const fallback:DashboardAppearance={...DEFAULT_APPEARANCE,whiteControls:savedAppearance.current.whiteControls};
  if(active){onSave(appearanceDetails(fallback));savedAppearance.current=fallback;}
  await removePersonalBackground(user.id,item.key);
  setPersonalBackgrounds(current=>current.filter(image=>image.key!==item.key));
  if(selected)previewAppearance(fallback);
 }catch{setError('לא ניתן למחוק את התמונה מהמאגר. נסו שוב.');}finally{setBusy(false);}}
 async function readImage(file:File,type:'photo'|'background'){
  const version=++serial.current;setError('');if(!['image/jpeg','image/png','image/webp'].includes(file.type)){setError('אפשר להעלות תמונת JPG, PNG או WebP.');return;}
  if(file.size>10*1024*1024){setError('יש לבחור תמונה בגודל של עד 10MB.');return;}
  setBusy(true);const url=URL.createObjectURL(file);
  try{const image=new Image();image.src=url;await image.decode();if(version!==serial.current)return;
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)throw new Error();
   if(type==='photo'){canvas.width=canvas.height=384;const side=Math.min(image.naturalWidth,image.naturalHeight);ctx.drawImage(image,(image.naturalWidth-side)/2,(image.naturalHeight-side)/2,side,side,0,0,384,384);setPhoto(canvas.toDataURL('image/jpeg',.82));setPortrait(undefined);}
   else{const scale=Math.min(1,1920/image.naturalWidth,1200/image.naturalHeight);canvas.width=Math.round(image.naturalWidth*scale);canvas.height=Math.round(image.naturalHeight*scale);ctx.drawImage(image,0,0,canvas.width,canvas.height);const result=canvas.toDataURL('image/jpeg',.76);if(result.length>=1400000)throw new Error();const item=await savePersonalBackground(user.id,file.name.replace(/\.[^.]+$/,'').trim().slice(0,60)||'תמונה אישית',result);if(version!==serial.current)return;setPersonalBackgrounds(current=>current.some(image=>image.key===item.key)?current:[...current,item]);previewAppearance({...appearance,type:'image',value:result});}
  }catch{setError('לא ניתן לשמור את התמונה. נסו תמונה אחרת.');}finally{URL.revokeObjectURL(url);if(version===serial.current)setBusy(false);}
 }
 function closeWindow(){if(screen==='appearance'){setAppearance(savedAppearance.current);onPreview?.(null);setScreen('details');setError('');}else onClose();}
 function submit(e:FormEvent){e.preventDefault();setError('');try{
  if(screen==='appearance'){
   onSave(appearanceDetails(appearance));
   savedAppearance.current=appearance;onPreview?.(null);setScreen('details');
  }else{onSave({firstName,lastName,email,phone,jobTitle,photo,demoPortrait:portrait,appearance:savedAppearance.current,address});onClose();}
 }catch(err){setError((err as Error).message);}}
 return <Dialog open onOpenChange={open=>!open&&closeWindow()}><DialogContent className={"profile-settings-modal "+(screen==='appearance'?'profile-appearance-modal':'')} overlayClassName="profile-appearance-overlay" dir="rtl"><DialogTitle>{screen==='appearance'?'עיצוב דשבורד':'הגדרות אישיות'}</DialogTitle><DialogDescription className="sr-only">{screen==='appearance'?'בחירת רקע ותצוגה מקדימה':'עריכת פרטי העובד'}</DialogDescription>
  <form onSubmit={submit} className={"profile-settings-form "+(screen==='appearance'?'profile-appearance-form':'')}><div className="profile-settings-scroll">
   {screen==='details'?<><div className="profile-photo-editor"><UserAvatar id={user.id} name={firstName+' '+lastName} className="profile-photo-preview" preview={photo?{src:photo,portrait}:null}/><input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="העלאת תמונת פרופיל" onChange={async(e:ChangeEvent<HTMLInputElement>)=>{const file=e.target.files?.[0];if(file)await readImage(file,'photo');e.target.value='';}}/><button type="button" className="btn green" disabled={busy} onClick={()=>photoInput.current?.click()}>{busy?'טוען תמונה…':photo?'החלפת תמונת פרופיל':'הוספת תמונת פרופיל'}</button>{photo&&<button type="button" className="text-link" onClick={()=>{serial.current++;setPhoto(null);setPortrait(undefined);setBusy(false);}}>הסרת התמונה</button>}</div>
    <div className="profile-fields"><label>שם פרטי<input required value={firstName} onChange={e=>setFirstName(e.target.value)}/></label><label>שם משפחה<input required value={lastName} onChange={e=>setLastName(e.target.value)}/></label><label>תפקיד במערכת<input value={user.job||ORG_ROLES[user.role]} readOnly aria-readonly="true"/></label><label>מחלקה<input value={department||'ללא שיוך'} readOnly aria-readonly="true"/></label><label>תיאור תפקיד<input value={jobTitle} onChange={e=>setJobTitle(e.target.value)} placeholder="למשל: מנהלת לקוחות בכירה"/></label><label>מספר טלפון<input type="tel" dir="ltr" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="050-0000000"/></label><div className="profile-address" role="group" aria-label="לשון פנייה"><span>לשון פנייה</span><div className="profile-address-options">{([["m","פנייה בזכר"],["f","פנייה בנקבה"]] as const).map(([v,label])=><button key={v} type="button" aria-pressed={address===v} onClick={()=>setAddress(v)}>{label}</button>)}</div></div><label className="profile-email">כתובת מייל<input required type="email" dir="ltr" value={email} onChange={e=>setEmail(e.target.value)}/></label></div><small className="profile-explainer">שיוך למחלקה והרשאות התפקיד מתעדכנים אצל מנהל המערכת.</small></>
   :<><h3>צבע רקע</h3><div className="profile-color-grid">{APPEARANCE_COLORS.map(color=><button key={color} type="button" className={appearance.type==='color'&&appearance.value.toLowerCase()===color?'selected':''} style={{background:color}} aria-label={'בחירת צבע '+color} aria-pressed={appearance.type==='color'&&appearance.value.toLowerCase()===color} onClick={()=>previewAppearance({...appearance,type:'color',value:color})}/>)}<label className="profile-custom-color" title="בחירת צבע נוסף"><input type="color" aria-label="בחירת צבע נוסף" value={appearance.type==='color'?appearance.value:DEFAULT_APPEARANCE.value} onChange={e=>previewAppearance({...appearance,type:'color',value:e.target.value})}/><span aria-hidden="true">+</span></label></div>
    <h3>תמונת רקע</h3><div className="profile-background-scroll"><div className="profile-background-grid">{BACKGROUND_IMAGES.map(item=><button type="button" key={item.id} className={appearance.type==='image'&&appearance.value===item.id?'selected':''} aria-pressed={appearance.type==='image'&&appearance.value===item.id} onClick={()=>previewAppearance({...appearance,type:'image',value:item.id})}><img loading="lazy" src={appearanceImage(item.id)} alt=""/><span>{item.name}</span></button>)}<h4 className="profile-library-title">התמונות שלי</h4>{personalBackgrounds.map(item=><div className="profile-personal-item" key={item.key}><button type="button" className={appearance.type==='image'&&appearance.value===item.dataUrl?'selected':''} aria-label={'בחירת רקע '+item.name} aria-pressed={appearance.type==='image'&&appearance.value===item.dataUrl} onClick={()=>previewAppearance({...appearance,type:'image',value:item.dataUrl})}><img loading="lazy" src={item.dataUrl} alt=""/><span>{item.name}</span></button><button type="button" className="profile-background-delete" aria-label={'מחיקת '+item.name+' מהמאגר'} title="מחיקה מהמאגר" disabled={busy} onClick={()=>removeImage(item)}>×</button></div>)}<button type="button" className="profile-background-upload" aria-label="העלאת תמונה" disabled={busy} onClick={()=>backgroundInput.current?.click()}><span className="profile-upload-plus" aria-hidden="true">+</span><span>העלאת תמונה</span></button></div></div><input ref={backgroundInput} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="העלאת תמונת רקע אישית" onChange={async(e:ChangeEvent<HTMLInputElement>)=>{const file=e.target.files?.[0];if(file)await readImage(file,'background');e.target.value='';}}/>
    </>}
  </div>{error&&<p className="admin-error" role="alert">{error}</p>}<div className="modal-actions"><button className={'btn '+(screen==='appearance'?'green':'dark')} type="submit" disabled={busy}>{screen==='appearance'?'שמירת הרקע':'שמירת השינויים'}</button>{screen==='appearance'?<><AlphaBar value={appearance.panelAlpha??PANEL_ALPHA_DEFAULT} onChange={v=>{const {railAlpha:_r,...rest}=appearance;void _r;previewAppearance({...rest,panelAlpha:v});}}/><div className="profile-footer-mode" role="group" aria-label="צבע האלמנטים">{[{label:'אלמנטים כהים',white:false},{label:'אלמנטים בהירים',white:true}].map(mode=><button key={mode.label} type="button" aria-pressed={appearance.whiteControls===mode.white} onClick={()=>previewAppearance({...appearance,whiteControls:mode.white})}>{mode.label}</button>)}</div></>:<><button className="btn profile-design-button" type="button" onClick={()=>{setScreen('appearance');setError('');}}>עיצוב דשבורד</button></>}</div></form>
 </DialogContent></Dialog>;
}

// One bar for the opacity of every box on the dashboard: the purple fill grows from the right with the value inside it.
function AlphaBar({value,onChange}:{value:number;onChange:(v:number)=>void}){
 const ref=useRef<HTMLDivElement>(null);const min=PANEL_ALPHA_MIN;
 const pct=Math.round(value*100),fill=(value-min)/(1-min);
 const setFrom=(x:number)=>{const r=ref.current?.getBoundingClientRect();if(!r)return;const t=Math.min(1,Math.max(0,(r.right-x)/r.width));onChange(Math.round((min+t*(1-min))*50)/50);};
 return <div className="profile-alpha-bar" title="שקיפות התיבות"><span className="profile-alpha-bar-label">שקיפות תיבות</span><div ref={ref} className="profile-alpha-track" role="slider" tabIndex={0} aria-label="שקיפות התיבות" aria-valuemin={Math.round(min*100)} aria-valuemax={100} aria-valuenow={pct} aria-valuetext={pct+'%'}
  onPointerDown={e=>{(e.target as HTMLElement).setPointerCapture?.(e.pointerId);setFrom(e.clientX);}} onPointerMove={e=>{if(e.buttons)setFrom(e.clientX);}}
  onKeyDown={e=>{const step=e.shiftKey?.1:.02;if(e.key==='ArrowLeft'||e.key==='ArrowDown'){e.preventDefault();onChange(Math.max(min,Math.round((value-step)*50)/50));}if(e.key==='ArrowRight'||e.key==='ArrowUp'){e.preventDefault();onChange(Math.min(1,Math.round((value+step)*50)/50));}}}>
  <span className="profile-alpha-fill" style={{width:`calc(34px + (100% - 34px) * ${fill})`}}><span>{pct}%</span></span></div></div>;
}
