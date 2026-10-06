const PALETTE = ['#b5d4ff', '#d2f477', '#e1c9ee', '#f5d3b5', '#d4bff7', '#ffd5a5', '#f5bbc9'];
const PERSON_COLORS: Record<string, string> = {
 traffic: '#d2f477', traffic2: '#b5d4ff', trafficManager: '#e1c9ee',
 account: '#b5d4ff', account2: '#f5d3b5', manager: '#e1c9ee',
 art: '#d4bff7', copy: '#ffd5a5', admin: '#d2f477',
};

export function userInitials(name: string): string {
 const words = name.trim().split(/\s+/).filter(Boolean);
 const first = (word: string) => Array.from(word.normalize('NFD').replace(/\p{M}/gu, '')).find(char => /\p{L}/u.test(char)) || '';
 return words.length ? first(words[0]) + (words.length > 1 ? first(words[1]) : '') : '';
}

// Use the persistent user ID so renaming, moving teams or archiving keeps the color.
export function userColor(id: string): string {
 if (PERSON_COLORS[id]) return PERSON_COLORS[id];
 let hash = 0;
 for (const char of id) hash = (Math.imul(hash, 31) + char.codePointAt(0)!) >>> 0;
 return PALETTE[hash % PALETTE.length];
}

export type ProfilePhoto={src:string;portrait?:number};
let photos:Record<string,ProfilePhoto>={};
export function installProfilePhotos(users:{id:string;photo?:string|null;demoPortrait?:number;photoRemoved?:boolean}[]){photos=Object.fromEntries(users.filter(u=>!u.photoRemoved).map(u=>[u.id,u.photo?{src:u.photo,portrait:u.demoPortrait}:demoProfilePhoto(u.id)]))}
export function profilePhoto(id:string){return photos[id]}
export const DEMO_PORTRAITS:Record<string,number>={traffic:0,account:1,account2:2,manager:3,traffic2:4,trafficManager:5,'member-studio-manager-demo':6,'member-dana':7,art:8,copy:9,'member-itay':10,'member-motion-demo':11,'member-digital-ai-demo':12,'member-art-demo-4':13,'member-copy-demo-3':14,'member-creative-director-1':15};
export const DEMO_PORTRAIT_SRC='/staff/portraits.webp';
export const DEMO_PORTRAIT_SRC_2='/staff/portraits-2.webp';
export const EXTRA_DEMO_PORTRAITS:Record<string,number>={
 'member-roni':17,'member-shani':18,'member-michal':16,
 'member-art-demo-5':21,'member-copy-demo-4':23,'member-copy-demo-5':22,
 'member-creative-director-2':24,'member-creative-director-3':25,'member-creative-director-4':26,
 'member-studio-second':28,'member-photoshop-second':27,'member-motion-second':30,'member-digital-ai-second':29,
 'admin':31,
};
export function demoProfilePhoto(id:string):ProfilePhoto{
 const first=DEMO_PORTRAITS[id];
 if(first!==undefined)return {src:DEMO_PORTRAIT_SRC,portrait:first};
 const second=EXTRA_DEMO_PORTRAITS[id];
 const index=second!==undefined?second:16+[...id].reduce((hash,char)=>(Math.imul(hash,31)+char.charCodeAt(0))>>>0,0)%16;
 return {src:DEMO_PORTRAIT_SRC_2,portrait:index-16};
}
