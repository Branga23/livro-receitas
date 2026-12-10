import os
import re, sys
S = open('' + __import__('os').path.dirname(__import__('os').path.abspath(__file__)) + '/splitao.src.html', encoding='utf-8').read()
D = open('' + __import__('os').path.dirname(__import__('os').path.abspath(__file__)) + '/dutos.src.html', encoding='utf-8').read()
HERE = __import__('os').path.dirname(__import__('os').path.abspath(__file__))
rd = lambda f: open(HERE + '/' + f, encoding='utf-8').read()
MAT = rd('mat.js')
SELFJS = rd('self.js').replace('/*SELF_DATA*/{}', rd('self_data.json').strip(), 1)
CABJS = rd('cabos.js').replace('/*CABOS_DATA*/{}', rd('cabos_data.json').strip(), 1)
assert 'SELF_DATA' not in SELFJS and 'CABOS_DATA' not in CABJS
OUT = sys.argv[1]

def between(s, a, b, start=0):
    i = s.index(a, start) + len(a); j = s.index(b, i); return s[i:j]

# ---------------- CSS ----------------
def strip_comments(c): return re.sub(r'/\*.*?\*/', '', c, flags=re.S)

def prefix_css(css, pre):
    out = []; i = 0; n = len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0: break
        sel = css[i:j].strip()
        if sel.startswith('@media') or sel.startswith('@supports'):
            depth = 1; k = j + 1
            while depth:
                if css[k] == '{': depth += 1
                elif css[k] == '}': depth -= 1
                k += 1
            out.append(sel + '{' + prefix_css(css[j+1:k-1], pre) + '}')
            i = k; continue
        k = css.index('}', j)
        body = css[j+1:k]
        parts = []
        for s in sel.split(','):
            s = s.strip()
            if not s or s.startswith(':root') or s in ('html', 'body', '*'): continue
            s = re.sub(r'^(html|body)\b\s*', '', s)
            parts.append(pre + ' ' + s if s else pre)
        if parts: out.append(','.join(parts) + '{' + body + '}')
        i = k + 1
    return '\n'.join(out)

scss = strip_comments(between(S, '<style>', '</style>'))
scss = prefix_css(scss, ':is(#v-sel,#v-cabos,#v-mat)')

dcss = between(D, '<style>', '</style>')
dcss = re.sub(r'/\*.*?\*/', '', dcss, count=1, flags=re.S)
PAL = (':root{color-scheme:light dark;'
       '--bg:light-dark(#eef2f7,#0b1524);--card:light-dark(#fff,#122036);--ink:light-dark(#0b2545,#e6edf6);'
       '--mut:light-dark(#51627a,#9fb0c6);--line:light-dark(#d2dbe6,#24364f);--acc:light-dark(#1f5fbf,#6aa3ff);'
       '--acc-ink:light-dark(#fff,#0b1524);--navy:#0b2545;'
       '--ok:light-dark(#0f7a55,#4fd1a0);--warn:light-dark(#b25b00,#ffb257);--soft:light-dark(#f4f7fb,#0f1b2e)}')
dcss = re.sub(r':root\{color-scheme:light dark;[^}]*\}', PAL, dcss, count=1)
dcss = dcss.replace('button.acc{background:var(--acc);border-color:var(--acc);color:#fff}',
                    'button.acc{background:var(--acc);border-color:var(--acc);color:var(--acc-ink)}')
dcss = dcss.replace('dialog::backdrop{background:#06222e88}', 'dialog::backdrop{background:#0b254588}')
dcss = dcss.replace('#ff2e7e', '#1f5fbf')
# cabeçalho da marca e ajustes da aba de seleção
EXTRA = '''
/* COLOUR: padrão Clemar provisório — azul-marinho #0b2545, cinza-azulado, destaque azul #1f5fbf (trocar aqui pelos códigos oficiais) */
/* ---- estrutura: menu lateral + conteúdo ---- */
.shell{display:grid;grid-template-columns:252px minmax(0,1fr);min-height:100vh}
.side{position:sticky;top:0;height:100vh;overflow-y:auto;background:var(--navy);color:#fff;display:flex;flex-direction:column;padding:20px 12px 16px;z-index:30}
.sbrand{padding:0 10px 14px;border-bottom:1px solid rgba(255,255,255,.12);margin-bottom:6px}
.sbrand .co{font:600 11px/1 Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#8ea3bd;margin-bottom:6px}
.sbrand b{font:700 20px/1.15 "Space Grotesk",Inter,sans-serif;display:block}
.side nav.tabs{position:static;display:flex;flex-direction:column;gap:2px;padding:0;background:none;overflow:visible;z-index:auto}
.side nav.tabs button{display:flex;gap:11px;align-items:center;width:100%;min-height:42px;padding:0 12px;border:0;border-radius:9px;background:transparent;color:#c9d6e6;text-align:left;font-weight:500;font-size:15px}
.side nav.tabs button svg{width:18px;height:18px;flex:none;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;opacity:.85}
.side nav.tabs button:hover{background:rgba(255,255,255,.07);color:#fff}
.side nav.tabs button.on{background:rgba(255,255,255,.12);color:#fff;box-shadow:inset 3px 0 0 #6aa3ff}
.side .grp{font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#8ea3bd;padding:16px 12px 6px}
.side .sfoot{margin-top:auto;padding:14px 4px 0;border-top:1px solid rgba(255,255,255,.12)}
.side .sfoot button{width:100%;background:rgba(255,255,255,.08);color:#fff;border-color:rgba(255,255,255,.2)}
.side .sfoot button:hover{border-color:#fff}
.main{min-width:0;container-type:inline-size;container-name:main}
.main>.wrap{max-width:1320px;padding:0 clamp(14px,2.6vw,36px)}
.top{display:flex;align-items:center;gap:12px;padding:22px 0 12px}
.top h1{font-size:clamp(24px,3vw,34px)}
.top .crumb{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--mut);font-weight:600}
#menuBtn{display:none;flex:none;width:44px;padding:0;font-size:20px}
.scrim{display:none}
@media(max-width:900px){
  .shell{grid-template-columns:minmax(0,1fr)}
  .side{position:fixed;left:0;top:0;bottom:0;height:auto;width:min(290px,86vw);transform:translateX(-102%);transition:transform .22s ease;box-shadow:0 0 40px #0006}
  body.nav-open .side{transform:none}
  body.nav-open .scrim{display:block;position:fixed;inset:0;background:#0b254566;z-index:25}
  #menuBtn{display:inline-grid;place-items:center}
  .top{position:sticky;top:0;z-index:20;background:var(--bg);padding:10px 0;border-bottom:1px solid var(--line);margin-bottom:10px}
  .top h1{font-size:21px}
}
/* telas: quebras pela largura útil do conteúdo (não da janela) */
@container main (max-width:760px){#v-sel .grid{grid-template-columns:minmax(0,1fr)!important}#v-sel aside .sticky{position:static}}
#v-sel .fields{align-items:start}
#v-sel .f label{min-height:2.7em;display:flex!important;align-items:flex-end;line-height:1.3}
#v-sel .pick .big{overflow-wrap:anywhere}
#v-sel .sumbox{grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr))!important}
@container main (max-width:760px){.hero,.ler{grid-template-columns:minmax(0,1fr)}.drop{min-height:220px}}
@container main (max-width:560px){#v-sel .sumbox{grid-template-columns:minmax(0,1fr)!important}#v-sel .fields{grid-template-columns:minmax(0,1fr)!important}#v-sel .f label{min-height:0}#v-sel .card,.card{padding:14px}.qhero,.two{grid-template-columns:minmax(0,1fr)}}
@media print{.side,.scrim,.top{display:none!important}.shell{display:block}}
#v-sel{--cobalt:light-dark(#0b2545,#2f6fd6);--accent:var(--acc);--zone:var(--soft);--muted:var(--mut);
  --okbg:light-dark(#e7f6ec,#0f2a1b);--bad:light-dark(#b42318,#f87171);--badbg:light-dark(#fdecea,#2c1414);--warnbg:light-dark(#fff6df,#2b2210);
  --inv:light-dark(#5b3fa8,#b9a2ff);--invbg:light-dark(#f1edfb,#1f1938);font-size:15px;padding-top:6px}
#v-sel button{min-height:0}
#v-sel .drop{min-height:0;display:flex;place-items:normal;text-align:left;cursor:default}
#v-sel .in input,#v-sel .in select{min-height:0;border:0;border-radius:0;background:transparent}
#v-sel label{color:var(--ink)}
#v-sel .seltools{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
#v-sel .btn.primary{color:#fff}
'''
EXTRA = EXTRA.replace('#v-sel', ':is(#v-sel,#v-cabos,#v-mat)')
EXTRA += '#v-cabos .cab .fields{grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr))!important}#v-cabos .cab{margin-top:14px}#v-cabos tr.bad td{background:var(--warnbg)}#matEmpty{display:none}#matSec.hide+#matEmpty{display:block}#matSec{margin-top:0!important}#v-mat .report{margin-top:8px}#v-sel .nextc .seltools{margin:10px 0 0}#v-sel .hide,#v-cabos .hide,#v-mat .hide{display:none!important}'
CSS = dcss + EXTRA + '\n/* ---- seleção de splitão (escopo #v-sel) ---- */\n' + scss

