
/* ---------- material para a instalação — dados dos manuais/catálogos Carrier ---------- */
const MAT_KEY='clemar.material.v2';
const MDEF={dist:'15',desn:'3',volt:'380',quadro:'20',dreno:'5',perda:'10',tem:'dura',dia:'rec',ps:'auto',pl:'auto'};
let mat={...MDEF};try{Object.assign(mat,JSON.parse(localStorage.getItem(MAT_KEY)||localStorage.getItem('clemar.material.v1')||'{}'))}catch(e){}
const mnum=s=>{const v=parseFloat(String(s??'').replace(',','.'));return isFinite(v)?v:NaN};
const fS=s=>String(s).replace('.',',');
const OD={'3/8"':9.53,'1/2"':12.7,'5/8"':15.88,'3/4"':19.05,'7/8"':22.23,'1"':25.4,'1 1/8"':28.58,'1 3/8"':34.93,'1 5/8"':41.28,'1 7/8"':47.63};
// parede [mole, meio-dura/dura] em mm — tabela do manual 38EX/38EV/38EXD; '*' = típica (não consta do manual)
const WALL={'1/2"':[0.70,0.70],'5/8"':[0.79,0.79],'1 1/8"':[1.14,1.00],'1 3/8"':[1.27,1.14],'1 5/8"':[1.59,1.27],'1 7/8"':[1.77,1.40],'3/8"':[0.79,0.79,'*'],'3/4"':[0.79,0.79,'*'],'7/8"':[0.89,0.89,'*'],'1"':[1.00,1.00,'*']};
const wallCat=d=>(WALL[d]||[1,1])[mat.tem==='mole'?0:1];
const wallOf=(d,v)=>v&&v!=='auto'?mnum(v):wallCat(d);
const kgm=(d,t)=>Math.PI*(OD[d]-t)*t*8.94/1000;
// Split 38EX / 38EV / 38EXD — diâmetros pelo comprimento equivalente (CME = CML + nº de conexões × 0,3 m)
const BANDS=[12,24,36,60,84],BANDL=['0 a 12 m','13 a 24 m','25 a 36 m','37 a 60 m','61 a 84 m'];
const SUC={rec:{10:['1 3/8"','1 5/8"','1 5/8"','1 5/8"','1 5/8"'],15:['1 5/8"','1 5/8"','1 5/8"','1 7/8"','1 7/8"']},
           min:{10:['1 1/8"','1 3/8"','1 3/8"','1 5/8"','1 5/8"'],15:['1 3/8"','1 3/8"','1 5/8"','1 5/8"','1 7/8"']}};
const LIQ_UP={10:['1/2"','1/2"','5/8"','5/8"','5/8"'],15:['1/2"','5/8"','5/8"','5/8"','5/8"']};
const DESN_UP=[10,20,20,20,20],DESN_DN={10:[10,20,20,20,20],15:[10,20,20,20,15]};
const KGL={'1/2"':0.100,'5/8"':0.150},KGS={'1 1/8"':0.020,'1 3/8"':0.030,'1 5/8"':0.045,'1 7/8"':0.060};
const CHG={10:[12,4],15:[13,7],20:[15,7],25:[10,1,'38EXD'],30:[12.5,1,'38EXD']}; // [CI, CC] kg
const OIL={EX10:[22.5,'PVE'],EX15:[25,'PVE'],EV10:[45,'PVE'],EV15:[50,'PVE'],EX20:[6,'POE'],EX25:[6,'POE'],EX30:[6,'POE']}; // ml/m acima de 30 m
// corrente máxima da condensadora (compressor + ventilador) [220, 380, 440 V]; null = sem dado no catálogo
const IMAX={'38EX10':[48.3,29.7,null],'38EX15':[57.9,37.8,null],'38EX20':[67.1,43.8,null],'38EV10':[51.8,32.2,null],'38EV15':[58.0,35.2,null],'38EX25':[108.5,61.1,51.6],'38EX30':[120.5,89.2,70.3]};
// corrente nominal do motor do ventilador (A) por CV [220, 380, 440 V]
const FLA=[[2,5.7,3.3,null],[3,8.3,4.8,4.1],[4,11.6,6.7,5.8],[5,14.1,8.2,null],[6,16.0,9.2,null],[7.5,20.0,11.5,10.0],[10,26.4,15.2,13.2],[12.5,32.0,18.5,16.0],[15,37.5,21.7,18.8],[20,53.0,31.0,null]];
const VI=V=>V<=220?0:V<=380?1:2;
function curAt(arr,V){const i=VI(V);if(arr[i]!=null)return{I:arr[i],est:false};if(i===2&&arr[1]!=null)return{I:arr[1]*380/440,est:true};if(i===1&&arr[0]!=null)return{I:arr[0]/1.73,est:true};return{I:null,est:true};}
// Self: Imáx a 220 V (380 V = ÷ 1,73; 440 V = ÷ 2) — catálogo Self Contained
const SIMAX={BRS:{'06':22.6,'08':30.3,'12':45.9,'14':53.6,'16':59.6,'25':89.8},BZ:{'06':23.9,'08':31.6,'12':48.5,'14':56.2,'16':62.2,'25':96.8},BX:{'06':27.4,'08':37.2,'12':54.5,'14':62.2,'16':71.2}};
SIMAX.BRP=SIMAX.BRS;
const BWIMAX={'36':[20.9,11.7,null],'60':[28.3,17.3,null]};
// 40BZ: linhas por circuito [0–15 m, 15–30 m] × [ascendente (condensador abaixo), demais]
const BZL={5:[['1/2"','3/8"'],['1/2"','1/2"']],7.5:[['1/2"','1/2"'],['1/2"','1/2"']]};
const BZD={5:[['3/4"','7/8"'],['3/4"','1"']],7.5:[['7/8"','1"'],['7/8"','1 1/8"']]};
const GPM={'1/2"':104,'3/8"':54,'3/4"':22,'7/8"':28,'1"':37,'1 1/8"':48}; // g/m de refrigerante (R-407C) — 3/8" estimado
const CK={5:3.51,7.5:5.03}; // carga média do condensador remoto 9CK por circuito (kg)
const WPIPE=[['3/4"',20.9],['1"',26.6],['1 1/4"',35.1],['1 1/2"',40.9],['2"',52.5],['2 1/2"',62.7],['3"',77.9],['4"',102.3]];

