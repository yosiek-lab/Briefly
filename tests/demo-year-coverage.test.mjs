import test from 'node:test';
import assert from 'node:assert/strict';
import {seed} from '../lib/briefly.ts';
import {demoAnalytics} from '../lib/analytics.ts';
import {studioManagerStatistics} from '../lib/manager-statistics.ts';
import {durationBands} from '../lib/statistics-distributions.ts';

test('year-long illustration covers every executor and owner, creative directors only approve (no work sessions) and respects work capacity',()=>{
 const state=seed(),before=JSON.stringify(state),now=new Date('2026-09-27T12:00:00Z');
 const demo=demoAnalytics(state,now),sessions=Object.values(demo.records).flatMap(record=>record.sessions);
 assert.equal(JSON.stringify(state),before);
 assert.equal(new Date(demo.since).getFullYear(),2025);
 const workers=state.organization.users.filter(user=>user.active&&['art','copy','studio'].includes(user.role));
 for(const worker of workers){
  const own=sessions.filter(session=>session.memberId===worker.memberId).sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));
  assert.ok(own.length>200,worker.name+' has substantial history');
  assert.ok(new Set(own.map(session=>session.start.slice(0,7))).size>=12,worker.name+' has monthly coverage');
  const daily=new Map();
  own.forEach((session,index)=>{
   const start=Date.parse(session.start),end=Date.parse(session.end);
   assert.ok(end>start&&end<=now.getTime());
   assert.ok(![5,6].includes(new Date(start).getDay()));
   if(index)assert.ok(Date.parse(own[index-1].end)<=start,worker.name+' has no overlapping sessions');
   const day=session.start.slice(0,10);daily.set(day,(daily.get(day)||0)+(end-start)/3600000);
  });
  assert.ok([...daily.values()].every(hours=>hours<=8),worker.name+' stays within a workday');
 }
 const directors=state.organization.users.filter(user=>user.role==='creativeDirector');
 const responses=Object.values(demo.records).flatMap(record=>record.responses||[]);
 for(const director of directors){
  assert.ok(!sessions.some(session=>session.memberId===director.memberId));
  // Creative directors approve creative work in the demo; they never log work sessions.
  assert.ok(responses.filter(response=>response.personId===director.id).every(response=>response.kind==='approval'));
 }
 for(const user of state.organization.users.filter(user=>user.active&&['traffic','account'].includes(user.role))){
  const own=responses.filter(response=>response.personId===user.id);
  assert.ok(new Set(own.map(response=>response.start.slice(0,7))).size>=12,user.name+' has ownership history');
  assert.ok(own.every(response=>!response.end||Date.parse(response.end)>=Date.parse(response.start)));
 }
 assert.ok(demo.demoBriefs.some(brief=>brief.round>1));
 assert.equal(new Set(demo.demoBriefs.map(brief=>brief.id)).size,demo.demoBriefs.length);
 const manager=state.organization.users.find(user=>user.role==='studioManager');
 const filters={from:'2026-08-29',to:'2026-09-27',client:'all',department:'all',member:'all',team:'all',traffic:'all',account:'all'};
 const studio=studioManagerStatistics(state,demo,manager.id,filters,now.getTime());
 assert.ok(studio.kinds.every(kind=>kind.pending>0),'both studio request categories contain pending samples');
 assert.ok(studio.responses.completed.length>studio.responses.pending.length*5,'pending work stays a small share of activity');
 const bands=durationBands(studio.responses.pending.map(response=>response.hours));
 assert.equal(bands.reduce((sum,band)=>sum+band.value,0),studio.responses.pending.length);
 assert.ok(bands.filter(band=>band.value>0).length>=3,'backlog has varied waiting durations');
 const earlier=studioManagerStatistics(state,demo,manager.id,{...filters,from:'2026-08-01',to:'2026-08-31'},now.getTime());
 assert.ok(earlier.responses.pending.every(response=>!response.key.startsWith('demo-pending')),'current backlog never leaks into earlier date filters');
});
