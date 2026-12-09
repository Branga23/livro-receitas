function fixJSON(src){ // conserta aspas de polegada sem escape, quebras de linha, vírgulas sobrando e resposta cortada
  const s=src;let o='',inS=false,st=[],cuts=[];
  for(let i=0;i<s.length;i++){const c=s[i];
    if(inS){
      if(c==='\\'){o+=c+(s[i+1]||'');i++;continue}
      if(c==='"'){let j=i+1;while(j<s.length&&/\s/.test(s[j]))j++;const n=s[j];
        if(n===undefined||n===','||n==='}'||n===']'||n===':'){inS=false;o+=c}else o+='\\"';continue}
      if(c==='\n'){o+='\\n';continue}if(c==='\r'||c==='\t'){o+=' ';continue}
      o+=c;continue}
    if(c==='"'){inS=true;o+=c;continue}
    if(c==='{'||c==='['){st.push(c==='{'?'}':']');o+=c;continue}
    if(c==='}'||c===']'){o=o.replace(/,\s*$/,'');st.pop();o+=c;continue}
    if(c===','){cuts.push([o.length,st.slice()]);}
    o+=c;}
  try{return JSON.parse(o)}catch(e){}
  if(inS)o+='"';
  const close=a=>a.slice().reverse().join('');
  try{return JSON.parse(o.replace(/,\s*$/,'')+close(st))}catch(e){}
  for(let k=cuts.length-1;k>=0&&k>=cuts.length-60;k--){try{return JSON.parse(o.slice(0,cuts[k][0])+close(cuts[k][1]))}catch(e){}}
  throw new Error('JSON inválido');
}
