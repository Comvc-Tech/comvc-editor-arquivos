/* Desenho: títulos, legendas, motions e elementos 3D. Tudo é função do tempo, então a prévia e a exportação saem iguais. */
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const eo=p=>1-Math.pow(1-clamp(p),3),eb=p=>{p=clamp(p);const c=1.70158;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)};
const FONTES=['Outfit','Poppins','Montserrat','Nunito','Baloo 2','Sora','Archivo Black','Anton'];
const ESTILOS={
 destaque:{nome:'Destaque',fonte:'Outfit',peso:800,tam:.145,linha:.05,y:.6,entrada:'desfoque',saida:'desfoque',falada:true,caixa:'normal',sombra:.7,brilho:.25,fundo:'nenhum',grad:true},
 vidro:{nome:'Card de vidro',fonte:'Outfit',peso:800,tam:.105,linha:.042,y:.63,entrada:'desfoque',saida:'desfoque',falada:false,caixa:'normal',sombra:.4,brilho:0,fundo:'vidro',grad:false},
 limpo:{nome:'Limpo',fonte:'Poppins',peso:700,tam:.1,linha:.042,y:.62,entrada:'sobe',saida:'some',falada:false,caixa:'normal',sombra:.6,brilho:0,fundo:'nenhum',grad:false,palavraBranca:true},
 impacto:{nome:'Atrás da pessoa',fonte:'Anton',peso:400,tam:.3,linha:.062,y:.2,entrada:'zoom',saida:'desfoque',falada:false,caixa:'alta',sombra:.5,brilho:.1,fundo:'nenhum',grad:true,atras:true,manuscrita:true},
 pilula:{nome:'Pílula',fonte:'Nunito',peso:900,tam:.095,linha:.042,y:.64,entrada:'pulo',saida:'some',falada:false,caixa:'normal',sombra:.35,brilho:0,fundo:'pilula',grad:false},
 letras:{nome:'Letra por letra',fonte:'Montserrat',peso:800,tam:.12,linha:.045,y:.61,entrada:'sobe',saida:'desfoque',falada:true,caixa:'alta',sombra:.6,brilho:0,fundo:'nenhum',grad:false}
};
const tmpc=(()=>{const m={};return(k,w,h)=>{let c=m[k];if(!c)c=m[k]=document.createElement('canvas');w=Math.max(1,Math.ceil(w));h=Math.max(1,Math.ceil(h));if(c.width!==w||c.height!==h){c.width=w;c.height=h}return c}})();
function hex(c){c=String(c||'#ffffff').replace('#','');if(c.length===3)c=[...c].map(x=>x+x).join('');const n=parseInt(c,16)||0;return[n>>16&255,n>>8&255,n&255]}
const rgba=(c,a)=>{const[r,g,b]=hex(c);return`rgba(${r},${g},${b},${a})`};
const mix=(c,d,p)=>{const a=hex(c),b=hex(d);return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*p)).join(',')})`};
const luz=c=>{const[r,g,b]=hex(c);return(.299*r+.587*g+.114*b)/255};
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)))}
function vidro(c,x,y,w,h,r,a=1,cor){const s=.25,K=c.canvas,m=c.getTransform(),px=m.e+x*m.a,py=m.f+y*m.d,pw=w*m.a,ph=h*m.d;c.save();c.globalAlpha*=a;
 c.shadowColor='rgba(0,0,0,.28)';c.shadowBlur=26*K.width/1080;c.shadowOffsetY=8*K.width/1080;rr(c,x,y,w,h,r);c.fillStyle='rgba(10,8,18,.25)';c.fill();c.shadowColor='transparent';
 if(pw>2&&ph>2){const t=tmpc('vd',pw*s,ph*s),g=t.getContext('2d');g.clearRect(0,0,t.width,t.height);g.filter='blur(5px)';g.drawImage(K,px,py,pw,ph,0,0,t.width,t.height);g.filter='none';rr(c,x,y,w,h,r);c.save();c.clip();c.drawImage(t,x,y,w,h);c.restore()}
 rr(c,x,y,w,h,r);c.fillStyle=cor||'rgba(22,16,38,.46)';c.fill();const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(.5,'rgba(255,255,255,.1)');g.addColorStop(1,'rgba(255,255,255,.22)');c.strokeStyle=g;c.lineWidth=1.6*K.width/1080;c.stroke();c.restore()}
const fnt=(s,px,w)=>`${w||s.peso||800} ${px}px "${s.fonte||'Outfit'}", Outfit, sans-serif`;
function medir(c,txt,f,max,mk){let px=f;c.font=mk(px);let w=c.measureText(txt).width;if(w>max){px*=max/w;c.font=mk(px);w=c.measureText(txt).width}return{px,w}}
/* palavra letra por letra, com a entrada do estilo */
function palavra(c,txt,cx,cy,px,s,id,dt,u){const mk=p=>fnt(s,p);c.font=mk(px);c.textAlign='left';c.textBaseline='alphabetic';const W=c.measureText(txt).width;const x0=cx-W/2,ly=cy+px*.34,n=txt.length,cor=s.cor||(s.palavraBranca?id.texto:id.cor);
 let fill=cor;if(s.grad){fill=c.createLinearGradient(0,ly-px*.75,0,ly);fill.addColorStop(0,mix(cor,'#ffffff',.22));fill.addColorStop(1,mix(cor,'#000000',.1))}
 const D=s.durEntrada||.38,som=()=>{c.shadowColor=`rgba(0,0,0,${.55*(s.sombra??.6)})`;c.shadowBlur=22*u;c.shadowOffsetY=5*u};
 const brilho=()=>{if(s.brilho>0){c.save();c.shadowColor=rgba(cor,s.brilho);c.shadowBlur=46*u;c.shadowOffsetY=0;c.fillStyle=fill;c.fillText(txt,x0,ly);c.restore()}};
 const e=s.entrada||'desfoque',wait=Math.min(.035,.4/n),fim=D+n*wait;c.fillStyle=fill;
 if(s.contorno>0){c.lineJoin='round';c.lineWidth=px*.09*s.contorno;c.strokeStyle='rgba(0,0,0,.8)'}
 if(dt>=fim||e==='corta'){brilho();c.save();som();if(s.contorno>0)c.strokeText(txt,x0,ly);c.fillText(txt,x0,ly);c.restore();return W}
 if(e==='zoom'){const p=eo(dt/D);c.save();c.translate(cx,cy);c.scale(1.35-.35*p,1.35-.35*p);c.translate(-cx,-cy);c.globalAlpha*=clamp(p*1.4);c.filter=`blur(${((1-p)*22*u).toFixed(1)}px)`;som();c.fillText(txt,x0,ly);c.restore();return W}
 for(let i=0;i<n;i++){const p=clamp((dt-i*wait)/D);if(p<=0)break;if(e==='digita'&&dt<i*wait*2)break;const gx=x0+c.measureText(txt.slice(0,i+1)).width-c.measureText(txt[i]).width,q=eo(p);c.save();c.globalAlpha*=clamp(p*1.6);som();
  if(e==='desfoque'){c.filter=q<.98?`blur(${((1-q)*20*u).toFixed(1)}px)`:'none';c.fillText(txt[i],gx-(1-q)*16*u,ly)}
  else if(e==='sobe'){c.filter=q<.98?`blur(${((1-q)*7*u).toFixed(1)}px)`:'none';c.fillText(txt[i],gx,ly+(1-q)*px*.5)}
  else if(e==='pulo'){const k=eb(p),w=c.measureText(txt[i]).width;c.translate(gx+w/2,cy);c.scale(k,k);c.fillText(txt[i],-w/2,ly-cy)}
  else c.fillText(txt[i],gx,ly);c.restore()}
 return W}
function linhaTxt(c,txt,cx,cy,px,s,id,dts,u){const ws=txt.split(' ');const mk=p=>s.manuscrita?`600 ${p*1.35}px "Caveat", Outfit, cursive`:fnt(s,p,s.fonte==='Anton'||s.fonte==='Archivo Black'?undefined:600);c.font=mk(px);const{px:q,w}=medir(c,txt,px,c.canvas.width*.86,mk);c.font=mk(q);c.textAlign='left';c.textBaseline='middle';let x=cx-w/2;const sp=c.measureText(' ').width;
 ws.forEach((t,i)=>{const d=dts(i);const tw=c.measureText(t).width;if(d>0){const p=eo(d/.28);c.save();c.globalAlpha*=p;if(p<.98)c.filter=`blur(${((1-p)*9*u).toFixed(1)}px)`;c.shadowColor=`rgba(0,0,0,${.6*(s.sombra??.6)})`;c.shadowBlur=14*u;c.shadowOffsetY=3*u;c.fillStyle=s.corLinha||id.texto||'#fff';c.fillText(t,x,cy+(1-p)*10*u);c.restore()}x+=tw+sp});return w}
function estiloDe(k,P,TS){const b=TS[k.st||P.tit]||TS.destaque||ESTILOS.destaque;return k.mod?{...b,...k.mod}:b}
function desenhaTitulo(c,W,H,k,s,id,t){const u=W/1080;const ini=k.t0;if(t<ini||t>k.t1)return;const sai=clamp((k.t1-t)/.22);let wd=k.palavra||'',ln=k.linha||'',bx=s.atras?'':k.baixo||'';if(s.caixa==='alta')wd=wd.toLocaleUpperCase('pt-BR');
 const cx=W*(k.x??.5),cy=H*(k.y??s.y),tl=s.linha*W;c.save();c.globalAlpha=s.saida==='corta'?1:eo(sai);if(s.saida==='desfoque'&&sai<1){/* o desfoque de saída é aplicado na camada inteira */
  const L=tmpc('sai',W,H),g=L.getContext('2d');g.clearRect(0,0,W,H);corpo(g);c.filter=`blur(${((1-sai)*16*u).toFixed(1)}px)`;c.drawImage(L,0,0);c.restore();return}
 corpo(c);c.restore();
 function corpo(c){c.save();if(s.inclina){c.translate(cx,cy);c.rotate(s.inclina*Math.PI/180);c.translate(-cx,-cy)}
  let px=s.tam*W*(k.esc||1);const linhas=wd.length>11&&s.tam>.2&&wd.includes(' ')?wd.split(' ').reduce((a,w)=>{if(a[0]&&(a[0]+' '+w).length<=wd.length*.6)a[0]+=' '+w;else if(a[0]){a[1]=(a[1]?a[1]+' ':'')+w}else a[0]=w;return a},[]):[wd];
  const max=W*(s.fundo==='nenhum'||!s.fundo?.88:.74)*Math.min(1,2*Math.min(k.x??.5,1-(k.x??.5))+.0001);const ms=linhas.map(l=>medir(c,l,px,max,p=>fnt(s,p)));px=Math.min(...ms.map(m=>m.px));const ww=Math.max(...linhas.map(l=>{c.font=fnt(s,px);return c.measureText(l).width})),lh=px*(s.fonte==='Anton'?1.08:.96),hw=lh*linhas.length;
  const dk=t-(s.falada?k.tk:k.t0),d0=t-ini;
  if(s.fundo==='vidro'||s.fundo==='pilula'||s.fundo==='faixa'){c.font=fnt(s,tl,600);const lw=Math.max(c.measureText(ln).width,c.measureText(bx).width),bw=Math.min(W*.92,Math.max(ww,lw)+W*.11),top=ln?tl*1.45:0,bot=bx?tl*1.45:0,bh=hw+top+bot+W*.055,p=eo(d0/.35),by=cy-hw/2-top-W*.0275;c.save();c.globalAlpha*=p;
   if(s.fundo==='vidro')vidro(c,cx-bw/2,by+(1-p)*24*u,bw,bh,38*u);else{c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=20*u;c.shadowOffsetY=6*u;c.fillStyle=s.corFundo||id.apoio;rr(c,cx-bw*p/2,by,bw*p,bh,s.fundo==='pilula'?bh*.4:10*u);c.fill()}c.restore()}
  const s2=s.fundo==='pilula'||s.fundo==='faixa'?{...s,cor:s.cor||(luz(s.corFundo||id.apoio)>.55?'#140f22':'#ffffff'),corLinha:s.corLinha||(luz(s.corFundo||id.apoio)>.55?'#140f22':'#ffffff'),sombra:0}:s;
  if(dk>=0)linhas.forEach((l,i)=>palavra(c,l,cx,cy-hw/2+lh*(i+.5),px,s2,id,dk-i*.1,u));
  if(ln)linhaTxt(c,ln,cx,cy-hw/2-tl*(s.manuscrita?.5:.62),tl,s2,id,i=>s.falada?t-(k.tw?.[i]??k.t0+i*.12):d0,u);
  if(bx)linhaTxt(c,bx,cx,cy+hw/2+tl*.62,tl,s2,id,i=>s.falada?t-((k.tb??k.tk+.25)+i*.12):d0,u);c.restore()}}
function desenhaLegenda(c,W,H,g,id,t,y){if(!g)return;const u=W/1080,s={fonte:id.fonte||'Outfit',peso:800,sombra:.9};const px=.062*W,txt=g.map(w=>w.w).join(' ').replace(/[.,;:!]+$/,'');c.save();linhaTxt2();c.restore();
 function linhaTxt2(){c.font=fnt(s,px,800);const m=medir(c,txt,px,W*.84,p=>fnt(s,p,800));let x=W/2-m.w/2;c.textAlign='left';c.textBaseline='middle';const sp=c.measureText(' ').width;for(const w of g){const tx=w===g[g.length-1]?w.w.replace(/[.,;:!]+$/,''):w.w,d=t-w.t0,p=eo(d/.2),tw=c.measureText(tx).width;if(d>=0){c.save();c.globalAlpha=p;if(p<.98)c.filter=`blur(${((1-p)*7*u).toFixed(1)}px)`;c.shadowColor='rgba(0,0,0,.65)';c.shadowBlur=16*u;c.shadowOffsetY=3*u;c.fillStyle='#fff';c.fillText(tx,x,H*y+(1-p)*10*u);c.restore()}x+=tw+sp}}}
/* ---------- motions ---------- */
const MOTIONS={contador:'Contador',lista:'Lista',nome:'Nome e cargo',cta:'Chamada final',comparar:'Antes e depois',pergunta:'Caixa de texto','3d':'Elemento 3D'};
const OBJ3D={check:'Certo',estrela:'Estrela',raio:'Raio',coracao:'Coração',claquete:'Claquete',seta:'Seta',local:'Local',play:'Play',presente:'Presente',moeda:'Moeda',celular:'Celular',calendario:'Calendário'};
const milhar=n=>Math.round(n).toLocaleString('pt-BR');
function desenhaMotion(c,W,H,k,id,t){if(t<k.t0||t>k.t1)return;const u=W/1080,d=t-k.t0,out=clamp((k.t1-t)/.25),p=eo(d/.45),a=Math.min(p,eo(out)),cx=W*(k.x??.5),cy=H*(k.y??.66),F={fonte:id.fonte||'Outfit',peso:800};c.save();c.globalAlpha=a;const bl=(1-a)*12*u;c.textBaseline='middle';
 const tx=(s,x,y,px,cor,w=800,al='center',max)=>{c.font=fnt(F,px,w);if(max){const m=c.measureText(s).width;if(m>max)c.font=fnt(F,px*max/m,w)}c.textAlign=al;c.fillStyle=cor;c.fillText(s,x,y)};
 if(k.tipo==='3d'){const o=window.Tres&&Tres.quadro(k.obj||'estrela',id.cor,t,k.t0);if(o){const s=(k.esc||.34)*W*(.6+.4*eb(d/.5)),fl=Math.sin(d*1.6)*10*u;c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=24*u;c.shadowOffsetY=14*u;c.drawImage(o,cx-s/2,cy-s/2+fl,s,s)}}
 else if(k.tipo==='contador'){const q=eo(d/Math.min(1.4,(k.t1-k.t0)*.6)),v=(+k.inicio||0)+((+k.valor||0)-(+k.inicio||0))*q,s=(k.prefixo||'')+milhar(v)+(k.sufixo||''),w=W*.66,h=W*.3;c.translate(0,(1-p)*30*u);vidro(c,cx-w/2,cy-h/2,w,h,40*u);tx(s,cx,cy-(k.rotulo?22:0)*u,W*.13,mix(id.cor,'#ffffff',.12),800,'center',w*.88);if(k.rotulo)tx(k.rotulo,cx,cy+W*.085,W*.04,'#fff',600,'center',w*.88)}
 else if(k.tipo==='lista'){const it=(k.itens||[]).slice(0,5),w=W*.62,h=W*.094,g=W*.018,tot=it.length*(h+g)+(k.titulo?W*.085:0);let y=cy-tot/2;if(k.titulo){c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=16*u;tx(k.titulo,cx,y+W*.03,W*.05,'#fff',800,'center',W*.8);c.shadowColor='transparent';y+=W*.085}
  const st=Math.min(.45,(k.t1-k.t0-.8)/Math.max(1,it.length));it.forEach((s,i)=>{const q=eo((d-i*st)/.4);if(q<=0)return;c.save();c.globalAlpha=a*q;vidro(c,cx-w/2+(1-q)*60*u,y,w,h,h/2);const bx=cx-w/2+(1-q)*60*u;c.fillStyle=id.cor;c.beginPath();c.arc(bx+h*.5,y+h/2,h*.27,0,7);c.fill();c.strokeStyle=luz(id.cor)>.55?'#140f22':'#fff';c.lineWidth=5*u;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(bx+h*.38,y+h*.51);c.lineTo(bx+h*.47,y+h*.6);c.lineTo(bx+h*.63,y+h*.4);c.stroke();tx(s,bx+h*.95,y+h/2+2*u,W*.042,'#fff',700,'left',w-h*1.3);c.restore();y+=h+g})}
 else if(k.tipo==='nome'){const w=W*.56,h=W*.15,x=W*(k.x??.08)-(k.x==null?0:w/2),y=H*(k.y??.7);c.save();rr(c,x,y,w*p,h,26*u);vidro(c,x,y,w,h,26*u);c.fillStyle=id.cor;rr(c,x+18*u,y+24*u,9*u,(h-48*u)*p,5*u);c.fill();tx(k.nome||'',x+46*u,y+h*.37,W*.048,'#fff',800,'left',w-70*u);tx(k.cargo||'',x+46*u,y+h*.7,W*.034,mix(id.cor,'#ffffff',.35),600,'left',w-70*u);c.restore()}
 else if(k.tipo==='cta'){const s=k.texto||'Clique no link';c.font=fnt(F,W*.05,800);const w=Math.min(W*.86,c.measureText(s).width+W*.15),h=W*.115,pu=1+Math.sin(d*5)*.012;c.translate(cx,cy);c.scale(pu,pu);c.shadowColor='rgba(0,0,0,.3)';c.shadowBlur=24*u;c.shadowOffsetY=8*u;c.fillStyle=id.cor;rr(c,-w/2,-h/2,w,h,h/2);c.fill();c.shadowColor='transparent';tx(s,0,3*u,W*.05,luz(id.cor)>.55?'#140f22':'#fff',800,'center',w-W*.08);const ay=h*.95+Math.abs(Math.sin(d*4))*18*u;c.strokeStyle=id.cor;c.lineWidth=13*u;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(0,ay-14*u);c.lineTo(0,ay+54*u);c.moveTo(-28*u,ay+26*u);c.lineTo(0,ay+54*u);c.lineTo(28*u,ay+26*u);c.stroke()}
 else if(k.tipo==='comparar'){const w=W*.41,h=W*.22;[[k.a||'Antes',-1,.0],[k.b||'Depois',1,.35]].forEach(([s,lado,dl])=>{const q=eo((d-dl)/.45);if(q<=0)return;c.save();c.globalAlpha=a*q;const x=cx+lado*(w/2+W*.012)+lado*(1-q)*50*u;if(lado>0){c.fillStyle=id.cor;rr(c,x-w/2,cy-h/2,w,h,32*u);c.fill()}else vidro(c,x-w/2,cy-h/2,w,h,32*u);const cor=lado>0&&luz(id.cor)>.55?'#140f22':'#fff';tx(lado<0?'Antes':'Agora',x,cy-h*.24,W*.034,cor,600);tx(s,x,cy+h*.1,W*.05,cor,800,'center',w*.88);c.restore()})}
 else if(k.tipo==='pergunta'){const w=W*.78,h=W*.3,s=String(k.texto||''),n=Math.floor(s.length*clamp((d-.25)/Math.min(1.8,(k.t1-k.t0)*.6)));vidro(c,cx-w/2,cy-h/2,w,h,36*u);c.font=fnt(F,W*.046,600);c.textAlign='left';c.fillStyle='#fff';let l='',y=cy-h/2+W*.075;const x=cx-w/2+W*.05;for(const wd of s.slice(0,n).split(' ')){if(c.measureText(l+wd).width>w-W*.1){c.fillText(l,x,y);y+=W*.06;l=''}l+=wd+' '}l=l.slice(0,-1);c.fillText(l,x,y);if(d*2%1<.6){c.fillStyle=id.cor;c.fillRect(x+c.measureText(l).width+5*u,y-W*.024,5*u,W*.048)}}
 c.restore()}
/* ---------- 3D ---------- */
window.Tres=(()=>{let R,cena,cam,obj={},cv;const ok=()=>!!window.THREE;
 function ini(){if(R)return true;if(!ok())return false;try{cv=document.createElement('canvas');R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true});R.setSize(420,420,false);R.outputEncoding=THREE.sRGBEncoding;cena=new THREE.Scene();cam=new THREE.PerspectiveCamera(32,1,.1,50);cam.position.set(0,0,7.4);cena.add(new THREE.HemisphereLight(0xffffff,0x44385a,.75));const a=new THREE.DirectionalLight(0xffffff,1.15);a.position.set(3,5,6);cena.add(a);const b=new THREE.DirectionalLight(0xbfd8ff,.5);b.position.set(-5,-2,3);cena.add(b);return true}catch(e){R=null;return false}}
 const ex=(sh,m,d=.5,b=.1)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:5,curveSegments:24});g.translate(0,0,-d/2);return new THREE.Mesh(g,m)};
 const poly=p=>{const s=new THREE.Shape();p.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s};
 const caixa=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
 function faz(n,cor){const G=new THREE.Group(),M=(c,r=.28,m=.12)=>new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:r,metalness:m}),a=M(cor),b=M('#ffffff'),e=M('#1a1430');const circ=r=>{const s=new THREE.Shape();s.absarc(0,0,r,0,Math.PI*2);return s};const add=(m,x=0,y=0,z=0,rz=0)=>{m.position.set(x,y,z);m.rotation.z=rz;G.add(m);return m};
  if(n==='check'){add(ex(circ(1.35),a,.35));add(ex(poly([[-.75,.05],[-.45,.35],[-.15,.02],[.6,.75],[.88,.45],[-.15,-.6]]),b,.2,.05),0,0,.38)}
  else if(n==='raio')add(ex(poly([[.35,1.6],[-1,-.2],[-.12,-.2],[-.4,-1.6],[1,.35],[.12,.35]]),a));
  else if(n==='coracao'){const s=new THREE.Shape();s.moveTo(0,-1.35);s.bezierCurveTo(-2.1,.1,-1.5,1.5,-.65,1.3);s.bezierCurveTo(-.25,1.2,0,.9,0,.7);s.bezierCurveTo(0,.9,.25,1.2,.65,1.3);s.bezierCurveTo(1.5,1.5,2.1,.1,0,-1.35);add(ex(s,a,.5,.16))}
  else if(n==='claquete'){add(ex(caixa(2.6,1.6,.16),a,.35,.06),0,-.35);for(let i=0;i<4;i++)add(ex(caixa(2.6/4-.09,.36,.04),i%2?a:b,.35,.04),-.98+i*.65,.8+i*.11,0,.17);[0,-.36,-.72].forEach((y,i)=>add(ex(caixa(i===2?1.1:1.9,.1,.04),b,.06,.02),i===2?-.4:0,y+.05,.3))}
  else if(n==='seta')add(ex(poly([[-.45,1.4],[.45,1.4],[.45,-.1],[1.15,-.1],[0,-1.5],[-1.15,-.1],[-.45,-.1]]),a));
  else if(n==='local'){const s=new THREE.Shape();s.moveTo(0,-1.6);s.bezierCurveTo(-.5,-.8,-1.15,-.2,-1.15,.5);s.absarc(0,.5,1.15,Math.PI,0,true);s.bezierCurveTo(1.15,-.2,.5,-.8,0,-1.6);add(ex(s,a,.45));add(ex(circ(.42),b,.2,.06),0,.5,.45)}
  else if(n==='play'){add(ex(caixa(2.9,2.1,.5),a,.35));add(ex(poly([[-.42,.62],[-.42,-.62],[.72,0]]),b,.2,.06),0,0,.38)}
  else if(n==='presente'){add(ex(caixa(2.1,1.5,.08),a,1.4,.06),0,-.45);add(ex(caixa(2.4,.42,.06),a,1.7,.06),0,.6);add(ex(caixa(.36,2.06,.03),b,1.76,.06),0,-.18);[-1,1].forEach(l=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.36,.13,14,30),b);t.scale.set(1.2,.8,1);add(t,l*.4,1.12,0,l*.5)})}
  else if(n==='celular'){add(ex(caixa(1.75,3.1,.32),e,.22,.07));add(ex(caixa(1.5,2.82,.2),a,.06,.02),0,0,.2);add(ex(caixa(.5,.1,.05),e,.04,.01),0,1.2,.27);add(ex(poly([[-.3,.42],[-.3,-.42],[.48,0]]),b,.1,.03),0,0,.3)}
  else if(n==='calendario'){add(ex(caixa(2.5,2.3,.25),b,.35,.06),0,-.15);add(ex(caixa(2.5,.75,.2),a,.4,.07),0,.72);[-.65,.65].forEach(x=>add(ex(caixa(.18,.6,.08),e,.3,.03),x,1.15,.1));for(let i=0;i<6;i++)add(ex(caixa(.42,.36,.07),i===4?a:M('#cfc8de'),.06,.02),-.72+i%3*.72,-.2-Math.floor(i/3)*.6,.26)}
  else if(n==='moeda'){add(ex(circ(1.35),a,.22,.1));const t=new THREE.Mesh(new THREE.TorusGeometry(1.1,.07,12,48),b);add(t,0,0,.22);add(ex(caixa(.2,1.3,.08),b,.1,.04),0,0,.24);[.32,-.32].forEach(y=>add(ex(caixa(.85,.18,.08),b,.1,.04),0,y,.25))}
  else{const p=[];for(let i=0;i<10;i++){const r=i%2?.68:1.55,t=Math.PI/2+i*Math.PI/5;p.push([Math.cos(t)*r,Math.sin(t)*r])}add(ex(poly(p),a,.45,.14))}
  G.scale.setScalar(.98);return G}
 return{quadro(n,cor,t,t0){if(!ini())return null;const k=n+cor;let o=obj[k];if(!o){o=obj[k]=faz(n,cor);cena.add(o)}for(const q in obj)obj[q].visible=q===k;const d=t-t0,g=eo(d/.9);o.rotation.set(Math.sin(d*1.1)*.16+.1,(1-g)*-3.2+Math.sin(d*1.3)*.5,Math.sin(d*.8)*.07);R.render(cena,cam);return cv}}})();
