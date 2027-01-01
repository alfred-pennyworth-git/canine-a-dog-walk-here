// Time rules, always worked out in Victorian time whatever the device is set to.
// A state is "off" (off-lead), "on" (lead required), "no" (no dogs) or "ask" (not confirmed).
(function (root) {
  const TZ = 'Australia/Melbourne';
  const fmt = new Intl.DateTimeFormat('en-AU', {
    timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
  const RANK = { off: 0, on: 1, ask: 2, no: 3 };

  // Victorian school holidays over Easter (vic.gov.au term dates, read 2026-12-31).
  const EASTER = [['2026-04-03', '2026-04-19'], ['2027-03-26', '2027-04-11'],
    ['2028-04-01', '2028-04-17'], ['2029-03-30', '2029-04-15'], ['2030-04-06', '2030-04-22']];
  const EASTER_UNTIL = EASTER[EASTER.length - 1][1];
  // Outside these years the holiday dates are unknown, so late March to April shows "check the signs".
  const known = y => y >= +EASTER[0][0].slice(0, 4) && y <= +EASTER_UNTIL.slice(0, 4);

  function wall(t) {
    const p = {};
    for (const x of fmt.formatToParts(t)) p[x.type] = +x.value;
    return p;
  }
  function offset(t) {
    const p = wall(t);
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(t / 1000) * 1000;
  }
  // Melbourne wall-clock time to epoch milliseconds.
  function toEpoch(y, m, d, minutes) {
    const u = Date.UTC(y, m - 1, d, 0, minutes);
    return u - offset(u - offset(u));
  }
  const pad = n => String(n).padStart(2, '0');

  function applies(w, y, m, d) {
    if (w.weekdays && !w.weekdays.includes(new Date(Date.UTC(y, m - 1, d)).getUTCDay())) return false;
    if (w.dst && offset(toEpoch(y, m, d, 720)) !== 11 * 3600e3) return false;
    const md = `${pad(m)}-${pad(d)}`;
    if (w.season && w.season.some(([a, b]) => a <= b ? md >= a && md <= b : md >= a || md <= b)) return true;
    if (w.easter) {
      if (!known(y)) return md >= '03-20' && md <= '04-30' ? 'maybe' : false;
      const iso = `${y}-${md}`;
      return EASTER.some(([a, b]) => iso >= a && iso <= b);
    }
    return !w.season;
  }

  function stateOn(rule, y, m, d, minutes) {
    let s = rule.base;
    for (const w of rule.windows || []) {
      if (RANK[w.s] <= RANK[s] || (w.hours && !w.hours.some(([a, b]) => minutes >= a && minutes < b))) continue;
      const a = applies(w, y, m, d);
      const t = a === 'maybe' ? 'ask' : a ? w.s : s;
      if (RANK[t] > RANK[s]) s = t;
    }
    return s;
  }

  // { state, next, at }: state now, the state it changes to, and when (null if it never changes).
  function status(rule, now) {
    const p = wall(now);
    const state = stateOn(rule, p.year, p.month, p.day, p.hour * 60 + p.minute);
    if (!rule.windows) return { state, next: null, at: null };
    const marks = [...new Set([0, ...rule.windows.flatMap(w => (w.hours || []).flat())])]
      .filter(x => x < 1440).sort((a, b) => a - b);
    for (let i = 0; i <= 400; i++) {
      const day = new Date(Date.UTC(p.year, p.month - 1, p.day + i));
      const y = day.getUTCFullYear(), m = day.getUTCMonth() + 1, d = day.getUTCDate();
      for (const mark of marks) {
        const at = toEpoch(y, m, d, mark);
        if (at <= now) continue;
        const next = stateOn(rule, y, m, d, mark);
        if (next !== state) return { state, next, at };
      }
    }
    return { state, next: null, at: null };
  }

  function countdown(ms) {
    let s = Math.max(0, Math.ceil(ms / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60); s %= 60;
    if (d) return `${d}d ${h}h ${pad(m)}m`;
    if (h) return `${h}h ${pad(m)}m ${pad(s)}s`;
    return `${m}m ${pad(s)}s`;
  }

  // Words for a status: headline plus what the countdown is counting to.
  function words(st) {
    const { state, next } = st;
    const head = { off: 'Off-lead', on: 'On lead', no: 'No dogs', ask: 'Check the signs' }[state];
    if (!next) return { head, lead: null };
    if (state === 'ask') return { head, lead: { off: 'Off-lead in', on: 'Open on lead in', no: 'Closes to dogs in' }[next] };
    if (next === 'ask') return { head: { off: 'Available, off-lead', on: 'Available, on lead', no: 'Closed to dogs' }[state], lead: 'Rules uncertain in' };
    if (state === 'no') return { head: 'Closed to dogs', lead: next === 'off' ? 'Opens (off-lead) in' : 'Opens (on lead) in' };
    if (next === 'no') return { head: state === 'off' ? 'Available, off-lead' : 'Available, on lead', lead: 'Closes to dogs in' };
    if (state === 'off') return { head: 'Available, off-lead', lead: 'Off-lead ends in' };
    return { head: 'On lead now', lead: 'Off-lead starts in' };
  }

  root.DogRules = { status, stateOn, countdown, words, toEpoch, wall, EASTER_UNTIL };
})(typeof window === 'undefined' ? globalThis : window);
