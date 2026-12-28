import { reportSummary } from '../reports/weeklyReport';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseLanguage, languageOf, languages, t } from './index';
import { messages } from './messages';
import { weeklyPreview } from '../exceptions/weeklyCsv';
import { readWeek, fields } from '../exceptions/weekly';
import { hasSnapshotHeaders } from '../exceptions/inventorySnapshot';
import { assess } from '../exceptions/rules';
import { weeklyBrief } from '../exceptions/brief';
import { summaryText } from '../exceptions/briefText';
import { currentTotals } from '../exceptions/brief';
import { readFileSync } from 'node:fs';

test('each English message has all supported translations and unsupported preferences fall back', () => {
  for (const value of [null, '', 'fr', '__proto__', 'constructor', 'EN'])
    assert.equal(languageOf(value), 'en');
  for (const [key, translations] of messages) {
    assert.deepEqual(
      Object.keys(translations).sort(),
      Object.keys(languages)
        .filter((code) => code !== 'en')
        .sort(),
      key,
    );
    for (const value of Object.values(translations)) {
      assert.ok(value.trim(), key);
      assert.deepEqual(value.match(/\{\w+\}/g)?.sort(), key.match(/\{\w+\}/g)?.sort(), key);
    }
  }
});
test('language preserves CSV contracts, missing costs, rule identifiers and weekly amounts', () => {
  const sample = (day: string) =>
    readFileSync(
      new URL('../../public/samples/week-2026-06-' + day + '.csv', import.meta.url),
      'utf8',
    );
  const csv = [sample('14'), sample('21').replace(',165,', ',,')];
  const mapping = Object.fromEntries(fields.map((field) => [field, field]));
  const parse = () => csv.flatMap((text) => readWeek(weeklyPreview(text), mapping));
  const original = parse();
  try {
    for (const language of Object.keys(languages)) {
      chooseLanguage(language);
      assert.ok(
        hasSnapshotHeaders(['SKU', 'Location', 'On hand (current)', 'Available (not editable)']),
      );
      assert.deepEqual(parse(), original);
      const assessments = assess(parse());
      const brief = weeklyBrief(assessments);
      assert.equal(brief.profit, null);
      assert.equal(brief.net, 4000n);
      assert.deepEqual(
        brief.missingCosts.map((row) => row.sku),
        ['RETURNS'],
      );
      const text = summaryText(brief, currentTotals(assessments), '2026-06-14', '2026-06-21');
      assert.ok(text.includes('+$40.00'));
      assert.ok(text.includes(t('Check missing net COGS · ') + 'RETURNS 2026-06-21'));
      if (language !== 'en') assert.doesNotMatch(text, /Unavailable|missing net COGS|Gross profit/);
    }
  } finally {
    chooseLanguage('en');
  }
});

test('localized report preserves category text and only formats recognized summaries', () => {
  const report = {
    id: '1',
    businessId: 'store',
    weekStart: '2026-06-01',
    weekEnd: '2026-06-07',
    createdAt: '2026-06-08',
    salesChangePercent: 12.25,
    topCategory: 'Revenue {slow}',
    lowStockCount: 1,
    slowMoverCount: 2,
    summary:
      'This week, total sales increased by 12.25% compared with last week. The best-performing category was Revenue {slow}. 1 product is currently low in stock. 2 products have not sold in the last 60 days and may need discounting.',
  };
  try {
    for (const code of ['zh-CN', 'ko', 'ja']) {
      chooseLanguage(code);
      const text = reportSummary(report);
      assert.ok(text.includes(report.topCategory));
      assert.ok(text.includes('12.25%'));
      assert.ok(!text.includes('This week'));
      assert.equal(reportSummary({ ...report, summary: 'Custom summary' }), 'Custom summary');
    }
  } finally {
    chooseLanguage('en');
  }
});
