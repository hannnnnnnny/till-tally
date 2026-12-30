import assert from 'node:assert/strict';
import test from 'node:test';
import { sampleSubset } from './sampleRecovery';
import { inspectWeek, fields, mappingProblem, readWeek, replaceWeek, planWeek } from './weekly';
import { weeklyPreview } from './weeklyCsv';

const header = fields.join(',');
const stock = 'STOCK,2026-06-21,28,0,280,0,166,40,2026-06-21,7';
const returns = stock.replace('STOCK', 'RETURNS');
const mapping = Object.fromEntries(fields.map((f) => [f, f]));
const preview = (...rows: string[]) => weeklyPreview([header, ...rows].join('\n'));
const saved = readWeek(preview(stock, returns), mapping);

test('a duplicate within the upload takes precedence over a saved key', () => {
  assert.throws(
    () => planWeek(saved, preview(stock, returns, '', stock), mapping),
    /Duplicate STOCK for 2026-06-21 in this file on lines 2 and 5/,
  );
  assert.throws(
    () => planWeek(saved, preview('', returns), mapping),
    /RETURNS for 2026-06-21 on incoming line 3.*saved.*line 3/,
  );
  assert.equal(saved.length, 2);
});

test('the same week can use different order, spacing, decimal formatting and source lines', () => {
  const plan = planWeek(saved, preview('', returns, ' ' + stock.replace('166', '166.00')), mapping);
  assert.equal(plan.kind, 'unchanged');
  assert.deepEqual(
    saved.map((r) => r.row),
    [2, 3],
  );
});

test('overlaps do not append part of a file or conflate missing costs with zero', () => {
  const missing = returns.replace(',166,', ',,');
  const zero = returns.replace(',166,', ',0,');
  const before = readWeek(preview(missing), mapping);
  assert.equal(planWeek(before, preview(zero), mapping).kind, 'replace');
  assert.equal(before[0].cogs, null);
  const extra = returns.replace('RETURNS', 'CONTROL');
  assert.throws(() => planWeek(saved, preview(extra, stock), mapping), /Duplicate/);
  assert.throws(() => planWeek(saved, preview(stock, returns, extra), mapping), /Duplicate/);
  assert.equal(planWeek(saved, preview(extra), mapping).kind, 'append');
  assert.equal(saved.length, 2);
});

test('replacement is a proposal until confirmed and preserves every other week', () => {
  const later = readWeek(preview(stock.replaceAll('06-21', '06-28')), mapping);
  const existing = [...saved, ...later];
  const file = preview(returns, stock.replace('166', '0'));
  const plan = planWeek(existing, file, mapping);
  assert.equal(plan.kind, 'replace');
  assert.equal(existing[0].cogs, 166);
  assert.deepEqual(plan.changes, [
    { sku: 'STOCK', key: 'cogs', before: 166, after: 0, savedLine: 2, line: 3 },
  ]);
  const next = replaceWeek(existing, plan);
  assert.equal(next.length, 3);
  assert.ok(next.includes(later[0]));
  assert.equal(next.find((row) => row.week === plan.week && row.sku === 'STOCK')?.cogs, 0);
  assert.throws(() => planWeek(existing, file, mapping, ['2026-06-21']), /read-only/);
  assert.throws(
    () => planWeek(existing, preview(returns, stock.replace('166', 'bad')), mapping),
    /cogs/,
  );
  assert.throws(
    () =>
      planWeek(
        existing,
        preview(stock, later[0].sku + ',2026-06-28,28,0,280,0,166,40,2026-06-28,7'),
        mapping,
      ),
    /one week/,
  );
  assert.deepEqual(existing, [...saved, ...later]);
});

test('USD contract accepts bare samples and rejects a conflicting currency before any merge', () => {
  const csv = (code: string) =>
    weeklyPreview([header + ',Currency', stock + ',USD', returns + ',' + code].join('\n'));
  assert.equal(readWeek(csv(' usd '), mapping).length, 2);
  assert.equal(readWeek(csv(''), mapping).length, 2);
  assert.throws(() => planWeek(saved, csv('NZD'), mapping), /Incompatible currency on line 3/);
  assert.throws(() => readWeek(csv('EUR'), mapping), /USD only/);
  assert.equal(readWeek(preview(stock), mapping)[0].sales, 280);
  assert.equal(saved.length, 2);
});