function cabCalc(I,L,V,nome){
  const C=window.CABOS;if(!C)return null;
  return C.calc({...C.padrao(),fn:'F',sys:'3',I:String(I),L:String(L),V:String(V),T:'1',nN:'0',nT:'1',dj:'',sman:''});
}
function matCalc(r,inp){
  const dist=mnum(mat.dist),desn=mnum(mat.desn)||0,V=mnum(mat.volt)||380,Lq=mnum(mat.quadro),Ld=mnum(mat.dreno),p=(mnum(mat.perda)||0)/100;
  const needLine=!r.self||r.type==='BZ'||r.type==='BRS'||r.type==='BRP';
  if((needLine&&!(dist>0))||!(Lq>0))return null;
  const q=Math.max(1,inp.qty||1);
  const items=[],add=(g,item,spec,qt,un,obs)=>{const k=g+'|'+item+'|'+spec+'|'+un;const o=items.find(x=>x.k===k);if(o){o.q+=qt;return}items.push({k,g,item,spec,q:qt,un,obs:obs||''})};
  const warn=[],info=[],circ=[],lines=[];let juntas=0,kgCu=0,carga=0,oleo=0;const bars={};
  const CML=(dist||0)+Math.abs(desn);
  const tube=(d,lin,iso,wv,Lc,obsX)=>{
    const t=wallOf(d,wv),kg=kgm(d,t)*Lc*q;kgCu+=kg;const wc=wallCat(d);
    if(wv&&wv!=='auto'&&t<wc-1e-6)warn.push(`${d} (${lin}): parede de ${fS(t.toFixed(2))} mm abaixo da indicada no manual (${fS(wc.toFixed(2))} mm, ${mat.tem==='mole'?'mole':'dura'}).`);
    add('Linha frigorífica',`Tubo de cobre ${mat.tem==='mole'?'mole (rolo)':'rígido (dura/meio-dura)'}`,`${d} × ${fS(t.toFixed(2))} mm (linha de ${lin})`,Lc*q,'m',`≈ ${f2(kgm(d,t))} kg/m · ${f1(kg)} kg${wv&&wv!=='auto'?' · parede manual':(WALL[d]&&WALL[d][2]?' · parede típica (fora da tabela do manual)':' · parede do manual')}${obsX?' · '+obsX:''}`);
    bars[d]=(bars[d]||0)+Lc*q;
    if(iso)add('Linha frigorífica','Isolamento elastomérico tubular',`${d} × ${iso}`,Math.ceil(Lc/2)*q,'tubo de 2 m',lin==='sucção'?'Sucção sempre isolada':'Isolar no trecho externo / exposto ao sol');
  };
  const feed=(nome,I,est,de,obs)=>{
    const c=cabCalc(I,Lq,V,nome);
    circ.push({circ:nome,de:'Quadro',para:nome,L:String(Lq),I:String(+I.toFixed(1)),V:String(V),sys:'3',fn:'F',nN:'0',nT:'1'});
    if(!c||c.err){add('Elétrica','Alimentação',nome,q,'un','Dimensionar na aba Dimensionar cabos');return;}
    add('Elétrica',`Cabo de cobre ${fS(c.S)} mm² (fases)`,`alimentação ${nome}`,3*Lq*(1+p)*q,'m',`I = ${f1(I)} A${est?' (estimada)':''} · ${c.crit} · ΔV ${f2(c.dvR)}%`);
    add('Elétrica',`Cabo de cobre ${fS(c.St)} mm² verde-amarelo (terra)`,`alimentação ${nome}`,Lq*(1+p)*q,'m','');
    add('Elétrica',`Disjuntor tripolar ${c.In} A`,`${de} · ${nome}`,q,'un',obs||'Confirmar com o MOCP da placa');
    if(c.warn.length)warn.push(`${nome}: ${c.warn.join('; ')}.`);
  };
  let mods=[];
  if(!r.self){
    mods=r.cond.replace(/\(.*\)/,'').split('+').map(s=>s.trim()).filter(Boolean).map(s=>({nome:s,fam:/38EV/.test(s)?'EV':'EX',tr:parseInt(s.replace(/\D+/g,'').slice(-2))||10}));
    const curv=4+2*Math.floor(CML/10),CME=CML+2*curv*0.3;
    let b=BANDS.findIndex(x=>CME<=x);if(b<0){b=4;warn.push(`CME de ${f1(CME)} m acima do máximo de 84 m do manual: consulte a Carrier.`);}
    mods.forEach((m,mi)=>{
      const tk=m.tr===10?10:15;
      const s=SUC[mat.dia==='min'?'min':'rec'][tk][b];
      const l=desn<0?'5/8"':LIQ_UP[tk][b];
      const lim=desn<0?DESN_DN[tk][b]:DESN_UP[b];
      if(Math.abs(desn)>lim)warn.push(`${m.nome}: desnível de ${f1(Math.abs(desn))} m acima do máximo de ${lim} m (condensadora ${desn<0?'abaixo':'acima'} da evaporadora, CME ${BANDL[b]}).`);
      const Lc=CML*(1+p);
      tube(s,'sucção','19 mm',mat.ps,Lc);tube(l,'líquido','13 mm',mat.pl,Lc);
      add('Linha frigorífica','Curva 90° de cobre (raio longo)',s,curv*q,'un','4 + 2 a cada 10 m (cada uma soma 0,3 m ao CME)');
      add('Linha frigorífica','Curva 90° de cobre (raio longo)',l,curv*q,'un','4 + 2 a cada 10 m (cada uma soma 0,3 m ao CME)');
      juntas+=2*(Math.ceil(Lc/5)-1+curv*2+2)*q;
      if(desn>0)add('Linha frigorífica','Sifão de óleo na sucção',s,(1+Math.floor(desn/6))*q,'un','Condensadora acima: 1 na base da subida + 1 a cada 6 m');
      add('Fixação e serviços','Suporte / abraçadeira para o par de linhas','perfilado + abraçadeira com isolamento',(Math.ceil(CML/1.5)+1)*q,'un','1 a cada 1,5 m');
      const ch=CHG[m.tr]||CHG[10],CA=(CML-7)*((KGL[l]||0.15)+(KGS[s]||0.045)),CF=Math.max(0,ch[0]-ch[1]+CA);carga+=CF*q;
      const ok=OIL[m.fam+m.tr]||[m.tr>=20?6:25,m.tr>=20?'POE':'PVE'],ol=CML>30?(CML-30)*ok[0]:0;oleo+=ol*q;
      lines.push(`<b>${m.nome}</b>${mods.length>1?' (circuito '+(mi+1)+')':''}: sucção <b>${s}</b> + líquido <b>${l}</b> · CF = (${fS(ch[0])} − ${fS(ch[1])}) + (${f1(CML)} − 7) × (${fS(KGL[l]||0.15)} + ${fS(KGS[s]||0.045)}) = <b>${f1(CF)} kg</b>${ch[2]?' <span style="color:var(--muted)">(dados 38EXD)</span>':''}${ol>0?` · óleo ${ok[1]} adicional <b>${f0(ol)} ml</b>`:''}`);
      const im=IMAX[m.nome];const cur=im?curAt(im,V):{I:null,est:true};
      if(cur.I!=null)feed(m.nome,cur.I,cur.est,'curva D','Corrente máxima do catálogo (compressor + ventilador); confirmar com o MOCP da placa');
      else add('Elétrica','Alimentação da condensadora',m.nome,q,'un','Sem corrente no catálogo: ver placa');
      add('Elétrica','Cabo de comando / interligação','vias e seção conforme esquema elétrico',CML*(1+p)*q,'m',`evaporadora ↔ ${m.nome}`);
      add('Fixação e serviços','Amortecedor de vibração (coxim)',`base da ${m.nome}`,4*q,'un','');
    });
    info.push(`CME = CML + nº de conexões × 0,3 m = ${f1(CML)} + ${2*curv} × 0,3 = <b>${f1(CME)} m</b> (faixa ${BANDL[b]}) · diâmetros ${mat.dia==='min'?'mínimos':'recomendados'} do manual · condensadora ${desn<0?'abaixo (líquido 5/8" em todas as faixas)':'acima ou no mesmo nível'}.`);
    const cv=r.motor||0;
    if(cv>0){
      const row=FLA.find(x=>x[0]>=cv-1e-9)||FLA[FLA.length-1],cur=curAt(row.slice(1),V);
      if(cur.I!=null){
        const c=cabCalc(1.25*cur.I,Lq,V);
        circ.push({circ:'Motor evaporadora',de:'Quadro',para:`motor ${f1(cv)} CV`,L:String(Lq),I:String(+(1.25*cur.I).toFixed(1)),V:String(V),sys:'3',fn:'F',nN:'0',nT:'1'});
        if(c&&!c.err){
          add('Elétrica',`Cabo de cobre ${fS(c.S)} mm² (fases)`,`motor da evaporadora ${f1(cv)} CV`,3*Lq*(1+p)*q,'m',`In motor ${f1(cur.I)} A${cur.est?' (estimada)':''} × 1,25 = ${f1(1.25*cur.I)} A · ΔV ${f2(c.dvR)}%`);
          add('Elétrica',`Cabo de cobre ${fS(c.St)} mm² verde-amarelo (terra)`,'motor da evaporadora',Lq*(1+p)*q,'m','');
        }
        add('Elétrica','Disjuntor-motor (ajustável)',`faixa que contenha ${f1(cur.I)} A · motor ${f1(row[0])} CV`,q,'un','Ajustar na corrente nominal do motor (placa)');
      }
    }
  }else{
    const T=r.type,nm=r.model;
    if(T==='BZ'){
      const bd=dist<=15?0:1;if(dist>30)warn.push(`Distância de ${f1(dist)} m acima dos 30 m da tabela de linhas do 40BZ: consulte a Carrier.`);
      const asc=desn<0,Lc=CML*(1+p);
      r.circ.forEach((tr,ci)=>{
        const lq=BZL[tr][bd][asc?0:1],dc=BZD[tr][bd][asc?0:1];
        tube(lq,'líquido','13 mm',mat.pl,Lc);tube(dc,'descarga',null,mat.ps,Lc,'isolar só onde houver risco de contato');
        const g=(GPM[lq]+GPM[dc])*CML/1000,ck=CK[tr]||3.51;carga+=(g+ck)*q;
        lines.push(`Circuito ${ci+1} (${fS(tr)} TR): líquido <b>${lq}</b> + descarga <b>${dc}</b> (${bd?'15 a 30 m':'até 15 m'}, ${asc?'ascendente':'horizontal/descendente'}) · carga das linhas ${f1(g)} kg + condensador 9CK ≈ ${fS(ck)} kg = <b>${f1(g+ck)} kg</b>`);
        const curv=4+2*Math.floor(CML/10);
        add('Linha frigorífica','Curva 90° de cobre (raio longo)',lq,curv*q,'un','Estimativa');add('Linha frigorífica','Curva 90° de cobre (raio longo)',dc,curv*q,'un','Estimativa');
        juntas+=2*(Math.ceil(Lc/5)-1+curv*2+2)*q;
        if(desn>0)add('Linha frigorífica','Sifão na linha de descarga',dc,Math.ceil(desn/3)*q,'un','Condensador acima: 1 a cada 3 m de subida');
      });
      add('Fixação e serviços','Suporte / abraçadeira para as linhas','perfilado + abraçadeira',(Math.ceil(CML/1.5)+1)*r.circ.length*q,'un','1 a cada 1,5 m por circuito');
      add('Elétrica','Alimentação do condensador remoto','conforme catálogo do 9CK / 9BX',q,'un','Ventiladores do condensador: circuito próprio ou derivado do Self (ver esquema)');
      add('Fixação e serviços','Amortecedor de vibração (coxim)','base do condensador remoto',4*q,'un','');
    }
    if(T==='BRS'||T==='BRP'){
      const Q=r.vac||0;let dn=WPIPE.find(([,di])=>Q/3600/(Math.PI/4*(di/1000)**2)<=1.8)||WPIPE[WPIPE.length-1];
      const vel=Q/3600/(Math.PI/4*(dn[1]/1000)**2);
      lines.push(`Água de condensação: V.A.C = ${f0(r.ctr)} × 0,182 ÷ 1000 = <b>${f2(Q)} m³/h</b> por máquina → tubo <b>${dn[0]}</b> (v ≈ ${f2(vel)} m/s, limite 1,8 m/s)`);
      const Lw=2*CML*(1+p);
      add('Hidráulica (água de condensação)','Tubo de aço galvanizado ou PVC soldável marrom',`${dn[0]} (ida + retorno)`,Lw*q,'m',`${f2(Q)} m³/h · v ≈ ${f2(vel)} m/s`);
      add('Hidráulica (água de condensação)','Registro de esfera / gaveta',dn[0],2*q,'un','Isolamento da máquina (entrada e saída)');
      add('Hidráulica (água de condensação)','Filtro Y',dn[0],q,'un','Na entrada do condensador');
      add('Hidráulica (água de condensação)','Junta / mangote flexível antivibração',dn[0],2*q,'un','');
      add('Hidráulica (água de condensação)','Termômetro + manômetro (poço e tomada)',dn[0],2*q,'jogo','Entrada e saída do condensador');
      add('Hidráulica (água de condensação)','Válvula de balanceamento',dn[0],q,'un','Ajustar a vazão de projeto');
      add('Hidráulica (água de condensação)','Curvas / tês',dn[0],(4+Math.ceil(CML/5))*q,'un','Estimativa');
      info.push('Torre de resfriamento e bomba de água de condensação: dimensionar à parte pela soma das vazões (V.A.C) e pela perda de carga do circuito.');
    }
    if(T==='BX')info.push('40BX: condensador incorporado — sem linha frigorífica. Prever a tomada e a descarga de ar do condensador (dutos ou venezianas) conforme o catálogo.');
    if(T==='BW'){info.push('Wall Mounted 50BW: sem linha frigorífica. Abertura na parede conforme o gabarito do catálogo.');add('Fixação e serviços','Abertura e moldura na parede','gabarito do catálogo 50BW',q,'un','Vedação contra chuva no perímetro');}
    // elétrica do Self
    let cur;
    if(T==='BW'){cur=curAt(BWIMAX[r.code],V);if(V>380)warn.push('50BW: o catálogo lista 220 e 380 V; 440 V estimado.');}
    else{const i220=(SIMAX[T]||{})[r.code];cur=i220?{I:V<=220?i220:V<=380?i220/1.73:i220/2,est:false}:{I:null};}
    if(cur.I!=null)feed(nm,cur.I,cur.est,'curva D',T==='BZ'&&r.code==='25'?'Imáx do catálogo (inclui 3 ventiladores 9CK); confirmar com a placa':T==='BW'?'Imáx sem resistência de aquecimento; com resistência é maior':'Imáx do catálogo; confirmar com a placa');
    add('Fixação e serviços','Amortecedor de vibração (coxim)',`base da ${nm}`,4*q,'un','');
  }
  // dreno
  if(Ld>0){
    const dd=r.size<=20?'32 mm (1")':'40 mm (1 1/4")';
    add('Dreno','Tubo PVC soldável',dd,Ld*(1+p)*q,'m','Caimento mínimo de 1%; nunca menor que a conexão da bandeja');
    add('Dreno','Sifão na saída da bandeja',dd,q,'un','Altura ≥ pressão negativa do ventilador');
    add('Dreno','Joelhos / tês PVC',dd,(2+Math.ceil(Ld/3))*q,'un','Estimativa');
    add('Dreno','Isolamento do dreno (trecho no forro)',dd,Math.ceil(Ld/2)*q,'tubo de 2 m','Evita condensação no forro');
  }
  add('Elétrica','Eletroduto + conexões','diâmetro pela ocupação dos cabos',Lq*(1+p)*q,'m','Um por circuito ou bandeja compartilhada');
  if(!r.self)add('Fixação e serviços','Amortecedor de vibração (coxim)','base da evaporadora',4*q,'un','');
  if(juntas>0){
    add('Fixação e serviços','Solda foscoper / prata',`≈ ${f0(juntas)} juntas`,Math.ceil(juntas/6),'vareta','≈ 1 vareta a cada 6 juntas (estimativa)');
    add('Fixação e serviços','Nitrogênio seco','solda com purga + teste de estanqueidade',1,'cilindro','Pressão de teste do manual');
    add('Fixação e serviços','Fita de acabamento e cola para elastomérico','',Math.max(1,Math.ceil(Object.values(bars).reduce((a,b)=>a+b,0)/40)),'kit','≈ 1 kit a cada 40 m de tubo isolado');
  }
  if(carga>0)add('Linha frigorífica',r.self?'Refrigerante (carga de campo)':'Refrigerante R-410A (carga adicional)',r.self?'linhas + condensador remoto':'CF = (CI − CC) + CA',carga,'kg','Conferir o fluido na placa; pesar com balança');
  if(oleo>0)add('Linha frigorífica','Óleo adicional do compressor','PVE (38EX/38EV 10–15) ou POE (20+ e 38EXD)',oleo/1000,'L','Linhas acima de 30 m');
  const roll=mat.tem==='mole';
  const varas=Object.entries(bars).map(([d,m])=>roll?`${d}: ${Math.ceil(m/15)} rolos de 15 m`:`${d}: ${Math.ceil(m/5)} varas de 5 m`);
  return{items,mods,CML,q,carga,oleo,varas,V,kgCu,warn:[...new Set(warn)],info,lines,circ,self:!!r.self};
}
let LASTMAT=null,LASTSEL=null;
function renderMat(r,inp){
  const sec=$('matSec');if(!sec)return;
  LASTSEL=r&&r.ct!=null?{r,inp}:null;
  if(!r||r.ct==null){sec.classList.add('hide');return}
  sec.classList.remove('hide');
  $('matWho').className='pill '+(r.inv?'iv':'fx');
  $('matWho').textContent=`${inp.qty>1?inp.qty+'× ':''}${r.model}${r.tag?' · '+r.tag:''} · ${r.self?(r.type==='BW'?'Wall Mounted':'Self'):r.inv?'Inverter':'Fixa'}`;
  const sp=!r.self,bz=r.type==='BZ',br=r.type==='BRS'||r.type==='BRP';
  $('matLead').innerHTML=sp?'Levantamento para instalar a máquina selecionada (a mesma do 3D e do cálculo — troque em “ver 3D e cálculo”). Diâmetros, carga de refrigerante, óleo e correntes vêm dos manuais 38EX/38EV/38EXD e do catálogo 40DX; cabos e disjuntores pela aba <b>Dimensionar cabos</b> (NBR 5410). Confirme na placa da máquina antes de comprar.'
    :'Levantamento para instalar a máquina selecionada. Linhas do 40BZ, vazão de água do 40BR e correntes vêm do catálogo Self Contained; cabos e disjuntores pela aba <b>Dimensionar cabos</b> (NBR 5410). Confirme na placa da máquina antes de comprar.';
  const lab={m_dist:sp?'Distância evaporadora → condensadora':bz?'Distância Self → condensador remoto':br?'Distância até a prumada / torre de água':'Distância (não usada neste modelo)',m_desn:sp?'Desnível':bz?'Desnível do condensador':'Desnível'};
  Object.entries(lab).forEach(([id,t])=>{const l=document.querySelector(`label[for="${id}"]`);if(l)l.textContent=t;});
  ['m_dia','m_ps'].forEach(id=>{const f=$(id)&&$(id).closest('.f');if(f)f.classList.toggle('hide',!sp&&!(bz&&id==='m_ps'));});
  {const f=$('m_pl')&&$('m_pl').closest('.f');if(f)f.classList.toggle('hide',!sp&&!bz);const t=$('m_tem')&&$('m_tem').closest('.f');if(t)t.classList.toggle('hide',!sp&&!bz);}
  {const l=document.querySelector('label[for="m_ps"]');if(l)l.textContent=bz?'Parede do tubo – descarga':'Parede do tubo – sucção';}
  const o=matCalc(r,inp);
  if(!o){$('matSum').innerHTML='Informe a distância e a distância até o quadro elétrico.';$('matTab').innerHTML='';LASTMAT=null;return}
  LASTMAT=o;
  let h='';
  if(sp){const nc=o.mods.length*o.q;h+=`<b>${nc} circuito${nc>1?'s':''} frigorífico${nc>1?'s':''}</b> (${esc(r.cond.replace(/\(.*\)/,'').trim())}${o.q>1?' em cada uma das '+o.q+' máquinas':''}) · CML ${f1(o.CML)} m · ${o.V} V trifásico.<br>`;}
  else h+=`<b>${esc(r.model)}</b> · ${r.circ.length} circuito${r.circ.length>1?'s':''} · ${o.V} V trifásico.<br>`;
  h+=o.info.map(x=>x+'<br>').join('');
  if(o.lines.length)h+='<ul style="margin:6px 0;padding-left:18px">'+o.lines.map(x=>`<li>${x}</li>`).join('')+'</ul>';
  if(o.varas.length)h+=`Cobre: ${o.varas.join(' · ')} · <b>≈ ${f1(o.kgCu)} kg</b>.<br>`;
  if(o.carga>0)h+=`Refrigerante a completar: <b>≈ ${f1(o.carga)} kg</b>${o.q>1?' (todas as máquinas)':''}${o.oleo>0?` · óleo adicional ≈ ${f2(o.oleo/1000)} L`:''}.`;
  if(o.warn.length)h+=`<div class="al w" style="margin-top:8px">${o.warn.map(esc).join('<br>')}</div>`;
  $('matSum').innerHTML=h;
  const G=['Linha frigorífica','Hidráulica (água de condensação)','Elétrica','Dreno','Fixação e serviços'];
  const qf=(x,un)=>un==='m'?f1(x):un==='kg'||un==='L'?f2(x):f0(Math.ceil(x-1e-9));
  $('matTab').innerHTML=`<thead><tr><th class="l">Item</th><th class="l">Especificação</th><th>Qtd.</th><th class="l">Un.</th><th class="l">Observação</th></tr></thead>`+
    G.map(g=>{const L=o.items.filter(i=>i.g===g);if(!L.length)return'';return`<tbody><tr><td colspan="5" class="l" style="background:var(--zone);font-weight:700;color:var(--ink)">${g}</td></tr>`+
      L.map(i=>`<tr><td class="l">${esc(i.item)}</td><td class="l">${esc(i.spec)}</td><td class="mono"><b>${qf(i.q,i.un)}</b></td><td class="l">${esc(i.un)}</td><td class="l" style="white-space:normal;color:var(--muted);font-size:12.5px;min-width:200px">${esc(i.obs)}</td></tr>`).join('')+'</tbody>'}).join('');
}
function matToForm(){Object.keys(MDEF).forEach(k=>{const e=$('m_'+k);if(e)e.value=mat[k]})}
function matInit(){
  if(!$('matSec'))return;
  matToForm();
  const on=e=>{const k=(e.target.id||'').replace(/^m_/,'');if(k in MDEF){mat[k]=e.target.value;try{localStorage.setItem(MAT_KEY,JSON.stringify(mat))}catch(_){}render()}};
  $('matForm').addEventListener('input',on);$('matForm').addEventListener('change',on);
  $('matCopy').addEventListener('click',async()=>{
    if(!LASTMAT)return;
    const n=x=>String(+(+x).toFixed(2)).replace('.',',');
    const t=[['Grupo','Item','Especificação','Qtd','Un','Observação'].join('\t')].concat(LASTMAT.items.map(i=>[i.g,i.item,i.spec,i.un==='m'||i.un==='kg'||i.un==='L'?n(i.q):Math.ceil(i.q-1e-9),i.un,i.obs].join('\t'))).join('\n');
    try{await navigator.clipboard.writeText(t);$('matCopy').textContent='Copiado ✓'}catch(e){$('matCopy').textContent='Não foi possível copiar'}
    setTimeout(()=>$('matCopy').textContent='Copiar tabela p/ Excel',1800);
  });
  $('matDuct').addEventListener('click',()=>{
    const v=lastEval&&lastEval.inp&&lastEval.inp.vae;if(!(v>0))return;
    if(window.CLEMAR&&CLEMAR.dimFlow)CLEMAR.dimFlow(v/Math.max(1,lastEval.inp.qty||1));
  });
  const cabSel=()=>{const L=CLEMAR.matCircuits&&CLEMAR.matCircuits();if(L&&L.length&&window.CABOS&&CABOS.importSel)CABOS.importSel(L);if(CLEMAR.go){CLEMAR.go('cabos');scrollTo({top:0})}};
  $('matCabos').addEventListener('click',cabSel);if($('projCab'))$('projCab').addEventListener('click',projCab);if($('nextCabos'))$('nextCabos').addEventListener('click',cabSel);
  window.CLEMAR=Object.assign(window.CLEMAR||{},{
    matCircuits:()=>{if(!LASTMAT)return null;const q=LASTMAT.q,out=[];for(let k=1;k<=q;k++)LASTMAT.circ.forEach(c=>out.push({...c,circ:c.circ+(q>1?' #'+k:'')}));return out;},
    refreshSel:()=>{try{render()}catch(e){}},
    reportSel:()=>reportSel(),
    renderProj:()=>renderProj(),
    projToSel:(e,a)=>projToSel(e,a)
  });
  const pb=$('pedFromDuct');
  if(pb)pb.addEventListener('click',()=>{
    const d=window.CLEMAR&&CLEMAR.duct&&CLEMAR.duct();
    if(!d||!(d.pa>0)){pb.textContent='Monte a rede na aba Projeto primeiro';setTimeout(()=>pb.textContent='usar a perda de carga calculada na aba Dutos',2200);return}
    const el=$('ped');el.value=String(Math.round(d.pa/9.80665*10)/10).replace('.',',');el.dispatchEvent(new Event('input',{bubbles:true}));
  });
}
/* ---------- partes do relatório geral vindas da seleção, do material e dos cabos ---------- */
function reportSel(){
  const kw=v=>v==null||!isFinite(v)?'—':`${f0(v)} kcal/h · ${f0(toW(v))} W · ${f2(toTR(v))} TR`;
  const tb=(h,rows)=>`<div class="scroll"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const out={sel:'<p class="note">Nenhuma máquina selecionada (aba Seleção da máquina).</p>',mat:'<p class="note">Sem material: selecione uma máquina e informe as distâncias.</p>',cab:'',who:''};
  if(LASTSEL&&lastEval){
    const {r,inp}=LASTSEL,ev=lastEval.ev;
    const line=r.self?(r.type==='BW'?'Wall Mounted 50BW':'Self Contained '+r.line):'Splitão '+r.line;
    out.who=`${inp.qty>1?inp.qty+'× ':''}${r.model} (${line})`;
    const cond=[['CT necessária',kw(inp.ctReq)+(inp.qty>1?` · ${inp.qty} máquinas (${f0(inp.ctU)} kcal/h cada)`:'')],['CS necessária',isFinite(inp.csReq)?kw(inp.csReq):'não informada'],
      ['TBS / TBU de entrada',`${f1(inp.tbs)} °C / ${isFinite(inp.tbu)?f1(inp.tbu)+' °C':'—'}`],
      [r.self&&(r.type==='BRS'||r.type==='BRP')?'Água de entrada no condensador':'TBS externo',`${f1(r.self&&(r.type==='BRS'||r.type==='BRP')?inp.water:inp.text)} °C`],
      ['Vazão de ar',`${f0(inp.vae)} m³/h`]];
    if(!r.self)cond.push(['PED / filtragem',`${f1(inp.ped)} mmca · ${esc(inp.filter)}`],['Método',inp.method==='pl'?`planilha da equipe (C.S.C, B.F. ${f2(inp.bf)})${inp.motorOn?'':' · sem desconto do motor'}`:'interpolação completa (4 variáveis)']);
    else cond.push(['Método','catálogo Carrier (vazão → '+(r.type==='BW'?'TBS':'TBU')+' → temperatura de condensação'+(r.corr?' → C.S.C':'')+')']);
    let h=`<h3>Condições de projeto</h3>`+tb(['Dado','Valor'],cond);
    const res=r.self?[['Máquina',`<b>${esc(r.model)}</b> · ${f1(r.size)} TR · ${esc(r.cond)}`],['Circuitos',r.circ.map(x=>f1(x)+' TR').join(' + ')],['CT',kw(r.ct)+` (folga ${f1(r.mct*100)}%)`],
        [r.corr?'C.S.C (CS corrigida)':'CS',kw(r.cs)+(r.mcs!=null?` (folga ${f1(r.mcs*100)}%)`:'')],...(r.bf!=null?[['B.F. da tabela',f2(r.bf)]]:[]),['T.B.S.S (saída da serpentina)',f1(r.tbss)+' °C'],
        ...(r.vac!=null?[['Vazão de água (V.A.C)',`${f2(r.vac)} m³/h (C.T.R ${f0(r.ctr)} kcal/h)`]]:[]),...(r.dt!=null?[['Condensador remoto',`C.T.R ${f0(r.ctr)} kcal/h · T.S.C ${f1(r.tsc)} °C · D.T ${f1(r.dt)} °C`]]:[])]
      :[['Máquina',`<b>${esc(r.model)}</b> · ${r.size} TR${r.tag?' · '+esc(r.tag):''} · ${r.inv?'Inverter':'Fixa'}`],['Condensadora(s)',esc(r.cond)],['CT / CS tabeladas',`${kw(r.ct)} / ${kw(r.cs)}`],
        ['Motor do ventilador',`${f1(r.motor)} CV${r.heat!=null?` (${f0(r.heat)} kcal/h descontados)`:''}`],['CTF (final)',kw(r.ctf)+(r.mct!=null?` (folga ${f1(r.mct*100)}%)`:'')],['CSF (final)',kw(r.csf)+(r.mcs!=null?` (folga ${f1(r.mcs*100)}%)`:'')],
        ['Consumo da condensadora',`${f1(r.pec/1000)} kW · EER/IEER ${fe(r.eer)} / ${fe(r.ieer)}`]];
    h+=`<h3>Máquina selecionada</h3>`+tb(['Item','Valor'],res);
    if(r.ext&&r.ext.length)h+=`<p class="note">Valores extrapolados fora da tabela: ${esc(r.ext.join(', '))}.</p>`;
    const ok=ev.rows.filter(x=>x.ok);
    if(ok.length)h+=`<h3>Máquinas que atendem</h3>`+tb(['Modelo','Tipo','CT final [kcal/h]','CS final [kcal/h]','Folga CT','Folga CS'],ok.map(x=>[`${esc(x.model)}${x.tag?' · '+esc(x.tag):''}${x===r?' ★':''}`,x.self?(x.type==='BW'?'Wall Mounted':'Self'):x.inv?'Inverter':'Fixa',f0(x.ctf),f0(x.csf),`${f1(x.mct*100)}%`,x.mcs!=null?`${f1(x.mcs*100)}%`:'—']));
    out.sel=h;
    if(LASTMAT){
      const o=LASTMAT,qf=(x,un)=>un==='m'?f1(x):un==='kg'||un==='L'?f2(x):f0(Math.ceil(x-1e-9));
      out.mat=`<p class="sub">Máquina: ${esc(out.who)} · distância ${esc(mat.dist)} m · desnível ${esc(mat.desn)} m · quadro a ${esc(mat.quadro)} m · ${o.V} V · perdas ${esc(mat.perda)}%</p>`+
        (o.info.length||o.lines.length?`<ul>${[...o.info,...o.lines].map(x=>`<li>${x}</li>`).join('')}</ul>`:'')+
        (o.warn.length?`<p class="note">Atenção: ${o.warn.map(esc).join(' · ')}</p>`:'')+
        tb(['Grupo','Item','Especificação','Qtd.','Un.','Observação'],o.items.map(i=>[esc(i.g),esc(i.item),esc(i.spec),`<b>${qf(i.q,i.un)}</b>`,esc(i.un),esc(i.obs)]));
    }
  }
  const R=window.CABOS&&CABOS.results?CABOS.results().filter(x=>!x.r.err):[];
  out.cab=R.length?tb(['Circuito','De → Para','L [m]','I [A]','FCT / FCA','I corr. [A]','Fase [mm²]','Neutro','Terra','Disjuntor','Iz [A]','ΔV [%]','Critério'],R.map(({c,r})=>[`<b>${esc(c.circ||'—')}</b>`,`${esc(c.de)} → ${esc(c.para)}`,f1(r.L),f1(r.I),`${f2(r.ft)} / ${f2(r.fa)}`,f1(r.Iag),`${r.T>1?r.T+' × ':''}${fS(r.S)}`,r.nN?fS(r.Sn):'—',r.nT?fS(r.St):'—',`${r.In} A`,f1(r.Iz),f2(r.dvR),esc(r.crit)]))+
    (R.some(x=>x.r.warn.length)?`<p class="note">Avisos: ${R.filter(x=>x.r.warn.length).map(x=>esc((x.c.circ||'—')+': '+x.r.warn.join('; '))).join(' · ')}</p>`:'')+
    `<p class="note">NBR 5410 — lógica da planilha “Dimensionamento de cabos padrão”: maior seção entre capacidade de condução corrigida (FCT × FCA), queda de tensão e seção mínima, com coordenação corrente ≤ disjuntor ≤ Iz.</p>`
    :'<p class="note">Nenhum circuito na aba Dimensionar cabos.</p>';
  {const T=window.CABOS&&CABOS.totals?CABOS.totals():{cab:[],dj:[]};out.ele=T.cab.length?tb(['Item','Qtd.','Un.'],[...T.cab.map(([k,m])=>[esc(k),`<b>${f1(m)}</b>`,'m']),...T.dj.map(([k,q])=>[esc(k),`<b>${q}</b>`,'un'])])+'<p class="note">Da aba Dimensionar cabos; metragens sem sobras.</p>':'<p class="note">Nenhum circuito dimensionado.</p>';}
  {const o=projData();out.proj=o?projTable(o,true)+(o.varas.length?`<p class="note">Cobre: ${o.varas.join(' · ')}${o.kgT?` · ≈ ${f1(o.kgT)} kg`:''}</p>`:''):'';}
  return out;
}
/* ---------- itens lidos das pranchas (aba Ler projeto) ---------- */
function normD(s){
  let t=String(s??'').replace(/pol(egadas?)?|”|″|''/gi,'"').replace(/-/g,' ').replace(/\s+/g,' ').trim();
  t=t.replace(/^(\d)\.(\d\/\d)/,'$1 $2').replace(/"$/,'').trim();
  const k=t+'"';return OD[k]?k:(t||'?');
}
function projData(){
  const imp=window.CLEMAR&&CLEMAR.projImp&&CLEMAR.projImp();if(!imp)return null;
  const A=k=>Array.isArray(imp[k])?imp[k]:[];
  const fr=A('frigorifica'),dr=A('dreno'),el=A('eletrica'),ed=A('eletrodutos'),it=A('itens'),eq=A('equipamentos');
  if(!fr.length&&!dr.length&&!el.length&&!ed.length&&!it.length&&!eq.length)return null;
  const p=(mnum(mat.perda)||0)/100,items=[],add=(g,item,spec,q,un,obs)=>{const k=g+'|'+item+'|'+spec+'|'+un;const o=items.find(x=>x.k===k);if(o){o.q+=q;return}items.push({k,g,item,spec,q,un,obs:obs||''})};
  const n=v=>{const x=mnum(v);return isFinite(x)?x:0};
  const bars={};let kgT=0,semL=0;
  fr.forEach(x=>{const d=normD(x.diametro),L=n(x.comprimento_m);if(!L){semL++;return}const Lc=L*(1+p);
    const t=OD[d]?wallCat(d):null,kg=t?kgm(d,t)*Lc:0;kgT+=kg;bars[d]=(bars[d]||0)+Lc;
    const lin=String(x.linha||'').replace('succao','sucção').replace('liquido','líquido');
    add('Tubulação frigorífica',`Tubo de cobre ${mat.tem==='mole'?'mole':'rígido'}`,`${d}${t?` × ${fS(t.toFixed(2))} mm`:''}`,Lc,'m',`${t?`≈ ${f1(kgm(d,t)*Lc)} kg · `:''}${lin?'linha de '+lin:''}`);
    const iso=n(x.isolamento_mm)||(/l[ií]q/.test(lin)?13:19);add('Tubulação frigorífica','Isolamento elastomérico tubular',`${d} × ${iso} mm`,Math.ceil(Lc/2),'tubo de 2 m','');
    if(n(x.curvas))add('Tubulação frigorífica','Curva 90° de cobre',d,n(x.curvas),'un','contada na prancha');});
  dr.forEach(x=>{const L=n(x.comprimento_m);if(L)add('Dreno',`Tubo ${x.material||'PVC'}`,String(x.diametro||'?'),L*(1+p),'m','');});
  const dj={};
  el.forEach(x=>{const L=n(x.comprimento_m)*(1+p);const nm=x.circuito||x.para||'circuito';
    if(L){const fq=n(x.fases_qtd)||3;if(n(x.fase_mm2))add('Elétrica',`Cabo de cobre ${fS(n(x.fase_mm2))} mm² (fase)`,'',fq*L,'m','');
      if(n(x.neutro_qtd)&&n(x.neutro_mm2||x.fase_mm2))add('Elétrica',`Cabo de cobre ${fS(n(x.neutro_mm2)||n(x.fase_mm2))} mm² azul (neutro)`,'',n(x.neutro_qtd)*L,'m','');
      if(n(x.terra_qtd)&&n(x.terra_mm2||x.fase_mm2))add('Elétrica',`Cabo de cobre ${fS(n(x.terra_mm2)||n(x.fase_mm2))} mm² verde-amarelo (terra)`,'',n(x.terra_qtd)*L,'m','');}
    if(n(x.disjuntor_A)){const k=`Disjuntor ${(n(x.fases_qtd)||3)>=3?'tripolar':(n(x.fases_qtd)===2?'bipolar':'monopolar')} ${n(x.disjuntor_A)} A`;dj[k]=(dj[k]||0)+1;}});
  Object.entries(dj).forEach(([k,q])=>add('Elétrica',k,'',q,'un',''));
  ed.forEach(x=>{const L=n(x.comprimento_m);if(L)add('Elétrica',(/eletro|calha|leito|canaleta|bandeja/i.test(x.tipo||'')?x.tipo:`Eletroduto ${x.tipo||''}`.trim()),String(x.diametro||''),L*(1+p),'m','');});
  eq.forEach(x=>add('Equipamentos',[x.tag,x.descricao].filter(Boolean).join(' – ')||'Equipamento',[x.modelo,x.capacidade].filter(Boolean).join(' · '),n(x.qtd)||1,'un',''));
  it.forEach(x=>add('Outros itens',String(x.descricao||'Item'),'',n(x.qtd)||0,String(x.unidade||'un'),x.origem==='contado'?'contado no desenho':'lista da prancha'));
  const roll=mat.tem==='mole';
  return{items,kgT,semL,varas:Object.entries(bars).map(([d,m])=>roll?`${d}: ${Math.ceil(m/15)} rolos de 15 m`:`${d}: ${Math.ceil(m/5)} varas de 5 m`),el,imp};
}
function projTable(o,rep){
  const G=['Equipamentos','Tubulação frigorífica','Dreno','Elétrica','Outros itens'];
  const qf=(x,un)=>un==='m'?f1(x):f0(Math.ceil(x-1e-9));
  if(rep)return`<div class="scroll"><table><thead><tr><th>Grupo</th><th>Item</th><th>Especificação</th><th>Qtd.</th><th>Un.</th><th>Observação</th></tr></thead><tbody>${G.flatMap(g=>o.items.filter(i=>i.g===g).map(i=>`<tr><td>${esc(g)}</td><td>${esc(i.item)}</td><td>${esc(i.spec)}</td><td><b>${qf(i.q,i.un)}</b></td><td>${esc(i.un)}</td><td>${esc(i.obs)}</td></tr>`)).join('')}</tbody></table></div>`;
  return`<div class="tw"><table><thead><tr><th class="l">Item</th><th class="l">Especificação</th><th>Qtd.</th><th class="l">Un.</th><th class="l">Observação</th></tr></thead>`+G.map(g=>{const L=o.items.filter(i=>i.g===g);if(!L.length)return'';
    return`<tbody><tr><td colspan="5" class="l" style="background:var(--zone);font-weight:700;color:var(--ink)">${g}</td></tr>`+L.map(i=>`<tr><td class="l">${esc(i.item)}</td><td class="l">${esc(i.spec)}</td><td class="mono"><b>${qf(i.q,i.un)}</b></td><td class="l">${esc(i.un)}</td><td class="l" style="white-space:normal;color:var(--muted);font-size:12.5px">${esc(i.obs)}</td></tr>`).join('')+'</tbody>'}).join('')+'</table></div>';
}
function renderProj(){
  const el=$('matProj');if(!el)return;if(!el.dataset.sb){el.dataset.sb=1;el.addEventListener('click',e=>{if(!e.target.closest('#projSelBtn'))return;const o=projData();if(!o)return;SEL_FROM_PROJ=true;projToSel(o.imp.equipamentos,false);if(CLEMAR.go){CLEMAR.go('sel');scrollTo({top:0})}})}const o=projData();
  $('projCab').classList.toggle('hide',!(o&&o.el.length));
  if(!o){el.innerHTML='<p class="lead" style="margin:0">Nada lido ainda. Na aba <b>Ler projeto</b>, solte as pranchas (dutos, frigorífica, elétrica, legendas): o cobre, os cabos, eletrodutos, dreno, equipamentos e a lista de material lidos aparecem aqui. Os dutos lidos entram nos quantitativos de Dutos abaixo.</p>';return;}
  const pm=projMachines(o.imp.equipamentos);
  el.innerHTML=(pm.length?`<div class="zone" style="margin-bottom:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center"><span style="flex:1;min-width:200px">Máquina no projeto: <b>${esc(pm[0].label)}</b>${pm.length>1?` (+${pm.length-1})`:''}</span><button type="button" class="btn primary" id="projSelBtn">Usar na seleção da máquina →</button></div>`:'')+`<p class="lead" style="margin:0 0 8px">Lido em ${esc(o.imp.data||'—')}${o.imp.arquivos&&o.imp.arquivos.length?' de '+esc(o.imp.arquivos.join(', ')):''}${o.imp.confianca?' · confiança '+esc(o.imp.confianca):''}. Comprimentos com ${esc(mat.perda)}% de perdas (campo da lista da máquina); parede do cobre pela têmpera escolhida.</p>`+
    (o.varas.length?`<div class="zone" style="margin-bottom:10px">Cobre: ${o.varas.join(' · ')}${o.kgT?` · <b>≈ ${f1(o.kgT)} kg</b>`:''}${o.semL?` · ${o.semL} trecho(s) sem comprimento`:''}</div>`:'')+projTable(o,false)+
    `<p class="hint" style="margin-top:6px">Leitura automática: confira com as pranchas. Corrija na aba Ler projeto (tabelas editáveis ou “Pedir correção ao Claude”).</p>`;
}
function projCab(){
  const o=projData();if(!o||!o.el.length)return;
  const n=v=>{const x=mnum(v);return isFinite(x)?x:0};
  const L=o.el.map(x=>({circ:String(x.circuito||''),de:String(x.de||''),para:String(x.para||''),sys:(n(x.fases_qtd)||3)>=3?'3':'2',L:String(n(x.comprimento_m)||''),P:n(x.potencia_kVA)?String(n(x.potencia_kVA)):'',I:n(x.corrente_A)?String(n(x.corrente_A)):'',V:String(n(x.tensao_V)||mat.volt||380),dj:n(x.disjuntor_A)?String(n(x.disjuntor_A)):'',sman:n(x.fase_mm2)?String(n(x.fase_mm2)):'',nN:String(n(x.neutro_qtd)),nT:String(n(x.terra_qtd)||1)}));
  if(window.CABOS&&CABOS.importSrc)CABOS.importSrc(L,'proj');if(CLEMAR.go){CLEMAR.go('cabos');scrollTo({top:0})}
}

/* ---------- máquina lida do projeto -> seleção ---------- */
function projMachines(eqs){
  const out=[];
  (eqs||[]).forEach(e=>{
    const txt=[e.modelo,e.descricao,e.capacidade,e.tag].filter(Boolean).join(' '),U=txt.toUpperCase().replace(/\s+/g,' ');
    let line=null,self=null,code=null,m;
    if((m=U.match(/50\s?BW\s?-?(\d{2})/))||/WALL\s?MOUNT/.test(U)){line='WALL';self='BW';code=m&&m[1]}
    else if((m=U.match(/40\s?BZ\s?-?(\d{2})/))){line='SELF';self='BZ';code=m[1]}
    else if((m=U.match(/40\s?BX\s?-?(\d{2})/))){line='SELF';self='BX';code=m[1]}
    else if((m=U.match(/40\s?BR\s?-?(\d{2})\s?([SP])?/))){line='SELF';self=m[2]==='P'?'BRP':'BRS';code=m[1]}
    else if((m=U.match(/40\s?(MX|DX|RT)\s?-?(\d{2,3})/))){line=m[1];code=m[2]}
    else if(/\bSELF\b|SELF.?CONTAINED/.test(U)){line='SELF';self='BZ'}
    else if(/SPLIT[AÃ]O|SPLITAO|ROOF.?TOP/.test(U)){line=/ROOF/.test(U)?'RT':'ALL'}
    if(!line)return;
    let tr=null;
    if((m=U.match(/(\d+(?:[.,]\d+)?)\s*(TR|TON)/)))tr=parseFloat(m[1].replace(',','.'));
    else if((m=U.match(/(\d+(?:[.,]\d+)?)\s*KW/)))tr=parseFloat(m[1].replace(',','.'))/3.517;
    else if((m=U.match(/(\d[\d.]*)\s*BTU/)))tr=parseFloat(m[1].replace(/\./g,''))/12000;
    else if((m=U.match(/(\d[\d.]*)\s*KCAL/)))tr=parseFloat(m[1].replace(/\./g,''))/3024;
    else if(code)tr=self?SELF_TR[code]:parseFloat(code);
    if(!(tr>0))return;
    out.push({line,self,code,tr,qty:Math.max(1,Math.round(mnum(e.qtd)||1)),vae:mnum(e.vazao_m3h),pa:mnum(e.pressao_Pa),label:[e.tag,e.descricao,e.modelo,e.capacidade].filter(Boolean).join(' · ')});
  });
  return out;
}
let SEL_FROM_PROJ=false;
function projToSel(eqs,auto){
  const ms=projMachines(eqs);if(!ms.length)return '';
  const blank=!(mnum(state.ct)>0);
  if(auto&&!blank&&!SEL_FROM_PROJ){renderProj();return 'máquina do projeto disponível em Material e quantitativos (a seleção já tinha dados)'}
  const mc=ms[0],S=state,notes=[];
  S.line=mc.line;if(mc.self)S.selfType=mc.self;
  S.unit='w';S.ct=String(Math.round(mc.tr*3517*mc.qty));S.cs='';S.qty=String(Math.min(20,mc.qty));
  if(mc.vae>0)S.vae=String(Math.round(mc.vae));else{S.vae=String(Math.round(mc.tr*680));notes.push(`vazão estimada em 680 m³/h por TR (${S.vae} m³/h)`)}
  if(mc.pa>0)S.ped=String(+(mc.pa/9.80665).toFixed(1)).replace('.',',');else if(!(mnum(S.ped)>=0)){S.ped='10';notes.push('PED 10 mmca (ajuste com a perda de carga dos dutos)')}
  if(!(mnum(S.tbs)>0)){S.tbs='26,7';notes.push('TBS de entrada 26,7 °C')}
  if(!(mnum(S.tbu)>0)){S.tbu='19,4';notes.push('TBU de entrada 19,4 °C')}
  if(!(mnum(S.text)>0)){S.text='35';notes.push('TBS externo 35 °C')}
  toForm();save();calcSel=null;render();
  try{const rows=(lastEval&&lastEval.ev&&lastEval.ev.rows)||[];
    const r=mc.self?(rows.find(x=>x.key==='S_'+S.selfType+'_'+mc.code)||rows.find(x=>Math.abs(x.size-mc.tr)<0.01)):
      (rows.find(x=>x.key===mc.line+mc.code+'F')||rows.find(x=>!x.inv&&(mc.line==='ALL'||x.L===mc.line)&&Math.abs(x.size-mc.tr)<0.01));
    if(r&&r.ct!=null){calcSel={key:r.key};render()}}catch(e){}
  SEL_FROM_PROJ=true;
  const others=ms.slice(1).map(x=>x.label);
  const st=$('impStatus');if(st)st.innerHTML=`<div class="al ${notes.length?'w':'i'}"><b>Máquina do projeto:</b> ${esc(mc.label)} → ${mc.line==='WALL'?'Wall Mounted':mc.line==='SELF'?'Self '+esc(S.selfType):mc.line==='ALL'?'Splitão (todas as linhas)':'40'+mc.line}, ${f1(mc.tr).replace(',0','')} TR${mc.qty>1?' × '+mc.qty:''}.${notes.length?' Premissas (confira e ajuste): '+notes.join('; ')+'.':''}${others.length?' Outras máquinas no projeto: '+esc(others.join(' | '))+'.':''}</div>`;
  renderProj();
  return `máquina ${mc.label} colocada na seleção`;
}
