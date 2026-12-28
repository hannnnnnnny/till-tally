import assert from 'node:assert/strict';
import { createInterface } from 'node:readline';
import { assess } from '../client/src/exceptions/rules';
import { amounts } from '../client/src/exceptions/brief';

type Bucket = [number, number, number, number];
type Case = ['dev' | 'holdout', string, string, Bucket, Bucket | null, string];
const empty = () => ({ cases: 0, eligible: 0, alerts: 0, sold: 0, cancelled: 0, netPence: 0 });
async function run() {
  const totals = { dev: empty(), holdout: empty() };
  for await (const line of createInterface({ input: process.stdin })) {
    const [split, sku, week, now, prior, expected]: Case = JSON.parse(line);
    const row = ([shipped, returned, sales, refunds]: Bucket, date: string) => ({
      sku,
      week: date,
      shipped,
      returned,
      sales: sales / 100,
      refunds: refunds / 100,
      cogs: null,
      stock: null,
      snapshot: null,
      lead: null,
      row: 1,
    });
    const current = row(now, week);
    const previous = new Date(Date.parse(week) - 7 * 86400000).toISOString().slice(0, 10);
    const [{ findings }] = assess(prior ? [current, row(prior, previous)] : [current]);
    const [stock, returns, margin] = findings;
    assert.equal(returns.severity, expected);
    assert.equal(stock.severity, 'insufficient_data');
    assert.equal(margin.severity, 'insufficient_data');
    const { net, profit } = amounts(current);
    assert.equal(net, BigInt(now[2]) - BigInt(now[3]));
    assert.equal(profit, null);
    const stats = totals[split];
    stats.cases++;
    stats.eligible += Number(expected !== 'insufficient_data');
    stats.alerts += Number(expected === 'yellow');
    stats.sold += now[0];
    stats.cancelled += now[1];
    stats.netPence += Number(net);
  }
  assert(totals.dev.cases && totals.holdout.cases);
  console.log(totals);
}
void run();
