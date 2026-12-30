"""Unisce gli eventi nuovi a data/eventi.json. Uso: python3 strumenti/eventi.py nuovi.json AAAA-MM-GG
Toglie i passati, scarta i doppioni, rifiuta tutto se qualcosa non torna."""
import json, re, sys, unicodedata, datetime as dt
from pathlib import Path
D = Path(__file__).resolve().parent.parent / 'data'
KIND = {'tradizioni', 'mostre', 'sagre', 'teatro', 'concerti', 'bambini', 'sport', 'natale', 'mercatini', 'feste', 'natura', 'curiosita'}
TAG = {'aperto', 'coperto', 'gratis', 'bambini', 'neve', 'acqua', 'panorama', 'adulti', 'facile'}
norm = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()).strip('-')
nuovi, oggi = json.load(open(sys.argv[1], encoding='utf8')), sys.argv[2]
dt.date.fromisoformat(oggi)
comuni = {c['n'] for c in json.load(open(D / 'comuni.json', encoding='utf8'))}
vecchi = json.load(open(D / 'eventi.json', encoding='utf8'))
limite = (dt.date.fromisoformat(oggi) + dt.timedelta(days=400)).isoformat()
err = []
for e in nuovi:
    n = e.get('t', '?')
    try:
        a, b = e['a'], e.get('b') or e['a']; e['b'] = b
        dt.date.fromisoformat(a); dt.date.fromisoformat(b)
        if b < a or b < oggi or a > limite: err.append(f'{n}: date {a} {b}')
    except Exception as x: err.append(f'{n}: data non valida {x}'); continue
    if e.get('c') not in comuni: err.append(f"{n}: comune sconosciuto {e.get('c')}")
    if e.get('k') not in KIND: err.append(f"{n}: categoria {e.get('k')}")
    if set(e.get('g', [])) - TAG: err.append(f"{n}: etichette {e.get('g')}")
    if e.get('o') and not re.fullmatch(r'([01]\d|2[0-3]):[0-5]\d', e['o']): err.append(f"{n}: ora {e['o']}")
    if not re.match(r'https?://', e.get('u', '')): err.append(f'{n}: manca la fonte')
    if not e.get('t') or len(e['t']) > 90 or len(e.get('x', '')) > 160: err.append(f'{n}: testo vuoto o troppo lungo')
    if set(e) - set('tcabokgxu'): err.append(f'{n}: campi in più {set(e) - set("tcabokgxu")}')
if err: sys.exit('RIFIUTATO\n' + '\n'.join(err))
vivi = [e for e in vecchi if (e.get('b') or e['a']) >= oggi]
visti, ids, agg = {(norm(e['t']), e['c'], e['a']) for e in vivi}, {e['id'] for e in vivi}, 0
for e in nuovi:
    k = (norm(e['t']), e['c'], e['a'])
    if k in visti: continue
    i = base = norm(e['t'])[:40] + '-' + norm(e['c'])[:6] + '-' + e['a'][5:]; j = 2
    while i in ids: i = f'{base}-{j}'; j += 1
    visti.add(k); ids.add(i); vivi.append({'id': i, **{f: e[f] for f in 'tcabokgxu' if e.get(f)}}); agg += 1
vivi.sort(key=lambda e: (e['a'], e.get('o', '99')))
if len(vivi) < 40: sys.exit(f'RIFIUTATO: resterebbero solo {len(vivi)} eventi')
(D / 'eventi.json').write_text('[\n' + ',\n'.join(json.dumps(e, ensure_ascii=False, separators=(',', ':')) for e in vivi) + '\n]', encoding='utf8')
(D / 'agg.json').write_text(json.dumps({'eventi': oggi}), encoding='utf8')
print(f'prima {len(vecchi)}, passati tolti {len(vecchi) - (len(vivi) - agg)}, nuovi {agg}, ora {len(vivi)}')
