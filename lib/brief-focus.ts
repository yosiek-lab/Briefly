import {briefAccount,managedAccounts,type Brief,type DemoState,type OrgUser} from './briefly.ts';

export type BriefFocus = {kind:'all'} | {kind:'person';id:string} | {kind:'client';name:string};
export type FocusCategory = 'all'|'creative'|'studio'|'accounts'|'clients';
export function focusCategory(user?:OrgUser):FocusCategory{
 if(!user)return 'all';
 if(['account','accountManager'].includes(user.role))return 'accounts';
 if(['studio','studioManager'].includes(user.role))return 'studio';
 return 'creative';
}
export function focusMember(state:DemoState,focus:BriefFocus):string|undefined{
 if(focus.kind!=='person')return;
 const user=state.organization?.users.find(u=>u.id===focus.id);
 return user&&!['account','accountManager'].includes(user.role)?user.memberId:undefined;
}
// This predicate narrows the caller's already permission-scoped briefs.
export function matchesBriefFocus(state:DemoState,b:Brief,focus:BriefFocus):boolean{
 if(focus.kind==='all')return true;
 if(focus.kind==='client')return b.client===focus.name;
 const user=state.organization?.users.find(u=>u.id===focus.id);
 if(!user)return false;
 if(user.role==='account')return briefAccount(b)===user.id;
 if(user.role==='accountManager')return managedAccounts(user.id).includes(briefAccount(b));
 return !!user.memberId&&(Object.values(b.assignees).includes(user.memberId)||Object.values(b.approverAssignments||{}).includes(user.memberId));
}
