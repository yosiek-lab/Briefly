// Mutually exclusive elapsed-time bands; partial/unknown values are excluded.
export function durationBands(values:(number|null|undefined)[]){
 const measured=values.filter((v):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0);
 const bounds=[1,4,24,72,Infinity];
 const labels=['עד שעה','מעל שעה ועד 4 שעות','מעל 4 ועד 24 שעות','מעל יום ועד 3 ימים','מעל 3 ימים'];
 return bounds.map((upper,index)=>{const value=measured.filter(v=>v<=upper&&(index===0||v>bounds[index-1])).length;return {label:labels[index],value,detail:measured.length?Math.round(value/measured.length*100)+'% מתוך '+(measured.length===1?'מקרה אחד':measured.length+' מקרים'):'אין מדידות'};});
}
