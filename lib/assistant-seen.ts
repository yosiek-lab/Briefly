import {briefAccount,briefTraffic,userMember,type DemoState} from './briefly.tsx';

export type AssistantReadSurface='pending'|'done'|'active'|'linked'|'detail';
const INFORMATIONAL=new Set(['receipt','update-read','review-approved','completion-notes','closed','restored','approver-changed','traffic-changed','account-changed','availability']);
/** A per-recipient receipt. Chat history and required acknowledgements are never consumed. */
export function markAssistantSurfaceSeen(state:DemoState,viewer:string,ids:number[],surface:AssistantReadSurface):DemoState{
 const selected=new Set(ids),member=userMember(viewer);let changed=false;
 const briefs=state.briefs.map(b=>{
  if(!selected.has(b.id))return b;
  let briefChanged=false;
  const messages=b.messages.map(m=>{
   if(m.channel!=='assistant'||!m.infoRecipients?.includes(viewer)||m.assistantSeenBy?.includes(viewer))return m;
   const type=m.workflow?.type||'';
   const receipt=surface==='pending'&&(type==='submitted'&&briefTraffic(b)===viewer||['returned','return-updated','revision-returned'].includes(type)&&briefAccount(b)===viewer)
    ||surface==='done'&&type==='completed'&&briefAccount(b)===viewer;
   const plan=['active','linked'].includes(surface)&&['priority','schedule','member-plan'].includes(type)&&(!m.workflow?.scope||m.workflow.scope===member||briefTraffic(b)===viewer);
   const info=surface==='detail'&&(INFORMATIONAL.has(type)||type==='completed'&&briefAccount(b)!==viewer||type==='assigned'&&!Object.values(b.assignees).includes(member));
   if(!receipt&&!plan&&!info)return m;
   changed=true;briefChanged=true;return {...m,assistantSeenBy:[...(m.assistantSeenBy||[]),viewer]};
  });
  return briefChanged?{...b,messages}:b;
 });
 return changed?{...state,briefs}:state;
}
