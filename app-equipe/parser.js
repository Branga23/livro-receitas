/* Leitor das planilhas Equipe_CLI e Colaboradores_x_Treinamentos.
   Roda no navegador (window.EquipeParser) e no Node (module.exports).
   Não lê CPF, RG, nascimento, nome da mãe, telefone nem e-mail. */
(function (root) {
  "use strict";
  const TREIN = ["ASO", "OS", "NR06", "NR12", "NR18", "NR18 - Andaime", "NR35", "NR34", "NR10 Básico", "NR10 SEP"];
  const VALIDADE0 = { "ASO": 365, "OS": 0, "NR06": 365, "NR12": 365, "NR18": 730, "NR18 - Andaime": 730, "NR35": 730, "NR34": 365, "NR10 Básico": 730, "NR10 SEP": 730 };

  const strip = s => String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "");
  const nkey = s => strip(s).toLowerCase().replace(/\(.*?\)/g, " ").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  const txt = v => v == null ? "" : String(v).replace(/\s+/g, " ").trim();
  const pad = n => String(n).padStart(2, "0");
  const titulo = s => txt(s).toLowerCase().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(De|Da|Do|Dos|Das|E)\b/g, w => w.toLowerCase());

  /* datas: número de série do Excel, Date ou texto dd/mm/aaaa. Anos antes de 1990 são lixo (1904) */
  let D1904 = false;
  function iso(v) {
    if (v == null || v === "") return null;
    if (v instanceof Date && !isNaN(v)) { return v.getUTCFullYear() + "-" + pad(v.getUTCMonth() + 1) + "-" + pad(v.getUTCDate()); }
    if (typeof v === "number") {
      const d = new Date(Date.UTC(1899, 11, 30) + (Math.round(v) + (D1904 ? 1462 : 0)) * 864e5);
      if (d.getUTCFullYear() < 1990 || d.getUTCFullYear() > 2100) return null; /* lixo de data vazia */
      return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
    }
    const m = String(v).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    if (m) { let y = +m[3]; if (y < 100) y += 2000; if (y < 1990) return null; return y + "-" + pad(m[2]) + "-" + pad(m[1]); }
    const m2 = String(v).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m2 ? m2[1] + "-" + m2[2] + "-" + m2[3] : null;
  }
  const num = v => { if (typeof v === "number") return v; const s = txt(v).replace(",", "."); return s && !isNaN(+s) ? +s : null; };
  const mat = v => { const s = txt(v).replace(/\D/g, ""); return s.length >= 2 ? s : ""; };

  /* "09/02 a 16/02" no mês da aba; corrige digitação (mês de outra aba, mês 21, fim antes do início) */
  function periodo(t, mes, ano) {
    const m = t.replace(/\s+/g, " ").match(/(\d{1,2})\/(\d{1,2})\s*(?:a|-|à|até)?\s*(\d{1,2})\/(\d{1,2})/i);
    if (!m) { const d = /^\d{5}$/.test(t) ? iso(+t) : null; return { ini: d, fim: d, ajustado: true }; }
    let [d1, m1, d2, m2] = m.slice(1).map(Number), aj = false;
    if (m1 !== mes && m1 !== mes - 1 && !(mes === 1 && m1 === 12)) { m1 = mes; aj = true; }
    if (m2 < 1 || m2 > 12 || (m2 !== m1 && m2 !== m1 % 12 + 1)) { m2 = d2 >= d1 ? m1 : m1 % 12 + 1; aj = true; }
    const y1 = m1 > mes ? ano - 1 : ano; let y2 = m2 < m1 ? y1 + 1 : y1;
    let ini = y1 + "-" + pad(m1) + "-" + pad(d1), fim = y2 + "-" + pad(m2) + "-" + pad(d2);
    if (fim < ini) { m2 = m1 % 12 + 1; y2 = m2 < m1 ? y1 + 1 : y1; fim = y2 + "-" + pad(m2) + "-" + pad(d2); aj = true;
      if ((Date.parse(fim) - Date.parse(ini)) / 864e5 > 10) fim = null; /* não dá para saber: fica para conferir */ }
    return { ini, fim, ajustado: aj };
  }
  function rows(XLSX, ws) { return ws ? XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null, blankrows: true }) : []; }
  const col = L => L.split("").reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0) - 1;

  /* distância de edição pequena para pegar erros de digitação (Robenido / Robenildo) */
  function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; const d = []; for (let i = 0; i <= a.length; i++) { d[i] = [i]; } for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
  const tokEq = (a, b) => a === b || (a.length >= 4 && b.length >= 4 && lev(a, b) <= (a.length >= 6 && b.length >= 6 ? 2 : 1));
  const ALIAS = { "cristiano": "cristiano gouveia cantharino" };

  function Pessoas() {
    const list = [], byMat = {}, byKey = {};
    const STOP = new Set(["de", "da", "do", "dos", "das", "e"]);
    const toks = k => k.split(" ").filter(t => t && !STOP.has(t));
    function find(nome, matricula) {
      const m = mat(matricula); if (m && byMat[m]) return byMat[m];
      let k = nkey(nome); if (!k) return null; if (ALIAS[k]) k = ALIAS[k]; if (byKey[k]) return byKey[k];
      const t = toks(k); if (!t.length) return null;
      const exato = list.some(p => toks(p.key)[0] === t[0]);
      let cands = list.filter(p => { const pt = toks(p.key); if (exato ? pt[0] !== t[0] : !tokEq(pt[0], t[0])) return false;
        if (t.length === 1 || pt.length === 1) return true;
        const resto = t.slice(1); return resto.every(x => pt.slice(1).some(y => tokEq(x, y))) || pt.slice(1).every(y => t.slice(1).some(x => tokEq(x, y))) || tokEq(pt[pt.length - 1], t[t.length - 1]); });
      if (cands.length > 1 && t.length > 1) { const c2 = cands.filter(p => toks(p.key).length > 1); if (c2.length) cands = c2; }
      return cands.length === 1 ? cands[0] : null;
    }
    function get(nome, matricula, criar) {
      let p = find(nome, matricula);
      if (!p && criar !== false && nkey(nome)) {
        p = { id: "", nome: titulo(String(nome).replace(/\(.*?\)/g, "")), key: nkey(nome), mat: mat(matricula), fontes: [] };
        p.id = p.mat ? "m" + p.mat : "n" + p.key.replace(/ /g, "-"); list.push(p);
      }
      if (p) { const m = mat(matricula); if (m && !p.mat) { p.mat = m; } if (p.mat) byMat[p.mat] = p; byKey[nkey(nome)] = p; byKey[p.key] = p;
        /* guarda o nome mais completo */ if (toks(nkey(nome)).length > toks(p.key).length && criar !== "curto") { p.nome = titulo(String(nome).replace(/\(.*?\)/g, "")); } }
      return p;
    }
    return { list, get, find };
  }

  function sheet(wbs, re) { for (const wb of wbs) for (const n of wb.SheetNames) if (re.test(n.trim())) { D1904 = !!(wb.Workbook && wb.Workbook.WBProps && wb.Workbook.WBProps.date1904); return wb.Sheets[n]; } return null; }

  function parse(XLSX, wbs) {
    const P = Pessoas(), avisos = [];
    const S = { versao: 1, geradoEm: new Date().toISOString(), validade: Object.assign({}, VALIDADE0), passagens: [], hospedagens: [], ferias: [], veiculos: [], alimentacao: [], escala: null, avisos };
    const touch = (p, f) => { if (p && !p.fontes.includes(f)) p.fontes.push(f); return p; };

    /* 1. cadastro geral */
    const g = rows(XLSX, sheet(wbs, /^Geral$/i));
    g.slice(1).forEach(r => { const nome = txt(r[7]); if (!nome) return; const p = touch(P.get(nome, r[6]), "Geral");
      Object.assign(p, { ativo: txt(r[0]) || "Ativo", contrato: /sim/i.test(txt(r[1])) ? "Intermitente" : "CLT", condicao: titulo(r[3]), filial: txt(r[4]).toUpperCase(), setor: txt(r[5]).toUpperCase(), admissao: iso(r[8]), cargo: txt(r[9]).toUpperCase() }); });
    /* 2. dados planilha: atendimento e local */
    rows(XLSX, sheet(wbs, /^Dados planilha$/i)).slice(1).forEach(r => { const nome = txt(r[0]); if (!nome || !r[1]) return; const p = touch(P.get(nome), "Dados");
      p.atendimento = titulo(r[1]); p.local = titulo(r[3]); if (!p.filial) p.filial = txt(r[2]).toUpperCase(); });
    /* 3. camiseta */
    rows(XLSX, sheet(wbs, /^Planilha2$/i)).slice(1).forEach(r => { const p = P.find(r[0]); if (p && txt(r[1])) p.camiseta = txt(r[1]).toUpperCase(); });

    /* 4. validade dos treinamentos */
    rows(XLSX, sheet(wbs, /^Validade Treinamentos$/i)).forEach(r => { const n = txt(r[4]); const d = num(r[6]); if (n && d != null) { const k = TREIN.find(t => strip(t).toLowerCase().replace(/[^a-z0-9]/g, "") === strip(n).toLowerCase().replace(/[^a-z0-9]/g, "")); if (k) S.validade[k] = d; } });
    /* 5. treinamentos (CLI e Outros) */
    [["CLI", /^Rela.*treinamentos?\s*-\s*CLI$/i], ["Outros", /^Rela.*treinamentos?\s*-\s*Outros$/i]].forEach(([grupo, re]) => {
      const R = rows(XLSX, sheet(wbs, re)); const hi = R.findIndex(r => r && r.some(c => txt(c) === "Colaborador")); if (hi < 0) return;
      const H = R[hi].map(txt); const ci = H.indexOf("Colaborador"), mi = H.indexOf("Matrícula"), campo = H.indexOf("CAMPO?");
      const hk = h => strip(h).toLowerCase().replace(/[^a-z0-9]/g, "");
      const pos = {}; TREIN.forEach(t => { const i = H.findIndex(h => hk(h) === hk(t)); if (i >= 0) pos[t] = i; });
      R.slice(hi + 1).forEach(r => { const nome = txt(r[ci]); if (!nome) return; const p = touch(P.get(nome, r[mi]), "Treinamentos");
        p.grupoSeg = grupo; p.afastado = /afastad/i.test(nome); if (campo >= 0) p.campoSeg = /^s/i.test(txt(r[campo]));
        p.trein = p.trein || {}; TREIN.forEach(t => { if (pos[t] != null) { const d = iso(r[pos[t]]); if (d) p.trein[t] = d; } }); });
    });

    /* 6. passagens */
    const TIPO = s => /avi/i.test(s) ? "Aérea" : /onib|ônib/i.test(s) ? "Rodoviária" : /carro/i.test(s) ? "Carro" : "";
    rows(XLSX, sheet(wbs, /^Controle passagens$/i)).slice(1).forEach((r, i) => { const nome = txt(r[0]); if (!nome) return; const p = touch(P.get(nome, null, "curto"), "Passagens");
      p.aeroporto = txt(r[1]); p.residencia = txt(r[2]); p.transporte = TIPO(txt(r[3])) || txt(r[3]); const st = txt(r[9]);
      if (st && /^(rpe|fba|banco|na)$/i.test(st)) p.situacao = st.toUpperCase(); else if (/f[ée]rias/i.test(st)) p.situacao = st;
      const ida = iso(r[6]), volta = iso(r[7]); const pedido = st && !/^(rpe|fba|banco|na)$/i.test(st) && !/f[ée]rias/i.test(st);
      if (ida || volta || pedido) {
        const status = /comprada|mobiliza.*ok/i.test(st) ? "Emitida" : /cota/i.test(st) ? "Em cotação" : /comprar/i.test(st) ? "A comprar" : ida ? "Emitida" : "A solicitar";
        S.passagens.push({ id: "p" + (i + 1), colab: p.id, tipo: TIPO(txt(r[3])) || "Aérea", trecho: /volta|retorno/i.test(st) ? "Volta" : "Ida", origem: txt(r[1]), destino: txt(r[4]) && !/^na$/i.test(txt(r[4])) ? txt(r[4]) : "", cc: txt(r[5]), ida, volta, status, valor: null, localizador: "", obs: st, atualizado: iso(r[11]) }); }
    });

    /* 7. hospedagens (blocos por UF) */
    { const R = rows(XLSX, sheet(wbs, /^Hospedagens$/i)); let uf = "", cur = null, n = 0;
      R.forEach(r => { if (!r) return; const a = txt(r[0]);
        if (/^colaboradores$/i.test(a)) { uf = txt(r[1]).toUpperCase(); cur = null; return; }
        if (!uf) return; const obra = txt(r[2]), end = txt(r[10]);
        if (obra || iso(r[4])) { cur = { id: "h" + (++n), uf, obra, checkin: iso(r[4]), checkout: iso(r[6]), solicLog: txt(r[8]), endereco: /^(https?:\/\/|www\.)/i.test(end) ? end : "", valorDia: null, hospedes: [], obs: /^(https?:\/\/|www\.)/i.test(end) ? "" : end }; S.hospedagens.push(cur); }
        if (a && cur) { const p = touch(P.get(a, null, "curto"), "Hospedagens"); if (!cur.hospedes.includes(p.id)) cur.hospedes.push(p.id); if (!obra && end && !/^(https?:\/\/|www\.)/i.test(end)) cur.obs = (cur.obs ? cur.obs + " · " : "") + titulo(a).split(" ")[0] + ": " + end; }
      });
      S.hospedagens = S.hospedagens.filter(h => h.hospedes.length || h.obra); }

    /* 8. férias */
    rows(XLSX, sheet(wbs, /^F[ée]rias implanta/i)).slice(2).forEach(r => { const nome = txt(r[1]); if (!nome) return; const p = touch(P.get(nome, r[0]), "Férias");
      const per = (a, b, c) => { const i = iso(r[a]), f = iso(r[b]); const d = num(r[c]); return i || f || d ? { ini: i, fim: f, dias: d != null ? d : (i && f ? Math.round((Date.parse(f) - Date.parse(i)) / 864e5) + 1 : null) } : null; };
      S.ferias.push({ id: "f" + p.id, colab: p.id, grupo: titulo(r[2]), aqIni: iso(r[4]), aqFim: iso(r[5]), limite: iso(r[6]), saldo: num(r[7]), acordado: /acordado/i.test(txt(r[7])),
        periodos: [per(8, 9, 10), per(12, 13, 14), per(15, 16, 17)].filter(Boolean), retorno: iso(r[11]), abono: num(r[18]) || 0, saldoFinal: num(r[19]), obs: txt(r[20]) }); });

    /* 9. veículos (locação e frota) */
    rows(XLSX, sheet(wbs, /^Ve[ií]culos$/i)).slice(1).forEach((r, i) => { const nome = txt(r[3]); if (!nome) return; const loc = /sim/i.test(txt(r[8])), frota = txt(r[9]), placa = txt(r[10]);
      if (!loc && !(placa && !/^n\/?a$/i.test(placa))) return; const p = touch(P.get(nome, r[2]), "Veículos");
      const na = v => /^n\/?a$/i.test(txt(v)) ? "" : txt(v);
      S.veiculos.push({ id: "v" + (i + 1), colab: p.id, tipo: loc ? "Locação" : "Frota", frota: na(frota), placa: placa.toUpperCase(), locadora: na(r[11]), retirada: na(r[12]), solicitacao: na(r[13]), devolucao: iso(r[14]), renovacao: iso(r[15]), atualizado: iso(r[16]) }); });

    /* 10. escala semanal */
    { const R = rows(XLSX, sheet(wbs, /^EQUIPE SEMANAL$/i)); const hi = R.findIndex(r => r && txt(r[0]) === "COLABORADOR");
      if (hi >= 0) { const H = R[hi]; const dias = []; for (let c = 5; c < H.length; c++) { const d = iso(H[c]); if (d) dias.push([c, d]); }
        const E = { dias: dias.map(x => x[1]), linhas: [], grupos: [] }; let grupo = "";
        R.slice(hi + 1).forEach(r => { if (!r) return; const a = txt(r[0]); if (!a) return;
          if (!txt(r[2]) && !txt(r[3])) { grupo = titulo(a.replace(/\s+/g, " ")); if (!E.grupos.includes(grupo)) E.grupos.push(grupo); return; }
          const p = touch(P.get(a.replace(/;$/, ""), null, "curto"), "Escala"); const v = {}; dias.forEach(([c, d]) => { const x = txt(r[c]); if (x) v[d] = x; });
          if (!p.contrato && txt(r[2])) p.contrato = /interm/i.test(txt(r[2])) ? "Intermitente" : "CLT"; if (!p.cargo && txt(r[3]) && txt(r[3]) !== "x") p.cargo = txt(r[3]).toUpperCase();
          E.linhas.push({ colab: p.id, grupo, uf: /^na$/i.test(txt(r[1])) ? "" : txt(r[1]).toUpperCase(), resp: /^na$/i.test(txt(r[4])) ? "" : txt(r[4]), v }); });
        S.escala = E; } }

    /* 11. valores de refeição por unidade */
    S.valoresRef = [];
    rows(XLSX, sheet(wbs, /^Valores refei/i)).slice(1).forEach(r => { const u = txt(r[0]); if (u && num(r[1]) != null) S.valoresRef.push({ unidade: u, valorDia: num(r[1]), alimentacao: num(r[2]), hotel: num(r[3]), cafe: num(r[4]) }); });

    /* 12. adiantamentos de viagem: uma aba por mês (MM_AAAA), um bloco por colaborador.
       O bloco começa na linha com nome e Total (coluna I) e termina em TOTAL (coluna D). */
    S.adiantamentos = []; let na = 0;
    for (const wb of wbs) for (const sn of wb.SheetNames) { const mm = sn.trim().match(/^(\d{2})_(\d{4})$/); if (!mm) continue;
      sheet([wb], new RegExp("^" + sn.trim() + "$")); const R = rows(XLSX, wb.Sheets[sn]); const mes = +mm[1], ano = +mm[2]; let blkU = "";
      const hi = R.findIndex(r => r && /^funcionarios$/i.test(txt(r[0]))); if (hi < 0) continue; let cur = null;
      R.slice(hi + 1).forEach(r => { if (!r) return; const a = txt(r[0]);
        if (/^total$/i.test(txt(r[3]))) { cur = null; return; }
        if (a && !/^#|^\d+$/.test(a) && txt(r[8]) !== "") { cur = touch(P.get(a, r[1], "curto"), "Adiantamentos"); blkU = txt(r[2]).toUpperCase(); }
        if (!cur || (num(r[5]) == null && !num(r[6]))) return;
        const per = periodo(txt(r[3]), mes, ano); const ccTxt = txt(r[4]); const cc = /^\d{5,6}$/.test(ccTxt) ? ccTxt.slice(0, -2) + "/" + ccTxt.slice(-2) : ccTxt;
        S.adiantamentos.push({ id: "a" + (++na), colab: cur.id, ref: ano + "-" + pad(mes), ini: per.ini, fim: per.fim, dias: per.ini && per.fim ? Math.round((Date.parse(per.fim) - Date.parse(per.ini)) / 864e5) + 1 : null,
          periodoTxt: txt(r[3]), ajustado: per.ajustado, cc, valor: num(r[5]), extras: num(r[6]) || 0, obsExtras: txt(r[7]), unidade: blkU || cur.filial || "", status: "Depositado" }); });
    }

    P.list.forEach(p => { delete p.key; p.trein = p.trein || {}; });
    S.colabs = P.list.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    if (!g.length) avisos.push("Aba Geral não encontrada: o cadastro veio só das outras abas.");
    return S;
  }

  const api = { parse, TREIN, VALIDADE0, iso, nkey };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.EquipeParser = api;
})(typeof self !== "undefined" ? self : this);
