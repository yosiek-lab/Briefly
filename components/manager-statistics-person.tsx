'use client';
import {DropdownMenu,DropdownMenuTrigger,DropdownMenuContent,DropdownMenuItem} from '@/components/ui/dropdown-menu';
import UserAvatar from './user-avatar';

type Person={id:string;name:string;job?:string};
export default function ManagerStatisticsPerson({people,selectedId,onSelect,role}:{people:Person[];selectedId:string;onSelect:(id:string)=>void;role:string}){
 const selected=people.find(person=>person.id===selectedId)||people[0];
 if(!selected)return null;
 return <div className="manager-statistics-person" dir="rtl">
  <DropdownMenu dir="rtl">
   <DropdownMenuTrigger asChild><button type="button" className="manager-statistics-person-trigger" aria-label={'בחירת איש צוות לניתוח · '+selected.name}><UserAvatar id={selected.id} name={selected.name}/></button></DropdownMenuTrigger>
   <DropdownMenuContent className="manager-statistics-person-menu" align="start" side="bottom" sideOffset={10} collisionPadding={12}>
    {people.map(person=><DropdownMenuItem key={person.id} className="manager-statistics-person-option" aria-current={person.id===selected.id?'true':undefined} onSelect={()=>onSelect(person.id)}><UserAvatar id={person.id} name={person.name}/><span><strong>{person.name}</strong><small>{person.job||role}</small></span></DropdownMenuItem>)}
   </DropdownMenuContent>
  </DropdownMenu>
  <div className="manager-statistics-person-title"><h2>{selected.name}</h2><p>{selected.job||role}</p></div>
 </div>;
}
