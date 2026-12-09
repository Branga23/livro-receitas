
/* ======== Self Contained (40BZ / 40BX / 40BR) e Wall Mounted (50BW) — método do catálogo Carrier ======== */
const SELF=/*SELF_DATA*/{};
const SELF_C6=['06','08','12','14','16'];
const SELF_T={
  BZ:{nm:'40BZ',desc:'Condensação a ar com condensador remoto (9CK ou 9BX)',short:'ar · condensador remoto',codes:[...SELF_C6,'25'],k:c=>'40BZ'+c,cond:'air'},
  BX:{nm:'40BX',desc:'Condensação a ar com condensador incorporado',short:'ar · condensador incorporado',codes:SELF_C6,k:c=>'40BZ'+c,cond:'air'},
  BRS:{nm:'40BR',sfx:'S',desc:'Condensação a água — Standard',short:'água · Standard',codes:[...SELF_C6,'25'],k:c=>'40BR'+c+'S',cond:'water'},
  BRP:{nm:'40BR',sfx:'P',desc:'Condensação a água — Premium',short:'água · Premium',codes:[...SELF_C6,'25'],k:c=>'40BR'+c+'P',cond:'water'},
  BW:{nm:'50BW',desc:'Wall Mounted — condensação a ar, montagem em parede',short:'Wall Mounted',codes:['36','60'],k:c=>'50BW'+c,cond:'air'}
};
const SELF_TR={'06':5,'08':7.5,'12':10,'14':12.5,'16':15,'25':22.5,'36':3,'60':5};
const SELF_CIRC={'06':[5],'08':[7.5],'12':[5,5],'14':[5,7.5],'16':[7.5,7.5],'25':[7.5,7.5,7.5],'36':[3],'60':[5]};
const isBR=t=>t==='BRS'||t==='BRP';

function selfInterp(m,inp){
  const water=SELF_T[inp.selfType].cond==='water';
  const xa=m.axisKind==='tbu'?inp.tbu:inp.tbs,xt=water?inp.water:inp.text;
  const bT=bracket(m.t,xt),bV=bracket(m.v,inp.vae),bA=bracket(m.axis,xa),na=m.axis.length;
  const ext=[];
  if(bT.ext)ext.push(water?'temperatura da água':'temperatura do ar no condensador');
  if(bA.ext)ext.push(m.axisKind==='tbu'?'TBU':'TBS de entrada');
  const out={},log={};
  ['ct','cs','ctr','tsc'].filter(k=>m[k]&&m[k].every(r=>r&&r.every(v=>v!=null))).forEach(k=>{
    const pre=[],blocks=[],byT=[];
    for(const ti of bT.pts){
      const vals=bA.pts.map(u=>{const ys=bV.pts.map(v=>m[k][ti][v*na+u]);const y=comb(bV,ys);pre.push({o:m.t[ti],u:m.axis[u],xs:bV.pts.map(v=>m.v[v]),ys,y});return y;});
      const y=comb(bA,vals);blocks.push({o:m.t[ti],xs:bA.pts.map(u=>m.axis[u]),ys:vals,y});byT.push(y);
    }
    out[k]=comb(bT,byT);log[k]={pre,blocks,ext:{xs:bT.pts.map(t=>m.t[t]),ys:byT,y:out[k]}};
  });
  const bf=m.bf?comb(bV,bV.pts.map(v=>m.bf[v])):null;
  const bfLog=m.bf?{xs:bV.pts.map(v=>m.v[v]),ys:bV.pts.map(v=>m.bf[v])}:null;
  const vOut=inp.vae<m.v[0]-1e-9||inp.vae>m.v[m.v.length-1]+1e-9;
  return{...out,bf,bfLog,xa,xt,vExact:bV.pts.length===1,vOut,ext,log};
}

