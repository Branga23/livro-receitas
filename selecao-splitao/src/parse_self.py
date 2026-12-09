"""Extrai as tabelas de desempenho do catálogo CT Self Contained (texto do pdftotext -layout).
Uso: python3 parse_self.py perf.txt > self_data.json"""
import re, sys, json

L = open(sys.argv[1], encoding='utf-8').read().split('\n')
num = lambda s: float(s.replace(',', '.'))
LAB = re.compile(r'(C[.,]\s?T[.,]?\s?R[.,]?|C[.,]\s?T[.,]?|C[.,]\s?S[.,]?|T[.,]\s?S[.,]\s?C[.,]?)(?=\s|$)')
models = {}
cur = None

def lab_key(s):
    s = re.sub(r'[\s.,]', '', s)
    return {'CTR': 'ctr', 'CT': 'ct', 'CS': 'cs', 'TSC': 'tsc'}[s]

def finish():
    global cur
    if not cur: return
    b = cur
    nv, nu = len(b['v']), len(b['axis'])
    groups = b['rows']
    # agrupa: cada temperatura tem ct, cs, ctr, (tsc)
    temps = b['temps']
    out = {'ct': [], 'cs': [], 'ctr': [], 'tsc': []}
    gi = -1; seen = set()
    for k, vals in groups:
        if k == 'ct' or k in seen and k != 'ct':
            pass
        if k == 'ct':
            gi += 1; seen = set()
            for kk in out: out[kk].append(None)
        seen.add(k)
        out[k][gi] = vals
    n = gi + 1
    assert len(temps) >= n, (b['name'], temps, n)
    temps = temps[:n]
    name = b['name']
    m = models.setdefault(name, {'name': name, 'axis': b['axis'], 'axisKind': b['axisKind'], 'blocks': []})
    m['blocks'].append({'v': b['v'], 'bf': b['bf'], 't': temps, **out})
    cur = None

def start(name, kind):
    global cur
    finish()
    cur = {'name': name, 'v': [], 'bf': [], 'axis': [], 'axisKind': kind, 'rows': [], 'temps': []}

for line in L:
    s = line.strip()
    m = re.match(r'^(40B[ZXR])\s?(\d\d)\s?([SP])?\b', s)
    if m and ('VAZÃO' in line or len(s) < 20):
        nm = m.group(1) + m.group(2) + (m.group(3) or '')
        start(nm, 'tbu'); continue
    m = re.match(r'^Tabela de Capacidade (50BW)_(\d+)', s)
    if m:
        finish(); wall = m.group(1) + m.group(2); cur = None
        globals()['WALL'] = wall; continue
    if s.startswith('Vazão de ar no evaporador') and 'WALL' in globals():
        start(globals()['WALL'], 'tbs'); continue
    if cur is None: continue
    pairs = re.findall(r'(\d{4,5})\s*[-/]\s*(0,\d+)', line)
    if pairs and not cur['v']:
        cur['v'] = [int(a) for a, _ in pairs]; cur['bf'] = [num(b) for _, b in pairs]; continue
    if cur['axisKind'] == 'tbs' and not cur['v'] and re.fullmatch(r'\d{4}', s):
        cur['v'] = [int(s)]; continue
    if not cur['axis']:
        toks = s.split()
        if toks and all(re.fullmatch(r'\d\d([.,]\d)?', t) for t in toks) and len(toks) >= 3:
            vals = [num(t) for t in toks]
            if len(set(vals)) < len(vals):  # repetido por vazão
                k = len(vals) // max(1, len(cur['v']))
                vals = vals[:k]
            cur['axis'] = vals; continue
        # cabeçalho com a temperatura junto do texto ("[°C]  16 18 20 22 ...")
        m2 = re.search(r'[\])]\s+((?:\d\d(?:[.,]\d)?\s+){2,}\d\d(?:[.,]\d)?)\s*$', line)
        if m2:
            vals = [num(t) for t in m2.group(1).split()]
            k = len(vals) // max(1, len(cur['v'])); cur['axis'] = vals[:k]; continue
        continue
    if re.search(r'Capacidade|Calor|Saturada|kcal|Vaz[aã]o|Para', line): continue
    lm = LAB.search(line)
    pre = line[:lm.start()] if lm else line
    tm = re.fullmatch(r'\s*(\d\d(?:[.,]\d)?)\s*', pre) if lm else re.fullmatch(r'\s*(\d\d(?:[.,]\d)?)\s*', line)
    if tm: cur['temps'].append(num(tm.group(1)))
    if lm:
        k = lab_key(lm.group(1))
        vals = [num(t) for t in re.findall(r'\d+(?:[.,]\d+)?', line[lm.end():])]
        cur['rows'].append((k, vals))
finish()

# junta blocos (Wall Mounted tem um bloco por vazão)
out = {}
for name, m in models.items():
    B = m['blocks']
    if len(B) == 1:
        b = B[0]
        out[name] = {'name': name, 'axisKind': m['axisKind'], 'axis': m['axis'], 'v': b['v'], 'bf': b['bf'], 't': b['t'],
                     'ct': b['ct'], 'cs': b['cs'], 'ctr': b['ctr'], 'tsc': b['tsc']}
    else:
        B.sort(key=lambda b: b['v'][0])
        t = B[0]['t']
        res = {'name': name, 'axisKind': m['axisKind'], 'axis': m['axis'], 'v': [b['v'][0] for b in B], 'bf': [], 't': t}
        for k in ['ct', 'cs', 'ctr', 'tsc']:
            # rows por temperatura: concatena as vazões
            res[k] = [sum(([*(b[k][i] or [])] for b in B), []) for i in range(len(t))]
        out[name] = res
# validação
for n, m in out.items():
    nv, na = len(m['v']), len(m['axis'])
    for k in ['ct', 'cs']:
        for i, r in enumerate(m[k]):
            assert r and len(r) == nv * na, (n, k, i, len(r or []), nv, na)
json.dump(out, sys.stdout, ensure_ascii=False, separators=(',', ':'))
