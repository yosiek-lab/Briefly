'use client';
import {useEffect,useState,type ReactNode} from 'react';
import {AnimatedIcon} from '@/components/AnimatedIcon';

/** Paints a light placeholder first and mounts heavy content right after, so navigation responds at once. */
export default function DeferredMount({children,label='טוען נתונים…'}:{children:ReactNode;label?:string}){
 const [ready,setReady]=useState(false);
 useEffect(()=>{let t=0;const r=requestAnimationFrame(()=>{t=window.setTimeout(()=>setReady(true),0);});return()=>{cancelAnimationFrame(r);window.clearTimeout(t);};},[]);
 if(ready)return <>{children}</>;
 return <div className="deferred-mount-loading" role="status" aria-live="polite"><AnimatedIcon name="stats" className="deferred-mount-icon" loop={1400}/><span>{label}</span></div>;
}
