(() => {
'use strict';
// La versión viene de index.html (app.js?v=…): al publicar solo hay que cambiarla allí y en version.json
const APP_VERSION = (document.currentScript && new URL(document.currentScript.src).searchParams.get('v')) || 'dev';
/* =================== utilidades =================== */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
let NF, NF0;
try { NF = new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',useGrouping:'always'}); NF0 = new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0,useGrouping:'always'}); NF.format(1234); }
catch(e){ NF = new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}); NF0 = new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0}); }
const money = n => NF.format(r2(n));
const money0 = n => NF0.format(Math.round(n||0));
const M = n => `<span class="m">${money(n)}</span>`;
const M0 = n => `<span class="m">${money0(n)}</span>`;
const signed = (n, type) => (type==='gasto' ? '−' : type==='ingreso' ? '+' : '') + money(n);
function bigMoney(n){
  const parts = NF.formatToParts(r2(n)); let a = '', b = '';
  let afterDec = false;
  for (const p of parts){ if (p.type==='decimal'){ afterDec = true; } if (afterDec || p.type==='currency' || (p.type==='literal' && afterDec)) b += p.value; else a += p.value; }
  return `<span class="m">${esc(a)}<span class="dec">${esc(b)}</span></span>`;
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2,9) + Date.now().toString(36).slice(-4);
const amtStr = n => n ? String(r2(n)).replace('.', ',') : '';
function pRange(ym){ const f = ds => new Intl.DateTimeFormat('es-ES', {day:'numeric', month:'short'}).format(new Date(ds + 'T12:00:00')).replace('.', ''); return f(pStart(ym)) + ' – ' + f(pEndIncl(ym)); }
function ymLabel(ym, o={month:'long'}){ const [y,m] = ym.split('-').map(Number); const s = new Intl.DateTimeFormat('es-ES', o).format(new Date(y, m-1, 1)).replace('.',''); return s.charAt(0).toUpperCase() + s.slice(1); }
const ymFull = ym => ymLabel(ym) + ' ' + ym.slice(0,4);
function dayLabel(ds){
  if (ds === todayStr()) return 'Hoy'; if (ds === yestStr()) return 'Ayer';
  return new Intl.DateTimeFormat('es-ES',{weekday:'long', day:'numeric', month:'short'}).format(new Date(ds+'T12:00:00')).replace('.','');
}
const shortDate = ds => ds === todayStr() ? 'Hoy' : ds === yestStr() ? 'Ayer' : new Intl.DateTimeFormat('es-ES',{day:'numeric', month:'short'}).format(new Date(ds+'T12:00:00')).replace('.','');
function kfmt(n){ const a = Math.abs(n); if (a >= 1000) return (n/1000).toLocaleString('es-ES',{maximumFractionDigits:1}) + 'k'; return Math.round(n).toLocaleString('es-ES'); }
function pct(n){ return (Math.round(n*100)).toLocaleString('es-ES') + ' %'; }
function vib(){ try { navigator.vibrate && navigator.vibrate(6); } catch(e){} }
const IC = {
  eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeoff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 5.1A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
  del:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 5H8l-6 7 6 7h13a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="M17 9l-5 6M12 9l5 6"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  wallet:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="6" width="18" height="14" rx="3"/><path d="M16 13h2M3 10h18"/></svg>',
  note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  rep:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/></svg>',
  trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  chev:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
  swap:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
};

/* =================== datos por defecto =================== */
const DEFAULT_CATS = [
  {id:'vivienda',name:'Vivienda',emoji:'🏠',type:'gasto',limit:0,color:0},
  {id:'super',name:'Supermercado',emoji:'🛒',type:'gasto',limit:0,color:1},
  {id:'restaurantes',name:'Restaurantes',emoji:'🍽️',type:'gasto',limit:0,color:2},
  {id:'transporte',name:'Transporte',emoji:'🚗',type:'gasto',limit:0,color:3},
  {id:'ocio',name:'Ocio',emoji:'🎉',type:'gasto',limit:0,color:4},
  {id:'salud',name:'Salud',emoji:'💊',type:'gasto',limit:0,color:5},
  {id:'ropa',name:'Ropa',emoji:'👕',type:'gasto',limit:0,color:6},
  {id:'suscripciones',name:'Suscripciones',emoji:'📺',type:'gasto',limit:0,color:7},
  {id:'otros',name:'Otros',emoji:'📦',type:'gasto',limit:0,color:-1},
  {id:'nomina',name:'Nómina',emoji:'💼',type:'ingreso',limit:0,color:2},
  {id:'extra',name:'Extras',emoji:'✨',type:'ingreso',limit:0,color:3},
  {id:'otros-ing',name:'Otros ingresos',emoji:'💶',type:'ingreso',limit:0,color:-1},
];
const DEF_COLOR = Object.fromEntries(DEFAULT_CATS.map(c => [c.id, c.color]));
const GOAL_EMOJI = ['🎯','✈️','🏖️','🚗','🏠','💻','🎓','🛟','💍','🎁'];
function defaults(){
  return { v:2, cats: DEFAULT_CATS.map(c => ({...c})),
    plan:{mode:'percent', value:20, expected:0, startDay:1, startMode:'day'},
    goals:[], recurring:[], accounts:[{id:'principal', name:'Principal', emoji:'💳', initial:0}] };
}
const DEF = defaults();
const num = (v, d = 0) => typeof v === 'number' && isFinite(v) ? v : d;
const txt = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';
const isYm = v => typeof v === 'string' && /^\d{4}-\d{2}$/.test(v);
function norm(s){
  if (!s || typeof s !== 'object') return null;
  const d = defaults();
  const cats = (Array.isArray(s.cats) && s.cats.length ? s.cats : d.cats).filter(c => c && typeof c === 'object').map((c,i) => ({id: txt(c.id, 40) || 'c-' + uid(), name: txt(c.name, 24) || 'Categoría', emoji: txt(c.emoji, 16) || '🏷️',
    type: c.type === 'ingreso' ? 'ingreso' : 'gasto', limit: Math.max(0, num(c.limit)), color: Number.isInteger(c.color) && c.color >= -1 && c.color < 8 ? c.color : (c.id in DEF_COLOR ? DEF_COLOR[c.id] : i % 8)}));
  const plan = {...d.plan, ...(s.plan || {})};
  let goals = Array.isArray(s.goals) ? s.goals : null;
  if (!goals){
    goals = [];
    if (plan.goalTotal > 0){ // migración de la v1
      const since = plan.goalSince || curYm(); let acc = plan.goalStart || 0;
      for (const ym of Object.keys(S.months)) if (ym >= since && ym <= curYm()) acc += totals(ym).saved;
      goals.push({id:'g-legacy', name: plan.goalName || 'Mi meta', emoji:'🎯', target: plan.goalTotal, saved: r2(Math.max(0, acc)), date: plan.goalDate || ''});
    }
  }
  const accounts = (Array.isArray(s.accounts) && s.accounts.length ? s.accounts : d.accounts).filter(a => a && typeof a === 'object')
    .map(a => ({id: txt(a.id, 40) || 'a-' + uid(), name: txt(a.name, 24) || 'Cuenta', emoji: txt(a.emoji, 16) || '💳', initial: num(a.initial)}));
  if (!accounts.length) accounts.push(...d.accounts);
  const recurring = (Array.isArray(s.recurring) ? s.recurring : []).filter(r => r && ['gasto','ingreso'].includes(r.type) && num(r.amount) > 0)
    .map(r => clean({id: txt(r.id, 40) || uid(), type: r.type, amount: r2(num(r.amount)), cat: txt(r.cat, 40), note: txt(r.note, 80), day: Math.min(31, Math.max(1, Math.round(num(r.day, 1)))),
      from: isYm(r.from) ? r.from : undefined, acc: txt(r.acc, 40) || undefined, skip: Array.isArray(r.skip) ? r.skip.filter(isYm) : undefined}));
  goals = goals.filter(g => g && typeof g === 'object').map(g => clean({id: txt(g.id, 40) || 'g-' + uid(), name: txt(g.name, 30) || 'Meta', emoji: txt(g.emoji, 16) || '🎯',
    target: Math.max(0, num(g.target)), saved: Math.max(0, num(g.saved)), date: isYm(g.date) ? g.date : '', acc: txt(g.acc, 40) || undefined}));
  const pn = k => Math.max(0, num(plan[k]));
  return { v:2, cats, plan:{mode: plan.mode === 'fixed' ? 'fixed' : 'percent', value: pn('value'), expected: pn('expected'), startDay: Math.min(31, Math.max(1, Math.round(+plan.startDay || 1))), startMode: plan.startMode === 'lw' ? 'lw' : 'day'}, goals, recurring, accounts };
}

/* =================== estado =================== */
const S = { settings:null, months:{}, ym:curYm(), tab:'home', range:'1', q:'', filter:'all', fcat:'', trend:'', donutSel:null, ready:false, dirty:false, priv:false };
try { S.priv = localStorage.getItem('mc-priv') === '1'; } catch(e){}
const st = () => S.settings || DEF;
const cats = type => st().cats.filter(c => c.type === type);
const catById = id => st().cats.find(c => c.id === id) || {id, name:'Sin categoría', emoji:'❔', type:'gasto', limit:0, color:-1};
const accById = id => st().accounts.find(a => a.id === id) || st().accounts[0];
const cvar = i => (Number.isInteger(i) && i >= 0 && i < 8) ? `var(--s${i+1})` : 'var(--s0)';
const monthTx = ym => S.months[ym] || [];   // mes del calendario (cómo se guardan)
// movimientos de un "mes financiero" (lo que se muestra y se calcula)
function ptx(ym){ if (!FIN()) return S.months[ym] || []; return [...(S.months[shiftYm(ym, -2)] || []), ...(S.months[shiftYm(ym, -1)] || []), ...(S.months[ym] || [])].filter(t => txPeriod(t) === ym); }
function syncStartDay(){ const pl = (S.settings && S.settings.plan) || {}, sd = pl.startDay || 1, md = pl.startMode === 'lw' ? 'lw' : 'day'; if (sd !== START_DAY || md !== START_MODE){ const wasCur = S.ym === curYm(); setStart(sd, md); if (wasCur) S.ym = curYm(); } }
function totals(ym){
  let inc = 0, exp = 0; const by = {};
  for (const t of ptx(ym)){
    if (t.type === 'transfer') continue;
    if (t.type === 'ingreso') inc += t.amount; else exp += t.amount;
    by[t.cat] = (by[t.cat] || 0) + t.amount;
  }
  let fixed = 0; const byVar = {};
  for (const t of ptx(ym)) if (t.type === 'gasto'){ if (t.rec) fixed += t.amount; else byVar[t.cat] = (byVar[t.cat] || 0) + t.amount; }
  return {inc:r2(inc), exp:r2(exp), by, byVar, fixed:r2(fixed), saved:r2(inc-exp), n: ptx(ym).length};
}
// gasto esperado a estas alturas: fijos completos + variable proporcional al mes
function expectedNow(P, el){ const f = Math.min(P.fixed, P.spendable); return f + (P.spendable - f) * el; }
// 'over' = presupuesto superado · 'fast' = por encima del ritmo (con margen) · 'ok'
function paceState(P, el){ if (!(P.spendable > 0)) return ''; if (P.exp > P.spendable) return 'over'; return P.exp > expectedNow(P, el) * 1.08 + 5 ? 'fast' : 'ok'; }
function planFor(ym){
  const t = totals(ym), p = st().plan;
  const usingExpected = !(t.inc > 0) && p.expected > 0;
  const base = t.inc > 0 ? t.inc : (p.expected || 0);
  const target = p.mode === 'percent' ? base * (p.value || 0) / 100 : (p.value || 0);
  const spendable = Math.max(0, base - target);
  return {...t, base, usingExpected, target:r2(target), spendable:r2(spendable), avail:r2(base - target - t.exp)};
}
function accOf(x){ const L = st().accounts; return L.some(a => a.id === x) ? x : L[0].id; }   // cuenta borrada o sin cuenta → la primera
function accBalance(id){
  const a = accById(id); let b = a.initial || 0;
  for (const arr of Object.values(S.months)) for (const t of arr){
    const from = accOf(t.acc);
    if (t.type === 'transfer'){ const to = accOf(t.to); if (from === to) continue; if (from === id) b -= t.amount; if (to === id) b += t.amount; }
    else if (from === id) b += t.type === 'ingreso' ? t.amount : -t.amount;
  }
  return r2(b);
}
// metas: lo ahorrado se apunta a mano o es el saldo de una cuenta
const goalAcc = g => g.acc && st().accounts.some(a => a.id === g.acc) ? g.acc : '';
const goalSaved = g => goalAcc(g) ? Math.max(0, accBalance(g.acc)) : (g.saved || 0);
function catUsage(type){
  const since = shiftYm(curYm(), -3), u = {};
  for (const [ym, arr] of Object.entries(S.months)) if (ym >= since) for (const t of arr) if (t.type === type) u[t.cat] = (u[t.cat] || 0) + 1;
  return u;
}
function frequents(){
  const since = shiftYm(curYm(), -3), map = {};
  for (const [ym, arr] of Object.entries(S.months)){
    if (ym < since) continue;
    for (const t of arr){
      if (t.type === 'transfer' || t.rec) continue;
      const k = [t.type, t.cat, (t.note || '').toLowerCase().trim(), t.amount].join('|');
      const o = map[k] || (map[k] = {t, c:0, last:''}); o.c++; if (t.date > o.last){ o.last = t.date; o.t = t; }
    }
  }
  return Object.values(map).filter(o => o.c >= 2).sort((a,b) => b.c - a.c || b.last.localeCompare(a.last)).slice(0,8).map(o => o.t);
}
function avgPrev(ym, n=3, key='byVar'){
  // media por categoría de los n meses anteriores con datos
  const res = {}; let cnt = 0;
  for (let i = 1; i <= 12 && cnt < n; i++){
    const m = shiftYm(ym, -i); if (!ptx(m).length) continue; cnt++;
    const t = totals(m); for (const [k,v] of Object.entries(t[key])) res[k] = (res[k] || 0) + v;
  }
  if (!cnt) return null;
  for (const k in res) res[k] /= cnt; return res;
}

