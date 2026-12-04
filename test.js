const P = require('./lib.js'); const assert = require('assert');
const subs = [
  { name: 'Maths', exam: '2027-06-10', difficulty: 5, confidence: 2 },
  { name: 'Physics', exam: '2027-06-14', difficulty: 4, confidence: 3 },
  { name: 'Arabic', exam: '2027-06-20', difficulty: 2, confidence: 4 }
];
const r = P.plan(subs, '2027-05-20', 5, {});
// every study day sums to exactly 5 hours while some exam is still ahead
r.days.forEach(d => { if (!d.rest && d.rows.length) assert.strictEqual(d.rows.reduce((a, x) => a + x.hours, 0), 5, d.date); });
// nothing after a subject's exam
r.days.forEach(d => d.rows.forEach(x => { const s = subs.find(s => s.name === x.subject); assert(P.parseDay(d.date) <= P.parseDay(s.exam), x.subject + ' ' + d.date); }));
// day after Maths exam has no Maths
const after = r.days.find(d => d.date === '2027-06-11'); assert(!after.rows.some(x => x.subject === 'Maths'));
// harder + less confident gets more total time than easy + confident
assert(r.totals.Maths > r.totals.Arabic, JSON.stringify(r.totals));
// totals equal the sum of rows
const sum = r.days.reduce((a, d) => a + d.rows.reduce((b, x) => b + x.hours, 0), 0);
assert.strictEqual(Object.values(r.totals).reduce((a, b) => a + b, 0), sum);
// weight grows as the exam gets closer and as confidence drops
const s0 = subs[0]; assert(P.weight(s0, P.parseDay('2027-06-09')) > P.weight(s0, P.parseDay('2027-05-20')));
assert(P.weight({ ...s0, confidence: 1 }, P.parseDay('2027-05-20')) > P.weight({ ...s0, confidence: 5 }, P.parseDay('2027-05-20')));
assert.strictEqual(P.weight(s0, P.parseDay('2027-06-11')), 0);
// rest day: a Friday far from exams is a rest day; the last day is never rest
const rr = P.plan(subs, '2027-05-20', 4, { restWeekday: 5 });
assert(rr.days.find(d => d.date === '2027-05-21').rest); assert(!rr.days[rr.days.length - 1].rest);
assert(rr.days.find(d => d.date === '2027-06-18').rest === false); // within 3 days of Arabic exam
// revision flag within 2 days of exam
assert(r.days.find(d => d.date === '2027-06-09').rows.find(x => x.subject === 'Maths').revision);
// errors
assert.throws(() => P.plan(subs, '2027-05-20', 0)); assert.throws(() => P.plan([], '2027-05-20', 3));
assert.throws(() => P.plan([{ name: 'x', exam: 'nope', difficulty: 3, confidence: 3 }], '2027-05-20', 3));
// randomized: sums always exact
for (let i = 0; i < 300; i++) {
  const n = 1 + Math.floor(Math.random() * 6), ss = [];
  for (let j = 0; j < n; j++) ss.push({ name: 's' + j, exam: P.fmtDay(P.parseDay('2027-05-01') + (1 + Math.floor(Math.random() * 40)) * 86400000), difficulty: 1 + Math.floor(Math.random() * 5), confidence: 1 + Math.floor(Math.random() * 5) });
  const h = (1 + Math.floor(Math.random() * 16)) / 2, rp = P.plan(ss, '2027-05-01', h);
  rp.days.forEach(d => { if (d.rows.length) assert.strictEqual(d.rows.reduce((a, x) => a + x.hours, 0), h); });
}
console.log('ALL TESTS PASSED');
