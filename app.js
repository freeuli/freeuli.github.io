'use strict';
{
const $ = (i) => document.getElementById(i);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const https = (u) => (/^https?:\/\//.test(u || '') ? u : '');
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const GG = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
// Le sette tab: chiave, nome, colore sulla mappa
const TAB = [['evento', 'Eventi', '#ff3b30'], ['natura', 'Natura e sport', '#30a94f'], ['curiosita', 'Curiosità', '#e8398b'], ['storia', 'Storia', '#5e5ce6'], ['bambini', 'Bambini', '#ff9500'], ['locale', 'Locali tipici', '#a2845e'], ['ristorante', 'Ristoranti', '#7c7c82']];
const COL = Object.fromEntries(TAB.map((t) => [t[0], t[2]])), NOME = Object.fromEntries(TAB.map((t) => [t[0], t[1]]));
const FONDO = { evento: '#c02424', natura: '#1c7338', curiosita: '#b8266c', storia: '#4f4bc9', bambini: '#a04f00', locale: '#7d5d3d', ristorante: '#5d5d64' };
const DIFF = { T: 'Facile (T)', E: 'Escursionisti (E)', EE: 'Esperti (EE)', EEA: 'Esperti attrezzati (EEA)' };
const TAGN = { coperto: 'Al coperto', aperto: "All'aperto", gratis: 'Gratis', acqua: 'Acqua', panorama: 'Panorama', leggenda: 'Leggende', facile: 'Facile', neve: 'Neve', estate: 'Estate', esperti: 'Per esperti', bambini: 'Per bambini', friulana: 'Cucina friulana', pesce: 'Pesce', pizza: 'Pizza', frasca: 'Frasca', privata: 'Privata', vino: 'Vino', birra: 'Birra', 'caffè': 'Caffè', "all'aperto": 'Tavoli fuori', accessibile: 'Accessibile', adulti: 'Per adulti', piedi: 'A piedi', bici: 'In bici' };
const MONTI = ['Tarvisio', 'Sauris', 'Sappada', 'Tolmezzo', 'Venzone', 'Gemona del Friuli', 'Erto e Casso', 'Forni di Sopra', 'Sutrio', 'Barcis', 'Frisanco', 'Chiusaforte'];
const CAPI = ['Udine', 'Cividale del Friuli', 'San Daniele del Friuli', 'Gemona del Friuli', 'Palmanova', 'Aquileia', 'Grado', 'Lignano Sabbiadoro', 'Trieste', 'Monfalcone', 'Gorizia', 'Pordenone', 'Sacile', 'Maniago', 'Codroipo', 'Spilimbergo', 'Tolmezzo', 'Forni di Sopra', 'Tarvisio', 'Sappada'];

let COM = [], C = {}, LUO = [], TRA = [], EVE = [], MET = null, FIU = [], GIRI = [], FOTO = { f: {}, l: {}, c: {} }, EVAGG = '2026-12-30';
const ST = { pref: new Set(), visti: new Set(), voti: {}, media: {}, seme: 1, cat: new Set(['evento', 'natura', 'curiosita', 'storia', 'bambini', 'sentiero']), tag: new Set(), km: 150, sel: 'Cividale del Friuli', tab: 'evento', chip: '', eq: 'oggi', ek: '', piano: null };
const mem = { get(k, d) { try { return JSON.parse(localStorage.getItem('freeuli-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('freeuli-' + k, JSON.stringify(v)); } catch { /* memoria non disponibile */ } } };
const Q = Object.assign({ g: 0, da: 'Udine', chi: 'bambini', t: 'mezza', att: 'sorpresa' }, mem.get('q', {}), { g: 0 });

const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const piu = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const giorno = () => iso(piu(Number(Q.g)));
const data = (s) => { const [a, m, g] = s.split('-').map(Number); return new Date(a, m - 1, g, 12); };
const breve = (s) => { const d = data(s); return GG[d.getDay()] + ' ' + d.getDate() + ' ' + MESI[d.getMonth()]; };
const nomeG = (n) => (n == 0 ? 'oggi' : n == 1 ? 'domani' : breve(iso(piu(Number(n)))));
const dist = (a, b) => Math.hypot((a[0] - b[0]) * 111, (a[1] - b[1]) * 77.5);
// Stima in auto: più lenta nei primi 20 km, poi strade veloci
const min = (a, b) => { const d = dist(a, b), k = d * 1.3; return d < 1.5 ? 5 : Math.round((5 + Math.min(k, 20) / 50 * 60 + Math.max(k - 20, 0) / 85 * 60) / 5) * 5; };
const sag = (n, col) => (C[n] ? `<svg class="sag" viewBox="${esc(C[n].vb)}" aria-hidden="true"><path d="${esc(C[n].d)}" fill="${col}"/></svg>` : '');
const ico = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const tinte = (k) => `--c:${FONDO[k] || '#0062ce'};--d:${({ evento: '#ff6058', storia: '#9a98ff', locale: '#c9a37a', ristorante: '#aeaeb4', curiosita: '#ff6fae' })[k] || COL[k] || '#4da6ff'}`;
const tess = (n, k) => `<span class="tess" style="${tinte(k)}">${sag(n, 'currentColor')}</span>`;
const wx = (z, g) => MET?.zone[z]?.g.find((x) => x.d === g);
const piove = (w) => !!w && w.r >= 60 && w.c >= 51;
const cielo = (w) => { const c = w.c; return c <= 1 ? 'sereno' : c === 2 ? 'poco nuvoloso' : c === 3 ? 'nuvoloso' : c <= 48 ? 'nebbia' : [71, 73, 75, 77, 85, 86].includes(c) ? 'neve' : c >= 95 ? 'temporali' : 'pioggia'; };
const maps = (i) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(i.k === 'ristorante' || i.k === 'locale' ? i.t + ' ' + (i.via || '') + ' ' + i.c : i.id?.startsWith('tr-') || i.k === 'natura' ? i.p.join(',') : i.t + ' ' + i.c);
const andare = (i) => 'https://www.google.com/maps/dir/?api=1&destination=' + i.p.join(',');
const avviso = (t) => { const a = $('avviso'); a.textContent = t; a.classList.add('on'); clearTimeout(avviso.t); avviso.t = setTimeout(() => a.classList.remove('on'), 2600); };
const tutti = () => [...EVE, ...LUO, ...TRA];
const trova = (id) => tutti().find((i) => i.id === id);
const attivo = (e, g) => e.a <= g && (e.b || e.a) >= g;
const ripete = (i) => (i.m ? 'Ogni anno, di solito a ' + MESI[i.m - 1] + '. Verifica le date.' : '');

function quando(e) {
  const u = !e.b || e.b === e.a ? breve(e.a) : 'fino a ' + breve(e.b);
  return (e.b && e.b !== e.a && e.a > iso(piu(0)) ? 'dal ' + breve(e.a) + ' al ' + breve(e.b) : u) + (e.o ? ', ore ' + e.o : '');
}
function sotto(i) {
  if (i.m) return ripete(i);
  if (i.a) return quando(i);
  if (i.km) return [i.g.includes('bici') ? 'Bici' : 'A piedi', String(i.km).replace('.', ',') + ' km', i.up ? '+' + i.up + ' m' : '', DIFF[i.diff] || 'difficoltà non indicata'].filter(Boolean).join(', ');
  return (i.g || []).filter((g) => g !== 'aperto' && TAGN[g]).map((g) => TAGN[g] || g).join(', ');
}

// ---------- Suggerimenti ----------
// Ogni attività ha un nome, un'icona e la regola che dice quali posti ci stanno
const AVV = /grotta|orrido|miniera|sabotino|kleine|ipogeo|mummie|bob su|speleo|sotto il lago|picotta|curiedi|greto|contrabbando|cavanata|slizza|cascatelle|strabut|glemine|pioverno|barbana|risveglio|perchten|antro|dentro la montagna|gorgazzo|rampy|coaster|barbari|trincee|trincea|slivia|anguane|tibetano|forra|fontanon|cascat|cannoniere|san michele$|torate|castello di cucagna/i;
// Le frasche aprono a periodi: "ap" elenca [dal, al, giorni della settimana]
const aperta = (i, g) => (i.ap ? i.ap.some(([a, b, G]) => (!a || a <= g) && (!b || b >= g) && (!G.length || G.includes(data(g).getDay()))) : null);
// Primo orario utile da t in poi, con almeno tre quarti d'ora prima della chiusura
const orarioF = (i, g, t) => {
  const p = i.ap?.find(([a, b, G]) => (!a || a <= g) && (!b || b >= g) && (!G.length || G.includes(data(g).getDay()))); if (!p) return null;
  const w = (p[3]?.[data(g).getDay()] || [[10.5, 12.5], [17, 19.5]]).find((x) => x[1] - .75 >= t); return w ? Math.ceil(Math.max(t, w[0]) * 2) / 2 : null;
};
const statoF = (i, g) => (!i.ap ? '' : aperta(i, g) ? 'Aperta ' + nomeG(Q.g) : !i.ap.length ? 'Nessuna apertura in programma' : 'Chiusa ' + nomeG(Q.g));
const cibo = (i) => i.k === 'ristorante' || i.k === 'locale';
const ha = (i, ...g) => g.some((x) => (i.g || []).includes(x));
const ATT = {
  sorpresa: ['Sorprendimi', '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16v4M17 18h4"/>', (i) => !cibo(i)],
  passeggiata: ['Passeggiata in natura', '<path d="M5 20c0-9 5-15 15-16 0 10-5 15-13 14M5 20c2-5 5-8 9-10"/>', (i) => i.k === 'natura' && !ha(i, 'bici', 'neve', 'esperti') && (!i.km || i.km <= 6)],
  trekking: ['Trekking', '<path d="M3 19l6.5-12 4 7 2-3L21 19z"/>', (i) => i.km >= 3 && ha(i, 'piedi')],
  bici: ['In bici', '<circle cx="6" cy="16" r="3.6"/><circle cx="18" cy="16" r="3.6"/><path d="M6 16l3.5-7h5L18 16M9.5 9L13 16h-7M14.5 9l-1-3h2.5"/>', (i) => i.km && ha(i, 'bici')],
  avventura: ['Avventura', '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', (i) => !cibo(i) && AVV.test(i.t)],
  citta: ['Visita in città', '<path d="M4 20V9l5-3v14M9 20V4l6 3v13M15 20V11h5v9M3 20h18"/>', (i) => (i.k === 'storia' || i.k === 'curiosita') && !['Sauris', 'Sappada', 'Tarvisio', 'Erto e Casso', 'Forni di Sopra', 'Sutrio', 'Pulfero', 'Barcis', 'Chiusaforte'].includes(i.c)],
  mostre: ['Musei e mostre', '<path d="M4 9l8-5 8 5zM6 9v9M10 9v9M14 9v9M18 9v9M4 20h16"/>', (i) => i.cat === 'mostre' || (ha(i, 'coperto') && /muse|galler|casa cavazzini|palazzo|biblioteca|immaginario|speleo|paff|archivio|tiere|mostr|domus/i.test(i.t))],
  eventi: ['Feste ed eventi', '<rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', (i) => !!i.a && i.cat !== 'mostre'],
  pranzo: ['Pranzo con amici', '<path d="M7 3v7a2 2 0 004 0V3M9 12v9M17 21v-8c-2 0-3-2-3-5s1-5 3-5z"/>', (i) => i.k === 'ristorante'],
  aperitivo: ['Osterie e aperitivo', '<path d="M7 3h10l-1 7a4 4 0 01-8 0zM12 14v7M8.5 21h7"/>', (i) => i.k === 'locale' && !ha(i, 'caffè', 'frasca')],
  frasche: ['Giro per frasche', '<path d="M12 21V11M12 14c-4 0-6-2-6.500-6C9.500 8 12 10 12 14zM12 11c0-4 2-6.500 6-7.500C18.500 7.500 16 10.500 12 11zM12 18c3 0 5-1.500 5.500-4.500C14.500 13.500 12 15 12 18z"/>', (i) => ha(i, 'frasca')],
  neve: ['Neve', '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>', (i) => ha(i, 'neve')]
};
// Icone per tipo di evento e di posto
const GLI = {
  mercatini: '<path d="M5 8h14l-1 12H6zM9 8V7a3 3 0 016 0v1"/>', natale: '<path d="M12 3l5 6h-2.5l4 6h-13l4-6H7zM12 15v6"/>',
  tradizioni: '<path d="M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-2 1-4 2.5-5 .3 2 1 3 2 3.500C10.5 9 10.5 6 12 3z"/>', bambini: '<path d="M12 3a5.5 6.5 0 010 13 5.5 6.5 0 010-13zM12 16v1.500c0 1.5-2 1.5-2 3.5"/>',
  concerti: '<circle cx="8" cy="17" r="3"/><path d="M11 17V5l8-2v11"/><circle cx="16" cy="14" r="3"/>', teatro: '<path d="M5 5c4.5 1.5 9.5 1.5 14 0v7c0 5-3.5 8-7 8s-7-3-7-8zM9 10.500h1.500M13.5 10.500H15M9 14.500c1.8 1.6 4.2 1.6 6 0"/>',
  curiosita: '<path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 00-3.5 10.900c.6.5 1 1.1 1 2.100h5c0-1 .4-1.6 1-2.100A6 6 0 0012 3z"/>',
  mostre: ATT.mostre[1], feste: ATT.sorpresa[1], sagre: ATT.pranzo[1], sport: ATT.trekking[1], natura: ATT.passeggiata[1], storia: ATT.citta[1], locale: ATT.aperitivo[1], ristorante: ATT.pranzo[1], evento: ATT.eventi[1], sentiero: ATT.trekking[1]
};
const AZ = {
  mappa: '<path d="M12 21c4-5 6.5-8 6.5-11.500a6.5 6.5 0 00-13 0C5.5 13 8 16 12 21z"/><circle cx="12" cy="9.5" r="2.3"/>', sito: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>',
  fonte: '<path d="M7 3h7l4 4v14H7zM10 11h5M10 15h5"/>', tel: '<path d="M6 3.500h3l1.5 4.5-2 1.500c1 2.5 3 4.5 5.5 5.500l1.5-2 4.5 1.500v3c0 1.5-1 2.5-2.5 2.500C10.5 20 4 13.5 3.5 6 3.5 4.5 4.5 3.5 6 3.500z"/>',
  salva: '<path d="M7 3.500h10V20.500l-5-4-5 4z"/>', errore: '<path d="M6 21V4M6 4.500h11l-2 4 2 4H6"/>', ora: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>', gratis: '<path d="M4 9h16v3H4zM5.500 12v8h13v-8M12 9v11M12 9c-5 0-5-5-2.500-5C11.500 4 12 9 12 9s.5-5 2.500-5C17 4 17 9 12 9z"/>', acqua: '<path d="M3.500 9c2-2 4-2 6 0s4 2 6 0 4-2 5 0M3.500 15c2-2 4-2 6 0s4 2 6 0 4-2 5 0"/>', x: '<path d="M6.5 6.500l11 11M17.5 6.500l-11 11"/>', timbro: '<path d="M5 20.500h14M6 16.500h12v-2.500c0-1-1-1.5-2-1.500h-2c0-3 1.5-3.5 1.5-6a3.5 3.5 0 00-7 0c0 2.5 1.5 3 1.5 6H8c-1 0-2 .5-2 1.500z"/>'
};
const glifo = (i) => ico(ha(i, 'frasca') ? ATT.frasche[1] : i.km ? (ha(i, 'bici') ? ATT.bici[1] : GLI.sentiero) : GLI[i.cat] || GLI[i.k]);
function rnd(s) { let h = ST.seme * 7919; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 1000) / 1000; }
function valuta(i, base, maxMin, g, att) {
  const G = i.g || [], mese = Number(g.slice(5, 7)), inv = mese >= 11 || mese <= 4, z = C[i.c]?.z ?? 0, w = wx(z, g), bag = piove(w);
  if (i.m || G.includes('racconto') || !(att ? ATT[att][2](i) : !cibo(i))) return null;
  if (G.includes('esperti') && !(att === 'avventura' && (Q.chi === 'amici' || Q.chi === 'solo'))) return null; // i racconti si leggono, non si visitano
  if (i.a) { if (!attivo(i, g)) return null; if (i.o && g === iso(new Date()) && Number(i.o.slice(0, 2)) < new Date().getHours()) return null; }
  if (i.ap && orarioF(i, g, g === iso(new Date()) ? new Date().getHours() + 1 : 0) === null) return null;
  if (G.includes('estate') && (mese < 6 || mese > 9)) return null;
  if (G.includes('neve') && !(mese === 12 || mese <= 3)) return null;
  if (Q.chi === 'bambini' && G.includes('adulti')) return null;
  if (Q.chi === 'cane' && G.includes('coperto')) return null;
  if (i.km) {
    if (i.diff === 'EE' || i.diff === 'EEA' || (!i.diff && !G.includes('bici') && i.km > (att === 'trekking' ? 25 : 12))) return null;
    if (inv && MONTI.includes(i.c)) return null;
    if (i.km > (G.includes('bici') ? { due: 14, mezza: 30, tutto: 62 } : att === 'trekking' ? { due: 7, mezza: 14, tutto: 25 } : { due: 5, mezza: 9, tutto: 17 })[Q.t]) return null;
    if (Q.chi === 'bambini' && i.km > (G.includes('bici') ? 15 : att === 'trekking' ? 8 : 5)) return null;
  }
  const m = min(base, i.p); if (m > maxMin) return null;
  let v = 10 - m / maxMin * 4 + rnd(i.id) * 5;
  if (att === 'sorpresa') v += rnd('s' + i.id) * 5 + (i.k === 'curiosita' ? 1.5 : 0);
  if (att === 'passeggiata' && G.includes('facile')) v += 1.5;
  if (cibo(i)) v += (ST.media[i.id]?.m || 0) + (G.includes('friulana') ? 1.5 : 0);
  else if (G.includes('coperto')) v += bag ? 4 : 0; else v += bag ? -7 : 1.5;
  if (i.a) v += i.a === (i.b || i.a) ? 4 : 1.5;
  if (Q.chi === 'bambini' && (i.k === 'bambini' || G.includes('bambini'))) v += 4;
  if (Q.chi === 'cane' && i.k === 'natura') v += 3;
  if (/verifica|controlla/i.test(i.x || '') && !i.a) v -= 3.5;
  if (inv && MONTI.includes(i.c) && i.k === 'natura' && !G.includes('neve')) v -= 3;
  return { i, v, m, bag, w };
}
const LIM = { due: 30, mezza: 55, tutto: 100 };
function idee(n) {
  const g = giorno(), base = C[Q.da].p, cerca = (max) => tutti().map((i) => valuta(i, base, max, g, Q.att)).filter(Boolean).sort((a, b) => b.v - a.v), out = [];
  let L = cerca(LIM[Q.t]); ST.oltre = false;
  if (!L.length) { L = cerca(130); ST.oltre = L.length > 0; }
  const prove = Q.att === 'sorpresa' ? [(x) => x.i.k === 'evento', (x) => x.i.k !== 'evento', () => true] : [() => true, () => true, () => true];
  for (const p of prove) {
    const f = L.find((x) => p(x) && !out.some((o) => o.i.c === x.i.c || (Q.att === 'sorpresa' && o.i.k === x.i.k))) || L.find((x) => p(x) && !out.includes(x)) || L.find((x) => !out.includes(x));
    if (f) out.push(f);
    if (out.length === n) break;
  }
  return out;
}
const perche = (x) => {
  const G = x.i.g || [];
  if (G.includes('esperti')) return 'Solo per esperti attrezzati';
  if (x.i.ap) return statoF(x.i, giorno()) + (x.i.tel ? ', ma chiama prima' : ', orari da confermare');
  if (cibo(x.i)) return sotto(x.i) || 'Chiama prima di andare';
  if (x.bag && G.includes('coperto')) return 'Al coperto, lì è prevista pioggia';
  if (x.bag) return 'Prendi l\'ombrello: lì è prevista pioggia';
  if (x.i.a && x.i.a === (x.i.b || x.i.a)) return 'Solo ' + nomeG(Q.g);
  return x.w ? 'Lì ' + cielo(x.w) + ', ' + x.w.M + '°' : '';
};
function voce(i, ex = '', segno) { return `<button class="voce" data-apri="${esc(i.id)}">${segno ? `<span class="tess" style="${tinte(i.k)}">${glifo(i)}</span>` : tess(i.c, i.k)}<span class="tx"><b>${esc(i.t)}</b><small>${esc(i.c)}${i.a || i.km || i.m ? ', ' + esc(sotto(i)) : ''}</small>${ex ? `<em>${esc(ex)}</em>` : ''}</span></button>`; }
const misura = (t) => { const m = Math.max(...t.split(' ').map((x) => x.length)), n = t.length; return Math.min(n < 15 ? 80 : n < 24 ? 66 : n < 34 ? 52 : n < 48 ? 42 : 34, 690 / Math.max(m, 8)); };
const notte = () => document.body.dataset.cielo === 'notte';
// Un manifesto per idea: nome, dove, perché oggi
function carta(x) {
  const i = x.i, p = PAL[tipo(i)], n = notte(), tempo = x.w ? ({ neve: 'neve', pioggia: 'pioggia', temporali: 'pioggia' })[cielo(x.w)] || '' : '';
  return `<article class="manifesto${n ? ' notte' : ''}" style="background:${n ? `color-mix(in srgb,${p[1]} 84%,#7f9be0)` : p[0]};color:${n ? p[5] : p[1]}"><div class="tx"><h1 style="font-size:min(${misura(i.t)}px,10.4dvh)">${esc(i.t)}</h1><p>${esc(i.c)}, ${x.m} min in auto</p><p class="pe">${esc([i.a || i.km ? sotto(i) : '', perche(x)].filter(Boolean).join('. '))}</p></div>${scena(tipo(i), 'sc', tempo)}<span class="timbro" style="left:22px;transform:rotate(-10deg)">Salvata</span><span class="timbro" style="right:22px;transform:rotate(10deg)">Passo</span></article>`;
}
const TRAM = [16.7, 17.5, 18.2, 19.9, 20.6, 21, 20.9, 20.1, 19.1, 18.2, 16.6, 16.4];
function mostraCielo(w) {
  const d = new Date(), o = d.getHours() + d.getMinutes() / 60, t = w ? cielo(w) : '';
  document.body.dataset.cielo = Q.g == 0 && (o > TRAM[d.getMonth()] || o < 6.5) ? 'notte' : t === 'neve' ? 'neve' : t === 'pioggia' || t === 'temporali' ? 'pioggia' : 'giorno';
}
// Il mazzo: prima le tre idee scelte, poi tutte le altre in ordine di punteggio, senza due disegni uguali di fila
function mescola() {
  const primi = idee(3), g = giorno(), base = C[Q.da].p, max = ST.oltre ? 130 : LIM[Q.t], via = new Set(primi.map((x) => x.i.id));
  const R = tutti().map((i) => valuta(i, base, max, g, Q.att)).filter((x) => x && !via.has(x.i.id)).sort((a, b) => b.v - a.v).slice(0, 80), out = [...primi];
  while (R.length) { const u = out.length ? tipo(out.at(-1).i) : '', k = R.slice(0, 12).findIndex((x) => tipo(x.i) !== u); out.push(R.splice(k < 0 ? 0 : k, 1)[0]); }
  return out;
}
function mostraOggi() {
  const w = wx(C[Q.da].z, giorno()); $('meteo').textContent = w ? w.M + '°, ' + cielo(w) : ''; mostraCielo(w);
  ST.mazzo = mescola(); ST.n = 0;
  $('riass').textContent = nomeG(Q.g)[0].toUpperCase() + nomeG(Q.g).slice(1) + ', da ' + Q.da;
  $('quante').textContent = ST.mazzo.length ? 'Mostra le idee' : 'Nessuna idea con queste scelte';
  if (ST.oltre) avviso('Vicino non c\'è nulla di adatto: queste sono più lontane');
  mostraCarta();
}
function mostraCarta() {
  const L = ST.mazzo, x = L[ST.n]; ST.idee = L.slice(ST.n, ST.n + 3); $('v-oggi').classList.toggle('vuoto', !x);
  if (!x) { $('idee').innerHTML = `<article class="manifesto" style="background:${PAL.borgo[0]};color:${PAL.borgo[1]}"><div class="tx"><h1 style="font-size:52px">Nessuna idea qui vicino</h1><p>Per ${esc(ATT[Q.att][0].toLowerCase())} con queste scelte non trovo nulla. Prova con più tempo, un altro giorno o Sorprendimi.</p></div>${scena('borgo')}</article>`; tinta(); return; }
  $('idee').innerHTML = (L[ST.n + 1] ? carta(L[ST.n + 1]) : '') + carta(x);
  const s = ST.pref.has(x.i.id); $('cuore').setAttribute('aria-pressed', s); $('cuore').setAttribute('aria-label', (s ? 'Togli dai salvati: ' : 'Salva: ') + x.i.t);
  trascina($('idee').lastElementChild); tinta();
}
// I colori della pagina seguono il manifesto
function tinta(x = ST.mazzo?.[ST.n]) {
  const b = document.body.style, p = PAL[x ? tipo(x.i) : 'borgo'];
  if (document.body.dataset.v === 'oggi') { b.setProperty('--sky', p[0]); b.setProperty('--inkc', p[1]); } else { b.removeProperty('--sky'); b.removeProperty('--inkc'); }
}
function passa(dx) {
  const c = $('idee').lastElementChild, x = ST.mazzo?.[ST.n]; if (!x || c.dataset.via) return; c.dataset.via = 1;
  if (dx > 0 && !ST.pref.has(x.i.id)) { ST.pref.add(x.i.id); salva('p', x.i.id, true); avviso('Salvato nel passaporto'); }
  c.style.transition = 'transform .32s cubic-bezier(.4,0,.7,1)'; c.style.transform = `translateX(${dx > 0 ? 130 : -130}%) rotate(${dx > 0 ? 16 : -16}deg)`;
  const pr = ST.mazzo[ST.n + 1]; if (pr) tinta(pr);
  setTimeout(() => { if (pr) { ST.n++; mostraCarta(); } else { ST.seme++; mostraOggi(); } ST.piano = null; disegna(); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 300);
}
function trascina(c) {
  let x0 = null, y0 = 0, dx = 0; const [si, no] = c.querySelectorAll('.timbro');
  c.onpointerdown = (e) => { if (e.button) return; x0 = e.clientX; y0 = e.clientY; dx = 0; c.style.transition = 'none'; };
  c.onpointermove = (e) => { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) > 6) c.setPointerCapture(e.pointerId); c.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`; si.style.opacity = Math.max(0, Math.min(1, dx / 90)); no.style.opacity = Math.max(0, Math.min(1, -dx / 90)); };
  const fine = (e) => { if (x0 === null) return; const fermo = Math.abs(dx) < 6 && Math.abs(e.clientY - y0) < 6; x0 = null; if (Math.abs(dx) > 90 && e.type === 'pointerup') return passa(dx); c.style.transition = 'transform .25s'; c.style.transform = ''; si.style.opacity = no.style.opacity = 0; if (fermo && e.type === 'pointerup') apri(ST.mazzo[ST.n].i.id); };
  c.onpointerup = fine; c.onpointercancel = fine;
}

// ---------- Itinerario ----------
const oraT = (h) => String(Math.floor(h)).padStart(2, '0') + ':' + (h % 1 ? '30' : '00');
function costruisci(anc) {
  const g = giorno(), base = C[Q.da].p;
  anc = anc || ST.idee?.[0] || idee(1)[0]; if (!anc) return null;
  const A = anc.i, usa = new Set([A.id]);
  const vicini = tutti().map((i) => valuta(i, A.p, 25, g)).filter((x) => x && !x.i.a && x.i.id !== A.id && !(x.i.km > 10)).sort((a, b) => (b.v - b.m / 6) - (a.v - a.m / 6));
  const att = () => { const f = vicini.find((x) => !usa.has(x.i.id) && x.i.t !== A.t); if (f) usa.add(f.i.id); return f?.i; };
  const sosta = (k) => LUO.filter((i) => i.k === k && !i.ap && !usa.has(i.id) && min(A.p, i.p) <= 20).sort((a, b) => (dist(A.p, a.p) - rnd(a.id) * 3 - (ST.media[a.id]?.m || 0)) - (dist(A.p, b.p) - rnd(b.id) * 3 - (ST.media[b.id]?.m || 0)))[0];
  const ad = new Date(), ore = ad.getHours() + ad.getMinutes() / 60; let h = 10;
  if (Q.g == 0) h = Math.max(10, Math.ceil((ore + anc.m / 60 + .3) * 2) / 2);
  const P = [], met = (i, t, o) => { if (i) P.push({ i, o: t, nota: o }); };
  const pausa = (t) => { const pasto = (t >= 12 && t <= 14) || (t >= 19 && t <= 21); return pasto ? [sosta('ristorante'), 'Pranzo o cena, se vuoi fermarti'] : [sosta('locale') || sosta('ristorante'), 'Una pausa']; };
  const dura = (i) => (i.km ? Math.max(1.5, Math.round(i.km / (ha(i, 'bici') ? 13 : 3.5) * 2) / 2) : 1.5);
  if (ha(A, 'frasca')) {
    // Due o tre frasche vicine, ognuna in un orario in cui è aperta, con qualcosa da vedere in mezzo
    const prossima = (t) => LUO.filter((i) => i.ap && !usa.has(i.id) && min(A.p, i.p) <= 25).map((i) => ({ i, o: orarioF(i, g, t) })).filter((x) => x.o !== null && x.o <= t + 1.5).sort((a, b) => dist(A.p, a.i.p) - dist(A.p, b.i.p))[0];
    const altra = (t, nota) => { const x = prossima(t); if (x) { usa.add(x.i.id); met(x.i, x.o, nota); return x.o; } return t; };
    const vuole = Q.t === 'tutto' ? Math.max(h, 11.5) : Math.max(h, 17), t = orarioF(A, g, vuole) ?? orarioF(A, g, h) ?? vuole;
    if (Q.t !== 'due' && t - 1.5 >= h) met(att(), t - 1.5);
    met(A, t); let u = altra(t + 1, 'Seconda frasca');
    if (Q.t === 'tutto' && u < 17) { met(att(), u + 1.5); altra(Math.max(u + 3, 17), 'Ultima frasca'); }
  } else if (cibo(A)) {
    const e = A.k === 'ristorante' ? (h <= 13.5 ? Math.max(h, 12.5) : Math.max(h, 19.5)) : Math.max(h, 18);
    if (e - 2 >= h && Q.t !== 'due') met(att(), e - 2); met(A, e); if (Q.t === 'tutto' && e + 2 <= 17) met(att(), e + 2);
  } else if (A.o) {
    const e = Number(A.o.slice(0, 2)) + Number(A.o.slice(3)) / 60;
    if (e - 4 >= h) met(att(), e - 4); if (e - 2 >= h) { const c = pausa(e - 2); met(c[0], e - 2, c[1]); }
    met(A, e);
  } else {
    const n = { due: 1, mezza: 2, tutto: 3 }[Q.t];
    met(A, h); let t = h + dura(A) + .5; const c = pausa(t); met(c[0], t, c[1]); t += 1.5;
    for (let k = 1; k < n; k++) { if (t > 18.5) break; met(att(), t); t += 2; }
  }
  const b = LUO.map((i) => valuta(i, A.p, 25, g)).filter((x) => x && (x.i.g || []).includes('coperto') && !P.some((p) => p.i.id === x.i.id)).sort((a, b2) => a.m - b2.m)[0];
  return { P, b: b?.i, base, m: anc.m, g };
}
function mostraPiano() {
  const p = ST.piano || (ST.piano = costruisci());
  if (!p) { $('piano').innerHTML = '<h1>Nessun itinerario</h1><p>Allarga il tempo a disposizione e riprova.</p><a class="cta" href="#oggi">Cambia le scelte</a>'; return; }
  const w = 'https://www.google.com/maps/dir/?api=1&origin=' + p.base.join(',') + '&destination=' + p.P.at(-1).i.p.join(',') + (p.P.length > 1 ? '&waypoints=' + p.P.slice(0, -1).map((x) => x.i.p.join(',')).join('%7C') : '');
  const guida = p.P.some((x) => ha(x.i, 'frasca')) ? '<div class="nota"><b>Chi guida non beve.</b> Gli orari delle frasche cambiano spesso: chiama prima di partire.</div>' : '';
  $('piano').innerHTML = `<h1>${esc((p.P.find((x) => !x.nota) || p.P[0]).i.c)}, ${esc(nomeG(Q.g))}</h1><p class="muto">Da ${esc(Q.da)}, circa ${p.m} min in auto. Orari indicativi.</p>
  <ol class="piano">${p.P.map((x, k) => `<li><span class="tappa" aria-hidden="true">${k + 1}</span><button data-apri="${esc(x.i.id)}"><time>${oraT(x.o)}</time><strong>${esc(x.i.t)}</strong><span class="muto">${esc(x.nota ? x.nota + ', a ' + x.i.c : x.i.c + '. ' + (x.i.x || sotto(x.i)))}</span></button></li>`).join('')}</ol>${guida}
  ${p.b ? `<div class="nota"><b>In alternativa, al coperto:</b> ${esc(p.b.t)}, a ${esc(p.b.c)}.</div>` : ''}
  <div class="due"><a class="cta" href="${esc(w)}" target="_blank" rel="noopener">Apri in Maps</a><button class="cta sec" id="cambia">Cambia idea</button></div>
  <p class="muto">Controlla sempre orari, meteo e apertura prima di partire.</p>
  ${contesto(p)}`;
  caricaFoto();
  $('cambia').onclick = () => { ST.seme++; mostraOggi(); ST.piano = costruisci(); mostraPiano(); disegna(); };
}

// ---------- Itinerari pronti ----------
const KG = { borghi: ['Borghi', 'storia', ATT.citta[1]], bambini: ['Con i bambini', 'bambini', GLI.bambini], natura: ['Natura', 'natura', ATT.passeggiata[1]], storia: ['Storia', 'storia', ATT.citta[1]], frasche: ['Frasche', 'locale', ATT.frasche[1]] };
const durata = (g) => (g.gg.length === 1 ? 'Un giorno' : g.gg.length + ' giorni') + ', ' + g.gg.reduce((n, d) => n + d.p.length, 0) + ' tappe';
const rigaGiro = (g) => `<a class="voce" href="#giro-${esc(g.id)}"><span class="tess" style="${tinte(KG[g.k][1])}">${ico(KG[g.k][2])}</span><span class="tx"><b>${esc(g.t)}</b><small>${durata(g)}</small><em>${esc(g.x)}</em></span></a>`;
function mostraGiri() {
  $('giri').innerHTML = '<h1>Itinerari pronti</h1><p class="muto">Giornate già pensate, con le tappe in ordine e la mappa.</p>' + Object.keys(KG).map((k) => [k, GIRI.filter((g) => g.k === k)]).filter((x) => x[1].length).map(([k, L]) => `<h2 class="titoletto">${KG[k][0]}</h2><div class="elenco">${L.map(rigaGiro).join('')}</div>`).join('');
}
const tappeG = (g) => g.gg.map((d) => d.p.map(trova).filter(Boolean));
const rotta = (P) => 'https://www.google.com/maps/dir/?api=1&destination=' + P.at(-1).p.join(',') + (P.length > 1 ? '&waypoints=' + P.slice(0, -1).map((i) => i.p.join(',')).join('%7C') : '');
function mostraGiro() {
  const g = GIRI.find((x) => x.id === ST.giro); if (!g) { location.hash = 'giri'; return; }
  const T = tappeG(g), og = iso(piu(0)), K = [...new Set(T.flat().flatMap((i) => (FOTO.l[i.id] || []).slice(0, 1)))].filter((k) => FOTO.f[k]).slice(0, 4); let n = 0;
  $('giro').innerHTML = `<h1>${esc(g.t)}</h1><p>${esc(g.x)}</p>${galleria(K)}${g.n ? `<div class="nota">${esc(g.n)}</div>` : ''}${g.k === 'frasche' ? '<div class="nota"><b>Chi guida non beve.</b> Le frasche cambiano orari spesso: chiama prima di partire.</div>' : ''}
  ${g.gg.map((d, k) => `<section class="giorno"><h2>${g.gg.length > 1 ? 'Giorno ' + (k + 1) + ': ' : ''}${esc(d.t)}</h2><p class="muto">${esc(d.x)}</p><ol class="piano">${T[k].map((i, j) => `<li><span class="tappa" aria-hidden="true">${++n}</span><button data-apri="${esc(i.id)}"><strong>${esc(i.t)}</strong><span class="muto">${esc([i.c + (j ? ', ' + min(T[k][j - 1].p, i.p) + ' min dalla tappa prima' : ''), i.ap ? (aperta(i, og) ? 'Aperta oggi' : i.ap.length ? 'Oggi chiusa' : 'Nessuna apertura in programma') : ''].filter(Boolean).join('. '))}</span><span>${esc(i.x || '')}</span></button></li>`).join('')}</ol><a class="cta${k ? ' sec' : ''}" href="${esc(rotta(T[k]))}" target="_blank" rel="noopener">${g.gg.length > 1 ? 'Giorno ' + (k + 1) + ' in Maps' : 'Apri in Maps'}</a></section>`).join('')}
  <p class="muto">Tappe ispirate da <a href="${esc(https(g.s))}" target="_blank" rel="noopener">${esc(g.s.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])}</a>. Verifica aperture e strade prima di partire.</p>`;
  caricaFoto();
}

// ---------- Contesto: foto, aspettative, contatti, curiosità, eventi ----------
const fotoDi = (i) => [...new Set([...(FOTO.l[i.id] || []), ...(FOTO.c[i.c] || [])])].filter((k) => FOTO.f[k]);
// Le foto stanno in pacchetti, uno per comune: si scaricano solo quando servono
const PAC = {}, ATTESA = {};
function caricaFoto() {
  const P = new Set([...document.querySelectorAll('img[data-foto]')].map((x) => FOTO.f[x.dataset.foto]?.p));
  for (const p of P) (ATTESA[p] ||= fetch('foto/' + Number(p) + '.json').then((r) => { if (!r.ok) throw new Error('foto'); return r.json(); }).then((d) => { PAC[p] = d; })).then(() => {
    document.querySelectorAll('img[data-foto]').forEach((x) => { const b = PAC[p][x.dataset.foto]; if (b) { x.src = 'data:image/webp;base64,' + b; x.removeAttribute('data-foto'); } });
  }).catch(() => { delete ATTESA[p]; document.querySelectorAll('img[data-foto]').forEach((x) => { if (FOTO.f[x.dataset.foto]?.p === p) x.closest('figure').remove(); }); });
}
const didasc = (k) => { const f = FOTO.f[k]; return `<figcaption>${esc(f.t)}<a href="${esc(https(f.u))}" target="_blank" rel="noopener">Foto ${esc(f.a)}, ${esc(f.l)}</a></figcaption>`; };
const fig = (k) => `<figure><img ${PAC[FOTO.f[k].p]?.[k] ? `src="data:image/webp;base64,${PAC[FOTO.f[k].p][k]}"` : `data-foto="${esc(k)}"`} alt="${esc(FOTO.f[k].t)}" width="${FOTO.f[k].w}" height="${FOTO.f[k].h}" decoding="async">${didasc(k)}</figure>`;
function galleria(K) { return K.length ? `<div class="foto${K.length === 1 ? ' una' : ''}" role="group" aria-label="Foto" tabindex="0">${K.map(fig).join('')}</div>` : ''; }
// Cosa aspettarsi: solo ciò che si ricava dai dati della scheda
function aspetta(i) {
  const R = [], G = i.g || [], add = (ic, t) => R.push(`<li>${ico(ic)}<span>${esc(t)}</span></li>`), mese = Number(giorno().slice(5, 7)), inv = mese >= 11 || mese <= 3;
  if (i.a) add(ATT.eventi[1], quando(i));
  if (i.km) add(ha(i, 'bici') ? ATT.bici[1] : GLI.sentiero, sotto(i));
  if (i.km) { const h = i.km / (ha(i, 'bici') ? 13 : 3.5) + (i.up || 0) / 600; add(AZ.ora, 'Circa ' + (h < 1 ? Math.max(10, Math.round(h * 6) * 10) + ' minuti' : String(Math.round(h * 2) / 2).replace('.', ',') + (h < 1.25 ? ' ora' : ' ore')) + ' in movimento, soste escluse'); }
  if (G.includes('coperto')) add(ATT.citta[1], 'Al coperto: va bene anche con la pioggia');
  else if (!cibo(i) && !i.a) add(ATT.sorpresa[1], "All'aperto" + (inv ? ': vestiti a strati, in questa stagione fa buio presto' : ''));
  if (G.includes('gratis')) add(AZ.gratis, 'Gratis');
  if (G.includes('facile')) add(ATT.passeggiata[1], 'Facile, senza difficoltà particolari');
  if (G.includes('acqua')) add(AZ.acqua, "Vicino all'acqua");
  if (G.includes('panorama')) add(GLI.sentiero, 'Si va per il panorama');
  if (i.k === 'bambini' || G.includes('bambini')) add(GLI.bambini, 'Adatto ai bambini');
  if (G.includes('esperti')) add(GLI.sentiero, 'Solo per esperti attrezzati');
  if (i.ap) { add(AZ.ora, statoF(i, giorno())); add(ATT.frasche[1], 'Cerca il ramo di alloro alla porta: vuol dire che si serve il vino di casa'); }
  if (cibo(i)) { const c = G.filter((g) => TAGN[g] && g !== 'aperto').map((g) => TAGN[g]); if (c.length) add(GLI[i.k], c.join(', ')); }
  return R.length ? `<ul class="attesa">${R.slice(0, 5).join('')}</ul>` : '';
}
function contatti(i) {
  const web = https(i.web || i.w), prog = i.a ? https(i.u) : '';
  const L = [i.ore ? `<div>${ico(AZ.ora)}<span>${orari(i.ore)}<small>${i.ap ? statoF(i, giorno()) + '. Orari da FrascheTour, da confermare' : 'Orari indicati, da confermare'}</small></span></div>` : '', i.via ? `<div>${ico(AZ.mappa)}<span>${esc(i.via)}, ${esc(i.c)}</span></div>` : '',
    i.tel ? `<a href="tel:${esc(i.tel.replace(/[^+\d]/g, ''))}">${ico(AZ.tel)}<span>${esc(i.tel)}</span></a>` : '', web ? `<a href="${esc(web)}" target="_blank" rel="noopener">${ico(AZ.sito)}<span>${esc(web.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])}</span></a>` : '',
    prog ? `<a href="${esc(prog)}" target="_blank" rel="noopener">${ico(AZ.fonte)}<span>Programma dell'evento</span></a>` : '',
    `<a href="${esc(i.km ? andare(i) : maps(i))}" target="_blank" rel="noopener">${ico(AZ.mappa)}<span>${cibo(i) ? 'Foto e recensioni su Maps' : 'Foto e indicazioni su Maps'}</span></a>`].filter(Boolean);
  return `<div class="contatti">${L.join('')}</div>`;
}
function contesto(p) {
  const A = p.P.find((x) => !x.nota).i, c = A.c, og = giorno(), fine = iso(new Date(data(og).getTime() + 14 * 864e5)), tappe = new Set(p.P.map((x) => x.i.id)), viste = new Set();
  const prendi = (i, n) => { const proprie = FOTO.l[i.id] || [], K = (i === A ? fotoDi(i) : proprie.filter((k) => FOTO.f[k])).filter((k) => !viste.has(k)).slice(0, n); K.forEach((k) => viste.add(k)); return K; };
  const eroe = prendi(A, 5);
  const blocco = (i) => { const K = i === A ? [] : prendi(i, 3); return `<section class="posto"><small>${esc(i.km ? 'Sentieri e bici' : NOME[i.k])}, ${esc(i.c)}</small><h3>${esc(i.t)}</h3>${galleria(K)}${i.x ? `<p>${esc(i.x)}</p>` : ''}${aspetta(i)}${contatti(i)}</section>`; };
  const storie = LUO.filter((i) => i.c === c && (i.k === 'curiosita' || (i.k === 'storia' && !tappe.has(i.id))) && !tappe.has(i.id)).sort((a, b) => (a.k === 'curiosita' ? 0 : 1) - (b.k === 'curiosita' ? 0 : 1) || rnd(a.id) - rnd(b.id)).slice(0, 3);
  const ev = EVE.filter((e) => e.a && !tappe.has(e.id) && e.a <= fine && (e.b || e.a) >= og && dist(C[e.c].p, A.p) < 15).sort((a, b) => (a.c === c ? 0 : 1) - (b.c === c ? 0 : 1) || (a.a < og ? 1 : 0) - (b.a < og ? 1 : 0) || a.a.localeCompare(b.a)).slice(0, 4);
  const nome = c + ' ' + ({ UD: 'Udine', PN: 'Pordenone', GO: 'Gorizia', TS: 'Trieste' })[C[c].pr];
  return `<div class="contesto"><h2>Cosa aspettarti</h2>${galleria(eroe)}${p.P.map((x) => blocco(x.i)).join('')}
  ${storie.length ? `<h2>Da sapere su ${esc(c)}</h2><div class="elenco">${storie.map((i) => `<button class="voce" data-apri="${esc(i.id)}"><span class="tess" style="${tinte(i.k)}">${glifo(i)}</span><span class="tx"><b>${esc(i.t)}</b><em>${esc(i.x || '')}</em></span></button>`).join('')}</div>` : ''}
  <h2>In zona nei prossimi giorni</h2>${ev.length ? `<div class="elenco">${ev.map((i) => voce(i, '', true)).join('')}</div>` : '<p class="muto">Nessun evento vicino in elenco nelle prossime due settimane.</p>'}
  <div class="due"><a class="cta sec" href="https://news.google.com/search?q=${encodeURIComponent('"' + c + '" ' + nome.split(' ').pop())}&hl=it&gl=IT&ceid=IT:it" target="_blank" rel="noopener">Ultime notizie</a><a class="cta sec" href="#comune-${esc(C[c].id)}">Tutto su ${esc(c)}</a></div></div>`;
}

// ---------- Scheda di dettaglio ----------
function cuore(i) { const s = ST.pref.has(i.id); return `<button data-pref="${esc(i.id)}" aria-pressed="${s}">${ico(AZ.salva)}${s ? 'Salvato' : 'Salva'}</button>`; }
function stelle(i) { const v = ST.voti[i.id] || 0; return `<span class="stelle" role="group" aria-label="Il tuo voto">${[1, 2, 3, 4, 5].map((n) => `<button data-voto="${esc(i.id)}" data-n="${n}" class="${n <= v ? 'on' : ''}" aria-label="${n} su 5">${n <= v ? '★' : '☆'}</button>`).join('')}</span>`; }
const orari = (o) => esc(o).replace(/Mo/g, 'lun').replace(/Tu/g, 'mar').replace(/We/g, 'mer').replace(/Th/g, 'gio').replace(/Fr/g, 'ven').replace(/Sa/g, 'sab').replace(/Su/g, 'dom').replace(/PH/g, 'festivi').replace(/\bJan\b/g, 'gen').replace(/\bMay\b/g, 'mag').replace(/\bJun\b/g, 'giu').replace(/\bJul\b/g, 'lug').replace(/\bAug\b/g, 'ago').replace(/\bSep\b/g, 'set').replace(/\bOct\b/g, 'ott').replace(/\bDec\b/g, 'dic').replace(/\bFeb\b/g, 'feb').replace(/\bMar\b/g, 'mar.').replace(/\bApr\b/g, 'apr').replace(/\bNov\b/g, 'nov').replace(/\boff\b|\bclosed\b/g, 'chiuso').replace(/24\/7/, 'sempre aperto');
function corpo(i) {
  const mangia = cibo(i), me = ST.media[i.id], f = https(i.s || i.u || ''), web = https(i.web || i.w), az = (u, ic, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${ico(AZ[ic])}${t}</a>`;
  const G = (i.g || []).filter((g) => TAGN[g] && !['piedi', 'bici'].includes(g)).map((g) => TAGN[g]).join(', ');
  const R = [i.a ? ['Quando', esc(quando(i))] : i.m ? ['Quando', esc(ripete(i))] : 0, i.km ? ['Percorso', esc(sotto(i))] : 0, i.km && (i.da || i.a_) ? ['Tratta', esc([i.da, i.a_].filter(Boolean).join(' → '))] : 0, i.via ? ['Indirizzo', esc(i.via)] : 0, i.ap ? ['Oggi', esc(statoF(i, iso(piu(0))).replace(/ (oggi|domani|dom|lun|mar|mer|gio|ven|sab).*$/, ''))] : 0, i.ore ? ['Orari indicati', orari(i.ore)] : 0, i.tel ? ['Telefono', esc(i.tel)] : 0, G ? ['Caratteristiche', esc(G)] : 0,
    mangia ? ['Il tuo voto', stelle(i) + `<span class="muto">${me ? 'Media ' + me.m.toFixed(1).replace('.', ',') + ', ' + me.n + (me.n === 1 ? ' voto' : ' voti') : 'Ancora nessun voto'}</span>`] : 0].filter(Boolean);
  return `${galleria((FOTO.l[i.id] || []).filter((k) => FOTO.f[k]).slice(0, 4)) || `<div class="quadro" style="background:${PAL[tipo(i)][0]}">${scena(tipo(i))}</div>`}${i.x ? `<p>${esc(i.x)}</p>` : ''}
  <div class="azioni">${az(i.km ? andare(i) : maps(i), 'mappa', mangia ? 'Recensioni su Maps' : i.km ? 'Vai alla partenza' : 'Apri in Maps')}${i.tel ? `<a href="tel:${esc(i.tel.replace(/[^+\d]/g, ''))}">${ico(AZ.tel)}Chiama</a>` : ''}${web ? az(web, 'sito', 'Sito') : ''}${f ? az(f, 'fonte', i.u ? 'Programma' : 'Fonte') : ''}${cuore(i)}</div>
  ${i.km ? '<div class="nota">Prima di partire controlla meteo, neve e percorribilità del sentiero.</div>' : ''}
  ${R.length ? `<dl>${R.map((r) => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>` : ''}`;
}
function apri(id) {
  const i = trova(id); if (!i) return; const su = $('scheda').open && ST.ap === id ? $('scheda').scrollTop : 0;
  ST.ap = id; $('s-form').hidden = true;
  $('s-in').innerHTML = `<div class="riga"><div><span class="muto">${esc(i.km ? 'Sentieri e bici' : NOME[i.k])}, ${esc(i.c)}</span><h2 id="s-t" tabindex="-1" autofocus>${esc(i.t)}</h2></div><button class="tondo" data-chiudi aria-label="Chiudi">${ico(AZ.x)}</button></div>${corpo(i)}<div class="due"><button class="cta" data-piano="${esc(id)}">Crea itinerario</button><a class="cta sec" data-chiudi href="#comune-${esc(C[i.c].id)}">${C[i.c].ok ? 'Vai al comune' : 'Vedi la zona'}</a></div><button class="link" data-segnala="${esc(id)}">Segnala un errore</button>`;
  caricaFoto();
  if (!$('scheda').open) $('scheda').showModal();
  $('scheda').scrollTop = su;
}

// ---------- Comune ----------
function mostraComune() {
  const c = C[ST.sel], tab = ST.tab, tutte = tutti().filter((i) => i.c === c.n || i.anche?.includes(c.n)), og = iso(new Date());
  let L = tutte.filter((i) => i.k === tab && !(i.a && (i.b || i.a) < og) && !(i.m && tutte.some((x) => x.a && x.t === i.t && (x.b || x.a) >= og)));
  if (tab === 'evento') L.sort((a, b) => (a.m ? 1 : 0) - (b.m ? 1 : 0) || (a.a || '').localeCompare(b.a || '') || (a.m || 0) - (b.m || 0));
  if (tab === 'ristorante' || tab === 'locale') L.sort((a, b) => (ST.media[b.id]?.m || 0) - (ST.media[a.id]?.m || 0) || (b.ap ? 1 : 0) - (a.ap ? 1 : 0));
  const chips = [...new Set(L.flatMap((i) => i.g || []))].filter((g) => TAGN[g]);
  if (ST.chip) L = L.filter((i) => (i.g || []).includes(ST.chip));
  const vic = COM.filter((x) => x.ok && x.n !== c.n).sort((a, b) => dist(a.p, c.p) - dist(b.p, c.p)).slice(0, 3);
  const altri = EVE.filter((e) => e.a && e.c !== c.n && (e.b || e.a) >= og && dist(C[e.c].p, c.p) < 22).sort((a, b) => dist(C[a.c].p, c.p) - dist(C[b.c].p, c.p)).slice(0, 5);
  const top = $('vista').scrollTop, sx = document.querySelector('.tabs')?.scrollLeft || 0;
  const visto = ST.visti.has(c.n), freccia = ico('<path d="M14.5 5l-7 7 7 7"/>');
  const riga = (i) => { const me = ST.media[i.id]; return `<button class="voce" data-apri="${esc(i.id)}"><span class="tess" style="${tinte(i.k)}">${glifo(i)}</span><span class="tx"><b>${esc(i.t)}</b><small>${esc(cibo(i) ? [i.ap ? (aperta(i, og) ? 'Aperta oggi' : i.ap.length ? 'Oggi chiusa' : 'Nessuna apertura in programma') : '', i.via, me ? '★ ' + me.m.toFixed(1).replace('.', ',') : ''].filter(Boolean).join(', ') || sotto(i) : sotto(i))}</small>${i.x ? `<em>${esc(i.x)}</em>` : ''}</span></button>`; };
  $('v-comune').innerHTML = `<div class="testata"><div class="riga"><a class="tondo" href="#mappa" aria-label="Torna alla mappa">${freccia}</a><button class="tondo" data-timbra="${esc(c.n)}" aria-pressed="${visto}" aria-label="${visto ? 'Togli il timbro' : 'Timbra: ci sono stato'}">${ico(AZ.timbro)}</button></div>${sag(c.n, '#fff')}<h1>${esc(c.n)}</h1><p>${c.n === Q.da ? 'Il tuo punto di partenza' : 'Circa ' + min(C[Q.da].p, c.p) + ' min da ' + esc(Q.da)}${visto ? ', già visitato' : ''}</p></div>` +
  (c.ok ? `<div class="scorri chips tabs" role="group" aria-label="Sezioni">${TAB.map((t) => `<button data-tab="${t[0]}" aria-pressed="${t[0] === tab}">${ico(GLI[t[0]])}${t[1]}</button>`).join('')}</div>` : '') +
  `<div class="corpo" style="padding-top:${c.ok ? 0 : 20}px">${c.ok ? `<div class="riga" style="margin:0"><h2>${esc(NOME[tab])}</h2>${chips.length > 1 || ST.chip ? `<select class="filtra" id="c-chip" aria-label="Filtra"><option value="">Mostra tutto</option>${chips.map((g) => `<option value="${esc(g)}"${ST.chip === g ? ' selected' : ''}>${TAGN[g]}</option>`).join('')}</select>` : ''}</div>` : '<p>La scheda completa di questo comune è in arrivo. Intanto ecco cosa abbiamo già e i posti pronti più vicini.</p>'}
  <div class="elenco">${(c.ok ? L : tutte.filter((i) => !i.m && !(i.a && (i.b || i.a) < og))).map(riga).join('') || (c.ok ? '<p class="muto">Nulla in questa categoria, per ora.</p>' : '')}</div>
  ${(tab === 'ristorante' || tab === 'locale') && c.ok ? '<p class="muto">Prima quelli che hai votato meglio, poi le frasche e i locali con più informazioni. Chiama prima di andare.</p>' : ''}
  ${(!c.ok || tab === 'evento') && altri.length ? `<h2>Eventi vicini</h2><div class="elenco">${altri.map((i) => voce(i)).join('')}</div>` : ''}
  ${c.ok ? '' : `<h2>Vicino a ${esc(c.n)}</h2><div class="elenco">${vic.map((v) => `<a class="voce" href="#comune-${esc(v.id)}">${tess(v.n)}<span class="tx"><b>${esc(v.n)}</b><small>Circa ${min(c.p, v.p)} min</small></span></a>`).join('')}</div>`}
  </div>`;
  const sc = $('c-chip'); if (sc) sc.onchange = () => { ST.chip = sc.value; mostraComune(); disegna(); };
  const tb = document.querySelector('.tabs'); if (tb) tb.scrollLeft = sx; $('vista').scrollTop = top;
}

// ---------- Eventi ----------
function mostraEventi() {
  const og = iso(piu(0)), dow = new Date().getDay(), sab = dow === 0 ? 0 : 6 - dow;
  const per = { oggi: [og, og], domani: [iso(piu(1)), iso(piu(1))], weekend: [iso(piu(sab)), iso(piu(dow === 0 ? 0 : sab + 1))], settimana: [og, iso(piu(7))], tutti: [og, '2999'] };
  $('e-q').innerHTML = [['oggi', 'Oggi'], ['domani', 'Domani'], ['weekend', 'Weekend'], ['settimana', '7 giorni'], ['tutti', 'Tutti']].map((x) => `<button data-eq="${x[0]}" aria-pressed="${ST.eq === x[0]}">${x[1]}</button>`).join('');
  const [a, b] = per[ST.eq]; let L = EVE.filter((e) => e.a && e.a <= b && (e.b || e.a) >= a);
  const ks = [...new Set(L.map((e) => e.cat))].sort();
  const ex = $('e-k').scrollLeft;
  $('e-k').innerHTML = [['', 'Tutti'], ['*b', 'Per bambini'], ['*g', 'Gratis'], ...ks.filter((k) => k !== 'bambini').map((k) => [k, k[0].toUpperCase() + k.slice(1)])].map((x) => `<button data-ek="${esc(x[0])}" aria-pressed="${ST.ek === x[0]}">${GLI[x[0]] ? ico(GLI[x[0]]) : ''}${esc(x[1])}</button>`).join('');
  $('e-k').scrollLeft = ex;
  if (ST.ek === '*b') L = L.filter((e) => e.g.includes('bambini')); else if (ST.ek === '*g') L = L.filter((e) => e.g.includes('gratis')); else if (ST.ek) L = L.filter((e) => e.cat === ST.ek);
  L.sort((x, y) => (x.a < a ? 1 : 0) - (y.a < a ? 1 : 0) || x.a.localeCompare(y.a) || dist(C[x.c].p, C[Q.da].p) - dist(C[y.c].p, C[Q.da].p));
  const q = $('e-cerca').value.trim().toLowerCase(); if (q) L = L.filter((e) => (e.t + ' ' + e.c + ' ' + (e.x || '')).toLowerCase().includes(q));
  const gr = new Map(); for (const e of L) { const k = e.a < a ? 'corso' : e.a; if (!gr.has(k)) gr.set(k, []); gr.get(k).push(e); }
  for (const x of gr.values()) x.sort((m, n) => (m.o || '99').localeCompare(n.o || '99'));
  const cap = (s) => s[0].toUpperCase() + s.slice(1), lungo = (e) => e.b && e.b !== e.a;
  $('e-lista').innerHTML = [...gr].map(([k, x]) => `<h2 class="titoletto">${k === 'corso' ? 'Già in corso' : k === og ? 'Oggi' : k === iso(piu(1)) ? 'Domani' : cap(breve(k))}<span>${x.length}</span></h2><div class="elenco">${x.map((e) => `<button class="voce" data-apri="${esc(e.id)}"><span class="tess" style="${tinte('evento')}">${glifo(e)}</span><span class="tx"><b>${esc(e.t)}</b><small>${esc(e.c)}${lungo(e) ? ', fino a ' + breve(e.b) : ''}</small>${e.x ? `<em>${esc(e.x)}</em>` : ''}</span>${e.o && !(k === 'corso') ? `<time>${esc(e.o)}</time>` : ''}</button>`).join('')}</div>`).join('') || `<div class="elenco"><p>${q ? 'Nessun evento per “' + esc(q) + '” in questo periodo.' : 'Nessun evento trovato con questi filtri.'}</p></div>${ST.eq !== 'tutti' ? '<button class="cta sec" data-eq="tutti">Cerca in tutte le date</button>' : ''}`;
  $('e-agg').textContent = 'Elenco aggiornato il ' + breve(EVAGG) + '. Verifica sempre sul programma ufficiale.';
}

// ---------- Passaporto ----------
const GOAL = [['Città murate', ['Palmanova', 'Venzone', "Gradisca d'Isonzo", 'Cividale del Friuli']], ['Tocca il mare', ['Grado', 'Lignano Sabbiadoro', 'Marano Lagunare', 'Monfalcone', 'Duino Aurisina', 'Trieste', 'Muggia']], ['Alta montagna', ['Sauris', 'Sappada', 'Forni di Sopra', 'Forni Avoltri', 'Tarvisio']], ['Patrimonio UNESCO', ['Aquileia', 'Cividale del Friuli', 'Palmanova']]];
function mostraPass() {
  $('p-n').textContent = ST.visti.size;
  if (!$('p-mappa').firstChild) $('p-mappa').innerHTML = `<svg viewBox="-10 -10 1020 983" role="img" aria-label="Comuni visitati">${COM.map((c) => `<path d="${esc(c.d)}" data-timbra="${esc(c.n)}"><title>${esc(c.n)}</title></path>`).join('')}</svg>`;
  document.querySelectorAll('#p-mappa path').forEach((p) => p.classList.toggle('on', ST.visti.has(p.dataset.timbra)));
  $('p-goal').innerHTML = GOAL.map((g) => { const n = g[1].filter((x) => ST.visti.has(x)).length; return `<div class="goal"><i style="--w:${n / g[1].length * 100}%">${n}/${g[1].length}</i>${g[0]}</div>`; }).join('');
  const P = [...ST.pref].map(trova).filter(Boolean);
  $('p-pref').innerHTML = P.map((i) => voce(i)).join('') || '<p class="muto">Tocca Salva su un posto o un evento e lo ritrovi qui.</p>';
  $('p-salva').textContent = DB ? 'Salvato nel tuo account: lo ritrovi su telefono e computer.' : 'Salvato solo su questo dispositivo.';
}

// ---------- Mappa ----------
let M, polig = {}, gr, etich, mare, riv = [];
const raggio = () => { const z = M.getZoom(); return z < 9.5 ? 4.5 : z < 11 ? 6 : 8; };
function creaMappa() {
  if (!window.L) { $('carta').textContent = 'La mappa non si è caricata. Ricarica la pagina.'; return; }
  M = L.map('carta', { zoomControl: false, minZoom: 8, maxZoom: 16, zoomSnap: .25, maxBounds: [[45.2, 11.9], [47, 14.4]], attributionControl: true });
  M.attributionControl.setPosition(innerWidth < 900 ? 'topleft' : 'bottomright').setPrefix(false).addAttribution('Dati © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>, confini openpolis/ISTAT');
  L.control.zoom({ position: 'topright' }).addTo(M);
  mare = L.polygon([[45.64, 13.12], [45.63, 13.05], [45.59, 12.88], [45.5, 12.65], [45.43, 12.43], [45.2, 12.3], [44.6, 12.3], [44.6, 13.8], [45.08, 13.63], [45.22, 13.59], [45.32, 13.55], [45.43, 13.51], [45.49, 13.49], [45.53, 13.56], [45.54, 13.66], [45.55, 13.72], [45.59, 13.72], [45.63, 13.78], [45.8, 13.56], [45.74, 13.4]], { weight: 0, fillOpacity: 1, interactive: false }).addTo(M);
  M.on('zoomend', () => { const r = raggio(); gr.eachLayer((l) => { if (l.options.punto) l.setRadius(r + l.options.punto); }); });
  for (const c of COM) { polig[c.n] = L.polygon(c.g, { weight: 1, fillOpacity: 1 }).addTo(M).on('click', () => clicC(c.n)); }
  for (const f of FIU) riv.push(L.polyline(f, { weight: 1.5, interactive: false }).addTo(M));
  gr = L.layerGroup().addTo(M); etich = L.layerGroup().addTo(M);
  const nomi = () => { etich.clearLayers(); const z = M.getZoom(); COM.filter((c) => (z >= 11 ? M.getBounds().contains(c.p) : c.ok && (z >= 9.6 || (z >= 8.4 && CAPI.includes(c.n)) || ['Udine', 'Trieste', 'Pordenone', 'Tarvisio', 'Tolmezzo', 'Lignano Sabbiadoro', 'Sappada'].includes(c.n)))).forEach((c) => L.tooltip({ permanent: true, direction: 'top', className: 'nome', offset: [0, -2], interactive: false }).setLatLng(c.p).setContent(esc(c.n.replace(' del Friuli', '').replace(' Sabbiadoro', ''))).addTo(etich)); };
  M.on('zoomend moveend', nomi);
  M.fitBounds([[45.58, 12.32], [46.65, 13.92]]);
}
function clicC(n) {
  if (document.body.dataset.v === 'passaporto') return timbra(n);
  ST.sel = n;
  if (document.body.dataset.v === 'mappa') { mostraScelto(); colora(); } else location.hash = 'comune-' + C[n].id;
}
const buio = () => getComputedStyle(document.documentElement).colorScheme === 'dark' || (document.documentElement.dataset.theme !== 'light' && matchMedia('(prefers-color-scheme:dark)').matches);
function colora() {
  if (!M) return; const b = buio(), v = document.body.dataset.v; mare.setStyle({ fillColor: b ? '#0b2f3a' : '#6cc0bd' }); riv.forEach((r) => r.setStyle({ color: b ? '#2e8793' : '#5fb9bd' }));
  for (const c of COM) {
    const s = c.n === ST.sel && (v === 'mappa' || v === 'comune');
    const f = v === 'passaporto' ? (ST.visti.has(c.n) ? '#e8552d' : b ? '#2c5a62' : '#fff3cf') : s ? '#f0533a' : c.ok ? (b ? '#2c6a6c' : '#fff1d2') : b ? '#1d4c55' : '#d5efe4';
    polig[c.n].setStyle({ fillColor: f, color: s ? (b ? '#fff' : '#0f4650') : b ? '#0f3b44' : '#8fd0c4', weight: s ? 2.5 : 1 }); if (s) polig[c.n].bringToFront();
  }
}
function filtrati() {
  const og = giorno();
  return tutti().filter((i) => {
    const k = i.km ? 'sentiero' : i.k; if (i.m || !ST.cat.has(k)) return false;
    if (i.a && !(i.a <= iso(piu(7)) && (i.b || i.a) >= og)) return false;
    for (const t of ST.tag) if (!(i.g || []).includes(t) && !(t === 'bambini' && i.k === 'bambini')) return false;
    return ST.km >= 150 || dist(C[Q.da].p, i.p) <= ST.km;
  });
}
function disegna() {
  if (!M) return; gr.clearLayers(); colora();
  const v = document.body.dataset.v, segna = (i) => L.circleMarker(i.p, { radius: raggio(), punto: .01, color: '#fff', weight: 1.5, fillColor: COL[i.k], fillOpacity: 1 }).addTo(gr).bindTooltip(esc(i.t)).on('click', () => apri(i.id));
  const linea = (t, w = 4) => { t.seg.forEach((s) => L.polyline(s, { color: t.g.includes('bici') ? '#0071e3' : '#248a3d', weight: w, dashArray: t.g.includes('bici') ? null : '2 7' }).addTo(gr).bindTooltip(esc(t.t)).on('click', () => apri(t.id))); };
  if (v === 'itinerario' && ST.piano) {
    const p = ST.piano, pts = [p.base, ...p.P.map((x) => x.i.p)];
    L.polyline(pts, { color: '#e8552d', weight: 5, dashArray: '1 10', lineCap: 'round' }).addTo(gr);
    L.circleMarker(p.base, { radius: 7, color: '#fff', weight: 2, fillColor: '#1d1d1f', fillOpacity: 1 }).addTo(gr);
    const visti = {}; p.P.forEach((x, k) => { const q = x.i.p, key = q.map((n) => n.toFixed(3)).join(); visti[key] = (visti[key] || 0) + 1; L.marker(q, { icon: L.divIcon({ className: 'tappa', html: String(k + 1), iconAnchor: [15 - (visti[key] - 1) * 22, 15] }), title: x.i.t }).addTo(gr).on('click', () => apri(x.i.id)); });
    M.fitBounds(L.latLngBounds(pts), { paddingTopLeft: [60, 60], paddingBottomRight: [44, innerWidth < 900 ? 64 : 44], maxZoom: 13 });
  } else if (v === 'giro' && GIRI.some((x) => x.id === ST.giro)) {
    const T = tappeG(GIRI.find((x) => x.id === ST.giro)); let n = 0;
    T.forEach((P) => { L.polyline(P.map((i) => i.p), { color: '#e8552d', weight: 5, dashArray: '1 10', lineCap: 'round' }).addTo(gr); P.forEach((i) => { L.marker(i.p, { icon: L.divIcon({ className: 'tappa', html: String(++n), iconAnchor: [15, 15] }), title: i.t }).addTo(gr).on('click', () => apri(i.id)); }); });
    M.fitBounds(L.latLngBounds(T.flat().map((i) => i.p)), { paddingTopLeft: [60, 60], paddingBottomRight: [44, innerWidth < 900 ? 64 : 44], maxZoom: 13 });
  } else if (v === 'comune') {
    const T = tutti().filter((i) => (i.k === ST.tab || !C[ST.sel].ok) && !i.m && (i.c === ST.sel || i.anche?.includes(ST.sel)) && (!ST.chip || (i.g || []).includes(ST.chip)));
    T.forEach((i) => (i.km ? linea(i) : segna(i)));
    M.fitBounds(polig[ST.sel].getBounds(), { padding: [30, 30], maxZoom: 14 });
  } else if (v !== 'passaporto') {
    const F = v === 'mappa' ? filtrati() : v === 'eventi' ? EVE.filter((e) => e.a && (e.b || e.a) >= iso(piu(0))) : (ST.idee || []).map((x) => x.i);
    F.filter((i) => i.km).forEach((t) => linea(t, 3)); F.filter((i) => !i.km && !i.a).forEach(segna);
    const per = {}; F.filter((i) => i.a).forEach((e) => (per[e.c] ||= []).push(e));
    for (const [n, x] of Object.entries(per)) x.length === 1 || v === 'oggi' ? x.forEach(segna) : L.circleMarker(C[n].p, { radius: raggio() + Math.min(5, x.length / 3), punto: Math.min(5, x.length / 3), color: '#fff', weight: 1.5, fillColor: COL.evento, fillOpacity: 1 }).addTo(gr).bindTooltip(esc(n + ', ' + x.length + ' eventi')).on('click', () => clicC(n));
  }
}
function mostraScelto() {
  const c = C[ST.sel], og = iso(piu(0)), n = tutti().filter((i) => i.c === c.n && !(i.a && (i.b || i.a) < og)).length;
  $('scelto').innerHTML = `<div class="sceltac vetro">${tess(c.n)}<div><h2>${esc(c.n)}</h2><span class="muto">${c.ok ? n + ' cose da scoprire' : n ? n + (n === 1 ? ' cosa' : ' cose') + ' in elenco' : 'Scheda in arrivo'}</span></div><a class="cta" href="#comune-${esc(c.id)}">Apri</a></div>${n ? `<div class="elenco largo">${tutti().filter((i) => i.c === c.n && !i.m && !(i.a && (i.b || i.a) < og)).slice(0, 7).map((i) => voce(i, '', true)).join('')}</div>` : ''}`;
}
const CAT0 = ['evento', 'natura', 'curiosita', 'storia', 'bambini', 'sentiero'];
function mostraFiltri() {
  $('f-cat').innerHTML = [...TAB.slice(0, 2), ['sentiero', 'Sentieri e bici'], ...TAB.slice(2)].map((t) => `<label class="leva"><span class="tess" style="${tinte(t[0] === 'sentiero' ? 'natura' : t[0])}">${ico(GLI[t[0]])}</span><span>${t[0] === 'natura' ? 'Natura' : t[1]}</span><input type="checkbox" role="switch" data-cat="${t[0]}"${ST.cat.has(t[0]) ? ' checked' : ''}></label>`).join('');
  $('f-tag').innerHTML = ['gratis', 'coperto', 'bambini', 'acqua', 'panorama', 'facile', 'neve'].map((t) => `<button data-tag="${t}" aria-pressed="${ST.tag.has(t)}">${TAGN[t]}</button>`).join('');
  contaFiltri();
}
function contaFiltri() {
  $('km-da').textContent = Q.da; $('km-t').textContent = ST.km >= 150 ? 'Tutta la regione' : 'Fino a ' + ST.km + ' km'; $('f-km').value = ST.km;
  const n = ST.tag.size + (ST.km < 150 ? 1 : 0) + [...CAT0, 'locale', 'ristorante'].filter((k) => ST.cat.has(k) !== CAT0.includes(k)).length;
  $('f-n').hidden = !n; $('f-n').textContent = n; $('apri-filtri').setAttribute('aria-label', 'Filtri della mappa' + (n ? ', ' + n + ' attivi' : ''));
}

// ---------- Salvataggi ----------
let DB = null, IO = null;
const locale = () => { mem.set('pref', [...ST.pref]); mem.set('visti', [...ST.visti]); mem.set('voti', ST.voti); };
async function salva(tipo, id, on) {
  locale(); if (!DB) return;
  const d = DB.doc('data/users/' + IO + '/' + tipo + '-' + id);
  try { on ? await d.set({ tipo, id }) : await d.delete(); } catch { avviso('Salvato solo su questo dispositivo'); }
}
function timbra(n) { const on = !ST.visti.has(n); on ? ST.visti.add(n) : ST.visti.delete(n); salva('v', C[n].id, on); avviso(n + (on ? ' timbrato' : ' tolto')); rifai(); }
async function vota(id, n) {
  ST.voti[id] = ST.voti[id] === n ? 0 : n; locale(); medie(); rifai();
  if (!DB) return;
  try { const d = DB.doc('voti/' + IO), s = await d.get(); s.exists ? await d.update({ [id]: ST.voti[id] }) : await d.set({ ...ST.voti }); } catch { avviso('Voto salvato solo su questo dispositivo'); }
}
let VOTI = {};
function medie() { const m = {}; const tot = { ...VOTI, [IO || 'io']: ST.voti }; for (const u of Object.values(tot)) for (const [k, v] of Object.entries(u)) if (v > 0 && v <= 5) { (m[k] ||= { s: 0, n: 0 }).s += v; m[k].n++; } for (const k in m) m[k].m = m[k].s / m[k].n; ST.media = m; }
async function collega() {
  const [db, us] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]).catch(() => []);
  if (!db) return;
  try {
    const [e, m] = await Promise.all([db.doc('feed/eventi').get(), db.doc('feed/meteo').get()]);
    if (e.exists && Array.isArray(e.data().lista)) { const annui = EVE.filter((x) => x.m); EVE = [...e.data().lista.map(evento).filter(Boolean), ...annui]; EVAGG = e.data().agg || EVAGG; }
    if (m.exists && Array.isArray(m.data().zone)) MET = m.data();
    ST.piano = null; mostraOggi(); rifai();
  } catch { /* restano i dati inclusi nella pagina */ }
  IO = us ? await us.id().catch(() => null) : null; if (!IO) return;
  DB = db;
  db.collection('data/users/' + IO).onSnapshot((s) => {
    if (s.metadata?.fromCache && !s.docs.length) return;
    const p = new Set(), v = new Set(), per = Object.fromEntries(COM.map((c) => [c.id, c.n]));
    s.docs.forEach((d) => { const x = d.data(); if (x.tipo === 'p') p.add(x.id); else if (x.tipo === 'v' && per[x.id]) v.add(per[x.id]); });
    ST.pref = p; ST.visti = v; locale(); rifai();
  }, () => {});
  db.collection('voti').onSnapshot((s) => { VOTI = {}; s.docs.forEach((d) => { VOTI[d.id] = d.data(); }); if (VOTI[IO]) ST.voti = { ...VOTI[IO] }; medie(); rifai(); }, () => {});
}

// ---------- Navigazione ----------
function evento(e) { return e && e.t && e.a && C[e.c] ? { ...e, id: String(e.id), k: 'evento', cat: e.k === 'evento' ? e.cat : e.k, g: Array.isArray(e.g) ? e.g : [], p: C[e.c].p } : null; }
function rifai() {
  const v = document.body.dataset.v;
  if (v === 'mappa') { contaFiltri(); mostraScelto(); } else if (v === 'comune') mostraComune(); else if (v === 'eventi') mostraEventi(); else if (v === 'passaporto') mostraPass(); else if (v === 'itinerario') mostraPiano(); else if (v === 'giri') mostraGiri(); else if (v === 'giro') mostraGiro(); else if (v === 'oggi' && ST.mazzo) { const x = ST.mazzo[ST.n]; if (x) $('cuore').setAttribute('aria-pressed', ST.pref.has(x.i.id)); }
  colora();
}
function vai() {
  let h = location.hash.slice(1) || 'oggi', v = h;
  if (h.startsWith('comune-')) { const c = COM.find((x) => x.id === h.slice(7)); if (c) { if (ST.sel !== c.n) { ST.chip = ''; } ST.sel = c.n; v = 'comune'; } else v = 'oggi'; }
  if (h.startsWith('giro-')) { ST.giro = h.slice(5); v = 'giro'; }
  if (!$('v-' + v)) v = 'oggi';
  const cambia = document.body.dataset.v !== v || v === 'comune' || v === 'giro'; document.body.dataset.v = v;
  document.querySelectorAll('nav a').forEach((a) => { const on = a.hash === '#' + ({ comune: 'mappa', itinerario: 'oggi', giro: 'giri' }[v] || v); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  $('indietro').href = v === 'giro' ? '#giri' : '#oggi';
  if (cambia) $('vista').scrollTop = 0;
  tinta();
  rifai();
  if (M) { M.invalidateSize(); if (['mappa', 'oggi', 'eventi', 'passaporto', 'giri'].includes(v)) M.fitBounds([[45.58, 12.32], [46.65, 13.92]], v === 'mappa' && innerWidth < 900 ? { paddingTopLeft: [0, 80], paddingBottomRight: [0, 170] } : {}); disegna(); }
}
function mostraAtt() {
  const m = Number(giorno().slice(5, 7)), neve = m === 12 || m <= 3;
  if (!ATT[Q.att] || (Q.att === 'neve' && !neve)) Q.att = 'sorpresa';
  $('q-att').innerHTML = Object.entries(ATT).filter(([k]) => k !== 'neve' || neve).map(([k, a]) => `<button data-att="${k}" aria-pressed="${Q.att === k}"><svg viewBox="0 0 24 24" aria-hidden="true">${a[1]}</svg>${a[0]}</button>`).join('');
}
function scelte() {
  mostraAtt();
  const op = (L, s) => L.map((x) => `<option value="${esc(x[0])}"${String(x[0]) === String(s) ? ' selected' : ''}>${esc(x[1])}</option>`).join('');
  $('q-g').innerHTML = op([0, 1, 2, 3, 4, 5, 6].map((n) => [n, nomeG(n)]), Q.g);
  $('q-da').innerHTML = op(COM.map((c) => [c.n, c.n]), Q.da);
  $('q-chi').innerHTML = op([['bambini', 'i bambini'], ['amici', 'gli amici'], ['partner', 'il partner'], ['cane', 'il cane'], ['solo', 'me stesso']], Q.chi);
  $('q-t').innerHTML = op([['due', 'due ore'], ['mezza', 'mezza giornata'], ['tutto', 'tutto il giorno']], Q.t);
  for (const k of ['g', 'da', 'chi', 't']) $('q-' + k).onchange = (e) => { Q[k] = e.target.value; mem.set('q', Q); ST.piano = null; const s = $('q-att').scrollLeft; mostraAtt(); $('q-att').scrollLeft = s; mostraOggi(); disegna(); };
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-att],[data-apri],[data-tab],[data-chip],[data-eq],[data-ek],[data-cat],[data-tag],[data-pref],[data-voto],[data-timbra],[data-chiudi],[data-piano],[data-segnala]'); if (!b) return; const d = b.dataset;
  if (d.att) { if (d.att === 'sorpresa' || d.att === Q.att) ST.seme++; Q.att = d.att; mem.set('q', Q); ST.piano = null; document.querySelectorAll('[data-att]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); mostraOggi(); disegna(); }
  else if ('chiudi' in d) b.closest('dialog').close();
  else if (d.apri) apri(d.apri);
  else if (d.tab) { ST.tab = d.tab; ST.chip = ''; mostraComune(); disegna(); }
  else if ('chip' in d) { ST.chip = ST.chip === d.chip ? '' : d.chip; mostraComune(); disegna(); }
  else if (d.eq) { ST.eq = d.eq; mostraEventi(); }
  else if ('ek' in d) { ST.ek = d.ek; mostraEventi(); }
  else if (d.cat) { ST.cat.has(d.cat) ? ST.cat.delete(d.cat) : ST.cat.add(d.cat); contaFiltri(); disegna(); }
  else if (d.tag) { ST.tag.has(d.tag) ? ST.tag.delete(d.tag) : ST.tag.add(d.tag); aggiornaPremuti(b); contaFiltri(); disegna(); }
  else if (d.pref) { const on = !ST.pref.has(d.pref); on ? ST.pref.add(d.pref) : ST.pref.delete(d.pref); salva('p', d.pref, on); avviso(on ? 'Salvato nel passaporto' : 'Tolto dai preferiti'); if ($('scheda').open) apri(d.pref); rifai(); }
  else if (d.voto) { vota(d.voto, Number(d.n)); if ($('scheda').open) apri(d.voto); }
  else if (d.timbra) timbra(d.timbra);
  else if (d.piano) { const i = trova(d.piano); ST.piano = costruisci({ i, m: min(C[Q.da].p, i.p) }); $('scheda').close(); if (location.hash === '#itinerario') vai(); else location.hash = 'itinerario'; }
  else if (d.segnala) { if ($('scheda').open) { $('s-form').hidden = false; $('s-msg').focus(); } else { apri(d.segnala); $('s-form').hidden = false; } }
});
const aggiornaPremuti = (b) => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
for (const f of [$('scheda'), $('filtri'), $('scelte')]) {
  f.addEventListener('click', (e) => { if (e.target !== f) return; const r = f.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) f.close(); });
  // Trascina in basso per chiudere, come nei fogli di iOS
  let y0 = null, dy = 0;
  f.addEventListener('touchstart', (e) => { y0 = f.scrollTop <= 0 && !e.target.closest('input,textarea,select,.scorri') ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
  f.addEventListener('touchmove', (e) => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); if (f.scrollTop > 0) dy = 0; f.style.transform = dy ? `translateY(${dy}px)` : ''; }, { passive: true });
  const fine = () => { if (y0 === null) return; f.style.transform = ''; if (dy > 110) f.close(); y0 = null; };
  f.addEventListener('touchend', fine); f.addEventListener('touchcancel', () => { dy = 0; fine(); });
}
$('apri-filtri').onclick = () => { mostraFiltri(); $('filtri').showModal(); };
$('f-zero').onclick = () => { ST.cat = new Set(CAT0); ST.tag.clear(); ST.km = 150; mostraFiltri(); disegna(); };
$('e-cerca').oninput = () => mostraEventi();
$('s-form').addEventListener('submit', async (e) => {
  e.preventDefault(); const t = $('s-msg').value.trim(); if (!t) return;
  const p = trova(ST.ap), u = 'https://github.com/freeuli/freeuli.github.io/issues/new?title=' + encodeURIComponent('Errore: ' + (p ? p.t + ', ' + p.c : ST.ap)) + '&body=' + encodeURIComponent(t + '\n\nScheda: ' + ST.ap);
  window.open(u, '_blank', 'noopener'); $('s-msg').value = ''; $('s-form').hidden = true;
});
$('vai').onclick = () => { ST.piano = costruisci(); $('scelte').close(); location.hash = 'itinerario'; };
$('altre').onclick = () => passa(-1);
$('scopri').onclick = () => { const x = ST.mazzo?.[ST.n]; if (x) apri(x.i.id); };
$('cuore').onclick = () => { const x = ST.mazzo?.[ST.n]; if (!x) return; const id = x.i.id, on = !ST.pref.has(id); on ? ST.pref.add(id) : ST.pref.delete(id); salva('p', id, on); avviso(on ? 'Salvato nel passaporto' : 'Tolto dai preferiti'); $('cuore').setAttribute('aria-pressed', on); };
$('apri-scelte').onclick = () => $('scelte').showModal();
document.addEventListener('keydown', (e) => { if (document.body.dataset.v !== 'oggi' || document.querySelector('dialog[open]') || e.target.closest('input,select,textarea')) return; if (e.key === 'ArrowLeft') passa(-1); if (e.key === 'ArrowRight') passa(1); });
$('f-km').oninput = (e) => { ST.km = Number(e.target.value); contaFiltri(); disegna(); };
const posti = () => [...LUO, ...TRA], etichetta = (i) => i.t + ', ' + i.c;
const trovaPosto = (t, largo) => posti().find((i) => etichetta(i).toLowerCase() === t) || (largo && t.length > 2 ? posti().find((i) => i.t.toLowerCase().startsWith(t)) || posti().find((i) => i.t.toLowerCase().includes(t)) : null);
const vaiPosto = (i) => { ST.sel = i.c; mostraScelto(); colora(); M?.setView(i.p, 13); $('cerca').blur(); apri(i.id); };
$('cerca').onkeydown = (e) => { if (e.key !== 'Enter') return; const t = e.target.value.trim().toLowerCase(); if (!t || COM.some((x) => x.n.toLowerCase().startsWith(t))) return; const i = trovaPosto(t, true); i ? vaiPosto(i) : avviso('Non trovo “' + e.target.value.trim() + '”'); };
$('cerca').oninput = (e) => { const esatto = trovaPosto(e.target.value.trim().toLowerCase()); if (esatto) return vaiPosto(esatto); const t = e.target.value.trim().toLowerCase(), c = t.length > 1 && (COM.find((x) => x.n.toLowerCase() === t) || COM.find((x) => x.n.toLowerCase().startsWith(t))); if (c) { ST.sel = c.n; mostraScelto(); colora(); M?.panTo(c.p); } };
window.addEventListener('hashchange', vai);

async function avvia() {
  const f = (n) => fetch('data/' + n + '.json').then((r) => { if (!r.ok) throw new Error(n); return r.json(); });
  try {
    const [com, luo, tra, loc, eve, met, fiu, gir] = await Promise.all(['comuni', 'luoghi', 'sentieri', 'locali', 'eventi', 'meteo', 'fiumi', 'giri'].map(f));
    COM = com; C = Object.fromEntries(com.map((c) => [c.n, c])); MET = met; FIU = fiu; GIRI = gir;
    const annui = luo.filter((i) => i.k === 'evento');
    LUO = [...luo.filter((i) => i.k !== 'evento'), ...loc.map((l) => ({ g: [], ...l }))];
    TRA = tra.map((t) => ({ id: t.id, t: t.t, km: t.km, up: t.up, diff: t.diff, da: t.da, a_: t.a, w: t.w, p: t.p, seg: t.g, k: 'natura', c: t.c[0], anche: t.c, g: [t.bici ? 'bici' : 'piedi', 'aperto', 'gratis', ...(t.est ? ['estate'] : [])] }));
    EVE = [...eve.map(evento).filter(Boolean), ...annui];
  } catch { $('idee').innerHTML = '<article class="manifesto"><div class="tx"><h1 style="font-size:48px">Non riesco a caricare i dati</h1><p>Ricarica la pagina.</p></div></article>'; return; }
  if (!C[Q.da]) Q.da = 'Udine';
  ST.pref = new Set(mem.get('pref', [])); ST.visti = new Set(mem.get('visti', [])); ST.voti = mem.get('voti', {}); medie();
  $('lista-comuni').innerHTML = COM.map((c) => `<option value="${esc(c.n)}">`).join('') + [...new Set(posti().map(etichetta))].map((t) => `<option value="${esc(t)}">`).join('');
  scelte(); const sc = $('q-att').querySelector('[aria-pressed=true]'); $('q-att').scrollLeft = Math.max(0, sc.offsetLeft - $('q-att').offsetLeft - 60);
  mostraOggi(); creaMappa(); vai(); collega();
  f('agg').then((x) => { EVAGG = x.eventi; rifai(); }).catch(() => { /* resta la data nel codice */ });
  f('foto').then((x) => { FOTO = x; if (document.body.dataset.v === 'itinerario') mostraPiano(); else if (document.body.dataset.v === 'giro') mostraGiro(); }).catch(() => { /* senza foto resta tutto il resto */ });
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', colora);
  new MutationObserver(colora).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('resize', () => M?.invalidateSize());
}
avvia();
}
