/* ======== Dimensionamento de cabos — NBR 5410 (lógica da planilha "Dimensionamento de cabos padrão") ======== */
window.CABOS=(()=>{
const D=/*CABOS_DATA*/{};
const SEC=D.sec;
const DJ=[6,10,13,16,20,25,32,40,50,63,70,80,100,125,160,200,225,250,320,400,500,630,800,1000,1250,1600];
const INST={A1:'A1 — condutores isolados em eletroduto em parede termicamente isolante',A2:'A2 — cabo multipolar em eletroduto em parede isolante',
  B1:'B1 — condutores isolados em eletroduto aparente ou embutido em alvenaria',B2:'B2 — cabo multipolar em eletroduto aparente ou em alvenaria',
  C:'C — cabos uni/multipolares fixados em parede ou bandeja não perfurada',D:'D — cabo em eletroduto enterrado',E:'E — cabo multipolar ao ar livre (bandeja perfurada, leito)',
  F:'F — unipolares justapostos ao ar livre (2 condutores ou trifólio)',Fj:'Fj — unipolares justapostos em plano, ao ar livre',Gh:'Gh — unipolares espaçados na horizontal',Gv:'Gv — unipolares espaçados na vertical'};
const FORMA={r1:'Em feixe: ao ar livre, embutidos ou em conduto fechado',r2:'Camada única em parede, piso ou bandeja não perfurada',r3:'Camada única no teto',r4:'Camada única em bandeja perfurada',r5:'Camada única em leito ou suporte',
  c2:'Mais de uma camada — 2 camadas',c3:'Mais de uma camada — 3 camadas',c4:'Mais de uma camada — 4 ou 5 camadas',c6:'Mais de uma camada — 6 a 8 camadas',c9:'Mais de uma camada — 9 ou mais'};
const PAD0={inst:'B1',temp:'30',agr:'3',forma:'r1',mat:'Cu',iso:'PVC',dv:'2'};
const n=s=>{const v=parseFloat(String(s??'').replace(',','.'));return isFinite(v)?v:NaN};
function tempF(iso,inst,t){
  const tb=D.temp[iso==='PVC'?'PVC':'EPR'],ks=Object.keys(tb).map(Number).sort((a,b)=>a-b),col=inst==='D'?1:0;
  const k=ks.find(x=>x>=t-1e-9);if(k==null)return{f:null,t:null};
  return{f:tb[String(k)][col],t:k};
}
function agrF(nc,forma){
  const ci=D.agr.cols.indexOf(forma);let row=D.agr.rows[0];
  for(const r of D.agr.rows)if(r[0]<=nc)row=r;
  return{f:row[ci+1],row:row[0]};
}
function capRow(inst,mat,iso,H){
  const i=iso==='PVC'?'PVC':'EPR';
  return D.cap[inst+mat+i+H]||D.cap[inst+mat+i+(H===2?3:2)]||null;
}
const terra=S=>{const r=D.terra.find(x=>x[0]>=S-1e-9);return r?r[1]:S};
/* c: {fn,sys:'3'|'2'|'cc',L,P,I,V,inst,temp,agr,forma,mat,iso,T,dv,dj,sman,nN,nT} */
function calc(c){
  const sys=c.sys||'3',dc=sys==='cc',H=sys==='3'?3:2;
  const L=n(c.L),V=n(c.V),T=Math.max(1,Math.round(n(c.T))||1),dv=n(c.dv),P=n(c.P),Iin=n(c.I);
  const err=[];
  if(!(V>0))err.push('tensão');if(!(L>0))err.push('comprimento');if(!(dv>0))err.push('queda admissível');
  let I=Iin>0?Iin:dc?P*1000/V:H===3?P/(V*Math.sqrt(3))*1000:P/V*1000;
  if(!(I>0))err.push('potência ou corrente');
  if(err.length)return{err:'Falta: '+err.join(', ')};
  const inst=c.inst||'B1',mat=c.mat||'Cu',iso=c.iso||'PVC';
  const tf=tempF(iso,inst,n(c.temp));
  if(tf.f==null)return{err:`Temperatura acima da tabela (${iso==='PVC'?'PVC até 60':'EPR/XLPE até 80'} °C)`};
  const agr=Math.max(1,n(c.agr)||H),ncirc=Math.max(1,Math.round(agr/H)),af=agrF(ncirc,c.forma||'r1');
  const Iag=I/(tf.f*af.f);
  const row=capRow(inst,mat,iso,H);
  if(!row)return{err:'Combinação de instalação/material/isolante sem tabela'};
  const idx=S=>SEC.indexOf(S);
  let iA=row.findIndex(v=>v>0&&v>Iag/T);
  if(iA<0)return{err:`Corrente de ${I.toFixed(0)} A acima da tabela: use mais condutores por fase`};
  const k=mat==='Al'?34:56,dvV=V*dv/100;
  const Z=dc?2*L*I/(T*k*dvV):H===3?I*L*Math.sqrt(3)/(k*T*dvV):2*I*L/(k*T*dvV);
  let iZ=SEC.findIndex(S=>S>=Z-1e-9);if(iZ<0)iZ=SEC.length-1;
  const Smin=mat==='Al'?16:2.5,iM=idx(Smin);
  let i=Math.max(iA,iZ,iM),crit=i===iA&&iA>=iZ&&iA>=iM?'capacidade de condução':i===iZ&&iZ>=iM?'queda de tensão':'seção mínima';
  const Sman=n(c.sman);let manual=false,warn=[];
  if(Sman>0){const im=SEC.findIndex(S=>S>=Sman-1e-9);if(im>=0){if(im<i)warn.push(`Seção manual ${String(SEC[im]).replace('.',',')} mm² menor que a calculada (${String(SEC[i]).replace('.',',')} mm²)`);i=im;manual=true;crit='manual';}}
  const Izf=j=>(row[j]||0)*T*tf.f*af.f;
  const djMan=n(c.dj);let In=djMan>0?djMan:DJ.find(d=>d>=I-1e-9);
  if(!In)In=Math.ceil(I);
  if(In<I-1e-9)warn.push(`Disjuntor de ${In} A menor que a corrente de projeto (${I.toFixed(1)} A)`);
  let bumped=false;
  if(!manual){while(Izf(i)<In-1e-9&&i<SEC.length-1&&row[i+1]>0){i++;bumped=true;}if(bumped)crit='coordenação com o disjuntor';}
  const S=SEC[i],Iz=Izf(i);
  if(Iz<In-1e-9)warn.push(`Iz ${Iz.toFixed(0)} A < disjuntor ${In} A: o cabo não fica protegido`);
  const dvR=dc?2*L*I*100/(k*V*T*S):H===3?Math.sqrt(3)*L*I*100/(k*V*T*S):2*I*L*100/(k*V*T*S);
  if(dvR>dv+1e-9)warn.push(`Queda de tensão ${dvR.toFixed(2)}% acima da admissível`);
  const nN=Math.max(0,Math.round(n(c.nN))||0),nT=Math.max(0,Math.round(n(c.nT))||0);
  return{I,ft:tf.f,tTab:tf.t,fa:af.f,ncirc,Iag,SA:SEC[iA],SZ:SEC[iZ],Z,Smin,S,T,Sn:S,St:terra(S),In,Iz,Itab:row[i]*T,dvR,crit,warn,H,dc,L,nN,nT,
    mFase:L*H*T,mNeutro:L*nN*T,mTerra:L*nT};
}
const PADKEY='clemar.cabos.v1';
let st={pad:{...PAD0},list:[]};
try{const s=JSON.parse(localStorage.getItem(PADKEY)||'null');if(s){st.pad={...PAD0,...(s.pad||{})};st.list=Array.isArray(s.list)?s.list:[];}}catch(e){}
const save=()=>{try{localStorage.setItem(PADKEY,JSON.stringify(st))}catch(e){}};
const padrao=()=>({...st.pad});
return{calc,padrao,DJ,SEC,INST,FORMA,st,save,PAD0,terra};
})();

