
/* ---------- material para a instalação ---------- */
const MAT_KEY='clemar.material.v1';
const MDEF={dist:'15',desn:'3',volt:'380',quadro:'20',dreno:'5',perda:'10',ps:'auto',pl:'auto'};
let mat={...MDEF};try{Object.assign(mat,JSON.parse(localStorage.getItem(MAT_KEY)||'{}'))}catch(e){}
// diâmetros típicos por circuito (R-410A), pré-dimensionamento: confirmar no manual de instalação
const PIPE={10:{s:'1 1/8"',l:'1/2"'},15:{s:'1 3/8"',l:'5/8"'},20:{s:'1 3/8"',l:'5/8"'},25:{s:'1 5/8"',l:'7/8"'},30:{s:'1 5/8"',l:'7/8"'}};
const OD={'1/2"':12.7,'5/8"':15.88,'7/8"':22.23,'1 1/8"':28.58,'1 3/8"':34.93,'1 5/8"':41.28}; // mm, diâmetro externo
// parede típica para R-410A (automática): até 1/2" 0,79 mm; 5/8" a 7/8" 1,00 mm; 1 1/8" ou mais 1,27 mm
const wallAuto=d=>OD[d]<=12.7?0.79:OD[d]<=22.23?1.0:1.27;
const wallOf=(d,v)=>v&&v!=='auto'?mnum(v):wallAuto(d);
const kgm=(d,t)=>Math.PI*(OD[d]-t)*t*8.94/1000; // kg/m de cobre
const CAB=[[1.5,15.5],[2.5,21],[4,28],[6,36],[10,50],[16,68],[25,89],[35,110],[50,134],[70,171],[95,207],[120,239]]; // NBR 5410, B1, 3 condutores, PVC
const DJ=[10,16,20,25,32,40,50,63,70,80,100,125,160,200];
const mnum=s=>{const v=parseFloat(String(s??'').replace(',','.'));return isFinite(v)?v:NaN};
function cabo(Ib,L,V){
  for(const [S,Iz] of CAB){
    if(Iz<Ib)continue;
    const dj=DJ.find(d=>d>=Ib);if(!dj||dj>Iz)continue;
    const dv=Math.sqrt(3)*Ib*L*0.0172/S*0.85/V*100;
    if(dv>3)continue;
    const T=S<=16?S:S<=35?16:S/2;
    return{S,Iz,dj,dv,T};
  }
  return null;
}
const fS=s=>String(s).replace('.',',');
function matCalc(r,inp){
  const dist=mnum(mat.dist),desn=mnum(mat.desn)||0,V=mnum(mat.volt)||380,Lq=mnum(mat.quadro),Ld=mnum(mat.dreno),p=(mnum(mat.perda)||0)/100;
  if(!(dist>0)||!(Lq>0))return null;
  const q=Math.max(1,inp.qty||1);
  const mods=r.cond.replace(/\(.*\)/,'').split('+').map(s=>s.trim()).filter(Boolean).map(s=>({nome:s,tr:parseInt(s.replace(/\D+/g,'').slice(-2))||10}));
  const sumTR=mods.reduce((t,m)=>t+m.tr,0);
  const Lr=dist+Math.abs(desn);
  const items=[],add=(g,item,spec,qt,un,obs)=>{const k=g+'|'+item+'|'+spec+'|'+un;const o=items.find(x=>x.k===k);if(o){o.q+=qt;return}items.push({k,g,item,spec,q:qt,un,obs:obs||''})};
  let juntas=0,carga=0,kgCu=0;const bars={},warnW=new Set();
  mods.forEach(m=>{
    const pp=PIPE[m.tr]||PIPE[10];
    const Lc=Lr*(1+p);
    const curv=4+2*Math.floor(Lr/10);
    [[pp.s,'sucção','19 mm',mat.ps],[pp.l,'líquido','13 mm',mat.pl]].forEach(([d,lin,iso,wv])=>{
      const t=wallOf(d,wv),wa=wallAuto(d),kg=kgm(d,t)*Lc*q;kgCu+=kg;
      if(t<wa-1e-6)warnW.add(`${d} (${lin}): parede ${fS(t.toFixed(2))} mm abaixo da típica de ${fS(wa.toFixed(2))} mm para R-410A`);
      add('Linha frigorífica','Tubo de cobre rígido',`${d} × ${fS(t.toFixed(2))} mm (linha de ${lin})`,Lc*q,'m',`≈ ${f2(kgm(d,t))} kg/m · ${f1(kg)} kg${wv&&wv!=='auto'?'':' · parede automática'}`);
      bars[d]=(bars[d]||0)+Lc*q;
      add('Linha frigorífica','Curva 90° de cobre (raio longo)',d,curv*q,'un','Estimativa: 4 + 2 a cada 10 m');
      add('Linha frigorífica','Isolamento elastomérico tubular',`${d} × ${iso}`,Math.ceil(Lc/2)*q,'tubo de 2 m',lin==='sucção'?'Sucção sempre isolada':'Líquido isolado (clima quente / trecho externo)');
      juntas+=(Math.ceil(Lc/5)-1+curv*2+2)*q;
    });
    if(desn>0)add('Linha frigorífica','Sifão de óleo na sucção',pp.s,(1+Math.floor(desn/6))*q,'un','Condensadora acima: 1 na base da subida + 1 a cada 6 m');
    add('Fixação e serviços','Suporte / abraçadeira para o par de linhas','perfilado + abraçadeira com isolamento',(Math.ceil(Lr/1.5)+1)*q,'un','1 a cada 1,5 m');
    {const di=OD[pp.l]-2*wallOf(pp.l,mat.pl);carga+=Lr*(Math.PI/4*di*di)*1.05/1000*q;}
    // elétrica da condensadora
    const P=r.pec*(m.tr/sumTR),Iop=P/(Math.sqrt(3)*V*0.85),Ib=1.5*Iop;
    const c=cabo(Ib,Lq,V);
    if(c){
      add('Elétrica',`Cabo de cobre flexível ${fS(c.S)} mm² (fases)`,`alimentação ${m.nome}`,3*Lq*(1+p)*q,'m',`I estimada ${f0(Ib)} A · queda ${f1(c.dv)}%`);
      add('Elétrica',`Cabo de cobre flexível ${fS(c.T)} mm² verde-amarelo (terra)`,`alimentação ${m.nome}`,Lq*(1+p)*q,'m','');
      add('Elétrica',`Disjuntor tripolar ${c.dj} A`,`curva D · ${m.nome}`,q,'un','Confirmar com o MOCP da placa');
    }else add('Elétrica','Alimentação da condensadora',m.nome,q,'un','Corrente alta para cálculo simples: dimensionar com o projeto elétrico');
    add('Elétrica','Cabo de comando / interligação','vias e seção conforme esquema elétrico',Lr*(1+p)*q,'m',`evaporadora ↔ ${m.nome}`);
    add('Fixação e serviços','Amortecedor de vibração (coxim)',`base da ${m.nome}`,4*q,'un','');
  });
  // motor da evaporadora
  const cv=r.motor||0;
  if(cv>0){
    const Iop=cv*736/0.85/(Math.sqrt(3)*V*0.85),Ib=1.25*Iop,c=cabo(Ib,Lq,V);
    if(c){
      add('Elétrica',`Cabo de cobre flexível ${fS(c.S)} mm² (fases)`,`motor da evaporadora ${f1(cv)} CV`,3*Lq*(1+p)*q,'m',`I estimada ${f1(Ib)} A · queda ${f1(c.dv)}%`);
      add('Elétrica',`Cabo de cobre flexível ${fS(c.T)} mm² verde-amarelo (terra)`,'motor da evaporadora',Lq*(1+p)*q,'m','');
      add('Elétrica',`Disjuntor-motor / disjuntor tripolar ${c.dj} A`,'motor da evaporadora',q,'un','Ajustar à corrente nominal do motor');
    }
  }
  add('Elétrica','Eletroduto + conexões','diâmetro pela ocupação dos cabos',Lq*(1+p)*q,'m','Um por circuito ou bandeja compartilhada');
  // dreno
  if(Ld>0){
    const dd=r.size<=20?'32 mm (1")':'40 mm (1 1/4")';
    add('Dreno','Tubo PVC soldável',dd,Ld*(1+p)*q,'m','Caimento mínimo de 1%; nunca menor que a conexão da bandeja');
    add('Dreno','Sifão na saída da bandeja',dd,q,'un','Altura ≥ pressão negativa do ventilador');
    add('Dreno','Joelhos / tês PVC',dd,(2+Math.ceil(Ld/3))*q,'un','Estimativa');
    add('Dreno','Isolamento do dreno (trecho no forro)',dd,Math.ceil(Ld/2)*q,'tubo de 2 m','Evita condensação no forro');
  }
  add('Fixação e serviços','Amortecedor de vibração (coxim)','base da evaporadora',4*q,'un','');
  add('Fixação e serviços','Solda foscoper / prata',`≈ ${f0(juntas)} juntas`,Math.ceil(juntas/6),'vareta','≈ 1 vareta a cada 6 juntas (estimativa)');
  add('Fixação e serviços','Nitrogênio seco','solda com purga + teste de estanqueidade',1,'cilindro','Teste com a pressão indicada no manual (R-410A)');
  add('Fixação e serviços','Fita de acabamento e cola para elastomérico','',Math.max(1,Math.ceil(Object.values(bars).reduce((a,b)=>a+b,0)/40)),'kit','≈ 1 kit a cada 40 m de tubo isolado');
  const varas=Object.entries(bars).map(([d,m])=>`${d}: ${Math.ceil(m/5)} varas de 5 m`);
  return{items,mods,Lr,q,carga,varas,V,inv:r.inv,kgCu,warnW:[...warnW]};
}
function renderMat(r,inp){
  const sec=$('matSec');if(!sec)return;
  if(!r||r.ct==null){sec.classList.add('hide');return}
  sec.classList.remove('hide');
  $('matWho').className='pill '+(r.inv?'iv':'fx');
  $('matWho').textContent=`${inp.qty>1?inp.qty+'× ':''}${r.model}${r.tag?' · '+r.tag:''} · ${r.inv?'Inverter':'Fixa'}`;
  const o=matCalc(r,inp);
  if(!o){$('matSum').innerHTML='Informe a distância até a condensadora e até o quadro elétrico.';$('matTab').innerHTML='';LASTMAT=null;return}
  LASTMAT=o;
  const nc=o.mods.length*o.q;
  $('matSum').innerHTML=`<b>${nc} circuito${nc>1?'s':''} frigorífico${nc>1?'s':''}</b> (${esc(r.cond.replace(/\(.*\)/,'').trim())}${o.q>1?' em cada uma das '+o.q+' máquinas':''}) · trajeto de ${f1(o.Lr)} m · alimentação ${o.V} V trifásico.<br>
    Cobre: ${o.varas.join(' · ')} · <b>≈ ${f1(o.kgCu)} kg</b> de tubo.<br>
    Refrigerante contido nas linhas de líquido: <b>≈ ${f1(o.carga)} kg</b>${o.inv?' (valor para R-410A; com R-32 fica ≈ 10% menor)':' de R-410A'}. Use como referência para a carga adicional; a carga de fábrica e a regra de complemento estão no manual da condensadora.`+(o.warnW.length?`<div class="al w" style="margin-top:8px"><b>Parede fina para R-410A:</b> ${o.warnW.map(esc).join('; ')}. Confirme a pressão de trabalho com o fabricante do tubo.</div>`:'');
  const G=['Linha frigorífica','Elétrica','Dreno','Fixação e serviços'];
  const qf=(x,un)=>un==='m'?f1(x):f0(Math.ceil(x-1e-9));
  $('matTab').innerHTML=`<thead><tr><th class="l">Item</th><th class="l">Especificação</th><th>Qtd.</th><th class="l">Un.</th><th class="l">Observação</th></tr></thead>`+
    G.map(g=>{const L=o.items.filter(i=>i.g===g);if(!L.length)return'';return`<tbody><tr><td colspan="5" class="l" style="background:var(--zone);font-weight:700;color:var(--ink)">${g}</td></tr>`+
      L.map(i=>`<tr><td class="l">${esc(i.item)}</td><td class="l">${esc(i.spec)}</td><td class="mono"><b>${qf(i.q,i.un)}</b></td><td class="l">${esc(i.un)}</td><td class="l" style="white-space:normal;color:var(--muted);font-size:12.5px;min-width:200px">${esc(i.obs)}</td></tr>`).join('')+'</tbody>'}).join('');
}
let LASTMAT=null;
function matToForm(){['dist','desn','volt','quadro','dreno','perda','ps','pl'].forEach(k=>{const e=$('m_'+k);if(e)e.value=mat[k]})}
function matInit(){
  if(!$('matSec'))return;
  matToForm();
  $('matForm').addEventListener('input',e=>{const k=(e.target.id||'').replace(/^m_/,'');if(k in MDEF){mat[k]=e.target.value;try{localStorage.setItem(MAT_KEY,JSON.stringify(mat))}catch(_){}render()}});
  $('matForm').addEventListener('change',e=>{const k=(e.target.id||'').replace(/^m_/,'');if(k in MDEF){mat[k]=e.target.value;try{localStorage.setItem(MAT_KEY,JSON.stringify(mat))}catch(_){}render()}});
  $('matCopy').addEventListener('click',async()=>{
    if(!LASTMAT)return;
    const n=x=>String(+(+x).toFixed(2)).replace('.',',');
    const t=[['Grupo','Item','Especificação','Qtd','Un','Observação'].join('\t')].concat(LASTMAT.items.map(i=>[i.g,i.item,i.spec,i.un==='m'?n(i.q):Math.ceil(i.q-1e-9),i.un,i.obs].join('\t'))).join('\n');
    try{await navigator.clipboard.writeText(t);$('matCopy').textContent='Copiado ✓'}catch(e){$('matCopy').textContent='Não foi possível copiar'}
    setTimeout(()=>$('matCopy').textContent='Copiar tabela p/ Excel',1800);
  });
  $('matDuct').addEventListener('click',()=>{
    const v=lastEval&&lastEval.inp&&lastEval.inp.vae;if(!(v>0))return;
    if(window.CLEMAR&&CLEMAR.dimFlow)CLEMAR.dimFlow(v/Math.max(1,lastEval.inp.qty||1));
  });
  const pb=$('pedFromDuct');
  if(pb)pb.addEventListener('click',()=>{
    const d=window.CLEMAR&&CLEMAR.duct&&CLEMAR.duct();
    if(!d||!(d.pa>0)){pb.textContent='Monte a rede na aba Projeto primeiro';setTimeout(()=>pb.textContent='usar a perda de carga calculada na aba Dutos',2200);return}
    const el=$('ped');el.value=String(Math.round(d.pa/9.80665*10)/10).replace('.',',');el.dispatchEvent(new Event('input',{bubbles:true}));
  });
}