function evaluateSelf(inp){
  const T=SELF_T[inp.selfType],rows=[],pm=inp.qty>1?' por máquina':'';
  for(const c of T.codes){
    const m=SELF[T.k(c)];if(!m)continue;
    const model=`${T.nm}${c}${T.sfx||''}`;
    const R=selfInterp(m,inp),reasons=[];
    if(R.vOut)reasons.push(`Vazão fora da faixa da tabela (${f0(m.v[0])} a ${f0(m.v[m.v.length-1])} m³/h)`);
    const ct=R.ct,csTab=R.cs,corr=m.axisKind==='tbu';
    if(ct==null||csTab==null)reasons.push('Ponto sem dado na tabela do catálogo');
    const csc=csTab==null?null:corr?csTab+0.29*inp.vae*(1-R.bf)*(inp.tbs-26.7):csTab;
    const cs=csc==null?null:Math.min(csc,ct??Infinity);
    if(ct!=null&&ct<inp.ctU)reasons.push(`CT ${fq(ct)} < ${fq(inp.ctU)} ${ul()} necessários${pm}`);
    if(cs!=null&&isFinite(inp.csU)&&cs<inp.csU)reasons.push(`CS${corr?' corrigida':''} ${fq(cs)} < ${fq(inp.csU)} ${ul()} necessários${pm}`);
    const water=T.cond==='water';
    const vac=water&&R.ctr!=null?R.ctr*0.182/1000:null;
    const dt=inp.selfType==='BZ'&&R.tsc!=null?R.tsc-inp.text:null;
    const tbss=cs!=null?inp.tbs-cs/(0.29*inp.vae):null;
    rows.push({self:true,key:'S_'+inp.selfType+'_'+c,type:inp.selfType,model,line:T.nm,size:SELF_TR[c],code:c,circ:SELF_CIRC[c],
      cond:T.desc,inv:false,tag:'',tab:m,corr,ct,cs,csTab,csc,ctf:ct,csf:cs,bf:R.bf,ctr:R.ctr,tsc:R.tsc,vac,dt,tbss,R,ext:R.ext,reasons,ok:!reasons.length,
      motor:null,mct:ct!=null?ct/inp.ctU-1:null,mcs:cs!=null&&isFinite(inp.csU)?cs/inp.csU-1:null});
  }
  const ok=rows.filter(r=>r.ok).sort((a,b)=>a.size-b.size||b.ct-a.ct);
  return{rows,best:ok[0]||null,self:true};
}

