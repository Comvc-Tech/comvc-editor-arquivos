importScripts('ort.js','fala.js','base64.js');
let sess=null,tok=null;
async function load(base){if(sess)return;ort.env.wasm.numThreads=1;ort.env.logLevel='error';
 const parts=[],tot=175040000+14848852;let got=0;const grab=async u=>{const r=await fetch(base+u);if(!r.ok)throw new Error('arquivo '+u+' '+r.status);if(!r.body){const b=new Uint8Array(await r.arrayBuffer());got+=b.length;return[b]}const rd=r.body.getReader(),o=[];for(;;){const{done,value}=await rd.read();if(done)break;o.push(value);got+=value.length;postMessage({t:'baixa',p:Math.min(1,got/tot)})}return o};
 const wasm=await new Blob(await grab('lib/ort.wasm')).arrayBuffer();ort.env.wasm.wasmBinary=wasm;ort.env.wasm.wasmPaths={mjs:base+'lib/ort-glue.js'};
 for(let i=0;i<6;i++)parts.push(deBase64(JSON.parse(await new Blob(await grab('modelo/voz-'+i+'.json')).text()).base64));
 tok=await(await fetch(base+'modelo/tokens.json')).json();
 sess=await ort.InferenceSession.create(new Uint8Array(await new Blob(parts).arrayBuffer()),{executionProviders:['wasm']})}
let q=Promise.resolve();
onmessage=e=>{const{id,pcm,base}=e.data;q=q.then(async()=>{try{await load(base);postMessage({t:'pronto'});const w=await Fala.transcribe(ort,sess,tok,pcm,p=>postMessage({t:'fala',id,p}));postMessage({t:'ok',id,words:w})}catch(x){postMessage({t:'erro',id,m:String(x&&x.message||x)})}})};
