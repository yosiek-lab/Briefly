export interface PersonalBackground {key:string;userId:string;name:string;dataUrl:string;createdAt:number;}

const DATABASE='briefly-personal-backgrounds';
const STORE='images';

function database():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  if(typeof indexedDB==='undefined'){reject(new Error('שמירת התמונות אינה זמינה בדפדפן הזה.'));return;}
  const request=indexedDB.open(DATABASE,1);
  request.onupgradeneeded=()=>{
   const db=request.result;
   if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:'key'}).createIndex('userId','userId');
  };
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 });
}

async function run<T>(mode:IDBTransactionMode,action:(store:IDBObjectStore,resolve:(value:T)=>void,reject:(reason:unknown)=>void)=>void):Promise<T>{
 const db=await database();
 return new Promise<T>((resolve,reject)=>{
  const transaction=db.transaction(STORE,mode),store=transaction.objectStore(STORE);
  let result:T,settled=false;
  const fail=(reason:unknown)=>{if(!settled){settled=true;db.close();reject(reason);}};
  transaction.oncomplete=()=>{if(!settled){settled=true;db.close();resolve(result);}};
  transaction.onerror=()=>fail(transaction.error);
  transaction.onabort=()=>fail(transaction.error);
  try{action(store,value=>{result=value;},fail);}catch(error){transaction.abort();fail(error);}
 });
}

export async function listPersonalBackgrounds(userId:string):Promise<PersonalBackground[]>{
 const items=await run<PersonalBackground[]>('readonly',(store,resolve,reject)=>{
  const request=store.index('userId').getAll(userId);
  request.onsuccess=()=>resolve(request.result as PersonalBackground[]);
  request.onerror=()=>reject(request.error);
 });
 return items.sort((a,b)=>a.createdAt-b.createdAt);
}

export async function savePersonalBackground(userId:string,name:string,dataUrl:string):Promise<PersonalBackground>{
 const existing=(await listPersonalBackgrounds(userId)).find(item=>item.dataUrl===dataUrl);
 if(existing)return existing;
 const item:PersonalBackground={key:userId+':'+crypto.randomUUID(),userId,name,dataUrl,createdAt:Date.now()};
 await run<void>('readwrite',(store,resolve,reject)=>{
  const request=store.put(item);
  request.onsuccess=()=>resolve();request.onerror=()=>reject(request.error);
 });
 return item;
}

export async function removePersonalBackground(userId:string,key:string):Promise<void>{
 if(!key.startsWith(userId+':'))throw new Error('לא ניתן למחוק רקע של משתמש אחר.');
 await run<void>('readwrite',(store,resolve,reject)=>{
  const request=store.delete(key);
  request.onsuccess=()=>resolve();request.onerror=()=>reject(request.error);
 });
}
