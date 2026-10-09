import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,demoPulse,personalAttention} from '../lib/briefly.ts';

test('the live demo pulse adds a message for the viewer and an update notice on their own briefs', ()=>{
 let s=seed();
 const before=personalAttention(s.briefs,'account').length;
 s=demoPulse(s,'account','message',0);
 assert.equal(personalAttention(s.briefs,'account').length,before+1);
 const notices=b=>b.messages.filter(m=>m.kind==='info-notice'&&m.infoRecipients?.includes('account')).length;
 const total=st=>st.briefs.reduce((n,b)=>n+notices(b),0);
 const n0=total(s);s=demoPulse(s,'account','update',1);
 assert.equal(total(s),n0+1);
});