# ---------------- HTML ----------------
smain = between(S, '<main class="wrap">', '</main>')
smain = smain.replace('id="drop"', 'id="impDrop"')
smain = smain.replace('<span class="hint">Perda de carga dos dutos, grelhas e difusores</span>',
  '<span class="hint">Perda de carga dos dutos, grelhas e difusores · <button type="button" class="linkbtn" id="pedFromDuct">usar a perda de carga calculada na aba Dutos</button></span>')
MATHTML = '''
<section id="matSec" class="card hide" style="margin-top:20px">
  <div class="calc-h"><h2 style="margin:0;font-size:21px">Material para a instalação</h2><span id="matWho" class="pill fx"></span></div>
  <p class="lead" id="matLead"></p>
  <div class="fields" id="matForm">
    <div class="f"><label for="m_dist">Distância evaporadora → condensadora</label><div class="in"><input id="m_dist" inputmode="decimal"><span class="u">m</span></div><span class="hint">Trajeto horizontal da tubulação</span></div>
    <div class="f"><label for="m_desn">Desnível</label><div class="in"><input id="m_desn" inputmode="decimal"><span class="u">m</span></div><span class="hint">+ condensadora acima · − abaixo da evaporadora</span></div>
    <div class="f"><label for="m_volt">Tensão de alimentação</label><div class="in"><select id="m_volt"><option value="220">220 V trifásico</option><option value="380">380 V trifásico</option><option value="440">440 V trifásico</option></select></div></div>
    <div class="f"><label for="m_quadro">Distância até o quadro elétrico</label><div class="in"><input id="m_quadro" inputmode="decimal"><span class="u">m</span></div><span class="hint">Instalação, temperatura e isolação: padrões da aba Dimensionar cabos</span></div>
    <div class="f"><label for="m_dreno">Comprimento do dreno</label><div class="in"><input id="m_dreno" inputmode="decimal"><span class="u">m</span></div></div>
    <div class="f"><label for="m_perda">Perdas e sobras</label><div class="in"><input id="m_perda" inputmode="decimal"><span class="u">%</span></div></div>
    <div class="f"><label for="m_dia">Diâmetros da linha</label><div class="in"><select id="m_dia"><option value="rec">Recomendados (manual)</option><option value="min">Mínimos (manual)</option></select></div><span class="hint">Tabela do manual por faixa de CME</span></div>
    <div class="f"><label for="m_tem">Têmpera do cobre</label><div class="in"><select id="m_tem"><option value="dura">Dura / meio-dura (barras)</option><option value="mole">Mole (rolos)</option></select></div><span class="hint">Define a parede pela tabela do manual</span></div>
    <div class="f"><label for="m_ps">Parede do tubo – sucção</label><div class="in"><select id="m_ps"><option value="auto">Pela tabela do manual</option><option value="0.70">0,70 mm</option><option value="0.79">0,79 mm (1/32")</option><option value="1.00">1,00 mm</option><option value="1.14">1,14 mm</option><option value="1.27">1,27 mm (0,050")</option><option value="1.40">1,40 mm</option><option value="1.59">1,59 mm (1/16")</option><option value="1.77">1,77 mm</option></select></div></div>
    <div class="f"><label for="m_pl">Parede do tubo – líquido</label><div class="in"><select id="m_pl"><option value="auto">Pela tabela do manual</option><option value="0.70">0,70 mm</option><option value="0.79">0,79 mm (1/32")</option><option value="1.00">1,00 mm</option><option value="1.14">1,14 mm</option><option value="1.27">1,27 mm (0,050")</option></select></div></div>
  </div>
  <div class="zone" id="matSum"></div>
  <div class="tw" style="margin-top:12px"><table id="matTab"></table></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn" id="matCopy">Copiar tabela p/ Excel</button><button type="button" class="btn" id="matCabos">Dimensionar cabos →</button><button type="button" class="btn primary" id="matDuct">Dimensionar os dutos com a vazão desta máquina →</button></div>
  <details><summary>De onde vêm os números</summary>
    <ul style="margin:8px 0 0;padding-left:18px;font-size:13.5px;color:var(--muted)">
      <li><b>Diâmetros (splitão):</b> tabela do manual 38EX/38EV (catálogo 40DX) e 38EXD, pelo comprimento equivalente CME = CML + nº de conexões × 0,3 m, em 5 faixas (até 84 m). 10 TR usa a coluna de 10 TR; 15 a 30 TR a de 15/20 TR. Condensadora abaixo da evaporadora: líquido 5/8" em todas as faixas. O app avisa se o desnível passa do máximo do manual.</li>
      <li><b>Parede:</b> tabela do manual por têmpera (mole ou meio-dura/dura): 1/2" 0,70 · 5/8" 0,79 · 1 1/8" 1,14/1,00 · 1 3/8" 1,27/1,14 · 1 5/8" 1,59/1,27 · 1 7/8" 1,77/1,40 mm. Peso = π × (D − e) × e × 8,94 kg/dm³.</li>
      <li><b>Refrigerante:</b> CF = (CI − CC) + CA, com CA = (CL − 7) × (kg/m do líquido + kg/m da sucção). 25 e 30 TR usam os dados do 38EXD (o manual não traz o 38EX25/30 nessa tabela).</li>
      <li><b>Óleo:</b> acima de 30 m de linha, por circuito: 38EX10 22,5 · 38EX15 25 · 38EV10 45 · 38EV15 50 ml/m (PVE); 38EX20 e 38EXD 6 ml/m (POE).</li>
      <li><b>Elétrica:</b> corrente máxima de cada condensadora (compressor + ventilador) e corrente do motor da evaporadora pelos catálogos; onde falta 440 V, estima-se pela de 380 V × 380/440 (marcado como estimado). Motor: cabo para 1,25 × In. Cabos, terra e disjuntor pelo mesmo cálculo da aba <b>Dimensionar cabos</b> (planilha NBR 5410).</li>
      <li><b>Self:</b> 40BZ — linhas de líquido e descarga por circuito (5 ou 7,5 TR), até 15 m e de 15 a 30 m, ascendente ou não, e carga das linhas + condensador 9CK; 40BR — V.A.C = C.T.R × 0,182 ÷ 1000 e tubo de água por velocidade ≤ 1,8 m/s; corrente máxima do catálogo (380 V = 220 V ÷ 1,73; 440 V = ÷ 2).</li>
      <li><b>Dreno:</b> PVC 32 mm até 20 TR e 40 mm acima, com sifão e caimento mínimo de 1%.</li>
    </ul>
  </details>
</section>
'''
NEXT = '<section class="card nextc" id="nextCard" style="margin-top:20px"><div class="calc-h"><h2 style="margin:0;font-size:21px">Próximos passos com esta máquina</h2></div><p class="lead" style="margin:0">A máquina usada é a do 3D e do cálculo (troque em “ver 3D e cálculo”).</p><div class="seltools"><button type="button" class="btn primary" data-go="mat">Material e quantitativos →</button><button type="button" class="btn" id="nextCabos">Dimensionar cabos →</button><button type="button" class="btn" data-go="rel">Relatório completo →</button></div></section>'
smain = smain.replace('<section id="calcSec"', NEXT + '\n<section id="calcSec"', 1)
MATSEC = ('<section id="v-mat" hidden>\n<section class="card" id="matProjCard"><div class="calc-h" style="flex-wrap:wrap;gap:8px"><h2 style="margin:0;font-size:21px">Lido do projeto</h2><span style="flex:1"></span><button type="button" class="btn" data-go="ler">Ler projeto →</button><button type="button" class="btn" id="projCab">Conferir cabos lidos (NBR 5410) →</button></div><div id="matProj"></div></section>\n<h2 class="sec" style="margin-top:28px">Máquina</h2>\n' + MATHTML.replace('style="margin-top:20px"','',1) +
  '<div class="card" id="matEmpty"><h2 style="margin:0 0 6px;font-size:21px">Material para a instalação</h2><p class="lead" style="margin:0">Nenhuma máquina selecionada ainda. Preencha a carga e as condições na aba <b>Seleção da máquina</b> — a lista de material aparece aqui.</p><div class="seltools" style="margin-top:10px"><button type="button" class="btn primary" data-go="sel">Ir para a seleção →</button></div></div>\n'
  '<h2 class="sec" style="margin-top:28px">Dutos</h2>__QUANT__'
  '<h2 class="sec" style="margin-top:28px">Elétrica</h2><section class="card"><div class="calc-h"><h2 style="margin:0;font-size:21px">Cabos e disjuntores</h2><button type="button" class="btn" data-go="cabos">Abrir Dimensionar cabos →</button></div><div id="matCab"></div></section>\n</section>\n')