test('mapping readiness identifies the first unassigned or reused selection without guessing', () => {
  const headers = ['item', ...fields.slice(1)];
  assert.equal(mappingProblem(headers, mapping)?.field, 'sku');
  const fixed = { ...mapping, sku: 'item' };
  assert.equal(mappingProblem(headers, fixed), null);
  assert.equal(mappingProblem(headers, { ...fixed, cogs: 'sales' })?.field, 'cogs');
  assert.match(mappingProblem([...headers, 'item'], fixed)!.message, /Duplicate column names/);
  assert.equal(mapping.sku, 'sku');
});

test('sample recovery exports the missing fixture rows only for the specified date', () => {
  const file = [header, stock, returns].join('\n');
  const subset = sampleSubset(file, '2026-06-21', ['RETURNS']);
  assert.ok(subset);
  assert.equal(subset, header + '\r\n' + returns);
  assert.equal(sampleSubset(file, '2026-06-28', ['RETURNS']), null);
  assert.equal(sampleSubset(file, '2026-06-21', ['OTHER']), null);
  assert.equal(sampleSubset(file, '2026-06-21', []), null);
  const saved = readWeek(preview(stock), mapping);
  const recovered = weeklyPreview(subset);
  assert.equal(planWeek(saved, recovered, mapping).kind, 'append');
  assert.throws(
    () => planWeek([...saved, readWeek(recovered, mapping)[0]], recovered, mapping),
    /Duplicate RETURNS/,
  );
  assert.throws(() => planWeek(saved, weeklyPreview(file), mapping), /Duplicate/);
});

test('inspection is read-only and follows the current column mapping and protected dates', () => {
  const before = structuredClone(saved);
  const revised = preview(stock.replace(',166,', ',0,'), returns);
  assert.match(
    inspectWeek([], revised, mapping, []).description,
    /Ready to add · 2026-06-21 · 2 rows · STOCK, RETURNS/,
  );
  assert.match(
    inspectWeek(saved, preview(returns, stock), mapping, []).description,
    /Already loaded/,
  );
  assert.match(
    inspectWeek(saved, revised, mapping, []).description,
    /Correction · Confirmation required/,
  );
  assert.match(
    inspectWeek(saved, revised, mapping, ['2026-06-21']).description,
    /Cannot import.*read-only/,
  );
  assert.match(
    inspectWeek(saved, revised, { ...mapping, cogs: 'sku' }, []).description,
    /Cannot import/,
  );
  assert.match(
    inspectWeek(saved, preview(stock, stock), mapping, []).description,
    /Cannot import.*Duplicate/,
  );
  assert.deepEqual(saved, before);
});

test('rejects amounts changed by decimal conversion or multiplication before planning an append', () => {
  for (const amount of ['70368744177664.01', '35184372088832.02', '90071992547409.91']) {
    assert.throws(
      () => planWeek([], preview(stock, '', returns.replace(',166,', ',' + amount + ',')), mapping),
      /exact cents for cogs on row 4/,
    );
  }
  assert.equal(readWeek(preview(stock.replace(',166,', ',0001.15,')), mapping)[0].cogs, 1.15);
});

test('weekly preflight lists one field issue per bad record with physical lines and no partial plan', () => {
  const bad = preview(
    stock,
    '',
    returns.replace('166', 'private-value'),
    stock.replace('28,0', '-1,-2'),
  );
  const check = inspectWeek(saved, bad, mapping, []);
  assert.equal(check.plan, undefined);
  assert.match(
    check.description,
    /Row errors \(2\).*\nRETURNS · Check cogs on row 4.*\nSTOCK · Check shipped on row 5/,
  );
  assert.doesNotMatch(check.description, /private-value|returned/);
  assert.equal(saved.length, 2);
});
test('weekly preflight counts all invalid rows and limits visible diagnostics', () => {
  const bad = preview(...Array(1000).fill(stock.replace('28,0', '-1,0')));
  const check = inspectWeek([], bad, mapping, []);
  assert.match(check.description, /Row errors \(1000\).*10 rows/);
  assert.equal(check.description.split('\n').length, 11);
  assert.match(check.description, /shipped on row 11\./);
});

test('only a recognized mapped SKU identifies a bad row after a multiline record', () => {
  const csv = weeklyPreview(
    [
      header.replace('sku', 'item') + ',sku',
      stock + ',"two\nlines"',
      returns.replace('166', '-1') + ',CONTROL',
    ].join('\n'),
  );
  const check = inspectWeek([], csv, { ...mapping, sku: 'item' }, []);
  assert.match(check.description, /RETURNS · Check cogs on row 4/);
  assert.doesNotMatch(check.description, /CONTROL/);
  const unknown = inspectWeek([], preview(stock.replace('STOCK', 'private-id')), mapping, []);
  assert.doesNotMatch(unknown.description, /private-id/);
  assert.match(unknown.description, /Unknown synthetic SKU on row 2/);
});