function selfExtra(r){
  if(r.vac!=null)return`C.T.R ${f0(r.ctr)} kcal/h · água ${f1(r.vac)} m³/h`;
  if(r.dt!=null)return`T.S.C ${f1(r.tsc)} °C · D.T ${f1(r.dt)} °C`;
  return'';
}
function renderSelf(){
  const {inp,errs}=readInputs();
  const T=SELF_T[inp.selfType],water=T.cond==='water',bw=inp.selfType==='BW';
  const rel=['ct','cs','qty','tbs','vae'].concat(bw?[]:['tbu'],water?['water']:['text']);
  ['ct','cs','qty','tbs','tbu','text','vae','ped','motor','bf','water'].forEach(k=>{const e=$(k+'Err');if(e)e.textContent=rel.includes(k)?(errs[k]||''):'';});
  const missing=[];
  if(!(inp.ctReq>0))missing.push('CT necessária');
  if(!isFinite(inp.tbs))missing.push('TBS de entrada');
  if(!bw&&!isFinite(inp.tbu))missing.push('TBU de entrada');
  if(water&&!isFinite(inp.water))missing.push('temperatura da água');
  if(!water&&!isFinite(inp.text))missing.push('TBS externo (ar no condensador)');
  if(!(inp.vae>0))missing.push('vazão');
  const blocking=rel.some(k=>errs[k]);
  const al=$('alerts');al.innerHTML='';
  const hideAll=()=>{['resultsSec','calcSec','v3dSec'].forEach(i=>$(i).classList.add('hide'));if($('matSec'))$('matSec').classList.add('hide');lastEval=null;};
  if(missing.length||blocking){
    $('reqLine').innerHTML='';
    $('summary').innerHTML=`<div class="pick none" style="grid-column:1/-1"><div class="tag">Aguardando dados</div><div class="sub" style="margin-top:4px">${missing.length?'Falta preencher: <b>'+missing.join(', ')+'</b>.':'Corrija os campos marcados em vermelho.'}<br>PED, motor e filtragem não entram no Self nem no Wall Mounted (o catálogo não pede desconto do motor).</div></div>`;
    hideAll();return;
  }
  $('resultsSec').classList.remove('hide');$('calcSec').classList.remove('hide');$('v3dSec').classList.add('hide');$('invCard').classList.add('hide');
  $('fixPill').textContent=bw?'WALL':'SELF';$('fixHead').textContent=`${T.nm} — ${T.desc}`;
  $('resLead').innerHTML=(bw?'Wall Mounted':'Self Contained')+' pelo método do catálogo Carrier: interpolação na vazão, no '+(bw?'TBS de entrada':'TBU de entrada')+' e na temperatura de condensação ('+(water?'água de entrada':'ar de entrada no condensador')+')'+(bw?'.':', depois correção do calor sensível pelo TBS real (C.S.C, com o B.F. da tabela).')+' A máquina atende quando CT ≥ CT necessária e '+(bw?'CS':'C.S.C')+' ≥ CS necessária. Clique em <b>ver cálculo</b> para o passo a passo.';
  const ev=evaluateSelf(inp);lastEval={ev,inp};
  const per=inp.qty>1?` ÷ ${inp.qty} máquinas = <b>${fq(inp.ctU)}</b> ${ul()} cada`:'';
  $('reqLine').innerHTML=`<span>CT necessária <b>${fq(inp.ctReq)}</b> ${ul()}${per}</span>`+(isFinite(inp.csReq)?`<span>CS necessária <b>${fq(inp.csReq)}</b> ${ul()}${inp.qty>1?` (${fq(inp.csU)} cada)`:''}</span>`:'<span>CS não informada</span>')+`<span>Linha: <b>${T.nm}${T.sfx?' '+(T.sfx==='S'?'Standard':'Premium'):''}</b> · ${esc(T.short)}</span>`;
  const b=ev.best;
  if(b){
    $('summary').innerHTML=`<div class="pick fix" style="grid-column:1/-1"><div class="tag">${bw?'Wall Mounted':'Self · '+esc(T.short)} — recomendada</div><div class="big">${inp.qty>1?inp.qty+'× ':''}${b.model} · ${f1(b.size).replace(',0','')} TR</div>
      <div class="sub">${b.circ.length} circuito${b.circ.length>1?'s':''} (${b.circ.map(x=>f1(x).replace(',0','')+' TR').join(' + ')})</div>
      <div class="sub" style="margin-top:6px">CT <b>${fq(b.ct)}</b> ${ul()} <span class="pos">(+${f1(b.mct*100)}%)</span><br>${b.corr?'C.S.C':'CS'} <b>${fq(b.cs)}</b> ${ul()}${b.mcs!=null?` <span class="${b.mcs>=0?'pos':'neg'}">(${b.mcs>=0?'+':''}${f1(b.mcs*100)}%)</span>`:''}${b.bf!=null?` · B.F. ${f2(b.bf)}`:''}${selfExtra(b)?'<br>'+selfExtra(b):''}</div>
      <button type="button" class="linkbtn" data-calc="${b.key}">ver cálculo e material</button></div>`;
  }else{
    const near=ev.rows.filter(x=>x.ct!=null&&!x.reasons.some(t=>/Vazão/.test(t))).sort((a,c)=>c.ct-a.ct)[0];
    $('summary').innerHTML=`<div class="pick fix none" style="grid-column:1/-1"><div class="tag">${bw?'Wall Mounted':'Self · '+esc(T.short)}</div><div class="big">Nenhuma atende</div><div class="sub">${near?`Mais próxima: <b>${near.model}</b> — ${esc(near.reasons[0])}.`:'Nenhum modelo aceita essa vazão. Faixas: '+ev.rows.map(r=>`${r.model} ${f0(r.tab.v[0])}–${f0(r.tab.v[r.tab.v.length-1])}`).join(' · ')+' m³/h.'}<br>Detalhes em “Máquinas que não atendem”.${bw?' Para cargas maiores, use a linha Self Contained ou Splitão.':' Para cargas maiores, compare com a linha Splitão.'}</div></div>`;
  }
  const W=t=>al.insertAdjacentHTML('beforeend',`<div class="al w">${t}</div>`);
  const exts=[...new Set(ev.rows.flatMap(r=>r.ext))];
  if(exts.length)W(`<b>Fora da tabela:</b> ${esc(exts.join(', '))} — valores extrapolados.`);
  if(!bw&&isFinite(inp.tbs)&&Math.abs(inp.tbs-26.7)>4)W(`TBS de entrada ${f1(inp.tbs)} °C longe de 26,7 °C: a correção C.S.C perde precisão.`);
  if(isFinite(inp.tbu)&&!bw&&inp.tbu>=inp.tbs)W('O TBU precisa ser menor que o TBS.');
  {const rate=inp.vae/toTR(inp.ctU);if(rate>850||rate<450)W(`Vazão de ${f0(rate)} m³/h por TR (usual 550 a 700): confira a vazão.`);}
  if(water)al.insertAdjacentHTML('beforeend',`<div class="al i">Vazão de água no condensador para ΔT 5,5 °C: <b>V.A.C = C.T.R × 0,182 ÷ 1000</b>${b?` = ${f1(b.vac)} m³/h para a ${b.model}`:''}.</div>`);
  if(inp.selfType==='BZ')al.insertAdjacentHTML('beforeend',`<div class="al i">Condensador remoto: escolha o 9CK/9BX pelo C.T.R e pelo D.T = T.S.C − T.A.C (tabela 9.4 do catálogo).${b?` Para a ${b.model}: C.T.R ${f0(b.ctr)} kcal/h e D.T ${f1(b.dt)} °C.`:''}</div>`);
  const ux=r=>r.ext.length?' <span class="pill w" title="Extrapolado: '+esc(r.ext.join(', '))+'">extrap.</span>':'';
  const head=`<thead><tr><th>Modelo</th><th class="l">Circuitos</th><th>CT [${ul()}]</th><th>CS tab. [${ul()}]</th>${bw?'':`<th>B.F.</th><th>C.S.C [${ul()}]</th>`}<th>Folga CT</th><th>Folga CS</th><th class="l">${water?'Rejeição / água':inp.selfType==='BZ'?'Condensação':''}</th><th></th></tr></thead>`;
  const tr=r=>`<tr class="${r===b?'best':''}"><td><b>${r.model}</b> · ${f1(r.size).replace(',0','')} TR ${r===b?'<span class="pill rec">recomendada</span>':''}${ux(r)}</td>
    <td class="l">${r.circ.map(x=>f1(x).replace(',0','')).join(' + ')} TR</td><td class="mono"><b>${fq(r.ct)}</b></td><td class="mono">${fq(r.csTab)}</td>${bw?'':`<td class="mono">${f2(r.bf)}</td><td class="mono"><b>${fq(r.cs)}</b></td>`}
    <td class="mono pos">+${f1(r.mct*100)}%</td><td class="mono">${r.mcs!=null?`<span class="pos">+${f1(r.mcs*100)}%</span>`:'—'}</td><td class="l">${selfExtra(r)}</td>
    <td><button type="button" class="linkbtn" data-calc="${r.key}">ver cálculo</button></td></tr>`;
  const ok=ev.rows.filter(r=>r.ok);
  $('tFix').innerHTML=head+(ok.length?'<tbody>'+ok.map(tr).join('')+'</tbody>':`<tbody><tr><td colspan="10" style="text-align:left;padding:14px;color:var(--muted)">Nenhum modelo ${T.nm} atende a essas condições.</td></tr></tbody>`);
  const bad=ev.rows.filter(r=>!r.ok);
  $('tBad').innerHTML=`<thead><tr><th>Modelo</th><th>CT [${ul()}]</th><th>CS [${ul()}]</th><th class="l">Motivo</th><th></th></tr></thead><tbody>`+
    bad.map(r=>`<tr><td><b>${r.model}</b> · ${f1(r.size).replace(',0','')} TR</td><td class="mono">${fq(r.ct)}</td><td class="mono">${fq(r.cs)}</td><td class="l" style="white-space:normal;min-width:260px">${r.reasons.map(esc).join('<br>')}</td><td>${r.ct!=null?`<button type="button" class="linkbtn" data-calc="${r.key}">ver cálculo</button>`:''}</td></tr>`).join('')+'</tbody>';
  $('notOk').querySelector('summary').textContent=`Máquinas que não atendem e o motivo (${bad.length})`;
  let sel=calcSel&&ev.rows.find(r=>r.key===calcSel.key&&r.ct!=null);
  if(!sel)sel=b||ev.rows.find(r=>r.ct!=null&&!r.R.vOut)||ev.rows.find(r=>r.ct!=null);
  renderSelfCalc(sel,inp);
  if(typeof renderMat==='function')renderMat(sel,inp);
}
function selfRestore(){
  $('invCard').classList.remove('hide');$('fixPill').textContent='FIXA';$('fixHead').textContent='Condensadoras 38EX — velocidade fixa (R-410A)';
  $('resLead').innerHTML='CTF e CSF são as capacidades <b>finais</b>, já descontado o calor do motor do ventilador. A máquina atende quando CTF ≥ CT necessária e CSF ≥ CS necessária. Clique em <b>ver 3D e cálculo</b> para ver o conjunto em 3D e a interpolação passo a passo.';
}
function renderSelfCalc(r,inp){
  const who=$('calcWho'),body=$('calcBody');
  $('calcTabs').classList.add('hide');
  if(!r){who.textContent='';body.innerHTML='<p class="lead">Sem máquina para mostrar.</p>';return;}
  calcSel={key:r.key};who.className='pill fx';who.textContent=`${r.model} · ${f1(r.size).replace(',0','')} TR · ${r.type==='BW'?'Wall Mounted':'Self'}`;
  const L=r.R.log,water=SELF_T[r.type].cond==='water',bw=r.type==='BW';
  const ax=bw?'TBS entr.':'TBU',tl=water?'Água (T.E.A)':'Ar no cond. (T.A.C)',t=v=>f2(v)+' °C';
  let h=`<p class="lead" style="margin-top:12px">Roteiro do “Procedimento de Seleção” do catálogo Self Contained: entrar na tabela de selecionamento com a vazão de ar e o ${bw?'TBS':'TBU'} de entrada, depois na horizontal com a temperatura ${water?'da água de entrada no condensador':'do ar de entrada no condensador'}${bw?'':' e, por fim, corrigir o calor sensível pelo TBS real de entrada'}. As tabelas do Self já são a capacidade líquida: o catálogo não pede desconto do motor.</p>`;
  if(!r.R.vExact){
    h+=`<div class="calc-step"><h3>Etapa 0 — Ajustar a vazão (${f0(inp.vae)} m³/h)</h3><p>Vazões da tabela da ${r.model}: ${r.tab.v.map(f0).join(' · ')} m³/h.${r.R.vOut?' <b>A vazão do projeto está fora dessa faixa.</b>':''}</p>`;
    h+=stepTable([tl,ax,'Pontos vazão → CT','CT','Pontos vazão → CS','CS'],L.ct.pre.map((p,k)=>[p.o+' °C',p.u+' °C',pts(p.xs,p.ys,false),`<b>${f0(p.y)}</b>`,pts(L.cs.pre[k].xs,L.cs.pre[k].ys,false),`<b>${f0(L.cs.pre[k].y)}</b>`]))+'</div>';
  }
  h+=`<div class="calc-step"><h3>Etapa 1 — Interpolar no ${bw?'TBS':'TBU'} de entrada (${f1(r.R.xa)} °C)</h3><div class="formula">y = (y_maior − y_menor) × (x_desejado − x_menor) ÷ (x_maior − x_menor) + y_menor</div>`;
  L.ct.blocks.forEach((bk,k)=>{const sb=L.cs.blocks[k];h+=plTable(`${tl} ${bk.o} °C`,ax,triRows(bk.xs,bk.ys,sb.ys,r.R.xa,bk.y,sb.y,t),false);});
  h+='</div>';
  h+=`<div class="calc-step"><h3>Etapa 2 — Interpolar na temperatura ${water?'da água':'do ar no condensador'} (${f1(r.R.xt)} °C)</h3>`;
  h+=plTable('Capacidade na condição de projeto',tl,triRows(L.ct.ext.xs,L.ct.ext.ys,L.cs.ext.ys,r.R.xt,L.ct.ext.y,L.cs.ext.y,t),true);
  const ex=(k,nm,u,dec)=>L[k]?`<tr><td class="lab">${nm}</td><td class="mono">${L[k].ext.xs.map((x,i)=>f1(x)+' °C → '+(dec?f1(L[k].ext.ys[i]):f0(L[k].ext.ys[i]))).join('<br>')}</td><td class="mono"><b>${dec?f1(L[k].ext.y):f0(L[k].ext.y)} ${u}</b></td></tr>`:'';
  if(!bw)h+=`<div class="tw blk"><table><thead><tr><th></th><th>Pontos</th><th>Valor</th></tr></thead><tbody>${ex('ctr','C.T.R (calor rejeitado)','kcal/h')}${ex('tsc','T.S.C (temp. saturada de condensação)','°C',true)}</tbody></table></div>`;
  h+='</div>';
  if(r.corr){
    const bl=r.R.bfLog;
    h+=`<div class="calc-step"><h3>Etapa 3 — Correção de calor sensível (C.S.C)</h3><p>B.F. da tabela na vazão: ${bl.xs.length===1?`${f0(bl.xs[0])} m³/h → <b>${f2(r.bf)}</b>`:`${f0(bl.xs[0])} → ${f2(bl.ys[0])}, ${f0(bl.xs[1])} → ${f2(bl.ys[1])} ⇒ <b>${f2(r.bf)}</b>`}.</p>`;
    h+=`<div class="formula">C.S.C = C.S + 0,29 × V × (1 − B.F.) × (T.B.S.E − 26,7)<br>C.S.C = ${f0(r.csTab)} + 0,29 × ${f0(inp.vae)} × (1 − ${f2(r.bf)}) × (${f2(inp.tbs)} − 26,7) = <b>${f0(r.csc)} kcal/h</b> = ${f0(toW(r.csc))} W = ${f2(toTR(r.csc))} TR</div>`;
    if(r.csc>r.ct)h+='<p>Obs.: a C.S.C passou da CT e foi limitada a ela.</p>';
    h+='</div>';
  }else h+=`<div class="calc-step"><h3>Etapa 3 — Calor sensível</h3><p>Na Wall Mounted a tabela já é lida no TBS real de entrada: a CS sai direto da interpolação, sem correção.</p></div>`;
  h+=`<div class="calc-step"><h3>Etapa 4 — Comparar com a carga</h3>`;
  const pm=inp.qty>1?` (carga ÷ ${inp.qty} máquinas)`:'';
  const cmp=(nm,fin,req)=>isFinite(req)?`<div class="al ${fin>=req?'i':'e'}">${nm} ${f0(toW(fin))} W ${fin>=req?'≥':'<'} ${f0(toW(req))} W necessários${pm} → <b>${fin>=req?'atende':'não atende'}</b> (folga ${fin>=req?'+':''}${f1((fin/req-1)*100)}%).</div>`:`<div class="al i">${nm}: carga não informada.</div>`;
  h+=cmp('CT',r.ct,inp.ctU)+cmp(r.corr?'C.S.C':'CS',r.cs,inp.csU);
  h+=`<div class="formula">T.B.S.S = T.B.S.E − C.S ÷ (0,29 × V) = ${f2(inp.tbs)} − ${f0(r.cs)} ÷ (0,29 × ${f0(inp.vae)}) = <b>${f1(r.tbss)} °C</b> (ar na saída da serpentina)</div>`;
  if(r.vac!=null)h+=`<div class="formula">V.A.C = C.T.R × 0,182 ÷ 1000 = ${f0(r.ctr)} × 0,182 ÷ 1000 = <b>${f2(r.vac)} m³/h</b> de água no condensador (ΔT 5,5 °C)</div>`;
  if(r.dt!=null)h+=`<div class="formula">D.T = T.S.C − T.A.C = ${f1(r.tsc)} − ${f1(inp.text)} = <b>${f1(r.dt)} °C</b> → com o C.T.R de ${f0(r.ctr)} kcal/h escolha o condensador remoto 9CK ou 9BX na tabela do catálogo.</div>`;
  body.innerHTML=h+'</div>';
}
function selfInit(){
  $('selfSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;calcSel=null;state.selfType=b.dataset.v;setSeg('selfSeg',state.selfType);save();render();});
}