tools = between(S, '<div class="tools">', '</div>')
tools = re.sub(r'\s*<button class="btn" id="btnTheme"[^>]*>.*?</button>', '', tools)
CABHTML = '''<section id="v-cabos" hidden>
<div class="card"><div class="calc-h"><h2 style="margin:0;font-size:21px">Padrões do projeto</h2></div><p class="lead">Valores usados em circuitos novos e na lista de material da seleção. Lógica da planilha “Dimensionamento de cabos padrão” (NBR 5410): capacidade de condução corrigida pela temperatura (FCT) e pelo agrupamento (FCA), queda de tensão e seção mínima — vale a maior. O app também confere a proteção: corrente ≤ disjuntor ≤ Iz.</p><div class="fields" id="cabPad"></div></div>
<div class="seltools" style="margin-top:16px"><button type="button" class="btn primary" id="cabAdd">+ Circuito</button><button type="button" class="btn" id="cabImport">Importar circuitos da seleção</button><button type="button" class="btn" id="cabSample">Exemplo da planilha</button><button type="button" class="btn" id="cabClear">Limpar</button></div>
<div id="cabList"></div>
<div class="card" style="margin-top:16px"><div class="calc-h"><h2 style="margin:0;font-size:21px">Resumo dos circuitos</h2></div><div class="tw"><table id="cabSum"></table></div><div class="zone" id="cabTot" style="margin-top:10px"></div><div style="margin-top:12px"><button type="button" class="btn" id="cabCopy">Copiar tabela p/ Excel</button></div>
<details><summary>Como o cálculo é feito</summary><ul style="margin:8px 0 0;padding-left:18px;font-size:13.5px;color:var(--muted)">
<li><b>Corrente:</b> trifásico I = kVA ÷ (V × √3) × 1000; 2 condutores I = kVA ÷ V × 1000; CC I = kW × 1000 ÷ V. Ou informe a corrente direto.</li>
<li><b>FCT:</b> tabela de temperatura por isolação (XLPE usa a de EPR), coluna de solo no método D; temperatura intermediária usa a linha acima (a favor da segurança).</li>
<li><b>FCA:</b> nº de circuitos = condutores agrupados ÷ condutores carregados (arredondado), na forma de agrupamento escolhida.</li>
<li><b>Seção:</b> a maior entre capacidade (I ÷ (FCT × FCA) por condutor), queda de tensão (Z = I × L × √3 ÷ (56 × T × V × ΔV%) no trifásico; 2 × I × L ÷ (…) com 2 condutores ou em CC; alumínio usa 34) e a mínima de 2,5 mm² (16 mm² em alumínio), como na planilha.</li>
<li><b>Proteção:</b> disjuntor = o informado ou o menor padrão ≥ corrente; se passar da Iz corrigida, a seção sobe até ficar protegida.</li>
<li><b>Neutro</b> igual à fase (como na planilha); <b>terra</b> pela tabela de seção mínima do condutor de proteção.</li>
<li>Na aba CC da planilha a seção final não considerava a capacidade de condução; aqui ela entra também.</li>
</ul></details></div>
</section>
'''
SEL = '<section id="v-sel">\n<div class="seltools">' + tools.strip() + '</div>\n' + smain + '\n</section>\n'

