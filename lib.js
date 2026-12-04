// Amer Karim Study Planner: spreads daily study hours across subjects by difficulty, confidence and time left before each exam.
(function (root) {
  var DAY = 86400000;
  function parseDay(s) { var p = s.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function fmtDay(ms) { var d = new Date(ms); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); }
  // subject: {name, exam:'YYYY-MM-DD', difficulty:1..5, confidence:1..5}
  function weight(sub, dayMs) {
    var left = Math.round((parseDay(sub.exam) - dayMs) / DAY); // days until exam, 0 = exam day
    if (left < 0) return 0;
    var need = sub.difficulty * (6 - sub.confidence);        // 1..25
    var urgency = 1 + 6 / (left + 1);                        // grows as exam nears
    return need * urgency;
  }
  function plan(subjects, startDay, hoursPerDay, opts) {
    opts = opts || {};
    if (!(hoursPerDay > 0)) throw new Error('hoursPerDay must be > 0');
    if (!subjects.length) throw new Error('no subjects');
    subjects.forEach(function (s) {
      if (!(s.difficulty >= 1 && s.difficulty <= 5) || !(s.confidence >= 1 && s.confidence <= 5)) throw new Error('difficulty and confidence must be 1..5');
      if (isNaN(parseDay(s.exam))) throw new Error('bad exam date for ' + s.name);
    });
    var start = parseDay(startDay), last = Math.max.apply(null, subjects.map(function (s) { return parseDay(s.exam); }));
    var restDays = opts.restWeekday === undefined ? -1 : opts.restWeekday; // 0=Sunday .. 6=Saturday
    var days = [], totals = {};
    subjects.forEach(function (s) { totals[s.name] = 0; });
    for (var t = start; t <= last; t += DAY) {
      var wd = new Date(t).getUTCDay();
      var rows = [];
      var active = subjects.filter(function (s) { return parseDay(s.exam) >= t; });
      var isRest = wd === restDays && t !== last && active.every(function (s) { return parseDay(s.exam) - t > 3 * DAY; });
      if (!isRest && active.length) {
        var ws = active.map(function (s) { return weight(s, t); }), sum = ws.reduce(function (a, b) { return a + b; }, 0);
        // hours in 0.5 steps, largest remainder method so the total is exactly hoursPerDay
        var units = Math.round(hoursPerDay * 2), raw = ws.map(function (w) { return w / sum * units; });
        var base = raw.map(Math.floor), used = base.reduce(function (a, b) { return a + b; }, 0);
        var order = raw.map(function (r, i) { return { i: i, f: r - Math.floor(r) }; }).sort(function (a, b) { return b.f - a.f || a.i - b.i; });
        for (var k = 0; used < units; k++, used++) base[order[k % order.length].i]++;
        active.forEach(function (s, i) {
          if (base[i] > 0) {
            var left = Math.round((parseDay(s.exam) - t) / DAY);
            rows.push({ subject: s.name, hours: base[i] / 2, revision: left <= 2 });
            totals[s.name] += base[i] / 2;
          }
        });
      }
      days.push({ date: fmtDay(t), weekday: wd, rest: isRest, rows: rows });
    }
    return { days: days, totals: totals };
  }
  var api = { plan: plan, weight: weight, parseDay: parseDay, fmtDay: fmtDay };
  if (typeof module !== 'undefined') module.exports = api; else root.Planner = api;
})(this);
