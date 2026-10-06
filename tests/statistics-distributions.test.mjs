import test from 'node:test';
import assert from 'node:assert/strict';
import {durationBands} from '../lib/statistics-distributions.ts';
test('waiting bands count every measured request once, including exact boundaries',()=>{
 const values=[0,1,1.01,4,4.01,24,24.01,72,72.01,null,undefined,NaN,Infinity,-1];
 const bands=durationBands(values);
 assert.deepEqual(bands.map(b=>b.value),[2,2,2,2,1]);
 assert.equal(bands.reduce((n,b)=>n+b.value,0),9);
 assert.ok(durationBands([]).every(b=>b.value===0));
});
