'use client';
import type {ReactNode} from 'react';
import {adminHref} from '@/lib/app-routes';
import {Check} from 'lucide-react';
import UserAvatar from './user-avatar';
import {DropdownMenu,DropdownMenuContent,DropdownMenuItem,DropdownMenuTrigger,DropdownMenuSeparator,DropdownMenuLabel} from '@/components/ui/dropdown-menu';
import {organizationGroups,ORG_ROLES,type Organization,type OrgUser} from '@/lib/briefly';

export default function UserSwitcher({organization,current,onSelect,children}:{organization:Organization;current:string;onSelect:(id:string)=>void;children:ReactNode}){
 const person=(u:OrgUser,manager=false)=><DropdownMenuItem key={u.id} className={'org-person '+(manager?'org-manager':'')} onSelect={()=>onSelect(u.id)}><UserAvatar id={u.id} name={u.name} className="org-user-avatar"/><span className="org-person-name"><strong>{u.name}</strong><small>{u.job||ORG_ROLES[u.role]}</small></span>{u.id===current&&<Check size={15}/>}</DropdownMenuItem>;
 return <DropdownMenu dir="rtl"><DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger><DropdownMenuContent className="user-menu org-user-menu" align="end" aria-label="משתמשים לפי מחלקות">
  {organizationGroups(organization).map(department=><div key={department.kind} className={'org-department org-'+department.kind} role="group" aria-label={department.label}>
   <DropdownMenuLabel className="org-department-label">{department.label}</DropdownMenuLabel>
   {department.groups.map(group=><div key={group.id} className="org-user-group" role="group" aria-label={group.label}>
    {group.manager?person(group.manager,true):<DropdownMenuLabel className="org-subgroup-label">{group.label}</DropdownMenuLabel>}
    <div className={group.manager?'org-reports':''}>{group.users.map(u=>person(u))}</div>
   </div>)}
  </div>)}
  <DropdownMenuSeparator/><DropdownMenuItem asChild className="org-admin"><a href={adminHref()}><UserAvatar id="admin" name={organization.users.find(u=>u.id==='admin')?.name||'מנהל המערכת'} className="org-user-avatar"/><strong>אדמין מערכת</strong>{current==='admin'&&<Check size={15}/>}</a></DropdownMenuItem>
 </DropdownMenuContent></DropdownMenu>;
}
