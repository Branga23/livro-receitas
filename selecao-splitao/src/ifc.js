/* ---------- leitura de IFC (BIM) direto no navegador, sem IA ---------- */
function ifcDecode(s){
  return s.replace(/\\X2\\([0-9A-F]+)\\X0\\/gi,(m,h)=>{let o='';for(let i=0;i+3<h.length;i+=4)o+=String.fromCharCode(parseInt(h.slice(i,i+4),16));return o})
    .replace(/\\X\\([0-9A-F]{2})/gi,(m,h)=>String.fromCharCode(parseInt(h,16))).replace(/\\S\\(.)/g,(m,c)=>String.fromCharCode(c.charCodeAt(0)+128)).replace(/''/g,"'");
}
function ifcArgs(s){ // STEP: listas, strings, #refs, .ENUM., TIPO(valor), números, $ e *
  let i=0;
  const val=()=>{while(s[i]===' '||s[i]==='\n'||s[i]==='\r'||s[i]==='\t')i++;const c=s[i];
    if(c==="'"){let j=i+1,o='';while(j<s.length){if(s[j]==="'"){if(s[j+1]==="'"){o+="''";j+=2;continue}break}o+=s[j++]}i=j+1;return ifcDecode(o)}
    if(c==='('){i++;const a=[];while(true){while(s[i]===' '||s[i]==='\n'||s[i]==='\r')i++;if(s[i]===')'){i++;break}a.push(val());while(s[i]===' '||s[i]==='\n'||s[i]==='\r')i++;if(s[i]===',')i++}return a}
    if(c==='#'){let j=i+1;while(/\d/.test(s[j]))j++;const r={ref:+s.slice(i+1,j)};i=j;return r}
    if(c==='.'){const j=s.indexOf('.',i+1);const e={en:s.slice(i+1,j)};i=j+1;return e}
    if(c==='$'||c==='*'){i++;return null}
    if(/[A-Z]/i.test(c)){let j=i;while(/[A-Z0-9_]/i.test(s[j]))j++;const t=s.slice(i,j).toUpperCase();i=j;const v=val();return{t,v:Array.isArray(v)&&v.length===1?v[0]:v}}
    let j=i;while(j<s.length&&/[-+0-9.eE]/.test(s[j]))j++;const n=parseFloat(s.slice(i,j));i=j;return n};
  const out=val();return Array.isArray(out)?out:[out];
}
function parseIFC(text,fname){
  const ds=text.indexOf('DATA;');if(ds<0)throw new Error(fname+': não parece um arquivo IFC (falta DATA;)');
  const schema=(text.slice(0,ds).match(/FILE_SCHEMA\s*\(\s*\(\s*'([^']+)'/i)||[])[1]||'?';
  const E=new Map(),byType={};
  const re=/#(\d+)\s*=\s*([A-Z0-9_]+)\s*\(/gi;re.lastIndex=ds;let m;
  while((m=re.exec(text))){const id=+m[1],t=m[2].toUpperCase();let j=re.lastIndex,dep=1,inS=false;
    for(;j<text.length;j++){const c=text[j];if(inS){if(c==="'"){if(text[j+1]==="'")j++;else inS=false}continue}if(c==="'")inS=true;else if(c==='(')dep++;else if(c===')'){dep--;if(!dep)break}}
    E.set(id,{t,raw:text.slice(re.lastIndex-1,j+1)});(byType[t]=byType[t]||[]).push(id);re.lastIndex=j+1;}
  const A=id=>{const e=E.get(id);if(!e)return null;if(!e.a)e.a=ifcArgs(e.raw);return e.a};
  const T=id=>(E.get(id)||{}).t;
  const R=x=>x&&x.ref!=null?x.ref:null;
  // unidade de comprimento
  let LU=1;(byType.IFCSIUNIT||[]).forEach(id=>{const a=A(id);if(a[1]&&a[1].en==='LENGTHUNIT'){LU=a[2]&&a[2].en==='MILLI'?0.001:a[2]&&a[2].en==='CENTI'?0.01:1}});
  (byType.IFCCONVERSIONBASEDUNIT||[]).forEach(id=>{const a=A(id);if(a[1]&&a[1].en==='LENGTHUNIT'&&/FOOT/i.test(a[2]||''))LU=0.3048;if(a[1]&&a[1].en==='LENGTHUNIT'&&/INCH/i.test(a[2]||''))LU=0.0254});
  // propriedades por elemento (instância + tipo)
  const P=new Map(),addP=(oid,k,v)=>{let o=P.get(oid);if(!o)P.set(oid,o={});if(o[k]==null)o[k]=v};
  const pv=x=>x&&typeof x==='object'&&'t' in x?{t:x.t,v:x.v}:{t:'',v:x};
  const readDef=(defId,cb)=>{const t=T(defId),a=A(defId);if(!a)return;
    if(t==='IFCPROPERTYSET')(a[4]||[]).forEach(r=>{const p=A(R(r));if(p&&T(R(r))==='IFCPROPERTYSINGLEVALUE'){const x=pv(p[2]);cb(p[0],x.v,x.t)}});
    if(t==='IFCELEMENTQUANTITY')(a[5]||[]).forEach(r=>{const q=A(R(r)),qt=T(R(r));if(q&&/^IFCQUANTITY/.test(qt))cb(q[0],q[3],qt==='IFCQUANTITYLENGTH'?'IFCLENGTHMEASURE':qt)});};
  (byType.IFCRELDEFINESBYPROPERTIES||[]).forEach(id=>{const a=A(id);const objs=(a[4]||[]).map(R),def=R(a[5]);readDef(def,(k,v,t)=>objs.forEach(o=>addP(o,k,{v,t})))});
  const typeOf=new Map();
  (byType.IFCRELDEFINESBYTYPE||[]).forEach(id=>{const a=A(id);const ty=R(a[5]);(a[4]||[]).forEach(r=>typeOf.set(R(r),ty))});
  const typeProps=new Map();
  for(const [o,ty] of typeOf){if(!typeProps.has(ty)){const tp={};const ta=A(ty)||[];(ta[5]||[]).forEach(r=>readDef(R(r),(k,v,t)=>{if(tp[k]==null)tp[k]={v,t}}));typeProps.set(ty,tp)}}
  const sysOf=new Map();
  (byType.IFCRELASSIGNSTOGROUP||[]).forEach(id=>{const a=A(id);const g=R(a[6]);if(!/SYSTEM/.test(T(g)||''))return;const gn=(A(g)||[])[2]||'';(a[4]||[]).forEach(r=>{const o=R(r);if(!sysOf.has(o))sysOf.set(o,gn)})});
  const props=id=>{const o={...(typeProps.get(typeOf.get(id))||{}),...(P.get(id)||{})};return o};
  const pick=(o,res,len)=>{for(const rx of res)for(const k in o)if(rx.test(k)){const x=o[k];const v=typeof x.v==='number'?x.v:parseFloat(String(x.v).replace(',','.'));
        if(len){if(isFinite(v))return x.t==='IFCLENGTHMEASURE'||x.t==='IFCPOSITIVELENGTHMEASURE'||x.t==='IFCQUANTITYLENGTH'?v*LU:v*LU}else return x.v}return null};
  const pickS=(o,res)=>{for(const rx of res)for(const k in o)if(rx.test(k)&&o[k].v!=null&&String(o[k].v).trim())return String(o[k].v);return''};
  // geometria: comprimento pelo eixo, extrusão ou varredura
  const plen=pl=>{const pts=(A(pl)[0]||[]).map(r=>A(R(r))[0]||[]);let s=0;for(let i=1;i<pts.length;i++)s+=Math.hypot((pts[i][0]||0)-(pts[i-1][0]||0),(pts[i][1]||0)-(pts[i-1][1]||0),(pts[i][2]||0)-(pts[i-1][2]||0));return s};
  const geo=(item,d=0)=>{if(item==null||d>6)return null;const t=T(item),a=A(item);if(!a)return null;
    if(t==='IFCEXTRUDEDAREASOLID')return{L:a[3]};
    if(t==='IFCSWEPTDISKSOLID'){const dt=T(R(a[0]));return{L:dt==='IFCPOLYLINE'?plen(R(a[0])):null,r:a[1]}}
    if(t==='IFCPOLYLINE')return{L:plen(item),axis:true};
    if(t==='IFCBOOLEANCLIPPINGRESULT'||t==='IFCBOOLEANRESULT')return geo(R(a[1]),d+1);
    if(t==='IFCMAPPEDITEM'){const rm=A(R(a[0]));return rm?rep(R(rm[1]),d+1):null}
    return null};
  const rep=(sr,d=0)=>{const a=A(sr);if(!a)return null;let best=null;(a[3]||[]).forEach(r=>{const g=geo(R(r),d);if(g&&g.L>0&&(!best||g.L>best.L))best=g});return best};
  const shapeLen=id=>{const a=A(id);const pds=A(R(a[6]));if(!pds)return null;let axis=null,body=null;(pds[2]||[]).forEach(r=>{const sa=A(R(r));if(!sa)return;const g=rep(R(r));if(!g)return;if(/axis/i.test(sa[1]||''))axis=g;else if(!body||g.L>body.L)body=g});return axis||body};
  const clean=s=>String(s||'').replace(/:\d+$/,'').trim();
  const inch=mm=>{if(!(mm>0))return null;let b=null;for(const [k,od] of Object.entries(IFC_OD))if(Math.abs(od-mm)<1.2&&(!b||Math.abs(od-mm)<Math.abs(IFC_OD[b]-mm)))b=k;return b};
  const out={projeto:{nome:fname.replace(/\.ifc$/i,'')},trechos:[],terminais:[],equipamentos:[],frigorifica:[],dreno:[],eletrica:[],eletrodutos:[],itens:[],premissas:[`IFC ${schema} lido no navegador (sem IA); unidade de comprimento ${LU===0.001?'mm':LU===1?'m':LU}.`],pendencias:[],confianca:'alta'};
  const of=(...ts)=>ts.flatMap(t=>byType[t]||[]);
  const tyName=id=>{const ty=typeOf.get(id);return ty?{t:T(ty),n:(A(ty)||[])[2]||'',pt:((A(ty)||[]).slice(-1)[0]||{}).en||''}:{t:'',n:'',pt:''}};
  const pdt=id=>{const a=A(id);const l=a[a.length-1];return l&&l.en&&l.en!=='NOTDEFINED'&&l.en!=='USERDEFINED'?l.en:''};
  const cls=id=>{const t=T(id),ty=tyName(id).t;return ty?ty.replace(/TYPE$/,''):t};
  let semL=0;const lenOf=(id,o)=>{let L=pick(o,[/^length$/i,/^comprimento$/i,/^Length/i,/comprimento/i],true);if(!(L>0)){const g=shapeLen(id);if(g&&g.L>0)L=g.L*LU}if(!(L>0)){semL++;return null}return L};
  // dutos
  const DUCTS=of('IFCDUCTSEGMENT','IFCFLOWSEGMENT').filter(id=>T(id)==='IFCDUCTSEGMENT'||cls(id)==='IFCDUCTSEGMENT');
  const dg={};DUCTS.forEach(id=>{const o=props(id),a=A(id),flex=/FLEXIBLE/.test(pdt(id)+tyName(id).pt)||/flex/i.test(a[2]||'');
    const D=pick(o,[/^diameter$/i,/^di[aâ]metro$/i,/nominaldiameter/i,/^diameter/i],true),W=pick(o,[/^width$/i,/^largura$/i,/^width/i],true),H=pick(o,[/^height$/i,/^altura$/i,/^height/i],true);
    let q=pick(o,[/^flow$/i,/^vaz[aã]o$/i,/flow/i,/vaz/i],false);q=parseFloat(q);if(isFinite(q))q=q<20?q*3600:q;else q=null;
    const L=lenOf(id,o);if(!L)return;const sys=sysOf.get(id)||pickS(o,[/system name|nome do sistema/i,/system type|tipo de sistema/i])||'';
    const fm=D>0&&!(W>0)?'round':'rect',dim=fm==='round'?`Ø${Math.round(D*1000)}`:`${Math.round((W||0)*1000)}x${Math.round((H||0)*1000)}`;
    const k=[sys,fm,dim,q?Math.round(q):'',flex].join('|');const g=dg[k]=dg[k]||{sys,fm,D,W,H,q,flex,L:0,n:0};g.L+=L;g.n++;});
  Object.values(dg).forEach((g,i)=>out.trechos.push({nome:`${g.sys?g.sys+' · ':''}${g.fm==='round'?'Ø'+Math.round(g.D*1000):Math.round((g.W||0)*1000)+'×'+Math.round((g.H||0)*1000)}`,vazao_m3h:g.q,formato:g.fm,largura_mm:g.W?Math.round(g.W*1000):null,altura_mm:g.H?Math.round(g.H*1000):null,diametro_mm:g.D?Math.round(g.D*1000):null,comprimento_m:+g.L.toFixed(2),flexivel:g.flex,isolado:false,caminho_critico:true,origem:'lido',conexoes:[],terminais:[],obs:`${g.n} segmento(s) somados do IFC`}));
  if(out.trechos.length)out.pendencias.push('IFC não indica o caminho crítico: os dutos vieram agrupados por sistema e medida, todos marcados como críticos. Desmarque os que não são do caminho mais desfavorável antes de calcular a perda de carga (os quantitativos usam todos).');
  if(out.trechos.some(t=>!t.vazao_m3h))out.pendencias.push('Alguns dutos do IFC não têm vazão: preencha ou peça para dimensionar.');
  // tubos
  of('IFCPIPESEGMENT','IFCFLOWSEGMENT').filter(id=>T(id)==='IFCPIPESEGMENT'||cls(id)==='IFCPIPESEGMENT').forEach(id=>{const o=props(id),a=A(id);
    const L=lenOf(id,o);if(!L)return;const sys=sysOf.get(id)||pickS(o,[/system name|nome do sistema/i,/system type|tipo de sistema|classification/i])||'';
    const txt=[sys,a[2],a[4],tyName(id).n,pickS(o,[/material/i])].join(' ');
    let od=pick(o,[/outside diameter|di[aâ]metro externo|outerdiameter/i],true);const nd=pick(o,[/^diameter$|nominaldiameter|di[aâ]metro nominal|^di[aâ]metro$/i],true);
    if(!(od>0)){const g=shapeLen(id);if(g&&g.r)od=2*g.r*LU}
    const size=pickS(o,[/^size$|^tamanho$/i]);const ind=inch((od||0)*1000)||(/\d/.test(size)&&/"/.test(size)?size.replace(/\s*ø.*/,''):null);
    const dtxt=ind||(od>0?Math.round(od*1000)+' mm':nd>0?Math.round(nd*1000)+' mm':size||'?');
    if(/dren|drain|condens/i.test(txt))out.dreno.push({diametro:dtxt,material:pickS(o,[/material/i])||'',comprimento_m:+L.toFixed(2)});
    else if(/refrig|frigor|cobre|copper|r-?410|r-?32|r-?407|suc|l[ií]quid|liquid|gas/i.test(txt)||ind)out.frigorifica.push({circuito:sys,equipamento:'',linha:/suc|gas|suction/i.test(txt)?'succao':/l[ií]q|liquid/i.test(txt)?'liquido':/desc|disch/i.test(txt)?'descarga':'outro',diametro:dtxt,comprimento_m:+L.toFixed(2),origem:'lido'});
    else out.itens.push({descricao:`Tubo ${clean(tyName(id).n||a[2])||''} ${dtxt}${sys?' · '+sys:''}`.replace(/\s+/g,' '),unidade:'m',qtd:+L.toFixed(2),origem:'lido'});});
  // cabos e eletrocalhas/eletrodutos
  of('IFCCABLESEGMENT').forEach(id=>{const o=props(id),a=A(id);const L=lenOf(id,o);
    const S=parseFloat(pickS(o,[/se[cç][aã]o|cross.?section|bitola|wire size|conductor size/i]).replace(',','.'))||null;
    const n=parseFloat(pickS(o,[/n[uú]mero de condutores|number of conductors|conductors|condutores/i]))||3;
    out.eletrica.push({circuito:pickS(o,[/circuit|circuito/i])||clean(a[2]),de:pickS(o,[/panel|quadro|from|origem/i]),para:'',tensao_V:parseFloat(pickS(o,[/voltage|tens[aã]o/i]))||null,potencia_kVA:null,corrente_A:null,fases_qtd:n,fase_mm2:S,neutro_qtd:0,terra_qtd:1,terra_mm2:null,comprimento_m:L?+L.toFixed(2):null,disjuntor_A:parseFloat(pickS(o,[/breaker|disjuntor|rating/i]))||null,eletroduto:'',origem:'lido'})});
  of('IFCCABLECARRIERSEGMENT','IFCFLOWSEGMENT').filter(id=>T(id)==='IFCCABLECARRIERSEGMENT'||cls(id)==='IFCCABLECARRIERSEGMENT').forEach(id=>{const o=props(id),a=A(id);const L=lenOf(id,o);if(!L)return;
    const p=pdt(id)||tyName(id).pt,D=pick(o,[/^diameter|di[aâ]metro/i],true),W=pick(o,[/^width|largura/i],true),H=pick(o,[/^height|altura/i],true);
    out.eletrodutos.push({tipo:({CONDUITSEGMENT:'Eletroduto',CABLETRAYSEGMENT:'Eletrocalha / bandeja',CABLELADDERSEGMENT:'Leito',CABLETRUNKINGSEGMENT:'Canaleta'}[p]||clean(tyName(id).n||a[2])||'Eletroduto'),diametro:D>0?(inch(D*1000)||Math.round(D*1000)+' mm'):W>0?`${Math.round(W*1000)}×${Math.round((H||0)*1000)} mm`:pickS(o,[/^size$|tamanho/i]),comprimento_m:+L.toFixed(2)})});
  // equipamentos
  const eq={};of('IFCUNITARYEQUIPMENT','IFCFAN','IFCAIRTOAIRHEATRECOVERY','IFCCOIL','IFCCOMPRESSOR','IFCCONDENSER','IFCEVAPORATOR','IFCCHILLER','IFCPUMP','IFCCOOLINGTOWER','IFCELECTRICDISTRIBUTIONBOARD','IFCFLOWMOVINGDEVICE','IFCENERGYCONVERSIONDEVICE','IFCELECTRICDISTRIBUTIONPOINT').forEach(id=>{const a=A(id),o=props(id);
    const k=[clean(tyName(id).n||a[2]),a[4]||''].join('|');const e=eq[k]=eq[k]||{tag:'',descricao:clean(tyName(id).n||a[2])||T(id).replace('IFC',''),modelo:pickS(o,[/^model|modelo/i]),capacidade:pickS(o,[/capacity|capacidade|cooling/i]),qtd:0,tags:[]};e.qtd++;if(a[7])e.tags.push(a[7]);});
  Object.values(eq).forEach(e=>{e.tag=e.tags.slice(0,6).join(', ')+(e.tags.length>6?'…':'');delete e.tags;out.equipamentos.push(e)});
  // terminais
  const tm={};of('IFCAIRTERMINAL','IFCFLOWTERMINAL').filter(id=>T(id)==='IFCAIRTERMINAL'||cls(id)==='IFCAIRTERMINAL').forEach(id=>{const a=A(id),o=props(id);const k=clean(tyName(id).n||a[2]);
    let q=parseFloat(pick(o,[/^flow$|vaz/i],false));q=isFinite(q)?(q<20?q*3600:q):null;const t=tm[k]=tm[k]||{tipo:/difus|diffus/i.test(k)?'Difusor':/grelha|grille|register|retorno|return/i.test(k)?'Grelha':'Terminal',modelo:k,dimensao:pickS(o,[/^size$|tamanho|dimens/i]),vazao_m3h:q,qtd:0};t.qtd++;});
  out.terminais=Object.values(tm);
  // conexões e acessórios (contagem)
  const it={};const cnt=(desc)=>{it[desc]=(it[desc]||0)+1};
  const PT={BEND:'Curva',JUNCTION:'Derivação / tê',TRANSITION:'Redução / transição',CONNECTOR:'Luva / conector',ENTRY:'Entrada',EXIT:'Saída',OBSTRUCTION:'Obstrução',ELBOW:'Curva'};
  of('IFCDUCTFITTING','IFCPIPEFITTING','IFCCABLECARRIERFITTING','IFCFLOWFITTING').forEach(id=>{const c=T(id)==='IFCFLOWFITTING'?cls(id):T(id);const p=pdt(id)||tyName(id).pt;const o=props(id);
    const grp=/DUCT/.test(c)?'duto':/PIPE/.test(c)?'tubo':/CABLE/.test(c)?'eletroduto/eletrocalha':'';const sz=pickS(o,[/^size$|^tamanho$/i]);
    cnt(`Conexão de ${grp||'rede'} – ${PT[p]||clean(tyName(id).n||A(id)[2])||'conexão'}${sz?' '+sz:''}`)});
  of('IFCDAMPER','IFCVALVE','IFCDUCTSILENCER','IFCFLOWINSTRUMENT','IFCSENSOR','IFCJUNCTIONBOX','IFCPROTECTIVEDEVICE','IFCSWITCHINGDEVICE','IFCOUTLET','IFCFLOWCONTROLLER','IFCFILTER','IFCDISTRIBUTIONCONTROLELEMENT').forEach(id=>{const a=A(id),o=props(id);const sz=pickS(o,[/^size$|^tamanho$|rating|corrente nominal/i]);
    cnt(`${({IFCDAMPER:'Damper',IFCVALVE:'Válvula',IFCDUCTSILENCER:'Atenuador',IFCPROTECTIVEDEVICE:'Disjuntor / proteção',IFCJUNCTIONBOX:'Caixa de passagem',IFCSENSOR:'Sensor',IFCFILTER:'Filtro',IFCOUTLET:'Tomada'}[T(id)]||T(id).replace('IFC','').toLowerCase())} – ${clean(tyName(id).n||a[2])}${sz?' '+sz:''}`)});
  Object.entries(it).sort().forEach(([d,q])=>out.itens.push({descricao:d,unidade:'un',qtd:q,origem:'contado'}));
  if(semL)out.pendencias.push(`${semL} segmento(s) do IFC sem comprimento (nem propriedade, nem geometria legível): não entraram.`);
  if(!DUCTS.length&&!out.frigorifica.length&&!out.eletrica.length&&!out.eletrodutos.length&&!out.itens.length&&!out.equipamentos.length)out.pendencias.push('O IFC não tem elementos de HVAC/elétrica reconhecidos (dutos, tubos, cabos, equipamentos). Confira se o arquivo exportado inclui as disciplinas MEP.');
  return out;
}
const IFC_OD={'1/4"':6.35,'3/8"':9.53,'1/2"':12.7,'5/8"':15.88,'3/4"':19.05,'7/8"':22.23,'1 1/8"':28.58,'1 3/8"':34.93,'1 5/8"':41.28,'2 1/8"':53.98,'2 5/8"':66.68};
function mergeImp(a,b){if(!a)return b;['trechos','terminais','equipamentos','frigorifica','dreno','eletrica','eletrodutos','itens','premissas','pendencias'].forEach(k=>a[k]=[...(a[k]||[]),...(b[k]||[])]);return a}