dbody = D[D.index('<body>') + 6: D.index('<script>')]
dbody = re.sub(r'<header>.*?</header>', '', dbody, count=1, flags=re.S).replace('#ff2e7e', '#1f5fbf')
IC = {
 'sel':'<path d="M3 7h18v10H3z"/><path d="M7 11h4M15 10v4M13 12h4"/>',
 'ler':'<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>',
 'projeto':'<path d="M3 12h7v6h11M10 12V6h8"/>',
 'quant':'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 'dim':'<path d="M3 21 21 3M7 21l-4-4M21 7l-4-4M10 10l4 4"/>',
 'tools':'<path d="M14 7a4 4 0 0 0-5 5l-6 6 3 3 6-6a4 4 0 0 0 5-5l-3 3-3-3z"/>',
 'rel':'<path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
 'ref':'<path d="M4 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4zM20 4h-6"/><path d="M20 4v15h-6"/>',
 'cabos':'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 'mat':'<path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10"/>'}
TT = {'sel':'Seleção da máquina','ler':'Ler projeto','projeto':'Projeto (trechos)','quant':'Quantitativos','dim':'Dimensionar duto','tools':'Ferramentas','rel':'Relatório','ref':'Referência','cabos':'Dimensionar cabos','mat':'Material e quantitativos'}
nav_m = re.search(r'<nav class="tabs" id="tabs">.*?</nav>', dbody, flags=re.S)
dbody = dbody[:nav_m.start()] + dbody[nav_m.end():]
def nb(k, g=''): return f'<button data-t="{k}" data-g="{g}" data-title="{TT[k]}"><svg viewBox="0 0 24 24" aria-hidden="true">{IC[k]}</svg><span>{TT[k]}</span></button>'
NAV = ('<nav class="tabs" id="tabs" aria-label="Menu">\n<div class="grp">Ar-condicionado</div>' + nb('sel','Ar-condicionado') +
       '<div class="grp">Dutos</div>' + ''.join(nb(k,'Dutos') for k in ['projeto','dim','tools','ref']) + '<div class="grp">Elétrica</div>' + nb('cabos','Elétrica') +
       '<div class="grp">Obra</div>' + nb('ler','Obra') + nb('mat','Obra') + nb('rel','Obra') + '</nav>')
SIDEBAR = ('<aside class="side" id="side">\n<div class="sbrand"><div class="co">Clemar Engenharia</div><b>Splitão e dutos</b></div>\n' + NAV +
           '\n<div class="sfoot"><button id="btnTheme" type="button" aria-label="Alternar tema claro/escuro">◐ Tema claro/escuro</button></div>\n</aside>\n<div class="scrim" id="scrim"></div>\n')
TOP = '<header class="top"><button id="menuBtn" type="button" aria-label="Abrir menu" aria-controls="side">☰</button><div><div class="crumb" id="pageCrumb">Ar-condicionado</div><h1 id="pageTitle">Seleção da máquina</h1></div></header>\n'
# conteúdo: .wrap até o fim do </div> que fecha antes dos dialogs
wi = dbody.index('<div class="wrap">'); we = dbody.index('</footer>') + len('</footer>')
we = dbody.index('</div>', we) + len('</div>')
inner = dbody[wi:we].replace('<div class="wrap">', '<div class="wrap">\n' + TOP, 1)
dbody = dbody[:wi] + '<div class="shell">\n' + SIDEBAR + '<div class="main">\n' + inner + '\n</div>\n</div>\n' + dbody[we:]
dbody = dbody.replace('<!-- LER PROJETO -->', SEL + CABHTML + MATSEC + '\n<!-- LER PROJETO -->', 1)
dbody = dbody.replace('<footer>', '<footer>Seleção de splitão: método da planilha “Interpolação – Correção de Calor”, tabelas do catálogo Carrier Ecosplit. Dutos: ', 1)
HEADER = ''


# ---------------- JS ----------------
sjs = between(S, '<script>', '</script>')
sjs = sjs.replace("$('drop')", "$('impDrop')")
assert "$('impDrop')" in sjs
sjs = sjs.replace('  renderCalc(sel,inp);\n}', '  renderCalc(sel,inp);\n  renderMat(sel,inp);\n}', 1)
assert 'renderMat(sel,inp)' in sjs
sjs = sjs.replace("$('resultsSec').classList.add('hide');", "$('resultsSec').classList.add('hide');if($('matSec'))$('matSec').classList.add('hide');", 1)
sjs = sjs.replace('/* ======== Eventos ======== */', SELFJS + MAT + '\n/* ======== Eventos ======== */\nselfInit();matInit();', 1)
sjs = sjs.replace("localStorage.getItem('selecaoSplitao.theme')", "localStorage.getItem('selecaoSplitao.theme')", 1)
sjs = '(()=>{' + sjs.strip()[1:-1] + '})();'   # bloco { } -> IIFE

djs = between(D, '<script>', '</script>')
djs = djs.replace("const TABS=['ler','projeto','quant','dim','tools','rel','ref'];", "const TABS=['sel','ler','projeto','quant','dim','tools','rel','ref','cabos','mat'];", 1)
assert "'cabos','mat']" in djs
djs = djs.replace("if(!TABS.includes(t))t='ler';", "if(!TABS.includes(t))t='sel';", 1)
djs = djs.replace("#ff2e7e", "#1f5fbf").replace("'#c2255c'", "'#5c677d'")
djs = djs.replace('document.querySelectorAll(\'input[type=number]\')', 'document.querySelectorAll(\'input[type=number]:not(#v-sel input):not(#v-cabos input):not(#matSec input)\')')
BRIDGE = '''
window.CLEMAR=Object.assign(window.CLEMAR||{},{
  go:t=>go(t),
  dimFlow:q=>{$('#d-q').value=String(Math.round(q));go('dim');scrollTo({top:0,behavior:'smooth'})},
  duct:()=>{try{const q=quant();return{q:q.qfan,pa:q.pfan}}catch(e){return null}}
});
'''
djs = djs.replace('syncGlobals();render();showTab(location.hash.slice(1));capInit();', BRIDGE + 'syncGlobals();render();showTab(location.hash.slice(1));capInit();', 1)
assert 'CLEMAR' in djs
# ---- relatório geral (aba própria, fora de Dutos) ----
def drep(a, b):
    global djs
    assert djs.count(a) == 1, a
    djs = djs.replace(a, b)
drep('function reportBody(){', 'function reportDuct(){')
drep("if(t==='rel')report();", "if(t==='rel')report();")
drep("+'_perda_de_carga.'+ext", "+'_relatorio.'+ext")
drep("<title>${esc(P.name)} – Perda de carga</title>", "<title>${esc(P.name)} – Relatório</title>")
drep(".report td:nth-child(2),.report th:nth-child(2){text-align:left}`;",
     ".report td:nth-child(2),.report th:nth-child(2){text-align:left}.report h2.part{font-size:18px;background:#0b2545;color:#fff;padding:7px 12px;border:0;border-radius:6px;margin:30px 0 10px}.report h3{font-size:14px;margin:16px 0 6px;color:#0b2545}.report .sub{color:#4a6773;font-size:12px}.report ul{margin:6px 0;padding-left:18px}`;")
GEN = r'''
function splitDuct(){const h=reportDuct(),k='<h2>Quantitativos</h2>',i=h.indexOf(k);if(i<0)return{main:h,q:''};const j=h.indexOf('</table></div>',i)+14;return{main:h.slice(0,i)+h.slice(j),q:h.slice(i+k.length,j)};}
function reportBody(){
  const rp=P.rep||{},d=new Date().toLocaleDateString('pt-BR'),C=window.CLEMAR||{};
  const D=splitDuct(),S=C.reportSel?C.reportSel():{sel:'',mat:'',cab:'',who:''};
  const hasDuct=P.secs&&P.secs.length;
  return `<h1>Relatório do projeto</h1>
  <div class="meta">${rp.obra?`<span>Cliente/obra: <b>${esc(rp.obra)}</b></span>`:''}${rp.sis?`<span>Sistema: <b>${esc(rp.sis)}</b></span>`:''}${rp.resp?`<span>Responsável: <b>${esc(rp.resp)}</b></span>`:''}<span>Data: <b>${d}</b></span>${S.who?`<span>Máquina: <b>${esc(S.who)}</b></span>`:''}<span>Rede de dutos: <b>${esc(P.name||'—')}</b></span></div>
  <h2 class="part">1. Seleção da máquina</h2>${S.sel}
  <h2 class="part">2. Dutos – perda de carga</h2>${hasDuct?D.main.replace(/^\s*<h1>[^<]*<\/h1>/,''):'<p class="note">Nenhuma rede de dutos montada (abas Ler projeto / Projeto).</p>'}
  <h2 class="part">3. Dimensionamento de cabos</h2>${S.cab}
  <h2 class="part">4. Quantitativos</h2><h3>Material para a instalação da máquina</h3>${S.mat}<h3>Dutos</h3>${hasDuct&&D.q?D.q:'<p class="note">Sem rede de dutos.</p>'}<h3>Elétrica</h3>${S.ele||''}${S.proj?'<h3>Lido do projeto (pranchas)</h3>'+S.proj:''}`;
}
function matDuctQ(){const el=document.getElementById('matDuctQ');if(!el)return;const D=splitDuct();el.innerHTML=P.secs&&P.secs.length&&D.q?`<div class="report" style="padding:16px;margin:0">${D.q}</div>`:'<p class="lead">Nenhuma rede de dutos montada ainda.</p>';}
'''
drep('function report(){', GEN + 'function report(){')
drep("window.CLEMAR=Object.assign(window.CLEMAR||{},{", "window.CLEMAR=Object.assign(window.CLEMAR||{},{\n  ductQuant:()=>matDuctQ(),")
import re as _re
_m=_re.search(r'<section id="v-quant" hidden>(.*?)</section>', dbody, flags=_re.S)
dbody=dbody[:_m.start()]+dbody[_m.end():]
dbody=dbody.replace('__QUANT__', '<div id="matQuant">'+_m.group(1)+'</div>',1)
assert '__QUANT__' not in dbody
drep("if(!$('#v-quant').hidden)renderQuant();","if(!$('#v-mat').hidden)renderQuant();")
drep("function showTab(t){if(!TABS.includes(t))t='sel';","function showTab(t){if(t==='quant')t='mat';if(!TABS.includes(t))t='sel';if(t==='mat'){renderQuant();if(window.CABOS&&CABOS.matCab)CABOS.matCab();}")
drep("if(t==='quant')renderQuant()","")
def bod(a, b):
    global dbody
    assert dbody.count(a) == 1, a
    dbody = dbody.replace(a, b)
bod('<h2>Baixar relatório</h2>', '<h2>Relatório completo</h2><p class="hint" style="margin-top:-4px">Reúne a seleção da máquina, a perda de carga dos dutos, o dimensionamento de cabos e os quantitativos (material da instalação + dutos). Os dados vêm das outras abas.</p>')
bod('<button id="dl-csv">Baixar planilha (.csv)</button>', '<button id="dl-csv">Baixar planilha de dutos (.csv)</button>')
bod('<button id="dl-json">Baixar projeto (.json)</button>', '<button id="dl-json">Baixar projeto de dutos (.json)</button>')

# ---- leitura do projeto completo: dutos + frigorífica + dreno + elétrica + equipamentos + lista de material ----
bod('<li>Solte uma ou mais pranchas do sistema de dutos.</li>', '<li>Solte as pranchas do projeto: dutos, frigorífica (cobre), dreno, elétrica e legendas/listas de material.</li>')
bod('<li>O Claude lê vazões, medidas, comprimentos, conexões e terminais.</li>', '<li>O Claude lê os dutos (vazões, medidas, conexões, terminais), as linhas de cobre, o dreno, os cabos e eletrodutos, os equipamentos e a lista de material da prancha.</li>')
bod('<li>O app calcula a perda de carga e os quantitativos.</li>', '<li>O app calcula a perda de carga e leva tudo para <b>Material e quantitativos</b> (cobre, fio, eletroduto, dreno e demais itens).</li>')
bod('<div id="rv-pend"></div>', '<div id="rv-extra"></div><div id="rv-pend"></div>')
bod('placeholder="Ex.: ler só o sistema de insuflamento da AHU-01; escala 1:50"', 'placeholder="Ex.: ler só o pavimento 3; escala 1:50; cabos em eletroduto de PVC"')
drep("Leia o projeto de dutos de ar enviado (pranchas, plantas, cortes, legendas, tabelas, memoriais) e extraia os dados para cálculo de perda de carga e levantamento de quantitativos.",
     "Leia o projeto de ar-condicionado enviado (pranchas, plantas, cortes, isométricos, diagramas unifilares, legendas, tabelas, listas de material, memoriais) e extraia TUDO o que for necessário para o cálculo de perda de carga dos dutos e para o levantamento completo de material da obra: dutos, tubulação frigorífica de cobre, dreno, elétrica (cabos, eletrodutos, disjuntores), equipamentos e demais itens.")
drep("- Não invente: valor que não aparece",
     """- Tubulação frigorífica (cobre): em "frigorifica", um item por trecho de linha com mesmo diâmetro: circuito/equipamento atendido, linha (succao | liquido | descarga | gas | outro), diâmetro em polegadas como aparece ("1 5/8\\""), comprimento em m (cotas, isométrico ou escala), espessura de isolamento em mm se indicada. Conte curvas, sifões e conexões quando desenhados.
- Dreno: em "dreno", trechos por diâmetro (mm ou polegada, como aparece) e material, com comprimento.
- Elétrica: em "eletrica", um item por circuito/alimentador (diagramas unifilares, quadros de carga, plantas): identificação, de, para, tensão, potência ou corrente se houver, quantidade e seção dos condutores de fase, neutro e terra (ex.: 3#10(10)T10 = 3 fases 10 mm², neutro 10 mm², terra 10 mm²), comprimento em m, disjuntor em A, eletroduto. Em "eletrodutos", trechos por tipo e diâmetro com comprimento.
- Equipamentos: em "equipamentos", todos (evaporadoras, condensadoras, self, wall mounted, AHU, fancoil, ventiladores, exaustores), com tag, modelo, capacidade e quantidade.
- Lista de material: em "itens", tudo que estiver em tabelas/legendas de material da prancha ou que você contar no desenho e não couber nas listas acima (suportes, válvulas, registros, dampers, isolamento, abraçadeiras, caixas de passagem, etc.), com descrição, unidade e quantidade e se foi "lido" (tabela da prancha) ou "contado" (no desenho).
- Se o projeto não tiver alguma dessas disciplinas, devolva a lista vazia.
- Não invente: valor que não aparece""")
drep('"equipamentos":[{"tag":"","descricao":"","vazao_m3h":null,"pressao_Pa":null}],',
     '"equipamentos":[{"tag":"","descricao":"","modelo":"","capacidade":"","vazao_m3h":null,"pressao_Pa":null,"qtd":1}],\n"frigorifica":[{"circuito":"","equipamento":"","linha":"succao|liquido|descarga|gas|outro","diametro":"","comprimento_m":null,"isolamento_mm":null,"curvas":null,"origem":"lido|estimado"}],\n"dreno":[{"diametro":"","material":"","comprimento_m":null}],\n"eletrica":[{"circuito":"","de":"","para":"","tensao_V":null,"potencia_kVA":null,"corrente_A":null,"fases_qtd":3,"fase_mm2":null,"neutro_qtd":0,"neutro_mm2":null,"terra_qtd":1,"terra_mm2":null,"comprimento_m":null,"disjuntor_A":null,"eletroduto":"","origem":"lido|estimado"}],\n"eletrodutos":[{"tipo":"","diametro":"","comprimento_m":null}],\n"itens":[{"descricao":"","unidade":"un","qtd":0,"origem":"lido|contado"}],')
drep("  ['terminais','equipamentos'].forEach(k=>r[k]=Array.isArray(r[k])?r[k].filter(Boolean):[]);",
     "  ['terminais','equipamentos','frigorifica','dreno','eletrica','eletrodutos','itens'].forEach(k=>r[k]=Array.isArray(r[k])?r[k].filter(x=>x&&typeof x==='object'):[]);")
drep("...(miss?[[`${miss} sem medida`,'w']]:[]),", "...(miss?[[`${miss} sem medida`,'w']]:[]),...[['frigorifica','linhas de cobre'],['eletrica','circuitos elétricos'],['eletrodutos','eletrodutos'],['dreno','trechos de dreno'],['equipamentos','equipamentos'],['itens','itens de material']].filter(([k])=>(r[k]||[]).length).map(([k,l])=>[`${r[k].length} ${l}`,'g']),")
drep("  $('#rv-pend').innerHTML=pd.length?", "  rvExtra(r);\n  $('#rv-pend').innerHTML=pd.length?")
RVX = r'''
const XCOLS={frigorifica:['Tubulação frigorífica (cobre)',[['circuito','Circuito'],['equipamento','Equipamento'],['linha','Linha'],['diametro','Diâmetro'],['comprimento_m','L m'],['isolamento_mm','Isol. mm'],['curvas','Curvas'],['origem','Origem']]],
  dreno:['Dreno',[['diametro','Diâmetro'],['material','Material'],['comprimento_m','L m']]],
  eletrica:['Circuitos elétricos',[['circuito','Circuito'],['de','De'],['para','Para'],['tensao_V','V'],['potencia_kVA','kVA'],['corrente_A','A'],['fases_qtd','Fases'],['fase_mm2','Fase mm²'],['neutro_qtd','N'],['neutro_mm2','N mm²'],['terra_qtd','T'],['terra_mm2','T mm²'],['comprimento_m','L m'],['disjuntor_A','Disj. A'],['eletroduto','Eletroduto']]],
  eletrodutos:['Eletrodutos',[['tipo','Tipo'],['diametro','Diâmetro'],['comprimento_m','L m']]],
  equipamentos:['Equipamentos',[['tag','Tag'],['descricao','Descrição'],['modelo','Modelo'],['capacidade','Capacidade'],['qtd','Qtd']]],
  itens:['Outros itens / lista de material',[['descricao','Descrição'],['unidade','Un.'],['qtd','Qtd'],['origem','Origem']]]};
function rvExtra(r){const el=$('#rv-extra');if(!el)return;
  el.innerHTML=Object.entries(XCOLS).filter(([k])=>(r[k]||[]).length).map(([k,[t,cols]])=>`<details open style="margin-top:12px"><summary style="font-weight:600;cursor:pointer;min-height:32px">${t} (${r[k].length})</summary><div class="scroll"><table class="rvt" data-x="${k}"><thead><tr>${cols.map(c=>`<th>${c[1]}</th>`).join('')}<th></th></tr></thead><tbody>${r[k].map((x,i)=>`<tr data-i="${i}">${cols.map(([ck])=>`<td><input data-xk="${ck}" value="${esc(x[ck]??'')}" style="min-width:${/descr|equip|circuito|de$|para/.test(ck)?120:64}px"></td>`).join('')}<td><button class="sm ghost" data-xdel="${i}" aria-label="Remover">✕</button></td></tr>`).join('')}</tbody></table></div></details>`).join('')+
    (Object.keys(XCOLS).some(k=>(r[k]||[]).length)?'<p class="hint">Estes itens vão para <b>Material e quantitativos</b> ao importar. Os circuitos elétricos podem ser conferidos pela NBR 5410 na aba Dimensionar cabos.</p>':'');}
$('#rv-extra').addEventListener('input',e=>{const el=e.target,k=el.dataset.xk;if(!k)return;const tb=el.closest('table'),row=IMP[tb.dataset.x][+el.closest('tr').dataset.i];const v=el.value;row[k]=/^-?\d+([.,]\d+)?$/.test(v.trim())?num(v):v;});
$('#rv-extra').addEventListener('click',e=>{const b=e.target.closest('[data-xdel]');if(!b)return;IMP[b.closest('table').dataset.x].splice(+b.dataset.xdel,1);renderReview();});
const xCount=r=>['frigorifica','dreno','eletrica','eletrodutos','itens','equipamentos'].reduce((a,k)=>a+((r&&r[k])||[]).length,0);
'''
drep("const hasDims=t=>", RVX + "const hasDims=t=>")
drep("  if(!IMP||!IMP.trechos.length){toast('Nenhum trecho para importar');return}\n  snap();const secs=toSecs(),r=IMP,p=r.projeto;",
     "  if(!IMP||(!IMP.trechos.length&&!xCount(IMP))){toast('Nada para importar');return}\n  const r=IMP,p=r.projeto;\n  if(!r.trechos.length){P.imp=Object.assign(P.imp||{},{arquivos:r.arquivos||[],data:new Date().toLocaleString('pt-BR'),confianca:r.confianca||'',terminais:r.terminais,equipamentos:r.equipamentos,frigorifica:r.frigorifica,dreno:r.dreno,eletrica:r.eletrica,eletrodutos:r.eletrodutos,itens:r.itens,pendencias:r.pendencias,premissas:r.premissas});save();go('mat');toast('Itens lidos enviados para Material e quantitativos');return}\n  snap();const secs=toSecs();")
drep("terminais:r.terminais,equipamentos:r.equipamentos,pendencias:r.pendencias,premissas:r.premissas};\n  syncGlobals();render();go('projeto');toast(`${secs.length} trechos ${replace?'calculados':'adicionados'}`);",
     "terminais:r.terminais,equipamentos:r.equipamentos,frigorifica:r.frigorifica,dreno:r.dreno,eletrica:r.eletrica,eletrodutos:r.eletrodutos,itens:r.itens,pendencias:r.pendencias,premissas:r.premissas};\n  syncGlobals();render();go('projeto');toast(`${secs.length} trechos ${replace?'calculados':'adicionados'}`+(xCount(r)?' · cobre, elétrica e demais itens em Material e quantitativos':''));")
drep("if(t==='mat'){renderQuant();", "if(t==='mat'){renderQuant();if(window.CLEMAR&&CLEMAR.renderProj)CLEMAR.renderProj();")
drep("window.CLEMAR=Object.assign(window.CLEMAR||{},{\n", "window.CLEMAR=Object.assign(window.CLEMAR||{},{\n  projImp:()=>P.imp||null,\n")


# ---- IFC (BIM): leitura local, sem IA ----
IFCJS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ifc.js'), encoding='utf-8').read()
drep('Planilhas (.xlsx/.csv) e projetos (.json) ainda podem ser importados.','Arquivos IFC, planilhas (.xlsx/.csv) e projetos (.json) ainda podem ser importados.')
drep("function buildPrompt(parts){", IFCJS + "\nlet LASTIFC=null;\nfunction buildPrompt(parts){")
drep("e==='json'?'json':'?'}", "e==='json'?'json':e==='ifc'?'ifc':'?'}")
drep("json:'Projeto','?':'?'}", "json:'Projeto',ifc:'IFC (BIM)','?':'?'}")
drep("function updGo(){const onlyXls=FILES.length&&FILES.every(f=>kind(f)==='xls');$('#go').disabled=BUSY||!FILES.length||(!SAMPLE&&!onlyXls);$('#go').textContent=SAMPLE?'Ler projeto':'Importar planilha'}",
     "function updGo(){const loc=FILES.length&&FILES.every(f=>['xls','ifc'].includes(kind(f))),onlyIfc=FILES.length&&FILES.every(f=>kind(f)==='ifc');$('#go').disabled=BUSY||!FILES.length||(!SAMPLE&&!loc);$('#go').textContent=onlyIfc?'Ler IFC':SAMPLE?'Ler projeto':FILES.some(f=>kind(f)==='ifc')?'Importar IFC e planilha':'Importar planilha'}")
drep("      if(!SAMPLE){const sh=[];for(const f of FILES)sh.push(...await readXLS(f));",
     """      LASTIFC=null;const IFCS=FILES.filter(f=>kind(f)==='ifc'),REST=FILES.filter(f=>kind(f)!=='ifc');
      for(const f of IFCS){prog('Lendo o IFC '+f.name+'… (no navegador, sem IA)');await new Promise(r=>setTimeout(r,30));LASTIFC=mergeImp(LASTIFC,parseIFC(await f.text(),f.name))}
      if(LASTIFC&&!REST.length){IMP=normRes(LASTIFC);LASTIFC=null;IMP.arquivos=FILES.map(f=>f.name);prog('');renderReview();$('#rv').scrollIntoView({behavior:'smooth',block:'start'});return}
      if(!SAMPLE){const sh=[];for(const f of REST)sh.push(...await readXLS(f));""")
drep("IMP=normRes(parseJSON(r.text));IMP.arquivos=FILES.map(f=>f.name);IMP.pendencias=[...ex,...IMP.pendencias];",
     "IMP=normRes(parseJSON(r.text));if(LASTIFC)mergeImp(IMP,normRes(JSON.parse(JSON.stringify(LASTIFC))));IMP.arquivos=FILES.map(f=>f.name);IMP.pendencias=[...ex,...IMP.pendencias];")
bod('.csv,.json,.dwg" hidden>', '.csv,.json,.dwg,.ifc" hidden>')
bod('PDF, imagem (PNG/JPG), DXF, planilha (.xlsx/.csv) ou projeto salvo (.json).', 'PDF, imagem (PNG/JPG), DXF, IFC (BIM), planilha (.xlsx/.csv) ou projeto salvo (.json).')
bod('<li><b>DWG</b> não abre no navegador: exporte a prancha como PDF ou DXF.</li>', '<li><b>IFC (BIM)</b> é lido direto no navegador, <b>sem o Claude</b>: dutos (medida, vazão, comprimento), tubos de cobre e dreno, cabos, eletrodutos/eletrocalhas, equipamentos, terminais, conexões e acessórios. O resultado depende do que o modelo exportou (disciplinas MEP e propriedades). O IFC não indica o caminho crítico: desmarque na tabela os trechos que não fazem parte dele.</li>\n        <li><b>DWG</b> não abre no navegador: exporte a prancha como PDF, DXF ou, do Revit, como IFC.</li>')
bod('só planilha (.xlsx/.csv) e projeto (.json) são importados.', 'só IFC, planilha (.xlsx/.csv) e projeto (.json) são importados.')


# ---- próximos passos: depois de dimensionar dutos e cabos -> Material e quantitativos ----
def nxt(t, txt): return f'<div class="card nextc" style="margin-top:18px"><h2 style="margin:0 0 4px">Próximo passo</h2><p class="hint" style="margin:0 0 10px">{txt}</p><div class="toolbar"><button type="button" class="pri" data-go="mat">Material e quantitativos →</button>{t}</div></div>\n'
bod('<p class="hint">Tudo é salvo automaticamente neste navegador.</p>\n</section>', '<p class="hint">Tudo é salvo automaticamente neste navegador.</p>\n' + nxt('<button type="button" data-go="cabos">Dimensionar cabos →</button><button type="button" data-go="rel">Relatório completo →</button>', 'Com os trechos calculados, os quantitativos de dutos (chapa, isolamento, conexões, terminais) já estão em Material e quantitativos.') + '</section>')
bod('</ul></details></div>\n</section>', '</ul></details></div>\n' + nxt('<button type="button" data-go="rel">Relatório completo →</button>', 'Os cabos e disjuntores dimensionados entram automaticamente em Material e quantitativos (parte Elétrica).') + '</section>')
_vd=dbody.index('<section id="v-dim" hidden>');_ve=dbody.index('</section>',_vd)
dbody=dbody[:_ve]+nxt('<button type="button" data-go="projeto">Projeto (trechos) →</button><button type="button" data-go="cabos">Dimensionar cabos →</button>','Depois de definir as medidas, lance os trechos no Projeto para calcular a perda de carga; os quantitativos vão para Material e quantitativos.')+dbody[_ve:]


# ---- vários pavimentos / cortes: regras no prompt e "Adicionar" acumula os itens lidos ----
drep("- Se o projeto não tiver alguma dessas disciplinas, devolva a lista vazia.",
     """- Se o projeto não tiver alguma dessas disciplinas, devolva a lista vazia.
- Vários arquivos ou pranchas: identifique em cada um o pavimento/área e o tipo (planta, corte, isométrico, detalhe, diagrama unifilar, legenda). Some as plantas de pavimentos diferentes e prefixe o nome dos trechos e circuitos com o pavimento (ex.: "1PAV-A", "2PAV-A", "COB-A"); em "obs" do trecho diga de qual prancha veio.
- Cortes, detalhes e isométricos servem para completar alturas, seções e comprimentos verticais (prumadas, shafts, descidas, subidas até a máquina). Não conte de novo o que já aparece em planta: acrescente só o trecho vertical que as plantas não mostram. Uma prumada que atravessa vários pavimentos entra uma vez, com o comprimento total.
- Pavimento tipo: só multiplique quando a prancha indicar a repetição (ex.: "pavimento tipo – 5×"); registre a multiplicação em "premissas".
- Se uma informação aparecer diferente em duas pranchas, use a mais detalhada e registre a divergência em "pendencias".""")
drep("function importTo(replace){",
     "const IMPK=['terminais','equipamentos','frigorifica','dreno','eletrica','eletrodutos','itens','pendencias','premissas'];\nfunction newImp(r,replace){const o=!replace&&P.imp?P.imp:{};const n={arquivos:[...(o.arquivos||[]),...(r.arquivos||[]).filter(a=>!(o.arquivos||[]).includes(a))],data:new Date().toLocaleString('pt-BR'),confianca:r.confianca||o.confianca||''};IMPK.forEach(k=>n[k]=[...(o[k]||[]),...(r[k]||[])]);return n}\nfunction importTo(replace){")
import re as _re2
_a=_re2.findall(r"P\.imp=Object\.assign\(P\.imp\|\|\{\},\{arquivos:.*?premissas:r\.premissas\}\);", djs)
assert len(_a)==1, _a
djs=djs.replace(_a[0], "P.imp=newImp(r,replace);")
_b=_re2.findall(r"P\.imp=\{arquivos:r\.arquivos.*?premissas:r\.premissas\};", djs)
assert len(_b)==1, _b
djs=djs.replace(_b[0], "P.imp=newImp(r,replace);")
bod('<li><b>Primeiro uso:</b>', '<li><b>Vários pavimentos e cortes:</b> solte todas as pranchas juntas (1º e 2º pavimento, cobertura, cortes, isométricos, unifilares). O Claude soma os pavimentos, usa os cortes só para as alturas e prumadas (sem contar duas vezes) e prefixa os trechos com o pavimento. Se forem muitas páginas, leia por partes: a primeira com <b>Calcular (substituir projeto)</b> e as seguintes com <b>Adicionar ao projeto</b>, que soma trechos, cobre, elétrica e demais itens.</li>\n        <li><b>Primeiro uso:</b>')


# ---- máquina lida no projeto vai para a seleção ----
drep("  syncGlobals();render();go('projeto');toast(`${secs.length} trechos ${replace?'calculados':'adicionados'}`+(xCount(r)?' · cobre, elétrica e demais itens em Material e quantitativos':''));",
     "  const ms=window.CLEMAR&&CLEMAR.projToSel?CLEMAR.projToSel(r.equipamentos,true):'';\n  syncGlobals();render();go('projeto');toast(`${secs.length} trechos ${replace?'calculados':'adicionados'}`+(xCount(r)?' · cobre, elétrica e demais itens em Material e quantitativos':'')+(ms?' · '+ms:''));")
drep("save();go('mat');toast('Itens lidos enviados para Material e quantitativos');",
     "save();const ms=window.CLEMAR&&CLEMAR.projToSel?CLEMAR.projToSel(r.equipamentos,true):'';go('mat');toast('Itens lidos enviados para Material e quantitativos'+(ms?' · '+ms:''));")


# ---- JSON do Claude tolerante (aspas de polegada, resposta cortada) + nova tentativa ----
FIXJS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixjson.js'), encoding='utf-8').read()
drep("const parseJSON=t=>{let s=String(t||'').replace(/```json|```/g,'');const a=s.indexOf('{'),b=s.lastIndexOf('}');if(a<0||b<a)throw new Error('O Claude não devolveu um JSON');return JSON.parse(s.slice(a,b+1))};",
     FIXJS + "\nlet JSONFIX=false;\nconst parseJSON=t=>{JSONFIX=false;let s=String(t||'').replace(/```json|```/g,'');const a=s.indexOf('{'),b=s.lastIndexOf('}');if(a<0)throw new Error('O Claude não devolveu um JSON');try{if(b>a)return JSON.parse(s.slice(a,b+1))}catch(e){}JSONFIX=true;return fixJSON(s.slice(a))};")
drep("    const r=await SAMPLE(LASTMSGS.length===1?LASTMSGS[0].content:LASTMSGS,opts);\n    LASTMSGS.push({role:'assistant',content:r.text});",
     "    let r=await SAMPLE(LASTMSGS.length===1?LASTMSGS[0].content:LASTMSGS,opts);\n    LASTMSGS.push({role:'assistant',content:r.text});\n    try{parseJSON(r.text)}catch(e){prog('A resposta veio com o JSON quebrado; pedindo ao Claude para corrigir…');LASTMSGS.push({role:'user',content:'O JSON que você devolveu está inválido ('+e.message+'). Devolva o JSON completo e válido, no mesmo formato, sem texto fora do JSON. Escape aspas dentro de textos (ex.: \"1 5/8\\\\\"\") e seja conciso nas observações.'});r=await SAMPLE(LASTMSGS,opts);LASTMSGS.push({role:'assistant',content:r.text});}")
drep("if(r.truncated)IMP.pendencias.unshift('A resposta do Claude veio cortada; alguns trechos podem faltar.');",
     "if(r.truncated||JSONFIX)IMP.pendencias.unshift(r.truncated?'A resposta do Claude veio cortada; os últimos itens podem faltar. Se o projeto for grande, leia por partes (pavimento a pavimento) e use “Adicionar ao projeto”.':'A resposta do Claude veio com o JSON malformado e foi consertada automaticamente: confira os últimos itens de cada tabela.');")


# ---- padrão de nomes dos trechos + legenda ----
drep('prefixe o nome dos trechos e circuitos com o pavimento (ex.: "1PAV-A", "2PAV-A", "COB-A"); em "obs" do trecho diga de qual prancha veio.',
     'nomeie os trechos no padrão PAVIMENTO-EQUIPAMENTO-SISTEMA-TRECHO, separado por hífen: pavimento (SUB1, TER, MEZ, 1PAV, 2PAV…, COB), tag do equipamento atendido sem hífen (SC06, AHU01, FC03), sistema (I = insuflamento, R = retorno, AE = ar externo/renovação, EX = exaustão) e trecho (A, B, C… a partir do equipamento, ou o nome da planta). Ex.: 1PAV-SC06-I-A. Omita a parte que não se aplica (ex.: projeto de um pavimento só). Nos circuitos elétricos, prefixe com o pavimento (ex.: 1PAV-QF01-C3). Em "obs" do trecho diga de qual prancha veio.')
LEGJS = r"""
const NM_PAV=s=>{let m;if(m=s.match(/^(\d+)PAV$/))return m[1]+'º pavimento';if(s==='TER'||s==='TERREO')return 'Térreo';if(s==='COB')return 'Cobertura';if(m=s.match(/^SUB(\d*)$/))return (m[1]||'1')+'º subsolo';if(s==='MEZ')return 'Mezanino';if(m=s.match(/^(\d+)SS$/))return m[1]+'º subsolo';return null};
const NM_SIS={I:'Insuflamento',INS:'Insuflamento',R:'Retorno',RET:'Retorno',AE:'Ar externo / renovação',RN:'Ar externo / renovação',EX:'Exaustão',EXA:'Exaustão',EXT:'Exaustão'};
function nmDecode(n){const ps=String(n||'').toUpperCase().split('-').map(x=>x.trim()).filter(Boolean);if(ps.length<2)return null;const o=[];
  ps.forEach((x,i)=>{const pv=NM_PAV(x);if(pv&&i<ps.length-1){o.push(['Pavimento',pv]);return}if(NM_SIS[x]&&i>0){o.push(['Sistema',NM_SIS[x]]);return}
    const e=x.match(/^([A-Z]{1,4})(\d{1,3}[A-Z]?)$/);if(e&&i<ps.length-1){o.push(['Equipamento',e[1]+'-'+e[2]]);return}
    o.push([i===ps.length-1?'Trecho':'Parte',x])});return o}
function nmLegend(names){const ex=names.find(n=>(nmDecode(n)||[]).length>=3)||names.find(n=>nmDecode(n));if(!ex)return '';
  const d=nmDecode(ex);
  return `<details class="card nmleg" style="margin-top:12px" open><summary style="font-weight:600;cursor:pointer;min-height:32px">Legenda dos nomes dos trechos</summary>
  <p style="margin:6px 0 10px"><b class="num">${esc(ex)}</b> = ${d.map(p=>`<span class="chip">${esc(p[0])}: ${esc(p[1])}</span>`).join(' ')}</p>
  <div class="scroll"><table class="rvt" style="min-width:0"><tbody>
  <tr><th style="text-align:left;vertical-align:top">Pavimento</th><td style="text-align:left;white-space:normal">SUB1 = 1º subsolo · TER = térreo · MEZ = mezanino · 1PAV, 2PAV… = 1º, 2º pavimento · COB = cobertura</td></tr>
  <tr><th style="text-align:left;vertical-align:top">Equipamento</th><td style="text-align:left;white-space:normal">tag da máquina atendida, sem hífen: SC06 = SC-06 (self contained), AHU01 = AHU-01 (climatizadora), FC03 = fancoil FC-03, SP01 = splitão SP-01, WM01 = wall mounted</td></tr>
  <tr><th style="text-align:left;vertical-align:top">Sistema</th><td style="text-align:left;white-space:normal">I = insuflamento · R = retorno · AE = ar externo / renovação · EX = exaustão</td></tr>
  <tr><th style="text-align:left;vertical-align:top">Trecho</th><td style="text-align:left;white-space:normal">A, B, C… contados a partir da máquina em direção aos terminais (ou o nome que está na planta)</td></tr>
  </tbody></table></div><p class="hint" style="margin:8px 0 0">Passe o mouse (ou toque) no nome do trecho para ver o significado. Partes que não se aplicam são omitidas (ex.: projeto de um pavimento só).</p></details>`}
const nmTitle=n=>{const d=nmDecode(n);return d?d.map(p=>p[0]+': '+p[1]).join(' · '):''};
"""
drep("function render(){$('#secs').innerHTML=", LEGJS + "function render(){{const el=$('#nmLeg');if(el)el.innerHTML=nmLegend(P.secs.map(s=>s.name||''));}$('#secs').innerHTML=")
drep("  rvExtra(r);\n", "  rvExtra(r);\n  {const el=$('#rv-leg');if(el)el.innerHTML=nmLegend(T.map(t=>t.nome));$$('#rv-tab input[data-rk=nome]').forEach(i=>i.title=nmTitle(i.value));}\n")
drep('<input class="nm" data-k="name" value="${esc(s.name)}" aria-label="Nome do trecho">','<input class="nm" data-k="name" value="${esc(s.name)}" title="${esc(nmTitle(s.name))}" aria-label="Nome do trecho">')
bod('<div id="secs"></div>', '<div id="nmLeg"></div><div id="secs"></div>')
bod('<div id="rv-extra"></div>', '<div id="rv-leg"></div><div id="rv-extra"></div>')


# ---- DXF: corrige a leitura das seções (o "continue" pulava o registro de SECTION, e nada era lido) ----
drep("    if(c==='0'){if(cur&&sec==='ENTITIES'", "    if(c==='0'){prev=v;if(cur&&sec==='ENTITIES'")
# ---- comprimentos dos dutos: regra mais firme, nomes alternativos, geometria do DXF e botão para completar ----
drep('- Comprimento: use cotas; se não houver, meça pela escala da prancha; se precisar estimar, marque origem "estimado".',
     '- Comprimento (obrigatório em todo trecho desenhado): 1) use a cota escrita; 2) sem cota, meça pela escala da prancha (escala gráfica, "ESC 1:50", dimensões conhecidas de ambientes, portas ≈ 0,80 m, eixos, grelhas) ou, no DXF, pela geometria das linhas da camada de dutos (lista "Segmentos" com comprimento em m); 3) sem escala, estime pela distância entre derivações/terminais em relação aos ambientes. Nos casos 2 e 3 marque origem "estimado". Só deixe null se o trecho não aparece em nenhuma planta, e diga o motivo em "pendencias". Em cortes, some o trecho vertical (descidas/subidas) ao comprimento.')
drep("comprimento_m:nn(t.comprimento_m),", "comprimento_m:nn(t.comprimento_m??t.comprimento??t.comprimento_total_m??t.L_m??t.L??t.extensao_m),")
# DXF: segmentos individuais das camadas que parecem de dutos
drep("  return `Unidade do desenho: ${U[0]}",
     "  const DL=/dut|duct|insuf|ret|exaus|renov|hvac|ar.?cond|^m[-_]|mec|ventil|a\\.?c/i,seg=[];const f=U[1]||null;\n  ents.forEach(e=>{if(!DL.test(e.layer))return;let v=null;if(e.type==='LINE')v=[[e.x||0,e.y||0],[e.x2||0,e.y2||0]];else if(e.type==='LWPOLYLINE'||e.type==='POLYLINE')v=e.verts;if(!v||v.length<2)return;const L=len(v);if(!(L>0))return;seg.push(`${e.layer}: ${v.slice(0,6).map(p=>Math.round(p[0])+','+Math.round(p[1])).join(' → ')}${v.length>6?' …':''} = ${f?(L*f).toFixed(2)+' m':Math.round(L)+' un'}`)});\n  const SEG=seg.length?`\\nSegmentos das camadas de dutos (camada: pontos x,y → … = comprimento):\\n${seg.slice(0,700).join('\\n')}${seg.length>700?`\\n… (+${seg.length-700} segmentos)`:''}`:'';\n  return `Unidade do desenho: ${U[0]}")
drep("Textos (camada @x,y: texto):\\n${texts.slice(0,2500).join('\\n')}`;", "Textos (camada @x,y: texto):\\n${texts.slice(0,2500).join('\\n')}${SEG}`;")
# revisão: chip e botão para completar os comprimentos que faltam
drep("...(miss?[[`${miss} sem medida`,'w']]:[]),", "...(miss?[[`${miss} sem medida`,'w']]:[]),...(T.filter(t=>!(t.comprimento_m>0)).length?[[`${T.filter(t=>!(t.comprimento_m>0)).length} sem comprimento`,'w']]:[]),")
drep("  rvExtra(r);\n", "  rvExtra(r);\n  {let b=$('#rv-len');const nl=T.filter(t=>!(t.comprimento_m>0));if(!b){b=document.createElement('button');b.id='rv-len';b.className='sm';b.type='button';$('#rv-chips').after(b);b.addEventListener('click',()=>{const f=IMP.trechos.filter(t=>!(t.comprimento_m>0)).map(t=>t.nome);if(!SAMPLE||!LASTMSGS){toast('Disponível só com a leitura pelo Claude');return}runRead('Estes trechos ficaram sem comprimento: '+f.join(', ')+'. Meça cada um pela cota, pela escala da prancha ou pela geometria do DXF; se não houver escala, estime pela distância entre derivações e ambientes. Marque origem \"estimado\" quando não for cota. Mantenha todo o resto igual.')})}b.hidden=!nl.length||!SAMPLE||!LASTMSGS;b.textContent=`Pedir ao Claude os ${nl.length} comprimentos que faltam`;b.style.marginLeft='8px';}\n",)


# ---- leitura em lotes (limite de imagens por chamada do Claude) ----
RRJS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'runread.js'), encoding='utf-8').read()
_i=djs.index('async function runRead(fix){');_j=djs.index("\n$('#go').addEventListener('click',()=>runRead());",_i)
djs=djs[:_i]+RRJS.strip()+djs[_j:]
drep("const n=Math.min(doc.numPages,maxPg),imgs=[],txt=[];","const n=Math.min(doc.numPages,maxPg),imgs=[],txt=[],pages=[];")
drep("+(t.slice(0,14000)||'(sem texto: página só com desenho)'))}","+(t.slice(0,14000)||'(sem texto: página só com desenho)'));pages.push({txt:txt[txt.length-1],img:SIMG?imgs[imgs.length-1]:null})}")
drep("return{imgs,txt:txt.join('\\n'),extra:","return{imgs,pages,txt:txt.join('\\n'),extra:")
drep("let SAMPLE=null,SIMG=false,MAXIMG=8,DLS=null;","let SAMPLE=null,SIMG=false,MAXIMG=(()=>{try{return +localStorage.getItem('clemar.maximg')||4}catch(e){return 4}})(),DLS=null;")
drep("if(l&&typeof l.images==='number')MAXIMG=Math.max(1,l.images);if(l&&l.maxImages)MAXIMG=l.maxImages","if(l&&typeof l.images==='number')MAXIMG=Math.max(1,l.images);if(l&&+l.maxImages)MAXIMG=+l.maxImages;if(l&&l.images&&+l.images.max)MAXIMG=+l.images.max")