/* ---------- aba Dimensionar cabos ---------- */
(()=>{
const $=i=>document.getElementById(i),C=window.CABOS,st=C.st;
if(!$('v-cabos'))return;
const fS=v=>String(v).replace('.',','),f1=v=>isFinite(v)?(+v).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1}):'—',f2=v=>isFinite(v)?(+v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}):'—';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const opt=(o,v)=>Object.entries(o).map(([k,t])=>`<option value="${k}"${String(k)===String(v)?' selected':''}>${esc(t)}</option>`).join('');
const NEW=()=>({circ:'',fn:'F',de:'',para:'',sys:'3',L:'',P:'',I:'',V:'380',T:'1',dj:'',sman:'',nN:'0',nT:'1',...C.padrao()});
const SAMPLE={circ:'QDCA',fn:'F',de:'QGBT',para:'QDCA',sys:'3',L:'30',P:'65,664',I:'',V:'380',inst:'B1',temp:'35',agr:'3',forma:'r1',mat:'Cu',iso:'EPR',T:'1',dv:'2',dj:'100',sman:'',nN:'1',nT:'1'};
const F=(k,lab,inner,hint)=>`<div class="f"><label>${lab}</label><div class="in">${inner}</div>${hint?`<span class="hint">${hint}</span>`:''}</div>`;
const inp=(k,v,u,ph)=>`<input data-k="${k}" value="${esc(v)}" inputmode="decimal"${ph?` placeholder="${ph}"`:''}>${u?`<span class="u">${u}</span>`:''}`;
const txt=(k,v,ph)=>`<input data-k="${k}" value="${esc(v)}"${ph?` placeholder="${ph}"`:''}>`;
const sel=(k,o,v)=>`<select data-k="${k}">${opt(o,v)}</select>`;
const SYS={'3':'CA trifásico — 3 condutores carregados','2':'CA mono/bifásico — 2 condutores carregados','cc':'Corrente contínua (CC)'};
function padHTML(){
  const p=st.pad;
  return F('inst','Tipo de instalação (método)',sel('inst',C.INST,p.inst))+F('temp','Temperatura ambiente',inp('temp',p.temp,'°C'),'Solo, no método D')+
    F('agr','Condutores carregados agrupados',inp('agr',p.agr,'cond.'),'Total no mesmo eletroduto/bandeja')+F('forma','Forma de agrupamento',sel('forma',C.FORMA,p.forma))+
    F('mat','Material',sel('mat',{Cu:'Cobre',Al:'Alumínio'},p.mat))+F('iso','Isolação',sel('iso',{PVC:'PVC (70 °C)',EPR:'EPR (90 °C)',XLPE:'XLPE (90 °C)'},p.iso))+
    F('dv','Queda de tensão admissível',inp('dv',p.dv,'%'));
}
function cardHTML(c,i){
  return`<div class="card cab" data-i="${i}">
  <div class="calc-h" style="flex-wrap:wrap;gap:8px"><b style="font-size:17px">Circuito ${i+1}</b><span class="pill fx cabtag">${esc(c.circ||'sem nome')}</span><span style="flex:1"></span>
  <button type="button" class="btn" data-act="dup">Duplicar</button><button type="button" class="btn" data-act="del">Remover</button></div>
  <div class="fields">
  ${F('circ','Circuito',txt('circ',c.circ,'ex.: QF-1'))}${F('fn','Função',sel('fn',{F:'Força',L:'Luz'},c.fn))}${F('de','De',txt('de',c.de,'ex.: QGBT'))}${F('para','Para',txt('para',c.para,'ex.: condensadora'))}
  ${F('sys','Sistema',sel('sys',SYS,c.sys))}${F('V','Tensão',inp('V',c.V,'V'))}${F('L','Comprimento',inp('L',c.L,'m'))}
  ${F('P','Potência',inp('P',c.P,c.sys==='cc'?'kW':'kVA'),'Ou informe a corrente →')}${F('I','Corrente de projeto',inp('I',c.I,'A','opcional'),'Se preenchida, ignora a potência')}
  ${F('inst','Tipo de instalação',sel('inst',C.INST,c.inst))}${F('temp','Temperatura',inp('temp',c.temp,'°C'))}${F('agr','Cond. carregados agrupados',inp('agr',c.agr,'cond.'))}
  ${F('forma','Forma de agrupamento',sel('forma',C.FORMA,c.forma))}${F('mat','Material',sel('mat',{Cu:'Cobre',Al:'Alumínio'},c.mat))}${F('iso','Isolação',sel('iso',{PVC:'PVC',EPR:'EPR',XLPE:'XLPE'},c.iso))}
  ${F('T','Condutores por fase',inp('T',c.T,'×'))}${F('dv','Queda admissível',inp('dv',c.dv,'%'))}${F('dj','Disjuntor',inp('dj',c.dj,'A','auto'),'Vazio = menor padrão ≥ corrente')}
  ${F('sman','Seção manual',inp('sman',c.sman,'mm²','auto'))}${F('nN','Neutro',inp('nN',c.nN,'cond.'))}${F('nT','Terra',inp('nT',c.nT,'cond.'))}
  </div><div class="zone cabres"></div></div>`;
}
function resHTML(r,c){
  if(r.err)return`<span style="color:var(--muted)">${esc(r.err)}</span>`;
  const S=x=>`${r.T>1?r.T+' × ':''}${fS(x)} mm²`;
  return`<div style="display:flex;flex-wrap:wrap;gap:6px 18px;align-items:baseline">
    <span>I = <b>${f1(r.I)} A</b></span><span>FCT ${fS(r.ft)} (${r.tTab} °C) · FCA ${fS(r.fa)} (${r.ncirc} circ.)</span><span>I corrigida = <b>${f1(r.Iag)} A</b></span></div>
    <div style="display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:6px"><span>Capacidade: ${fS(r.SA)} mm²</span><span>Queda: ${fS(r.SZ)} mm²</span><span>Mínima: ${fS(r.Smin)} mm²</span></div>
    <div style="margin-top:8px;font-size:16px">Fase <b>${S(r.S)}</b>${r.nN?` · neutro <b>${S(r.Sn)}</b>`:''}${r.nT?` · terra <b>${fS(r.St)} mm²</b>`:''} · disjuntor <b>${r.In} A</b></div>
    <div style="color:var(--muted);font-size:13.5px;margin-top:2px">Critério: ${esc(r.crit)} · Iz corrigida ${f1(r.Iz)} A (tabela ${f1(r.Itab)} A) · ΔV real ${f2(r.dvR)}%</div>
    ${r.warn.map(w=>`<div class="al w" style="margin-top:6px">${esc(w)}</div>`).join('')}`;
}
let RES=[];
function summary(){
  const rows=st.list.map((c,i)=>({c,r:RES[i]})).filter(x=>x.r&&!x.r.err);
  const tot={};const addm=(k,m)=>{if(m>0)tot[k]=(tot[k]||0)+m};
  rows.forEach(({c,r})=>{const cu=c.mat==='Al'?'alumínio':'cobre';addm(`Cabo de ${cu} ${fS(r.S)} mm² (fase${r.nN?'/neutro':''})`,r.mFase+r.mNeutro);addm(`Cabo de ${cu} ${fS(r.St)} mm² verde-amarelo (terra)`,r.mTerra);});
  $('cabSum').innerHTML=`<thead><tr><th class="l">Circuito</th><th class="l">De → Para</th><th>L [m]</th><th>I [A]</th><th>I corr. [A]</th><th>Fase</th><th>Neutro</th><th>Terra</th><th>Disjuntor</th><th>Iz [A]</th><th>ΔV [%]</th><th class="l">Critério</th></tr></thead><tbody>`+
    (rows.length?rows.map(({c,r})=>`<tr${r.warn.length?' class="bad"':''}><td class="l"><b>${esc(c.circ||'—')}</b></td><td class="l">${esc(c.de)} → ${esc(c.para)}</td><td class="mono">${f1(r.L)}</td><td class="mono">${f1(r.I)}</td><td class="mono">${f1(r.Iag)}</td><td class="mono"><b>${r.T>1?r.T+'×':''}${fS(r.S)}</b></td><td class="mono">${r.nN?fS(r.Sn):'—'}</td><td class="mono">${r.nT?fS(r.St):'—'}</td><td class="mono">${r.In} A</td><td class="mono">${f1(r.Iz)}</td><td class="mono">${f2(r.dvR)}</td><td class="l">${esc(r.crit)}</td></tr>`).join(''):'<tr><td colspan="12" class="l" style="color:var(--muted);padding:12px">Nenhum circuito completo ainda.</td></tr>')+'</tbody>';
  matCab();
  const t=Object.entries(tot);
  $('cabTot').innerHTML=t.length?'<b>Total de cabos (sem sobras):</b> '+t.map(([k,m])=>`${esc(k)}: <b>${f1(m)} m</b>`).join(' · '):'';
}
function calcCard(i){
  const c=st.list[i],el=$('cabList').querySelector(`.cab[data-i="${i}"]`);if(!el)return;
  RES[i]=C.calc(c);el.querySelector('.cabres').innerHTML=resHTML(RES[i],c);el.querySelector('.cabtag').textContent=c.circ||'sem nome';
  const u=el.querySelector('[data-k="P"]+.u');if(u)u.textContent=c.sys==='cc'?'kW':'kVA';
}
function draw(){
  $('cabList').innerHTML=st.list.length?st.list.map(cardHTML).join(''):'<div class="card" style="color:var(--muted)">Nenhum circuito. Use <b>+ Circuito</b>, <b>Importar da seleção</b> ou <b>Exemplo da planilha</b>.</div>';
  RES=[];st.list.forEach((_,i)=>calcCard(i));summary();
}
$('cabPad').innerHTML=padHTML();
$('cabPad').addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;st.pad[k]=e.target.value;C.save();if(window.CLEMAR&&CLEMAR.refreshSel)CLEMAR.refreshSel();});
$('cabPad').addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;st.pad[k]=e.target.value;C.save();if(window.CLEMAR&&CLEMAR.refreshSel)CLEMAR.refreshSel();});
const onEdit=e=>{const k=e.target.dataset.k,card=e.target.closest('.cab');if(!k||!card)return;const i=+card.dataset.i;st.list[i][k]=e.target.value;C.save();calcCard(i);summary();};
$('cabList').addEventListener('input',onEdit);$('cabList').addEventListener('change',onEdit);
$('cabList').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const i=+b.closest('.cab').dataset.i;
  if(b.dataset.act==='del')st.list.splice(i,1);else st.list.splice(i+1,0,{...st.list[i],circ:(st.list[i].circ||'')+' (cópia)'});C.save();draw();});
