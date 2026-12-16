// Pruebas del núcleo (fechas, "mes financiero", importes y CSV).
// Ejecutar con:  node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');

const hoy = (y, m, d) => C.setNow(() => new Date(y, m - 1, d, 12));
const mes = (day, mode = 'day') => C.setStart(day, mode);

test('importes escritos a la española', () => {
  assert.equal(C.parseAmt('1.200'), 1200);          // punto de miles
  assert.equal(C.parseAmt('1.200.000'), 1200000);
  assert.equal(C.parseAmt('1.200,50'), 1200.5);
  assert.equal(C.parseAmt('12,5'), 12.5);
  assert.equal(C.parseAmt('12.5'), 12.5);           // punto decimal si no parece de miles
  assert.equal(C.parseAmt('12.50'), 12.5);
  assert.equal(C.parseAmt('0.500'), 0.5);
  assert.equal(C.parseAmt(' 1 800 € '), 1800);
  assert.equal(C.parseAmt('99.999.999'), 9999999.99);  // tope
  assert.ok(Number.isNaN(C.parseAmt('')));
  assert.ok(Number.isNaN(C.parseAmt('abc')));
});

test('mes normal: del 1 al último día', () => {
  mes(1); hoy(2026, 12, 16);
  assert.equal(C.curYm(), '2026-12');
  assert.equal(C.pStart('2026-12'), '2026-12-01');
  assert.equal(C.pEndIncl('2026-12'), '2026-12-31');
  assert.equal(C.pLen('2027-02'), 28);
  assert.equal(C.pLen('2028-02'), 29);               // bisiesto
  assert.equal(C.daysSoFar('2026-12'), 16);
});

test('mes que empieza el día 28', () => {
  mes(28);
  assert.equal(C.pStart('2026-12'), '2026-11-28');
  assert.equal(C.pEndIncl('2026-12'), '2026-12-27');
  assert.equal(C.periodOf('2026-12-27'), '2026-12');
  assert.equal(C.periodOf('2026-12-28'), '2027-01');
  hoy(2026, 12, 29); assert.equal(C.curYm(), '2027-01');
  hoy(2026, 12, 16); assert.equal(C.curYm(), '2026-12');
  assert.equal(C.daysSoFar('2026-12'), 19);          // 28 nov → 16 dic
});

test('días 29–31 en meses cortos: empieza el último día real', () => {
  mes(31);
  assert.equal(C.pStart('2027-03'), '2027-02-28');
  assert.equal(C.pEndIncl('2027-03'), '2027-03-30');
  mes(30);
  assert.equal(C.pStart('2027-03'), '2027-02-28');
  assert.equal(C.pEndIncl('2027-03'), '2027-03-29');
});

test('último día laborable (sin festivos)', () => {
  mes(1, 'lw');
  assert.equal(C.pStart('2026-12'), '2026-11-30');   // 30 nov 2026 es lunes
  assert.equal(C.pStart('2027-01'), '2026-12-31');   // jueves
  assert.equal(C.pStart('2027-03'), '2027-02-26');   // 28 feb 2027 es domingo → viernes 26
  assert.equal(C.pEndIncl('2027-03'), '2027-03-30');
});

test('la nómina que llega unos días antes cuenta para el mes siguiente', () => {
  mes(1, 'lw');
  const nomina = {date:'2026-12-28', type:'ingreso', cat:'nomina'};
  assert.equal(C.txPeriod(nomina), '2027-01');      // 3 días antes del 31 dic
  assert.equal(C.txPeriod({...nomina, cat:'extra'}), '2026-12');   // un extra no
  assert.equal(C.txPeriod({date:'2026-12-28', type:'gasto', cat:'super'}), '2026-12');
  assert.equal(C.txPeriod({...nomina, date:'2026-12-20'}), '2026-12');   // demasiado pronto
  mes(1);
  assert.equal(C.txPeriod(nomina), '2026-12');      // sin mes financiero no se mueve
});

test('fecha de un fijo dentro del mes financiero', () => {
  mes(28);
  assert.equal(C.recDate({day:28, type:'ingreso', cat:'nomina'}, '2027-01'), '2026-12-28');
  assert.equal(C.recDate({day:5, type:'gasto', cat:'suscripciones'}, '2027-01'), '2027-01-05');
  mes(1);
  assert.equal(C.recDate({day:31, type:'gasto'}, '2027-02'), '2027-02-28');
});

test('días de la semana del periodo', () => {
  mes(1);
  const c = C.weekdayCounts('2026-12', 31);          // dic 2026 empieza en martes
  assert.deepEqual(c, [4, 5, 5, 5, 4, 4, 4]);
  assert.equal(c.reduce((a, b) => a + b), 31);
});

test('CSV: campos seguros para Excel', () => {
  assert.equal(C.csvText('Comida; cena'), '"Comida; cena"');
  assert.equal(C.csvText('Dijo "hola"'), '"Dijo ""hola"""');
  assert.equal(C.csvText('=SUMA(A1)'), "'=SUMA(A1)");
  assert.equal(C.csvText('-5 €'), "'-5 €");
  assert.equal(C.csvText('normal'), 'normal');
});

test('CSV: leer el de un banco', () => {
  const rows = C.parseCsv('﻿F. Operación;Concepto;Importe;Saldo\n31/12/2026;"Mercadona; Madrid";-45,30;1.200,00\n30/12/2026;Nómina;1.850,00;1.245,30\n');
  assert.equal(rows.length, 3);
  assert.equal(rows[1][1], 'Mercadona; Madrid');
  const g = C.guessColumns(rows);
  assert.equal(g.head, 0);
  const tx = C.csvToTx(rows, g);
  assert.deepEqual(tx.map(t => [t.date, t.amount, t.note]), [['2026-12-31', -45.3, 'Mercadona; Madrid'], ['2026-12-30', 1850, 'Nómina']]);
});

test('CSV: cargo y abono en columnas separadas', () => {
  const rows = C.parseCsv('Fecha,Descripción,Cargo,Abono\n2026-12-01,Netflix,12.99,\n2026-12-02,Bizum,,20.00');
  const tx = C.csvToTx(rows, C.guessColumns(rows));
  assert.deepEqual(tx.map(t => t.amount), [-12.99, 20]);
});

test('CSV: importes y fechas de bancos', () => {
  assert.equal(C.parseBankAmount('-1.234,56 €'), -1234.56);
  assert.equal(C.parseBankAmount('(12,50)'), -12.5);
  assert.equal(C.parseBankAmount('1,234.56'), 1234.56);
  assert.equal(C.parseBankAmount('12,5-'), -12.5);
  assert.equal(C.parseBankDate('31-12-26'), '2026-12-31');
  assert.equal(C.parseBankDate('31.12.2026'), '2026-12-31');
  assert.equal(C.parseBankDate('31/02/2026'), '');   // no existe
});
