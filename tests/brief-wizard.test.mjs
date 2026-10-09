import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,newBrief,saveBriefDraft,discardBriefDraft,submitBrief,saveUserProfile,addressesAsFemale} from '../lib/briefly.ts';

const wizardBrief=(s,patch={})=>({...newBrief(s.nextId),briefNumber:'4930',accountId:'account',client:'נובה מרקט',title:'מבצעי סוף השבוע',deadline:'2026-10-15T18:00',...patch});

test('a draft saved from the wizard can be thrown away', ()=>{
 let s=seed();const b=wizardBrief(s);
 s=saveBriefDraft(s,b,'account');
 assert.equal(s.briefs.find(x=>x.id===b.id)?.stage,'draft');
 s=discardBriefDraft(s,b.id,'account');
 assert.equal(s.briefs.some(x=>x.id===b.id),false);
});

test('a combined brief keeps separate attachments for each part', ()=>{
 let s=seed();
 const b=wizardBrief(s,{department:'combined',roles:['ארט','סטודיו'],roleTasks:{'ארט':'שפה','סטודיו':'עימוד'},partMaterials:{creative:'https://x.com/a.pdf',studio:'https://x.com/b.jpg'},materials:'https://x.com/a.pdf\nhttps://x.com/b.jpg'});
 s=submitBrief(s,b,'account');
 const parent=s.briefs.find(x=>x.id===b.id);
 const parts=parent.splitIds.map(id=>s.briefs.find(x=>x.id===id));
 assert.deepEqual(parts.map(p=>p.materials),['https://x.com/a.pdf','https://x.com/b.jpg']);
});

test('the address form in personal settings decides how the app speaks to a person', ()=>{
 let s=seed();const u=s.organization.users.find(x=>x.id==='account');
 assert.equal(addressesAsFemale(u.name,u.id),true);
 const [first,...rest]=u.name.split(' ');
 s=saveUserProfile(s,'account',{firstName:first,lastName:rest.join(' '),email:u.email,phone:u.phone||'',jobTitle:u.jobTitle||'',photo:null,appearance:u.appearance||{type:'color',value:'#F5F6F9',whiteControls:false},address:'m'});
 assert.equal(s.organization.users.find(x=>x.id==='account').address,'m');
});
