async function claudeJSON(msgs,imgs,label){
  const opts={modelTier:'complex',onText:({text})=>prog(`${label}… ${text&&text!=='Thinking...'?fmt(text.length,0)+' caracteres recebidos':'analisando as pranchas'}`)};
  if(imgs.length&&SIMG)opts.images=imgs;
  let r;
  try{r=await SAMPLE(msgs.length===1?msgs[0].content:msgs,opts)}
  catch(e){const m=String((e&&e.message)||e||'').match(/at most (\d+) images?/i);if(m){MAXIMG=Math.max(1,+m[1]);try{localStorage.setItem('clemar.maximg',MAXIMG)}catch(_){}const er=new Error('rebatch');er.rebatch=true;throw er}throw e}
  msgs.push({role:'assistant',content:r.text});
  let fixed=false;
  try{parseJSON(r.text)}catch(e){prog('A resposta veio com o JSON quebrado; pedindo ao Claude para corrigir…');msgs.push({role:'user',content:'O JSON que você devolveu está inválido ('+e.message+'). Devolva o JSON completo e válido, no mesmo formato, sem texto fora do JSON. Escape aspas dentro de textos (ex.: "1 5/8\\"") e seja conciso nas observações.'});r=await SAMPLE(msgs,opts);msgs.push({role:'assistant',content:r.text});}
  const j=parseJSON(r.text);fixed=JSONFIX;
  return{j,truncated:!!r.truncated,fixed};
}
function lotsOf(pages,textOnly){
  const L=[];let cur={t:[...textOnly],i:[],names:[]};
  pages.forEach(p=>{if(p.img&&cur.i.length>=MAXIMG){L.push(cur);cur={t:[],i:[],names:[]}}cur.t.push(p.txt);if(p.img)cur.i.push(p.img);cur.names.push(p.name)});
  L.push(cur);return L;
}
function dedupEq(r){const m=new Map();(r.equipamentos||[]).forEach(e=>{const k=[e.tag,e.modelo,e.descricao].map(x=>String(x||'').trim().toUpperCase()).join('|');const o=m.get(k);if(!o)m.set(k,e);else o.qtd=Math.max(num(o.qtd)||1,num(e.qtd)||1)});r.equipamentos=[...m.values()];return r}
async function runRead(fix){
  if(BUSY)return;BUSY=true;updGo();$('#rv-ask').disabled=true;
  try{
    let res,warn=[];
    if(!fix){
      const maxPg=num($('#o-pg').value)||6,pages=[],textOnly=[],extras=[];$('#thumbs').innerHTML='';
      LASTIFC=null;const IFCS=FILES.filter(f=>kind(f)==='ifc'),REST=FILES.filter(f=>kind(f)!=='ifc');
      for(const f of IFCS){prog('Lendo o IFC '+f.name+'… (no navegador, sem IA)');await new Promise(r=>setTimeout(r,30));LASTIFC=mergeImp(LASTIFC,parseIFC(await f.text(),f.name))}
      if(LASTIFC&&!REST.length){IMP=normRes(LASTIFC);LASTIFC=null;IMP.arquivos=FILES.map(f=>f.name);prog('');renderReview();$('#rv').scrollIntoView({behavior:'smooth',block:'start'});return}
      if(!SAMPLE){const sh=[];for(const f of REST)sh.push(...await readXLS(f));const tr=localTable(sh);if(!tr.length)throw new Error('Não achei uma coluna de vazão na planilha');IMP=normRes({projeto:{nome:FILES[0].name.replace(/\.\w+$/,'')},trechos:tr,pendencias:['Importado sem IA: confira conexões e terminais.'],confianca:'media'});IMP.arquivos=FILES.map(f=>f.name);prog('');renderReview();return}
      for(const f of REST){const k=kind(f);
        if(k==='pdf'){const r=await readPDF(f,maxPg);r.pages.forEach((p,i)=>pages.push({...p,name:`${f.name} p.${i+1}`}));if(r.extra)extras.push(r.extra)}
        if(k==='img'){if(!SIMG)throw new Error('Imagens não estão liberadas para o Claude aqui; envie PDF com texto, DXF ou planilha.');pages.push({txt:`--- ${f.name}: imagem anexa ---`,img:await toJpeg(f,2400),name:f.name})}
        if(k==='dxf'){prog('Lendo o DXF…');textOnly.push(`--- ${f.name} (DXF) ---\n`+parseDXF(await f.text()).slice(0,60000))}
        if(k==='xls'){prog('Lendo a planilha…');(await readXLS(f)).forEach(s=>textOnly.push(`--- ${f.name} · aba ${s.name} ---\n`+s.rows.filter(r=>r.some(c=>c!=='')).map(r=>r.join(';')).join('\n').slice(0,30000)))}}
      const allImgs=pages.filter(p=>p.img).map(p=>p.img);
      $('#thumbs').innerHTML=allImgs.map(b=>`<img src="${URL.createObjectURL(b)}" alt="Página enviada">`).join('');
      for(let attempt=0;attempt<3;attempt++){
        const L=lotsOf(pages,textOnly),n=L.length;let acc=null,trunc=false,fx=false,msgs1=null;
        try{
          for(let k=0;k<n;k++){const lot=L[k];
            const note=n>1?`\n\nIMPORTANTE: por limite de ${MAXIMG} imagens por leitura, o projeto foi dividido em ${n} partes. Esta é a parte ${k+1} de ${n} (${lot.names.join(', ')||'dados sem imagem'}). Extraia só o que aparece nestas pranchas; as outras partes são lidas separadamente e os resultados são somados, então não repita nem estime itens de pranchas que não estão aqui. Use o mesmo padrão de nomes.`:'';
            const msgs=[{role:'user',content:buildPrompt(lot.t.join('\n\n'))+note}];
            const out=await claudeJSON(msgs,lot.i,n>1?`O Claude está lendo a parte ${k+1} de ${n}`:'O Claude está lendo o projeto');
            trunc=trunc||out.truncated;fx=fx||out.fixed;const nr=normRes(out.j);acc=acc?mergeImp(acc,nr):nr;if(k===0){acc.projeto=nr.projeto;msgs1={msgs,imgs:lot.i}}
          }
        }catch(e){if(e&&e.rebatch&&attempt<2){prog(`O Claude aceita no máximo ${MAXIMG} imagens por vez: dividindo em partes…`);continue}throw e}
        res=dedupEq(acc);
        if(n>1){warn.push(`Lido em ${n} partes (limite de ${MAXIMG} imagens por leitura). Confira se algum trecho ou item aparece repetido entre plantas e cortes de partes diferentes.`);LASTMSGS=[{role:'user',content:buildPrompt(textOnly.concat(pages.map(p=>p.txt)).join('\n\n').slice(0,150000))+'\n\n(As pranchas já foram analisadas em partes, com as imagens; o resultado somado está na próxima mensagem.)'},{role:'assistant',content:JSON.stringify(res)}];LASTIMGS=[]}
        else{LASTMSGS=msgs1.msgs;LASTIMGS=msgs1.imgs}
        LASTMSGS.extras=extras;
        if(trunc)warn.push('A resposta do Claude veio cortada; os últimos itens podem faltar. Se o projeto for grande, leia por partes (pavimento a pavimento) e use “Adicionar ao projeto”.');
        if(fx)warn.push('A resposta do Claude veio com o JSON malformado e foi consertada automaticamente: confira os últimos itens de cada tabela.');
        break;
      }
    }else{
      LASTMSGS.push({role:'user',content:'Correção do usuário: '+fix+'\nAplique a correção e devolva o JSON completo atualizado, no mesmo formato, sem texto fora do JSON.'});
      let out;try{out=await claudeJSON(LASTMSGS,LASTIMGS,'O Claude está aplicando a correção')}catch(e){if(e&&e.rebatch){LASTIMGS=LASTIMGS.slice(0,MAXIMG);out=await claudeJSON(LASTMSGS,LASTIMGS,'O Claude está aplicando a correção')}else throw e}
      res=normRes(out.j);if(out.truncated)warn.push('A resposta do Claude veio cortada; os últimos itens podem faltar.');if(out.fixed)warn.push('A resposta do Claude veio com o JSON malformado e foi consertada automaticamente: confira os últimos itens de cada tabela.');
    }
    const ex=LASTMSGS.extras||[];
    IMP=normRes(res);if(LASTIFC)mergeImp(IMP,normRes(JSON.parse(JSON.stringify(LASTIFC))));IMP.arquivos=FILES.map(f=>f.name);IMP.pendencias=[...warn,...ex,...IMP.pendencias];
    prog('');renderReview();$('#rv').scrollIntoView({behavior:'smooth',block:'start'});
  }catch(e){
    const m=e&&e.code==='not_granted'?'Permissão para usar o Claude não concedida.':e&&e.code==='rate_limited'?'Limite de uso atingido. Tente de novo em alguns minutos.':(e&&e.message)||'Falha na leitura';
    prog(m,true);
  }finally{BUSY=false;updGo();$('#rv-ask').disabled=false}
}
