/* Mis cuentas · núcleo sin pantalla: fechas, "mes financiero", importes y CSV.
   Se carga antes que app.js y se prueba con `node --test tests/` (ver tests/core.test.js). */
'use strict';

/* ---------- utilidades básicas ---------- */
const pad = n => String(n).padStart(2, '0');
const r2 = n => Math.round((n || 0) * 100) / 100;
const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// "hoy" se puede fijar en las pruebas: setNow(() => new Date(2026, 11, 16))
let NOW = () => new Date();
function setNow(fn){ NOW = fn; }
const todayStr = () => dstr(NOW());
const yestStr = () => { const d = NOW(); d.setDate(d.getDate() - 1); return dstr(d); };

/* ---------- importes ---------- */
const MAX_AMT = 9999999.99, MAX_TXT = '9.999.999,99 €';
// Lee un importe escrito "a la española": 1.200 = mil doscientos, 1.200,50 y 12,5 llevan coma decimal.
// Sin coma, el punto solo es decimal si no parece separador de miles (12.5, 12.50, 0.5).
function parseAmt(v){
  v = String(v ?? '').trim().replace(/\s|€/g, '');
  if (!v) return NaN;
  if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.');
  else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(v) || (v.match(/\./g) || []).length > 1) v = v.replace(/\./g, '');
  if (!/^-?\d*\.?\d+$/.test(v)) return NaN;
  const n = parseFloat(v);
  return isFinite(n) ? r2(Math.max(-MAX_AMT, Math.min(MAX_AMT, n))) : NaN;
}

