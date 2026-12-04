/* Banco de dados do app: BD_Equipe_CLI.xlsx.
   Uma aba por assunto, uma linha por registro, cabeçalho na linha 1.
   Este arquivo é a única definição das colunas: o app lê e grava por ele,
   e o script que gerou a primeira versão da planilha também. */
(function (root) {
  "use strict";
  const TELAS = [["painel", "Painel"], ["equipe", "Equipe"], ["escala", "Escala semanal"], ["passagens", "Passagens"], ["hospedagem", "Hospedagem"], ["alimentacao", "Adiantamento de viagem"], ["seguranca", "Segurança do trabalho"], ["ferias", "Férias"], ["veiculos", "Veículos"], ["relatorios", "Relatórios e exportação"], ["historico", "Histórico de edições"], ["dados", "Banco de dados"]];
  const UCOLS = ["Usuário (login)", "Nome", "Perfil", "Situação"].concat(TELAS.map(t => t[1]), ["Pode editar", "Pode importar", "Senha (protegida)", "Alterado em"]);
  const TREIN = ["ASO", "OS", "NR06", "NR12", "NR18", "NR18 - Andaime", "NR35", "NR34", "NR10 Básico", "NR10 SEP"];
  const SIMNAO = v => v === true ? "Sim" : v === false ? "Não" : "";
  const simnao = v => /^s/i.test(String(v || "")) ? true : /^n/i.test(String(v || "")) ? false : undefined;

  /* t: s texto, d data, n número, m dinheiro, b sim/não. w: largura sugerida. lista: valores aceitos */
  const ABAS = {
    Colaboradores: { chave: "colabs", cols: [
      ["ID", "id", "s", 16], ["Matrícula", "mat", "s", 11], ["Nome", "nome", "s", 34], ["Situação cadastro", "ativo", "s", 12, ["Ativo", "Inativo", "Afastado", "Desligado"]],
      ["Contrato", "contrato", "s", 13, ["CLT", "Intermitente", "Terceiro"]], ["Condição", "condicao", "s", 12, ["Campo", "Escritório", "Misto"]], ["Filial", "filial", "s", 8], ["Setor", "setor", "s", 8],
      ["Cargo", "cargo", "s", 30], ["Admissão", "admissao", "d", 12], ["Responsável (atendimento)", "atendimento", "s", 18], ["Local", "local", "s", 16],
      ["Aeroporto / rodoviária base", "aeroporto", "s", 26], ["Residência", "residencia", "s", 24], ["Transporte habitual", "transporte", "s", 14, ["Aérea", "Rodoviária", "Carro"]],
      ["Camiseta", "camiseta", "s", 9], ["Situação de viagem", "situacao", "s", 16], ["Planilha de segurança", "grupoSeg", "s", 12, ["CLI", "Outros"]], ["Atua em campo (segurança)", "campoSeg", "b", 12], ["Afastado", "afastado", "b", 10], ["Observações", "obs", "s", 30]] },
    Treinamentos: { chave: "trein", cols: [["ID", "id", "s", 16], ["Nome", "nome", "s", 34]].concat(TREIN.map(t => [t, t, "d", 12])), nota: "Data de realização de cada treinamento. O vencimento sai da aba Validade_Treinamentos." },
    Validade_Treinamentos: { chave: "validade", cols: [["Treinamento", "t", "s", 18], ["Validade (dias)", "dias", "n", 14], ["Observação", "obs", "s", 40]] },
    Passagens: { chave: "passagens", cols: [
      ["ID", "id", "s", 8], ["ID colaborador", "colab", "s", 16], ["Colaborador", "_nome", "s", 30], ["Tipo", "tipo", "s", 11, ["Aérea", "Rodoviária", "Carro"]], ["Trecho", "trecho", "s", 11, ["Ida", "Volta", "Ida e volta"]],
      ["Origem", "origem", "s", 24], ["Destino", "destino", "s", 24], ["CC / obra", "cc", "s", 12], ["Data ida", "ida", "d", 12], ["Data volta", "volta", "d", 12],
      ["Status", "status", "s", 13, ["A solicitar", "Em cotação", "A comprar", "Emitida", "Utilizada", "Cancelada"]], ["Valor (R$)", "valor", "m", 12], ["Localizador", "localizador", "s", 12], ["Observações", "obs", "s", 40], ["Atualizado em", "atualizado", "d", 12]] },
    Hospedagens: { chave: "hospedagens", cols: [
      ["ID", "id", "s", 8], ["UF", "uf", "s", 6], ["CC / obra", "obra", "s", 12], ["Check-in", "checkin", "d", 12], ["Check-out", "checkout", "d", 12], ["IDs hóspedes", "hospedes", "s", 22], ["Hóspedes", "_hospedes", "s", 36],
      ["Solicitação logística", "solicLog", "s", 12], ["Diária (R$)", "valorDia", "m", 12], ["Endereço / link", "endereco", "s", 40], ["Observações", "obs", "s", 30]] },
    Adiantamentos: { chave: "adiantamentos", cols: [
      ["ID", "id", "s", 8], ["ID colaborador", "colab", "s", 16], ["Colaborador", "_nome", "s", 30], ["Unidade", "unidade", "s", 9], ["Mês de referência", "ref", "s", 11], ["Início", "ini", "d", 12], ["Fim", "fim", "d", 12],
      ["Dias", "dias", "n", 7], ["CC / obra", "cc", "s", 12], ["Café (qtd)", "cafeQ", "n", 9], ["Café (R$ un.)", "cafeVu", "m", 11], ["Almoço (qtd)", "almQ", "n", 9], ["Almoço (R$ un.)", "almVu", "m", 11], ["Jantar (qtd)", "janQ", "n", 9], ["Jantar (R$ un.)", "janVu", "m", 11], ["Alimentação (R$)", "valor", "m", 13], ["Extras (R$)", "extras", "m", 12], ["Motivo extras", "obsExtras", "s", 16], ["Valor usado (R$)", "usado", "m", 13], ["Saldo a devolver (R$)", "_saldo", "m", 14], ["Obs. prestação de contas", "obsUso", "s", 24],
      ["Status", "status", "s", 14, ["Solicitado", "Depositado", "Prestado contas", "Cancelado"]], ["Período como digitado", "periodoTxt", "s", 16], ["Data a conferir", "ajustado", "b", 10]] },
    Valores_Refeicao: { chave: "valoresRef", cols: [["Unidade / região", "unidade", "s", 28], ["Valor por dia (R$)", "valorDia", "m", 14], ["Alimentação (R$)", "alimentacao", "m", 14], ["Hotel (R$)", "hotel", "m", 12], ["Café (R$)", "cafe", "m", 12]] },
    Ferias: { chave: "ferias", cols: [
      ["ID", "id", "s", 16], ["ID colaborador", "colab", "s", 16], ["Colaborador", "_nome", "s", 30], ["Grupo", "grupo", "s", 14], ["Aquisitivo início", "aqIni", "d", 12], ["Aquisitivo fim", "aqFim", "d", 12], ["Data limite", "limite", "d", 12],
      ["Saldo (dias)", "saldo", "n", 9], ["Acordado", "acordado", "b", 9],
      ["Férias 1 início", "p0i", "d", 12], ["Férias 1 fim", "p0f", "d", 12], ["Férias 1 dias", "p0d", "n", 8], ["Férias 2 início", "p1i", "d", 12], ["Férias 2 fim", "p1f", "d", 12], ["Férias 2 dias", "p1d", "n", 8],
      ["Férias 3 início", "p2i", "d", 12], ["Férias 3 fim", "p2f", "d", 12], ["Férias 3 dias", "p2d", "n", 8], ["Retorno ao trabalho", "retorno", "d", 12], ["Abono (dias)", "abono", "n", 9], ["Saldo final (dias)", "saldoFinal", "n", 10], ["Observações", "obs", "s", 44]] },
    Veiculos: { chave: "veiculos", cols: [
      ["ID", "id", "s", 8], ["ID colaborador", "colab", "s", 16], ["Colaborador", "_nome", "s", 30], ["Tipo", "tipo", "s", 10, ["Locação", "Frota"]], ["Nº frota", "frota", "s", 9], ["Placa", "placa", "s", 10], ["Locadora", "locadora", "s", 12],
      ["Local de retirada", "retirada", "s", 18], ["Solicitação", "solicitacao", "s", 11], ["Devolução", "devolucao", "d", 12], ["Renovação", "renovacao", "d", 12], ["Atualizado em", "atualizado", "d", 12]] }
  };
  const ORDEM = ["Colaboradores", "Treinamentos", "Validade_Treinamentos", "Passagens", "Hospedagens", "Adiantamentos", "Valores_Refeicao", "Ferias", "Veiculos", "Escala"];

  /* ---------- estado -> linhas ---------- */
  function linhas(S) {
    const nome = {}; (S.colabs || []).forEach(p => nome[p.id] = p.nome);
    const out = {};
    const conv = (c, v) => c[2] === "b" ? SIMNAO(v) : (v == null ? "" : v);
    const tab = (aba, regs, extra) => { const A = ABAS[aba]; out[aba] = { cols: A.cols, rows: regs.map(r => { const o = Object.assign({}, r, extra ? extra(r) : {}); return A.cols.map(c => conv(c, o[c[1]])); }) }; };
    tab("Colaboradores", S.colabs || []);
    tab("Treinamentos", (S.colabs || []).filter(p => p.trein && Object.keys(p.trein).length || p.grupoSeg), p => Object.assign({}, p.trein));
    out.Validade_Treinamentos = { cols: ABAS.Validade_Treinamentos.cols, rows: TREIN.map(t => [t, S.validade && S.validade[t] != null ? S.validade[t] : "", t === "OS" ? "Sem validade: refazer se mudar de cargo" : ""]) };
    tab("Passagens", S.passagens || [], r => ({ _nome: nome[r.colab] || "" }));
    tab("Hospedagens", S.hospedagens || [], r => ({ hospedes: (r.hospedes || []).join("; "), _hospedes: (r.hospedes || []).map(i => nome[i] || i).join("; ") }));
    tab("Adiantamentos", S.adiantamentos || [], r => ({ _nome: nome[r.colab] || "", _saldo: r.usado == null || r.usado === "" ? null : Math.round(((r.valor || 0) + (r.extras || 0) - r.usado) * 100) / 100 }));
    tab("Valores_Refeicao", S.valoresRef || []);
    tab("Ferias", S.ferias || [], r => { const o = { _nome: nome[r.colab] || "" }; (r.periodos || []).slice(0, 3).forEach((p, i) => { o["p" + i + "i"] = p.ini; o["p" + i + "f"] = p.fim; o["p" + i + "d"] = p.dias; }); return o; });
    tab("Veiculos", S.veiculos || [], r => ({ _nome: nome[r.colab] || "" }));
    const E = S.escala || { dias: [], linhas: [] };
    out.Escala = { cols: [["ID colaborador", "colab", "s", 16], ["Colaborador", "_nome", "s", 30], ["Grupo", "grupo", "s", 18], ["UF", "uf", "s", 6], ["Responsável", "resp", "s", 14]].concat(E.dias.map(d => [d, d, "s", 14])),
      rows: E.linhas.map(l => [l.colab, nome[l.colab] || "", l.grupo, l.uf, l.resp].concat(E.dias.map(d => l.v[d] || ""))), datas: E.dias };
    return out;
  }

  /* ---------- planilha -> estado ---------- */
  const pad = n => String(n).padStart(2, "0");
  function isoCel(v, d1904) {
    if (v == null || v === "") return null;
    if (v instanceof Date && !isNaN(v)) return v.getFullYear() + "-" + pad(v.getMonth() + 1) + "-" + pad(v.getDate());
    if (typeof v === "number") { const d = new Date(Date.UTC(1899, 11, 30) + (Math.round(v) + (d1904 ? 1462 : 0)) * 864e5); return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); }
    const s = String(v).trim(); let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return m[1] + "-" + m[2] + "-" + m[3];
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/); if (m) { let y = +m[3]; if (y < 100) y += 2000; return y + "-" + pad(m[2]) + "-" + pad(m[1]); }
    return null;
  }
  function ler(XLSX, wb) {
    const d1904 = !!(wb.Workbook && wb.Workbook.WBProps && wb.Workbook.WBProps.date1904);
    const S = { versao: 1 }, avisos = [];
    const lerAba = aba => { const ws = wb.Sheets[aba]; if (!ws) { avisos.push("Aba " + aba + " não encontrada"); return null; }
      const R = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null }); if (!R.length) return [];
      const H = R[0].map(h => String(h == null ? "" : h).trim()); return { H, R: R.slice(1).filter(r => r && r.some(c => c != null && c !== "")) }; };
    const val = (c, v) => { if (c[2] === "d") return isoCel(v, d1904); if (c[2] === "n" || c[2] === "m") { if (v == null || v === "") return null; const n = typeof v === "number" ? v : +String(v).replace(/\./g, "").replace(",", "."); return isNaN(n) ? null : n; }
      if (c[2] === "b") return simnao(v); return v == null ? "" : String(v).trim(); };
    const objs = aba => { const t = lerAba(aba); if (!t) return null; const A = ABAS[aba];
      const idx = A.cols.map(c => t.H.indexOf(c[0])); A.cols.forEach((c, i) => { if (idx[i] < 0 && !c[1].startsWith("_") && !["usado", "obsUso", "cafeQ", "cafeVu", "almQ", "almVu", "janQ", "janVu"].includes(c[1])) avisos.push(aba + ": coluna " + c[0] + " não encontrada"); });
      return t.R.map(r => { const o = {}; A.cols.forEach((c, i) => { if (idx[i] >= 0 && !c[1].startsWith("_")) { const v = val(c, r[idx[i]]); if (v !== undefined && v !== "" && v !== null) o[c[1]] = v; } }); return o; }); };
    let n = 0; const novoId = p => p + Date.now().toString(36) + (++n);
    S.colabs = (objs("Colaboradores") || []).filter(p => p.nome).map(p => Object.assign({ id: p.mat ? "m" + p.mat : novoId("c"), trein: {} }, p));
    const byId = {}; S.colabs.forEach(p => byId[p.id] = p);
    (objs("Treinamentos") || []).forEach(t => { const p = byId[t.id]; if (!p) { if (t.id || t.nome) avisos.push("Treinamentos: " + (t.nome || t.id) + " não está em Colaboradores"); return; } TREIN.forEach(k => { if (t[k]) p.trein[k] = t[k]; }); });
    S.validade = {}; (objs("Validade_Treinamentos") || []).forEach(v => { if (v.t) S.validade[v.t] = v.dias == null ? 0 : v.dias; });
    S.passagens = (objs("Passagens") || []).map(r => Object.assign({ id: r.id || novoId("p") }, r));
    S.hospedagens = (objs("Hospedagens") || []).map(r => Object.assign({}, r, { id: r.id || novoId("h"), hospedes: String(r.hospedes || "").split(/[;,]/).map(x => x.trim()).filter(Boolean) }));
    S.adiantamentos = (objs("Adiantamentos") || []).map(r => Object.assign({ id: r.id || novoId("a"), extras: 0, status: "Depositado" }, r));
    S.valoresRef = objs("Valores_Refeicao") || [];
    /* usuários: aba opcional */
    if (wb.Sheets.USUARIOS) { const R = XLSX.utils.sheet_to_json(wb.Sheets.USUARIOS, { header: 1, raw: false, defval: "" }); const H = (R[0] || []).map(h => String(h).trim()); const ix = h => H.indexOf(h); S.users = {};
      R.slice(1).forEach(r => { const g = h => ix(h) >= 0 ? String(r[ix(h)] == null ? "" : r[ix(h)]).trim() : ""; const login = g("Usuário (login)").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, ""); if (!login) return;
        const sim = h => /^s/i.test(g(h)); const admin = /admin/i.test(g("Perfil")); const pw = g("Senha (protegida)"); const k = pw.indexOf("$");
        S.users[login] = { nome: g("Nome") || login, admin, ativo: !/inativ/i.test(g("Situação")), telas: admin ? TELAS.map(t => t[0]) : TELAS.filter(t => sim(t[1]) || (t[0] === "alimentacao" && sim("Alimentação"))).map(t => t[0]), editar: admin || sim("Pode editar"), importar: admin || sim("Pode importar"), salt: k > 0 ? pw.slice(0, k) : "", hash: k > 0 ? pw.slice(k + 1) : "", alteradoEm: g("Alterado em") }; }); }
    S.ferias = (objs("Ferias") || []).map(r => { const o = { id: r.id || novoId("f"), periodos: [] }; Object.keys(r).forEach(k => { if (!/^p\d[ifd]$/.test(k)) o[k] = r[k]; });
      for (let i = 0; i < 3; i++) if (r["p" + i + "i"] || r["p" + i + "f"] || r["p" + i + "d"]) o.periodos.push({ ini: r["p" + i + "i"] || null, fim: r["p" + i + "f"] || null, dias: r["p" + i + "d"] != null ? r["p" + i + "d"] : null }); return o; });
    S.veiculos = (objs("Veiculos") || []).map(r => Object.assign({ id: r.id || novoId("v") }, r));
    const t = lerAba("Escala");
    if (t) { const dias = []; t.H.forEach((h, i) => { if (i >= 5) { const d = isoCel(h, d1904) || isoCel(wb.Sheets.Escala[XLSX.utils.encode_cell({ r: 0, c: i })] && wb.Sheets.Escala[XLSX.utils.encode_cell({ r: 0, c: i })].v, d1904); if (d) dias.push([i, d]); } });
      const grupos = []; S.escala = { dias: dias.map(x => x[1]), grupos, linhas: t.R.filter(r => r[0]).map(r => { const g = String(r[2] || "").trim(); if (g && !grupos.includes(g)) grupos.push(g); const v = {}; dias.forEach(([i, d]) => { if (r[i] != null && r[i] !== "") v[d] = String(r[i]).trim(); }); return { colab: String(r[0]).trim(), grupo: g, uf: String(r[3] || "").trim(), resp: String(r[4] || "").trim(), v }; }) }; }
    /* referências a colaboradores que não existem */
    const falta = new Set(); const chk = (id, onde) => { if (id && !byId[id]) falta.add(onde + ": " + id); };
    S.passagens.forEach(r => chk(r.colab, "Passagens")); S.adiantamentos.forEach(r => chk(r.colab, "Adiantamentos")); S.ferias.forEach(r => chk(r.colab, "Férias")); S.veiculos.forEach(r => chk(r.colab, "Veículos")); S.hospedagens.forEach(h => h.hospedes.forEach(i => chk(i, "Hospedagens")));
    falta.forEach(x => avisos.push("ID de colaborador sem cadastro · " + x));
    if (wb.Sheets._LOG) { const R = XLSX.utils.sheet_to_json(wb.Sheets._LOG, { header: 1, raw: false, defval: "" }); S.log = R.slice(1).filter(r => r[0]).map(r => { const e = { em: String(r[0]), por: String(r[1] || ""), mod: String(r[2] || ""), rid: String(r[3] || ""), acao: String(r[4] || ""), o: String(r[5] || "") }; if (r[6]) try { e.c = JSON.parse(r[6]); } catch (x) {} return e; }); }
    if (wb.Sheets._META) S.revs = XLSX.utils.sheet_to_json(wb.Sheets._META, { header: 1, raw: false, defval: "" }).slice(1).map(r => String(r[0] || "")).filter(Boolean);
    S.avisos = avisos; return S;
  }

  /* ---------- estado -> planilha (SheetJS, para o app) ---------- */
  const serial = v => { const [y, m, d] = v.split("-").map(Number); return (Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 864e5; };
  function gravar(XLSX, S, info) {
    const L = linhas(S), wb = XLSX.utils.book_new();
    const leia = [["BD_Equipe_CLI · banco de dados do app Equipe CLI"], [""], ["Gravado em", info && info.em || ""], ["Gravado por", info && info.por || ""], [""],
      ["Como usar"], ["Cada aba é uma tabela: cabeçalho na linha 1 e um registro por linha. Não renomeie abas nem colunas."], ["A coluna ID liga as abas. Para um colaborador novo, crie o ID (por exemplo m + matrícula) e use o mesmo ID nas outras abas."], ["Colunas Colaborador e Hóspedes são só para leitura: o app refaz pelo ID."], ["Datas em formato de data do Excel. Valores em reais."], ["A aba USUARIOS diz quem acessa o app, as telas liberadas (Sim/Não) e o que cada um pode fazer. A senha fica protegida: para alguém criar uma senha nova, apague a célula da senha dele e salve."], ["A aba Historico lista as edições feitas no app (quem, quando, campo, valor anterior e novo). É só para consulta: o app não lê essa aba."]];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(leia), "LEIA-ME");
    ORDEM.forEach(aba => { const t = L[aba]; const aoa = [t.cols.map(c => c[0])].concat(t.rows.map(r => r.map((v, i) => t.cols[i][2] === "d" && v ? serial(v) : v)));
      const ws = XLSX.utils.aoa_to_sheet(aoa);
      t.cols.forEach((c, j) => { if (c[2] !== "d" && c[2] !== "m") return; for (let i = 1; i < aoa.length; i++) { const cel = ws[XLSX.utils.encode_cell({ r: i, c: j })]; if (cel && cel.t === "n") cel.z = c[2] === "d" ? "dd/mm/yyyy" : '"R$" #,##0.00'; } }); ws["!cols"] = t.cols.map(c => ({ wch: c[3] || 12 })); ws["!autofilter"] = { ref: XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: Math.max(1, aoa.length - 1), c: t.cols.length - 1 } }) };
      XLSX.utils.book_append_sheet(wb, ws, aba); });
    const U = S.users && Object.keys(S.users).length ? S.users : null;
    if (U) { const aoa = [UCOLS].concat(Object.keys(U).sort().map(l => { const u = U[l]; return [l, u.nome || "", u.admin ? "Administrador" : "Usuário", u.ativo === false ? "Inativo" : "Ativo"].concat(TELAS.map(t => u.admin || (u.telas || []).includes(t[0]) ? "Sim" : "Não"), [u.admin || u.editar ? "Sim" : "Não", u.admin || u.importar ? "Sim" : "Não", u.hash ? u.salt + "$" + u.hash : "", u.alteradoEm ? String(u.alteradoEm).slice(0, 10) : ""]); }));
      const ws = XLSX.utils.aoa_to_sheet(aoa); ws["!cols"] = UCOLS.map((h, i) => ({ wch: i === UCOLS.length - 2 ? 30 : Math.max(10, h.length + 2) })); XLSX.utils.book_append_sheet(wb, ws, "USUARIOS"); }
    const H = info && info.historico;
    if (H && H.length) { const aoa = [["Data e hora", "Usuário", "Assunto", "Ação", "O que mudou", "Campo", "De", "Para"]].concat(H); const ws = XLSX.utils.aoa_to_sheet(aoa);
      ws["!cols"] = [16, 28, 14, 10, 46, 24, 24, 24].map(w => ({ wch: w })); ws["!autofilter"] = { ref: XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: aoa.length - 1, c: 7 } }) };
      XLSX.utils.book_append_sheet(wb, ws, "Historico"); }
    /* histórico em formato que o app lê de volta (aba oculta), para todos verem as edições de todos */
    const G = info && info.log;
    if (G && G.length) { const aoa = [["em", "por", "mod", "rid", "acao", "o", "c"]].concat(G.map(e => [e.em || "", e.por || "", e.mod || "", e.rid || "", e.acao || "", String(e.o || "").slice(0, 500), e.c && e.c.length ? JSON.stringify(e.c).slice(0, 30000) : ""]));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), "_LOG"); }
    /* códigos das últimas gravações: cada computador confere se a sua gravação continua na planilha */
    if (info && info.revs && info.revs.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["rev"]].concat(info.revs.map(r => [r]))), "_META");
    wb.Workbook = { Sheets: wb.SheetNames.map(n => ({ Hidden: n === "_LOG" || n === "_META" ? 1 : 0 })) };
    return XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }

  const api = { ABAS, ORDEM, TREIN, TELAS, linhas, ler, gravar };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.EquipeBD = api;
})(typeof self !== "undefined" ? self : this);