bod('<li><b>PDF:</b> por padrão são lidas até 6 páginas (máx. 10). Ajuste em "Páginas do PDF".</li>', '<li><b>PDF:</b> por padrão são lidas até 6 páginas de cada arquivo (máx. 10). Ajuste em "Páginas do PDF". O Claude recebe até 4 imagens de página por vez: com mais páginas, o app lê em partes automaticamente e soma os resultados.</li>')

djs = '(()=>{' + djs.strip()[1:-1] + '})();'

head = '''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Clemar – Splitão e dutos</title>
<meta name="claude:search" content="Clemar splitão dutos seleção ecosplit 40MX 40DX 40RT 38EX 38EV interpolação capacidade HAP E20 material instalação tubulação cobre cabo disjuntor self contained 40BZ 40BX 40BR wall mounted 50BW dimensionamento de cabos NBR 5410 dreno perda de carga dutos ASHRAE quantitativos">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
/* VOICE: ferramenta de engenharia da Clemar, precisa e calma, como uma memória de cálculo bem feita
   IDEA: da carga térmica à máquina, ao material da instalação e à rede de dutos
   LAYOUT: faixa azul-marinho com a marca; abas Seleção da máquina → Dutos (ler, projeto, quantitativos, dimensionar, ferramentas, relatório, referência) */
'''
NAVJS = '''(()=>{const $=i=>document.getElementById(i),tabs=$('tabs');
const upd=()=>{const on=tabs.querySelector('button.on');if(!on)return;$('pageTitle').textContent=on.dataset.title;$('pageCrumb').textContent=on.dataset.g||'';document.title=on.dataset.title+' – Clemar';};
new MutationObserver(upd).observe(tabs,{subtree:true,attributes:true,attributeFilter:['class']});upd();
const close=()=>{document.body.classList.remove('nav-open');$('menuBtn').setAttribute('aria-expanded','false')};
$('menuBtn').addEventListener('click',()=>{const o=document.body.classList.toggle('nav-open');$('menuBtn').setAttribute('aria-expanded',String(o))});
$('scrim').addEventListener('click',close);addEventListener('keydown',e=>{if(e.key==='Escape')close()});
tabs.addEventListener('click',e=>{if(e.target.closest('button')){close();scrollTo({top:0})}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b&&window.CLEMAR&&CLEMAR.go){CLEMAR.go(b.dataset.go);scrollTo({top:0})}});})();'''
html = head + CSS + '\n</style>\n</head>\n<body>\n' + HEADER + dbody + '<script>\n' + CABJS + '\n</script>\n<script>\n' + sjs + '\n</script>\n<script>\n' + djs + '\n</script>\n<script>\n' + NAVJS + '\n</script>\n</body>\n</html>\n'
open(OUT, 'w', encoding='utf-8').write(html)
print(len(html))
