'use client';
import {createContext,useContext,useId,type ComponentProps} from 'react';

const DisclosureLevel=createContext('dashboard-details');

// Native named disclosures close their peers. A separate level for children
// keeps an open parent visible when a disclosure inside it is expanded.
export default function SingleOpenDetails({children,...props}:Omit<ComponentProps<'details'>,'name'>){
 const group=useContext(DisclosureLevel);
 const childGroup=useId();
 return <details {...props} name={group}>
  <DisclosureLevel.Provider value={childGroup}>{children}</DisclosureLevel.Provider>
 </details>;
}
