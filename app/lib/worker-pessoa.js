/* Recorte de pessoa: MediaPipe Selfie Segmentation (Google, Apache 2.0), convertido para ONNX. */
importScripts('ort.js','base64.js');
const W=216,H=384,S=256;let s=null,ant=null;
async function load(base){if(s)return;ort.env.wasm.numThreads=1;ort.env.logLevel='error';ort.env.wasm.wasmBinary=await(await fetch(base+'lib/ort.wasm')).arrayBuffer();ort.env.wasm.wasmPaths={mjs:base+'lib/ort-glue.js'};
 s=await ort.InferenceSession.create(deBase64((await(await fetch(base+'modelo/pessoa.json')).json()).base64),{executionProviders:['wasm'],logSeverityLevel:3})}
/* quadro W×H -> 256×256 (NHWC, 0..1) */
function entrada(rgba){const d=new Float32Array(S*S*3);for(let y=0;y<S;y++){const fy=(y+.5)*H/S-.5,y0=Math.max(0,Math.floor(fy)),y1=Math.min(H-1,y0+1),ty=Math.min(1,Math.max(0,fy-y0));for(let x=0;x<S;x++){const fx=(x+.5)*W/S-.5,x0=Math.max(0,Math.floor(fx)),x1=Math.min(W-1,x0+1),tx=Math.min(1,Math.max(0,fx-x0)),o=(y*S+x)*3;for(let c=0;c<3;c++){const a=rgba[(y0*W+x0)*4+c],b=rgba[(y0*W+x1)*4+c],e=rgba[(y1*W+x0)*4+c],f=rgba[(y1*W+x1)*4+c];d[o+c]=((a*(1-tx)+b*tx)*(1-ty)+(e*(1-tx)+f*tx)*ty)/255}}}return d}
/* máscara 256×256 -> W×H, com borda mais firme e um pouco de memória do quadro anterior */
function saida(m,novo){const a=new Uint8Array(W*H);if(novo||!ant)ant=new Float32Array(W*H);for(let y=0;y<H;y++){const fy=(y+.5)*S/H-.5,y0=Math.max(0,Math.floor(fy)),y1=Math.min(S-1,y0+1),ty=Math.min(1,Math.max(0,fy-y0));for(let x=0;x<W;x++){const fx=(x+.5)*S/W-.5,x0=Math.max(0,Math.floor(fx)),x1=Math.min(S-1,x0+1),tx=Math.min(1,Math.max(0,fx-x0));let v=(m[y0*S+x0]*(1-tx)+m[y0*S+x1]*tx)*(1-ty)+(m[y1*S+x0]*(1-tx)+m[y1*S+x1]*tx)*ty;v=Math.min(1,Math.max(0,(v-.25)/.5));const i=y*W+x;v=novo?v:v*.7+ant[i]*.3;ant[i]=v;a[i]=v*255}}return a}
let q=Promise.resolve();
onmessage=e=>{const{id,rgba,base,novo}=e.data;q=q.then(async()=>{try{await load(base);const o=await s.run({input_1:new ort.Tensor('float32',entrada(rgba),[1,S,S,3])}),a=saida(o[Object.keys(o)[0]].data,novo||!ant);postMessage({id,a},[a.buffer])}catch(x){postMessage({id,erro:String(x&&x.message||x)})}})};
