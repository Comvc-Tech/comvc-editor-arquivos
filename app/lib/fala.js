/* Transcrição em português com o tempo de cada palavra.
   Entrada: áudio mono 16 kHz. Os quadros saem a cada 7,5 ms (em vez de 10) para o modelo acompanhar fala rápida. */
(function(g){
const N=512,WIN=400,HOP=120,NM=80;
const hann=new Float32Array(WIN);for(let i=0;i<WIN;i++)hann[i]=.5-.5*Math.cos(2*Math.PI*i/(WIN-1));
const cosT=new Float32Array(N/2),sinT=new Float32Array(N/2);for(let i=0;i<N/2;i++){cosT[i]=Math.cos(2*Math.PI*i/N);sinT[i]=Math.sin(2*Math.PI*i/N)}
const rev=new Uint16Array(N);for(let i=0;i<N;i++){let r=0;for(let b=0;b<9;b++)if(i>>b&1)r|=1<<(8-b);rev[i]=r}
function fft(re,im){for(let i=0;i<N;i++){const j=rev[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let s=2;s<=N;s<<=1){const h=s>>1,st=N/s;for(let i=0;i<N;i+=s)for(let k=0;k<h;k++){const c=cosT[k*st],d=-sinT[k*st],a=i+k,b=a+h,x=re[b]*c-im[b]*d,y=re[b]*d+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}}
const h2m=f=>f<1000?f*3/200:15+Math.log(f/1000)*27/Math.log(6.4),m2h=m=>m<15?m*200/3:1000*Math.exp((m-15)*Math.log(6.4)/27);
const bank=[];{const lo=0,hi=h2m(8000),p=[];for(let i=0;i<NM+2;i++)p.push(m2h(lo+(hi-lo)*i/(NM+1)));
 for(let m=0;m<NM;m++){const a=p[m],b=p[m+1],c=p[m+2],w=[];let s=-1;for(let k=0;k<=N/2;k++){const f=k*16000/N,v=Math.max(0,Math.min((f-a)/(b-a),(c-f)/(c-b)));if(v>0){if(s<0)s=k;w.push(v*2/(c-a))}else if(s>=0)break}bank.push([Math.max(s,0),Float32Array.from(w)])}}
function mel(x){const T=Math.floor(x.length/HOP)+1,out=new Float32Array(NM*T),re=new Float32Array(N),im=new Float32Array(N),off=(N-WIN)/2,L=x.length;
 const s=i=>{if(i<0)i=-i;if(i>=L)i=2*L-2-i;return i<0||i>=L?0:x[i]-.97*(i?x[i-1]:0)};
 for(let t=0;t<T;t++){re.fill(0);im.fill(0);const c=t*HOP-N/2;for(let i=0;i<WIN;i++)re[off+i]=s(c+off+i)*hann[i];fft(re,im);
  for(let m=0;m<NM;m++){const[b,w]=bank[m];let e=0;for(let k=0;k<w.length;k++){const q=b+k;e+=w[k]*(re[q]*re[q]+im[q]*im[q])}out[m*T+t]=Math.log(e+5.960464477539063e-8)}}
 for(let m=0;m<NM;m++){let a=0;for(let t=0;t<T;t++)a+=out[m*T+t];a/=T;let v=0;for(let t=0;t<T;t++){const d=out[m*T+t]-a;v+=d*d}v=Math.sqrt(v/Math.max(1,T-1))+1e-5;for(let t=0;t<T;t++)out[m*T+t]=(out[m*T+t]-a)/v}
 return{data:out,T}}
/* corta em blocos de até 20 s, sempre no ponto mais silencioso */
function blocks(x){const out=[],sr=16000,max=20*sr,min=13*sr;let a=0;while(x.length-a>max){let best=a+max,bv=1e9;for(let i=a+min;i<a+max;i+=800){let e=0;for(let j=-1600;j<1600;j+=4)e+=x[i+j]*x[i+j];if(e<bv){bv=e;best=i}}out.push([a,best]);a=best}if(x.length-a>1600)out.push([a,x.length]);return out}
async function transcribe(ort,sess,tok,x,onP){const words=[],bl=blocks(x),STEP=HOP*8/16000;
 for(let b=0;b<bl.length;b++){const[a,z]=bl[b];onP&&onP(b/bl.length);const{data,T}=mel(x.subarray(a,z));
  const r=await sess.run({audio_signal:new ort.Tensor('float32',data,[1,NM,T]),length:new ort.Tensor('int64',BigInt64Array.from([BigInt(T)]),[1])});
  const lp=r.logprobs.data,V=r.logprobs.dims[2],F=r.logprobs.dims[1],t0=a/16000;let prev=-1,cur=null,pont=false;
  for(let f=0;f<F;f++){let m=0,mv=-1e9;for(let v=0;v<V;v++){const q=lp[f*V+v];if(q>mv){mv=q;m=v}}
   if(m!==V-1&&m!==prev&&m!==0){let s=tok[m];const t=t0+f*STEP;if(s[0]==='\u2581'){s=s.slice(1);cur=null}if(!cur){cur={w:'',a:t,b:t};words.push(cur)}cur.w+=s;pont=/^[.,?!;:]+$/.test(s);if(!pont)cur.b=t+STEP}
   else if(m===prev&&m!==V-1&&cur&&!pont)cur.b=t0+(f+1)*STEP;prev=m}}
 const out=[];for(const w of words){if(!w.w)continue;if(/^[.,?!]+$/.test(w.w)&&out.length){out[out.length-1].w+=w.w;continue}w.a=Math.max(0,w.a-.05);out.push(w)}
 for(let i=0;i<out.length;i++){const n=out[i+1],w=out[i];w.b=Math.max(w.b,w.a+.12)+.04;if(n&&w.b>n.a)w.b=n.a;w.a=+w.a.toFixed(3);w.b=+w.b.toFixed(3)}
 onP&&onP(1);return out}
g.Fala={mel,blocks,transcribe};
})(typeof self!=='undefined'?self:globalThis);
