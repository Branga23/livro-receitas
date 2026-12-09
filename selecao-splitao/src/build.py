import re, sys
S = open('' + __import__('os').path.dirname(__import__('os').path.abspath(__file__)) + '/splitao.src.html', encoding='utf-8').read()
D = open('' + __import__('os').path.dirname(__import__('os').path.abspath(__file__)) + '/dutos.src.html', encoding='utf-8').read()
MAT = open('' + __import__('os').path.dirname(__import__('os').path.abspath(__file__)) + '/mat.js', encoding='utf-8').read()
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
scss = prefix_css(scss, '#v-sel')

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
.brand{background:var(--navy);color:#fff}
.brand .wrap{display:flex;gap:16px;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;padding-top:20px;padding-bottom:18px}
.brand .co{font:600 12px/1 Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;opacity:.75;margin-bottom:8px}
.brand h1{color:#fff}
.brand .sub{color:#c9d6e6}
.brand button{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.3)}
.brand button:hover{border-color:#fff}
nav.tabs .grp{flex:none;align-self:center;font-size:12px;color:var(--mut);padding:0 4px 0 10px;white-space:nowrap}
#v-sel{--cobalt:light-dark(#0b2545,#2f6fd6);--accent:var(--acc);--zone:var(--soft);--muted:var(--mut);
  --okbg:light-dark(#e7f6ec,#0f2a1b);--bad:light-dark(#b42318,#f87171);--badbg:light-dark(#fdecea,#2c1414);--warnbg:light-dark(#fff6df,#2b2210);
  --inv:light-dark(#5b3fa8,#b9a2ff);--invbg:light-dark(#f1edfb,#1f1938);font-size:15px;padding-top:6px}
#v-sel button{min-height:0}
#v-sel .drop{min-height:0;display:flex;place-items:normal;text-align:left;cursor:default}
#v-sel .in input,#v-sel .in select{min-height:0;border:0;border-radius:0;background:transparent}
#v-sel label{color:var(--ink)}
#v-sel .seltools{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
#v-sel .btn.primary{color:#fff}
@media print{.brand{display:none!important}}
'''
CSS = dcss + EXTRA + '\n/* ---- seleção de splitão (escopo #v-sel) ---- */\n' + scss

# ---------------- HTML ----------------
smain = between(S, '<main class="wrap">', '</main>')
smain = smain.replace('id="drop"', 'id="impDrop"')
smain = smain.replace('<span class="hint">Perda de carga dos dutos, grelhas e difusores</span>',
  '<span class="hint">Perda de carga dos dutos, grelhas e difusores · <button type="button" class="linkbtn" id="pedFromDuct">usar a perda de carga calculada na aba Dutos</button></span>')
MATHTML = '''
<section id="matSec" class="card hide" style="margin-top:20px">
  <div class="calc-h"><h2 style="margin:0;font-size:21px">Material para a instalação</h2><span id="matWho" class="pill fx"></span></div>
  <p class="lead">Levantamento estimado para instalar a máquina selecionada (a mesma do 3D e do cálculo — troque em “ver 3D e cálculo”). Informe as distâncias da obra. Diâmetros de tubulação, cabos e disjuntores são de <b>pré-dimensionamento</b>: confirme no manual de instalação da Carrier, na placa da máquina (MCA/MOCP) e no projeto elétrico antes de comprar.</p>
  <div class="fields" id="matForm">
    <div class="f"><label for="m_dist">Distância evaporadora → condensadora</label><div class="in"><input id="m_dist" inputmode="decimal"><span class="u">m</span></div><span class="hint">Trajeto horizontal da tubulação</span></div>
    <div class="f"><label for="m_desn">Desnível</label><div class="in"><input id="m_desn" inputmode="decimal"><span class="u">m</span></div><span class="hint">+ condensadora acima · − abaixo</span></div>
    <div class="f"><label for="m_volt">Tensão de alimentação</label><div class="in"><select id="m_volt"><option value="220">220 V trifásico</option><option value="380">380 V trifásico</option><option value="440">440 V trifásico</option></select></div></div>
    <div class="f"><label for="m_quadro">Distância até o quadro elétrico</label><div class="in"><input id="m_quadro" inputmode="decimal"><span class="u">m</span></div></div>
    <div class="f"><label for="m_dreno">Comprimento do dreno</label><div class="in"><input id="m_dreno" inputmode="decimal"><span class="u">m</span></div></div>
    <div class="f"><label for="m_perda">Perdas e sobras</label><div class="in"><input id="m_perda" inputmode="decimal"><span class="u">%</span></div></div>
  </div>
  <div class="zone" id="matSum"></div>
  <div class="tw" style="margin-top:12px"><table id="matTab"></table></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn" id="matCopy">Copiar tabela p/ Excel</button><button type="button" class="btn primary" id="matDuct">Dimensionar os dutos com a vazão desta máquina →</button></div>
  <details><summary>Como os quantitativos são estimados</summary>
    <ul style="margin:8px 0 0;padding-left:18px;font-size:13.5px;color:var(--muted)">
      <li><b>Circuitos:</b> um par de linhas (sucção + líquido) por condensadora. Diâmetros típicos para R-410A por capacidade do circuito: 10 TR 1 1/8" + 1/2"; 15 e 20 TR 1 3/8" + 5/8"; 25 e 30 TR 1 5/8" + 7/8".</li>
      <li><b>Cobre:</b> (distância + |desnível|) × (1 + perdas), em varas de 5 m. Curvas: 4 por linha + 2 a cada 10 m. Juntas: emendas + 2 por curva + 2 conexões.</li>
      <li><b>Isolamento:</b> elastomérico, 19 mm na sucção e 13 mm no líquido, em tubos de 2 m.</li>
      <li><b>Refrigerante nas linhas:</b> volume interno da linha de líquido × 1,05 kg/L (R-410A líquido).</li>
      <li><b>Elétrica:</b> corrente estimada pela potência da condensadora na condição calculada (FP 0,85) × 1,5 para cobrir a corrente máxima; motor da evaporadora pelos CV (rendimento 0,85) × 1,25. Cabo pela NBR 5410 (método B1, 3 condutores carregados, PVC 70 °C) com queda de tensão ≤ 3%; terra pela tabela 58.</li>
      <li><b>Dreno:</b> PVC 32 mm até 20 TR e 40 mm acima, com sifão e caimento mínimo de 1%.</li>
    </ul>
  </details>
</section>
'''
smain = smain.replace('<section id="calcSec"', MATHTML + '\n<section id="calcSec"', 1)

tools = between(S, '<div class="tools">', '</div>')
tools = re.sub(r'\s*<button class="btn" id="btnTheme"[^>]*>.*?</button>', '', tools)
SEL = '<section id="v-sel">\n<div class="seltools">' + tools.strip() + '</div>\n' + smain + '\n</section>\n'

dbody = D[D.index('<body>') + 6: D.index('<script>')]
dbody = re.sub(r'<header>.*?</header>', '', dbody, count=1, flags=re.S).replace('#ff2e7e', '#1f5fbf')
dbody = dbody.replace('<nav class="tabs" id="tabs">',
  '<nav class="tabs" id="tabs">\n  <button data-t="sel">Seleção da máquina</button>\n  <span class="grp">Dutos:</span>', 1)
dbody = dbody.replace('<button data-t="ler">Ler projeto</button>', '<button data-t="ler">Ler projeto de dutos</button>', 1)
dbody = dbody.replace('<!-- LER PROJETO -->', SEL + '\n<!-- LER PROJETO -->', 1)
dbody = dbody.replace('<footer>', '<footer>Seleção de splitão: método da planilha “Interpolação – Correção de Calor”, tabelas do catálogo Carrier Ecosplit. Dutos: ', 1)
HEADER = '''<header class="brand">
  <div class="wrap">
    <div>
      <div class="co">Clemar Engenharia</div>
      <h1>Splitão e dutos</h1>
      <p class="sub">Selecione a máquina pela carga térmica (relatório HAP/E20 ou dados manuais), veja o material da instalação e dimensione a rede de dutos — tudo no mesmo lugar.</p>
    </div>
    <div><button id="btnTheme" type="button" aria-label="Alternar tema claro/escuro">◐ Tema</button></div>
  </div>
</header>
'''

# ---------------- JS ----------------
sjs = between(S, '<script>', '</script>')
sjs = sjs.replace("$('drop')", "$('impDrop')")
assert "$('impDrop')" in sjs
sjs = sjs.replace('  renderCalc(sel,inp);\n}', '  renderCalc(sel,inp);\n  renderMat(sel,inp);\n}', 1)
assert 'renderMat(sel,inp)' in sjs
sjs = sjs.replace("$('resultsSec').classList.add('hide');", "$('resultsSec').classList.add('hide');if($('matSec'))$('matSec').classList.add('hide');", 1)
sjs = sjs.replace('/* ======== Eventos ======== */', MAT + '\n/* ======== Eventos ======== */\nmatInit();', 1)
sjs = sjs.replace("localStorage.getItem('selecaoSplitao.theme')", "localStorage.getItem('selecaoSplitao.theme')", 1)
sjs = '(()=>{' + sjs.strip()[1:-1] + '})();'   # bloco { } -> IIFE

djs = between(D, '<script>', '</script>')
djs = djs.replace("const TABS=['ler',", "const TABS=['sel','ler',", 1)
djs = djs.replace("if(!TABS.includes(t))t='ler';", "if(!TABS.includes(t))t='sel';", 1)
djs = djs.replace("#ff2e7e", "#1f5fbf").replace("'#c2255c'", "'#5c677d'")
djs = djs.replace('document.querySelectorAll(\'input[type=number]\')', 'document.querySelectorAll(\'input[type=number]:not(#v-sel input)\')')
BRIDGE = '''
window.CLEMAR=Object.assign(window.CLEMAR||{},{
  go:t=>go(t),
  dimFlow:q=>{$('#d-q').value=String(Math.round(q));go('dim');scrollTo({top:0,behavior:'smooth'})},
  duct:()=>{try{const q=quant();return{q:q.qfan,pa:q.pfan}}catch(e){return null}}
});
'''
djs = djs.replace('syncGlobals();render();showTab(location.hash.slice(1));capInit();', BRIDGE + 'syncGlobals();render();showTab(location.hash.slice(1));capInit();', 1)
assert 'CLEMAR' in djs
djs = '(()=>{' + djs.strip()[1:-1] + '})();'

head = '''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Clemar – Splitão e dutos</title>
<meta name="claude:search" content="Clemar splitão dutos seleção ecosplit 40MX 40DX 40RT 38EX 38EV interpolação capacidade HAP E20 material instalação tubulação cobre cabo disjuntor dreno perda de carga dutos ASHRAE quantitativos">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
/* VOICE: ferramenta de engenharia da Clemar, precisa e calma, como uma memória de cálculo bem feita
   IDEA: da carga térmica à máquina, ao material da instalação e à rede de dutos
   LAYOUT: faixa azul-marinho com a marca; abas Seleção da máquina → Dutos (ler, projeto, quantitativos, dimensionar, ferramentas, relatório, referência) */
'''
html = head + CSS + '\n</style>\n</head>\n<body>\n' + HEADER + dbody + '<script>\n' + sjs + '\n</script>\n<script>\n' + djs + '\n</script>\n</body>\n</html>\n'
open(OUT, 'w', encoding='utf-8').write(html)
print(len(html))
