'use client';
import {useState,type CSSProperties} from 'react';
import {profilePhoto,userColor,userInitials,type ProfilePhoto} from '@/lib/user-appearance';
export default function UserAvatar({id,name,className='',preview}:{id:string;name:string;className?:string;preview?:ProfilePhoto|null}){
 const [failed,setFailed]=useState('');const photo=preview===undefined?profilePhoto(id):preview;
 const show=photo&&failed!==photo.src;const sprite=show&&photo.portrait!==undefined;
 return <span className={'user-avatar '+className+(show?' has-photo':'')} style={{background:userColor(id)}} title={name} aria-label={name} dir="rtl">{show?<span className="avatar-photo-clip"><img src={photo.src} alt="" onError={()=>setFailed(photo.src)} className={sprite?'avatar-portrait-sheet':''} style={sprite?{'--portrait-x':-(photo.portrait!%4)*100+'%','--portrait-y':-Math.floor(photo.portrait!/4)*100+'%'} as CSSProperties:undefined}/></span>:userInitials(name)}</span>;
}