$('cabAdd').addEventListener('click',()=>{st.list.push(NEW());C.save();draw();const l=$('cabList').lastElementChild;if(l)l.scrollIntoView({behavior:'smooth',block:'start'});});
$('cabSample').addEventListener('click',()=>{st.list.push({...SAMPLE});C.save();draw();});
$('cabClear').addEventListener('click',()=>{if(!st.list.length||confirm('Remover todos os circuitos?')){st.list=[];C.save();draw();}});
C.importSrc=(L,src)=>{st.list=st.list.filter(c=>c.src!==src);L.forEach(x=>st.list.push({...NEW(),...x,src}));C.save();draw();};
C.importSel=L=>C.importSrc(L,'sel');
C.results=()=>st.list.map(c=>({c,r:C.calc(c)}));
C.totals=()=>{const cab={},dj={};C.results().filter(x=>!x.r.err).forEach(({c,r})=>{const cu=c.mat==='Al'?'alumínio':'cobre',isoN=(c.iso||'PVC')==='PVC'?'PVC 70 °C':(c.iso||'EPR')+' 90 °C';
  const add=(k,m)=>{if(m>0)cab[k]=(cab[k]||0)+m};add(`Cabo de ${cu} ${fS(r.S)} mm² · ${isoN} (fase${r.nN?'/neutro':''})`,r.mFase+r.mNeutro);add(`Cabo de ${cu} ${fS(r.St)} mm² · ${isoN} verde-amarelo (terra)`,r.mTerra);
  const k=`Disjuntor ${r.dc?'CC':r.H===3?'tripolar':'bipolar'} ${r.In} A`;dj[k]=(dj[k]||0)+1;});return{cab:Object.entries(cab),dj:Object.entries(dj)};};