/* ---------- meses ---------- */
function shiftYm(ym, n){ const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; }
function ymDiff(a, b){ const [ya, ma] = a.split('-').map(Number), [yb, mb] = b.split('-').map(Number); return (yb - ya) * 12 + (mb - ma); }
function daysIn(ym){ const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); }
function addDays(ds, n){ const d = new Date(ds + 'T12:00:00'); d.setDate(d.getDate() + n); return dstr(d); }
function dayDiff(a, b){ return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
const weekday = ds => (new Date(ds + 'T12:00:00').getDay() + 6) % 7;   // 0 = lunes … 6 = domingo
const calYm = () => todayStr().slice(0, 7);

/* ---------- "mes financiero" ----------
   Si cobras a final de mes, tu mes puede empezar otro día (p. ej. del 28 al 27)
   o el último día laborable del mes anterior. */
let START_DAY = 1, START_MODE = 'day';   // START_MODE: 'day' (día fijo) | 'lw' (último día laborable)
function setStart(day, mode){ START_DAY = Math.min(31, Math.max(1, Math.round(+day || 1))); START_MODE = mode === 'lw' ? 'lw' : 'day'; }
const FIN = () => START_MODE === 'lw' || START_DAY > 1;   // ¿mes financiero activo?
// día en que empieza el periodo que arranca dentro del mes de calendario cm
function sdOf(cm){
  const n = daysIn(cm);
  if (START_MODE === 'lw'){ let d = n; while ([5, 6].includes(weekday(`${cm}-${pad(d)}`))) d--; return d; }
  return Math.min(START_DAY, n);
}
const EARLY_DAYS = 5;   // la nómina que llega hasta 5 días antes cuenta para el mes siguiente
function periodOf(ds){ const ym = ds.slice(0, 7); return FIN() && +ds.slice(8, 10) >= sdOf(ym) ? shiftYm(ym, 1) : ym; }
function pStart(ym){ if (!FIN()) return ym + '-01'; const pm = shiftYm(ym, -1); return `${pm}-${pad(sdOf(pm))}`; }
function pEndIncl(ym){ return addDays(pStart(shiftYm(ym, 1)), -1); }
function pLen(ym){ return dayDiff(pStart(ym), pStart(shiftYm(ym, 1))); }
// periodo de un movimiento: por fecha, salvo la nómina (o un ingreso fijo) que llega unos días antes de que empiece el mes
function txPeriod(t){
  const base = periodOf(t.date);
  if (!FIN() || t.type !== 'ingreso' || !(t.cat === 'nomina' || t.rec)) return base;
  const nx = shiftYm(base, 1), d = dayDiff(t.date, pStart(nx));
  return d >= 1 && d <= EARLY_DAYS ? nx : base;
}
const curYm = () => periodOf(todayStr());
// fracción del mes transcurrida (1 si ya pasó, 0 si es futuro)
function elapsed(ym){ const c = curYm(); if (ym < c) return 1; if (ym > c) return 0; return (dayDiff(pStart(ym), todayStr()) + 1) / pLen(ym); }
// días del periodo contados hasta hoy (o el periodo entero si ya pasó)
function daysSoFar(ym){ const c = curYm(); if (ym < c) return pLen(ym); if (ym > c) return 0; return dayDiff(pStart(ym), todayStr()) + 1; }
// cuántas veces aparece cada día de la semana en los primeros n días del periodo
function weekdayCounts(ym, n){ const c = Array(7).fill(0), s = pStart(ym); for (let i = 0; i < n; i++) c[weekday(addDays(s, i))]++; return c; }
// fecha en la que cae un fijo (día r.day) dentro del periodo ym
function recDate(r, ym){
  const day = r.day || 1;
  for (const cm of [shiftYm(ym, -1), ym]){
    const ds = `${cm}-${pad(Math.min(day, daysIn(cm)))}`;
    if (txPeriod({date:ds, type:r.type, cat:r.cat, rec:r.id || 'r'}) === ym) return ds;
  }
  return `${ym}-${pad(Math.min(day, daysIn(ym)))}`;
}

/* ---------- CSV ---------- */
// Un campo de texto seguro para Excel: entre comillas si hace falta y sin que se lea como fórmula.
function csvText(v){
  let s = String(v ?? '').replace(/\r?\n/g, ' ');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[;"]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
// Lee un CSV (separado por ; , o tabulador) respetando comillas. Devuelve filas de celdas.
function parseCsv(text){
  text = String(text || '').replace(/^﻿/, '');
  const first = text.split(/\r?\n/).find(l => l.trim()) || '';
  const cnt = ch => (first.match(new RegExp(ch === '\t' ? '\t' : '\\' + ch, 'g')) || []).length;
  const sep = [';', '\t', ','].sort((a, b) => cnt(b) - cnt(a))[0];
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++){
    const ch = text[i];
    if (q){ if (ch === '"'){ if (text[i + 1] === '"'){ cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === sep){ row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r'){ if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length){ row.push(cell); rows.push(row); }
  return rows.map(r => r.map(c => c.trim())).filter(r => r.some(c => c));
}
// Fechas de bancos: 31/12/2026, 31-12-26, 2026-12-31, 31.12.2026
function parseBankDate(s){
  s = String(s || '').trim();
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (m) return validDate(+m[1], +m[2], +m[3]);
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/);
  if (m){ let y = +m[3]; if (y < 100) y += 2000; return validDate(y, +m[2], +m[1]); }
  return '';
}
function validDate(y, mo, d){ if (mo < 1 || mo > 12 || d < 1 || d > 31) return ''; const ds = `${y}-${pad(mo)}-${pad(d)}`; return dstr(new Date(ds + 'T12:00:00')) === ds ? ds : ''; }
// Importes de bancos: -12,50 · 1.234,56 · -12.50 · (12,50) · 12,50 €
function parseBankAmount(s){
  s = String(s || '').trim().replace(/\s|€|EUR/gi, '');
  if (!s) return NaN;
  let neg = false;
  if (/^\(.*\)$/.test(s)){ neg = true; s = s.slice(1, -1); }
  if (s.startsWith('-')){ neg = !neg; s = s.slice(1); } else if (s.startsWith('+')) s = s.slice(1);
  if (s.endsWith('-')){ neg = !neg; s = s.slice(0, -1); }
  if (s.includes(',') && s.includes('.')) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (s.includes(',')) s = s.replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  if (!/^\d*\.?\d+$/.test(s)) return NaN;
  const n = r2(parseFloat(s));
  return neg ? -n : n;
}
// Adivina qué columna es la fecha, el concepto y el importe (o cargo/abono por separado).
function guessColumns(rows){
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  let head = -1, cols = {};
  for (let i = 0; i < Math.min(rows.length, 15); i++){
    const r = rows[i].map(norm), find = re => r.findIndex(c => re.test(c));
    const date = find(/^(f\.?\s*)?(fecha|date)|f\.?\s*(operacion|valor|contable)/), amt = find(/^(importe|cantidad|amount|monto)/);
    const debit = find(/^(cargo|debe|gasto|debit)/), credit = find(/^(abono|haber|ingreso|credit)/);
    if (date >= 0 && (amt >= 0 || debit >= 0 || credit >= 0)){
      head = i;
      // concepto: por orden de preferencia y sin repetir la columna de la fecha
      const note = [/concepto|descripcion|detalle/, /movimiento|nota|description|referencia/, /operacion$/].map(re => r.findIndex((c, j) => j !== date && re.test(c))).find(j => j >= 0) ?? -1;
      cols = {date, amount: amt, debit, credit, note, type: find(/^tipo$/), cat: find(/^categoria$/)};
      break;
    }
  }
  if (head < 0){ // sin cabecera: la primera columna con fecha, la última con número y la más larga como concepto
    const r = rows[0] || [];
    cols = {date: r.findIndex(c => parseBankDate(c)), amount: -1, debit: -1, credit: -1, note: -1, type: -1, cat: -1};
    for (let j = r.length - 1; j >= 0; j--) if (j !== cols.date && isFinite(parseBankAmount(r[j]))){ cols.amount = j; break; }
    let best = 0; r.forEach((c, j) => { if (j !== cols.date && j !== cols.amount && c.length > best){ best = c.length; cols.note = j; } });
  }
  return {head, cols};
}
// Convierte filas de un CSV en movimientos {date, amount (con signo), note, type?, cat?}
function csvToTx(rows, g){
  const {head, cols} = g, out = [];
  for (const r of rows.slice(head + 1)){
    const date = parseBankDate(r[cols.date]); if (!date) continue;
    let amount = cols.amount >= 0 ? parseBankAmount(r[cols.amount]) : NaN;
    if (!isFinite(amount)){
      const d = cols.debit >= 0 ? parseBankAmount(r[cols.debit]) : NaN, c = cols.credit >= 0 ? parseBankAmount(r[cols.credit]) : NaN;
      if (isFinite(c) && c) amount = Math.abs(c); else if (isFinite(d) && d) amount = -Math.abs(d);
    }
    if (!isFinite(amount) || !amount || Math.abs(amount) > MAX_AMT) continue;
    out.push({date, amount, note: cols.note >= 0 ? String(r[cols.note] || '').replace(/^'/, '').slice(0, 80) : '',
      type: cols.type >= 0 ? String(r[cols.type] || '').toLowerCase() : '', cat: cols.cat >= 0 ? String(r[cols.cat] || '').replace(/^'/, '') : ''});
  }
  return out;
}

if (typeof module !== 'undefined') module.exports = {pad, r2, dstr, setNow, todayStr, parseAmt, shiftYm, ymDiff, daysIn, addDays, dayDiff, weekday, setStart, FIN, sdOf, periodOf, pStart, pEndIncl, pLen, txPeriod, curYm, elapsed, daysSoFar, weekdayCounts, recDate, csvText, parseCsv, parseBankDate, parseBankAmount, guessColumns, csvToTx, MAX_AMT};