/* =================== almacenamiento =================== */
const LS_KEY = 'mis-cuentas-v1';
const DEMO_KEY = 'mis-cuentas-demo';
const store = { mode:'loading' };
function setSync(kind, txt){ $('#dot').className = 'dot ' + kind; $('#syncTxt').textContent = txt; }
function loadLocal(){ try { const raw = localStorage.getItem(LS_KEY); if (raw){ const j = JSON.parse(raw); S.months = j.months || {}; S.settings = norm(j.settings); } } catch(e){} }
function saveLocal(){ try { localStorage.setItem(LS_KEY, JSON.stringify({settings:S.settings, months:S.months})); } catch(e){ toast('No se pudo guardar en este navegador'); } }
// Todo se guarda en este dispositivo (localStorage)
function save(){ saveLocal(); }
function demoData(){
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd()*a.length)];
  const months = {}, now = calYm(), today = new Date().getDate(); let n = 0;
  const VAR = [['super',[18,85],9,['Mercadona','Lidl','Carrefour','']],['restaurantes',[14,55],5,['Cena con amigos','Menú del día','']],['transporte',[20,55],3,['Gasolina','Abono transporte']],
    ['ocio',[10,60],4,['Cine','Concierto','Escape room','']],['ropa',[25,80],1,['Zapatillas','']],['salud',[8,35],1,['Farmacia']],['otros',[5,30],1,['Regalo','']]];
  for (let k = 5; k >= 0; k--){
    const ym = shiftYm(now, -k), last = k === 0 ? today : daysIn(ym), arr = months[ym] = [];
    const add = t => arr.push({id:'d'+(n++), ts:n, ...t});
    add({type:'ingreso', amount:1850, cat:'nomina', note:'Nómina', date:ym+'-01', rec:'r1', acc:'banco'});
    if (last >= 2) add({type:'gasto', amount:720, cat:'vivienda', note:'Alquiler', date:ym+'-02', rec:'r2', acc:'banco'});
    if (last >= 5) add({type:'gasto', amount:12.99, cat:'suscripciones', note:'Netflix', date:ym+'-05', rec:'r3', acc:'banco'});
    if (k === 3) add({type:'ingreso', amount:240, cat:'extra', note:'Venta en Wallapop', date:ym+'-14', acc:'banco'});
    const f = k === 0 ? last / daysIn(ym) : 1;
    for (const [cat,[lo,hi],cnt,notes] of VAR) for (let i = 0; i < Math.max(1, Math.round(cnt * f * (0.8 + rnd()*0.5))); i++)
      add({type:'gasto', amount: Math.round((lo + rnd()*(hi-lo))*100)/100, cat, note: pick(notes), date: ym+'-'+pad(1+Math.floor(rnd()*last)), acc: rnd() < 0.15 ? 'efectivo' : 'banco'});
    for (let i = 0; i < Math.round(6*f); i++) add({type:'gasto', amount:1.8, cat:'restaurantes', note:'Café', date: ym+'-'+pad(1+Math.floor(rnd()*last)), acc:'efectivo'});
    if (last >= 10) add({type:'transfer', amount:150, note:'Sacar efectivo', date:ym+'-10', acc:'banco', to:'efectivo'});
    for (const t of arr) if (!t.note) delete t.note;
  }
  const s = defaults();
  const L = {super:280, restaurantes:120, transporte:110, ocio:100, ropa:70, suscripciones:20, salud:40};
  for (const c of s.cats) if (L[c.id]) c.limit = L[c.id];
  s.plan = {mode:'percent', value:20, expected:1850};
  s.accounts = [{id:'banco', name:'Banco', emoji:'🏦', initial:2400}, {id:'efectivo', name:'Efectivo', emoji:'💶', initial:80}];
  s.recurring = [{id:'r1', type:'ingreso', amount:1850, cat:'nomina', note:'Nómina', day:1, from:shiftYm(now,-5), acc:'banco'},{id:'r2', type:'gasto', amount:720, cat:'vivienda', note:'Alquiler', day:2, from:shiftYm(now,-5), acc:'banco'},{id:'r3', type:'gasto', amount:12.99, cat:'suscripciones', note:'Netflix', day:5, from:shiftYm(now,-5), acc:'banco'}];
  s.goals = [{id:'g1', name:'Viaje a Japón', emoji:'✈️', target:3000, saved:1240, date: shiftYm(now, 8)}, {id:'g2', name:'Fondo de emergencia', emoji:'🛟', target:5000, saved:3100, date:''}];
  return {settings:s, months};
}
function setDemo(on){ S.demo = on; try { on ? localStorage.setItem(DEMO_KEY, '1') : localStorage.removeItem(DEMO_KEY); } catch(e){} setSync(on ? 'local' : 'ok', on ? 'Datos de ejemplo' : 'Guardado en este dispositivo'); }
function loadDemo(){ const d = demoData(); S.settings = d.settings; S.months = d.months; saveLocal(); setDemo(true); }
function startBlank(){ lsSet('mc-onboard-done', '0'); S.settings = defaults(); S.months = {}; saveLocal(); setDemo(false); S.ym = curYm(); S.tab = 'home'; render(); }
function goLocal(msg){ store.mode = 'local'; loadLocal(); try { S.demo = localStorage.getItem(DEMO_KEY) === '1'; } catch(e){} S.welcome = !S.settings && !anyData(); msg = S.demo ? 'Datos de ejemplo' : 'Guardado en este dispositivo'; S.ready = true; setSync('local', msg || 'Solo en este navegador'); render(); }
function initStore(){
  goLocal();
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch(e){}
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
// instalación
let installEvt = null;
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (S.ready) render(); });
window.addEventListener('appinstalled', () => { installEvt = null; toast('¡App instalada!'); render(); });
function installBlock(){
  if (isStandalone()) return '';
  if (!installEvt && !isMobile()) return '';
  if (installEvt) return `<button class="btn lime block" data-act="install">📲 Instalar la app</button>`;
  if (isIOS()) return `<p class="hint" style="text-align:center">📲 Para instalarla: toca <b>Compartir</b> <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg> y luego <b>Añadir a pantalla de inicio</b>.</p>`;
  return `<p class="hint" style="text-align:center">📲 Para instalarla: abre el menú del navegador y elige <b>Añadir a pantalla de inicio</b> o <b>Instalar app</b>.</p>`;
}
const isMobile = () => isIOS() || /android/i.test(navigator.userAgent);
function lsGet(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
function lsSet(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
const DAY = 864e5;
function txCount(){ return Object.values(S.months).reduce((a, m) => a + m.length, 0); }
function oldestTs(){ let o = Infinity; for (const m of Object.values(S.months)) for (const t of m) if (t.ts && t.ts > 1e12 && t.ts < o) o = t.ts; return o; }
function markBackup(){ lsSet('mc-last-backup', String(Date.now())); }
function needsBackup(){
  if (S.demo || txCount() < 10) return false;
  const snooze = +lsGet('mc-backup-snooze') || 0; if (Date.now() < snooze) return false;
  const last = +lsGet('mc-last-backup') || 0;
  if (last) return Date.now() - last > 30*DAY;
  return Date.now() - oldestTs() > 14*DAY; // nunca ha hecho copia y lleva 2 semanas usándola
}
function installBanner(){
  if (isStandalone() || !isMobile()) return '';
  const snooze = +lsGet('mc-install-snooze') || 0; if (Date.now() < snooze) return '';
  const how = installEvt ? '' : isIOS() ? 'Toca <b>Compartir</b> y luego <b>Añadir a pantalla de inicio</b>.' : 'En el menú ⋮ elige <b>Instalar app</b> o <b>Añadir a pantalla de inicio</b>.';
  return `<div class="banner warnb"><span class="tile" style="background:var(--warn-soft)">📲</span><p>Instálala en tu pantalla de inicio<small>Así tus datos se guardan de forma segura${isIOS() ? ': en el navegador se pueden borrar solos' : ''}. ${how}</small></p>${installEvt ? '<button class="btn sm" data-act="install">Instalar</button>' : ''}<button class="x" data-act="instsnooze" aria-label="Ahora no">✕</button></div>`;
}
function backupBanner(){
  if (!needsBackup()) return '';
  const last = +lsGet('mc-last-backup') || 0;
  return `<div class="banner"><span class="tile" style="background:var(--card2)">💾</span><p>${last ? `Hace ${Math.floor((Date.now()-last)/DAY)} días de tu última copia` : 'Aún no has hecho ninguna copia de seguridad'}<small>Guárdala por si cambias de móvil o borras la app</small></p><button class="btn sm" data-act="backup">Hacer copia</button><button class="x" data-act="bksnooze" aria-label="Ahora no">✕</button></div>`;
}
function onboardSteps(){
  const allTx = Object.values(S.months).flat();
  return [
    {t:'Pon tus ingresos y cuánto quieres ahorrar', done: st().plan.expected > 0 || allTx.some(x => x.type === 'ingreso'), btn:'<button class="btn sm soft" data-act="goplan">Plan</button>'},
    {t:'Fija límites por categoría (o deja que los sugiera)', done: cats('gasto').some(c => c.limit > 0), btn:'<button class="btn sm soft" data-act="golimits">Límites</button>'},
    {t:'Apunta tu primer gasto o ingreso', done: allTx.length > 0, btn:'<button class="btn sm" data-act="add">Añadir</button>'},
  ];
}
function onboardCard(){
  if (S.demo || lsGet('mc-onboard-done') === '1') return '';
  const steps = onboardSteps(), n = steps.filter(x => x.done).length;
  if (n === steps.length){ lsSet('mc-onboard-done', '1'); return ''; }
  return `<section class="card"><div class="ch"><h3>Empieza en 3 pasos</h3><span class="sub">${n} de 3 hechos</span></div>
    <div class="obar"><i style="width:${n/3*100}%"></i></div>
    <ol class="steps">${steps.map(x => `<li class="${x.done ? 'done' : ''}"><span>${x.t}</span>${x.done ? '<em>Hecho</em>' : x.btn}</li>`).join('')}</ol>
    <button class="link" data-act="obhide" style="margin-top:2px">No mostrar más</button></section>`;
}
const AUTHOR = {name:'Gonzalo García', linkedin:'https://www.linkedin.com/in/gonzalo-garcia-olivares', github:'https://github.com/Gonzalo0805/mis-cuentas'};
function credit(){
  return `<div class="credit">Hecha por <b>${AUTHOR.name}</b><span><a href="${AUTHOR.linkedin}" target="_blank" rel="noopener">LinkedIn</a> · <a href="${AUTHOR.github}" target="_blank" rel="noopener">GitHub</a></span></div>`;
}
function openFeedback(){
  F = {kind:'feedback'};
  const body = encodeURIComponent('**¿Qué te gustaría que hiciera la app?**\n\n\n**¿Por qué te sería útil?**\n\n\n---\nMóvil: ' + (isIOS() ? 'iPhone' : /android/i.test(navigator.userAgent) ? 'Android' : 'Ordenador') + (isStandalone() ? ' (instalada)' : ''));
  openSheet('Envía una sugerencia', `
    <p class="hint" style="margin-top:0">¿Echas algo en falta o has visto un fallo? Me ayuda mucho saberlo. Elige cómo prefieres contármelo:</p>
    <a class="btn block" style="margin-top:12px;text-decoration:none" href="${AUTHOR.linkedin}" target="_blank" rel="noopener">💬 Escríbeme por LinkedIn</a>
    <a class="btn soft block" style="margin-top:8px;text-decoration:none" href="${AUTHOR.github}/issues/new?labels=enhancement&title=${encodeURIComponent('Sugerencia: ')}&body=${body}" target="_blank" rel="noopener">🐙 Abrir una sugerencia en GitHub</a>
    <p class="hint">En GitHub las sugerencias son públicas y puedes ver en qué estoy trabajando (necesitas una cuenta gratuita). Por favor, no incluyas datos personales ni importes reales.</p>`);
}
function viewWelcome(){
  return `<div class="welcome">
    <div class="wlogo"><img src="icons/icon-192.png" alt="" width="84" height="84"></div>
    <h2>Controla tus gastos<br>sin esfuerzo</h2>
    <p class="wsub">Apunta un gasto en 3 toques, pon límites por categoría y ahorra cada mes con un plan.</p>
    <ul class="wfeat">
      <li><span>⚡</span><div><b>Rapidísimo</b><small>Teclado propio y gastos frecuentes con un toque</small></div></li>
      <li><span>📊</span><div><b>Informes claros</b><small>En qué se va tu dinero y si vas a buen ritmo</small></div></li>
      <li><span>🎯</span><div><b>Metas de ahorro</b><small>Cuánto apartar al mes para llegar a tiempo</small></div></li>
      <li><span>🔒</span><div><b>Privada</b><small>Sin registro. Tus datos no salen de tu móvil</small></div></li>
    </ul>
    <button class="btn block" data-act="wstart" style="padding:15px">Empezar a usarla</button>
    <button class="btn soft block" data-act="wdemo" style="padding:15px;margin-top:8px">Ver con datos de ejemplo</button>
    <div style="margin-top:14px">${installBlock()}</div>
    ${credit()}
  </div>`;
}

/* =================== mutaciones =================== */
function mutSettings(fn, doRender = true){ const s = structuredClone(st()); fn(s); S.settings = s; save('settings', s); if (doRender) render(); }
function setMonth(ym, arr){ S.months[ym] = arr; save('m-' + ym, {tx:arr}); }
function upsertTx(tx, oldYm){
  const ym = tx.date.slice(0,7);
  if (oldYm && oldYm !== ym) setMonth(oldYm, monthTx(oldYm).filter(t => t.id !== tx.id));
  const arr = monthTx(ym).filter(t => t.id !== tx.id); arr.push(tx); setMonth(ym, arr);
}
function delTx(id, ym){ setMonth(ym, monthTx(ym).filter(t => t.id !== id)); }
function pendingRec(ym){ const tx = ptx(ym); return st().recurring.filter(r => (!r.from || ym >= r.from) && !(r.skip || []).includes(ym) && !tx.some(t => t.rec === r.id)); }
function addPendingRec(ym, onlyId){
  const list = pendingRec(ym).filter(r => !onlyId || r.id === onlyId); if (!list.length) return;
  const add = {}, before = {};
  for (const r of list){ const tx = clean({id:uid(), type:r.type, amount:r.amount, cat:r.cat, note:r.note || '', date:recDate(r, ym), ts:Date.now(), rec:r.id, acc:r.acc}); (add[tx.date.slice(0,7)] = add[tx.date.slice(0,7)] || []).push(tx); }
  for (const [cm, arr] of Object.entries(add)){ before[cm] = monthTx(cm); setMonth(cm, [...monthTx(cm), ...arr]); }
  if (F && F.kind === 'recs') openRecs(ym); render();
  toast(onlyId ? `${list[0].note || catById(list[0].cat).name} añadido` : `${list.length} fijo${list.length>1?'s':''} añadido${list.length>1?'s':''}`, () => { for (const [cm, arr] of Object.entries(before)) setMonth(cm, arr); if (F && F.kind === 'recs') openRecs(ym); render(); });
}
// hoja con los fijos pendientes del mes: añadir uno a uno o saltarlo este mes
function openRecs(ym){
  const pr = pendingRec(ym);
  if (!pr.length){ if (F && F.kind === 'recs') closeSheet(); return; }
  F = {kind:'recs', ym};
  openSheet(`Fijos de ${esc(ymLabel(ym))}`, pr.map(r => { const c = catById(r.cat); return `<div class="list-row"><span class="tile tint" style="--c:${cvar(c.color)}">${esc(c.emoji)}</span><span class="mid"><b>${esc(r.note || c.name)}</b><small><span class="m">${signed(r.amount, r.type)}</span> · ${esc(shortDate(recDate(r, ym)))}</small></span><button class="btn sm soft" data-act="skiprec" data-id="${esc(r.id)}">Este mes no</button><button class="btn sm" data-act="addrec1" data-id="${esc(r.id)}">Añadir</button></div>`; }).join('')
    + `<button class="btn block" data-act="addrec" style="margin-top:14px">${pr.length > 1 ? `Añadir los ${pr.length}` : 'Añadirlo'}</button><p class="hint">“Este mes no” lo quita de pendientes solo en ${esc(ymLabel(ym))} (por ejemplo, un mes que no pagaste Netflix).</p>`);
}
function skipRec(id, ym){
  mutSettings(s => { const r = s.recurring.find(x => x.id === id); if (r) r.skip = [...new Set([...(r.skip || []), ym])]; }, false);
  const r = st().recurring.find(x => x.id === id);
  openRecs(ym); render();
  toast(`${r ? r.note || catById(r.cat).name : 'Fijo'}: saltado en ${ymLabel(ym)}`, () => { mutSettings(s => { const x = s.recurring.find(y => y.id === id); if (x) x.skip = (x.skip || []).filter(m => m !== ym); }); });
}
// cambia (o quita, si fn devuelve null) movimientos en todos los meses; devuelve cuántos ha tocado
function moveTx(fn){
  let n = 0;
  for (const [ym, arr] of Object.entries(S.months)){
    let ch = false; const out = [];
    for (const t of arr){ const x = fn(t); if (x !== t){ ch = true; n++; } if (x) out.push(x); }
    if (ch) setMonth(ym, out);
  }
  return n;
}
const clean = o => { for (const k in o) if (o[k] === undefined || o[k] === '') delete o[k]; return o; };

/* =================== charts =================== */
let CH = {};
function niceStep(range, ticks = 4){ if (range <= 0) return 1; const raw = range / ticks, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
function barPath(x, y0, y1, w, r){
  const h = Math.abs(y1 - y0); if (h < 0.5) return ''; r = Math.min(r, h, w/2);
  if (y1 < y0) return `M${x},${y0}V${y1+r}Q${x},${y1} ${x+r},${y1}H${x+w-r}Q${x+w},${y1} ${x+w},${y1+r}V${y0}Z`;
  return `M${x},${y0}V${y1-r}Q${x},${y1} ${x+r},${y1}H${x+w-r}Q${x+w},${y1} ${x+w},${y1-r}V${y0}Z`;
}
function axisY(mn, mx, step, y, W, pl, pr){
  let s = '';
  for (let v = mn; v <= mx + step/1000; v += step){
    const yy = y(v).toFixed(1);
    s += `<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" stroke="${Math.abs(v) < 1e-9 ? 'var(--axis)' : 'var(--grid)'}" stroke-width="1"/>`;
    s += `<text x="${pl-6}" y="${(+yy+3.5).toFixed(1)}" text-anchor="end">${kfmt(v)}</text>`;
  }
  return s;
}
function barChart(id, {labels, series, target, tip, H = 176, cur}){
  const W = 340, pl = 34, pr = 4, pt = 10, pb = 22, pw = W-pl-pr, ph = H-pt-pb;
  const all = series.flatMap(s => s.vals).concat(target ? [target] : []);
  let mx = Math.max(0, ...all), mn = Math.min(0, ...all);
  const step = niceStep(Math.max(mx - mn, 1)); mx = Math.ceil(mx/step)*step || step; mn = Math.floor(mn/step)*step;
  const y = v => pt + (mx - v) / (mx - mn) * ph;
  const n = labels.length, gw = pw / n, ns = series.length, gap = 2;
  const bw = Math.max(3, Math.min(ns > 1 ? 13 : 22, (gw*0.74 - (ns-1)*gap) / ns));
  let s = axisY(mn, mx, step, y, W, pl, pr);
  for (let i = 0; i < n; i++){
    const x0 = pl + i*gw + (gw - (ns*bw + (ns-1)*gap)) / 2;
    s += `<g class="g" data-i="${i}">`;
    series.forEach((se, j) => { const v = se.vals[i] || 0; const c = typeof se.color === 'function' ? se.color(v, i) : se.color; s += `<path d="${barPath(x0 + j*(bw+gap), y(0), y(v), bw, 4)}" fill="${c}"/>`; });
    s += `</g><text x="${(pl + i*gw + gw/2).toFixed(1)}" y="${H-6}" text-anchor="middle" ${i === cur ? 'style="fill:var(--ink);font-weight:800"' : ''}>${esc(labels[i])}</text>`;
  }
  if (target > 0){ const ty = y(target).toFixed(1); s += `<line x1="${pl}" x2="${W-pr}" y1="${ty}" y2="${ty}" stroke="var(--ink2)" stroke-width="1.5" stroke-dasharray="4 4"/>`; }
  CH[id] = {kind:'bars', W, pl, pw, n, tip};
  return `<div class="chart" data-ch="${id}"><svg viewBox="0 0 ${W} ${H}" role="img">${s}<rect x="${pl}" y="0" width="${pw}" height="${H}" fill="transparent" class="hit"/></svg><div class="tip" hidden></div></div>`;
}
function lineChart(id, {n, series, xl, tip, H = 180}){
  const W = 340, pl = 34, pr = 8, pt = 10, pb = 22, pw = W-pl-pr, ph = H-pt-pb;
  const all = series.flatMap(s => s.vals.filter(v => v != null));
  let mx = Math.max(1, ...all); const step = niceStep(mx); mx = Math.ceil(mx/step)*step;
  const x = i => pl + (n > 1 ? i/(n-1) : .5) * pw, y = v => pt + (mx - v)/mx * ph;
  let s = axisY(0, mx, step, y, W, pl, pr);
  for (const i of xl.ticks) s += `<text x="${x(i).toFixed(1)}" y="${H-6}" text-anchor="middle">${esc(xl.fmt(i))}</text>`;
  series.forEach((se, j) => {
    let d = '', started = false;
    se.vals.forEach((v, i) => { if (v == null){ started = false; return; } d += (started ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1); started = true; });
    s += `<path d="${d}" fill="none" stroke="${se.color}" stroke-width="${se.w || 2}" stroke-linejoin="round" stroke-linecap="round" ${se.dash ? 'stroke-dasharray="4 4"' : ''}/>`;
    if (se.end){ let li = -1; se.vals.forEach((v,i) => { if (v != null) li = i; }); if (li >= 0) s += `<circle cx="${x(li).toFixed(1)}" cy="${y(se.vals[li]).toFixed(1)}" r="4" fill="${se.color}" stroke="var(--card)" stroke-width="2"/>`; }
  });
  s += `<line class="xh" x1="0" x2="0" y1="${pt}" y2="${pt+ph}" stroke="var(--ink2)" stroke-width="1" visibility="hidden"/>`;
  series.forEach((se, j) => { if (!se.nodot) s += `<circle class="hd" data-j="${j}" r="4.5" fill="${se.color}" stroke="var(--card)" stroke-width="2" visibility="hidden"/>`; });
  CH[id] = {kind:'line', W, pl, pw, n, tip, x, y, series};
  return `<div class="chart" data-ch="${id}"><svg viewBox="0 0 ${W} ${H}" role="img">${s}<rect x="${pl-6}" y="0" width="${pw+12}" height="${H}" fill="transparent" class="hit"/></svg><div class="tip" hidden></div></div>`;
}
function donut(id, items, total){
  const R = 70, r = 48, C = 75; let a = -Math.PI/2, s = '';
  const sum = items.reduce((t, i) => t + i.val, 0) || 1;
  items.forEach((it, k) => {
    let da = it.val / sum * Math.PI * 2; if (da >= Math.PI*2) da = Math.PI*2 - 0.0001;
    const a1 = a + da, L = da > Math.PI ? 1 : 0;
    const p = (rad, ang) => `${(C + rad*Math.cos(ang)).toFixed(2)},${(C + rad*Math.sin(ang)).toFixed(2)}`;
    s += `<path class="g" data-i="${k}" d="M${p(R,a)}A${R},${R} 0 ${L} 1 ${p(R,a1)}L${p(r,a1)}A${r},${r} 0 ${L} 0 ${p(r,a)}Z" fill="${it.color}" stroke="var(--card)" stroke-width="2" stroke-linejoin="round"/>`;
    a = a1;
  });
  CH[id] = {kind:'donut', items, total};
  const sel = S.donutSel != null && items[S.donutSel] ? items[S.donutSel] : null;
  return `<div class="donut-c"><div class="chart ${sel ? 'hov' : ''}" data-ch="${id}"><svg viewBox="0 0 150 150">${s}</svg></div>
    <div class="ctr"><span>${sel ? esc(sel.name) : 'Total gastos'}</span><b>${sel ? M0(sel.val) : M0(total)}</b>${sel ? `<span>${pct(sel.val/(total||1))}</span>` : ''}</div></div>`;
}
function bindCharts(){
  for (const el of $$('.chart[data-ch]')){
    const spec = CH[el.dataset.ch]; if (!spec) continue;
    const svg = el.querySelector('svg'), tipEl = el.querySelector('.tip');
    if (spec.kind === 'donut'){
      if (S.donutSel != null) el.querySelectorAll('.g').forEach(g => g.classList.toggle('on', +g.dataset.i === S.donutSel));
      svg.addEventListener('click', e => { const g = e.target.closest('.g'); S.donutSel = g ? (S.donutSel === +g.dataset.i ? null : +g.dataset.i) : null; render(); });
      continue;
    }
    const move = e => {
      const rc = svg.getBoundingClientRect(); const vx = (e.clientX - rc.left) / rc.width * spec.W;
      let i;
      if (spec.kind === 'bars') i = Math.floor((vx - spec.pl) / (spec.pw / spec.n));
      else i = Math.round((vx - spec.pl) / spec.pw * (spec.n - 1));
      i = Math.max(0, Math.min(spec.n - 1, i));
      const html = spec.tip(i); if (!html){ leave(); return; }
      el.classList.add('hov');
      let px;
      if (spec.kind === 'bars'){ el.querySelectorAll('.g').forEach(g => g.classList.toggle('on', +g.dataset.i === i)); px = (spec.pl + (i + .5) * spec.pw / spec.n) / spec.W * rc.width; }
      else {
        const xx = spec.x(i); const xh = svg.querySelector('.xh'); xh.setAttribute('x1', xx); xh.setAttribute('x2', xx); xh.setAttribute('visibility','visible');
        svg.querySelectorAll('.hd').forEach(c => { const v = spec.series[+c.dataset.j].vals[i]; if (v == null){ c.setAttribute('visibility','hidden'); return; } c.setAttribute('cx', xx); c.setAttribute('cy', spec.y(v)); c.setAttribute('visibility','visible'); });
        px = xx / spec.W * rc.width;
      }
      tipEl.innerHTML = html; tipEl.hidden = false;
      const tw = tipEl.offsetWidth, cw = el.offsetWidth;
      tipEl.style.left = Math.max(tw/2, Math.min(cw - tw/2, px)) + 'px';
      tipEl.style.top = (-tipEl.offsetHeight - 6) + 'px';
    };
    const leave = () => { el.classList.remove('hov'); tipEl.hidden = true; el.querySelectorAll('.g.on').forEach(g => g.classList.remove('on')); const xh = svg.querySelector('.xh'); if (xh) xh.setAttribute('visibility','hidden'); svg.querySelectorAll('.hd').forEach(c => c.setAttribute('visibility','hidden')); };
    svg.addEventListener('pointermove', move); svg.addEventListener('pointerdown', move);
    svg.addEventListener('pointerleave', leave);
    svg.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') setTimeout(leave, 1600); });
  }
}
const tipRow = (color, label, val, dash) => `<div><i style="${dash ? 'background:none;border-top:2px dashed '+color+';height:0;width:10px' : 'background:'+color}"></i>${esc(label)}<em>${val}</em></div>`;
function tbl(head, rows){ return `<details class="tbl"><summary>Ver como tabla ›</summary><table><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></details>`; }

/* =================== vistas =================== */
function txRow(t, opts = {}){
  let icon, title, sub, c;
  if (t.type === 'transfer'){
    const a = accById(t.acc), b = accById(t.to);
    icon = '⇄'; c = 'var(--s0)'; title = t.note || 'Transferencia'; sub = `${a.name} → ${b ? b.name : '?'}`;
  } else {
    const k = catById(t.cat); icon = k.emoji; c = cvar(k.color); title = t.note || k.name;
    sub = [t.note ? k.name : '', st().accounts.length > 1 ? accById(t.acc).name : '', t.rec ? 'fijo' : ''].filter(Boolean).join(' · ');
  }
  if (opts.date) sub = [shortDate(t.date), sub].filter(Boolean).join(' · ');
  return `<button class="txr" data-act="edit" data-id="${esc(t.id)}" data-ym="${esc(t.date.slice(0,7))}">
    <span class="tile tint" style="--c:${c}">${esc(icon)}</span>
    <span class="mid"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>
    <span class="amt ${t.type} m">${signed(t.amount, t.type)}</span></button>`;
}
const sortTx = arr => [...arr].sort((a,b) => b.date.localeCompare(a.date) || (b.ts||0) - (a.ts||0));
const anyData = () => Object.values(S.months).some(a => a.length);

function viewHome(){
  const ym = S.ym, P = planFor(ym), isCur = ym === curYm(), el = elapsed(ym), tx = ptx(ym);
  const dleft = isCur ? pLen(ym) - dayDiff(pStart(ym), todayStr()) : 0;
  const used = P.spendable > 0 ? P.exp / P.spendable : 0;
  let h = '';
  h += installBanner() + backupBanner();
  if (S.demo) h += `<div class="banner"><span class="tile" style="background:var(--card2)">👀</span><p>Estás viendo datos de ejemplo<small>Cuando quieras, empieza con los tuyos</small></p><button class="btn sm" data-act="wstart2">Empezar</button></div>`;
  h += onboardCard();
  // hero
  let paceChip = '';
  if (isCur && P.spendable > 0){
    const ps = paceState(P, el);
    paceChip = ps === 'over' ? `<span class="pchip bad">▲ Presupuesto superado</span>` : ps === 'fast' ? `<span class="pchip bad">▲ Por encima de tu ritmo</span>` : `<span class="pchip good">✓ Vas a buen ritmo</span>`;
  }
  const heroLbl = P.base <= 0 ? 'Este mes' : isCur ? 'Te quedan para gastar' : ym < curYm() ? (P.avail >= 0 ? 'Te sobró' : 'Te pasaste') : 'Podrás gastar';
  h += `<section class="card hero">
    <div class="lbl">${heroLbl}</div>
    <div class="bign">${P.base <= 0 ? bigMoney(-P.exp) : bigMoney(ym < curYm() ? Math.abs(P.avail) : P.avail)}</div>
    <div class="perday">${P.base <= 0 ? '<span>Añade ingresos o pon tus ingresos previstos en Plan</span>'
      : isCur ? `<span>≈ ${M(Math.max(0,P.avail)/dleft)}/día · ${dleft} día${dleft>1?'s':''}</span>${paceChip}` : `<span>Presupuesto de gasto: ${M0(P.spendable)}</span>`}</div>
    ${P.spendable > 0 ? `<div class="pace"><i class="${used > 1 ? 'over' : ''}" style="width:${Math.min(100, used*100)}%"></i>${isCur ? `<b style="left:calc(${Math.min(1, expectedNow(P, el)/P.spendable)*100}% - 1px)"></b>` : ''}</div>
    <div class="pace-l"><span>Gastado ${M0(P.exp)} de ${M0(P.spendable)}</span><span>${isCur ? `Día ${dayDiff(pStart(ym), todayStr()) + 1} de ${pLen(ym)}` : pct(used)}</span></div>` : ''}
    <div class="hstats">
      <div><span>Ingresos</span><b>${M0(P.inc)}</b></div>
      <div><span>Gastos</span><b>${M0(P.exp)}</b></div>
      <div><span>Ahorrado</span><b>${M0(P.saved)}</b>${P.inc > 0 && P.saved > 0 ? `<small>${Math.round(P.saved/P.inc*100)}%</small>` : ''}</div>
    </div></section>`;
  // fijos pendientes
  const pr = pendingRec(ym);
  if (pr.length){
    const sum = pr.reduce((a,r) => a + (r.type === 'gasto' ? -r.amount : r.amount), 0);
    h += `<div class="banner"><span class="tile" style="background:var(--card2)">🔁</span><p>${pr.length} movimiento${pr.length>1?'s':''} fijo${pr.length>1?'s':''} pendiente${pr.length>1?'s':''}<small>${esc(pr.slice(0,3).map(r => r.note || catById(r.cat).name).join(', '))}${pr.length>3?'…':''} · <span class="m">${sum>=0?'+':'−'}${money(Math.abs(sum))}</span></small></p><button class="btn sm soft" data-act="recs">Ver</button><button class="btn sm" data-act="addrec">Añadir</button></div>`;
  }
  // frecuentes
  const fq = frequents();
  if (fq.length){
    h += `<div class="sec-t" style="margin-top:4px">Añadir con un toque</div><div class="qrow">${fq.map((t,i) => { const k = catById(t.cat); return `<button class="q" data-act="quick" data-i="${i}"><span class="t tint" style="--c:${cvar(k.color)}">${esc(k.emoji)}</span><span class="tx"><b>${esc(t.note || k.name)}</b><small class="m">${signed(t.amount, t.type)}</small></span></button>`; }).join('')}</div>`;
  }
  // insights
  const ins = insights(ym);
  if (ins.length) h += `<section class="card"><div class="ch"><h3>Lo importante</h3></div>${ins.map(i => `<div class="ins"><span class="ic ${i.k}">${i.ic}</span><p>${i.t}</p></div>`).join('')}</section>`;
  // presupuestos
  const rows = cats('gasto').map(c => ({c, sp: P.by[c.id] || 0})).filter(r => r.c.limit > 0 || r.sp > 0)
    .sort((a,b) => (b.c.limit > 0) - (a.c.limit > 0) || (b.c.limit ? b.sp/b.c.limit : b.sp) - (a.c.limit ? a.sp/a.c.limit : a.sp));
  if (rows.length){
    const maxSp = Math.max(...rows.map(r => r.sp), 1);
    h += `<section class="card"><div class="ch"><h3>Presupuestos</h3><button class="link" data-act="tab" data-tab="plan">Editar ${IC.chev}</button></div>`;
    for (const {c, sp} of rows.slice(0, 8)){
      const p = c.limit > 0 ? sp / c.limit : 0, over = c.limit > 0 && sp > c.limit;
      h += `<div class="bud"><span class="tile tint" style="--c:${cvar(c.color)}">${esc(c.emoji)}</span><div>
        <div class="tp"><b>${esc(c.name)}</b>${c.limit > 0 ? (over ? `<span class="bad">⚠ <span class="m">${money0(sp - c.limit)}</span> de más</span>` : `<span>quedan ${M0(c.limit - sp)}</span>`) : `<span>${M0(sp)} · sin límite</span>`}</div>
        <div class="bar" style="--c:${cvar(c.color)}"><i class="${over ? 'bad' : ''}" style="width:${Math.min(100, (c.limit > 0 ? p : sp/maxSp*0.6)*100)}%"></i>${c.limit > 0 && isCur ? `<b style="left:calc(${el*100}% - 1px)"></b>` : ''}</div>
        ${c.limit > 0 ? `<div class="tp" style="margin:5px 0 0"><span class="m" style="font-size:11.5px;color:var(--ink3)">${money0(sp)} de ${money0(c.limit)}</span></div>` : ''}
      </div></div>`;
    }
    h += `</section>`;
  }
  // cuentas
  if (st().accounts.length > 1 || st().accounts.some(a => a.initial)){
    h += `<div class="sec-t">Cuentas</div><div class="accs">${st().accounts.map(a => `<button class="acc" data-act="editacc" data-id="${esc(a.id)}"><span>${esc(a.emoji)} ${esc(a.name)}</span><b>${M(accBalance(a.id))}</b></button>`).join('')}</div>`;
  }
  // últimos
  if (tx.length){
    h += `<section class="card"><div class="ch"><h3>Últimos movimientos</h3><button class="link" data-act="tab" data-tab="list">Ver todos ${IC.chev}</button></div>${sortTx(tx).slice(0,5).map(t => txRow(t, {date:true})).join('')}</section>`;
  } else if (anyData() || S.settings){
    h += `<section class="card"><div class="empty"><div class="e">✍️</div>Nada apuntado en ${esc(ymLabel(ym))}.<br>Toca <b>+</b> y apunta en dos segundos.</div></section>`;
  }
  // metas resumen
  if (st().goals.length){
    h += `<section class="card"><div class="ch"><h3>Metas</h3><button class="link" data-act="tab" data-tab="plan">Ver ${IC.chev}</button></div>${st().goals.slice(0,3).map(g => { const gi = goalInfo(g), p = gi.p; return `<div class="bud"><span class="tile" style="background:var(--card2)">${esc(g.emoji || '🎯')}</span><div><div class="tp"><b>${esc(g.name)}</b><span>${M0(gi.saved)} / ${M0(g.target)}</span></div><div class="bar" style="--c:var(--s3)"><i style="width:${p*100}%"></i></div></div></div>`; }).join('')}</section>`;
  }
  return h;
}

function insights(ym){
  const out = [], P = planFor(ym), isCur = ym === curYm(), el = elapsed(ym);
  if (P.spendable > 0 && P.exp > 0){
    const used = P.exp / P.spendable;
    if (isCur){
      const proj = P.fixed + (P.exp - P.fixed) / Math.max(el, 0.03), ps = paceState(P, el);
      if (ps === 'over') out.push({k:'bad', ic:'⚠️', t:`Has superado tu presupuesto de gasto en <span class="m">${money0(P.exp - P.spendable)}</span>. <span>Esto sale de tu ahorro del mes.</span>`});
      else if (ps === 'fast') out.push({k:'warn', ic:'📈', t: proj > P.spendable && el < 0.97
        ? `A este ritmo gastarás unos <span class="m">${money0(proj)}</span> este mes, <span class="m">${money0(proj - P.spendable)}</span> más de lo previsto. <span>Frena un poco el gasto variable.</span>`
        : `Vas algo por encima de tu ritmo: llevas el ${pct(used)} del presupuesto con el ${pct(el)} del mes. <span>Frena un poco el gasto variable.</span>`});
      else { const end = P.base - Math.max(proj, P.exp); out.push({k:'good', ic:'✅', t:`Vas bien: llevas el ${pct(used)} del presupuesto con el ${pct(el)} del mes.${end > 0 ? ` <span>A este ritmo cerrarás el mes con unos <span class="m">${money0(end)}</span> ahorrados.</span>` : ''}`}); }
    } else if (ym < curYm()){
      out.push(P.saved >= P.target ? {k:'good', ic:'🎉', t:`Cumpliste tu objetivo de ahorro: <span class="m">${money0(P.saved)}</span> de <span class="m">${money0(P.target)}</span>.`} : {k:'warn', ic:'🎯', t:`Ahorraste <span class="m">${money0(P.saved)}</span>; tu objetivo era <span class="m">${money0(P.target)}</span>.`});
    }
  }
  const over = cats('gasto').filter(c => c.limit > 0 && (P.by[c.id] || 0) > c.limit);
  if (over.length) out.push({k:'bad', ic:'🚨', t:`Te has pasado en ${over.map(c => esc(c.name)).join(', ')}.`});
  const avg = avgPrev(ym);
  if (avg){
    let best = null;
    for (const c of cats('gasto')){
      const now = P.byVar[c.id] || 0, a = avg[c.id] || 0;
      const cmp = isCur ? a * el : a; // comparación a la misma altura del mes
      if (cmp > 0 && now - cmp > 20 && now / cmp > 1.25){ const d = now - cmp; if (!best || d > best.d) best = {c, now, a, d, cmp}; }
    }
    if (best) out.push({k:'warn', ic:best.c.emoji, t:`${esc(best.c.name)}: <span class="m">${money0(best.now)}</span>, un ${Math.round((best.now/best.cmp - 1)*100)} % más que tu media${isCur ? ' a estas alturas' : ''} (<span class="m">${money0(best.cmp)}</span>).`});
  }
  return out.slice(0, 3);
}

function viewList(){
  const ym = S.ym, t = totals(ym);
  let tx = sortTx(ptx(ym));
  if (S.filter !== 'all') tx = tx.filter(x => x.type === S.filter);
  if (S.fcat) tx = tx.filter(x => x.cat === S.fcat);
  if (S.q){
    const q = S.q.toLowerCase().trim(), qn = /^[\d.,\s€-]+$/.test(q) ? Math.abs(parseAmt(q)) : NaN;
    const forms = a => [String(a).replace('.', ','), a.toFixed(2).replace('.', ','), money(a).replace(/\s?€/, '').replace(/\s/g, '')];
    tx = tx.filter(x => (x.note || '').toLowerCase().includes(q) || catById(x.cat).name.toLowerCase().includes(q) || forms(x.amount).some(f => f.includes(q)) || (isFinite(qn) && Math.abs(x.amount - qn) < 0.005));
  }
  const used = [...new Set(ptx(ym).filter(x => x.type !== 'transfer' && (S.filter === 'all' || x.type === S.filter)).map(x => x.cat))];
  let h = `<label class="search">${IC.search}<input id="q" type="search" placeholder="Buscar nota, categoría o importe" value="${esc(S.q)}" autocomplete="off"></label>
    <div class="chips">${[['all','Todos'],['gasto','Gastos'],['ingreso','Ingresos'],['transfer','Transferencias']].filter(([k]) => k !== 'transfer' || ptx(ym).some(x => x.type === 'transfer')).map(([k,l]) => `<button class="fc ${S.filter===k?'on':''}" data-act="filter" data-f="${k}">${l}</button>`).join('')}
    ${used.map(id => { const c = catById(id); return `<button class="fc ${S.fcat===id?'on':''}" data-act="fcat" data-id="${esc(id)}">${esc(c.emoji)} ${esc(c.name)}</button>`; }).join('')}</div>
    <div class="msum"><div><span>Ingresos</span><b style="color:var(--good)">${M0(t.inc)}</b></div><div><span>Gastos</span><b>${M0(t.exp)}</b></div><div><span>Balance</span><b>${M0(t.saved)}</b></div></div>`;
  if (!tx.length) return h + `<section class="card"><div class="empty"><div class="e">🗒️</div>${ptx(ym).length ? 'Nada coincide con tu búsqueda.' : 'No hay movimientos este mes.'}</div></section>`;
  const groups = {}; for (const x of tx) (groups[x.date] = groups[x.date] || []).push(x);
  for (const d of Object.keys(groups)){
    const g = groups[d], dt = g.reduce((a,x) => a + (x.type === 'gasto' ? -x.amount : x.type === 'ingreso' ? x.amount : 0), 0);
    h += `<div class="dayh"><span>${esc(dayLabel(d))}</span><span class="m tn">${dt>=0?'+':'−'}${money(Math.abs(dt))}</span></div><section class="card" style="padding:2px 14px">${g.map(x => txRow(x)).join('')}</section>`;
  }
  return h;
}

function viewRep(){
  let h = `<div class="seg" style="margin-bottom:12px">${[['1','Mes'],['6','6 meses'],['12','12 meses']].map(([k,l]) => `<button class="${S.range===k?'on':''}" data-act="range" data-r="${k}">${l}</button>`).join('')}</div>`;
  return h + (S.range === '1' ? repMonth() : repRange(+S.range));
}
function deltaHtml(now, prev, invert, upto){
  if (!(prev >= 30)) return '<small>—</small>'; // con un mes anterior casi vacío el % no dice nada
  const d = now / prev - 1; const up = d > 0;
  const pm = esc(ymLabel(shiftYm(S.ym,-1),{month:'short'}));
  // mes en curso: "vs 1–16 nov" (los mismos días del mes anterior)
  const fd = ds => { const [, m, d] = ds.split('-'); return +d + ' ' + ymLabel(ds.slice(0, 7), {month:'short'}).toLowerCase(); };
  const ps = upto ? pStart(shiftYm(S.ym, -1)) : '', pe = upto ? addDays(ps, upto - 1) : '';
  const rng = upto ? (ps.slice(0, 7) === pe.slice(0, 7) ? `${+ps.slice(8)}–${fd(pe)}` : `${fd(ps)}–${fd(pe)}`) : pm;
  return `<span class="delta ${invert ? (up ? 'down' : 'up') : (up ? 'up' : 'down')}">${up ? '▲' : '▼'} ${Math.abs(Math.round(d*100))} %</span> <small>vs ${esc(rng)}</small>`;
}
function repMonth(){
  const ym = S.ym, P = planFor(ym), prev = shiftYm(ym, -1), Pp = totals(prev);
  const n = pLen(ym), isCur = ym === curYm(), today = isCur ? dayDiff(pStart(ym), todayStr()) + 1 : n;
  if (!P.n) return `<section class="card"><div class="empty"><div class="e">📊</div>Sin movimientos en ${esc(ymLabel(ym))}.<br>Los informes aparecerán cuando apuntes gastos.</div></section>`;
  const dayAvg = P.exp / (ym > curYm() ? 1 : today);
  let h = `<div class="kpis">
    <div class="kpi"><span>Gastos</span><b>${M0(P.exp)}</b>${(() => {
      // mes en curso: comparar con lo que llevabas gastado el mes anterior a la misma altura, no con el mes entero
      if (!isCur) return deltaHtml(P.exp, Pp.exp);
      const s0 = pStart(prev), same = ptx(prev).filter(t => t.type === 'gasto' && dayDiff(s0, t.date) < today).reduce((a, t) => a + t.amount, 0);
      return deltaHtml(P.exp, same, false, Math.min(today, pLen(prev)));
    })()}</div>
    <div class="kpi"><span>Media diaria</span><b>${M0(dayAvg)}</b><small>${today} día${today>1?'s':''}</small></div>
    <div class="kpi"><span>Tasa de ahorro</span><b>${P.inc > 0 ? pct(P.saved/P.inc) : '—'}</b><small>${M0(P.saved)}</small></div></div>`;
  // donut
  const cs = cats('gasto').map(c => ({c, v: P.by[c.id] || 0})).filter(x => x.v > 0).sort((a,b) => b.v - a.v);
  const unknown = Object.entries(P.by).filter(([id]) => !st().cats.some(c => c.id === id) && ptx(ym).some(t => t.cat === id && t.type === 'gasto')).reduce((a,[,v]) => a+v, 0);
  const top = cs.slice(0,5), rest = cs.slice(5).reduce((a,x) => a + x.v, 0) + unknown;
  const items = top.map(x => ({name:x.c.name, val:x.v, color:cvar(x.c.color), id:x.c.id})); if (rest > 0) items.push({name:'Resto', val:rest, color:'var(--s0)', id:null});
  if (items.length){
    h += `<section class="card"><div class="ch"><h3>¿En qué se va?</h3><span class="sub">toca para ver</span></div><div class="donut-wrap">${donut('dn', items, P.exp)}<div>${items.map((it,i) => `<button class="dl ${S.donutSel===i?'on':''}" data-act="dsel" data-i="${i}"><i style="background:${it.color}"></i><span>${esc(it.name)}</span><small>${Math.round(it.val/P.exp*100)}%</small></button>`).join('')}</div></div>
      ${tbl(['Categoría','Importe','%', 'Mes ant.'], cs.map(x => [esc(x.c.emoji+' '+x.c.name), money(x.v), Math.round(x.v/P.exp*100)+' %', money(Pp.by[x.c.id] || 0)]))}</section>`;
  }
  // acumulado
  const cumArr = (m, upto) => { const dn = pLen(m), s0 = pStart(m), d = Array(dn).fill(0); for (const t of ptx(m)) if (t.type === 'gasto'){ const k = dayDiff(s0, t.date); if (k >= 0 && k < dn) d[k] += t.amount; } let a = 0; return d.map((v,i) => i < upto ? (a += v) : null); };
  const cur = cumArr(ym, today), pv = cumArr(prev, pLen(prev)), N = Math.max(n, pv.length);
  const ser = [{name:esc(ymLabel(ym)), color:'var(--s1)', vals:[...cur, ...Array(N - cur.length).fill(null)], end:true, w:2.5},
               {name:esc(ymLabel(prev)), color:'var(--s0)', vals:[...pv, ...Array(N - pv.length).fill(null)], w:2}];
  if (P.spendable > 0) ser.push({name:'Ritmo presupuesto', color:'var(--ink3)', vals:Array.from({length:N}, (_,i) => i < n ? Math.min(P.fixed,P.spendable) + (P.spendable - Math.min(P.fixed,P.spendable)) * (i+1)/n : null), dash:true, w:1.5, nodot:true});
  h += `<section class="card"><div class="ch"><h3>Gasto acumulado</h3><span class="sub">día a día</span></div>
    <div class="legend"><span><i class="ln" style="background:var(--s1)"></i>${esc(ymLabel(ym))}</span><span><i class="ln" style="background:var(--s0)"></i>${esc(ymLabel(prev))}</span>${P.spendable > 0 ? '<span><i class="dash"></i>Ritmo presupuesto</span>' : ''}</div>
    ${lineChart('cum', {n:N, series:ser, xl:{ticks:[0,9,19,n-1], fmt:i => String(+addDays(pStart(ym), i).slice(8))}, tip:i => `<b>${esc(shortDate(addDays(pStart(ym), i)))}</b>` + ser.filter(s => s.vals[i] != null).map(s => tipRow(s.color, s.name.replace(/&amp;/g,'&'), money0(s.vals[i]), s.dash)).join('')})}
    <p class="hint">${P.spendable > 0 ? ((() => {
      const ideal = ser[2].vals[today-1], cv = cur[today-1], ps = isCur ? paceState(P, elapsed(ym)) : (P.exp > P.spendable ? 'over' : 'ok');
      if (!isCur) return cv > ideal ? `Terminaste <b class="m">${money0(cv - ideal)}</b> por encima de tu presupuesto de gasto.` : `Terminaste <b class="m">${money0(ideal - cv)}</b> por debajo de tu presupuesto de gasto. ¡Bien!`;
      if (ps !== 'ok') return `Vas <b class="m">${money0(cv - ideal)}</b> por encima del ritmo ideal (fijos + gasto repartido por días).`;
      return cv > ideal ? `Vas en tu ritmo: apenas <b class="m">${money0(cv - ideal)}</b> por encima del ideal, dentro del margen.` : `Vas <b class="m">${money0(ideal - cv)}</b> por debajo del ritmo ideal. ¡Bien!`;
    })()) : 'Define tus ingresos y objetivo en Plan para ver el ritmo ideal.'}</p></section>`;
  // por día de la semana
  // media por día de la semana (un mes puede tener 5 martes y 4 jueves), sin fijos
  const wdTot = Array(7).fill(0); for (const t of ptx(ym)) if (t.type === 'gasto' && !t.rec) wdTot[weekday(t.date)] += t.amount;
  const wdN = weekdayCounts(ym, Math.max(1, today)), wd = wdTot.map((v, i) => wdN[i] ? v / wdN[i] : 0);
  if (wd.some(v => v > 0)){
    const L = ['L','M','X','J','V','S','D'], LF = ['lunes','martes','miércoles','jueves','viernes','sábado','domingo'], LP = ['lunes','martes','miércoles','jueves','viernes','sábados','domingos'];
    const mxI = wd.indexOf(Math.max(...wd));
    h += `<section class="card"><div class="ch"><h3>¿Qué días gastas más?</h3><span class="sub">media por día · sin fijos</span></div>
      ${barChart('wd', {labels:L, series:[{name:'Media', color:'var(--s1)', vals:wd}], H:150, tip:i => `<b>${LF[i]}</b>${tipRow('var(--s1)', 'Media', money(wd[i]))}${tipRow('var(--ink3)', LP[i].charAt(0).toUpperCase() + LP[i].slice(1), String(wdN[i]))}`})}
      <p class="hint">Los <b>${LP[mxI]}</b> son tu día más caro ${isCur ? 'este mes' : 'en ' + esc(ymLabel(ym))}: <b class="m">${money0(wd[mxI])}</b> de media.</p></section>`;
  }
  // top gastos
  const big = ptx(ym).filter(t => t.type === 'gasto').sort((a,b) => b.amount - a.amount).slice(0,5);
  if (big.length) h += `<section class="card"><div class="ch"><h3>Gastos más grandes</h3></div>${big.map(t => txRow(t, {date:true})).join('')}</section>`;
  return h;
}
function repRange(N){
  const months = Array.from({length:N}, (_,i) => shiftYm(S.ym, i - N + 1));
  const T = months.map(m => totals(m)), withData = T.filter(t => t.n > 0);
  if (!withData.length) return `<section class="card"><div class="empty"><div class="e">📊</div>Aún no hay datos en estos meses.</div></section>`;
  const k = withData.length, sInc = withData.reduce((a,t) => a+t.inc, 0), sExp = withData.reduce((a,t) => a+t.exp, 0);
  const lab = months.map(m => ymLabel(m, {month:'short'}).slice(0, N > 6 ? 1 : 3));
  const curI = months.indexOf(curYm());
  let h = `<div class="kpis">
    <div class="kpi"><span>Media ingresos</span><b>${M0(sInc/k)}</b><small>/mes</small></div>
    <div class="kpi"><span>Media gastos</span><b>${M0(sExp/k)}</b><small>/mes</small></div>
    <div class="kpi"><span>Ahorro total</span><b>${M0(sInc - sExp)}</b><small>${sInc > 0 ? pct((sInc-sExp)/sInc) + ' tasa' : ''}</small></div></div>`;
  h += `<section class="card"><div class="ch"><h3>Ingresos y gastos</h3></div>
    <div class="legend"><span><i style="background:var(--s3)"></i>Ingresos</span><span><i style="background:var(--s2)"></i>Gastos</span></div>
    ${barChart('ie', {labels:lab, cur:curI, series:[{name:'Ingresos', color:'var(--s3)', vals:T.map(t => t.inc)}, {name:'Gastos', color:'var(--s2)', vals:T.map(t => t.exp)}],
      tip:i => `<b>${esc(ymFull(months[i]))}</b>${tipRow('var(--s3)','Ingresos',money0(T[i].inc))}${tipRow('var(--s2)','Gastos',money0(T[i].exp))}${tipRow('var(--ink3)','Balance',money0(T[i].saved))}`})}
    ${tbl(['Mes','Ingresos','Gastos','Ahorro'], months.map((m,i) => [esc(ymFull(m)), money0(T[i].inc), money0(T[i].exp), money0(T[i].saved)]))}</section>`;
  const tg = months.map(m => planFor(m).target);
  h += `<section class="card"><div class="ch"><h3>Ahorro por mes</h3></div>
    <div class="legend"><span><i style="background:var(--s1)"></i>Ahorrado</span><span><i style="background:var(--bad)"></i>Negativo</span>${tg[tg.length-1] > 0 ? '<span><i class="dash"></i>Objetivo actual</span>' : ''}</div>
    ${barChart('sv', {labels:lab, cur:curI, target:tg[tg.length-1], series:[{name:'Ahorro', color:v => v < 0 ? 'var(--bad)' : 'var(--s1)', vals:T.map(t => t.saved)}],
      tip:i => `<b>${esc(ymFull(months[i]))}</b>${tipRow(T[i].saved < 0 ? 'var(--bad)' : 'var(--s1)','Ahorrado',money0(T[i].saved))}${tg[i] > 0 ? tipRow('var(--ink3)','Objetivo',money0(tg[i]),true) : ''}`})}
    <p class="hint">${(() => { const hit = months.filter((m,i) => T[i].n && tg[i] > 0 && T[i].saved >= tg[i]).length; return tg.some(x => x > 0) ? `Cumpliste tu objetivo de ahorro en <b>${hit} de ${k}</b> meses con datos.` : 'Define un objetivo de ahorro en Plan para compararlo.'; })()}</p></section>`;
  // ranking categorías
  const byC = {}; for (const t of T) for (const [id,v] of Object.entries(t.by)) byC[id] = (byC[id] || 0) + v;
  const rk = cats('gasto').map(c => ({c, v: byC[c.id] || 0})).filter(x => x.v > 0).sort((a,b) => b.v - a.v);
  if (rk.length){
    const mx = rk[0].v;
    h += `<section class="card"><div class="ch"><h3>Categorías</h3><span class="sub">media/mes</span></div>${rk.map(x => `<div class="rank"><span class="tile tint" style="--c:${cvar(x.c.color)};width:28px;height:28px;font-size:14px;border-radius:9px">${esc(x.c.emoji)}</span><div><b>${esc(x.c.name)}</b><div class="bar" style="--c:${cvar(x.c.color)}"><i style="width:${x.v/mx*100}%"></i></div></div><div class="r">${M0(x.v/k)}<small>${M0(x.v)} total</small></div></div>`).join('')}</section>`;
    const tc = rk.find(x => x.c.id === S.trend) ? S.trend : rk[0].c.id, tcat = catById(tc);
    const vals = T.map(t => t.by[tc] || 0);
    h += `<section class="card"><div class="ch"><h3>Evolución por categoría</h3></div>
      <div class="chips" style="margin-bottom:10px">${rk.map(x => `<button class="fc ${x.c.id===tc?'on':''}" data-act="trend" data-id="${esc(x.c.id)}">${esc(x.c.emoji)} ${esc(x.c.name)}</button>`).join('')}</div>
      ${barChart('tr', {labels:lab, cur:curI, target:tcat.limit, H:150, series:[{name:tcat.name, color:cvar(tcat.color), vals}], tip:i => `<b>${esc(ymFull(months[i]))}</b>${tipRow(cvar(tcat.color), tcat.name, money0(vals[i]))}${tcat.limit ? tipRow('var(--ink3)','Límite',money0(tcat.limit),true) : ''}`})}
      ${tcat.limit ? '<div class="legend" style="margin:8px 0 0"><span><i class="dash"></i>Límite actual</span></div>' : ''}</section>`;
  }
  return h;
}

function goalInfo(g){
  const saved = goalSaved(g), rem = Math.max(0, (g.target || 0) - saved);
  let per = null, ml = null, past = false;
  if (isYm(g.date)){ ml = ymDiff(curYm(), g.date) + 1; if (ml < 1){ past = true; ml = null; } else per = rem / ml; }
  return {saved, rem, per, ml, past, p: g.target > 0 ? Math.min(1, saved / g.target) : 0};
}
function viewPlan(){
  const s = st(), p = s.plan, P = planFor(S.ym);
  const exp = cats('gasto'), sumLim = exp.reduce((a,c) => a + (c.limit > 0 ? c.limit : 0), 0);
  // los gastos fijos de categorías sin límite (el alquiler, p. ej.) también ocupan parte de tus ingresos
  const fixNoLim = r2(s.recurring.filter(r => r.type === 'gasto' && !(catById(r.cat).limit > 0)).reduce((a, r) => a + r.amount, 0));
  const free = P.base - P.target - sumLim - fixNoLim;
  let h = `<section class="card"><div class="ch"><h3>Plan de ahorro mensual</h3></div>
    <div class="seg" style="margin-bottom:12px"><button class="${p.mode==='percent'?'on':''}" data-act="planmode" data-m="percent">% de ingresos</button><button class="${p.mode==='fixed'?'on':''}" data-act="planmode" data-m="fixed">Cantidad fija</button></div>
    <div class="g2"><label class="field">${p.mode==='percent' ? 'Ahorrar (%)' : 'Ahorrar al mes'}<span class="${p.mode==='percent'?'':'euro'}"><input inputmode="decimal" data-plan="value" value="${esc(amtStr(p.value))}" placeholder="${p.mode==='percent'?'20':'300'}"></span></label>
    <label class="field">Ingresos previstos<span class="euro"><input inputmode="decimal" data-plan="expected" value="${esc(amtStr(p.expected))}" placeholder="1.800"></span></label></div>
    <p class="hint">Los previstos se usan hasta que apuntes los ingresos reales del mes.</p>
    <label class="field" style="margin-top:12px">Tu mes empieza el día
      <select data-sd="1">${(() => { const cv = p.startMode === 'lw' ? 'lw' : String(p.startDay || 1); return [['1','1 (mes normal)'], ['lw','Último día laborable'], ...Array.from({length:30}, (_,i) => [String(i+2), 'Día ' + (i+2)])].map(([v,l]) => `<option value="${v}" ${cv === v ? 'selected' : ''}>${l}</option>`).join(''); })()}</select></label>
    <p class="hint">${(p.startMode === 'lw' || (p.startDay || 1) > 1)
      ? `Ahora: <b>${esc(ymLabel(curYm()))} = ${esc(pRange(curYm()))}</b>. ${p.startMode === 'lw' ? 'Cada mes empieza el último día de lunes a viernes del mes anterior. ' : (p.startDay > 28 ? 'En los meses más cortos empieza el último día del mes. ' : '')}Si tu nómina llega hasta ${EARLY_DAYS} días antes (festivo, adelanto…), también cuenta para el mes siguiente.`
      : '¿Cobras a final de mes? Elige el día en que cobras, o “Último día laborable” si cobras el último día hábil: ese dinero contará para el mes siguiente.'}</p>`;
  if (P.base > 0){
    const W = P.base || 1, sv = Math.max(0, P.target), lm = Math.min(sumLim, Math.max(0, W - sv)), fx = Math.min(fixNoLim, Math.max(0, W - sv - lm)), fr = Math.max(0, W - sv - lm - fx);
    h += `<div class="stack">${sv ? `<i style="width:${sv/W*100}%;background:var(--s3)"></i>` : ''}${lm ? `<i style="width:${lm/W*100}%;background:var(--s1)"></i>` : ''}${fx ? `<i style="width:${fx/W*100}%;background:var(--s5)"></i>` : ''}${fr ? `<i style="width:${fr/W*100}%;background:var(--s0)"></i>` : ''}</div>
      <div class="sl"><span>${P.usingExpected ? 'Ingresos previstos' : 'Ingresos de ' + esc(ymLabel(S.ym))}</span><b class="m">${money(P.base)}</b></div>
      <div class="sl"><span><i style="background:var(--s3)"></i>Ahorro</span><b class="m">${money(P.target)}</b></div>
      <div class="sl"><span><i style="background:var(--s1)"></i>Límites por categoría</span><b class="m">${money(sumLim)}</b></div>
      ${fixNoLim > 0 ? `<div class="sl"><span><i style="background:var(--s5)"></i>Fijos sin límite</span><b class="m">${money(fixNoLim)}</b></div>` : ''}
      <div class="sl tot"><span><i style="background:var(--s0)"></i>${free >= 0 ? 'Sin asignar' : 'Te faltan'}</span><b class="m" style="color:${free >= 0 ? 'var(--ink)' : 'var(--bad)'}">${money(Math.abs(free))}</b></div>
      ${free < 0 ? `<p class="hint">⚠ Tus límites${fixNoLim > 0 ? ' y fijos' : ''} no caben con tu objetivo de ahorro. Baja algún límite.</p>` : ''}
      ${fixNoLim > 0 ? '<p class="hint">“Fijos sin límite” son tus gastos fijos de categorías sin límite (alquiler, suscripciones…).</p>' : ''}`;
  }
  h += `</section>`;
  // límites
  h += `<section class="card"><div class="ch"><h3>Límites mensuales</h3><button class="link" data-act="suggest">✨ Sugerir</button></div>`;
  for (const c of exp){
    h += `<div class="limr"><span class="tile tint" style="--c:${cvar(c.color)}">${esc(c.emoji)}</span><button class="nm" data-act="editcat" data-id="${esc(c.id)}"><b>${esc(c.name)}</b><small>Este mes: <span class="m">${money0(P.by[c.id] || 0)}</span></small></button><span class="euro"><input class="inp" inputmode="decimal" placeholder="—" data-lim="${esc(c.id)}" value="${esc(amtStr(c.limit))}" aria-label="Límite ${esc(c.name)}"></span></div>`;
  }
  h += `<p class="hint">Vacío = sin límite. “Sugerir” usa tu gasto medio de los últimos 3 meses.</p></section>`;
  // metas
  h += `<section class="card"><div class="ch"><h3>Metas de ahorro</h3><button class="link" data-act="newgoal">+ Nueva</button></div>`;
  if (!s.goals.length) h += `<p class="hint" style="margin:0">¿Ahorras para algo? Un viaje, un fondo de emergencia, un coche… Ponle cantidad y fecha y te diré cuánto apartar cada mes.</p><button class="btn soft block" style="margin-top:12px" data-act="newgoal">Crear mi primera meta</button>`;
  let needAll = 0;
  for (const g of s.goals){
    const gi = goalInfo(g); if (gi.per) needAll += gi.per;
    const C = 2*Math.PI*27;
    h += `<div class="goal"><div class="ring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="none" stroke="var(--card2)" stroke-width="7"/><circle cx="32" cy="32" r="27" fill="none" stroke="var(--s3)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(gi.p*C).toFixed(1)} ${C.toFixed(1)}"/></svg><span>${esc(g.emoji || '🎯')}</span></div>
      <div><h4>${esc(g.name)}</h4><p><b class="m" style="color:var(--ink)">${money0(gi.saved)}</b> de <span class="m">${money0(g.target)}</span> · ${Math.round(gi.p*100)} %<br>${gi.rem <= 0 ? '🎉 ¡Conseguida!'
        : gi.past ? `⏰ La fecha (${esc(ymLabel(g.date))} ${esc(g.date.slice(0,4))}) ya pasó · faltan <span class="m">${money0(gi.rem)}</span>`
        : gi.per != null ? `Aparta <b class="m" style="color:var(--ink)">${money0(gi.per)}/mes</b> para ${esc(ymLabel(g.date))} ${esc(g.date.slice(0,4))}` : `Faltan <span class="m">${money0(gi.rem)}</span> · sin fecha`}
        ${goalAcc(g) ? `<br><small>🔗 Saldo de ${esc(accById(g.acc).emoji)} ${esc(accById(g.acc).name)}</small>` : ''}</p>
      <div class="acts">${goalAcc(g) ? '' : `<button class="btn sm lime" data-act="contrib" data-id="${esc(g.id)}">+ Aportar</button>`}<button class="btn sm soft" data-act="editgoal" data-id="${esc(g.id)}">Editar</button></div></div></div>`;
  }
  if (needAll > 0 && P.target > 0) h += `<p class="hint">Tus metas necesitan <b class="m">${money0(needAll)}/mes</b> y tu objetivo de ahorro es <b class="m">${money0(P.target)}/mes</b>. ${needAll > P.target ? '⚠ Te quedas corto.' : '✓ Te llega.'}</p>`;
  h += `</section>`;
  // fijos
  h += `<section class="card"><div class="ch"><h3>Fijos mensuales</h3></div>`;
  if (!s.recurring.length) h += `<p class="hint" style="margin:0">Al apuntar la nómina, el alquiler o una suscripción, activa <b>Repetir cada mes</b> y cada mes los añades con un toque.</p>`;
  else h += `<p class="hint" style="margin:0 0 4px">Toca uno para cambiar su importe, día o categoría.</p>`;
  for (const r of s.recurring){
    const c = catById(r.cat);
    h += `<button class="list-row" data-act="editrec" data-id="${esc(r.id)}"><span class="tile tint" style="--c:${cvar(c.color)}">${esc(c.emoji)}</span><span class="mid"><b>${esc(r.note || c.name)}</b><small>Día ${esc(r.day || 1)} · ${esc(c.name)}${st().accounts.length > 1 ? ' · ' + esc(accById(r.acc).name) : ''}</small></span><span class="amt ${r.type} m">${signed(r.amount, r.type)}</span></button>`;
  }
  h += `</section>`;
  // cuentas
  h += `<section class="card"><div class="ch"><h3>Cuentas y tarjetas</h3><button class="link" data-act="newacc">+ Nueva</button></div>`;
  for (const a of s.accounts) h += `<button class="list-row" data-act="editacc" data-id="${esc(a.id)}"><span class="tile" style="background:var(--card2)">${esc(a.emoji || '💳')}</span><span class="mid"><b>${esc(a.name)}</b><small>Saldo inicial ${M0(a.initial || 0)}</small></span><span class="amt m">${money(accBalance(a.id))}</span></button>`;
  h += `<p class="hint">Con dos o más cuentas podrás elegir cuál usas en cada movimiento y hacer transferencias.</p></section>`;
  // categorías
  h += `<section class="card"><div class="ch"><h3>Categorías</h3></div><div class="sec-t" style="margin:0 0 8px">Gastos</div><div class="catgrid">${cats('gasto').map(c => `<button class="cg" data-act="editcat" data-id="${esc(c.id)}"><span class="tile tint" style="--c:${cvar(c.color)}">${esc(c.emoji)}</span><span>${esc(c.name)}</span></button>`).join('')}<button class="cg" data-act="newcat" data-type="gasto"><span class="tile" style="background:var(--card)">＋</span><span>Nueva</span></button></div>
    <div class="sec-t" style="margin:16px 0 8px">Ingresos</div><div class="catgrid">${cats('ingreso').map(c => `<button class="cg" data-act="editcat" data-id="${esc(c.id)}"><span class="tile tint" style="--c:${cvar(c.color)}">${esc(c.emoji)}</span><span>${esc(c.name)}</span></button>`).join('')}<button class="cg" data-act="newcat" data-type="ingreso"><span class="tile" style="background:var(--card)">＋</span><span>Nueva</span></button></div></section>`;
  // datos
  h += `<section class="card"><div class="ch"><h3>Tus datos</h3></div>
    <div class="rowb"><button class="btn soft" data-act="csv">Exportar / importar CSV</button><button class="btn soft" data-act="backup">Copia de seguridad</button></div>
    <div class="rowb" style="margin-top:8px"><button class="btn soft" data-act="demoreset">Datos de ejemplo</button><button class="btn danger" data-act="demoblank">Borrar todo</button></div>
    <p class="hint">🔒 Tus datos se guardan solo en este dispositivo: no hay servidores ni registro. Haz una copia de seguridad de vez en cuando por si cambias de móvil.</p>
    ${installBlock() ? '<div style="margin-top:12px">' + installBlock() + '</div>' : ''}</section>`;
  h += `<section class="card"><div class="ch"><h3>¿Ideas o fallos?</h3></div><p class="hint" style="margin:0 0 12px">Cuéntame qué mejorarías. Leo todas las sugerencias.</p><button class="btn soft block" data-act="feedback">💬 Enviar sugerencia</button></section>`;
  h += credit();
  return h;
}

const TITLES = {home:'Resumen', list:'Movimientos', rep:'Informes', plan:'Plan'};
function render(){
  CH = {};
  $('#ttl').textContent = TITLES[S.tab];
  syncStartDay();
  $('#mlabel').innerHTML = esc(innerWidth < 370 ? ymLabel(S.ym, {month:'short'}) + ' ' + S.ym.slice(0,4) : ymFull(S.ym)) + (FIN() ? `<small>${esc(pRange(S.ym))}</small>` : '');
  $('#todayBtn').hidden = S.ym === curYm() || !!S.welcome;
  document.body.classList.toggle('priv', S.priv);
  $('#privBtn').innerHTML = S.priv ? IC.eyeoff : IC.eye;
  $$('.tab').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  document.body.classList.toggle('wel', !!S.welcome);
  if (S.welcome && S.ready){ $('#view').innerHTML = viewWelcome(); return; }
  const v = {home:viewHome, list:viewList, rep:viewRep, plan:viewPlan}[S.tab];
  const qFocus = document.activeElement && document.activeElement.id === 'q';
  $('#view').innerHTML = S.ready ? v() : `<div class="empty" style="padding-top:60px">Cargando tus datos…</div>`;
  S.dirty = false;
  bindCharts();
  if (qFocus){ const q = $('#q'); if (q){ q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
}
function softRender(){
  const a = document.activeElement;
  if (a && /INPUT|SELECT|TEXTAREA/.test(a.tagName) && a.id !== 'q' && ($('#view').contains(a) || $('#sheet').contains(a))){ S.dirty = true; return; }
  render();
}
document.addEventListener('focusout', () => setTimeout(() => { const a = document.activeElement; if (S.dirty && !(a && /INPUT|SELECT|TEXTAREA/.test(a.tagName))) render(); }, 0));

/* =================== toast =================== */
let undoFn = null;
function toast(msg, undo){
  $('#toastTxt').textContent = msg; undoFn = undo || null; $('#toastBtn').hidden = !undo;
  const t = $('#toast'); t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => { t.classList.remove('show'); undoFn = null; }, undo ? 4500 : 2600);
}
$('#toastBtn').addEventListener('click', () => { if (undoFn){ const f = undoFn; undoFn = null; f(); $('#toast').classList.remove('show'); } });

/* =================== hojas =================== */
let F = null;
function openSheet(title, body, extraHead = ''){
  $('#sheet').innerHTML = `<div class="shead"><div class="grab"></div><div class="r"><h2>${title}</h2>${extraHead}</div></div>${body}`;
  $('#sw').hidden = false; $('#sheet').scrollTop = 0; hPush(); fitVV();
}
function closeSheet(fromBack){ $('#sw').hidden = true; $('#sheet').innerHTML = ''; F = null; if (!fromBack) hPop(); if (S.dirty) render(); }
// botón/gesto "atrás" (Android): cierra la ventana abierta en vez de salir de la app
let hEntry = false, hPending = false, hWant = false;
function hPush(){ if (hPending){ hWant = true; return; } if (hEntry) return; try { history.pushState({mcSheet:1}, ''); hEntry = true; } catch(e){} }
function hPop(){ if (!hEntry) return; hEntry = false; hPending = true; try { history.back(); } catch(e){ hPending = false; } }
window.addEventListener('popstate', () => {
  if (hPending){ hPending = false; if (hWant){ hWant = false; if (!$('#sw').hidden) hPush(); } return; }
  if (hEntry){ hEntry = false; if (!$('#sw').hidden) closeSheet(true); }
});
// con el teclado abierto, la ventana se ajusta al hueco visible (que no tape el botón de guardar)
function fitVV(){
  const vv = window.visualViewport, sw = $('#sw'); if (!vv || !sw) return;
  const kb = window.innerHeight - vv.height > 80;
  if (kb && !sw.hidden){ sw.style.top = vv.offsetTop + 'px'; sw.style.height = vv.height + 'px'; sw.style.bottom = 'auto'; }
  else { sw.style.top = sw.style.height = sw.style.bottom = ''; }
}
if (window.visualViewport){ visualViewport.addEventListener('resize', fitVV); visualViewport.addEventListener('scroll', fitVV); }
document.addEventListener('focusin', e => {
  const t = e.target; if (!t.closest || !t.closest('#sheet') || !/INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
  setTimeout(() => { fitVV(); try { t.scrollIntoView({block:'center', behavior:'smooth'}); } catch(_){} }, 320);
});
// iconos: un solo emoji, aunque sea compuesto (familias, banderas, tonos de piel)
function graphemes(v){ v = String(v || ''); try { return [...new Intl.Segmenter('es', {granularity:'grapheme'}).segment(v)].map(x => x.segment); } catch(e){ return Array.from(v); } }
function oneEmoji(v){ const g = graphemes(String(v || '').trim()).filter(x => x.trim()); return g.length ? g[g.length - 1] : ''; }
document.addEventListener('input', e => { const t = e.target; if (t.id === 'cEmoji' || t.id === 'aEmoji'){ const v = oneEmoji(t.value); if (v !== t.value) t.value = v; } });
// arrastrar para cerrar
(() => {
  const sh = $('#sheet'), bd = () => $('#sw .bd');
  let y0 = null, x0 = 0, t0 = 0, dy = 0, mode = '';  // mode: '' (decidiendo) | 'drag' | 'no'
  const NO = '.kp,input,textarea,select,.chart,.cscroll,.sugg,.swatches,.mgrid';
  const begin = (x, y, target) => {
    const inHead = !!target.closest('.shead');
    if (!inHead && target.closest(NO)) return;
    if (!inHead && sh.scrollTop > 0) return;
    y0 = y; x0 = x; t0 = Date.now(); dy = 0; mode = inHead ? 'drag' : '';
  };
  const move = (x, y, ev) => {
    if (y0 == null) return;
    const ddy = y - y0, ddx = x - x0;
    if (mode === ''){
      if (Math.abs(ddy) < 8 && Math.abs(ddx) < 8) return;
      mode = (ddy > 0 && Math.abs(ddy) > Math.abs(ddx) && sh.scrollTop <= 0) ? 'drag' : 'no';
      if (mode === 'drag'){ y0 = y; }
    }
    if (mode !== 'drag') return;
    if (ev && ev.cancelable) ev.preventDefault();
    dy = Math.max(0, y - y0); sh.classList.add('dragging'); sh.style.transform = `translateY(${dy}px)`;
    const b = bd(); if (b) b.style.opacity = String(Math.max(.25, 1 - dy / 500));
  };
  const end = () => {
    if (y0 == null) return; const was = mode === 'drag'; y0 = null; mode = '';
    if (!was) return;
    const fast = dy > 40 && dy / Math.max(1, Date.now() - t0) > .6;
    sh.classList.remove('dragging'); sh.style.transition = 'transform .2s';
    const b = bd(); if (b){ b.style.transition = 'opacity .2s'; b.style.opacity = ''; }
    if (dy > 110 || fast){ sh.style.transform = 'translateY(100%)'; setTimeout(() => { closeSheet(); sh.style.transform = ''; sh.style.transition = ''; }, 180); }
    else { sh.style.transform = ''; setTimeout(() => sh.style.transition = '', 220); }
  };
  sh.addEventListener('touchstart', e => { if (e.touches.length === 1) begin(e.touches[0].clientX, e.touches[0].clientY, e.target); }, {passive:true});
  sh.addEventListener('touchmove', e => { if (e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY, e); }, {passive:false});
  sh.addEventListener('touchend', end); sh.addEventListener('touchcancel', end);
  // ratón (ordenador): solo desde la barra de arriba
  sh.addEventListener('mousedown', e => { if (e.target.closest('.shead') && !e.target.closest('button')) begin(e.clientX, e.clientY, e.target); });
  window.addEventListener('mousemove', e => move(e.clientX, e.clientY, null));
  window.addEventListener('mouseup', end);
})();

/* ---- teclado ---- */
function keypad(okLabel){
  const k = (v, cls = '', lab = v, aria = '') => `<button class="k ${cls}" data-act="kp" data-k="${v}"${aria ? ` aria-label="${aria}"` : ''}>${lab}</button>`;
  return `<div class="kp">${k('1')}${k('2')}${k('3')}${k('÷','op','÷','Dividir')}${k('del','op',IC.del,'Borrar')}${k('4')}${k('5')}${k('6')}${k('×','op','×','Multiplicar')}${k('C','op','C','Borrar todo')}${k('7')}${k('8')}${k('9')}${k('−','op','−','Restar')}<button class="k ok" data-act="ok">${IC.check}<span>${okLabel}</span></button>${k(',','op',',','Coma decimal')}${k('0')}${k('=','op eq','=','Calcular')}${k('+','op','+','Sumar')}</div>`;
}
const OPS_RE = /[+−×÷]/;
const hasOp = e => OPS_RE.test(e || '');
const lastNum = e => String(e || '').split(OPS_RE).pop();
// Calcula la expresión respetando prioridades (× y ÷ antes que + y −). Devuelve NaN si no es válida.
function evalExpr(e){
  e = String(e || '').replace(/[+−×÷]$/, '');
  if (!e) return 0;
  const tk = e.match(/\d+(?:,\d*)?|[+−×÷]/g); if (!tk) return 0;
  const nums = [], ops = [];
  for (const t of tk){ if (OPS_RE.test(t)) ops.push(t); else nums.push(parseFloat(t.replace(',', '.')) || 0); }
  if (nums.length !== ops.length + 1) return NaN;
  const n2 = [nums[0]], o2 = [];
  for (let i = 0; i < ops.length; i++){
    const o = ops[i], b = nums[i+1];
    if (o === '×') n2[n2.length-1] *= b;
    else if (o === '÷'){ if (b === 0) return NaN; n2[n2.length-1] /= b; }
    else { o2.push(o); n2.push(b); }
  }
  let r = n2[0]; for (let i = 0; i < o2.length; i++) r = o2[i] === '+' ? r + n2[i+1] : r - n2[i+1];
  return isFinite(r) ? r2(r) : NaN;
}
function kp(k){
  vib(); let e = F.expr || '';
  const last = lastNum(e), endsOp = /[+−×÷]$/.test(e);
  if (k === 'del') e = e.slice(0,-1);
  else if (k === 'C') e = '';
  else if (k === '='){
    if (!hasOp(e)) return;
    const v = evalExpr(e);
    if (!isFinite(v)){ shakeEl('#amtbox'); toast('No se puede dividir entre 0'); return; }
    if (v < 0){ shakeEl('#amtbox'); toast('El resultado es negativo'); return; }
    if (v > MAX_AMT){ shakeEl('#amtbox'); toast('Máximo ' + MAX_TXT); return; }
    e = v ? amtStr(v) : '';
  }
  else if (OPS_RE.test(k)){
    if (e === '' || last.endsWith(',')) return;
    if (endsOp) e = e.slice(0,-1);
    e += k;
  }
  else if (k === ','){ if (!last.includes(',')) e += last === '' ? '0,' : ','; }
  else {
    if (last.includes(',') && last.split(',')[1].length >= 2) return;
    if (!last.includes(',') && last.length >= 7){ shakeEl('#amtbox'); return; }
    if (last === '0') e = e.slice(0,-1);
    e += k;
  }
  F.expr = e; updAmt();
}
function updAmt(){
  const e = F.expr || '', v = evalExpr(e), el = $('#amtV'), ex = $('#amtX'); if (!el) return;
  let shown, bad = !isFinite(v) || v < 0 || v > MAX_AMT;
  if (e && !hasOp(e)){ const [i, d] = e.split(','); shown = Number(i || 0).toLocaleString('es-ES', {useGrouping:true}) + (d !== undefined ? ',' + d : ''); }
  else if (!isFinite(v)) shown = 'Error';
  else shown = v ? (v < 0 ? '−' : '') + money(Math.abs(v)).replace(/\s?€/, '') : '0';
  el.innerHTML = isFinite(v) ? `${esc(shown)}<span class="cur">€</span>` : 'Error';
  el.className = 'v ' + (bad ? 'bad' : v ? (F.kind === 'tx' ? F.type : 'gasto') : 'zero');
  ex.textContent = hasOp(e) ? e.replace(/([+−×÷])/g, ' $1 ') + (/[+−×÷]$/.test(e) ? '' : ' =') : '';
}
function amtBlock(){ return `<div class="amtd" id="amtbox"><div class="ex" id="amtX"></div><div class="v zero" id="amtV">0<span class="cur">€</span></div></div>`; }

/* ---- movimiento ---- */
function openTx(tx, preset){
  if (!S.ready || S.welcome) return;
  const defDate = S.ym === curYm() ? todayStr() : (S.ym < curYm() ? pEndIncl(S.ym) : pStart(S.ym));
  const a0 = st().accounts[0].id;
  F = tx ? {kind:'tx', id:tx.id, type:tx.type, expr:amtStr(tx.amount), cat:tx.cat || '', acc:tx.acc || a0, to:tx.to || '', note:tx.note || '', date:tx.date, ts:tx.ts, rec:tx.rec || '', oldYm:tx.date.slice(0,7), origDate:tx.date, fixed:false, showNote:!!tx.note, orig:{amount:tx.amount, cat:tx.cat || '', note:tx.note || '', acc:tx.acc || a0}}
         : {kind:'tx', type:'gasto', expr:'', cat:'', acc:a0, to:'', note:'', date:defDate, fixed:false, showNote:false, ...(preset || {})};
  renderTxSheet();
}
function txSheetBody(){
  const isT = F.type === 'transfer', ym = periodOf(F.date || todayStr()), t = totals(ym);
  let mid = '';
  if (isT){
    const opts = sel => st().accounts.map(a => `<option value="${esc(a.id)}" ${a.id === sel ? 'selected' : ''}>${esc(a.emoji)} ${esc(a.name)}</option>`).join('');
    mid = `<div class="accsel"><select id="tAcc">${opts(F.acc)}</select><span style="color:var(--ink3)">${IC.swap}</span><select id="tTo">${opts(F.to || (st().accounts.find(a => a.id !== F.acc) || {}).id)}</select></div>`;
  } else {
    const u = catUsage(F.type), list = [...cats(F.type)].sort((a,b) => (u[b.id] || 0) - (u[a.id] || 0));
    mid = `<div class="cscroll" id="cscroll">${list.map(c => {
      let sm = '';
      if (F.type === 'gasto' && c.limit > 0){ const left = c.limit - (t.by[c.id] || 0) + (F.id && F.cat === c.id && F.origDate && periodOf(F.origDate) === ym ? (evalExpr(F.expr) || 0) : 0); sm = `<small class="${left < 0 ? 'bad' : ''} m">${left < 0 ? '−' + money0(-left) : money0(left)}</small>`; }
      return `<button class="cc ${F.cat === c.id ? 'on' : ''}" data-act="pickcat" data-id="${esc(c.id)}"><span class="tile tint" style="--c:${cvar(c.color)}">${esc(c.emoji)}</span><span>${esc(c.name)}</span>${sm}</button>`;
    }).join('')}</div>`;
  }
  const dl = F.date === todayStr() ? 'Hoy' : F.date === yestStr() ? 'Ayer' : shortDate(F.date);
  const multi = st().accounts.length > 1;
  const sugg = !isT && F.cat ? [...new Set(Object.values(S.months).flat().filter(x => x.cat === F.cat && x.note).sort((a,b) => (b.ts||0) - (a.ts||0)).map(x => x.note))].slice(0,6) : [];
  return `<div class="seg" style="margin-bottom:4px">${[['gasto','Gasto'],['ingreso','Ingreso'],['transfer','Transferir']].map(([k,l]) => `<button class="${F.type===k?'on':''}" data-act="ftype" data-t="${k}">${l}</button>`).join('')}</div>
    ${amtBlock()}
    ${mid}
    <div class="meta">
      <span class="mc ${F.date !== todayStr() ? 'on' : ''}">${IC.cal}<span id="dLab">${esc(dl)}</span><input type="date" id="fDate" value="${esc(F.date)}" aria-label="Fecha"></span>
      ${F.date === todayStr() ? `<button class="mc" data-act="yest">Ayer</button>` : ''}
      ${multi && !isT ? `<button class="mc" data-act="cycacc">${IC.wallet}${esc(accById(F.acc).name)}</button>` : ''}
      <button class="mc ${F.showNote || F.note ? 'on' : ''}" data-act="note">${IC.note}${F.note ? esc(F.note.slice(0,14)) : 'Nota'}</button>
      ${!isT && !F.rec ? `<button class="mc ${F.fixed ? 'on' : ''}" data-act="fixed">${IC.rep}Repetir cada mes</button>` : ''}
      ${F.rec ? `<span class="mc">${IC.rep}Fijo</span>` : ''}
    </div>
    ${F.showNote ? `<div class="noterow"><input class="inp" id="fNote" value="${esc(F.note)}" placeholder="${F.type === 'ingreso' ? 'Nómina diciembre…' : 'Mercadona, cine con Ana…'}" maxlength="80" autocomplete="off" enterkeyhint="done">${sugg.length ? `<div class="sugg">${sugg.map(s => `<button data-act="sugg" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}</div>` : ''}
    ${keypad(F.id ? 'Guardar' : 'Añadir')}`;
}
function renderTxSheet(){
  const head = F.id ? `<button class="ibtn" data-act="deltx" aria-label="Eliminar" style="color:var(--bad)">${IC.trash}</button>` : '';
  const sc = $('#cscroll') ? $('#cscroll').scrollLeft : 0;
  openSheet(F.id ? 'Editar movimiento' : 'Nuevo movimiento', txSheetBody(), head);
  updAmt();
  if ($('#cscroll')) $('#cscroll').scrollLeft = sc;
  if (F.showNote && F._focusNote){ F._focusNote = false; const n = $('#fNote'); if (n) n.focus(); }
}
function readTx(){ const n = $('#fNote'); if (n) F.note = n.value; const a = $('#tAcc'), b = $('#tTo'); if (a) F.acc = a.value; if (b) F.to = b.value; }
function shakeEl(sel){ const el = $(sel); if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function saveTx(){
  readTx();
  const amt = evalExpr(F.expr);
  if (!(amt > 0)){ shakeEl('#amtbox'); toast(!isFinite(amt) ? 'Revisa la operación' : amt < 0 ? 'El importe no puede ser negativo' : 'Escribe un importe'); return; }
  if (amt > MAX_AMT){ shakeEl('#amtbox'); toast('Máximo ' + MAX_TXT + ' por movimiento'); return; }
  if (F.type === 'transfer'){
    if (!F.to || F.to === F.acc){ shakeEl('.accsel'); toast('Elige dos cuentas distintas'); return; }
  } else if (!F.cat || !st().cats.some(c => c.id === F.cat && c.type === F.type)){ shakeEl('#cscroll'); toast('Elige una categoría'); return; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(F.date)) F.date = todayStr();
  let rec = F.rec || '';
  const note = (F.note || '').trim().slice(0,80);
  const rule = rec ? st().recurring.find(r => r.id === rec) : null;
  // has cambiado un fijo: ¿solo este mes o también los próximos?
  if (rule && F.id && F.orig && !F.scope && (amt !== F.orig.amount || F.cat !== F.orig.cat || note !== F.orig.note || (st().accounts.length > 1 && F.acc !== F.orig.acc))){ askRecScope(rule, amt); return; }
  const recBefore = structuredClone(st().recurring);
  if (rule && F.scope === 'all') mutSettings(s => { const r = s.recurring.find(x => x.id === rec); if (r) Object.assign(r, clean({amount:amt, cat:F.cat, note: note || undefined, acc: st().accounts.length > 1 ? F.acc : r.acc})); if (r && !note) delete r.note; }, false);
  if (F.fixed && !rec && F.type !== 'transfer'){
    rec = uid();
    const r = clean({id:rec, type:F.type, amount:amt, cat:F.cat, note, day:Number(F.date.slice(8)), from:F.date.slice(0,7), acc: st().accounts.length > 1 ? F.acc : undefined});
    mutSettings(s => s.recurring.push(r), false);
  }
  const recChanged = JSON.stringify(recBefore) !== JSON.stringify(st().recurring);
  const tx = clean({id:F.id || uid(), type:F.type, amount:amt, cat:F.type === 'transfer' ? undefined : F.cat, note, date:F.date, ts:F.ts || Date.now(), rec: rec || undefined,
    acc: (st().accounts.length > 1 || F.type === 'transfer') ? F.acc : undefined, to: F.type === 'transfer' ? F.to : undefined});
  const wasEdit = !!F.id, oldYm = F.oldYm, ym = tx.date.slice(0,7);
  const snapBefore = {[ym]: monthTx(ym), ...(oldYm && oldYm !== ym ? {[oldYm]: monthTx(oldYm)} : {})};
  upsertTx(tx, oldYm);
  closeSheet();
  const pym = txPeriod(tx);
  if (!wasEdit && pym !== S.ym) S.ym = pym;
  render();
  // deshacer también quita el fijo que acabas de crear (o devuelve el fijo a como estaba)
  const undo = () => { for (const [m, arr] of Object.entries(snapBefore)) setMonth(m, arr); if (recChanged) mutSettings(s => { s.recurring = recBefore; }, false); render(); };
  if (tx.type === 'gasto'){
    const c = catById(tx.cat);
    if (c.limit > 0){ const left = c.limit - (totals(pym).by[c.id] || 0); toast(left < 0 ? `⚠ Te has pasado ${money0(-left)} en ${c.name}` : `${money(amt)} · quedan ${money0(left)} en ${c.name}`, undo); }
    else toast(`${wasEdit ? 'Guardado' : 'Gasto apuntado'} · ${money(amt)}`, undo);
  } else toast(wasEdit ? 'Cambios guardados' : tx.type === 'ingreso' ? `Ingreso de ${money(amt)} apuntado` : 'Transferencia apuntada', undo);
}
function askRecScope(rule, amt){
  const name = esc(rule.note || catById(rule.cat).name);
  openSheet('¿Cambiar el fijo?', `<p class="hint" style="margin-top:0">Has cambiado <b>${name}</b>${amt !== F.orig.amount ? ` de <b class="m">${money(F.orig.amount)}</b> a <b class="m">${money(amt)}</b>` : ''}. ¿Para qué meses?</p>
    <button class="btn block" data-act="recscope" data-s="once" style="margin-top:12px">Solo este mes</button>
    <button class="btn soft block" data-act="recscope" data-s="all" style="margin-top:8px">Este mes y los próximos</button>
    <p class="hint">Los meses que ya tienes apuntados no cambian.</p>`);
}
function quickAdd(t){
  const tx = clean({id:uid(), type:t.type, amount:t.amount, cat:t.cat, note:t.note, date:todayStr(), ts:Date.now(), acc:t.acc});
  const ym = tx.date.slice(0,7), before = monthTx(ym);
  upsertTx(tx); S.ym = txPeriod(tx); render(); vib();
  const c = catById(t.cat);
  const left = t.type === 'gasto' && c.limit > 0 ? c.limit - (totals(txPeriod(tx)).by[c.id] || 0) : null;
  toast(`${t.note || c.name} · ${money(t.amount)}${left != null ? (left < 0 ? ' · ⚠ límite superado' : ` · quedan ${money0(left)}`) : ''}`, () => { setMonth(ym, before); render(); });
}

/* ---- categoría ---- */
function openCat(cat, type){
  const used = new Set(cats(type).map(c => c.color));
  const c = cat || {id:'', name:'', emoji: type === 'ingreso' ? '💶' : '🏷️', type, limit:0, color: [0,1,2,3,4,5,6,7].find(i => !used.has(i)) ?? -1};
  F = {kind:'cat', id:c.id, type:c.type, color:c.color};
  openSheet(c.id ? 'Editar categoría' : 'Nueva categoría', `
    <div class="g2" style="grid-template-columns:78px 1fr"><label class="field">Icono<input id="cEmoji" value="${esc(c.emoji)}" autocomplete="off" enterkeyhint="done" style="text-align:center;font-size:22px;padding:9px"></label>
    <label class="field">Nombre<input id="cName" value="${esc(c.name)}" maxlength="24" placeholder="Mascotas, gimnasio…"></label></div>
    <div class="field" style="margin-top:12px">Color<div class="swatches" id="sw8">${[0,1,2,3,4,5,6,7,-1].map(i => `<button style="--c:${cvar(i)}" class="${i === c.color ? 'on' : ''}" data-act="color" data-c="${i}" aria-label="Color ${i+2}"></button>`).join('')}</div></div>
    ${c.type === 'gasto' ? `<label class="field" style="margin-top:12px">Límite mensual<span class="euro"><input id="cLim" inputmode="decimal" value="${esc(amtStr(c.limit))}" placeholder="Sin límite"></span></label>` : ''}
    ${c.id ? `<label class="field" style="margin-top:14px">Si la eliminas, sus movimientos pasan a<select id="cMove">${cats(c.type).filter(x => x.id !== c.id).map(x => `<option value="${esc(x.id)}" ${/^otros/.test(x.id) ? 'selected' : ''}>${esc(x.emoji)} ${esc(x.name)}</option>`).join('')}<option value="">Sin categoría</option></select></label>` : ''}
    <div class="rowb" style="margin-top:18px">${c.id ? `<button class="btn danger" data-act="delcat">Eliminar</button>` : ''}<button class="btn" data-act="savecat">Guardar</button></div>`);
}
function saveCat(){
  const name = $('#cName').value.trim(); if (!name){ shakeEl('#cName'); return; }
  const emoji = oneEmoji($('#cEmoji').value) || '🏷️', limEl = $('#cLim'), lim = limEl ? parseAmt(limEl.value) : 0;
  const {id, type, color} = F;
  mutSettings(s => { if (id){ const c = s.cats.find(x => x.id === id); if (c) Object.assign(c, {name, emoji, color, limit: lim > 0 ? lim : 0}); } else s.cats.push({id:'c-'+uid(), name, emoji, type, color, limit: lim > 0 ? lim : 0}); });
  closeSheet(); toast('Categoría guardada');
}

/* ---- metas ---- */
function openGoal(g){
  const x = g || {id:'', name:'', emoji:'🎯', target:0, saved:0, date:''};
  F = {kind:'goal', id:x.id, emoji:x.emoji || '🎯'};
  const ga = goalAcc(x);
  openSheet(x.id ? 'Editar meta' : 'Nueva meta', `
    <div class="swatches" style="margin-bottom:12px">${GOAL_EMOJI.map(e => `<button class="${e === F.emoji ? 'on' : ''}" style="--c:var(--card2);font-size:18px" data-act="gemoji" data-e="${e}">${e}</button>`).join('')}</div>
    <label class="field">Nombre<input id="gName" value="${esc(x.name)}" maxlength="30" placeholder="Viaje a Japón, fondo de emergencia…"></label>
    <div class="g2" style="margin-top:12px"><label class="field">Quiero juntar<span class="euro"><input id="gTarget" inputmode="decimal" value="${esc(amtStr(x.target))}" placeholder="3.000"></span></label>
    <label class="field" id="gSavedW" ${ga ? 'hidden' : ''}>Ya tengo<span class="euro"><input id="gSaved" inputmode="decimal" value="${esc(amtStr(x.saved))}" placeholder="0"></span></label></div>
    <label class="field" style="margin-top:12px">¿Dónde lo guardas?<select id="gAcc"><option value="">Lo apunto yo (con “+ Aportar”)</option>${st().accounts.map(a => `<option value="${esc(a.id)}" ${a.id === ga ? 'selected' : ''}>Saldo de ${esc(a.emoji)} ${esc(a.name)}</option>`).join('')}</select></label>
    <p class="hint">Si lo guardas en una cuenta (por ejemplo, una de ahorro), la meta usa su saldo y se actualiza sola.</p>
    <label class="field" style="margin-top:12px">Para (mes, opcional)<input id="gDate" type="month" value="${esc(x.date)}"></label>
    <div class="rowb" style="margin-top:18px">${x.id ? `<button class="btn danger" data-act="delgoal">Eliminar</button>` : ''}<button class="btn" data-act="savegoal">Guardar</button></div>`);
}
function saveGoal(){
  const name = $('#gName').value.trim(), target = parseAmt($('#gTarget').value), saved = parseAmt($('#gSaved').value) || 0, date = $('#gDate').value || '', acc = $('#gAcc').value || undefined;
  if (!name){ shakeEl('#gName'); return; } if (!(target > 0)){ shakeEl('#gTarget'); return; }
  const {id, emoji} = F;
  mutSettings(s => { if (id){ const g = s.goals.find(x => x.id === id); if (g){ Object.assign(g, {name, target, saved:Math.max(0,saved), date, emoji, acc}); if (!acc) delete g.acc; } } else s.goals.push(clean({id:'g-'+uid(), name, emoji, target, saved:Math.max(0,saved), date, acc})); });
  closeSheet(); toast('Meta guardada');
}
function openContrib(id){
  const g = st().goals.find(x => x.id === id); if (!g || goalAcc(g)) return;
  F = {kind:'contrib', id, expr:'', sign:1};
  const P = planFor(curYm());
  openSheet(`${esc(g.emoji || '🎯')} ${esc(g.name)}`, `
    <div class="seg" style="margin-bottom:4px"><button class="on" data-act="csign" data-s="1">Aportar</button><button data-act="csign" data-s="-1">Retirar</button></div>
    ${amtBlock()}
    <p class="hint" style="text-align:center;margin:-4px 0 12px">Llevas <b class="m">${money(g.saved)}</b> de <span class="m">${money0(g.target)}</span>${P.saved > 0 ? ` · <button class="link" data-act="cfill" data-v="${P.saved}" style="padding:0">usar lo ahorrado este mes (<span class="m">${money0(P.saved)}</span>)</button>` : ''}</p>
    ${keypad('Hecho')}`);
  updAmt();
}
function saveContrib(){
  const v = evalExpr(F.expr) * F.sign; if (!v){ shakeEl('#amtbox'); return; }
  const id = F.id, before = st().goals.find(x => x.id === id).saved || 0;
  mutSettings(s => { const g = s.goals.find(x => x.id === id); g.saved = r2(Math.max(0, (g.saved || 0) + v)); });
  closeSheet();
  const g = st().goals.find(x => x.id === id), done = r2(g.saved - before);   // lo que de verdad ha cambiado (no se puede bajar de 0)
  const undo = () => mutSettings(s => { s.goals.find(x => x.id === id).saved = before; });
  if (v < 0 && !done){ toast('La meta ya estaba a 0'); return; }
  toast(v > 0 && g.saved >= g.target ? `🎉 ¡Meta “${g.name}” conseguida!` : `${done > 0 ? 'Aportados' : 'Retirados'} ${money(Math.abs(done))}${v < 0 && -v > before ? ' (todo lo que había)' : ''} · ${Math.round(g.saved/g.target*100)} %`, undo);
}

/* ---- cuentas ---- */
function openAcc(a){
  const x = a || {id:'', name:'', emoji:'💳', initial:0};
  F = {kind:'acc', id:x.id};
  const canDel = x.id && st().accounts.length > 1;
  openSheet(x.id ? 'Editar cuenta' : 'Nueva cuenta', `
    <div class="g2" style="grid-template-columns:78px 1fr"><label class="field">Icono<input id="aEmoji" value="${esc(x.emoji)}" autocomplete="off" enterkeyhint="done" style="text-align:center;font-size:22px;padding:9px"></label>
    <label class="field">Nombre<input id="aName" value="${esc(x.name)}" maxlength="24" placeholder="Tarjeta, efectivo, banco…"></label></div>
    <label class="field" style="margin-top:12px">Saldo inicial<span class="euro"><input id="aInit" inputmode="decimal" value="${esc(amtStr(x.initial))}" placeholder="0"></span></label>
    ${x.id ? `<p class="hint">Saldo actual: <b class="m">${money(accBalance(x.id))}</b></p>` : '<p class="hint">El saldo inicial es lo que tenías antes de empezar a apuntar.</p>'}
    ${canDel ? `<label class="field" style="margin-top:14px">Si la eliminas, su saldo inicial y sus movimientos pasan a<select id="aMove">${st().accounts.filter(y => y.id !== x.id).map(y => `<option value="${esc(y.id)}">${esc(y.emoji)} ${esc(y.name)}</option>`).join('')}</select></label>` : ''}
    <div class="rowb" style="margin-top:18px">${canDel ? `<button class="btn danger" data-act="delacc">Eliminar</button>` : ''}<button class="btn" data-act="saveacc">Guardar</button></div>`);
}
function saveAcc(){
  const name = $('#aName').value.trim(); if (!name){ shakeEl('#aName'); return; }
  const emoji = oneEmoji($('#aEmoji').value) || '💳', initial = parseAmt($('#aInit').value) || 0, id = F.id;
  mutSettings(s => { if (id){ const a = s.accounts.find(x => x.id === id); if (a) Object.assign(a, {name, emoji, initial}); } else s.accounts.push({id:'a-'+uid(), name, emoji, initial}); });
  closeSheet(); toast('Cuenta guardada');
}

/* ---- fijos: editar la plantilla ---- */
function openRec(id){
  const r = st().recurring.find(x => x.id === id); if (!r) return;
  F = {kind:'rec', id};
  const multi = st().accounts.length > 1;
  openSheet(r.type === 'ingreso' ? 'Ingreso fijo' : 'Gasto fijo', `
    <label class="field">Nombre<input id="rNote" value="${esc(r.note || '')}" maxlength="80" placeholder="${esc(catById(r.cat).name)}"></label>
    <div class="g2" style="margin-top:12px"><label class="field">Importe<span class="euro"><input id="rAmt" inputmode="decimal" value="${esc(amtStr(r.amount))}"></span></label>
    <label class="field">Día del mes<select id="rDay">${Array.from({length:31}, (_, i) => `<option value="${i+1}" ${i+1 === (r.day || 1) ? 'selected' : ''}>${i+1}</option>`).join('')}</select></label></div>
    <label class="field" style="margin-top:12px">Categoría<select id="rCat">${cats(r.type).map(c => `<option value="${esc(c.id)}" ${c.id === r.cat ? 'selected' : ''}>${esc(c.emoji)} ${esc(c.name)}</option>`).join('')}</select></label>
    ${multi ? `<label class="field" style="margin-top:12px">Cuenta<select id="rAcc">${st().accounts.map(a => `<option value="${esc(a.id)}" ${a.id === accOf(r.acc) ? 'selected' : ''}>${esc(a.emoji)} ${esc(a.name)}</option>`).join('')}</select></label>` : ''}
    <div class="rowb" style="margin-top:18px"><button class="btn danger" data-act="delrec2">Eliminar</button><button class="btn" data-act="saverec">Guardar</button></div>
    <p class="hint">Los cambios valen para los próximos meses. Lo que ya está apuntado no cambia (edítalo en Movimientos si hace falta).</p>`);
}
function saveRec(){
  const amount = parseAmt($('#rAmt').value);
  if (!(amount > 0)){ shakeEl('#rAmt'); return; }
  const id = F.id, note = $('#rNote').value.trim().slice(0, 80), day = Math.min(31, Math.max(1, +$('#rDay').value || 1)), cat = $('#rCat').value, acc = $('#rAcc') ? $('#rAcc').value : undefined;
  mutSettings(s => { const r = s.recurring.find(x => x.id === id); if (!r) return; Object.assign(r, {amount, day, cat}); if (note) r.note = note; else delete r.note; if (acc) r.acc = acc; });
  closeSheet(); toast('Fijo guardado');
}

/* ---- CSV: exportar e importar ---- */
function csvExport(){
  const rows = [['fecha','tipo','categoria','cuenta','nota','importe']];
  for (const t of sortTx(Object.values(S.months).flat()).reverse())
    rows.push([t.date, t.type, csvText(t.type === 'transfer' ? '' : catById(t.cat).name), csvText(accById(t.acc).name + (t.type === 'transfer' ? ' → ' + accById(t.to).name : '')), csvText(t.note || ''), ((t.type === 'gasto' ? -1 : 1) * t.amount).toFixed(2).replace('.', ',')]);
  return rows.map(r => r.join(';')).join('\r\n');
}
function openCsv(){
  F = {kind:'csv'};
  openSheet('Exportar e importar CSV', `
    <p class="hint" style="margin-top:0">Para abrir tus movimientos en Excel o Google Sheets.</p>
    <div class="rowb" style="margin-top:10px"><button class="btn" data-act="csvfile">⬇️ Descargar .csv</button><button class="btn soft" data-act="csvcopy">📋 Copiar</button></div>
    <textarea class="big" id="csvt" readonly hidden style="margin-top:8px"></textarea>
    <div class="sec-t" style="margin:20px 0 8px">Importar del banco</div>
    <p class="hint" style="margin-top:0">Descarga los movimientos de tu banco en CSV y elígelo aquí. Los gastos (importes en negativo) e ingresos se añaden a tus meses; los que ya tengas apuntados se saltan.</p>
    <label class="btn soft block" style="position:relative;margin-top:8px">📂 Elegir archivo CSV<input type="file" id="csvf" accept=".csv,text/csv,text/plain" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label>
    <div id="csvconf"></div>`);
}
const noteKey = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
const txKey = t => [t.date, t.type, r2(t.amount).toFixed(2), noteKey(t.note)].join('|');
// prepara los movimientos a importar: tipo, categoría (por nombre, por lo que ya apuntaste con esa nota o "Otros") y duplicados
function csvPlan(){
  const I = F.imp, acc = ($('#impAcc') || {}).value || st().accounts[0].id, skipDup = !$('#impDup') || $('#impDup').checked;
  const learned = {}; for (const t of sortTx(Object.values(S.months).flat()).reverse()) if (t.note && t.cat) learned[t.type + '|' + noteKey(t.note)] = t.cat;
  const have = {}; for (const t of Object.values(S.months).flat()) if (t.type !== 'transfer'){ const k = txKey(t); have[k] = (have[k] || 0) + 1; }
  const out = []; let dup = 0, skipped = 0;
  for (const r of I.list){
    if (r.type === 'transfer'){ skipped++; continue; }
    const type = r.type === 'gasto' || r.type === 'ingreso' ? r.type : r.amount < 0 ? 'gasto' : 'ingreso';
    const byName = r.cat && cats(type).find(c => noteKey(c.name) === noteKey(r.cat));
    const fallback = cats(type).find(c => /^otros/.test(c.id)) || cats(type)[cats(type).length - 1];
    const tx = clean({id:uid(), type, amount: Math.abs(r.amount), cat: (byName && byName.id) || learned[type + '|' + noteKey(r.note)] || (fallback && fallback.id), note: r.note, date: r.date, ts: Date.now(), acc: st().accounts.length > 1 ? acc : undefined});
    const k = txKey(tx);
    if (skipDup && have[k] > 0){ have[k]--; dup++; continue; }
    out.push(tx);
  }
  return {out, dup, skipped};
}
function renderCsvConf(){
  const box = $('#csvconf'), I = F.imp; if (!box || !I) return;
  const head = I.g.head >= 0 ? I.rows[I.g.head] : (I.rows[0] || []).map((_, j) => 'Columna ' + (j + 1));
  const sel = (k, lab) => `<label class="field">${lab}<select data-impcol="${k}"><option value="-1">—</option>${head.map((h, j) => `<option value="${j}" ${I.g.cols[k] === j ? 'selected' : ''}>${esc(String(h).slice(0, 24) || 'Columna ' + (j + 1))}</option>`).join('')}</select></label>`;
  const {out, dup, skipped} = csvPlan(), g = out.filter(t => t.type === 'gasto'), i = out.filter(t => t.type === 'ingreso');
  const ds = out.map(t => t.date).sort();
  box.innerHTML = `<div class="g2" style="margin-top:12px">${sel('date', 'Fecha')}${sel('amount', 'Importe')}</div><div style="margin-top:10px">${sel('note', 'Concepto')}</div>
    ${st().accounts.length > 1 ? `<label class="field" style="margin-top:10px">A la cuenta<select id="impAcc">${st().accounts.map(a => `<option value="${esc(a.id)}" ${a.id === I.acc ? 'selected' : ''}>${esc(a.emoji)} ${esc(a.name)}</option>`).join('')}</select></label>` : ''}
    <label class="chk" style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:13.5px"><input type="checkbox" id="impDup" ${I.dup !== false ? 'checked' : ''}> Saltar los que ya tengo apuntados</label>
    <p class="hint">${out.length ? `${g.length} gasto${g.length === 1 ? '' : 's'} (<span class="m">${money(g.reduce((a, t) => a + t.amount, 0))}</span>) y ${i.length} ingreso${i.length === 1 ? '' : 's'} (<span class="m">${money(i.reduce((a, t) => a + t.amount, 0))}</span>) del ${esc(shortDate(ds[0]))} al ${esc(shortDate(ds[ds.length - 1]))}.` : 'No hay movimientos nuevos que importar.'}${dup ? ` Se saltan ${dup} que ya tenías.` : ''}${skipped ? ` ${skipped} transferencia${skipped === 1 ? '' : 's'} no se importa${skipped === 1 ? '' : 'n'}.` : ''} La categoría se elige por lo que ya apuntaste con ese concepto; si no, va a “Otros”.</p>
    ${out.length ? `<button class="btn block" data-act="csvimp" style="margin-top:8px">Importar ${out.length} movimiento${out.length === 1 ? '' : 's'}</button>` : ''}`;
}
function importCsv(){
  const {out} = csvPlan(); if (!out.length) return;
  const before = {};
  for (const t of out){ const ym = t.date.slice(0, 7); if (!(ym in before)) before[ym] = monthTx(ym); }
  const add = {}; for (const t of out) (add[t.date.slice(0, 7)] = add[t.date.slice(0, 7)] || []).push(t);
  for (const [ym, arr] of Object.entries(add)) setMonth(ym, [...monthTx(ym), ...arr]);
  setDemo(S.demo); closeSheet(); render();
  toast(`${out.length} movimientos importados`, () => { for (const [ym, arr] of Object.entries(before)) setMonth(ym, arr); render(); });
}

/* ---- copia de seguridad ---- */
function backupJson(){ return JSON.stringify({app:'mis-cuentas', v:2, date:new Date().toISOString(), settings:S.settings, months:S.months}); }
function openBackup(){
  F = {kind:'backup'};
  const last = +lsGet('mc-last-backup') || 0;
  openSheet('Copia de seguridad', `
    <p class="hint" style="margin-top:0">Guarda una copia de tus datos (en Archivos, Drive, tu email…). Si cambias de móvil o borras la app, podrás recuperarlo todo.${last ? `<br>Última copia: <b>${esc(new Date(last).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'}))}</b>` : ''}</p>
    <button class="btn block" data-act="bkfile" style="margin-top:12px">⬇️ Descargar copia (${txCount()} movimientos)</button>
    <button class="btn soft block" data-act="bkcopy" style="margin-top:8px">📋 Copiar como texto</button>
    <div class="sec-t" style="margin:20px 0 8px">Restaurar</div>
    <label class="btn soft block" style="position:relative">📂 Elegir archivo de copia<input type="file" id="bkf" accept=".json,application/json,text/plain" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label><div id="bkconf"></div>
    <details class="tbl" style="margin-top:10px"><summary>…o pegar el texto de una copia ›</summary><textarea class="big" id="bk" spellcheck="false" placeholder="Pega aquí el texto de la copia" style="margin-top:8px"></textarea><button class="btn danger block" data-act="bkrestore" style="margin-top:8px">Restaurar desde texto</button></details>
    <p class="hint">Restaurar reemplaza todos los datos actuales por los de la copia.</p>`);
}
async function restoreBackup(text){
  let j; try { j = JSON.parse(text != null ? text : $('#bk').value); } catch(e){ toast('El texto no es una copia válida'); return; }
  if (!j || typeof j.months !== 'object' || !j.months){ toast('El texto no es una copia válida'); return; }
  const months = {};
  for (const [ym, arr] of Object.entries(j.months)) if (/^\d{4}-\d{2}$/.test(ym) && Array.isArray(arr)) months[ym] = arr.filter(t => t && typeof t.amount === 'number' && isFinite(t.amount) && /^\d{4}-\d{2}-\d{2}$/.test(t.date || '') && ['gasto','ingreso','transfer'].includes(t.type))
    .map(t => clean({id: txt(t.id, 40) || uid(), type: t.type, amount: r2(Math.min(MAX_AMT, Math.abs(t.amount))), cat: txt(t.cat, 40), note: txt(t.note, 80), date: t.date, ts: num(t.ts), rec: txt(t.rec, 40), acc: txt(t.acc, 40), to: txt(t.to, 40)}));
  for (const ym of new Set([...Object.keys(S.months), ...Object.keys(months)])) setMonth(ym, months[ym] || []);
  if (j.settings){ S.settings = norm(j.settings); save('settings', S.settings); }
  setDemo(false); markBackup(); closeSheet(); render(); toast('Copia restaurada');
}

/* =================== navegación entre meses =================== */
function goMonth(d, anim = true){
  S.ym = shiftYm(S.ym, d); S.fcat = ''; S.donutSel = null; render(); vib();
  if (anim){ const v = $('#view'); v.classList.remove('slide-l','slide-r'); void v.offsetWidth; v.classList.add(d > 0 ? 'slide-l' : 'slide-r'); setTimeout(() => v.classList.remove('slide-l','slide-r'), 260); }
}
function setMonthTo(ym){ if (ym === S.ym) return; const d = ym > S.ym ? 1 : -1; S.ym = shiftYm(ym, -d); goMonth(d); }
function openMonthPicker(year){
  F = {kind:'mpick', year: year || +S.ym.slice(0,4)};
  const y = F.year, cur = curYm();
  const names = Array.from({length:12}, (_,i) => ymLabel(`${y}-${pad(i+1)}`, {month:'short'}).replace('.',''));
  openSheet('Elegir mes', `
    <div class="yrow"><button data-act="myear" data-d="-1" aria-label="Año anterior">${'<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 18l-6-6 6-6\"/></svg>'}</button><b>${y}</b><button data-act="myear" data-d="1" aria-label="Año siguiente">${'<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 18l6-6-6-6\"/></svg>'}</button></div>
    <div class="mgrid">${names.map((n,i) => { const ym = `${y}-${pad(i+1)}`, has = ptx(ym).length > 0, exp = has ? totals(ym).exp : 0;
      return `<button class="mm ${ym === S.ym ? 'on' : ''} ${ym === cur ? 'cur' : ''}" data-act="mset" data-ym="${ym}">${has ? '<i></i>' : ''}<span>${esc(n.charAt(0).toUpperCase() + n.slice(1))}</span><small class="m">${has ? money0(exp) : ''}</small></button>`; }).join('')}</div>
    <p class="hint" style="text-align:center">● meses con movimientos · debajo, lo gastado${FIN() ? `<br>Tus meses empiezan ${START_MODE === "lw" ? "el último día laborable" : "el día " + START_DAY} (cámbialo en Plan)` : ""}</p>
    ${S.ym !== cur ? '<button class="btn block" data-act="today" style="margin-top:10px">Ir al mes actual</button>' : ''}`);
}
// deslizar para cambiar de mes (Resumen y Movimientos)
(() => {
  let st = null; const v = $('#view');
  v.addEventListener('touchstart', e => {
    st = null;
    if (!['home','list'].includes(S.tab) || S.welcome || e.touches.length !== 1) return;
    if (e.target.closest('.qrow,.chips,.accs,.chart,.cscroll,.hist,input,textarea,select,button.q')) return;
    const t = e.touches[0]; if (t.clientX < 24 || t.clientX > innerWidth - 24) return; // bordes: gesto del sistema
    st = {x:t.clientX, y:t.clientY, t:Date.now()};
  }, {passive:true});
  v.addEventListener('touchend', e => {
    if (!st) return; const t = e.changedTouches[0], dx = t.clientX - st.x, dy = t.clientY - st.y, dt = Date.now() - st.t; st = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8 && dt < 700) goMonth(dx < 0 ? 1 : -1);
  }, {passive:true});
})();
// cabecera compacta al hacer scroll
(() => {
  const sc = $('#scroller'); if (!sc) return;
  // con margen (histéresis) y solo si hay sitio de sobra, para que la cabecera no entre en bucle al plegarse
  const upd = () => { const b = document.body, on = b.classList.contains('scrolled'), room = sc.scrollHeight - sc.clientHeight;
    if (!on && sc.scrollTop > 40 && room > 140) b.classList.add('scrolled');
    else if (on && sc.scrollTop < 6) b.classList.remove('scrolled'); };
  sc.addEventListener('scroll', upd, {passive:true});
})();

/* =================== eventos =================== */
function armed(el, msg){ if (el.dataset.armed) return true; el.dataset.armed = '1'; const old = el.innerHTML; el.textContent = msg; setTimeout(() => { if (el.isConnected){ delete el.dataset.armed; el.innerHTML = old; } }, 3000); return false; }
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act;
  switch (a){
    case 'tab': S.tab = el.dataset.tab; S.donutSel = null; render(); $('#scroller').scrollTop = 0; break;
    case 'prev': goMonth(-1); break;
    case 'next': goMonth(1); break;
    case 'mpick': openMonthPicker(); break;
    case 'myear': openMonthPicker(F.year + (+el.dataset.d)); break;
    case 'mset': { const ym = el.dataset.ym; closeSheet(); setMonthTo(ym); break; }
    case 'today': if (!$('#sw').hidden) closeSheet(); setMonthTo(curYm()); break;
    case 'priv': S.priv = !S.priv; try { localStorage.setItem('mc-priv', S.priv ? '1' : '0'); } catch(e){} render(); break;
    case 'add': openTx(null); break;
    case 'close': closeSheet(); break;
    case 'edit': { const t = monthTx(el.dataset.ym).find(x => x.id === el.dataset.id); if (t) openTx(t); break; }
    case 'quick': quickAdd(frequents()[+el.dataset.i]); break;
    case 'kp': kp(el.dataset.k); break;
    case 'ok': if (F.kind === 'tx') saveTx(); else if (F.kind === 'contrib') saveContrib(); break;
    case 'ftype': readTx(); if (el.dataset.t === 'transfer' && st().accounts.length < 2){ toast('Crea otra cuenta en Plan para transferir'); break; } if (F.type !== el.dataset.t){ F.type = el.dataset.t; F.cat = ''; if (F.type === 'transfer' && (!F.to || F.to === F.acc)) F.to = (st().accounts.find(x => x.id !== F.acc) || {}).id; } renderTxSheet(); break;
    case 'pickcat': readTx(); vib(); F.cat = el.dataset.id; $$('#cscroll .cc').forEach(b => b.classList.toggle('on', b.dataset.id === F.cat)); if (F.showNote){ renderTxSheet(); } break;
    case 'yest': readTx(); F.date = yestStr(); renderTxSheet(); break;
    case 'cycacc': { readTx(); const L = st().accounts, i = L.findIndex(x => x.id === F.acc); F.acc = L[(i+1) % L.length].id; renderTxSheet(); break; }
    case 'note': readTx(); F.showNote = !F.showNote || !!F.note; if (F.showNote) F._focusNote = true; renderTxSheet(); break;
    case 'sugg': F.note = el.dataset.v; renderTxSheet(); break;
    case 'fixed': readTx(); F.fixed = !F.fixed; renderTxSheet(); break;
    case 'deltx': if (armed(el, '¿Borrar?')){ const ym = F.oldYm, before = monthTx(ym); delTx(F.id, ym); closeSheet(); render(); toast('Movimiento eliminado', () => { setMonth(ym, before); render(); }); } break;
    case 'addrec': addPendingRec(S.ym); break;
    case 'delrec': if (armed(el, '¿?')){ const id = el.dataset.id; mutSettings(s => { s.recurring = s.recurring.filter(r => r.id !== id); }); toast('Fijo eliminado (lo ya apuntado se queda)'); } break;
    case 'filter': S.filter = el.dataset.f; S.fcat = ''; render(); break;
    case 'fcat': S.fcat = S.fcat === el.dataset.id ? '' : el.dataset.id; render(); break;
    case 'range': S.range = el.dataset.r; render(); break;
    case 'trend': S.trend = el.dataset.id; render(); break;
    case 'dsel': { const i = +el.dataset.i; S.donutSel = S.donutSel === i ? null : i; render(); break; }
    case 'planmode': mutSettings(s => { if (s.plan.mode !== el.dataset.m){ s.plan.mode = el.dataset.m; s.plan.value = el.dataset.m === 'percent' ? 20 : 300; } }); break;
    case 'suggest': {
      const avg = avgPrev(curYm(), 3, 'by');
      if (!avg){ toast('Necesito al menos un mes con gastos para sugerir'); break; }
      if (!armed(el, 'Toca otra vez para aplicar')) break;
      const before = structuredClone(st().cats);
      mutSettings(s => { for (const c of s.cats) if (c.type === 'gasto' && avg[c.id] > 0) c.limit = Math.ceil(avg[c.id] * 1.05 / 10) * 10; });
      toast('Límites sugeridos aplicados', () => mutSettings(s => { s.cats = before; }));
      break;
    }
    case 'editcat': { const c = catById(el.dataset.id); openCat(c, c.type); break; }
    case 'newcat': openCat(null, el.dataset.type); break;
    case 'color': F.color = +el.dataset.c; $$('#sw8 button').forEach(b => b.classList.toggle('on', +b.dataset.c === F.color)); break;
    case 'savecat': saveCat(); break;
    case 'delcat': if (armed(el, '¿Seguro?')){
      const id = F.id, to = ($('#cMove') || {}).value || '', n = to ? moveTx(t => t.cat === id ? {...t, cat: to} : t) : 0;
      mutSettings(s => { s.cats = s.cats.filter(c => c.id !== id); if (to) for (const r of s.recurring) if (r.cat === id) r.cat = to; });
      closeSheet(); toast(to ? `Categoría eliminada: ${n} movimiento${n === 1 ? '' : 's'} pasan a ${catById(to).name}` : 'Categoría eliminada');
    } break;
    case 'newgoal': openGoal(null); break;
    case 'editgoal': openGoal(st().goals.find(g => g.id === el.dataset.id)); break;
    case 'gemoji': F.emoji = el.dataset.e; el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); break;
    case 'savegoal': saveGoal(); break;
    case 'delgoal': if (armed(el, '¿Seguro?')){ const id = F.id; mutSettings(s => { s.goals = s.goals.filter(g => g.id !== id); }); closeSheet(); toast('Meta eliminada'); } break;
    case 'contrib': openContrib(el.dataset.id); break;
    case 'csign': F.sign = +el.dataset.s; el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); break;
    case 'cfill': F.expr = amtStr(+el.dataset.v); updAmt(); break;
    case 'newacc': openAcc(null); break;
    case 'editacc': openAcc(st().accounts.find(x => x.id === el.dataset.id)); break;
    case 'saveacc': saveAcc(); break;
    case 'delacc': if (armed(el, '¿Seguro?')){
      const id = F.id, gone = st().accounts.find(x => x.id === id), to = ($('#aMove') || {}).value || st().accounts.find(x => x.id !== id).id;
      // los movimientos sin cuenta son de la primera: si borras la primera, se quedan explícitos en la nueva
      const real = t => accOf(t.acc);
      moveTx(t => {
        if (real(t) !== id && t.to !== id) return t;
        const x = {...t}; if (real(t) === id) x.acc = to; if (x.to === id) x.to = to;
        return x.type === 'transfer' && x.acc === x.to ? null : x;   // una transferencia entre la misma cuenta ya no mueve dinero
      });
      mutSettings(s => {
        const dst = s.accounts.find(x => x.id === to); dst.initial = r2((dst.initial || 0) + (gone.initial || 0));
        s.accounts = s.accounts.filter(x => x.id !== id);
        for (const r of s.recurring) if (r.acc === id) r.acc = to;
        for (const g of s.goals) if (g.acc === id) g.acc = to;
      });
      closeSheet(); toast(`Cuenta eliminada: su saldo y movimientos pasan a ${accById(to).name}`);
    } break;
    case 'backup': openBackup(); break;
    case 'demoreset': if (armed(el, '¿Reemplazar tus datos?')){ loadDemo(); S.ym = curYm(); render(); toast('Datos de ejemplo cargados'); } break;
    case 'demoblank': if (armed(el, '¿Borrar todo?')){ startBlank(); toast('Empiezas desde cero'); } break;
    case 'wstart': S.welcome = false; startBlank(); break;
    case 'wstart2': if (armed(el, '¿Borrar ejemplo?')){ startBlank(); toast('¡A por ello! Empieza en Plan con tus ingresos'); } break;
    case 'wdemo': S.welcome = false; loadDemo(); S.ym = curYm(); S.tab = 'home'; render(); break;
    case 'install': if (installEvt){ installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; render(); }); } break;
    case 'bkcopy': { const js = backupJson(); try { await navigator.clipboard.writeText(js); markBackup(); toast('Copia copiada: pégala en Notas o en un email'); } catch(err){ const b = $('#bk'); b.closest('details').open = true; b.value = js; b.focus(); b.select(); markBackup(); toast('Selecciona y copia el texto'); } break; }
    case 'bkfile': { const blob = new Blob([backupJson()], {type:'application/json'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `mis-cuentas-copia-${todayStr()}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); markBackup(); lsSet('mc-backup-snooze', '0'); toast('Copia descargada'); setTimeout(() => { closeSheet(); render(); }, 600); break; }
    case 'goplan': S.tab = 'plan'; render(); $('#scroller').scrollTop = 0; setTimeout(() => { const i = document.querySelector('[data-plan="expected"]'); if (i) i.focus({preventScroll:true}); }, 50); break;
    case 'golimits': S.tab = 'plan'; render(); setTimeout(() => { const h = [...document.querySelectorAll('.ch h3')].find(x => x.textContent.includes('Límites')); if (h){ const sc = $('#scroller'); sc.scrollTo({top: h.getBoundingClientRect().top + sc.scrollTop - 90, behavior:'smooth'}); } }, 50); break;
    case 'obhide': lsSet('mc-onboard-done', '1'); render(); break;
    case 'feedback': openFeedback(); break;
    case 'bksnooze': lsSet('mc-backup-snooze', String(Date.now() + 7*DAY)); render(); break;
    case 'instsnooze': lsSet('mc-install-snooze', String(Date.now() + 3*DAY)); render(); break;
    case 'bkapply': if (F && F.restoreText && armed(el, 'Reemplazará tus datos actuales. ¿Seguro?')) restoreBackup(F.restoreText); break;
    case 'bkrestore': if (armed(el, 'Reemplazará todo. ¿Seguro?')) restoreBackup(); break;
    case 'csv': openCsv(); break;
    case 'csvfile': { const blob = new Blob(['\uFEFF' + csvExport()], {type:'text/csv;charset=utf-8'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `mis-cuentas-${todayStr()}.csv`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast('CSV descargado'); break; }
    case 'csvcopy': { const csv = csvExport(); try { await navigator.clipboard.writeText(csv); toast(`${txCount()} movimientos copiados. Pégalos en Excel`); } catch(err){ const b = $('#csvt'); b.hidden = false; b.value = csv; b.focus(); b.select(); toast('Selecciona y copia el texto'); } break; }
    case 'csvimp': importCsv(); break;
    case 'recs': openRecs(S.ym); break;
    case 'addrec1': addPendingRec(F.ym || S.ym, el.dataset.id); break;
    case 'skiprec': skipRec(el.dataset.id, F.ym || S.ym); break;
    case 'editrec': openRec(el.dataset.id); break;
    case 'saverec': saveRec(); break;
    case 'delrec2': if (armed(el, '¿Seguro?')){ const id = F.id; mutSettings(s => { s.recurring = s.recurring.filter(r => r.id !== id); }); closeSheet(); toast('Fijo eliminado (lo ya apuntado se queda)'); } break;
    case 'recscope': F.scope = el.dataset.s; saveTx(); break;
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'q'){ S.q = e.target.value; render(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'bkf' && t.files && t.files[0]){
    const fr = new FileReader();
    fr.onload = () => {
      let j = null; try { j = JSON.parse(String(fr.result)); } catch(e){}
      const box = $('#bkconf'); if (!box) return;
      if (!j || typeof j.months !== 'object' || !j.months){ box.innerHTML = '<p class="hint" style="color:var(--bad)">Ese archivo no es una copia de Mis cuentas.</p>'; return; }
      F.restoreText = String(fr.result);
      const n = Object.values(j.months).reduce((a, m) => a + (Array.isArray(m) ? m.length : 0), 0);
      box.innerHTML = `<button class="btn danger block" data-act="bkapply" style="margin-top:8px">Restaurar copia${j.date ? ' del ' + esc(new Date(j.date).toLocaleDateString('es-ES')) : ''} (${n} movimientos)</button>`;
    };
    fr.readAsText(t.files[0]); return;
  }
  if (t.id === 'csvf' && t.files && t.files[0]){
    const fr = new FileReader();
    fr.onload = () => {
      const box = $('#csvconf'); if (!box) return;
      const rows = parseCsv(String(fr.result)), g = guessColumns(rows), list = csvToTx(rows, g);
      if (!rows.length || g.cols.date < 0){ box.innerHTML = '<p class="hint" style="color:var(--bad)">No encuentro fechas en ese archivo. ¿Es un CSV de movimientos?</p>'; return; }
      F.imp = {rows, g, list, acc: st().accounts[0].id, dup: true};
      renderCsvConf();
    };
    fr.readAsText(t.files[0]); return;
  }
  if (t.dataset.impcol && F && F.imp){ F.imp.g.cols[t.dataset.impcol] = +t.value; if (t.dataset.impcol === 'amount' && +t.value >= 0){ F.imp.g.cols.debit = -1; F.imp.g.cols.credit = -1; } F.imp.list = csvToTx(F.imp.rows, F.imp.g); renderCsvConf(); return; }
  if ((t.id === 'impAcc' || t.id === 'impDup') && F && F.imp){ F.imp.acc = ($('#impAcc') || {}).value || F.imp.acc; F.imp.dup = $('#impDup').checked; renderCsvConf(); return; }
  if (t.id === 'gAcc'){ const w = $('#gSavedW'); if (w) w.hidden = !!t.value; return; }
  if (t.id === 'fDate' && F && F.kind === 'tx'){ readTx(); if (t.value) F.date = t.value; renderTxSheet(); return; }
  if (t.dataset.lim){
    const id = t.dataset.lim, v = parseAmt(t.value), nv = v > 0 ? v : 0;
    if ((catById(id).limit || 0) === nv) return;
    mutSettings(s => { const c = s.cats.find(x => x.id === id); if (c) c.limit = nv; });
    toast(nv ? `Límite de ${catById(id).name}: ${money0(nv)}` : `${catById(id).name}: sin límite`);
  } else if (t.dataset.sd){
    const lw = t.value === 'lw', v = lw ? (st().plan.startDay || 1) : Math.min(31, Math.max(1, +t.value || 1));
    if ((st().plan.startMode === 'lw') === lw && (lw || (st().plan.startDay || 1) === v)) return;
    mutSettings(s => { s.plan.startMode = lw ? 'lw' : 'day'; if (!lw) s.plan.startDay = v; });
    toast(lw ? 'Tus meses empiezan el último día laborable' : v === 1 ? 'Tus meses vuelven a ir del 1 al último día' : `Tus meses empiezan ahora el día ${v}`);
  } else if (t.dataset.plan){
    const f = t.dataset.plan; let v = parseAmt(t.value); if (!(v >= 0)) v = 0;
    if (f === 'value' && st().plan.mode === 'percent') v = Math.min(100, v);
    if (st().plan[f] === v) return;
    mutSettings(s => { s.plan[f] = v; });
  }
});
document.addEventListener('keydown', e => {
  const open = !$('#sw').hidden;
  if (e.key === 'Escape' && open){ closeSheet(); return; }
  if (!open && !S.welcome && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')){ goMonth(e.key === 'ArrowRight' ? 1 : -1); return; }
  if (open && F && (F.kind === 'tx' || F.kind === 'contrib')){
    const inField = /INPUT|SELECT|TEXTAREA/.test(e.target.tagName);
    if (e.key === 'Enter' && (!inField || e.target.id === 'fNote')){ e.preventDefault(); if (e.target.id === 'fNote') readTx(); F.kind === 'tx' ? saveTx() : saveContrib(); return; }
    if (inField) return;
    if (/^[0-9]$/.test(e.key)) kp(e.key); else if (e.key === ',' || e.key === '.') kp(','); else if (e.key === '+') kp('+'); else if (e.key === '-') kp('−'); else if (e.key === '*' || e.key === 'x') kp('×'); else if (e.key === '/') kp('÷'); else if (e.key === '=') kp('='); else if (e.key === 'Backspace') kp('del'); else return;
    e.preventDefault(); return;
  }
  if (e.key === 'Enter' && e.target.dataset && (e.target.dataset.lim || e.target.dataset.plan)) e.target.blur();
});

/* =================== al volver a la app =================== */
// Al entrar o volver a la app: mes actual, datos al día y (en la versión pública) la última versión.
let hiddenAt = 0, lastDay = todayStr();
function onEnter(){
  const away = hiddenAt ? Date.now() - hiddenAt : Infinity, newDay = todayStr() !== lastDay;
  lastDay = todayStr();
  if (away > 60000 || newDay){
    if ($('#sw').hidden && !S.welcome){ S.ym = curYm(); S.fcat = ''; S.donutSel = null; }
    softRender();
  }
  checkUpdate();
}

async function checkUpdate(){
  if (!navigator.onLine || location.protocol !== 'https:') return;
  try {
    const r = await fetch('version.json?t=' + Date.now(), {cache:'no-store'}); if (!r.ok) return;
    const {v} = await r.json(); if (!v || v === APP_VERSION) return;
    // Hay versión nueva: recargar solo si no estás a mitad de algo
    const busy = !$('#sw').hidden || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
    if (busy){ setTimeout(checkUpdate, 15000); return; }
    let tries = 0; try { tries = +sessionStorage.getItem('mc-upd-' + v) || 0; sessionStorage.setItem('mc-upd-' + v, tries + 1); } catch(e){}
    if (tries >= 2) return; // evita bucles si la caché tarda en actualizarse
    try { const reg = await navigator.serviceWorker?.getRegistration(); await reg?.update(); } catch(e){}
    location.reload();
  } catch(e){}
}
document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else onEnter(); });
window.addEventListener('pageshow', e => { if (e.persisted) onEnter(); });
window.addEventListener('focus', () => { if (hiddenAt && Date.now() - hiddenAt > 60000) onEnter(); });

// Que la app no haga zoom al pellizcar ni con doble toque (Safari ignora user-scalable=no)
['gesturestart','gesturechange','gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), {passive:false}));
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault(); }, {passive:false});
// el doble toque ya lo evita el CSS (touch-action), sin bloquear toques rápidos en el teclado
document.addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea,[contenteditable]')) e.preventDefault(); });
document.addEventListener('selectstart', e => { if (!e.target.closest || !e.target.closest('input,textarea,[contenteditable]')) e.preventDefault(); });
render();
initStore();
setTimeout(checkUpdate, 1500);
})();