function matCab(){const el=$('matCab');if(!el)return;const t=C.totals(),n=st.list.length;
  el.innerHTML=t.cab.length?`<div class="tw"><table><thead><tr><th class="l">Item</th><th>Qtd.</th><th class="l">Un.</th></tr></thead><tbody>${t.cab.map(([k,m])=>`<tr><td class="l">${esc(k)}</td><td class="mono"><b>${f1(m)}</b></td><td class="l">m</td></tr>`).join('')}${t.dj.map(([k,q])=>`<tr><td class="l">${esc(k)}</td><td class="mono"><b>${q}</b></td><td class="l">un</td></tr>`).join('')}</tbody></table></div><p class="hint" style="margin-top:6px">${n} circuito${n>1?'s':''} da aba Dimensionar cabos · metragens sem sobras.</p>`
    :'<p class="lead" style="margin:0">Nenhum circuito dimensionado. Use <b>Dimensionar cabos</b> na lista de material acima ou a aba Dimensionar cabos.</p>';}
C.matCab=matCab;
$('cabImport').addEventListener('click',()=>{
  const L=window.CLEMAR&&CLEMAR.matCircuits&&CLEMAR.matCircuits();
  if(!L||!L.length){$('cabImport').textContent='Selecione uma máquina na aba Seleção primeiro';setTimeout(()=>$('cabImport').textContent='Importar circuitos da seleção',2400);return;}
  C.importSel(L);
});
$('cabCopy').addEventListener('click',async()=>{
  const nn=x=>String(+(+x).toFixed(2)).replace('.',',');
  const lines=[['Circuito','Função','De','Para','Sistema','Tensão V','Comprimento m','Corrente A','Instalação','Temp °C','FCT','FCA','I corrigida A','Condutores/fase','Seção fase mm²','Neutro mm²','Terra mm²','Disjuntor A','Iz A','Queda %','Critério'].join('\t')];
  st.list.forEach((c,i)=>{const r=RES[i];if(!r||r.err)return;lines.push([c.circ,c.fn==='L'?'Luz':'Força',c.de,c.para,c.sys==='cc'?'CC':c.sys==='3'?'3F':'2F',c.V,nn(r.L),nn(r.I),c.inst,c.temp,nn(r.ft),nn(r.fa),nn(r.Iag),r.T,nn(r.S),r.nN?nn(r.Sn):'',r.nT?nn(r.St):'',r.In,nn(r.Iz),nn(r.dvR),r.crit].join('\t'));});
  try{await navigator.clipboard.writeText(lines.join('\n'));$('cabCopy').textContent='Copiado ✓'}catch(e){$('cabCopy').textContent='Não foi possível copiar'}
  setTimeout(()=>$('cabCopy').textContent='Copiar tabela p/ Excel',1800);
});
draw();
})();
