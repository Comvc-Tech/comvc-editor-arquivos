/* Versão de venda: cada pessoa guarda tudo no próprio navegador.
   Os arquivos enviados (logos, kit marca, assinaturas, músicas, efeitos, LUTs) ficam no IndexedDB
   e respondem pelo mesmo endereço /_blob/<id> que o resto do editor usa. */
const LBL={db:null,url:new Map()};
const lblAbre=()=>LBL.db||(LBL.db=new Promise((ok,no)=>{const r=indexedDB.open('editor-comvc-arquivos',2);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('b'))d.createObjectStore('b');if(!d.objectStoreNames.contains('d'))d.createObjectStore('d')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
async function lblFaz(modo,f,st='b'){const d=await lblAbre();return new Promise((ok,no)=>{const t=d.transaction(st,modo),q=f(t.objectStore(st));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error||new Error('armazenamento'))})}
const lblPega=id=>lblFaz('readonly',s=>s.get(id));
function srcBlob(id){return LBL.url.get(id)||'/_blob/'+id}
/* carrega os endereços de tudo o que já foi guardado, para <img> e <video> */
async function lblPrepara(){try{const d=await lblAbre();await new Promise(ok=>{const t=d.transaction('b','readonly'),c=t.objectStore('b').openCursor();c.onsuccess=()=>{const k=c.result;if(!k)return ok();if(!LBL.url.has(k.key))LBL.url.set(k.key,URL.createObjectURL(k.value));k.continue()};c.onerror=()=>ok()})}catch(e){console.warn(e)}}
const assetsLocal={
 async upload(b){const id='lc'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);try{await lblFaz('readwrite',s=>s.put(b,id))}catch(e){throw new Error('Sem espaço no navegador para guardar este arquivo.')}LBL.url.set(id,URL.createObjectURL(b));return{id,url:srcBlob(id),sizeBytes:b.size,contentType:b.type}},
 async delete(id){await lblFaz('readwrite',s=>s.delete(id));const u=LBL.url.get(id);if(u){URL.revokeObjectURL(u);LBL.url.delete(id)}},
 async list(){return{assets:[...LBL.url.keys()].map(id=>({id})),usage:{}}}};
/* fetch('/_blob/lc…') responde do IndexedDB */
(()=>{const f=window.fetch.bind(window);window.fetch=async(u,o)=>{const s=typeof u==='string'?u:u?.url||'';const m=s.match(/\/_blob\/(lc[0-9a-z]+)/);if(m){const b=await lblPega(m[1]).catch(()=>null);if(!b)return new Response(null,{status:404});const rg=o?.headers?.Range||o?.headers?.range;if(rg){const[a,z]=rg.replace('bytes=','').split('-').map(Number);return new Response(b.slice(a,z+1),{status:206})}return new Response(b,{status:200,headers:{'Content-Type':b.type||'application/octet-stream'}})}return f(u,o)}})();
/* pede ao navegador para não apagar os arquivos guardados */
try{navigator.storage?.persist?.()}catch(e){}
/* dados (projetos, clientes, estilos, bibliotecas): memória + IndexedDB, sem o limite de 5 MB do localStorage */
const LDOC={};
const locLer=c=>JSON.parse(JSON.stringify(LDOC[c]||{}));
function locGrava(c,o){LDOC[c]=JSON.parse(JSON.stringify(o));lblFaz('readwrite',s=>s.put(LDOC[c],c),'d').catch(e=>{console.warn(e);aviso('Não consegui guardar no navegador. Libere espaço e tente de novo.')})}
async function lblDocs(){try{await new Promise(async ok=>{const d=await lblAbre(),t=d.transaction('d','readonly'),c=t.objectStore('d').openCursor();c.onsuccess=()=>{const k=c.result;if(!k)return ok();LDOC[k.key]=k.value;k.continue()};c.onerror=()=>ok()})}catch(e){console.warn(e)}
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith('cv-')&&k!=='cv-lets'){const c=k.slice(3);if(!LDOC[c]){LDOC[c]=JSON.parse(localStorage.getItem(k)||'{}');lblFaz('readwrite',s=>s.put(LDOC[c],c),'d').catch(()=>{})}}}}catch(e){}}
