(async function () {
  const R = window.DogRules;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }
  };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 900px)');
  const darkPref = matchMedia('(prefers-color-scheme: dark)');
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/.test(navigator.userAgent);
  // Install buttons. Browsers that allow a real install (Chrome, Edge, Samsung Internet) fire this early, so catch it first.
  // iPhone and iPad allow no install prompt, so their button opens the steps. About shows both buttons to everyone;
  // the banner shows only the one for this device.
  let installEvt = null, installReady = false;
  const INSTALL_LABEL = 'Install app' + (android ? '<small class="btn-sub">for Android only</small>' : '');
  const IOS_LABEL = /iPad/.test(navigator.userAgent) || (ios && navigator.platform === 'MacIntel') ? 'Install on iPad' : 'Install on iPhone';
  const guide = id => { const d = $(id); if (!d.open) d.showModal(); };
  const androidTap = () => installEvt ? doInstall() : guide('androidinstall'); // real install where allowed, else the steps
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; showInstall(); });
  addEventListener('appinstalled', () => { installEvt = null; const n = $('install'); if (n) n.hidden = true; aboutInstall(); });
  async function doInstall() {
    const e = installEvt;
    if (!e) return;
    installEvt = null;
    e.prompt();
    showInstall();
    const r = await e.userChoice.catch(() => ({}));
    if (r.outcome === 'accepted') $('install').hidden = true;
    else showInstall();
  }
  function aboutInstall() {
    const p = $('abinst');
    if (!p) return;
    const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    p.innerHTML = (installed ? '<p>The app is installed on this device.</p>' : '') +
      '<div class="dactions"><button type="button" class="btn primary" id="abinst-android">Install on Android</button>' +
      `<button type="button" class="btn primary" id="abinst-ios">Install on iPhone or iPad</button></div>`;
    $('abinst-android').onclick = androidTap;
    $('abinst-ios').onclick = () => guide('iosinstall');
    p.hidden = false;
  }
  function showInstall() {
    aboutInstall();
    const box = $('install');
    if (!installReady || !box) return;
    const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (installed || store.get('installHidden') === '1') { box.hidden = true; return; }
    const go = $('install-go');
    if (installEvt) { go.innerHTML = INSTALL_LABEL; go.onclick = doInstall; }
    else if (ios) { go.innerHTML = IOS_LABEL; go.onclick = () => guide('iosinstall'); }
    else if (android) { go.textContent = 'Install on Android'; go.onclick = () => guide('androidinstall'); }
    else { box.hidden = true; return; }
    $('install-text').textContent = 'Keep this as an app, with its own icon. It works offline.';
    go.hidden = false;
    box.hidden = false;
  }

  // ---- icons (Lucide, ISC licence)
  const P = {
    dog: '<path d="M11.25 16.25h1.5L12 17z"/><path d="M16 14v.5"/><path d="M4.42 11.247A13.2 13.2 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.7 11.7 0 0 0-.493-3.309"/><path d="M8 14v.5"/><path d="M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.5 7.5 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5"/>',
    paw: '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z"/>',
    waves: '<path d="M2 12q2.5 2 5 0t5 0 5 0 5 0"/><path d="M2 19q2.5 2 5 0t5 0 5 0 5 0"/><path d="M2 5q2.5 2 5 0t5 0 5 0 5 0"/>',
    trees: '<path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/>',
    walk: '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0"/><path d="M16 17h4"/><path d="M4 13h4"/>',
    coffee: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
    bird: '<path d="M16 7h.01"/><path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20"/><path d="m20 7 2 .5-2 .5"/><path d="M10 18v3"/><path d="M14 17.75V21"/><path d="M7 18a6 6 0 0 0 3.84-10.61"/>',
    ban: '<circle cx="12" cy="12" r="10"/><path d="M4.929 4.929 19.07 19.071"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    lead: '<path d="m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13"/><path d="m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11"/><path d="m9 15 6-6"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5"/><path d="M12 17h.01"/>',
    locate: '<line x1="2" x2="5" y1="12" y2="12"/><line x1="19" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="5"/><line x1="12" x2="12" y1="19" y2="22"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>',
    search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
    auto: '<path d="M12 2v2"/><path d="M14.837 16.385a6 6 0 1 1-7.223-7.222c.624-.147.97.66.715 1.248a4 4 0 0 0 5.26 5.259c.589-.255 1.396.09 1.248.715"/><path d="M16 12a4 4 0 0 0-4-4"/><path d="m19 5-1.256 1.256"/><path d="M20 12h2"/>',
    sunset: '<path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m16 6-4 4-4-4"/><path d="M16 18a4 4 0 0 0-8 0"/>',
    text: '<path d="m15 16 2.536-7.328a1.02 1.02 1 0 1 1.928 0L22 16"/><path d="M15.697 14h5.606"/><path d="m2 16 4.039-9.69a.5.5 0 0 1 .923 0L11 16"/><path d="M3.304 13h6.392"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    calendar: '<path d="M16 2v3"/><path d="M17 15.5v1.7l1 .625"/><path d="M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935"/><path d="M3 9h9.873"/><path d="M8 2v3"/><circle cx="17" cy="17" r="5"/>',
    nav: '<path d="M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z"/>',
    timer: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
    addsq: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M8 12h8"/><path d="M12 8v8"/>',
    vdots: '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>',
    menu: '<path d="M4 12h16"/><path d="M4 18h16"/><path d="M4 6h16"/>',
    dots: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    share: '<path d="M12 2v13"/><path d="m16 6-4-4-4 4"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>',
    star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"/>',
    phone: '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7"/>',
    trash: '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
    umbrella: '<path d="M12 13v7a2 2 0 0 0 4 0"/><path d="M12 2v2"/><path d="M20.992 13a1 1 0 0 0 .97-1.274 10.284 10.284 0 0 0-19.923 0A1 1 0 0 0 3 13z"/>',
    access: '<path d="M13.76 17.5a5 5 0 0 0-6.88-6"/><path d="M18 19v-5.78a1 1 0 0 0-1.196-.98L13 13"/><path d="M4.24 14.5a5 5 0 0 0 6.88 6"/><path d="m5 8 2.527-2.527a1 1 0 0 1 1.091-.215l4.802 2a.5.5 0 0 1 .215.753L11.14 11.5"/><circle cx="16" cy="4" r="1" fill="currentColor"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    flag: '<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/>',
    steth: '<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>',
    toilet: '<path d="M7 12h13a1 1 0 0 1 1 1 5 5 0 0 1-5 5h-.598a.5.5 0 0 0-.424.765l1.544 2.47a.5.5 0 0 1-.424.765H5.402a.5.5 0 0 1-.424-.765L7 18"/><path d="M8 18a5 5 0 0 1-5-5V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8"/>',
    fence: '<path d="M4 3 2 5v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z"/><path d="M6 8h4"/><path d="M6 18h4"/><path d="m12 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z"/><path d="M14 8h4"/><path d="M14 18h4"/><path d="m20 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z"/>',
    pinplus: '<path d="M19.914 11.105A7 7 0 0 0 20 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32 32 0 0 0 .824-.738"/><circle cx="12" cy="10" r="3"/><path d="M16 18h6"/><path d="M19 15v6"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>'
  };
  const svg = name => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[name]}</svg>`;
  for (const el of document.querySelectorAll('[data-icon]')) el.insertAdjacentHTML('afterbegin', svg(el.dataset.icon));

  const KIND = { beach: 'Beaches', offpark: 'Dog parks', walk: 'Walks', park: 'Parks', venue: 'Cafes & pubs', reserve: 'Reserves' };
  const KIND1 = { beach: 'Beach', offpark: 'Dog park', walk: 'Walk', park: 'Park', venue: 'Cafe or pub', reserve: 'Reserve' };
  const KICON = { beach: 'waves', offpark: 'dog', walk: 'walk', park: 'trees', venue: 'coffee', reserve: 'bird' };
  const SICON = { off: 'check', on: 'lead', no: 'ban', ask: 'help' };
  const SWORD = { off: 'Off-lead', on: 'On lead', no: 'No dogs', ask: 'Check the signs' };
  const SLONG = { off: 'off-lead', on: 'on lead', no: 'no dogs', ask: 'check the signs' };

  const dataRes = await fetch('data/places.json', { cache: 'no-cache' });
  const fromCache = dataRes.headers.get('x-dogwalk-offline') === '1';
  const data = await dataRes.json();
  const mangroves = await fetch('data/mangroves.json').then(r => (r.ok ? r.json() : [])).catch(() => []);
  const tides = await fetch('data/tides.json').then(r => (r.ok ? r.json() : null)).catch(() => null);
  let planned = null; // epoch ms when looking at another time, else null
  const now = () => planned ?? Date.now();
  const say = msg => { $('announce').textContent = ''; setTimeout(() => { $('announce').textContent = msg; }, 50); };

  // ---- text size and colour theme
  const SIZES = [100, 112.5, 125, 150], SIZE_NAMES = ['normal', 'large', 'larger', 'largest'];
  let size = Math.min(+store.get('size') || 0, 3);
  function applySize() {
    document.documentElement.style.fontSize = SIZES[size] + '%';
    $('textsize').setAttribute('aria-label', `Text size: ${SIZE_NAMES[size]}. Make ${size === 3 ? 'normal' : 'bigger'}`);
    $('textsize').title = 'Text size';
  }
  $('textsize').onclick = () => {
    size = (size + 1) % SIZES.length; store.set('size', size); applySize(); snapTo(snap, false);
    if (typeof drawTowns === 'function') drawTowns();
    say(`Text size ${SIZE_NAMES[size]}`);
  };
  applySize();

  // day and night by default (dark from sunset to sunrise); the button steps on to light, dark, then same-as-phone
  const THEMES = ['sun', 'light', 'dark', 'auto'];
  let theme = THEMES.includes(store.get('theme')) ? store.get('theme') : 'sun';
  // Sunrise and sunset over Bass Coast (about 38.5 S, 145.4 E), from the sunrise equation; no network needed.
  const sunTimes = day => { // day: whole days since 1 Jan 2000 12:00 UTC
    const rad = Math.PI / 180, lat = -38.5 * rad, lng = 145.4;
    const J = day - lng / 360, M = ((357.5291 + 0.98560028 * J) % 360) * rad;
    const C = 1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M);
    const lam = ((M / rad + C + 180 + 102.9372) % 360) * rad;
    const noon = J + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * lam), dec = Math.asin(Math.sin(lam) * Math.sin(23.44 * rad));
    const w = Math.acos((Math.sin(-0.833 * rad) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec))) / rad / 360;
    const J2000 = Date.UTC(2000, 0, 1, 12);
    return [J2000 + (noon - w) * 864e5, J2000 + (noon + w) * 864e5];
  };
  const isNight = (t = Date.now()) => {
    const day = Math.round((t - Date.UTC(2000, 0, 1, 12)) / 864e5);
    return ![day - 1, day, day + 1].some(d => { const [rise, set] = sunTimes(d); return t >= rise && t < set; });
  };
  const isDark = () => theme === 'dark' || (theme === 'auto' && darkPref.matches) || (theme === 'sun' && isNight());
  const THEME_NAME = { light: 'light', dark: 'dark', auto: 'same as phone', sun: 'day and night (dark from sunset)' };
  let colour = {};
  function applyTheme() {
    if (theme === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme === 'sun' ? (isNight() ? 'dark' : 'light') : theme;
    const css = getComputedStyle(document.documentElement);
    colour = Object.fromEntries(['off', 'on', 'no', 'ask', 'casing', 'brand-2'].map(k => [k, css.getPropertyValue('--' + k).trim()]));
    const b = $('theme');
    b.innerHTML = svg(theme === 'auto' ? 'auto' : theme === 'sun' ? 'sunset' : theme === 'dark' ? 'moon' : 'sun');
    b.setAttribute('aria-label', `Colours: ${THEME_NAME[theme]}. Change`);
    b.title = 'Light or dark';
    document.querySelector('meta[name="theme-color"]').content = isDark() ? '#0a3c42' : '#0e5c63';
  }
  $('theme').onclick = () => {
    theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]; store.set('theme', theme);
    applyTheme(); setBase(); repaintAll();
    say(`Colours: ${THEME_NAME[theme]}`);
  };
  darkPref.addEventListener('change', () => { if (theme === 'auto') { applyTheme(); setBase(); repaintAll(); } });
  let wasNight = isNight(); // day and night: switch over at sunrise and sunset
  setInterval(() => { const n = isNight(); if (n !== wasNight) { wasNight = n; if (theme === 'sun') { applyTheme(); setBase(); repaintAll(); } } }, 60000);
  applyTheme();

  // ---- map
  const map = window.dogMap = L.map('map', { zoomSnap: 0.25, attributionControl: false, zoomControl: !matchMedia('(pointer: coarse)').matches });
  L.control.attribution({ position: 'topright', prefix: false }).addTo(map);
  const ATTR = '<a href="https://protomaps.com" target="_blank" rel="noopener">Protomaps</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
  // The map of Bass Coast is one file on this site (data/map-*.pmtiles, see map.py), saved on the phone after
  // the first visit, so the map works with no signal and no map company sees where people look.
  const MAPFILE = new URL('data/map-20261230.pmtiles', location.href).href;
  const MAPCACHE = 'dogwalk-map';
  const LIGHTMAP = { background: '#ece5d6', earth: '#efe8da', water: '#9fd0d8', beach: '#f3e7c6', sand: '#ece2c8',
    park_a: '#d7e6d2', park_b: '#b3d8b0', wood_a: '#d3e3cc', wood_b: '#a9d0a0', scrub_a: '#d6e3d0', scrub_b: '#b2d4ad', pedestrian: '#e9e2d2' };
  // Dark: land a lighter grey-green, sea a deep blue, so the coast stands out.
  const DARKMAP = { background: '#3a4540', earth: '#3a4540', water: '#0a1f30', beach: '#575240', sand: '#504b3b',
    park_a: '#3d5045', park_b: '#44594b', wood_a: '#3c5044', wood_b: '#42574a', scrub_a: '#3d4f44', scrub_b: '#425449', pedestrian: '#434d48' };
  // Reads pieces of the map file. Some hosts (Cloudflare static assets) ignore "send only these bytes" and send
  // the whole file: then keep it, save it for offline use, and cut the pieces from it here.
  const mapSource = {
    whole: null,
    getKey: () => MAPFILE,
    async getBytes(offset, length) {
      const piece = async w => ({ data: await (await w).slice(offset, offset + length).arrayBuffer() });
      if (this.whole) return piece(this.whole);
      const r = await fetch(MAPFILE, { headers: { Range: `bytes=${offset}-${offset + length - 1}` } });
      if (r.status === 206) return { data: await r.arrayBuffer() };
      if (r.status !== 200) throw new Error('Map file: HTTP ' + r.status);
      if (!this.whole) {
        this.whole = r.blob();
        this.whole.then(b => ('caches' in window) && caches.open(MAPCACHE).then(c =>
          c.put(MAPFILE, new Response(b, { headers: { 'content-type': 'application/octet-stream' } })))).catch(() => {});
        this.whole.catch(() => { this.whole = null; });
      } else r.body?.cancel();
      return piece(this.whole);
    }
  };
  let pmtilesOn = false;
  function mapStyle() {
    if (!pmtilesOn) {
      const protocol = new pmtiles.Protocol();
      protocol.add(new pmtiles.PMTiles(mapSource));
      maplibregl.addProtocol('pmtiles', protocol.tile); pmtilesOn = true;
    }
    const dark = isDark(), assets = new URL('vendor/', location.href).href;
    return { version: 8, glyphs: assets + 'fonts/{fontstack}/{range}.pbf', sprite: assets + 'sprites/' + (dark ? 'dark' : 'light'),
      sources: { protomaps: { type: 'vector', url: 'pmtiles://' + MAPFILE, attribution: ATTR } },
      layers: basemaps.layers('protomaps', { ...basemaps.namedFlavor(dark ? 'dark' : 'light'), ...(dark ? DARKMAP : LIGHTMAP) }, { lang: 'en' }) };
  }
  async function saveMapForOffline() {
    try {
      if (!('caches' in window) || navigator.connection?.saveData) return;
      const c = await caches.open(MAPCACHE);
      for (const k of await c.keys()) if (k.url !== MAPFILE) await c.delete(k); // an older map file
      if (await c.match(MAPFILE)) return;
      const r = await fetch(MAPFILE); // Cloudflare sends it with no content type; only refuse a web page
      if (r.status === 200 && !/text\/html/.test(r.headers.get('content-type') || ''))
        await c.put(MAPFILE, new Response(await r.blob(), { headers: { 'content-type': 'application/octet-stream' } }));
    } catch { /* try again next visit */ }
  }
  const webgl = (() => { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; } })();
  let base = null;
  function setBase() {
    if (window.maplibregl && L.maplibreGL && window.pmtiles && window.basemaps && webgl) {
      const style = mapStyle();
      if (base) base.getMaplibreMap()?.setStyle(style);
      else {
        base = L.maplibreGL({ style, attribution: ATTR }).addTo(map);
        base.getMaplibreMap()?.on('error', e => { if (e.sourceId || /pmtiles|fetch|network/i.test(String(e.error?.message))) $('mapnote').hidden = false; });
        base.getMaplibreMap()?.on('idle', () => { $('mapnote').hidden = true; });
      }
    } else if (!base) { // no WebGL: plain picture tiles
      map.getContainer().classList.add('raster');
      base = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);
    }
  }
  setBase();
  if (pmtilesOn) setTimeout(saveMapForOffline, 8000); // after the first screen, so it never slows opening
  const edge = L.polyline(data.boundary, { color: colour['brand-2'], weight: 2, dashArray: '2 7', opacity: .7, interactive: false }).addTo(map);

  // ---- the sheet that holds the list (phone); a side panel on wide screens
  const sheet = $('sheet'), handle = $('handle');
  let snap = 0;
  const snaps = () => { const H = $('main').clientHeight; return [Math.round(Math.min(H * .36, H - 120)), Math.round(H * .6), H - 6]; };
  const sheetH = () => wide.matches ? 0 : snaps()[snap];
  function setSheet(h) { document.documentElement.style.setProperty('--sheet-h', h + 'px'); }
  function snapTo(i, announce = true) {
    if (wide.matches) return;
    snap = i; setSheet(snaps()[i]);
    const full = i === 2;
    handle.setAttribute('aria-expanded', full);
    if (announce && i !== 1) say(full ? 'List expanded' : 'Map shown');
  }
  let drag = null, dragged = false;
  handle.addEventListener('pointerdown', e => {
    if (wide.matches) return;
    drag = { y: e.clientY, h: sheet.getBoundingClientRect().height }; dragged = false;
    handle.setPointerCapture(e.pointerId); sheet.classList.add('dragging');
  });
  handle.addEventListener('pointermove', e => {
    if (!drag) return;
    const dy = drag.y - e.clientY;
    if (Math.abs(dy) > 5) dragged = true;
    const s = snaps();
    setSheet(Math.max(s[0] * .7, Math.min(s[2], drag.h + dy)));
  });
  const endDrag = () => {
    if (!drag) return;
    sheet.classList.remove('dragging');
    const h = sheet.getBoundingClientRect().height, s = snaps();
    drag = null;
    if (!dragged) return;
    let best = 0;
    s.forEach((v, i) => { if (Math.abs(v - h) < Math.abs(s[best] - h)) best = i; });
    snapTo(best);
  };
  handle.addEventListener('pointerup', endDrag);
  handle.addEventListener('pointercancel', endDrag);
  handle.addEventListener('click', () => { if (dragged) { dragged = false; return; } snapTo(snap === 2 ? 0 : 2); });
  addEventListener('resize', () => snapTo(snap, false));
  wide.addEventListener('change', () => { snapTo(snap, false); map.invalidateSize(); });
  snapTo(0, false);

  // Fit the map to an area, leaving room for the sheet.
  const pad = () => ({ paddingTopLeft: [24, 24], paddingBottomRight: [24, 24 + sheetH()] });
  const fly = (bounds, maxZoom = 15) => map.fitBounds(bounds, { ...pad(), maxZoom, animate: !reduceMotion.matches });
  map.fitBounds(edge.getBounds(), { ...pad(), animate: false });

  // ---- town shortcuts: tap to zoom in (the button goes grey), tap again to zoom back out to all of Bass Coast.
  // One town can be the home map: the app then opens zoomed in on it.
  const TOWNS = [
    ['grantville', 'Grantville', [[-38.43, 145.51], [-38.39, 145.555]]],
    ['corinella', 'Corinella & Coronet Bay', [[-38.445, 145.405], [-38.405, 145.45]]],
    ['phillip', 'Phillip Island', [[-38.57, 145.09], [-38.44, 145.37]]],
    ['sanremo', 'San Remo', [[-38.535, 145.35], [-38.515, 145.385]]],
    ['wonthaggi', 'Wonthaggi', [[-38.63, 145.57], [-38.59, 145.62]]],
    ['capepaterson', 'Cape Paterson', [[-38.685, 145.58], [-38.66, 145.625]]],
    ['inverloch', 'Inverloch', [[-38.66, 145.68], [-38.625, 145.765]]],
  ];
  // Parts of Phillip Island: a row that opens under the island's button while the island (or a part) is picked.
  const PARTS = [
    ['cowes', 'Cowes', [[-38.49, 145.21], [-38.44, 145.28]]],
    ['ventnor', 'Ventnor', [[-38.505, 145.14], [-38.445, 145.225]]],
    ['rhyll', 'Rhyll', [[-38.50, 145.28], [-38.455, 145.32]]],
    ['newhaven', 'Newhaven', [[-38.525, 145.34], [-38.50, 145.37]]],
    ['woolamai', 'Cape Woolamai', [[-38.563, 145.274], [-38.497, 145.391]]], // set by eye: Surf Beach to San Remo
    ['smiths', 'Smiths Beach', [[-38.515, 145.235], [-38.495, 145.27]]],
    ['surf', 'Surf Beach & Sunderland Bay', [[-38.53, 145.275], [-38.505, 145.325]]],
  ];
  const AREAS = [...TOWNS, ...PARTS];
  const townName = k => (AREAS.find(t => t[0] === k) || [])[1];
  const isPart = k => PARTS.some(t => t[0] === k);
  let town = null, home = townName(store.get('home')) ? store.get('home') : null;
  function drawTowns() {
    const sel = town ? townName(town) : null;
    const homeBtn = town
      ? (home === town
        ? `<button type="button" class="home" data-home aria-pressed="true">${svg('home')} Home map</button>`
        : `<button type="button" class="home" data-home aria-pressed="false">${svg('home')} Set as home map</button>`)
      : `<button type="button" class="home" data-home aria-disabled="${home ? 'false' : 'true'}">${svg('home')} ${home ? 'Home: ' + esc(townName(home)) : 'Set as home map'}</button>`;
    const btn = ([k, name], pressed) =>
      `<button type="button" data-town="${k}" aria-pressed="${pressed}">${pressed ? svg('check') + ' ' : ''}${k === home ? svg('home') + ' ' : ''}${esc(name)}` +
      `${k === home ? '<span class="vh"> (home map)</span>' : ''}</button>`;
    const island = town === 'phillip' || isPart(town);
    $('towns').innerHTML = TOWNS.map(t => btn(t, t[0] === town || (t[0] === 'phillip' && island))).join('') + homeBtn +
      `<button type="button" class="nodog" data-nodog="all" aria-pressed="${nodog === 'all'}">${svg('ban')} No-dog coastline: all of Bass Coast</button>` +
      (nodog === 'all' ? `<p class="nodognote">${NODOG_NOTE_ALL}</p>` : '');
    if (island) { // put the parts row straight after the line that holds the Phillip Island button
      const all = [...$('towns').children], pi = $('towns').querySelector('[data-town="phillip"]');
      const last = all.filter(b => b.offsetTop === pi.offsetTop).pop();
      last.insertAdjacentHTML('afterend', `<div class="parts" role="group" aria-label="Parts of Phillip Island">` +
        PARTS.map(t => btn(t, t[0] === town)).join('') +
        `<button type="button" class="nodog" data-nodog="phillip" aria-pressed="${nodog === 'phillip'}">${svg('ban')} No-dog coastline</button>` +
        (nodog === 'phillip' ? `<p class="nodognote">${NODOG_NOTE}</p>` : '') + '</div>');
    }
    // A button left alone on its line stays its own size, centred, instead of stretching across.
    for (const box of [$('towns'), $('towns').querySelector('.parts')]) {
      if (!box) continue;
      const bs = [...box.children].filter(b => b.tagName === 'BUTTON'), lines = new Map();
      for (const b of bs) lines.set(b.offsetTop, [...(lines.get(b.offsetTop) || []), b]);
      if (lines.size > 1) for (const l of lines.values()) if (l.length === 1) l[0].classList.add('solo');
    }
    $('towns').setAttribute('aria-label', sel ? `Towns. Zoomed in on ${sel}.` : 'Zoom to a town');
  }
  // Phillip Island coast where dogs are never allowed: Nature Parks land and no-dog beaches (from build.py).
  const NODOG_NOTE = 'Red stripes: coast where dogs are not allowed at any time (Nature Parks land and Cowes Main Beach). ' +
    'Other places are hidden while this is on. Seasonal and time-of-day bans are not included. The signs always win.';
  const NODOG_NOTE_ALL = 'Red stripes: coast where dogs are not allowed at any time (Phillip Island Nature Parks land, ' +
    'Cowes Main Beach, San Remo jetty beach, Inverloch from the caravan park to Screw Creek, and the Bunurong beaches ' +
    'from Eagles Nest to The Oaks). Other places are hidden while this is on. ' +
    'Seasonal and time-of-day bans are not included. The signs always win.';
  // nodog: null (off), 'phillip' (the island, in its parts row) or 'all' (all of Bass Coast, in the towns row)
  let nodog = null, nodogOn = false;
  const nodogLayers = {};
  function showNoDog(which) {
    if (nodog) nodogLayers[nodog].remove();
    nodog = which || null; nodogOn = !!nodog;
    if (nodog && !nodogLayers[nodog]) {
      nodogLayers[nodog] = L.layerGroup((data[nodog === 'all' ? 'nodogshire' : 'nodogcoast'] || []).flatMap(l => [
        L.polyline(l, { color: '#6d0f0f', weight: 12, opacity: .9, interactive: false, lineCap: 'round', className: 'nodog-edge' }),
        L.polyline(l, { color: 'url(#nodoghatch)', weight: 9, opacity: 1, interactive: false, lineCap: 'round', className: 'nodog-line' })]));
    }
    if (nodog) {
      nodogLayers[nodog].addTo(map);
      // red and white stripes running from top left to bottom right, drawn inside each line
      const svgEl = map.getPanes().overlayPane.querySelector('svg');
      if (svgEl && !svgEl.querySelector('#nodoghatch')) svgEl.insertAdjacentHTML('afterbegin',
        '<defs><pattern id="nodoghatch" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(-45)">' +
        '<rect width="8" height="8" fill="#ffffff"/><rect width="5" height="8" fill="#d11f1f"/></pattern></defs>');
    }
    render(); // hides the other places while the no-dog coast is on, and brings them back after
  }
  function pickTown(k, animate = true) {
    town = k;
    // Zooming keeps the no-dog coast on. Only leaving the island turns the island one off (its button is in the island's row).
    if (nodog === 'phillip' && !(k === 'phillip' || isPart(k))) showNoDog(null);
    const b = k ? AREAS.find(t => t[0] === k)[2] : edge.getBounds();
    map.fitBounds(b, { ...pad(), maxZoom: 15, animate: animate && !reduceMotion.matches });
    drawTowns();
  }
  $('towns').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-nodog')) {
      // the no-dog coast shows on the map as it is: a picked town or part of the island stays zoomed in
      const which = b.dataset.nodog;
      showNoDog(nodog === which ? null : which);
      drawTowns();
      say(nodog ? `Showing the coast where dogs are not allowed at any time, as red stripes${town ? ', around ' + townName(town) : ''}. ` +
        'Other places are hidden while this is on. Seasonal and time-of-day bans are not included. The signs always win.' : 'No-dog coastline hidden.');
      $('towns').querySelector(`[data-nodog="${which}"]`)?.focus();
      return;
    }
    if (b.dataset.town) {
      const k = b.dataset.town;
      // Tapping the picked one zooms back out: a part of the island goes back to the whole island,
      // the island (while any part is picked) or a town goes back to all of Bass Coast.
      const again = k === town || (k === 'phillip' && isPart(town));
      const to = again ? (isPart(k) ? 'phillip' : null) : k;
      pickTown(to);
      say(to ? `Zoomed in on ${townName(to)}.${to === 'phillip' && !again ? ' Parts of the island are now listed under it.' : ''} Tap it again to zoom back out.`
        : 'Showing all of Bass Coast.');
      $('towns').querySelector(`[data-town="${k}"]`)?.focus();
      return;
    }
    if (!town) {
      if (home) { pickTown(home); say(`Zoomed in on ${townName(home)}, your home map.`); }
      else say('Pick a town first, then tap Set as home map to open the app there.');
    } else if (home === town) {
      home = null; store.set('home', ''); drawTowns(); say('Home map removed. The app will open on all of Bass Coast.');
    } else {
      home = town; store.set('home', town); drawTowns(); say(`The app will now open on ${townName(town)}.`);
    }
    $('towns').querySelector('[data-home]')?.focus();
  });
  if (home) pickTown(home, false); else drawTowns();
  let townsW = $('towns').clientWidth; // the parts row depends on where the lines break
  addEventListener('resize', () => { if ($('towns').clientWidth !== townsW) { townsW = $('towns').clientWidth; drawTowns(); } });

  // ---- places
  const places = data.places.map(p => ({ ...p, r: data.rules[p.rule] }));
  const byId = Object.create(null);
  for (const p of places) byId[p.id] = p;
  const place = id => (typeof id === 'string' && Object.hasOwn(byId, id) ? byId[id] : null);
  for (const p of places) {
    p.timed = !!p.r.windows;
    if (p.geom === 'point') {
      p.layer = L.marker(p.coords[0], { keyboard: false, title: p.name, riseOnHover: true }); // the list is the keyboard route
      p.centre = L.latLng(p.coords[0]);
    } else {
      const longest = p.coords.reduce((a, b) => b.length > a.length ? b : a);
      if (p.geom === 'line') {
        p.casing = L.polyline(p.coords, { interactive: false, lineCap: 'round' });
        p.layer = L.polyline(p.coords, { lineCap: 'round' });
        p.centre = L.latLng(longest[Math.floor(longest.length / 2)]);
      } else {
        p.layer = L.polygon(p.coords);
        p.centre = L.latLngBounds(longest).getCenter();
      }
    }
    // while a spot is being picked (snake, suggestion), a tap on a place marks the spot instead of opening it
    p.layer.on('click', e => picking ? pickAt(e.latlng) : open(p));
    if (p.timed) p.chip = L.marker(p.centre, { zIndexOffset: 1000, keyboard: false }).on('click', e => picking ? pickAt(e.latlng) : open(p));
  }

  function refresh(p, t) {
    if (!p.st || t < p.from || (p.st.at && t >= p.st.at)) {
      p.st = R.status(p.r, t);
      p.from = t;
    }
  }
  const pad2 = n => String(n).padStart(2, '0');
  // Cards drop the seconds when the change is an hour or more away.
  const cd = (ms, short) => { const s = R.countdown(ms); return short && ms >= 3600e3 ? s.replace(/ \d+s$/, '') : s; };
  function countLine(p, t, short) {
    const w = R.words(p.st);
    return w.lead ? `${w.lead} ${cd(p.st.at - t, short)}` : 'No change coming';
  }
  const when = at => new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(at);
  const km = m => m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`;

  // Hooded plovers breed from August to March.
  const nesting = t => [8, 9, 10, 11, 12, 1, 2, 3].includes(R.wall(t).month);

  // ---- painting map layers (only when something changed, so keyboard focus on pins survives)
  let current = null;
  function paint(p) {
    const s = p.st.state, sel = p === current, key = `${s}|${sel}|${theme}|${isDark()}`;
    if (p.painted === key) return;
    p.painted = key;
    const c = colour[s];
    if (p.geom === 'point') {
      p.layer.setIcon(L.divIcon({
        className: `pin st-${s}${sel ? ' sel' : ''}`, iconSize: [36, 36],
        html: `${svg(KICON[p.kind])}<span class="vh">${esc(p.name)}: ${SWORD[s]}</span>`
      }));
    } else if (p.geom === 'line') {
      const w = p.kind === 'walk' ? 4 : 7;
      p.casing.setStyle({ color: colour.casing, weight: w + 5 + (sel ? 4 : 0), opacity: .95 });
      p.layer.setStyle({ color: c, weight: w + (sel ? 4 : 0), opacity: 1, dashArray: s === 'no' ? '10 10' : s === 'ask' ? '1 9' : null });
    } else {
      const big = p.kind === 'reserve';
      p.layer.setStyle({
        color: c, weight: (big ? 1.5 : p.kind === 'beach' ? 5 : 2.5) + (sel ? 3 : 0),
        fillColor: c, fillOpacity: big ? .16 : .32, opacity: .95, dashArray: s === 'no' ? '6 6' : s === 'ask' ? '1 6' : null
      });
    }
    if (p.chip) p.chip.setIcon(L.divIcon({ className: 'chipwrap', iconSize: null, html: `<span class="chip st-${s}">${svg(SICON[s])}<span></span></span>` }));
  }
  function repaintAll() {
    edge.setStyle({ color: colour['brand-2'] });
    for (const p of places) p.painted = null;
    render();
  }

  // ---- filters
  const FILTERS = [
    ['all', 'Everything', () => true],
    ['fav', 'Favourites', p => favs.has(p.id)],
    ['off', 'Off-lead now', p => p.st.state === 'off'],
    ['open', 'Dogs OK now', p => p.st.state === 'off' || p.st.state === 'on'],
    ['timed', 'Changing times', p => p.timed],
    ...['beach', 'offpark', 'walk', 'park', 'venue'].map(k => [k, KIND[k], p => p.kind === k]),
    ['easy', 'Easier access', p => p.easy],
    ['closed', 'No dogs now', p => p.st.state === 'no']
  ];
  let filter = 'all', shown = [];
  for (const [id, label] of FILTERS) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.f = id;
    b.innerHTML = `<span class="l">${esc(label)}</span> <span class="n"></span>`;
    b.setAttribute('aria-pressed', id === filter);
    b.onclick = () => {
      filter = id;
      for (const x of $('filters').children) x.setAttribute('aria-pressed', x.dataset.f === id);
      render();
      say(`${label}: ${shown.length} places`);
    };
    $('filters').append(b);
  }
  $('search').oninput = () => render();
  // fade the filter row's right edge while more filters are off screen (phones swipe the row)
  function filtersMore() { const f = $('filters'); f.classList.toggle('more', f.scrollLeft + f.clientWidth < f.scrollWidth - 4); }
  $('filters').addEventListener('scroll', filtersMore, { passive: true });
  addEventListener('resize', filtersMore); requestAnimationFrame(filtersMore);

  // ---- distance from the person, once they ask
  let here = null, me = null;
  function distanceTo(p) {
    let best = Infinity;
    for (const ring of p.coords) for (const c of (typeof ring[0] === 'number' ? [ring] : ring)) best = Math.min(best, here.distanceTo(c));
    return best;
  }
  $('locate').onclick = () => {
    $('locate').classList.add('busy');
    say('Finding where you are');
    map.locate({ setView: false, enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  };
  map.on('locationfound', e => {
    $('locate').classList.remove('busy');
    here = e.latlng;
    for (const p of places) p.dist = distanceTo(p);
    me?.remove();
    me = L.marker(here, { icon: L.divIcon({ className: 'me', iconSize: null, html: '' }), keyboard: false, interactive: false, zIndexOffset: 2000 }).addTo(map);
    fly(here.toBounds(3000), 14);
    render();
    const near = places.filter(p => p.st.state === 'off' || p.st.state === 'on').sort((a, b) => a.dist - b.dist)[0];
    say(`Found you. Places are now sorted nearest first.${near ? ` Nearest place for dogs: ${near.name}, ${km(near.dist)}.` : ''}`);
  });
  map.on('locationerror', () => {
    $('locate').classList.remove('busy');
    say('Your location is not available. Allow location for this app in your phone settings.');
    $('locerr')?.remove();
    $('summary').insertAdjacentHTML('afterend', '<p class="notice" id="locerr">Your location is not available. Allow location for this app in your phone\'s settings, then try again.</p>');
    setTimeout(() => $('locerr')?.remove(), 8000);
  });

  // ---- list
  function card(p, t) {
    const w = R.words(p.st), sep = '<span class="vh">, </span>';
    const where = [p.town || KIND1[p.kind], p.dist != null ? km(p.dist) + ' away' : ''].filter(Boolean).join(' · ');
    return `<li><button type="button" class="card st-${p.st.state}" data-id="${p.id}" data-st="${p.st.state}">` +
      `<span class="kicon">${svg(KICON[p.kind])}</span><span class="cbody">` +
      `<span class="name">${isFav(p) ? `<span class="favstar">${svg('star')}</span><span class="vh">Favourite: </span>` : ''}${esc(p.name)}</span>${sep}<span class="meta">${esc(where)}</span>${sep}` +
      `<span class="pill">${svg(SICON[p.st.state])}${w.head}</span>` +
      (p.timed && p.st.at ? `${sep}<span class="count" data-count="${p.id}" data-short>${countLine(p, t, true)}</span>` : '') +
      `</span></button></li>`;
  }

  function render() {
    const t = now();
    places.forEach(p => refresh(p, t));
    $('plover').hidden = !nesting(t);
    $('snakeseason').hidden = ![9, 10, 11, 12, 1, 2, 3, 4].includes(R.wall(t).month);
    const sh = seasonHTML(t);
    if ($('season').innerHTML !== sh) $('season').innerHTML = sh;

    const test = FILTERS.find(f => f[0] === filter)[2];
    const q = $('search').value.trim().toLowerCase();
    const match = p => !q || `${p.name} ${p.town || ''} ${KIND[p.kind]}`.toLowerCase().includes(q);
    shown = places.filter(p => test(p) && match(p));
    for (const b of $('filters').children) {
      const f = FILTERS.find(x => x[0] === b.dataset.f)[2];
      b.querySelector('.n').textContent = places.filter(p => f(p) && match(p)).length;
      const label = FILTERS.find(x => x[0] === b.dataset.f)[1];
      b.querySelector('.l').textContent = planned ? label.replace(/ now$/, ' then') : label;
    }
    filtersMore(); // counts and labels change the row's width
    const set = new Set(shown);
    for (const p of places) {
      if (!nodogOn && (set.has(p) || p === current)) { // the no-dog coastline shows on its own
        paint(p);
        p.casing?.addTo(map);
        if (p.geom !== 'point') p.layer.addTo(map);
      } else { p.casing?.remove(); p.layer.remove(); }
    }
    pinGroups();
    // Big areas underneath so beaches and pins stay tappable; the chosen place on top.
    for (const p of shown) if (p.kind === 'reserve') p.layer.bringToBack();
    for (const p of shown) if (p.geom === 'line') { p.casing.bringToFront(); p.layer.bringToFront(); }
    if (current && current.geom !== 'point') { current.casing?.bringToFront(); current.layer.bringToFront(); }
    chips();

    const near = here ? (a, b) => a.dist - b.dist : (a, b) => a.name.localeCompare(b.name);
    const rest = shown.filter(p => !isFav(p));
    const timed = rest.filter(p => p.timed).sort((a, b) => (a.st.at ?? Infinity) - (b.st.at ?? Infinity));
    const groups = [['Favourites', shown.filter(isFav).sort(near)], ['Changing times', timed]];
    for (const k of Object.keys(KIND)) groups.push([KIND[k], rest.filter(p => !p.timed && p.kind === k).sort(near)]);
    const used = groups.filter(g => g[1].length);
    const key = used.map(([title, items]) => title + ':' + items.map(p => p.id + (p.st.at ? '' : '!')).join(',')).join('|') + (here ? '|near' : '');
    if (key === listKey) {
      for (const p of shown) {
        const b = $('list').querySelector(`[data-id="${p.id}"]`);
        if (!b || b.dataset.st === p.st.state) continue;
        b.dataset.st = p.st.state;
        b.className = `card st-${p.st.state}`;
        b.querySelector('.pill').innerHTML = svg(SICON[p.st.state]) + R.words(p.st).head;
      }
    } else {
      const focusId = document.activeElement?.closest?.('#list [data-id]')?.dataset.id;
      listKey = key;
      $('list').innerHTML = used.map(([title, items]) =>
        `<li><h3>${title} <span class="vh">(${items.length} places)</span>${title === 'Favourites' ? ` <button type="button" class="link small" data-page="alerts">${svg('bell')} Alerts</button>` : ''}</h3></li>` + items.map(p => card(p, t)).join('')).join('') ||
        `<li class="empty">${svg('paw')}No places match. Try another filter or search.<br><button type="button" class="link" data-page="suggest">Suggest a place we've missed</button></li>`;
      if (focusId) $('list').querySelector(`[data-id="${focusId}"]`)?.focus({ preventScroll: true });
    }
    summarise(t);
    if (current) { $('dstatus').innerHTML = statusHTML(current, t); if ($('dtides')) $('dtides').innerHTML = tideHTML(current, t); }
    renderedDay = dayOf(t);
    tick();
  }
  let listKey = '', renderedDay = 0;
  const dayOf = t => { const w = R.wall(t); return w.year * 1e4 + w.month * 100 + w.day; };
  function summarise(t) {
    const n = s => places.filter(p => p.st.state === s).length;
    const soon = places.filter(p => p.st.at && p.st.at - t < 3 * 3600e3).length;
    const text = `${planned ? 'At ' + esc(when(t)) : 'Right now'}: <strong>${n('off')}</strong> places off-lead and <strong>${n('on')}</strong> on lead.` +
      (soon ? ` <strong>${soon}</strong> change in the next 3 hours.` : '');
    if ($('summary').innerHTML !== text) $('summary').innerHTML = text;
  }

  // Pins closer than 42 px on screen become one round count, so no pin covers another (WCAG 2.5.8).
  // Tapping the count zooms in until they separate. The chosen place always keeps its own pin.
  const groupLayer = L.layerGroup().addTo(map);
  let groupKey = '';
  function pinGroups() {
    const z = map.getZoom(), set = new Set(shown), want = [];
    for (const p of places) if (p.geom === 'point') {
      if (!nodogOn && (set.has(p) || p === current)) want.push(p); else { p.layer.remove(); p.grouped = false; }
    }
    if (current && want.includes(current)) want.unshift(...want.splice(want.indexOf(current), 1));
    const groups = [];
    for (const p of want) {
      const xy = map.project(p.centre, z);
      const g = p !== current && z < 17 && groups.find(g => !g.fixed && g.xy.distanceTo(xy) < 42);
      if (g) g.items.push(p); else groups.push({ xy, items: [p], fixed: p === current });
    }
    const key = Math.round(z * 4) + '|' + groups.map(g => g.items.map(p => p.id).join(',')).join('|');
    if (key === groupKey) return;
    groupKey = key; groupLayer.clearLayers();
    for (const g of groups) {
      const solo = g.items.length === 1;
      for (const p of g.items) { p.grouped = !solo; if (solo) p.layer.addTo(map); else p.layer.remove(); }
      if (solo) continue;
      const b = L.latLngBounds(g.items.map(p => p.centre)), n = g.items.length;
      const names = g.items.map(p => p.name).join(', ');
      L.marker(b.getCenter(), { keyboard: false, title: `${n} places: ${names}. Tap to zoom in`, zIndexOffset: 500,
        icon: L.divIcon({ className: 'pingroup', iconSize: [40, 40], html: `${n}<span class="vh"> places: ${esc(names)}. Tap to zoom in</span>` }) })
        .on('click', e => picking ? pickAt(e.latlng) : map.fitBounds(b, { ...pad(), maxZoom: Math.min(17, Math.max(z + 2, map.getBoundsZoom(b))), animate: !reduceMotion.matches }))
        .addTo(groupLayer);
    }
  }
  // Countdown chips on the map, only once zoomed in enough not to pile up.
  function chips() {
    const show = map.getZoom() >= 12.5, set = new Set(shown);
    for (const p of places) if (p.chip) {
      if (show && !nodogOn && !p.grouped && (set.has(p) || p === current)) p.chip.addTo(map); else p.chip.remove();
    }
  }
  map.on('zoomend', () => { pinGroups(); chips(); tick(); });

  const eggArt = []; // one picture of each easter-egg animal, for the end of the About page
  // ---- easter eggs (unannounced): a wombat on Foots Beach, hooded plovers on beaches known for breeding, penguins, wallabies, black swans (and more below),
  // pelicans, Cape Barren geese and eastern barred bandicoots on Churchill Island. Each group shows when the map shows 7 km across or less and it is in view; not clickable,
  // hidden from screen readers, still with reduced motion. One animation loop runs only while a group is shown.
  {
    const M = 111320, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const lineOf = id => {
      const p = places.find(q => q.id === id);
      if (!p) return null;
      if (p.geom === 'poly') { // a beach drawn as an outline: use its southern (seaward, on this coast) edge
        const r = p.coords.reduce((a, b) => b.length > a.length ? b : a), k = Math.cos(r[0][0] * Math.PI / 180);
        let bi = 0, bj = 0, bd = -1;
        for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
          const dd = (r[i][0] - r[j][0]) ** 2 + ((r[i][1] - r[j][1]) * k) ** 2;
          if (dd > bd) { bd = dd; bi = i; bj = j; }
        }
        const A = r.slice(bi, bj + 1), B = r.slice(bj).concat(r.slice(0, bi + 1)), mean = s => s.reduce((t, c) => t + c[0], 0) / s.length;
        return (mean(A) < mean(B) ? A : B).map(c => L.latLng(c[0], c[1]));
      }
      if (p.geom !== 'line') return null;
      const segs = Array.isArray(p.coords[0][0]) ? p.coords : [p.coords];
      return segs.reduce((a, b) => b.length > a.length ? b : a).map(c => L.latLng(c[0], c[1]));
    };
    // a walkable line: at(d, off) = the point d metres along it, moved off metres sideways
    const path = pts => {
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i - 1].distanceTo(pts[i]));
      const len = cum[cum.length - 1];
      return { len, box: L.latLngBounds(pts), at(d, off = 0) {
        d = clamp(d, 0, len);
        let i = 1;
        while (i < cum.length - 1 && cum[i] < d) i++;
        const a = pts[i - 1], b = pts[i], f = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1), k = Math.cos(a.lat * Math.PI / 180);
        const ex = (b.lng - a.lng) * M * k, ny = (b.lat - a.lat) * M, n = Math.hypot(ex, ny) || 1;
        return { ll: L.latLng(a.lat + (b.lat - a.lat) * f + off * ex / n / M, a.lng + (b.lng - a.lng) * f - off * ny / n / (M * k)), east: ex / n };
      } };
    };
    const mk = (cls, size, anchor, html) => {
      const kind = cls.split(' ')[0];
      if (!['gum', 'swimmer', 'sealswim'].includes(kind) && !eggArt.some(e => e.kind === kind))
        eggArt.push({ kind, w: size[0], h: size[1], svg: `<svg viewBox="0 0 ${size[0]} ${size[1]}" aria-hidden="true" focusable="false">${html}</svg>` });
      return mkMarker(cls, size, anchor, html);
    };
    const mkMarker = (cls, size, anchor, html) => L.marker([0, 0], { interactive: false, keyboard: false, zIndexOffset: -100,
      icon: L.divIcon({ className: 'critter ' + cls, iconSize: size, iconAnchor: anchor, html: `<svg viewBox="0 0 ${size[0]} ${size[1]}" aria-hidden="true" focusable="false">${html}</svg>` }) });
    const cls = (m, c) => { const el = m.getElement(); if (el) for (const k in c) el.classList.toggle(k, c[k]); };
    const groups = [];
    // Seasons (Melbourne date, read once a minute): the same dates each year, so what shows follows the real calendar.
    const melbDay = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', hourCycle: 'h23' });
    let calAt = 0, cal = null;
    const today = () => {
      const t = Date.now();
      if (!cal || Math.abs(t - calAt) > 60000) {
        const p = Object.fromEntries(melbDay.formatToParts(new Date(t)).map(x => [x.type, x.value]));
        cal = { m: +p.month, d: +p.day, wd: p.weekday, h: +p.hour, md: +p.month * 100 + +p.day }; calAt = t;
      }
      return cal;
    };
    const inSeason = (a, b) => { const x = today().md; return a <= b ? x >= a && x <= b : x >= a || x <= b; }; // a, b as month*100+day
    // MotoGP at Phillip Island: the third weekend of October (Friday to Sunday)
    const isGP = () => { const c = today(); return c.m === 10 && ((c.wd === 'Fri' && c.d >= 15 && c.d <= 21) || (c.wd === 'Sat' && c.d >= 16 && c.d <= 22) || (c.wd === 'Sun' && c.d >= 17 && c.d <= 23)); };

    // Wombat: plods the length of Foots Beach, turns at each end, stops to sniff.
    const foots = lineOf('p3');
    if (foots) {
      const P = path(foots), m = mk('wombat', [30, 20], [15, 17],
        '<ellipse cx="14" cy="18.6" rx="11" ry="1.4" fill="#000" opacity=".25"/>' +
        '<rect class="wl a" x="6" y="12" width="3.4" height="6" rx="1.5" fill="#3b312a"/><rect class="wl b" x="19" y="12" width="3.4" height="6" rx="1.5" fill="#3b312a"/>' +
        '<g class="wbody"><path d="M3 11C2.5 5.5 7.5 3 13 3.2C17.5 3.4 20.5 4.6 22 7L22.5 12C20 14.5 14 14.6 9 14.5C5.5 14.4 3.2 13.5 3 11Z" fill="#6e6053"/>' +
        '<path d="M5 7.5C7 5 10 4.3 13 4.3" fill="none" stroke="#9a8b7d" stroke-width="1" opacity=".5" stroke-linecap="round"/>' +
        '<path d="M20 4.6C19.6 2.6 21 2 21.8 3.8Z" fill="#5a4b40"/>' +
        '<path d="M19 5C21.5 3.4 25.5 4 27 6.6C28.2 8.6 28.2 11 26.5 12C24.5 13.2 21 12.8 19.6 11.5C18 10 17.8 6.2 19 5Z" fill="#7b6c5f"/>' +
        '<ellipse cx="27.6" cy="8.8" rx="1.3" ry="1.7" fill="#201a17"/><circle cx="24.6" cy="7.3" r=".6" fill="#0d0a09"/></g>' +
        '<rect class="wl b" x="8" y="12" width="3.4" height="6" rx="1.5" fill="#4f4238"/><rect class="wl a" x="21" y="12" width="3.4" height="6" rx="1.5" fill="#4f4238"/>');
      let d = P.len * 0.4, dir = 1, pause = 0;
      groups.push({ box: P.box, ms: [m], step(dt) {
        if (pause > 0) pause -= dt;
        else if (dt) {
          d += dir * 8 * dt;
          if (dir > 0 ? d >= P.len : d <= 0) { d = clamp(d, 0, P.len); dir = -dir; pause = 2; }
          else if (Math.random() < dt / 12) pause = rnd(1.5, 3.5);
        }
        const p = P.at(d);
        m.setLatLng(p.ll);
        cls(m, { w: dir * p.east < 0, still: pause > 0 || !dt });
      } });
    }

    // Hooded plovers: run-stop-peck. A burst of running (legs a blur, body level), a dead stop standing upright,
    // a quick forward peck or two, then off in a new direction. Runs follow the wave wash up and down the beach.
    const PLOVER = '<ellipse cx="8" cy="13.2" rx="4.5" ry=".8" fill="#000" opacity=".2"/>' +
      '<path class="pleg" d="M7 9.5L6.3 13M9 9.5L9.6 13" stroke="#e8774a" stroke-width=".9" stroke-linecap="round"/>' +
      '<g class="pbody"><path d="M2.4 7.6L.6 6.8L2.6 8.6Z" fill="#8f7f69"/><ellipse cx="8" cy="7.6" rx="5.6" ry="2.9" fill="#fbfbf8"/>' +
      '<path d="M2.4 7.6C3 5.2 6 4.6 9 4.9C10.8 5.1 12 5.8 12.6 6.6C10 7.4 6 7.8 2.4 7.6Z" fill="#c2b196"/>' +
      '<path d="M11 5.3C11.6 6.4 12.6 6.8 13.6 6.2" stroke="#fff" stroke-width="1.1" fill="none"/><circle cx="12.6" cy="4.2" r="2.3" fill="#121212"/>' +
      '<path d="M14.5 3.7L16.4 4.3L14.5 4.9Z" fill="#d9432f"/><path d="M15.7 4.1L16.4 4.3L15.7 4.5Z" fill="#111"/>' +
      '<circle cx="13.3" cy="3.7" r=".75" fill="#e05a3c"/><circle cx="13.3" cy="3.7" r=".35" fill="#000"/></g>';
    for (const id of ['p19', 'p36', 'p38', 'p41']) { // Surf Beach (Phillip Island), Kilcunda East, Williamsons, Wreck Bay
      const pts = lineOf(id);
      if (!pts) continue;
      const P = path(pts), span = Math.min(35, P.len / 3);
      let c = P.len * rnd(0.3, 0.7), cdir = Math.random() < 0.5 ? -1 : 1, wave = rnd(0, 7);
      const birds = Array.from({ length: 5 }, () => ({ m: mk('plover', [16, 14], [8, 13], PLOVER),
        d: rnd(-span, span), o: rnd(-4, 4), vd: 0, vo: 0, t: rnd(0, 1.5), s: 'stand', face: 1 }));
      groups.push({ box: P.box, ms: birds.map(b => b.m), step(dt) {
        c += cdir * 0.3 * dt; // the group drifts slowly along the beach
        if (c < span || c > P.len - span) { cdir = -cdir; c = clamp(c, span, P.len - span); }
        wave += dt;
        const wash = Math.sin(wave * Math.PI * 2 / 7) * 5; // the waterline moves in and out on a 7 s swell
        for (const b of birds) {
          b.t -= dt;
          if (b.t <= 0 && dt) {
            if (b.s === 'run') { b.s = 'stand'; b.t = rnd(0.5, 1.8); }
            else if (b.s === 'stand' && Math.random() < 0.6) { b.s = 'peck'; b.t = 0.28; }
            else if (b.s === 'peck' && Math.random() < 0.35) { b.s = 'stand'; b.t = 0.2; } // sometimes a second peck
            else {
              b.s = 'run'; b.t = rnd(0.3, 1.1);
              let dirAlong = Math.random() < 0.5 ? -1 : 1;
              if (b.d > span) dirAlong = -1; else if (b.d < -span) dirAlong = 1;
              b.vd = dirAlong * rnd(4, 8);
              b.vo = clamp((wash + rnd(-1.5, 1.5) - b.o) / b.t, -3, 3);
              b.face = dirAlong;
            }
          }
          if (b.s === 'run') { b.d += b.vd * dt; b.o = clamp(b.o + b.vo * dt, -8, 8); }
          const p = P.at(c + b.d, b.o);
          b.m.setLatLng(p.ll);
          cls(b.m, { w: b.face * p.east < 0, still: b.s !== 'run' || !dt, peck: b.s === 'peck' });
        }
      } });
      { // in summer, little fluffball chicks run after the adults
        const CHICK = '<ellipse cx="4.5" cy="7.4" rx="3" ry=".5" fill="#000" opacity=".2"/><path class="pleg" d="M3.6 5.6L3.2 7.4M5.4 5.6L5.8 7.4" stroke="#8a7a66" stroke-width=".5" stroke-linecap="round"/>' +
          '<circle cx="4.3" cy="4.2" r="2.9" fill="#d9ccb0"/><path d="M2.4 3.4C3.4 2.4 5.2 2.4 6 3.2" stroke="#a89678" stroke-width=".6" fill="none"/><circle cx="6.2" cy="3.4" r=".4" fill="#111"/><path d="M7 3.8L7.9 4L7 4.2Z" fill="#555"/>';
        const pg = groups[groups.length - 1], ps = pg.step, chicks = [0, 1, 2].map(i => ({ m: mk('plochick', [9, 8], [4.5, 7], CHICK), p: birds[i], i }));
        pg.ms.push(...chicks.map(q => q.m));
        pg.step = function (dt) {
          ps.call(this, dt);
          const on = inSeason(1201, 228);
          for (const q of chicks) {
            cls(q.m, { gone: !on });
            if (!on) continue;
            const b = q.p, p = P.at(c + b.d - b.face * (3 + q.i * 1.7), b.o + (q.i % 2 ? 0.9 : -0.9));
            q.m.setLatLng(p.ll);
            cls(q.m, { w: b.face * p.east < 0, still: b.s !== 'run' || !dt });
          }
        };
      }
    }

    // Eastern barred bandicoots on Churchill Island: short bounding gallops, then stop to dig with the snout.
    const parks = places.find(p => p.id === 'p94'), CI = [-38.501, 145.3395];
    const ring = parks && parks.coords.filter(r => Array.isArray(r) && Array.isArray(r[0]) && (() => {
      const la = r.map(q => q[0]), ln = r.map(q => q[1]);
      return Math.min(...la) < CI[0] && Math.max(...la) > CI[0] && Math.min(...ln) < CI[1] && Math.max(...ln) > CI[1];
    })()).sort((a, b) => a.length - b.length)[0];
    if (ring) {
      const inside = (y, x) => {
        let r = false;
        for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          const [yi, xi] = ring[i], [yj, xj] = ring[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
        }
        return r;
      };
      const box = L.latLngBounds(ring), k = Math.cos(CI[0] * Math.PI / 180);
      const spot = () => { for (let n = 0; n < 50; n++) { const y = rnd(box.getSouth(), box.getNorth()), x = rnd(box.getWest(), box.getEast()); if (inside(y, x)) return [y, x]; } return CI; };
      const BANDICOOT = '<ellipse cx="13" cy="15" rx="9" ry="1.2" fill="#000" opacity=".22"/><g class="bb">' +
        '<rect x="6" y="10" width="2.4" height="5" rx="1" fill="#5c4d41"/><rect x="16" y="10.5" width="2" height="4.5" rx="1" fill="#5c4d41"/>' +
        '<path d="M4 9C2 9.5 1 11 .5 12.5" stroke="#6b5a4c" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M4 9.5C3.5 5.5 7 3.5 12 3.8C16 4 19 5.5 20.5 8C19 11 15 12 11 12C7 12 4.5 11.5 4 9.5Z" fill="#8a7866"/>' +
        '<path d="M5.5 6.5l1.2 3.5M7.6 5.4l1.2 4M9.8 4.9l1 3.8" stroke="#e6dccd" stroke-width=".9" opacity=".85" stroke-linecap="round"/>' +
        '<path d="M18 5.5C20 4.5 22 5.5 23.5 7L25.8 8.6L23.2 9.4C21.5 10 19 9.8 18 8.6Z" fill="#94826f"/>' +
        '<path d="M19.2 5.2C18.8 2.6 20.4 2 21 4.6Z" fill="#7a6858"/><path d="M19.6 4.8C19.4 3.3 20.2 3 20.5 4.5Z" fill="#c49a8a"/>' +
        '<circle cx="25.6" cy="8.6" r=".6" fill="#2a201b"/><circle cx="21.4" cy="6.6" r=".6" fill="#0d0a09"/>' +
        '<rect x="8" y="10" width="3" height="5" rx="1.2" fill="#6e5d4f"/><rect x="17.5" y="10.5" width="2.2" height="4.5" rx="1" fill="#6e5d4f"/></g>';
      const bans = Array.from({ length: 3 }, () => { const [y, x] = spot(); return { m: mk('bandicoot', [26, 16], [13, 15], BANDICOOT), y, x, vy: 0, vx: 0, t: rnd(0, 2), s: 'dig', face: 1 }; });
      groups.push({ box, ms: bans.map(b => b.m), step(dt) {
        for (const b of bans) {
          b.t -= dt;
          if (b.t <= 0 && dt) {
            if (b.s === 'hop') { b.s = Math.random() < 0.7 ? 'dig' : 'sit'; b.t = b.s === 'dig' ? rnd(1.5, 4) : rnd(0.8, 2); }
            else {
              b.t = 0.5;
              for (let n = 0; n < 12; n++) {
                const a = rnd(0, Math.PI * 2), r = rnd(5, 25), y = b.y + r * Math.sin(a) / M, x = b.x + r * Math.cos(a) / (M * k);
                if (inside(y, x)) { b.s = 'hop'; b.t = r / 6; b.vy = (y - b.y) / b.t; b.vx = (x - b.x) / b.t; b.face = x < b.x ? -1 : 1; break; }
              }
            }
          }
          if (b.s === 'hop') { b.y += b.vy * dt; b.x += b.vx * dt; }
          b.m.setLatLng([b.y, b.x]);
          cls(b.m, { w: b.face < 0, still: b.s !== 'hop' || !dt, dig: b.s === 'dig' && !!dt });
        }
      } });
    }

    // The Penguin Parade, on time: the raft gathers offshore from 45 minutes before sunset, penguins come ashore
    // from 10 minutes after sunset for about an hour and a half, and the viewing area's low lights are on meanwhile.
    const parade = () => {
      const t = Date.now(), day = Math.round((t - Date.UTC(2000, 0, 1, 12)) / 864e5), m = (t - sunTimes(day)[1]) / 60000;
      return { raft: m >= -45 && m <= 100, land: m >= 10 && m <= 100, lights: m >= 0 && m <= 110 };
    };
    // Little penguins at Summerland Beach: a group surfaces in the wash, hesitates, then waddles up to the dunes
    // in stops and starts, bunching up whenever they stop. Then the next group lands.
    {
      const P = a => path(a.map(c => L.latLng(c[0], c[1])));
      const shore = P([[-38.51165, 145.1502], [-38.51131, 145.15078], [-38.51104, 145.15107], [-38.5107, 145.15164], [-38.51048, 145.15223], [-38.51028, 145.15318]]);
      const dune = P([[-38.51097, 145.14985], [-38.51043, 145.15037], [-38.51011, 145.15078], [-38.50954, 145.15215], [-38.50921, 145.1539]]);
      const PENGUIN = '<ellipse cx="6" cy="15.3" rx="4" ry=".8" fill="#000" opacity=".25"/><g class="pg">' +
        '<path d="M3.4 14.7L5 15.1M7 15.1L8.6 14.7" stroke="#e7a7a0" stroke-width="1.1" stroke-linecap="round"/>' +
        '<path d="M6 2.5C8.2 2.5 9.3 4.5 9.3 7C9.3 10.5 8.8 13.6 6.2 14.6C3.6 14.6 2.6 11 2.8 7.5C3 4.5 4 2.5 6 2.5Z" fill="#435a78"/>' +
        '<path d="M7.2 5.5C9 6.5 9.2 9 8.9 11.3C8.5 13.4 7.6 14.4 6.4 14.5C6.8 11.5 6.8 8 7.2 5.5Z" fill="#f4f4f0"/>' +
        '<path d="M4 7.5C2.8 9 2.4 10.6 2.6 12" stroke="#34465f" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
        '<path d="M8.6 3.6L10.8 4.2L8.7 4.8Z" fill="#222"/><circle cx="7.6" cy="3.7" r=".45" fill="#ddd"/><circle cx="7.6" cy="3.7" r=".22" fill="#111"/></g>';
      const pens = Array.from({ length: 6 }, () => ({ m: mk('penguin', [12, 16], [6, 15], PENGUIN), f: 0, lag: 0, face: 1, on: false }));
      const LIGHT = '<circle class="lg" cx="4" cy="3" r="3.4" fill="#ffcf7a"/><path d="M4 10V3.6" stroke="#5d6a70" stroke-width="1.2"/><rect x="2.6" y="2" width="2.8" height="1.8" rx=".5" class="lh" fill="#8d969b"/>';
      const lamps = [0.15, 0.35, 0.55, 0.75, 0.92].map(f => { const m = mk('paradelight', [8, 10], [4, 10], LIGHT); m.setLatLng(dune.at(f * dune.len, -6).ll); return m; });
      let s = parade().land ? 'halt' : 'gap', t = rnd(1, 3), U = rnd(0.2, 0.5), pr = parade(), prT = 0;
      const land = () => {
        const f0 = rnd(0.1, 0.9), n = 3 + Math.floor(Math.random() * 4);
        pens.forEach((p, i) => { p.on = i < n; p.f = clamp(f0 + rnd(-0.04, 0.04), 0, 1); p.lag = rnd(0, 0.08); p.face = Math.random() < 0.5 ? 1 : -1; });
      };
      land();
      groups.push({ box: shore.box.extend(dune.box), ms: pens.map(p => p.m).concat(lamps), step(dt) {
        t -= dt; prT -= dt;
        if (prT <= 0 || !dt) { pr = parade(); prT = 5; lamps.forEach(m => cls(m, { lit: pr.lights, still: true })); }
        if (t <= 0 && dt) {
          if (s === 'gap') { if (pr.land) { s = 'land'; t = rnd(2, 5); U = 0; land(); } else t = 10; }
          else if (s === 'land' || s === 'halt') { s = 'walk'; t = rnd(1.5, 4); }
          else { s = 'halt'; t = rnd(1, 3); }
        }
        if (s === 'walk') {
          U += dt * 1.6 / 80; // about 1.6 m a second up an 80 m beach
          if (U >= 1.1) { s = 'gap'; t = rnd(4, 9); }
        }
        if (s === 'land') U = clamp(U + (Math.random() - 0.5) * dt * 0.03, 0, 0.05); // jostling in the wash
        if (s === 'halt') pens.forEach(p => p.lag *= 1 - dt * 0.6); // bunch up when they stop
        for (const p of pens) {
          const u = clamp(U - p.lag, 0, 1), a = shore.at(p.f * shore.len).ll, b = dune.at(p.f * dune.len).ll;
          p.m.setLatLng([a.lat + (b.lat - a.lat) * u, a.lng + (b.lng - a.lng) * u]);
          cls(p.m, { w: p.face < 0, still: s !== 'walk' || !dt, gone: !p.on || s === 'gap' || U - p.lag >= 1 });
        }
      } });
    }

    // Two Australian pelicans loafing by the San Remo feeding spot in front of the co-op: mostly standing,
    // the odd shuffle or turn, preening, and now and then a big pouch stretch.
    {
      const FEED = [-38.5208, 145.3646], k = Math.cos(FEED[0] * Math.PI / 180);
      const PELICAN = '<ellipse cx="11" cy="21" rx="7" ry="1.1" fill="#000" opacity=".22"/><g class="pe">' +
        '<path d="M9 15.5L8.5 20.8M12 15.5L12.5 20.8" stroke="#8d949a" stroke-width="1.2" stroke-linecap="round"/>' +
        '<path d="M2 11C1.5 7.5 5 5.5 10 6C13.5 6.4 15 8.5 14.5 11.5C14 14.5 11 16 7.5 15.8C4.5 15.6 2.3 14 2 11Z" fill="#f6f6f2"/>' +
        '<path d="M2 10.5C2.6 8 5.5 6.8 9 7.3C10 9.5 8 11.5 4.5 12.5C3 12.4 2.2 11.8 2 10.5Z" fill="#1d1d1d"/><path d="M.8 10.8L2.4 10.2L2.6 12Z" fill="#f6f6f2"/>' +
        '<g class="ph"><path d="M12.5 8C13 5 13 3 14.5 2C16 1.2 17.4 2 17.2 3.4C17 4.3 15.8 4.6 15.2 5.6C14.6 7 14.8 8.6 14 10Z" fill="#f6f6f2"/>' +
        '<path d="M16.6 2.6L23.5 5.2L23.6 5.8L16.8 4.2Z" fill="#efc59a"/><path class="pouch" d="M16.8 4.2L23.6 5.8C21 6.6 18.5 6.2 16.8 4.9Z" fill="#f2ad80"/>' +
        '<circle cx="16" cy="2.9" r=".55" fill="#111"/></g></g>';
      const pels = [[-2, -1, 1], [3, 1.5, -1]].map(([e, n, face]) => {
        const hy = FEED[0] + n / M, hx = FEED[1] + e / (M * k);
        return { m: mk('pelican', [24, 22], [11, 21], PELICAN), hy, hx, y: hy, x: hx, vy: 0, vx: 0, s: 'stand', t: rnd(1, 5), face };
      });
      groups.push({ box: L.latLngBounds(pels.map(b => [b.hy, b.hx])).pad(0.5), ms: pels.map(b => b.m), step(dt) {
        for (const b of pels) {
          b.t -= dt;
          if (b.t <= 0 && dt) {
            const r = Math.random();
            if (b.s !== 'stand') { b.s = 'stand'; b.t = rnd(2, 8); }
            else if (r < 0.3) { b.s = 'turn'; b.face = -b.face; b.t = 0.5; }
            else if (r < 0.55) {
              const y = b.hy + rnd(-3, 3) / M, x = b.hx + rnd(-3, 3) / (M * k);
              b.s = 'step'; b.t = rnd(1, 2); b.vy = (y - b.y) / b.t; b.vx = (x - b.x) / b.t; if (x !== b.x) b.face = x < b.x ? -1 : 1;
            }
            else if (r < 0.8) { b.s = 'preen'; b.t = rnd(1.5, 4); }
            else { b.s = 'gape'; b.t = rnd(0.8, 1.6); }
          }
          if (b.s === 'step') { b.y += b.vy * dt; b.x += b.vx * dt; }
          b.m.setLatLng([b.y, b.x]);
          cls(b.m, { w: b.face < 0, still: b.s !== 'step' || !dt, preen: b.s === 'preen', gape: b.s === 'gape' });
        }
      } });
    }

    // Pelican feeding at the San Remo co-op, every day at noon for half an hour: a fisherman comes out with a bucket
    // and throws fish, and more pelicans come in off the water to crowd round him, gaping for a catch.
    {
      const FEED = [-38.5208, 145.3646], COOP = [-38.52101, 145.36465], k = Math.cos(FEED[0] * Math.PI / 180);
      const fmt = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' });
      let at = -1e9, base = 0;
      const clockMin = () => { // minutes past midnight, Melbourne time
        const t = Date.now();
        if (Math.abs(t - at) > 5000) { const p = Object.fromEntries(fmt.formatToParts(new Date(t)).map(x => [x.type, x.value])); base = +p.hour * 60 + +p.minute + +p.second / 60; at = t; }
        return base + (t - at) / 60000;
      };
      const PEL = '<ellipse cx="11" cy="21" rx="7" ry="1.1" fill="#000" opacity=".22"/><g class="pe">' +
        '<path d="M9 15.5L8.5 20.8M12 15.5L12.5 20.8" stroke="#8d949a" stroke-width="1.2" stroke-linecap="round"/>' +
        '<path d="M2 11C1.5 7.5 5 5.5 10 6C13.5 6.4 15 8.5 14.5 11.5C14 14.5 11 16 7.5 15.8C4.5 15.6 2.3 14 2 11Z" fill="#f6f6f2"/>' +
        '<path d="M2 10.5C2.6 8 5.5 6.8 9 7.3C10 9.5 8 11.5 4.5 12.5C3 12.4 2.2 11.8 2 10.5Z" fill="#1d1d1d"/><path d="M.8 10.8L2.4 10.2L2.6 12Z" fill="#f6f6f2"/>' +
        '<g class="ph"><path d="M12.5 8C13 5 13 3 14.5 2C16 1.2 17.4 2 17.2 3.4C17 4.3 15.8 4.6 15.2 5.6C14.6 7 14.8 8.6 14 10Z" fill="#f6f6f2"/>' +
        '<path d="M16.6 2.6L23.5 5.2L23.6 5.8L16.8 4.2Z" fill="#efc59a"/><path class="pouch" d="M16.8 4.2L23.6 5.8C21 6.6 18.5 6.2 16.8 4.9Z" fill="#f2ad80"/>' +
        '<circle cx="16" cy="2.9" r=".55" fill="#111"/></g></g>';
      const FISHER = '<ellipse cx="7" cy="23.2" rx="4" ry=".8" fill="#000" opacity=".22"/>' +
        '<path d="M5.8 15.5L5.4 22.6M8.2 15.5L8.6 22.6" stroke="#f2b705" stroke-width="1.8" stroke-linecap="round"/><path d="M4.4 22.8H6.4M7.8 22.8H9.8" stroke="#1d1d1d" stroke-width="1.2" stroke-linecap="round"/>' +
        '<rect x="4.4" y="8" width="5.2" height="8.4" rx="1.4" fill="#f2b705"/><path d="M5.6 8.2H8.4V10.6H5.6Z" fill="#2c4a6e"/>' +
        '<path d="M4.4 9.6L3.3 13" stroke="#f2b705" stroke-width="1.1" stroke-linecap="round"/><path d="M2.2 13.2H4.6L4.2 16.2H2.6Z" fill="#c9ccd0"/>' +
        '<circle cx="7" cy="5.6" r="2" fill="#e8b58f"/><path d="M4.9 5C5 3.4 6 2.8 7.2 2.8C8.4 2.8 9.2 3.6 9.2 4.8L10.6 5.1L9.2 5.4H4.9Z" fill="#1f3b5a"/>' +
        '<g class="farm"><path d="M9.4 9.6L11.6 12.2" stroke="#f2b705" stroke-width="1.2" stroke-linecap="round"/><circle cx="11.7" cy="12.3" r=".6" fill="#e8b58f"/></g>' +
        '<ellipse class="fsh" cx="12.2" cy="11.8" rx="1.3" ry=".45" fill="#c7d3dc"/>';
      const man = mk('fisher', [14, 24], [7, 23], FISHER);
      const SLOTS = [[-5, 3], [-3, 5], [0, 6.5], [3, 5], [5, 3], [6.5, 0.5]];
      const crowd = SLOTS.map(([e, n], i) => ({ m: mk('pelican', [24, 22], [11, 21], PEL), sy: FEED[0] + n / M, sx: FEED[1] + e / (M * k),
        oy: FEED[0] + (40 + i * 4) / M, ox: FEED[1] + (i - 2.5) * 7 / (M * k), y: 0, x: 0, s: 'away', t: 0, g: 0, face: e < 0 ? 1 : -1 }));
      const toward = (b, ty, tx, v, dt) => {
        const dn = (ty - b.y) * M, de = (tx - b.x) * M * k, d = Math.hypot(dn, de);
        if (d < 0.4) return true;
        const st = Math.min(d, v * dt); b.y += dn / d * st / M; b.x += de / d * st / (M * k); if (Math.abs(de) > 0.1) b.face = de < 0 ? -1 : 1;
        return false;
      };
      groups.push({ box: L.latLngBounds([FEED, COOP]).pad(1), ms: [man, ...crowd.map(b => b.m)], step(dt) {
        const mm = clockMin(), present = mm >= 715 && mm < 755, feeding = mm >= 720 && mm < 750;
        // the fisherman walks out from the co-op at 11:58 and back at 12:30
        const manOn = mm >= 718 && mm < 751, f = mm < 719 ? mm - 718 : mm >= 750 ? 751 - mm : 1;
        man.setLatLng([COOP[0] + (FEED[0] - 2 / M - COOP[0]) * clamp(f, 0, 1), COOP[1] + (FEED[1] - COOP[1]) * clamp(f, 0, 1)]);
        cls(man, { gone: !manOn, still: !dt || f >= 1, throw: feeding && !!dt, w: false });
        for (const b of crowd) {
          if (present && b.s === 'away') { b.s = 'arrive'; b.y = b.oy; b.x = b.ox; b.t = rnd(0, 90); }
          if (!present && (b.s === 'arrive' || b.s === 'crowd')) b.s = 'leave';
          if (!dt && present) { b.s = 'crowd'; b.y = b.sy; b.x = b.sx; }
          let moving = false;
          if (b.s === 'arrive') { if (b.t > 0) b.t -= dt; else { moving = true; if (toward(b, b.sy, b.sx, 1.3, dt)) b.s = 'crowd'; } }
          else if (b.s === 'leave') { moving = true; if (toward(b, b.oy, b.ox, 1.3, dt)) b.s = 'away'; }
          else if (b.s === 'crowd') { b.face = b.x < FEED[1] ? 1 : -1; b.g -= dt; if (feeding && b.g <= 0 && Math.random() < dt * 0.5) b.g = rnd(0.6, 1.4); }
          if (b.s !== 'away') b.m.setLatLng([b.y, b.x]);
          cls(b.m, { gone: b.s === 'away' || (b.s === 'arrive' && b.t > 0), still: !moving || !dt, gape: b.s === 'crowd' && b.g > 0, w: b.face < 0 });
        }
      } });
    }

    // A pair of Cape Barren geese on the grass at Coghlan Rd and Ellen Rd, Cowes: grazing in slow steps with
    // heads down, heads up to look around, a walk to stay by each other, and the odd honk (the other looks up).
    {
      const HOME = [-38.45345, 145.25787], k = Math.cos(HOME[0] * Math.PI / 180);
      const GOOSE = '<ellipse cx="10" cy="19.2" rx="6.5" ry="1" fill="#000" opacity=".22"/><g class="gs">' +
        '<path d="M8.5 14L8 18.6M11.5 14L12 18.6" stroke="#e59aa0" stroke-width="1.2" stroke-linecap="round"/>' +
        '<path d="M6.8 18.8H8.6M10.9 18.8H12.8" stroke="#111" stroke-width="1.2" stroke-linecap="round"/>' +
        '<path d="M1.5 10C1.5 6.8 5 5.2 9.5 5.5C13.5 5.8 15.5 8 15 10.8C14.5 13.6 11.5 14.8 8 14.6C4.5 14.4 1.6 12.8 1.5 10Z" fill="#9b9d97"/>' +
        '<path d="M3 9.5C4.5 7.5 8 7 11 7.8" stroke="#6f716b" stroke-width=".8" fill="none"/><path d="M.8 9.8L2 9.2L2.2 11Z" fill="#2b2b2b"/>' +
        '<g fill="#3e403c"><circle cx="5" cy="9.6" r=".6"/><circle cx="7.2" cy="9" r=".6"/><circle cx="9.3" cy="9.4" r=".6"/><circle cx="6.2" cy="11" r=".55"/></g>' +
        '<g class="gh"><path d="M12.8 7.5C13.6 5 14 3.2 15.2 2.4C16.4 1.7 17.8 2.3 17.7 3.6C17.6 4.5 16.6 4.8 16.1 5.8C15.6 7 15.8 8.6 15 10Z" fill="#a3a59f"/>' +
        '<path d="M14.8 2.3C15.6 1.7 16.8 1.8 17.3 2.5C16.5 2.6 15.6 2.7 14.8 2.3Z" fill="#e8e8e2"/>' +
        '<path d="M17.3 2.7L18.8 3.2L18.9 4L17.4 4.2Z" fill="#c6d83a"/><path d="M18.8 3.2L19.8 3.5L19.8 3.9L18.9 4Z" fill="#111"/>' +
        '<circle cx="16.4" cy="3.1" r=".45" fill="#2a1d1a"/></g></g>';
      const geese = [1, -1].map(face => ({ m: mk('goose', [22, 20], [10, 19], GOOSE), y: HOME[0] + rnd(-2, 2) / M, x: HOME[1] + face * 2 / (M * k),
        vy: 0, vx: 0, s: 'graze', t: rnd(1, 4), face }));
      groups.push({ box: L.latLngBounds([HOME]).pad(0.5).extend([[HOME[0] - 1e-4, HOME[1] - 1e-4], [HOME[0] + 1e-4, HOME[1] + 1e-4]]), ms: geese.map(b => b.m), step(dt) {
        geese.forEach((b, i) => {
          const o = geese[1 - i];
          b.t -= dt;
          if (b.t <= 0 && dt) {
            const r = Math.random();
            if (b.s !== 'graze') { b.s = 'graze'; b.t = rnd(3, 8); }
            else if (r < 0.45) { // walk on to a spot between its partner and home
              const y = (o.y + HOME[0]) / 2 + rnd(-3, 3) / M, x = (o.x + HOME[1]) / 2 + rnd(-3, 3) / (M * k);
              b.s = 'walk'; b.t = rnd(1.5, 3); b.vy = (y - b.y) / b.t; b.vx = (x - b.x) / b.t; b.face = x < b.x ? -1 : 1;
            }
            else if (r < 0.85) { b.s = 'alert'; b.t = rnd(1, 3); }
            else { b.s = 'honk'; b.t = 0.9; if (o.s === 'graze') { o.s = 'alert'; o.t = 1.4; } }
          }
          if (b.s === 'walk') { b.y += b.vy * dt; b.x += b.vx * dt; }
          if (b.s === 'graze') { // cropping grass, edging forward
            b.x += b.face * 0.12 * dt / (M * k);
            if (Math.abs(b.x - HOME[1]) * M * k > 7) b.face = b.x > HOME[1] ? -1 : 1;
          }
          b.m.setLatLng([b.y, b.x]);
          cls(b.m, { w: b.face < 0, still: b.s !== 'walk' || !dt, graze: b.s === 'graze', honk: b.s === 'honk' });
        });
      } });
      { // winter and spring: goslings trail one of the pair
        const GOSL = '<ellipse cx="4.5" cy="8.4" rx="3.2" ry=".5" fill="#000" opacity=".2"/><path d="M3.4 6.4L3.2 8.2M5.6 6.4L5.8 8.2" stroke="#6b6b5a" stroke-width=".5" stroke-linecap="round"/>' +
          '<ellipse cx="4.2" cy="5.4" rx="2.9" ry="2.2" fill="#c9c6a8"/><path d="M2.4 4.4C3.4 3.6 5 3.6 5.8 4.4" stroke="#8d8a70" stroke-width=".6" fill="none"/>' +
          '<circle cx="6.4" cy="3.3" r="1.3" fill="#d6d2b2"/><circle cx="6.8" cy="3.1" r=".3" fill="#111"/><path d="M7.5 3.5L8.5 3.7L7.5 4Z" fill="#3b3b30"/>';
        const pg = groups[groups.length - 1], ps = pg.step, gos = [0, 1, 2].map(i => ({ m: mk('gosling', [9, 9], [4.5, 8], GOSL), i, y: HOME[0], x: HOME[1] }));
        pg.ms.push(...gos.map(q => q.m));
        pg.step = function (dt) {
          ps.call(this, dt);
          const on = inSeason(601, 1130), lead = geese[0];
          for (const q of gos) {
            cls(q.m, { gone: !on });
            if (!on) continue;
            const ty = lead.y + (q.i - 1) * 0.5 / M, tx = lead.x - lead.face * (1.6 + q.i * 0.9) / (M * k), f = dt ? Math.min(1, dt * 2.5) : 1;
            q.y += (ty - q.y) * f; q.x += (tx - q.x) * f;
            q.m.setLatLng([q.y, q.x]);
            cls(q.m, { w: lead.face < 0, still: lead.s !== 'walk' || !dt });
          }
        };
      }
    }

    // A raft of little penguins floating off Summerland Beach: bobbing on the swell, drifting, diving and popping up.
    {
      const C = [-38.5113, 145.1522], k = Math.cos(C[0] * Math.PI / 180);
      const SWIM = '<g class="sw"><path d="M1.5 5.2C2 3.6 4.5 3 7.5 3.3C9 3.4 10 3.8 10.6 4.4C10.8 3 11.6 2 12.6 2.2C13.4 2.4 13.5 3.3 13 3.9L13.9 4.2L12.9 4.5C12.5 5.2 11.5 5.6 10.5 5.7C8 6.2 4 6.2 1.5 5.2Z" fill="#3b506c"/>' +
        '<path d="M3 5.3C6 5.8 9 5.6 10.8 5.3" stroke="#e8eef0" stroke-width=".6" fill="none" opacity=".8"/><circle cx="12.5" cy="2.9" r=".25" fill="#ddd"/></g>' +
        '<path d="M0 6.4Q3.5 5.6 7 6.4T14 6.4" stroke="#fff" stroke-width=".6" fill="none" opacity=".7"/>';
      let cx = 0, cdir = 1, pr = parade(), prT = 0;
      const raft = Array.from({ length: 8 }, (_, i) => ({ m: mk('swimmer d' + (i % 4), [14, 8], [7, 5], SWIM),
        e: rnd(-15, 15), n: rnd(-8, 8), t: rnd(2, 10), down: false, face: Math.random() < 0.5 ? 1 : -1 }));
      groups.push({ box: L.latLngBounds([[C[0] - 2e-4, C[1] - 4e-4], [C[0] + 2e-4, C[1] + 4e-4]]), ms: raft.map(b => b.m), step(dt) {
        prT -= dt;
        if (prT <= 0 || !dt) { pr = parade(); prT = 5; }
        cx += cdir * 0.4 * dt; // the raft drifts along the beach
        if (Math.abs(cx) > 40) cdir = cx > 0 ? -1 : 1;
        for (const b of raft) {
          b.t -= dt;
          if (b.t <= 0 && dt) {
            if (b.down) { b.down = false; b.t = rnd(4, 14); b.e = clamp(b.e + rnd(-6, 6), -18, 18); b.n = clamp(b.n + rnd(-4, 4), -10, 10); b.face = Math.random() < 0.5 ? 1 : -1; }
            else { b.down = true; b.t = rnd(1.5, 4); } // dives, surfaces a few metres away
          }
          b.e += b.face * 0.15 * dt; // paddling slowly
          b.m.setLatLng([C[0] + b.n / M, C[1] + (cx + b.e) / (M * k)]);
          cls(b.m, { w: b.face < 0, gone: b.down || !pr.raft, still: !dt });
        }
      } });
    }

    // Swamp wallabies round Ventnor Rd and Flynns Beach Rd: grazing hunched on all fours, sitting up to look round,
    // a few hops now and then. Now and again something startles them: all sit up, then bound off the same way.
    {
      const X = [-38.4996, 145.1557], k = Math.cos(X[0] * Math.PI / 180);
      const WALLABY = '<ellipse cx="11" cy="19.2" rx="7" ry="1" fill="#000" opacity=".22"/><g class="wa">' +
        '<path d="M5 15C2.5 16 1 17.5 .3 19" stroke="#2e2520" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        '<path d="M5.5 12.5C5 15.5 7 17.6 10 18.2L12.8 18.6L12.6 19.2L8 19C5.5 18.6 4 16.5 4.2 13.5Z" fill="#3a2e27"/>' +
        '<g class="wu"><path d="M4.5 14C3.5 9.5 5.5 5.5 9 4.6C11.5 4 13 5.5 13 8C13 11 12.5 14 10.5 16C8 17.5 5.2 16.5 4.5 14Z" fill="#4a3a30"/>' +
        '<path d="M11.6 8C12.4 10.5 12 13.5 10.5 15.5C11 12.5 11 10 11.6 8Z" fill="#a36a3f"/><path d="M11.5 10.5L13.6 12.6" stroke="#3a2e27" stroke-width="1" stroke-linecap="round"/>' +
        '<path d="M10.2 3.4C9.8 1.2 10.6 .3 11.4 2.4Z" fill="#33281f"/><path d="M11.2 3C11.2 .8 12 .2 12.5 2.5Z" fill="#3a2e26"/>' +
        '<path d="M9.5 4.8C10 2.8 12 1.8 14 2.4L16.8 3.6C17.2 4.2 16.8 4.8 16 4.9L13.5 5.6C12 6.3 10.2 6.2 9.5 4.8Z" fill="#3f322a"/>' +
        '<path d="M12 4.7L15.5 4.3" stroke="#b08a66" stroke-width=".5"/><circle cx="13.2" cy="3.4" r=".45" fill="#000"/><circle cx="16.7" cy="4.1" r=".4" fill="#111"/></g></g>';
      const mobs = Array.from({ length: 6 }, () => {
        const a = rnd(0, Math.PI * 2), r = rnd(15, 110), hy = X[0] + r * Math.sin(a) / M, hx = X[1] + r * Math.cos(a) / (M * k);
        return { m: mk('wallaby', [24, 20], [11, 19], WALLABY), hy, hx, y: hy, x: hx, vy: 0, vx: 0, s: 'graze', t: rnd(1, 8), face: Math.random() < 0.5 ? 1 : -1 };
      });
      const hop = (b, ang, dist) => {
        const y = b.y + dist * Math.sin(ang) / M, x = b.x + dist * Math.cos(ang) / (M * k);
        b.s = 'hop'; b.t = Math.max(0.34, Math.round(dist / 9 / 0.34) * 0.34); // a whole number of bounds
        b.vy = (y - b.y) / b.t; b.vx = (x - b.x) / b.t; b.face = Math.cos(ang) < 0 ? -1 : 1;
      };
      let scare = rnd(40, 90), fleeAng = 0;
      groups.push({ box: L.latLngBounds(mobs.map(b => [b.hy, b.hx])).pad(0.3), ms: mobs.map(b => b.m), step(dt) {
        scare -= dt;
        if (scare <= 0 && dt) { // startled: everyone sits up, then they bound off together
          scare = rnd(50, 110); fleeAng = rnd(0, Math.PI * 2);
          mobs.forEach(b => { b.s = 'alarm'; b.t = rnd(0.6, 1.4); });
        }
        for (const b of mobs) {
          b.t -= dt;
          if (b.t <= 0 && dt) {
            const away = Math.hypot((b.y - b.hy) * M, (b.x - b.hx) * M * k);
            if (b.s === 'alarm') hop(b, fleeAng + rnd(-0.4, 0.4), rnd(15, 30));
            else if (b.s !== 'graze') { b.s = 'graze'; b.t = rnd(4, 12); }
            else if (Math.random() < 0.55) { b.s = 'sit'; b.t = rnd(2, 5); }
            else hop(b, away > 30 ? Math.atan2((b.hy - b.y) * M, (b.hx - b.x) * M * k) : rnd(0, Math.PI * 2), rnd(5, 14));
          }
          let lift = 0;
          if (b.s === 'hop') { // each bound carries it forward: fastest at the top of the jump, slowest on landing
            b.ph = (b.ph || 0) + dt / 0.34;
            const f = 2 * Math.sin(Math.PI * b.ph) ** 2;
            b.y += b.vy * dt * f; b.x += b.vx * dt * f; lift = 4 * Math.abs(Math.sin(Math.PI * b.ph));
          } else b.ph = 0;
          b.m.setLatLng([b.y, b.x]);
          const wa = b.m.getElement()?.querySelector('.wa');
          if (wa) wa.style.transform = lift ? `translateY(${(-lift).toFixed(2)}px)` : '';
          cls(b.m, { w: b.face < 0, still: b.s !== 'hop' || !dt, hop: b.s === 'hop' && !!dt, graze: b.s === 'graze' });
        }
      } });
    }

    // A pair of black swans on Swan Lake (Summerland): gliding slowly together, upending to feed, preening, resting.
    {
      const LAKE = [[-38.50625, 145.16107], [-38.50616, 145.16029], [-38.50593, 145.15971], [-38.50569, 145.15877], [-38.50559, 145.15823], [-38.50584, 145.158],
        [-38.5065, 145.15804], [-38.5065, 145.1585], [-38.507, 145.16075], [-38.50734, 145.16108], [-38.50766, 145.16122], [-38.50781, 145.16099], [-38.5076, 145.16073],
        [-38.50729, 145.1595], [-38.50716, 145.15929], [-38.50705, 145.15846], [-38.50686, 145.15755], [-38.50663, 145.15733], [-38.50596, 145.15741], [-38.50557, 145.15755],
        [-38.50551, 145.15675], [-38.50543, 145.15672], [-38.50497, 145.15653], [-38.50408, 145.15668], [-38.50345, 145.15746], [-38.50307, 145.1592], [-38.50325, 145.16023],
        [-38.50374, 145.16142], [-38.50531, 145.16307], [-38.50565, 145.1624], [-38.50618, 145.16196]];
      const k = Math.cos(LAKE[0][0] * Math.PI / 180);
      const inLake = (y, x) => {
        let r = false;
        for (let i = 0, j = LAKE.length - 1; i < LAKE.length; j = i++) {
          const [yi, xi] = LAKE[i], [yj, xj] = LAKE[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
        }
        return r;
      };
      const ok = (y, x) => [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].every(([n, e]) => inLake(y + n / M, x + e / (M * k))); // 4 m off the bank
      const SWAN = '<path d="M1 14.6Q6.5 13.6 12 14.6T24 14.6" stroke="#fff" stroke-width=".7" fill="none" opacity=".75"/><g class="sb">' +
        '<path d="M2 11.5C1 9.5 2 8 3.5 7.5C6 6.6 9.5 7 12.5 8C14.5 8.7 15.6 10 15.4 11.6C15.2 13.3 13.5 14 11 14C7.5 14 4 13.7 2 11.5Z" fill="#1b1b1e"/>' +
        '<path d="M4 8.2C5 7 7 6.8 8.5 7.6C7.5 7.4 6.2 7.6 5.5 8.6Z" fill="#45454c"/><path d="M2.2 8.5L.5 6.8L3.4 7.6Z" fill="#1b1b1e"/>' +
        '<g class="sn"><path d="M13.2 9.2C14.5 7 14 5.5 14.2 3.8C14.4 2 15.8 1 17.3 1.3C18.6 1.6 19 2.6 18.7 3.2C18 2.6 17 2.4 16.3 3C15.6 3.7 16 5.5 15.8 7.2C15.6 8.8 15 10 14.5 10.6Z" fill="#1b1b1e"/>' +
        '<path d="M18.4 2.2L21.6 3.4L21.4 4L18.6 3.5Z" fill="#c8202a"/><path d="M20.6 3L21 3.2L20.8 3.8L20.4 3.7Z" fill="#fff"/><circle cx="17.5" cy="2.1" r=".35" fill="#d23"/></g></g>';
      const C = [-38.5045, 145.1590];
      const sw = [0, 1].map(i => ({ m: mk('swan', [26, 18], [12, 14], SWAN), y: C[0] + i * 3 / M, x: C[1] + i * 2 / (M * k), vy: 0, vx: 0, s: 'rest', t: rnd(1, 4), face: 1 }));
      groups.push({ box: L.latLngBounds(LAKE), ms: sw.map(b => b.m), step(dt) {
        sw.forEach((b, i) => {
          const lead = sw[0];
          b.t -= dt;
          if (i === 1 && b.s !== 'glide' && Math.hypot((b.y - lead.y) * M, (b.x - lead.x) * M * k) > 12) b.t = 0; // keep up with its mate
          if (b.t <= 0 && dt) {
            const r = Math.random(), far = i === 1 && Math.hypot((b.y - lead.y) * M, (b.x - lead.x) * M * k) > 12;
            if (!far && b.s !== 'rest' && b.s !== 'glide') { b.s = 'rest'; b.t = rnd(2, 5); }
            else if (far || r < 0.5) {
              b.s = 'rest'; b.t = 1;
              for (let n = 0; n < 20; n++) {
                let y, x;
                if (i === 0) { const a = rnd(0, Math.PI * 2), d = rnd(10, 40); y = b.y + d * Math.sin(a) / M; x = b.x + d * Math.cos(a) / (M * k); }
                else { y = lead.y + rnd(-5, 5) / M; x = lead.x + rnd(-5, 5) / (M * k); }
                if (ok(y, x)) {
                  const d = Math.hypot((y - b.y) * M, (x - b.x) * M * k);
                  b.s = 'glide'; b.t = Math.max(d / (i === 1 && far ? 1.4 : 0.8), 0.5); b.vy = (y - b.y) / b.t; b.vx = (x - b.x) / b.t; b.face = x < b.x ? -1 : 1;
                  break;
                }
              }
            }
            else if (r < 0.75) { b.s = 'upend'; b.t = rnd(2, 5); }
            else { b.s = 'preen'; b.t = rnd(2, 4); }
          }
          if (b.s === 'glide') { b.y += b.vy * dt; b.x += b.vx * dt; }
          b.m.setLatLng([b.y, b.x]);
          cls(b.m, { w: b.face < 0, still: !dt, upend: b.s === 'upend', preen: b.s === 'preen' });
        });
      } });
    }

    // ---- more easter eggs: motorcycles, whales, seals, an echidna, koalas, crayfish, sharks, a Frenchman, purple swamphens
    const pip = (ring, y, x) => {
      let r = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [yi, xi] = ring[i], [yj, xj] = ring[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    };
    {
      const TRACK = [[-38.49727,145.23364],[-38.49725,145.23323],[-38.49728,145.23265],[-38.49735,145.23213],[-38.49745,145.23173],[-38.49758,145.23141],[-38.49772,145.23118],[-38.49793,145.23096],[-38.49815,145.23079],[-38.49837,145.2307],[-38.49862,145.23063],[-38.49887,145.23064],[-38.49919,145.23068],[-38.49948,145.23076],[-38.49994,145.23096],[-38.50391,145.23267],[-38.50585,145.2335],[-38.50628,145.2337],[-38.50652,145.23379],[-38.5068,145.23386],[-38.5071,145.23388],[-38.50737,145.23386],[-38.50772,145.23373],[-38.50801,145.23352],[-38.5082,145.2333],[-38.5084,145.23299],[-38.50905,145.23164],[-38.50926,145.23132],[-38.5094,145.23119],[-38.50958,145.23108],[-38.50976,145.23103],[-38.50993,145.23103],[-38.51011,145.23108],[-38.51025,145.23116],[-38.51042,145.2313],[-38.51055,145.23149],[-38.51064,145.2317],[-38.51068,145.23197],[-38.51066,145.2322],[-38.51061,145.23247],[-38.51054,145.2327],[-38.51036,145.23299],[-38.51005,145.23339],[-38.50851,145.23512],[-38.50825,145.23534],[-38.50803,145.23549],[-38.50772,145.23565],[-38.50738,145.23575],[-38.5071,145.23576],[-38.50676,145.23573],[-38.50647,145.23569],[-38.50557,145.23546],[-38.50477,145.23529],[-38.50467,145.23533],[-38.50458,145.23543],[-38.50455,145.2356],[-38.50458,145.23577],[-38.50469,145.23595],[-38.5052,145.23635],[-38.50537,145.23648],[-38.50555,145.23659],[-38.50607,145.23681],[-38.5062,145.23689],[-38.50635,145.23706],[-38.50646,145.23729],[-38.50647,145.2375],[-38.5064,145.23783],[-38.50623,145.23803],[-38.50606,145.23812],[-38.50584,145.23815],[-38.5054,145.23817],[-38.5048,145.23815],[-38.50447,145.2381],[-38.50425,145.23802],[-38.50398,145.23791],[-38.50301,145.23735],[-38.50275,145.23723],[-38.50247,145.23717],[-38.50226,145.23716],[-38.50202,145.2372],[-38.50179,145.2373],[-38.50133,145.23755],[-38.50054,145.23795],[-38.50027,145.23802],[-38.49997,145.23804],[-38.49982,145.23803],[-38.49965,145.23797],[-38.49948,145.23787],[-38.4993,145.2377],[-38.49914,145.23748],[-38.49903,145.23724],[-38.49896,145.23695],[-38.49893,145.23673],[-38.49894,145.23638],[-38.49898,145.23606],[-38.49908,145.2355],[-38.49917,145.23503],[-38.49917,145.23486],[-38.49914,145.23472],[-38.49905,145.23463],[-38.49894,145.2346],[-38.49882,145.23462],[-38.49851,145.23486],[-38.49829,145.23498],[-38.49813,145.23502],[-38.49798,145.23502],[-38.49787,145.23499],[-38.49775,145.23494],[-38.49765,145.23485],[-38.49755,145.23475],[-38.49743,145.23455],[-38.49737,145.23437],[-38.4973,145.23412],[-38.49728,145.23386],[-38.49727,145.23364]];
      const ROAD = [[-38.49497,145.28174],[-38.50281,145.28174],[-38.50287,145.28172],[-38.50294,145.28167],[-38.50303,145.2815],[-38.50308,145.28145],[-38.50319,145.28137],[-38.50373,145.28093],[-38.5042,145.28054],[-38.50494,145.27993],[-38.50534,145.2796]], ROADJ = 889;
      const ROCKS = [[[-38.51889,145.11357],[-38.51886,145.11332],[-38.51865,145.11326],[-38.51851,145.11335],[-38.51838,145.11358],[-38.51831,145.11381],[-38.51829,145.11404],[-38.51824,145.11428],[-38.51824,145.11446],[-38.51811,145.1147],[-38.51812,145.11495],[-38.51822,145.11512],[-38.51841,145.1151],[-38.51854,145.1149],[-38.51868,145.1147],[-38.51879,145.11443],[-38.51889,145.11428],[-38.51892,145.11399],[-38.51896,145.11379],[-38.51889,145.11357]],[[-38.51929,145.10996],[-38.51914,145.1098],[-38.51886,145.10968],[-38.51856,145.10973],[-38.51838,145.10997],[-38.51835,145.11026],[-38.51815,145.11056],[-38.51814,145.11095],[-38.51823,145.1113],[-38.51837,145.11172],[-38.51843,145.11187],[-38.51845,145.112],[-38.51837,145.11219],[-38.51839,145.11232],[-38.51846,145.11235],[-38.51852,145.11227],[-38.51859,145.11207],[-38.51875,145.11194],[-38.51904,145.11174],[-38.51913,145.1116],[-38.51923,145.11126],[-38.51929,145.11116],[-38.51939,145.11109],[-38.5195,145.11088],[-38.51938,145.11057],[-38.51929,145.10996]]];

      // Motorcycles on the Grand Prix Circuit, anticlockwise like the real races: about 320 km/h on Gardner Straight,
      // braking hard into the corners (corner speed from how tight each one is), moving about on their lines.
      {
        const P = path(TRACK.map(c => L.latLng(c[0], c[1]))), N = Math.ceil(P.len / 10), v = new Float32Array(N);
        const wrap = d => ((d % P.len) + P.len) % P.len;
        const hd = d => { const a = P.at(wrap(d)).ll, b = P.at(wrap(d + 5)).ll; return Math.atan2(b.lat - a.lat, (b.lng - a.lng) * Math.cos(a.lat * Math.PI / 180)); };
        for (let i = 0; i < N; i++) {
          let t = hd(i * 10 + 15) - hd(i * 10 - 20);
          t = Math.atan2(Math.sin(t), Math.cos(t));
          v[i] = Math.min(88, Math.sqrt(14 / Math.max(Math.abs(t) / 35, 1e-4))); // 88 m/s top speed, about 1.4 g in corners
        }
        for (let pass = 0; pass < 2; pass++) {
          for (let i = N - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[(i + 1) % N] ** 2 + 2 * 12 * 10)); // braking
          for (let i = 0; i < N; i++) v[i] = Math.min(v[i], Math.sqrt(v[(i - 1 + N) % N] ** 2 + 2 * 7 * 10)); // accelerating
        }
        const BIKE = c => '<g class="bk"><circle cx="5" cy="11" r="2.8" fill="#1a1a1a"/><circle cx="17" cy="11" r="2.8" fill="#1a1a1a"/><circle cx="5" cy="11" r="1.1" fill="#999"/><circle cx="17" cy="11" r="1.1" fill="#999"/>' +
          `<path d="M4 9.5L9 6.5L16 6L19.5 8.5L17 10.5L8 10.5Z" fill="${c}"/><path d="M16 6L19 5.2L19.8 7.5Z" fill="#cfe3ef" opacity=".8"/>` +
          '<path d="M8.5 6.8C9.5 4.5 12 3.6 14.5 4.4L13.5 6.5Z" fill="#2b2b2b"/><path d="M11 7.5L13 10" stroke="#2b2b2b" stroke-width="1.3" stroke-linecap="round"/>' +
          `<circle cx="15" cy="3.8" r="1.9" fill="${c}"/><path d="M15.6 3.2L16.9 3.6L16.7 4.6L15.4 4.3Z" fill="#333"/></g>`;
        const bikes = ['#d7263d', '#1b6ca8', '#f4b400', '#2a9d4b', '#222', '#ff6f00', '#7b2a86', '#00a3a3', '#e8e8e8', '#c8102e', '#004c97', '#ffd100', '#39b54a', '#ff4fa3', '#5b3a1e', '#1e90ff', '#f26522', '#8dc63f', '#111', '#b3b3b3', '#6f42c1', '#e6007e'].map((c, i) =>
          ({ m: mk('moto', [22, 14], [11, 13], BIKE(c)), d: i * 30, f: rnd(0.95, 1.03), off: rnd(-3, 3), to: 0, tt: rnd(1, 4), sp: 40, extra: i >= 6 })); // the other 16 make up the full grid on MotoGP weekend
        groups.push({ box: P.box, span: () => 28000, ms: bikes.map(b => b.m), step(dt) {
          const gp = isGP();
          for (const b of bikes) {
            if (b.extra && !gp) { cls(b.m, { gone: true }); continue; }
            const want = v[Math.floor(wrap(b.d) / 10) % N] * b.f;
            b.sp += clamp(want - b.sp, -12 * dt, 7 * dt);
            b.d = wrap(b.d + b.sp * dt);
            b.tt -= dt;
            if (b.tt <= 0) { b.tt = rnd(1, 4); b.to = rnd(-4, 4); }
            b.off += clamp(b.to - b.off, -2 * dt, 2 * dt);
            const p = P.at(b.d, b.off);
            b.m.setLatLng(p.ll);
            cls(b.m, { w: p.east < 0, still: !dt, gone: false });
          }
        } });
      }

      // A pod of humpback whales travelling along the coast off Surf Beach: rolling at the surface, blowing,
      // lifting their flukes to dive and staying down a while, and now and then a breach.
      const surf = lineOf('p19');
      if (surf) {
        const P = path(surf.map(p => L.latLng(p.lat - 0.0045, p.lng))); // about 500 m out to sea
        const WHALE = '<g class="wb"><path d="M2 10C6 6.5 14 5 22 6.2C25 6.6 27.5 7.8 29 9.5L30.5 8.2L31.2 10Z" fill="#2f3b45"/><path d="M13 5.9L15.5 3.8L16.6 6Z" fill="#2f3b45"/></g>' +
          '<g class="ws"><path d="M23.2 6.4C22.2 4.6 22.8 2.4 24.3 .2C25.8 2.4 26.4 4.6 25.4 6.4Z" fill="#fff" opacity=".9"/></g>' +
          '<g class="wf"><path d="M16 10.5L16.4 5.8C14.6 4 12.3 3.2 10.3 3.6C12.3 4.4 14.4 5.2 15.4 6.6ZM16.6 5.8C18.4 4 20.7 3.2 22.7 3.6C20.7 4.4 18.6 5.2 17.6 6.6L17 10.5Z" fill="#2f3b45"/></g>' +
          '<g class="wh"><path d="M8 11C10 6 14 1.5 19 .5C20.5 .2 21.6 .8 21.2 2C19 5 16 8 14 11Z" fill="#2f3b45"/><path d="M19.8 1.2C20.2 3 18.5 6 16.5 8.5" stroke="#cfd8dc" stroke-width=".8" fill="none"/></g>' +
          '<path class="wsp" d="M5 10.8C7 7.5 10.5 8 11.5 10.5C12.5 7 17 6.5 18 10.5C19.5 8 22.5 8.5 24 10.8Z" fill="#fff"/>' +
          '<path d="M0 11Q8 10 16 11T32 11" stroke="#fff" stroke-width=".7" fill="none" opacity=".75"/>';
        let c = P.len * rnd(0.3, 0.7), cdir = Math.random() < 0.5 ? -1 : 1;
        const pod = Array.from({ length: 3 }, () => ({ m: mk('whale', [32, 12], [16, 11], WHALE), e: rnd(-40, 40), n: rnd(-25, 25), s: 'swim', t: rnd(1, 5), blows: 0 }));
        groups.push({ box: P.box.pad(0.2), when: () => inSeason(501, 1031), ms: pod.map(b => b.m), step(dt) {
          c += cdir * 2.5 * dt;
          if (c < 0 || c > P.len) { cdir = -cdir; c = clamp(c, 0, P.len); }
          for (const b of pod) {
            b.t -= dt;
            if (b.t <= 0 && dt) {
              if (b.s === 'swim') {
                if (Math.random() < 0.06) { b.s = 'breach'; b.t = 1.3; }
                else if (b.blows < 3 && Math.random() < 0.75) { b.s = 'blow'; b.t = 1.6; b.blows++; }
                else { b.s = 'fluke'; b.t = 2.2; }
              }
              else if (b.s === 'blow') { b.s = 'swim'; b.t = rnd(2, 5); }
              else if (b.s === 'breach') { b.s = 'splash'; b.t = 1.2; }
              else if (b.s === 'fluke' || b.s === 'splash') { b.s = 'under'; b.t = rnd(8, 25); }
              else { b.s = 'swim'; b.t = rnd(2, 5); b.blows = 0; b.e = clamp(b.e + rnd(-20, 20), -50, 50); b.n = clamp(b.n + rnd(-10, 10), -30, 30); }
            }
            const p = P.at(c + b.e, b.n);
            b.m.setLatLng(p.ll);
            cls(b.m, { w: cdir * p.east < 0, swim: b.s === 'swim' || b.s === 'blow' || (!dt && b.s !== 'under'), blow: b.s === 'blow', fluke: b.s === 'fluke',
              breach: b.s === 'breach', splash: b.s === 'splash' });
          }
        } });
      }

      // Australian fur seals at the Nobbies: some hauled out on the rock platforms (lying flat, sitting up to look
      // round, barking, the odd shuffle) and some in the water (bobbing, diving, porpoising, resting flippers up).
      {
        const inRock = (y, x) => ROCKS.some(r => pip(r, y, x)), RB = L.latLngBounds(ROCKS.flat()), k = Math.cos(RB.getCenter().lat * Math.PI / 180);
        const spot = () => { for (let n = 0; n < 80; n++) { const y = rnd(RB.getSouth(), RB.getNorth()), x = rnd(RB.getWest(), RB.getEast()); if (inRock(y, x)) return [y, x]; } return ROCKS[0][0]; };
        const SEAL = '<ellipse cx="11" cy="9.4" rx="9" ry=".8" fill="#000" opacity=".2"/><g class="sb"><path d="M2 7.5L0 6.4L.4 8.9Z" fill="#4a3c32"/>' +
          '<path d="M2 7.5C3 5.5 7 4.8 12 5C15.5 5.2 17.5 6 18.5 7.5L17 9C12 9.5 6 9.5 2 7.5Z" fill="#5d4d40"/><path d="M10 8.6L12.8 9.7L9 9.7Z" fill="#43362d"/>' +
          '<g class="sh"><path d="M16 6.5C17.5 5 20 5 21.5 6.2L22.6 6.9L21 7.5C19.5 8 17.5 8 16.5 7.5Z" fill="#6b5a4b"/><circle cx="19.9" cy="6.1" r=".38" fill="#000"/></g></g>';
        const SWIMSEAL = '<g class="sx"><path d="M3 6.5C4 4.5 8 4 11 4.5C12.5 4.8 13.5 5.6 14 6.5C10 7.2 6 7.2 3 6.5Z" fill="#4d3f35"/></g>' +
          '<g class="sj"><path d="M4 6.2L2.5 2.8L5 5.8ZM6 6.2L6.6 2.6L7 6Z" fill="#43362d"/></g>' +
          '<path class="sh2" d="M10.5 6.5C11 4.8 12.6 4 14 4.6L15.5 5.4L14.3 6.3C13 6.8 11.5 6.9 10.5 6.5Z" fill="#5d4d40"/>' +
          '<path d="M0 7Q4 6.2 8 7T16 7" stroke="#fff" stroke-width=".6" fill="none" opacity=".75"/>';
        const hauled = Array.from({ length: 6 }, () => { const [y, x] = spot(); return { m: mk('seal', [22, 10], [11, 9], SEAL), y, x, vy: 0, vx: 0, s: 'lie', t: rnd(1, 8), face: Math.random() < 0.5 ? 1 : -1 }; });
        const wet = Array.from({ length: 4 }, () => ({ m: mk('sealswim', [16, 8], [8, 6], SWIMSEAL), y: RB.getSouth() - rnd(30, 90) / M, x: rnd(RB.getWest(), RB.getEast()),
          s: 'bob', t: rnd(1, 6), face: Math.random() < 0.5 ? 1 : -1 }));
        groups.push({ box: RB.pad(0.5), ms: hauled.concat(wet).map(b => b.m), step(dt) {
          for (const b of hauled) {
            b.t -= dt;
            if (b.t <= 0 && dt) {
              const r = Math.random();
              if (b.s !== 'lie') { b.s = 'lie'; b.t = rnd(4, 15); }
              else if (r < 0.4) { b.s = 'sit'; b.t = rnd(2, 5); }
              else if (r < 0.65) { b.s = 'bark'; b.t = rnd(1, 2.5); }
              else {
                const y = b.y + rnd(-2, 2) / M, x = b.x + rnd(-2, 2) / (M * k);
                if (inRock(y, x)) { b.s = 'shuffle'; b.t = 1.5; b.vy = (y - b.y) / b.t; b.vx = (x - b.x) / b.t; b.face = x < b.x ? -1 : 1; } else b.t = 2;
              }
            }
            if (b.s === 'shuffle') { b.y += b.vy * dt; b.x += b.vx * dt; }
            b.m.setLatLng([b.y, b.x]);
            cls(b.m, { w: b.face < 0, still: b.s !== 'shuffle' || !dt, sit: b.s === 'sit', bark: b.s === 'bark' && !!dt });
          }
          for (const b of wet) {
            b.t -= dt;
            if (b.t <= 0 && dt) {
              if (b.s !== 'bob') { b.s = 'bob'; b.t = rnd(2, 6); }
              else { const r = Math.random(); b.s = r < 0.35 ? 'dive' : r < 0.7 ? 'porpoise' : 'jug'; b.t = b.s === 'jug' ? rnd(3, 7) : rnd(2, 4); if (b.s === 'porpoise' && Math.random() < 0.5) b.face = -b.face; }
            }
            if (b.s === 'porpoise') b.x += b.face * 5 * dt / (M * k);
            if (b.s === 'dive') b.x += b.face * 1.5 * dt / (M * k);
            if (Math.abs(b.x - RB.getCenter().lng) * M * k > 180) b.face = b.x > RB.getCenter().lng ? -1 : 1;
            b.m.setLatLng([b.y, b.x]);
            cls(b.m, { w: b.face < 0, still: !dt, gone: b.s === 'dive', porpoise: b.s === 'porpoise' && !!dt, jug: b.s === 'jug' });
          }
        } });
        { // November and December: pups among the adults on the rocks
          const PUP = '<ellipse cx="6" cy="6.6" rx="4.6" ry=".5" fill="#000" opacity=".2"/><path d="M1 5.6C2 3.8 5 3.4 8 3.8C9.6 4 10.6 4.8 10.8 5.8L9.6 6.8C6 7 3 6.8 1 5.6Z" fill="#3a2f27"/>' +
            '<path d="M8.6 4.4C9.6 3.6 11 3.8 11.6 4.6L12.2 5.2L11 5.8C10 6 9 5.6 8.6 5Z" fill="#54453a"/><circle cx="10.8" cy="4.6" r=".4" fill="#fff"/><circle cx="10.9" cy="4.6" r=".2" fill="#000"/>';
          const pg = groups[groups.length - 1], ps = pg.step, pups = [0, 1, 2, 3].map(i => ({ m: mk('sealpup', [13, 8], [6, 7], PUP), p: hauled[i] }));
          pg.ms.push(...pups.map(q => q.m));
          pg.step = function (dt) {
            ps.call(this, dt);
            const on = inSeason(1101, 1231);
            for (const q of pups) {
              cls(q.m, { gone: !on });
              if (!on) continue;
              const b = q.p;
              q.m.setLatLng([b.y - 1.1 / M, b.x - b.face * 2.4 / (M * k)]);
              cls(q.m, { w: b.face < 0, still: true });
            }
          };
        }
      }

      // An echidna on the verge of Rhyll - Newhaven Road where it meets Sunderland Bay Road: a slow rolling waddle,
      // nose down snuffling for ants, and now and then it hunkers down into its spines.
      {
        const P = path(ROAD.map(c => L.latLng(c[0], c[1]))), lo = Math.max(0, ROADJ - 150), hi = Math.min(P.len, ROADJ + 150);
        let spines = '';
        for (let i = 0; i < 13; i++) { const a = Math.PI * (0.08 + 0.84 * i / 12), x = 9 - 6.8 * Math.cos(a), y = 8.4 - 5.6 * Math.sin(a); spines += `M${x.toFixed(1)} ${y.toFixed(1)}l${(-2.2 * Math.cos(a)).toFixed(1)} ${(-2.2 * Math.sin(a)).toFixed(1)}`; }
        const ECHIDNA = '<ellipse cx="9" cy="9.3" rx="7" ry=".8" fill="#000" opacity=".22"/><g class="eb">' +
          '<rect x="4" y="7" width="2.2" height="2.6" rx=".8" fill="#2a211b"/><rect x="11.5" y="7" width="2.2" height="2.6" rx=".8" fill="#2a211b"/>' +
          '<path d="M2 8.6C2.5 4.6 6 2.6 9.5 2.8C13 3 15.3 5 15.8 8.6Z" fill="#4a3b2f"/>' +
          `<path d="${spines}" stroke="#eadfc8" stroke-width=".9" stroke-linecap="round"/>` +
          '<g class="es"><path d="M14.8 6.6L18.9 8.6L15.2 8.8Z" fill="#2a211b"/></g><circle cx="14.6" cy="6.6" r=".3" fill="#000"/></g>';
        const m = mk('echidna', [18, 10], [9, 9], ECHIDNA);
        let d = rnd(lo, hi), dir = Math.random() < 0.5 ? -1 : 1, s = 'walk', t = rnd(3, 8);
        groups.push({ box: L.latLngBounds([P.at(lo).ll, P.at(hi).ll]).pad(0.3), ms: [m], step(dt) {
          t -= dt;
          if (t <= 0 && dt) {
            const r = Math.random();
            if (s !== 'walk') { s = 'walk'; t = rnd(4, 10); }
            else if (r < 0.75) { s = 'sniff'; t = rnd(2, 6); }
            else { s = 'hunker'; t = rnd(3, 6); }
          }
          if (s === 'walk') {
            d += dir * 1.2 * dt;
            if (dir > 0 ? d >= hi : d <= lo) { d = clamp(d, lo, hi); dir = -dir; }
          }
          const p = P.at(d, 4); // on the verge, not the road
          m.setLatLng(p.ll);
          cls(m, { w: dir * p.east < 0, still: s !== 'walk' || !dt, sniff: s === 'sniff' && !!dt, hunker: s === 'hunker' });
        } });
      }

      // Koalas at the Koala Conservation Reserve, in gums along the boardwalk and around the reserve: asleep most
      // of the time, waking to munch leaves or scratch; once in a long while one slides down its tree, ambles
      // across the ground to an empty one and climbs up.
      {
        const TREES = [[-38.4844, 145.26222], [-38.48415, 145.263], [-38.48384, 145.26262], [-38.48421, 145.26226], [-38.4836, 145.2609],
          [-38.4851, 145.2655], [-38.4840, 145.2642], [-38.4831, 145.2596]];
        const k = Math.cos(TREES[0][0] * Math.PI / 180);
        const GUM = '<ellipse cx="10" cy="25.2" rx="5" ry="1" fill="#000" opacity=".2"/>' +
          '<path d="M10 25.5L10.4 13L6 4.5M10.4 13L15.5 5.5M10.2 18L13.5 14" stroke="#b7aa97" stroke-width="2" fill="none" stroke-linecap="round"/>' +
          '<g fill="#6f8f5a" opacity=".9"><circle cx="5.5" cy="4" r="3.2"/><circle cx="16" cy="4.8" r="3.4"/><circle cx="14" cy="13.5" r="2.4"/><circle cx="10.5" cy="2.8" r="2.4" fill="#86a56d"/></g>';
        const KOALA = '<g class="kc"><g class="ko"><ellipse cx="7" cy="9.5" rx="4.2" ry="4" fill="#8e9196"/><ellipse cx="8" cy="10.5" rx="2" ry="2.6" fill="#d9d6cf"/>' +
          '<path class="ka" d="M9.5 8.2L12.3 6.6" stroke="#7d8085" stroke-width="1.6" stroke-linecap="round"/>' +
          '<circle cx="5.3" cy="2.7" r="1.9" fill="#9a9da2"/><circle cx="5.3" cy="2.7" r="1" fill="#ece8e2"/><circle cx="10.8" cy="2.5" r="1.9" fill="#9a9da2"/><circle cx="10.8" cy="2.5" r="1" fill="#ece8e2"/>' +
          '<circle cx="8" cy="4.8" r="3" fill="#9a9da2"/><g class="ke"><circle cx="6.9" cy="4.1" r=".42" fill="#111"/><circle cx="9.6" cy="4" r=".42" fill="#111"/></g>' +
          '<path class="kz" d="M6.4 4.2h1M9.1 4.1h1" stroke="#333" stroke-width=".4"/><ellipse cx="8.3" cy="5.6" rx="1" ry="1.3" fill="#222"/></g></g>';
        const gums = TREES.map(t => { const g = mk('gum', [20, 26], [10, 25], GUM); g.setLatLng(t); return g; });
        const kos = [0, 1, 2, 5, 6].map((tree, i) => ({ m: mk('koala k' + i, [14, 14], [7, 27], KOALA), tree, y: TREES[tree][0], x: TREES[tree][1],
          s: 'sleep', t: rnd(2, 20), face: Math.random() < 0.5 ? 1 : -1, vy: 0, vx: 0, to: tree }));
        let roam = rnd(50, 110);
        groups.push({ box: L.latLngBounds(TREES).pad(0.2), ms: gums.concat(kos.map(b => b.m)), step(dt) {
          roam -= dt;
          if (roam <= 0 && dt) {
            roam = rnd(70, 150);
            const b = kos.find(q => q.s === 'sleep' || q.s === 'chew'), free = TREES.map((_, i) => i).filter(i => !kos.some(q => q.tree === i || q.to === i));
            if (b && free.length) { b.to = free[Math.floor(Math.random() * free.length)]; b.s = 'down'; b.t = 2.2; }
          }
          for (const b of kos) {
            b.t -= dt;
            if (b.t <= 0 && dt) {
              if (b.s === 'down') {
                const [ty, tx] = TREES[b.to], d = Math.hypot((ty - b.y) * M, (tx - b.x) * M * k);
                b.s = 'walk'; b.t = Math.max(d / 1.5, 1); b.vy = (ty - b.y) / b.t; b.vx = (tx - b.x) / b.t; b.face = tx < b.x ? -1 : 1;
              }
              else if (b.s === 'walk') { b.tree = b.to; [b.y, b.x] = TREES[b.tree]; b.s = 'up'; b.t = 2.2; }
              else if (b.s === 'up' || b.s === 'sleep') { b.s = Math.random() < 0.75 ? 'chew' : 'scratch'; b.t = b.s === 'chew' ? rnd(3, 8) : rnd(1.5, 3); }
              else { b.s = 'sleep'; b.t = rnd(10, 35); if (Math.random() < 0.3) b.face = -b.face; }
            }
            if (b.s === 'walk') { b.y += b.vy * dt; b.x += b.vx * dt; }
            b.m.setLatLng([b.y, b.x]);
            cls(b.m, { w: b.face < 0, still: b.s !== 'walk' || !dt, ground: b.s === 'down' || b.s === 'walk', sleep: b.s === 'sleep', chew: b.s === 'chew' && !!dt, scratch: b.s === 'scratch' && !!dt });
          }
        } });
        { // spring and summer: a joey clinging to its mother
          const JOEY = '<g class="kc"><g class="ko"><circle cx="3.6" cy="8.2" r="1.7" fill="#a6a9ae"/><circle cx="2.3" cy="6.8" r="1" fill="#a6a9ae"/><circle cx="2.3" cy="6.8" r=".5" fill="#ece8e2"/>' +
            '<circle cx="4.7" cy="6.7" r="1" fill="#a6a9ae"/><circle cx="4.7" cy="6.7" r=".5" fill="#ece8e2"/><circle cx="3.7" cy="8.1" r=".28" fill="#111"/><ellipse cx="3.9" cy="8.8" rx=".5" ry=".6" fill="#222"/></g></g>';
          const pg = groups[groups.length - 1], ps = pg.step, joeys = [0, 1, 2].map(i => ({ m: mk('joey', [14, 14], [7, 27], JOEY), p: kos[i] }));
          pg.ms.push(...joeys.map(q => q.m));
          pg.step = function (dt) {
            ps.call(this, dt);
            const on = inSeason(901, 228);
            for (const q of joeys) {
              cls(q.m, { gone: !on });
              if (!on) continue;
              q.m.setLatLng([q.p.y, q.p.x]);
              cls(q.m, { w: q.p.face < 0, ground: q.p.s === 'down' || q.p.s === 'walk', still: true });
            }
          };
        }
      }

      // Crayfish in Bourne Creek under the Kilcunda Trestle Bridge: creeping along the bottom, antennae swaying,
      // stopping to pick at food with their claws, and now and then a tail-flip backwards to escape.
      {
        const P = path([[-38.55475, 145.48213], [-38.55482, 145.4817], [-38.55498, 145.48148], [-38.55526, 145.48141], [-38.5555, 145.48145]].map(c => L.latLng(c[0], c[1])));
        const CRAY = '<ellipse cx="10" cy="9.3" rx="7" ry=".7" fill="#000" opacity=".2"/>' +
          '<path class="cl" d="M8 7.5L7 9.6M10 7.6L9.6 9.7M12 7.5L12.4 9.6" stroke="#5a2a1f" stroke-width=".6" stroke-linecap="round"/>' +
          '<path d="M1 6.5L0 5L.2 8.2Z" fill="#a0492f"/><path d="M1 6.5C1.5 5 3 4.6 5 4.7L8 5V8H4C2.5 8 1.2 7.5 1 6.5Z" fill="#8a3a28"/>' +
          '<path d="M3 4.9V7.9M5 4.8V8" stroke="#5a2a1f" stroke-width=".4"/>' +
          '<path d="M7.5 5C9.5 4 13 4 15 5L16 6.5L15 8C13 8.5 9.5 8.5 7.5 8Z" fill="#9a4430"/>' +
          '<g class="cc"><path d="M15 6.5L18 5.6C19.2 5.3 19.8 6 19.4 6.7L18.2 7.2L16 7.3Z" fill="#a84c33"/></g>' +
          '<g class="ca"><path d="M15.5 5.2C17 3 18.5 1.5 20 .8M15.6 5.4C16.6 3.6 17.6 2.6 19 2.2" stroke="#7a3322" stroke-width=".5" fill="none"/></g>' +
          '<circle cx="15.2" cy="5.2" r=".38" fill="#111"/>';
        const crays = Array.from({ length: 3 }, (_, i) => ({ m: mk('crayfish c' + i, [20, 10], [10, 9], CRAY), d: rnd(2, 30), off: rnd(-2, 2), dir: Math.random() < 0.5 ? -1 : 1, s: 'rest', t: rnd(1, 4) }));
        groups.push({ box: P.box.pad(0.5), ms: crays.map(b => b.m), step(dt) {
          for (const b of crays) {
            b.t -= dt;
            if (b.t <= 0 && dt) {
              const r = Math.random();
              if (b.s === 'flip') { b.s = 'rest'; b.t = rnd(2, 5); }
              else if (b.s !== 'rest') { b.s = 'rest'; b.t = rnd(1.5, 5); }
              else if (r < 0.5) { b.s = 'walk'; b.t = rnd(2, 6); if (Math.random() < 0.4) b.dir = -b.dir; }
              else if (r < 0.88) { b.s = 'pick'; b.t = rnd(2, 5); }
              else { b.s = 'flip'; b.t = 0.35; } // shoots backwards, tail first
            }
            if (b.s === 'walk') b.d += b.dir * 0.6 * dt;
            if (b.s === 'flip') b.d -= b.dir * 6 * dt;
            if (b.d < 0 || b.d > 35) { b.d = clamp(b.d, 0, 35); b.dir = b.d <= 0 ? 1 : -1; }
            const p = P.at(b.d, b.off);
            b.m.setLatLng(p.ll);
            cls(b.m, { w: b.dir * p.east < 0, still: (b.s !== 'walk' && b.s !== 'flip') || !dt, pick: b.s === 'pick' && !!dt });
          }
        } });
      }

      // Great white sharks off the Nobbies, where they hunt the fur seals of Seal Rocks: slow wandering loops,
      // the dorsal fin cutting the surface with a small wake, long spells out of sight, and the odd sudden burst.
      {
        const C = [-38.5210, 145.1095], k = Math.cos(C[0] * Math.PI / 180);
        const FIN = '<path class="fw" d="M0 7.2L5.5 6.2M0 5.4L5.5 6.2" stroke="#fff" stroke-width=".6" fill="none" opacity=".8"/>' +
          '<path d="M5 7L9.6 .6C10.2 .2 10.6 .5 10.5 1.2L11.2 7Z" fill="#56626b"/><path d="M9.6 .6L11.2 7H10.2L9.9 1.4Z" fill="#8c979e"/>' +
          '<path d="M1.5 7L2.4 4.6L3.2 7Z" fill="#56626b"/><path d="M1 7.4Q8 6.6 16 7.4" stroke="#fff" stroke-width=".6" fill="none" opacity=".75"/>';
        const sharks = Array.from({ length: 2 }, () => ({ m: mk('shark', [16, 8], [8, 7], FIN), n: rnd(-40, 40), e: rnd(-100, 100), h: rnd(0, Math.PI * 2),
          s: 'fin', t: rnd(5, 15), burst: 0 }));
        groups.push({ box: L.latLngBounds([[C[0] - 0.003, C[1] - 0.004], [C[0] + 0.003, C[1] + 0.004]]), ms: sharks.map(b => b.m), step(dt) {
          for (const b of sharks) {
            b.t -= dt;
            if (b.t <= 0 && dt) { b.s = b.s === 'fin' ? 'under' : 'fin'; b.t = b.s === 'fin' ? rnd(10, 22) : rnd(3, 8); }
            if (dt && b.burst <= 0 && Math.random() < dt / 45) b.burst = 1.5;
            b.burst -= dt;
            // a loop stretched along the coast, 70 m or more off the rocks
            const far = Math.hypot(b.n * 1.6, b.e) > 150, home = Math.atan2(-b.n, -b.e);
            b.h += (far ? Math.atan2(Math.sin(home - b.h), Math.cos(home - b.h)) * 0.5 : rnd(-0.35, 0.35)) * dt; // wander, turn back if too far
            const sp = b.burst > 0 ? 9 : 3;
            b.e += Math.cos(b.h) * sp * dt; b.n += Math.sin(b.h) * sp * dt;
            b.m.setLatLng([C[0] + b.n / M, C[1] + b.e / (M * k)]);
            cls(b.m, { w: Math.cos(b.h) < 0, gone: b.s === 'under', still: !dt });
          }
        } });
      }

      // ---- batch 3: shearwaters, Churchill Island farm, surfers, kitesurfers, a dinosaur, the ferry, curlews, Frenchmen
      {
      const FERRY = [[-38.44615,145.23974],[-38.39494,145.24142],[-38.39359,145.24125],[-38.39184,145.24091],[-38.39036,145.24057],[-38.38592,145.23834],[-38.37798,145.23353],[-38.37375,145.2301],[-38.37267,145.22812],[-38.37213,145.22683],[-38.37213,145.22572],[-38.37218,145.22518],[-38.37224,145.22473],[-38.37213,145.22495],[-38.37179,145.22563],[-38.37166,145.22666],[-38.38314,145.27071],[-38.38364,145.26958],[-38.38431,145.26769],[-38.38579,145.26374],[-38.38794,145.26117],[-38.39158,145.25876],[-38.39413,145.25756],[-38.44615,145.23974]];
      const SURF = [[[-38.53884,145.33282],[-38.54004,145.33434],[-38.54138,145.33585],[-38.54245,145.33695],[-38.54359,145.33809],[-38.54485,145.33932],[-38.54582,145.34025],[-38.54666,145.34107],[-38.54798,145.34232],[-38.54931,145.3435]], [[-38.50713,145.27013],[-38.50686,145.2701],[-38.50677,145.27016],[-38.50674,145.27022],[-38.50676,145.27032],[-38.50689,145.27043],[-38.50683,145.27053],[-38.50673,145.27062],[-38.50664,145.27058],[-38.50653,145.27044],[-38.50627,145.27035],[-38.50593,145.2703],[-38.50573,145.27036],[-38.5056,145.27048],[-38.50549,145.27073],[-38.50544,145.2711],[-38.50544,145.27129],[-38.50549,145.27156],[-38.50552,145.27173],[-38.50567,145.27193],[-38.50584,145.27193],[-38.50612,145.27185],[-38.50621,145.27186],[-38.50629,145.27198],[-38.50623,145.27217],[-38.5061,145.27241],[-38.50609,145.27255],[-38.50614,145.2727],[-38.50624,145.27273],[-38.50637,145.27271],[-38.50654,145.27253],[-38.50668,145.27228],[-38.50688,145.27209],[-38.50713,145.27205],[-38.50723,145.272],[-38.50749,145.27201],[-38.50766,145.27209],[-38.5078,145.27229],[-38.50789,145.27257],[-38.50794,145.27293],[-38.50817,145.27331],[-38.50847,145.27363],[-38.50847,145.27391],[-38.50857,145.27409],[-38.50873,145.27409],[-38.50882,145.27434],[-38.50905,145.27474],[-38.50923,145.27494],[-38.5093,145.27509],[-38.50934,145.27534],[-38.50934,145.27566],[-38.50935,145.27601],[-38.50931,145.27631],[-38.50923,145.27643],[-38.50917,145.27662],[-38.50923,145.27679],[-38.50944,145.2768],[-38.50962,145.27682],[-38.50979,145.27692],[-38.50986,145.27712],[-38.5098,145.27739],[-38.5097,145.27784],[-38.50957,145.27831],[-38.50959,145.27866],[-38.50956,145.27887],[-38.50942,145.27903],[-38.50928,145.27928],[-38.50941,145.2796],[-38.50963,145.28001],[-38.50983,145.28031],[-38.51009,145.28056],[-38.51063,145.27998],[-38.51098,145.27975],[-38.51144,145.27981],[-38.51163,145.2797],[-38.51173,145.27998],[-38.51192,145.28008],[-38.51215,145.28019],[-38.51213,145.28041],[-38.51197,145.28044],[-38.51186,145.2808],[-38.51189,145.28097],[-38.51163,145.28105],[-38.51165,145.28126],[-38.5113,145.28136],[-38.51127,145.28158],[-38.51049,145.2818],[-38.5104,145.28251],[-38.51036,145.28315],[-38.51038,145.28383],[-38.51046,145.28442],[-38.51065,145.28521],[-38.51089,145.28598],[-38.51129,145.28714],[-38.51162,145.28801],[-38.51203,145.28895],[-38.51243,145.28981],[-38.51276,145.29054],[-38.51304,145.29105],[-38.5133,145.29106],[-38.5134,145.29122],[-38.51346,145.29153],[-38.51342,145.2917],[-38.51339,145.29191],[-38.51351,145.29236],[-38.5137,145.29283],[-38.51407,145.29294],[-38.51424,145.29315],[-38.51441,145.29349],[-38.51448,145.2937],[-38.51451,145.29401],[-38.5145,145.2943],[-38.51432,145.29461]], [[-38.6797,145.60813],[-38.67924,145.6081],[-38.67875,145.60816],[-38.67833,145.60859],[-38.67732,145.60967],[-38.67688,145.61131],[-38.67695,145.61299],[-38.67634,145.61327],[-38.67679,145.61436],[-38.6766,145.61569],[-38.67621,145.61592],[-38.67608,145.61699],[-38.67642,145.61787],[-38.67583,145.61828],[-38.67469,145.61718],[-38.67439,145.61821],[-38.6747,145.61889],[-38.67381,145.61902],[-38.67386,145.61958],[-38.6745,145.61947],[-38.67568,145.62022],[-38.67523,145.6228],[-38.67484,145.62253],[-38.6748,145.62252],[-38.6739,145.62249],[-38.67358,145.62295],[-38.67298,145.62536],[-38.67301,145.62712],[-38.67303,145.62806],[-38.67331,145.62852],[-38.67378,145.62967],[-38.67402,145.62976]]]; // Woolamai, Smiths Beach, Cape Paterson
      const KITE = [[-38.63549,145.73399],[-38.63529,145.73488],[-38.63498,145.73485],[-38.63479,145.7351],[-38.63469,145.73526],[-38.63474,145.73644],[-38.63515,145.73791],[-38.63518,145.73874],[-38.63497,145.73944],[-38.63499,145.74077],[-38.63523,145.74261],[-38.63552,145.74399],[-38.63557,145.74469],[-38.63555,145.74542],[-38.63558,145.74655],[-38.63563,145.74763],[-38.63555,145.74828],[-38.63545,145.74899],[-38.6353,145.74958]];
      const FI_ROADS = [[[-38.38465,145.28835],[-38.38495,145.29095]],[[-38.3451,145.47135],[-38.34622,145.47111],[-38.34663,145.47092]],[[-38.29581,145.30299],[-38.29651,145.30904],[-38.29689,145.31234]],[[-38.38967,145.38662],[-38.38957,145.38631],[-38.38936,145.38618],[-38.38902,145.38618]],[[-38.3227,145.38326],[-38.32262,145.38394],[-38.32644,145.4161]],[[-38.33925,145.32009],[-38.3397,145.32026],[-38.34,145.32028],[-38.34037,145.32046],[-38.34072,145.32055],[-38.34093,145.32051]],[[-38.34515,145.42358],[-38.35507,145.42167],[-38.36314,145.42011]],[[-38.40349,145.34658],[-38.39976,145.34728],[-38.39498,145.34823]],[[-38.31226,145.42863],[-38.31182,145.42839],[-38.31154,145.42815],[-38.31145,145.42803],[-38.31107,145.42806],[-38.31094,145.42816],[-38.31084,145.42839],[-38.31071,145.4288]],[[-38.35838,145.35741],[-38.35836,145.35743],[-38.35835,145.35748],[-38.35836,145.3576],[-38.35845,145.35844],[-38.35855,145.3592],[-38.35864,145.35996]],[[-38.34999,145.27791],[-38.34994,145.27824],[-38.34989,145.27865],[-38.34987,145.27916],[-38.34991,145.27952],[-38.34999,145.27986],[-38.35002,145.28005],[-38.3501,145.28016],[-38.35018,145.28033]],[[-38.32517,145.29367],[-38.32388,145.29347],[-38.3212,145.29231]],[[-38.31716,145.36088],[-38.31726,145.36087],[-38.32857,145.35859]],[[-38.37629,145.31419],[-38.37677,145.31848],[-38.37718,145.32173]],[[-38.32692,145.45352],[-38.32643,145.45399],[-38.32623,145.45407]],[[-38.36245,145.3912],[-38.36299,145.39578],[-38.3634,145.39576]],[[-38.36372,145.45114],[-38.35996,145.45449],[-38.35761,145.4575]],[[-38.40932,145.32254],[-38.40973,145.3218],[-38.40994,145.32154],[-38.41036,145.32121]],[[-38.35921,145.30802],[-38.35905,145.30821],[-38.35888,145.30827],[-38.35873,145.30821],[-38.3585,145.30805],[-38.3584,145.30797],[-38.35831,145.30795],[-38.35821,145.30794],[-38.35792,145.30794],[-38.35786,145.30796],[-38.35785,145.30803],[-38.35786,145.30819],[-38.35786,145.30878]],[[-38.33682,145.42408],[-38.33465,145.42425],[-38.33262,145.42484]],[[-38.38093,145.35868],[-38.38125,145.36145]],[[-38.41603,145.34725],[-38.41889,145.34937],[-38.41913,145.34953]],[[-38.39347,145.30851],[-38.39788,145.30748]],[[-38.32091,145.3244],[-38.32442,145.32371]],[[-38.3381,145.37791],[-38.33703,145.36884],[-38.33665,145.36542]],[[-38.36955,145.27853],[-38.3697,145.27871],[-38.36983,145.27891],[-38.36989,145.27904],[-38.3699,145.27912],[-38.36989,145.27921],[-38.36984,145.27933],[-38.36976,145.27944],[-38.36971,145.27956],[-38.36958,145.28],[-38.36935,145.28055]],[[-38.34212,145.34222],[-38.34219,145.34266],[-38.34235,145.34427]],[[-38.3724,145.33378],[-38.36493,145.33508],[-38.36084,145.33579]],[[-38.3373,145.39465],[-38.33695,145.39628],[-38.33645,145.39936]],[[-38.34583,145.43931],[-38.34513,145.44082]]];
      const FI_NAMES = ["Eighth Avenue","Albion Track","Bullock Road","Barge Access Road","Causeway Road","Clump Road","Rain Point Gartsides Track","Long Point Road","Gartsides Track","Scotchmans Road"];

        const kOf = lat => Math.cos(lat * Math.PI / 180);
        const P2 = a => path(a.map(c => L.latLng(c[0], c[1])));

        // Short-tailed shearwaters coming home to the Cape Woolamai rookery: streams of birds in from the sea,
        // swirling over the dunes on stiff banking wings, then dropping into their burrows.
        {
          const C = [-38.5570, 145.3490], k = kOf(C[0]);
          const BIRD = '<g class="sb2"><path d="M1 3.2C3.5 2.2 5.5 2.6 7 3.6C8.5 2.6 10.5 2.2 13 3.2C10.6 3.4 8.8 4 7.6 5.2H6.4C5.2 4 3.4 3.4 1 3.2Z" fill="#3b3430"/>' +
            '<ellipse cx="7" cy="4.4" rx="1.5" ry=".9" fill="#2e2824"/><path d="M8.2 4.2L9.4 4.4L8.2 4.7Z" fill="#2e2824"/></g>';
          const birds = Array.from({ length: 22 }, () => ({ m: mk('shearwater', [14, 7], [7, 4], BIRD), s: 'sea', t: rnd(0, 25), n: 0, e: 0, a: 0, r: 0, w: 0, laps: 0, tn: 0, te: 0, face: 1 }));
          groups.push({ box: L.latLngBounds([[C[0] - 0.004, C[1] - 0.006], [C[0] + 0.002, C[1] + 0.003]]), when: () => inSeason(923, 428), ms: birds.map(b => b.m), step(dt) {
            for (const b of birds) {
              b.t -= dt;
              if (b.s === 'sea' && b.t <= 0 && dt) { // set off from out at sea, south-west
                b.s = 'in'; const a = rnd(3.6, 4.4), d = rnd(500, 800); b.n = d * Math.sin(a); b.e = d * Math.cos(a);
                b.r = rnd(50, 140); b.a = Math.atan2(b.n, b.e); b.w = (Math.random() < 0.5 ? -1 : 1) * 14 / b.r; b.laps = rnd(1, 2.5) * Math.PI * 2;
              }
              let vn = 0, ve = 0;
              if (b.s === 'in') {
                const tn = b.r * Math.sin(b.a), te = b.r * Math.cos(b.a), d = Math.hypot(tn - b.n, te - b.e);
                if (d < 8) b.s = 'swirl';
                else { vn = (tn - b.n) / d * 14; ve = (te - b.e) / d * 14; }
              }
              if (b.s === 'swirl') {
                b.a += b.w * dt; b.laps -= Math.abs(b.w) * dt;
                const rr = b.r + Math.sin(b.a * 3) * 10, nn = rr * Math.sin(b.a), ne = rr * Math.cos(b.a);
                if (dt) { vn = (nn - b.n) / dt; ve = (ne - b.e) / dt; }
                if (b.laps <= 0) { b.s = 'land'; const a = rnd(0, Math.PI * 2), d = rnd(0, 70); b.tn = d * Math.sin(a); b.te = d * Math.cos(a); }
              }
              if (b.s === 'land') {
                const d = Math.hypot(b.tn - b.n, b.te - b.e);
                if (d < 3) { b.s = 'sea'; b.t = rnd(8, 30); }
                else { vn = (b.tn - b.n) / d * 9; ve = (b.te - b.e) / d * 9; }
              }
              b.n += vn * dt; b.e += ve * dt;
              if (ve) b.face = ve < 0 ? -1 : 1;
              b.m.setLatLng([C[0] + b.n / M, C[1] + b.e / (M * k)]);
              cls(b.m, { w: b.face < 0, gone: b.s === 'sea', still: !dt });
            }
          } });
        }

        // Grazing animals (used for the Churchill Island Highland cattle and the curlews):
        // stand, graze or probe head down, a few slow steps, always near home.
        const grazers = (kind, n, home, radius, size, anchor, html, speed, downState) => {
          const k = kOf(home[0]);
          const an = Array.from({ length: n }, (_, i) => ({ m: mk(kind + ' g' + (i % 3), size, anchor, html), y: home[0] + rnd(-radius, radius) / 2 / M,
            x: home[1] + rnd(-radius, radius) / 2 / (M * k), vy: 0, vx: 0, s: 'stand', t: rnd(0.5, 5), face: Math.random() < 0.5 ? 1 : -1 }));
          groups.push({ box: L.latLngBounds([[home[0] - radius * 2 / M, home[1] - radius * 2 / (M * k)], [home[0] + radius * 2 / M, home[1] + radius * 2 / (M * k)]]), ms: an.map(b => b.m), step(dt) {
            for (const b of an) {
              b.t -= dt;
              if (b.t <= 0 && dt) {
                const r = Math.random();
                if (b.s === 'walk') { b.s = Math.random() < 0.7 ? 'down' : 'stand'; b.t = b.s === 'down' ? rnd(3, 10) : rnd(1.5, 4); }
                else if (r < 0.4) {
                  const away = Math.hypot((b.y - home[0]) * M, (b.x - home[1]) * M * k);
                  const a = away > radius ? Math.atan2((home[0] - b.y) * M, (home[1] - b.x) * M * k) : rnd(0, Math.PI * 2), d = rnd(1, 4);
                  b.s = 'walk'; b.t = d / speed; b.vy = d * Math.sin(a) / M / b.t; b.vx = d * Math.cos(a) / (M * k) / b.t; b.face = Math.cos(a) < 0 ? -1 : 1;
                }
                else { b.s = r < 0.8 ? 'down' : 'stand'; b.t = b.s === 'down' ? rnd(3, 10) : rnd(1.5, 4); }
              }
              if (b.s === 'walk') { b.y += b.vy * dt; b.x += b.vx * dt; }
              b.m.setLatLng([b.y, b.x]);
              cls(b.m, { w: b.face < 0, still: b.s !== 'walk' || !dt, [downState]: b.s === 'down' });
            }
          } });
        };
        const LEG = (x, c, w = 1.6) => `<path d="M${x} 10.5V15.2" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
        grazers('cow', 3, [-38.4983, 145.3398], 25, [24, 16], [12, 15],
          '<ellipse cx="12" cy="15.3" rx="8" ry=".9" fill="#000" opacity=".2"/><g class="cl2">' + LEG(5.5, '#7a3e18', 2) + LEG(15.5, '#7a3e18', 2) + '</g>' +
          '<path class="ct" d="M3.2 7.5C2 8.5 1.6 10.5 1.8 12" stroke="#8a4a1f" stroke-width="1" fill="none" stroke-linecap="round"/>' +
          '<path d="M3 8C3 5.2 6 4.2 10 4.3C14 4.4 17 5 17.5 7.5L17.5 10.5C15.5 12 7 12.2 4 11C3.2 10.2 3 9.2 3 8Z" fill="#b5652b"/>' +
          '<path d="M4 6.5L5 5.6M6.5 5.2L7.4 4.4M9.5 4.9L10.2 4.2M12.5 4.9L13.2 4.3M15 5.4L15.8 4.8M5 10.8L4.6 11.8M8 11.5L7.8 12.4M11 11.6L10.9 12.5M14 11.3L14.2 12.2" stroke="#8e4719" stroke-width=".7" stroke-linecap="round"/>' +
          '<g class="cl2">' + LEG(7.5, '#8e4719', 2) + LEG(17, '#8e4719', 2) + '</g>' +
          '<g class="gh2"><path d="M16.5 6.2C18 4.8 20.5 4.8 21.8 6.2L22.6 9C22.4 10.2 21 10.6 19.8 10.3L17.4 9.4Z" fill="#c06c2e"/><ellipse cx="22.2" cy="9.2" rx="1.1" ry=".8" fill="#4a2a18"/>' +
          '<path d="M17.2 5.8C18.6 7.2 20.6 7.4 22 6.6C20.8 5.6 18.6 5 17.2 5.8Z" fill="#d88a4a"/>' +
          '<path d="M18.6 5.4C17.4 4 16.6 2.4 17.4 1.2M20.8 5.6C22.4 4.6 23.4 3 23 1.6" stroke="#efe2c4" stroke-width="1" fill="none" stroke-linecap="round"/></g>', 0.6, 'graze');
        // Eastern curlews on the Rhyll Inlet mudflats: slow steps, probing deep with that long curved bill.
        grazers('curlew', 5, [-38.4566, 145.3031], 40, [18, 14], [7, 13],
          '<ellipse cx="7" cy="13.3" rx="4" ry=".7" fill="#000" opacity=".2"/><g class="cl2"><path d="M6 9L5.4 13M8 9L8.6 13" stroke="#6f7478" stroke-width=".8" stroke-linecap="round"/></g>' +
          '<path d="M1.2 6.8L0 6.2L1.2 7.8Z" fill="#6b5a45"/><path d="M1.2 7C1.6 5 4 4 7 4.3C9.2 4.5 10.5 5.5 10.2 7.2C9.8 8.8 8 9.6 5.8 9.5C3.5 9.4 1.6 8.6 1.2 7Z" fill="#9c8464"/>' +
          '<path d="M3 6L4.5 5.4M5 7L6.6 6.4M7 5.6L8.4 5.2M4 8L5.4 7.6" stroke="#6b5a45" stroke-width=".5" stroke-linecap="round"/>' +
          '<g class="gh2"><path d="M9 5.4C9.6 3.6 10.6 2.6 11.8 2.6C12.8 2.7 13.2 3.5 12.8 4.3C12 4.6 11.2 5.2 10.6 6.4Z" fill="#a18a6a"/><circle cx="11.9" cy="3.4" r=".3" fill="#111"/>' +
          '<path d="M12.8 3.8C14.6 4.2 16.2 5.4 17.2 7.4" stroke="#3a2e24" stroke-width=".7" fill="none" stroke-linecap="round"/></g>', 0.4, 'probe');

        // Surfers at Woolamai, Smiths Beach and Cape Paterson: paddle out, sit waiting on the board, catch a wave and ride it
        // in on an angle, the odd wipeout, then paddle back out. The sea is to the right of each coastline.
        const SURFER = '<g class="sw2"><path d="M1 9.6Q7 7.8 13 9.6" stroke="#fff" stroke-width="1.4" fill="none" opacity=".9" stroke-linecap="round"/></g>' +
          '<path d="M1.5 9.2C4 8.6 9 8.6 12.5 9.2C9 9.8 4 9.8 1.5 9.2Z" fill="#f2e6c4" stroke="#c9b68a" stroke-width=".3"/>' +
          '<g class="pp"><path d="M3.5 8.2C5 7.4 8 7.4 9.5 8L9.4 8.8H3.6Z" fill="#1a1a1a"/><circle cx="10.3" cy="7.8" r=".9" fill="#d9a27a"/></g>' +
          '<g class="ps"><path d="M6.2 8.6L6.6 5.6C6.8 4.8 7.8 4.6 8.2 5.4L8.4 8.6Z" fill="#1a1a1a"/><circle cx="7.4" cy="4.2" r=".9" fill="#d9a27a"/><path d="M6.4 8.8L4.6 9.6M8.2 8.8L9.8 9.6" stroke="#1a1a1a" stroke-width=".7"/></g>' +
          '<g class="pr"><path d="M5 9L6.4 6.4L5.8 3.8C6.2 3 7 3 7.4 3.6L8.2 6.2L9.6 9" stroke="#1a1a1a" stroke-width="1" fill="none" stroke-linecap="round"/><circle cx="6.6" cy="2.6" r=".9" fill="#d9a27a"/>' +
          '<path d="M6.2 4.6L3.8 5.2M7.6 4.6L10.2 4" stroke="#1a1a1a" stroke-width=".6" stroke-linecap="round"/></g>';
        // [lineup near, lineup far, where a ride ends] in metres out to sea, and the stretch of coast used (fractions);
        // Cape Paterson sits past its rock shelves, on the straight open stretch towards Second Surf Beach
        const LINEUP = [[100, 150, 25, 0.35, 0.65], [100, 150, 25, 0.35, 0.65], [200, 260, 150, 0.79, 0.93]];
        SURF.forEach((line, zi) => {
          const [un, uf, inner, fLo, fHi] = LINEUP[zi] || LINEUP[0];
          if (line.length < 2) return;
          const P = P2(line), lo = P.len * fLo, hi = P.len * fHi;
          const guys = Array.from({ length: 7 }, (_, gi) => ({ extra: gi >= 3, m: mk('surfer', [14, 11], [7, 9], SURFER), d: rnd(lo, hi), off: -rnd(un, uf), s: 'sit', t: rnd(2, 12), vd: 0, vo: 0, face: 1 }));
          groups.push({ box: P.box.pad(0.3), ms: guys.map(b => b.m), step(dt) {
            const busy = inSeason(1221, 128); // summer holidays: more in the water
            for (const b of guys) {
              if (b.extra && !busy) { cls(b.m, { gone: true }); continue; }
              b.t -= dt;
              if (b.t <= 0 && dt) {
                const paddle = () => { const to = -rnd(un, uf); b.s = 'paddle'; b.vd = rnd(-0.4, 0.4); b.vo = -2; b.t = Math.max(1, (b.off - to) / 2); };
                if (b.s === 'sit') { b.s = 'ride'; b.t = rnd(4, 8); b.vd = (Math.random() < 0.5 ? -1 : 1) * 6; b.vo = 9; }
                else if (b.s === 'ride') { if (Math.random() < 0.3) { b.s = 'wipe'; b.t = 1.6; } else paddle(); }
                else if (b.s === 'wipe') paddle();
                else { b.s = 'sit'; b.t = rnd(6, 18); } // back out the back, waiting for a set
              }
              if (b.s === 'ride' || b.s === 'paddle') { b.d = clamp(b.d + b.vd * dt, lo, hi); b.off = clamp(b.off + b.vo * dt, -uf - 10, -inner); }
              if (b.s === 'ride' && b.off >= -inner) b.t = Math.min(b.t, 0.01);
              const p = P.at(b.d, b.off);
              b.m.setLatLng(p.ll);
              if (b.s === 'ride') b.face = b.vd * p.east < 0 ? -1 : 1;
              cls(b.m, { w: b.face < 0, still: !dt, sit: b.s === 'sit' || !dt, ride: b.s === 'ride' && !!dt, paddle: b.s === 'paddle' && !!dt, gone: b.s === 'wipe' });
            }
          } });
        });

        // Kitesurfers on Anderson Inlet, Inverloch: reaching back and forth across the inlet, a pause to turn at
        // each end, and now and then a big jump. The inlet is to the right of the shoreline.
        if (KITE.length > 1) {
          const P = P2(KITE);
          const KITER = c => `<path d="M2 4.5C5 1 15 1 18 4.5" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
            '<path d="M2.6 5L9.4 18.8M17.4 5L10.6 18.8" stroke="#555" stroke-width=".25"/>' +
            '<g class="kr"><path d="M8.5 22.6L13.5 22" stroke="#222" stroke-width="1.1" stroke-linecap="round"/><path d="M10 22.2L10.6 19.6L10 17.4C10.2 16.6 11 16.6 11.2 17.2L11.6 19.6L12.4 22" stroke="#1a1a1a" stroke-width=".9" fill="none" stroke-linecap="round"/>' +
            '<circle cx="10.4" cy="16.4" r=".8" fill="#d9a27a"/><path d="M10.6 18.4L10 18.8" stroke="#1a1a1a" stroke-width=".6"/></g>' +
            '<path class="ksp" d="M6 23.2Q8.5 22.2 10 23.4" stroke="#fff" stroke-width=".9" fill="none" opacity=".9"/><path d="M4 23.6Q11 22.8 18 23.6" stroke="#fff" stroke-width=".5" fill="none" opacity=".7"/>';
          const kit = ['#ff3d7f', '#2ec4b6', '#ffb703', '#6a4cff', '#ff6b35', '#00b4d8', '#e63946'].map((c, ci) => ({ extra: ci >= 3, m: mk('kiter', [20, 24], [10, 23], KITER(c)), d: rnd(0.2, 0.8) * P.len, off: -rnd(150, 350), dir: Math.random() < 0.5 ? -1 : 1, s: 'ride', t: rnd(3, 8) }));
          groups.push({ box: P.box.pad(0.5), ms: kit.map(b => b.m), step(dt) {
            const windy = inSeason(1201, 228) && today().h >= 12 && today().h < 19; // summer afternoons: the sea breeze fills in
            for (const b of kit) {
              if (b.extra && !windy) { cls(b.m, { gone: true }); continue; }
              b.t -= dt;
              if (b.t <= 0 && dt) {
                if (b.s === 'ride') { b.s = Math.random() < 0.3 ? 'jump' : 'ride'; b.t = b.s === 'jump' ? 1.4 : rnd(3, 8); }
                else if (b.s === 'jump') { b.s = 'ride'; b.t = rnd(3, 8); }
                else { b.s = 'ride'; b.t = rnd(3, 8); }
              }
              if (b.s === 'ride' || b.s === 'jump') {
                b.d += b.dir * 10 * dt; b.off = clamp(b.off + rnd(-2, 2) * dt, -380, -120);
                if (b.d < P.len * 0.05 || b.d > P.len * 0.95) { b.d = clamp(b.d, P.len * 0.05, P.len * 0.95); b.dir = -b.dir; b.s = 'turn'; b.t = 1.2; }
              }
              const p = P.at(b.d, b.off);
              b.m.setLatLng(p.ll);
              cls(b.m, { w: b.dir * p.east < 0, still: b.s === 'turn' || !dt, jump: b.s === 'jump' && !!dt, gone: false });
            }
          } });
        }

        // A small dinosaur on the rocks at Eagles Nest, Inverloch, where Australia's first dinosaur bone was found
        // in 1903: quick dashes, a stop to look round with a head bob, a sniff at the ground.
        {
          const HOME = [-38.6688, 145.6713], k = kOf(HOME[0]);
          const DINO = '<ellipse cx="11" cy="13.3" rx="6" ry=".8" fill="#000" opacity=".22"/>' +
            '<g class="dl1"><path d="M9.5 8.5L8.6 11.2L9.4 13" stroke="#4d5a2e" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
            '<path d="M.5 6.2C3 6.4 6 6.8 8 7.2L8 9.2C5 8.8 2.5 7.6 .5 6.2Z" fill="#6f7f3f"/>' +
            '<path d="M7 7C7.6 5.2 10 4.6 12.5 5.2C14 5.6 14.6 7 14 8.4C13 9.8 10 10.2 8.4 9.6C7.4 9.2 7 8.2 7 7Z" fill="#7d8f47"/>' +
            '<path d="M8.5 6.2L9.4 5.6M10.6 5.4L11.4 5.1M12.6 5.6L13.2 5.5" stroke="#5a6a2c" stroke-width=".6" stroke-linecap="round"/>' +
            '<g class="dl2"><path d="M11 9.2L10.6 11.4L11.6 13" stroke="#5f6d36" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
            '<path d="M13.4 8L14.6 9.4" stroke="#5f6d36" stroke-width=".6" stroke-linecap="round"/>' +
            '<g class="dh"><path d="M12.8 5.6C13.6 4 14.6 2.8 16 2.6C17.4 2.4 19.2 3 19.8 3.8C19.6 4.6 18.4 4.8 17.2 4.8C16.2 5 15.2 6 14.4 7Z" fill="#8a9c52"/>' +
            '<circle cx="16.4" cy="3.3" r=".4" fill="#111"/><path d="M17.6 4.5L19.6 4" stroke="#4d5a2e" stroke-width=".3"/></g>';
          const m = mk('dino', [22, 14], [11, 13], DINO);
          let y = HOME[0], x = HOME[1], vy = 0, vx = 0, s = 'look', t = rnd(1, 3), face = 1;
          groups.push({ box: L.latLngBounds([[HOME[0] - 3e-4, HOME[1] - 3e-4], [HOME[0] + 3e-4, HOME[1] + 3e-4]]), ms: [m], step(dt) {
            t -= dt;
            if (t <= 0 && dt) {
              const r = Math.random();
              if (s === 'dash') { s = r < 0.6 ? 'look' : 'sniff'; t = rnd(1, 3); }
              else if (r < 0.55) {
                const away = Math.hypot((y - HOME[0]) * M, (x - HOME[1]) * M * k);
                const a = away > 20 ? Math.atan2((HOME[0] - y) * M, (HOME[1] - x) * M * k) + rnd(-0.6, 0.6) : rnd(0, Math.PI * 2), d = rnd(4, 12);
                s = 'dash'; t = d / 6; vy = d * Math.sin(a) / M / t; vx = d * Math.cos(a) / (M * k) / t; face = Math.cos(a) < 0 ? -1 : 1;
              }
              else { s = r < 0.8 ? 'look' : 'sniff'; t = rnd(1, 3); }
            }
            if (s === 'dash') { y += vy * dt; x += vx * dt; }
            m.setLatLng([y, x]);
            cls(m, { w: face < 0, still: s !== 'dash' || !dt, look: s === 'look' && !!dt, sniff: s === 'sniff' });
          } });
        }

        // ---- timetabled services: the Western Port ferry and the Cowes - Wonthaggi bus run on their real
        // timetables (Melbourne time), with the right timetable for weekdays, weekends and public holidays,
        // and lights on after dark.
        const melb = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', year: 'numeric', month: 'numeric', day: 'numeric',
          hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23', weekday: 'short' });
        let clock = null;
        const now = () => { // Melbourne wall time, read properly once a minute
          const t = Date.now();
          if (!clock || t - clock.at > 60000 || t < clock.at) {
            const p = Object.fromEntries(melb.formatToParts(new Date(t)).map(x => [x.type, x.value]));
            clock = { at: t, y: +p.year, mo: +p.month, d: +p.day, wd: p.weekday, min: +p.hour * 60 + +p.minute + +p.second / 60 };
          }
          return { ...clock, min: clock.min + (t - clock.at) / 60000 };
        };
        const holidays = y => { // Victorian public holidays, month*100+day: 'sun' for Good Friday and Christmas Day, else 'hol'
          const md = ms => { const d = new Date(ms); return (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
          const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
            h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
            easter = Date.UTC(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
          const dow = (mo, dd) => new Date(Date.UTC(y, mo - 1, dd)).getUTCDay();
          const nth = (mo, wd, n) => mo * 100 + 1 + ((wd - dow(mo, 1) + 7) % 7) + (n - 1) * 7;
          const H = { 101: 'hol', 126: 'hol', 425: 'hol', 1225: 'sun', 1226: 'hol' };
          H[md(easter - 2 * 864e5)] = 'sun'; H[md(easter - 864e5)] = 'hol'; H[md(easter)] = 'hol'; H[md(easter + 864e5)] = 'hol';
          H[nth(3, 1, 2)] = 'hol'; H[nth(6, 1, 2)] = 'hol'; H[nth(11, 2, 1)] = 'hol'; // Labour Day, King's Birthday, Melbourne Cup
          if (dow(1, 1) === 6) H[103] = 'hol'; else if (dow(1, 1) === 0) H[102] = 'hol';
          if (dow(12, 25) === 6) { H[1227] = 'hol'; H[1228] = 'hol'; } else if (dow(12, 25) === 0) H[1227] = 'hol'; else if (dow(12, 25) === 5) H[1228] = 'hol';
          return H;
        };
        const hcache = {};
        const dayKind = w => {
          const h = (hcache[w.y] ||= holidays(w.y))[w.mo * 100 + w.d];
          return { ferry: h === 'sun' || w.wd === 'Sun' ? 'su' : h || w.wd === 'Sat' ? 'sa' : 'wd',
            bus: h || w.wd === 'Sat' || w.wd === 'Sun' ? 'we' : 'wd', fri: w.wd === 'Fri' && !h };
        };
        const hm = s => { const [h, m] = s.split(':'); return +h * 60 + +m; };

        // The ferry (Western Port Ferries timetable, January 2027): Stony Point, Tankerton (French Island) and Cowes.
        // A boat sits at the pier for ten minutes before each sailing (unless it has only just come in), moves
        // on the real route, and shows its navigation and cabin lights after dark. Weekday public holidays run
        // the Saturday times; Good Friday and Christmas Day the Sunday times.
        {
          const rev = a => a.slice().reverse();
          const LEG = { 'PI>SP': FERRY.slice(0, 13), 'SP>FI': FERRY.slice(12, 17), 'FI>PI': FERRY.slice(16) };
          LEG['SP>PI'] = rev(LEG['PI>SP']); LEG['FI>SP'] = rev(LEG['SP>FI']); LEG['PI>FI'] = rev(LEG['FI>PI']);
          const PATH = Object.fromEntries(Object.entries(LEG).map(([k, v]) => [k, P2(v)]));
          const T = s => s ? s.split(' ').map(hm) : [];
          const SAIL = [ // route, minutes, weekday, Saturday, Sunday
            ['SP>FI', 15, '7:10 7:50 10:00 11:50 14:35 16:15 17:15 19:20', '7:40 10:00 12:00 14:00 15:40 16:30 18:15', '8:15 10:15 12:00 14:20 16:05 16:45 18:15'],
            ['FI>SP', 15, '7:30 9:00 10:20 12:10 15:45 16:35 18:30 19:30', '9:00 11:20 12:20 15:10 16:00 17:55 18:30', '9:30 11:35 13:05 15:35 16:25 18:00 18:30'],
            ['FI>PI', 15, '8:05 14:55 17:35', '7:55 10:20 14:20 16:50', '8:35 10:35 12:15 14:35 17:05'],
            ['PI>FI', 15, '8:35 15:20 18:00', '8:30 10:50 14:45 17:25', '9:00 11:05 12:40 15:05 17:35'],
            ['SP>PI', 30, '10:45', '', ''], ['PI>SP', 30, '11:10', '', '']].map(([r, dur, wd, sa, su]) => ({ r, dur, wd: T(wd), sa: T(sa), su: T(su) }));
          const SUMMER = [{ r: 'SP>PI', dur: 30, at: hm('12:30') }, { r: 'PI>SP', dur: 30, at: hm('13:00') }]; // weekdays 27 Dec to 31 Jan only
          const ART = '<path class="fwk" d="M0 11.6Q5 10.6 9 11.8" stroke="#fff" stroke-width="1" fill="none" opacity=".85"/>' +
            '<path d="M4 8.5H28L25.5 12H6.5Z" fill="#173b6b"/><path d="M4 8.5H28L27.6 9.4H4.5Z" fill="#fff"/>' +
            '<path d="M9 8.5V5.5C9 5 9.4 4.6 9.9 4.6H22C22.6 4.6 23 5 23.2 5.6L24.2 8.5Z" fill="#f4f4f0"/>' +
            '<path class="fwin" d="M10.5 5.6H13M14 5.6H16.5M17.5 5.6H20M21 5.6H22.6" stroke="#2b5f8a" stroke-width="1.1"/>' +
            '<path d="M14 4.6V2.6H17V4.6Z" fill="#d23a2f"/>' +
            '<g class="fln"><circle cx="27.4" cy="8.2" r=".85" fill="#3cff6a"/><circle cx="4.8" cy="8.2" r=".85" fill="#ff3c3c"/><circle cx="15.5" cy="2" r=".75" fill="#fff"/></g>' +
            '<path d="M2 12.4Q15 11.6 30 12.4" stroke="#fff" stroke-width=".6" fill="none" opacity=".7"/>';
          const boats = [0, 1, 2].map(() => mk('ferry', [30, 14], [15, 12], ART));
          const from = x => x.r.slice(0, 2), to = x => x.r.slice(3);
          groups.push({ box: L.latLngBounds(FERRY).pad(0.05), ms: boats, step(dt) {
            const w = now(), kind = dayKind(w).ferry, t = w.min, md = w.mo * 100 + w.d, lit = isNight();
            const trips = [];
            for (const s of SAIL) for (const at of s[kind]) trips.push({ r: s.r, dur: s.dur, at });
            if (kind === 'wd' && (md >= 1227 || md <= 131)) trips.push(...SUMMER);
            // a boat that has just come in stays at the pier until its next sailing (no second boat appears)
            const live = trips.filter(x => {
              const justIn = trips.some(y => to(y) === from(x) && y.at + y.dur >= x.at - 10 && y.at + y.dur <= x.at + 0.5);
              const next = trips.filter(y => from(y) === to(x) && y.at >= x.at + x.dur - 0.5 && y.at <= x.at + x.dur + 12).map(y => y.at);
              return t >= x.at - (justIn ? 0 : 10) && t < (next.length ? Math.min(...next) : x.at + x.dur + 2);
            }).slice(0, boats.length);
            boats.forEach((m, i) => {
              const x = live[i];
              if (!x) { cls(m, { gone: true, still: true }); return; }
              const f = clamp((t - x.at) / x.dur, 0, 1), e = f * f * (3 - 2 * f), P = PATH[x.r], p = P.at(e * P.len);
              m.setLatLng(p.ll);
              cls(m, { gone: false, w: p.east < 0, still: f <= 0 || f >= 1 || !dt, lit });
            });
          } });
        }

        // The Cowes - Anderson - Wonthaggi bus (PTV timetable 2026-27, pre-booked trips left out), on its real route
        // both ways at once: stop to stop at the timetabled times, with headlights and lit windows after dark.
        // Weekends and public holidays run the weekend times.
        {
      const BUS_PATH = [[-38.45197,145.24007],[-38.45231,145.24007],[-38.45231,145.23926],[-38.45257,145.23897],[-38.45292,145.23897],[-38.45342,145.23896],[-38.45384,145.23896],[-38.45418,145.23896],[-38.45452,145.23896],[-38.45515,145.23897],[-38.45575,145.23897],[-38.45607,145.23903],[-38.45647,145.23897],[-38.4568,145.23897],[-38.45756,145.23897],[-38.45814,145.23897],[-38.45848,145.23897],[-38.45911,145.23897],[-38.45977,145.23897],[-38.46037,145.23897],[-38.46089,145.23897],[-38.46247,145.23897],[-38.46313,145.23897],[-38.46355,145.239],[-38.46422,145.23897],[-38.46532,145.23897],[-38.4662,145.23897],[-38.46741,145.23897],[-38.4689,145.23897],[-38.47114,145.23898],[-38.47279,145.23895],[-38.47362,145.23896],[-38.47483,145.23897],[-38.47823,145.23895],[-38.47867,145.23896],[-38.47929,145.23905],[-38.47966,145.23915],[-38.47996,145.23929],[-38.48037,145.23954],[-38.48071,145.23983],[-38.48102,145.23999],[-38.48132,145.2396],[-38.48159,145.23928],[-38.48192,145.23905],[-38.48232,145.23894],[-38.48857,145.23893],[-38.49092,145.23893],[-38.49253,145.23892],[-38.49459,145.23892],[-38.49515,145.23893],[-38.49567,145.23892],[-38.49655,145.23892],[-38.49667,145.24271],[-38.49669,145.24402],[-38.4967,145.25079],[-38.4967,145.25373],[-38.49668,145.25616],[-38.49667,145.25758],[-38.49698,145.26083],[-38.49705,145.2615],[-38.49718,145.26281],[-38.49743,145.26517],[-38.49758,145.26669],[-38.49782,145.26904],[-38.49791,145.2699],[-38.49811,145.27184],[-38.49808,145.27265],[-38.49783,145.27302],[-38.49774,145.27343],[-38.49814,145.27373],[-38.49849,145.27394],[-38.49909,145.27456],[-38.49976,145.27547],[-38.5008,145.2775],[-38.50138,145.2786],[-38.50204,145.27989],[-38.5029,145.2816],[-38.5048,145.28538],[-38.50572,145.28719],[-38.50665,145.28903],[-38.50788,145.29149],[-38.50854,145.29278],[-38.50908,145.29389],[-38.51047,145.29666],[-38.51106,145.2978],[-38.51162,145.29888],[-38.51193,145.29948],[-38.51226,145.30023],[-38.51244,145.30081],[-38.5127,145.30177],[-38.513,145.30288],[-38.51336,145.30426],[-38.51352,145.30487],[-38.51367,145.30542],[-38.5142,145.30744],[-38.51449,145.30857],[-38.51534,145.31179],[-38.51596,145.31413],[-38.51661,145.31657],[-38.51798,145.32195],[-38.51891,145.32557],[-38.51939,145.32729],[-38.52035,145.33092],[-38.52048,145.3318],[-38.52056,145.3323],[-38.52064,145.33286],[-38.52079,145.33338],[-38.52073,145.33392],[-38.52078,145.33446],[-38.52086,145.33513],[-38.52082,145.33589],[-38.5207,145.33651],[-38.52062,145.33721],[-38.52037,145.33846],[-38.5202,145.33933],[-38.52006,145.33996],[-38.51976,145.34069],[-38.5193,145.34127],[-38.51893,145.34157],[-38.5172,145.34242],[-38.51689,145.34261],[-38.51653,145.34292],[-38.51623,145.3433],[-38.51603,145.34367],[-38.51583,145.34417],[-38.51565,145.34472],[-38.51544,145.34542],[-38.51519,145.34619],[-38.51496,145.34695],[-38.5148,145.34771],[-38.51472,145.34837],[-38.51469,145.34913],[-38.51468,145.34956],[-38.51469,145.35011],[-38.51468,145.35173],[-38.51468,145.35299],[-38.51456,145.3534],[-38.51463,145.35392],[-38.51464,145.3546],[-38.51462,145.35693],[-38.51473,145.35762],[-38.51486,145.35803],[-38.51502,145.35839],[-38.51562,145.35946],[-38.51691,145.36157],[-38.51859,145.36442],[-38.52011,145.367],[-38.52039,145.36748],[-38.52056,145.36811],[-38.52066,145.36859],[-38.52092,145.36893],[-38.52085,145.37027],[-38.52069,145.37143],[-38.52061,145.37211],[-38.52059,145.37251],[-38.52064,145.37303],[-38.52055,145.37346],[-38.52068,145.37439],[-38.52081,145.37543],[-38.52117,145.3783],[-38.52142,145.38036],[-38.52163,145.38188],[-38.52177,145.3829],[-38.52196,145.38454],[-38.52201,145.385],[-38.52203,145.38545],[-38.52203,145.38602],[-38.52197,145.3867],[-38.52183,145.38737],[-38.52168,145.38792],[-38.52117,145.38939],[-38.52101,145.38998],[-38.52086,145.39064],[-38.52078,145.39127],[-38.52076,145.39168],[-38.52076,145.39209],[-38.52078,145.39256],[-38.52083,145.39319],[-38.52092,145.39392],[-38.52114,145.39559],[-38.52176,145.40022],[-38.52225,145.40393],[-38.52269,145.40732],[-38.52303,145.40977],[-38.52364,145.4141],[-38.5242,145.41806],[-38.52428,145.41866],[-38.52433,145.41928],[-38.52433,145.41972],[-38.52431,145.42013],[-38.52428,145.42055],[-38.52422,145.42097],[-38.52407,145.42168],[-38.52356,145.42333],[-38.52341,145.42387],[-38.5233,145.42426],[-38.52309,145.42517],[-38.52299,145.42572],[-38.52271,145.42773],[-38.52256,145.42825],[-38.52236,145.42903],[-38.52224,145.42941],[-38.52209,145.42982],[-38.52184,145.4304],[-38.52158,145.43094],[-38.52184,145.43126],[-38.52255,145.43181],[-38.52302,145.43223],[-38.52345,145.43255],[-38.52394,145.4329],[-38.52435,145.43319],[-38.52479,145.43352],[-38.52521,145.43388],[-38.52558,145.43428],[-38.52583,145.43462],[-38.52609,145.43507],[-38.52635,145.43565],[-38.52654,145.43627],[-38.52668,145.43706],[-38.52675,145.43752],[-38.52697,145.43911],[-38.52709,145.44014],[-38.52713,145.44057],[-38.52713,145.44108],[-38.52708,145.44154],[-38.52698,145.44202],[-38.52665,145.44314],[-38.52654,145.44366],[-38.52635,145.44507],[-38.52629,145.44556],[-38.52627,145.44597],[-38.52616,145.44636],[-38.526,145.44676],[-38.52619,145.4471],[-38.52608,145.44749],[-38.52631,145.44722],[-38.5265,145.44685],[-38.52684,145.44672],[-38.52724,145.44679],[-38.52788,145.44702],[-38.52873,145.44749],[-38.52982,145.44814],[-38.53042,145.44853],[-38.53091,145.44891],[-38.5313,145.44937],[-38.53164,145.45003],[-38.5319,145.45068],[-38.53226,145.45163],[-38.53256,145.45228],[-38.53291,145.45279],[-38.53329,145.45314],[-38.53376,145.45355],[-38.53874,145.45741],[-38.54099,145.4592],[-38.5414,145.45948],[-38.54222,145.4598],[-38.54282,145.45999],[-38.54335,145.46027],[-38.54372,145.46054],[-38.54398,145.46077],[-38.54441,145.46133],[-38.54468,145.46185],[-38.54492,145.46259],[-38.54553,145.46454],[-38.54607,145.46633],[-38.54627,145.46688],[-38.54681,145.4682],[-38.54699,145.46872],[-38.54715,145.46934],[-38.54725,145.46996],[-38.54728,145.47062],[-38.5473,145.47121],[-38.54736,145.47169],[-38.54747,145.47227],[-38.54769,145.47301],[-38.54785,145.4734],[-38.54806,145.47383],[-38.5483,145.47421],[-38.54859,145.47462],[-38.54886,145.47497],[-38.54918,145.47538],[-38.54943,145.47571],[-38.55001,145.47656],[-38.55039,145.47712],[-38.55116,145.47824],[-38.5514,145.47855],[-38.55229,145.47959],[-38.5526,145.47996],[-38.55303,145.48052],[-38.55337,145.48104],[-38.55372,145.48168],[-38.55393,145.48208],[-38.55431,145.48281],[-38.5547,145.48356],[-38.55512,145.48435],[-38.55534,145.48477],[-38.55557,145.48524],[-38.55731,145.48903],[-38.55878,145.49229],[-38.56033,145.49557],[-38.56064,145.49627],[-38.56083,145.49685],[-38.56099,145.49761],[-38.56104,145.49841],[-38.56105,145.49973],[-38.56107,145.50562],[-38.56108,145.50829],[-38.56111,145.51235],[-38.56116,145.5158],[-38.56118,145.5181],[-38.5612,145.5186],[-38.56124,145.51915],[-38.56137,145.52013],[-38.56175,145.52294],[-38.56191,145.52412],[-38.56213,145.52575],[-38.56221,145.52636],[-38.56231,145.52717],[-38.56283,145.5312],[-38.56302,145.53274],[-38.56328,145.53477],[-38.56389,145.53954],[-38.56397,145.54023],[-38.56399,145.54076],[-38.56398,145.54122],[-38.56394,145.54167],[-38.56375,145.54293],[-38.56349,145.54437],[-38.56336,145.5452],[-38.56333,145.54571],[-38.56333,145.5463],[-38.56339,145.54702],[-38.56361,145.54867],[-38.5638,145.55007],[-38.56399,145.55145],[-38.56418,145.55312],[-38.56448,145.55566],[-38.56465,145.55679],[-38.56494,145.55783],[-38.56543,145.55913],[-38.56655,145.56093],[-38.56714,145.56186],[-38.57059,145.56748],[-38.57129,145.56833],[-38.5729,145.56948],[-38.57792,145.57327],[-38.57932,145.574],[-38.58055,145.57454],[-38.58288,145.57559],[-38.58409,145.57611],[-38.58497,145.57649],[-38.58534,145.5767],[-38.58563,145.57693],[-38.58618,145.57753],[-38.58801,145.57984],[-38.58841,145.58038],[-38.5888,145.58089],[-38.58982,145.58295],[-38.59005,145.58333],[-38.59045,145.58417],[-38.59092,145.58515],[-38.59113,145.58562],[-38.5915,145.58642],[-38.59202,145.5875],[-38.5925,145.58849],[-38.59271,145.58894],[-38.59299,145.58952],[-38.59331,145.59017],[-38.59359,145.59078],[-38.59379,145.59121],[-38.59404,145.59162],[-38.59422,145.59198],[-38.59459,145.59195],[-38.59495,145.59194],[-38.59575,145.59203],[-38.59618,145.5921],[-38.59655,145.59216],[-38.59733,145.59228],[-38.59812,145.59241],[-38.59869,145.5925],[-38.59928,145.59259],[-38.59977,145.59267],[-38.60017,145.59273],[-38.60057,145.5928],[-38.60091,145.59286],[-38.60133,145.59293],[-38.60171,145.593],[-38.60212,145.59314],[-38.60245,145.59321],[-38.60268,145.59266],[-38.60271,145.59224],[-38.60273,145.5915],[-38.60289,145.59004],[-38.60293,145.5896],[-38.60304,145.58849],[-38.60317,145.58808],[-38.60359,145.58812],[-38.60389,145.58824],[-38.60423,145.58822],[-38.60475,145.5883]];
      const BUS_STOP = {"COWES":0.0,"WALTON":0.0207,"GAP":0.0805,"DOLPHIN":0.1649,"SUNDER":0.213,"SURF":0.2369,"WOOLAMAI":0.333,"FORREST":0.3866,"SANREMO":0.4199,"ANDERSON":0.5867,"PEPPER":0.6784,"OZONE":0.8335,"WONTHAGGI":1.0}; // share of the way from Cowes to Wonthaggi
          const P = P2(BUS_PATH);
          const TRIPS = [
            ['wd', 'COWES 5:16 WALTON 5:17 GAP 5:22 DOLPHIN 5:27 SUNDER 5:29 SURF 5:30 WOOLAMAI 5:35 FORREST 5:38 SANREMO 5:41 ANDERSON 5:51 PEPPER 5:55 OZONE 6:00 WONTHAGGI 6:09'],
            ['wd', 'COWES 7:37 WALTON 7:38 GAP 7:43 DOLPHIN 7:48 SUNDER 7:50 SURF 7:51 WOOLAMAI 7:56 FORREST 7:59 SANREMO 8:02 ANDERSON 8:12 ANDERSON 8:14 PEPPER 8:18 OZONE 8:23 WONTHAGGI 8:32'],
            ['wd', 'COWES 9:00 WALTON 9:09 GAP 9:30 DOLPHIN 9:36 SUNDER 9:39 SURF 9:40 WOOLAMAI 9:47 FORREST 9:50 SANREMO 10:00 ANDERSON 10:12 PEPPER 10:17 OZONE 10:22 WONTHAGGI 10:32'],
            ['wd', 'COWES 12:19 WALTON 12:20 GAP 12:25 DOLPHIN 12:30 SUNDER 12:32 SURF 12:33 WOOLAMAI 12:38 FORREST 12:41 SANREMO 12:44 ANDERSON 12:54 ANDERSON 12:56 PEPPER 13:00 OZONE 13:05 WONTHAGGI 13:14'],
            ['wd', 'COWES 16:19 WALTON 16:20 GAP 16:25 DOLPHIN 16:30 SUNDER 16:32 SURF 16:33 WOOLAMAI 16:38 FORREST 16:41 SANREMO 16:44 ANDERSON 16:54 ANDERSON 16:56 PEPPER 17:00 OZONE 17:05 WONTHAGGI 17:14'],
            ['wd', 'WONTHAGGI 6:34 OZONE 6:45 PEPPER 6:50 ANDERSON 6:54 SANREMO 7:04 FORREST 7:07 WOOLAMAI 7:10 SURF 7:14 SUNDER 7:15 DOLPHIN 7:18 GAP 7:22 WALTON 7:27 COWES 7:28'],
            ['wd', 'WONTHAGGI 10:43 OZONE 10:52 PEPPER 10:57 ANDERSON 11:01 ANDERSON 11:08 SANREMO 11:18 FORREST 11:21 WOOLAMAI 11:24 SURF 11:28 SUNDER 11:29 DOLPHIN 11:32 GAP 11:36 WALTON 11:41 COWES 11:42'],
            ['wd', 'WONTHAGGI 13:34 OZONE 13:45 PEPPER 13:50 ANDERSON 13:53 SANREMO 14:05 FORREST 14:15 WOOLAMAI 14:18 SURF 14:28 SUNDER 14:29 DOLPHIN 14:32 GAP 14:36 WALTON 14:54 COWES 15:02'],
            ['wd', 'WONTHAGGI 14:43 OZONE 14:52 PEPPER 14:57 ANDERSON 15:01 ANDERSON 15:08 SANREMO 15:18 FORREST 15:21 WOOLAMAI 15:24 SURF 15:28 SUNDER 15:29 DOLPHIN 15:32 GAP 15:36 WALTON 15:41 COWES 15:42'],
            ['wd', 'WONTHAGGI 17:44 OZONE 17:53 PEPPER 17:58 ANDERSON 18:02 SANREMO 18:12 FORREST 18:15 WOOLAMAI 18:18 SURF 18:22 SUNDER 18:23 DOLPHIN 18:26 GAP 18:30 WALTON 18:35 COWES 18:36'],
            ['wd', 'ANDERSON 19:21 SANREMO 19:31 FORREST 19:34 WOOLAMAI 19:37 SURF 19:42 SUNDER 19:43 DOLPHIN 19:46 GAP 19:50 WALTON 19:55 COWES 19:56'],
            ['fri', 'ANDERSON 22:58 SANREMO 23:08 FORREST 23:11 WOOLAMAI 23:14 SURF 23:19 SUNDER 23:20 DOLPHIN 23:23 GAP 23:27 WALTON 23:32 COWES 23:33'],
            ['we', 'COWES 7:34 WALTON 7:35 GAP 7:41 SANREMO 8:00 ANDERSON 8:10 WONTHAGGI 8:28'],
            ['we', 'COWES 11:38 WALTON 11:39 GAP 11:45 SANREMO 12:04 ANDERSON 12:14 WONTHAGGI 12:33'],
            ['we', 'COWES 14:20 WALTON 14:21 GAP 14:27 SANREMO 14:46 ANDERSON 14:56 WONTHAGGI 15:14'],
            ['we', 'COWES 18:10 WALTON 18:11 GAP 18:17 SANREMO 18:36 ANDERSON 18:46 WONTHAGGI 19:04'],
            ['we', 'ANDERSON 8:43 SANREMO 8:53 FORREST 8:56 WOOLAMAI 8:59 SURF 9:03 SUNDER 9:04 DOLPHIN 9:07 GAP 9:11 WALTON 9:16 COWES 9:17'],
            ['we', 'WONTHAGGI 12:40 OZONE 12:49 PEPPER 12:54 ANDERSON 12:58 ANDERSON 13:03 SANREMO 13:13 FORREST 13:16 WOOLAMAI 13:19 SURF 13:23 SUNDER 13:24 DOLPHIN 13:27 GAP 13:31 WALTON 13:37 COWES 13:38'],
            ['we', 'WONTHAGGI 17:14 OZONE 17:23 PEPPER 17:28 ANDERSON 17:32 SANREMO 17:42 FORREST 17:45 WOOLAMAI 17:48 SURF 17:52 SUNDER 17:53 DOLPHIN 17:56 GAP 18:00 WALTON 18:05 COWES 18:06'],
            ['we', 'WONTHAGGI 19:25 OZONE 19:34 PEPPER 19:39 ANDERSON 19:43 ANDERSON 19:48 SANREMO 19:58 FORREST 20:01 WOOLAMAI 20:04 SURF 20:08 SUNDER 20:09 DOLPHIN 20:12 GAP 20:16 WALTON 20:22 COWES 20:23']
          ].map(([days, s]) => { const a = s.split(' '), pts = []; for (let i = 0; i < a.length; i += 2) pts.push([BUS_STOP[a[i]] * P.len, hm(a[i + 1])]); return { days, pts }; });
          const ART = '<path class="bhl" d="M28.6 9.4L44 6.6V13Z" fill="#fff6c2" opacity=".5"/>' +
            '<rect x="2" y="3" width="26.5" height="8" rx="1.6" fill="#f4f4f0" stroke="#8d969b" stroke-width=".4"/><path d="M2 8.7H28.5" stroke="#78be20" stroke-width="1.4"/>' +
            '<g class="bwin" fill="#5b7f95"><rect x="4" y="4.2" width="3.6" height="2.8" rx=".4"/><rect x="8.4" y="4.2" width="3.6" height="2.8" rx=".4"/><rect x="12.8" y="4.2" width="3.6" height="2.8" rx=".4"/>' +
            '<rect x="17.2" y="4.2" width="3.6" height="2.8" rx=".4"/><rect x="21.6" y="4.2" width="3.2" height="2.8" rx=".4"/><path d="M25.6 4.2H27.9C28.2 4.2 28.5 4.5 28.5 4.8V7.6H25.6Z"/></g>' +
            '<circle cx="7.5" cy="11.2" r="1.7" fill="#1a1a1a"/><circle cx="23.5" cy="11.2" r="1.7" fill="#1a1a1a"/><circle cx="7.5" cy="11.2" r=".6" fill="#999"/><circle cx="23.5" cy="11.2" r=".6" fill="#999"/>' +
            '<circle class="bhd" cx="28.1" cy="9.7" r=".6" fill="#ffe9a0"/>';
          const buses = [0, 1, 2].map(() => mk('bus', [30, 14], [15, 12], ART));
          groups.push({ box: P.box.pad(0.05), ms: buses, step(dt) {
            const w = now(), k = dayKind(w), t = w.min, lit = isNight();
            const live = TRIPS.filter(x => (x.days === k.bus || (x.days === 'fri' && k.fri)) && t >= x.pts[0][1] - 3 && t <= x.pts[x.pts.length - 1][1] + 2).slice(0, buses.length);
            buses.forEach((m, i) => {
              const x = live[i];
              if (!x) { cls(m, { gone: true, still: true }); return; }
              const pts = x.pts, last = pts[pts.length - 1];
              let d = pts[0][0], moving = false;
              if (t >= last[1]) d = last[0];
              else if (t > pts[0][1]) {
                let j = 0;
                while (j < pts.length - 2 && pts[j + 1][1] <= t) j++;
                const [d0, t0] = pts[j], [d1, t1] = pts[j + 1], f = t1 > t0 ? clamp((t - t0) / (t1 - t0), 0, 1) : 1;
                d = d0 + (d1 - d0) * f; moving = d1 !== d0;
              }
              const p = P.at(d), dir = last[0] > pts[0][0] ? 1 : -1;
              m.setLatLng(p.ll);
              cls(m, { gone: false, w: dir * p.east < 0, still: !moving || !dt, lit });
            });
          } });

          // The V/Line route 515 coaches (Melbourne - Koo Wee Rup - Lang Lang - Anderson, then on to Cowes or Wonthaggi and
          // Inverloch), drawn from Lang Lang. Timetable: V/Line "Cowes, Inverloch" effective 1 December 2024 (the newest copy
          // found; times may have changed since). Private (non-V/Line) coach services in it are left out, as the PTV
          // bus above already covers them. Weekends and public holidays run the weekend times. Lights after dark.
          {
            const W = [[-38.26578,145.56266],[-38.2661,145.56215],[-38.2662,145.56166],[-38.26652,145.56085],[-38.27162,145.54857],[-38.27178,145.54801],[-38.27931,145.54652],[-38.28059,145.54653],[-38.28383,145.54707],[-38.2848,145.54701],[-38.31734,145.54007],[-38.3186,145.53989],[-38.31953,145.53994],[-38.321,145.5404],[-38.32236,145.54138],[-38.32975,145.54875],[-38.33033,145.54952],[-38.33239,145.55297],[-38.33303,145.55378],[-38.33667,145.55659],[-38.33765,145.55731],[-38.33826,145.55762],[-38.33944,145.55788],[-38.35045,145.55903],[-38.36731,145.56382],[-38.36863,145.56408],[-38.36921,145.56408],[-38.37055,145.56378],[-38.37101,145.56399],[-38.37165,145.56363],[-38.37196,145.56372],[-38.37246,145.56441],[-38.37196,145.56372],[-38.37183,145.56365],[-38.37159,145.56365],[-38.37111,145.56397],[-38.37121,145.56355],[-38.37284,145.56258],[-38.37657,145.5589],[-38.37942,145.55587],[-38.39302,145.54043],[-38.39406,145.53965],[-38.39467,145.53934],[-38.40027,145.53685],[-38.40263,145.53567],[-38.40368,145.53458],[-38.40466,145.53283],[-38.40519,145.53211],[-38.40561,145.53169],[-38.40751,145.53036],[-38.40798,145.53129],[-38.40748,145.53154],[-38.40747,145.53169],[-38.40765,145.53214],[-38.40747,145.53169],[-38.40748,145.53154],[-38.40798,145.53129],[-38.4077,145.53058],[-38.40782,145.53016],[-38.41293,145.52658],[-38.41663,145.52324],[-38.42143,145.51847],[-38.42277,145.51677],[-38.42373,145.51529],[-38.42553,145.51167],[-38.42857,145.50636],[-38.43693,145.48968],[-38.43909,145.48558],[-38.43967,145.48479],[-38.44009,145.4844],[-38.44082,145.4839],[-38.44172,145.48359],[-38.46473,145.47873],[-38.46699,145.47797],[-38.47231,145.47525],[-38.47557,145.47336],[-38.47656,145.47267],[-38.4778,145.47147],[-38.48157,145.46663],[-38.48223,145.46596],[-38.48324,145.46527],[-38.4838,145.46503],[-38.48423,145.46502],[-38.48434,145.46526],[-38.48441,145.466],[-38.48382,145.46651],[-38.48383,145.46671],[-38.48547,145.46722],[-38.48551,145.46754],[-38.48513,145.46857],[-38.48509,145.46946],[-38.48691,145.46911],[-38.48572,145.46737],[-38.48799,145.46496],[-38.48817,145.46409],[-38.49262,145.46346],[-38.4988,145.46239],[-38.49973,145.46212],[-38.5006,145.46168],[-38.50148,145.46095],[-38.50216,145.46013],[-38.50488,145.45553],[-38.5055,145.45473],[-38.50741,145.4518],[-38.50818,145.451],[-38.50887,145.45051],[-38.51038,145.44995],[-38.51755,145.44835],[-38.5258,145.44689],[-38.52613,145.44697],[-38.5262,145.44723],[-38.52631,145.44722]], ED = [[-38.60475,145.5883],[-38.60516,145.58837],[-38.60462,145.59352],[-38.60574,145.59378],[-38.6058,145.59424],[-38.60511,145.60082],[-38.60511,145.60144],[-38.60559,145.60268],[-38.60705,145.6058],[-38.60751,145.60715],[-38.60763,145.60788],[-38.60968,145.6291],[-38.60989,145.63001],[-38.61039,145.63125],[-38.61331,145.63536],[-38.61366,145.63597],[-38.61414,145.6371],[-38.61441,145.63822],[-38.61861,145.67929],[-38.62235,145.70334],[-38.62276,145.70481],[-38.62703,145.71506],[-38.62741,145.7162],[-38.62756,145.71715],[-38.62754,145.71841],[-38.62707,145.72113],[-38.62681,145.72156],[-38.62681,145.72182],[-38.62692,145.72196],[-38.62738,145.72207],[-38.62793,145.72251],[-38.63099,145.72554],[-38.63135,145.7285],[-38.63323,145.72821]], EC = [[-38.60475,145.5883],[-38.60619,145.58854],[-38.6063,145.5887],[-38.60641,145.58857],[-38.60691,145.58864],[-38.6089,145.58905],[-38.61844,145.6007],[-38.62198,145.60471],[-38.62273,145.60483],[-38.63573,145.60299],[-38.63645,145.60325],[-38.6392,145.60516],[-38.64822,145.61108],[-38.64879,145.61131],[-38.65201,145.61177],[-38.65265,145.61206],[-38.65622,145.61488],[-38.65741,145.61553],[-38.66452,145.6205],[-38.66503,145.62078],[-38.66612,145.62105],[-38.67152,145.62097],[-38.67172,145.62033],[-38.67204,145.61791],[-38.67275,145.61558],[-38.67194,145.61516],[-38.67131,145.6169],[-38.67146,145.61735],[-38.67141,145.61756],[-38.67204,145.61791],[-38.67157,145.62092],[-38.66844,145.62097],[-38.66837,145.62112],[-38.66847,145.62134],[-38.66891,145.62168],[-38.67074,145.62367],[-38.67114,145.62422],[-38.67147,145.6251],[-38.67254,145.62902],[-38.67258,145.63008],[-38.6717,145.63424],[-38.67159,145.63621],[-38.67109,145.63783],[-38.67104,145.63884],[-38.6713,145.64053],[-38.67208,145.64204],[-38.67281,145.64437],[-38.67299,145.64468],[-38.67339,145.64508],[-38.67484,145.64577],[-38.67522,145.64639],[-38.67532,145.64727],[-38.675,145.64935],[-38.67497,145.65002],[-38.67509,145.65144],[-38.67555,145.65342],[-38.67555,145.65394],[-38.67537,145.65499],[-38.67472,145.65566],[-38.67441,145.65584],[-38.67267,145.65657],[-38.67228,145.65663],[-38.67084,145.65649],[-38.67047,145.65659],[-38.67031,145.65685],[-38.67025,145.6572],[-38.67031,145.6576],[-38.67084,145.65956],[-38.67082,145.65998],[-38.67058,145.66058],[-38.66954,145.66121],[-38.66931,145.66169],[-38.66927,145.66233],[-38.66997,145.66397],[-38.67008,145.66463],[-38.66999,145.66529],[-38.6694,145.66595],[-38.66911,145.66668],[-38.66901,145.66833],[-38.66891,145.6687],[-38.66844,145.66935],[-38.66777,145.66969],[-38.66714,145.67046],[-38.66633,145.67175],[-38.66436,145.67372],[-38.66314,145.67562],[-38.66281,145.67648],[-38.66239,145.67806],[-38.66163,145.67932],[-38.66105,145.67993],[-38.65918,145.6814],[-38.65808,145.68174],[-38.65767,145.68197],[-38.65574,145.68437],[-38.65454,145.68535],[-38.65362,145.68559],[-38.65179,145.68671],[-38.65139,145.68712],[-38.65029,145.68874],[-38.64819,145.6946],[-38.64782,145.69528],[-38.64721,145.69549],[-38.64326,145.69614],[-38.64251,145.69664],[-38.64216,145.69715],[-38.64194,145.69798],[-38.64192,145.69859],[-38.6421,145.70037],[-38.64207,145.70106],[-38.64178,145.70188],[-38.64141,145.70234],[-38.64067,145.70275],[-38.63728,145.70338],[-38.63684,145.70365],[-38.63645,145.70415],[-38.63619,145.7049],[-38.63614,145.70578],[-38.63742,145.71824],[-38.63733,145.71938],[-38.63804,145.72607],[-38.63761,145.72648],[-38.63665,145.72696],[-38.634,145.72934],[-38.63385,145.7281],[-38.63323,145.72821]];
            const bp = BUS_PATH, BP = P2(bp), ANDLL = BP.at(BUS_STOP.ANDERSON * BP.len).ll;
            let iA = 0;
            bp.forEach((c, i) => { if (L.latLng(c[0], c[1]).distanceTo(ANDLL) < L.latLng(bp[iA][0], bp[iA][1]).distanceTo(ANDLL)) iA = i; });
            const PATHS = { C: P2(W.concat(bp.slice(0, iA + 1).reverse())), D: P2(W.concat(bp.slice(iA), ED)), V: P2(W.concat(bp.slice(iA), EC)) };
            const at = k => BP.at(BUS_STOP[k] * BP.len).ll;
            const XY = { LL: W[0], GUR: [-38.3714, 145.5639], GV: [-38.4074, 145.5319], BASS: [-38.4842, 145.4687], AND: W[W.length - 1],
              CP: [-38.6717, 145.6161], INV: ED[ED.length - 1], KIL: at('PEPPER'), DAL: at('OZONE'), WONT: at('WONTHAGGI') };
            for (const k of ['COWES', 'WALTON', 'GAP', 'DOLPHIN', 'SUNDER', 'SURF', 'WOOLAMAI', 'FORREST', 'SANREMO']) XY[k] = at(k);
            const proj = (Pa, ll) => { let best = 0, bd = 1e9; for (let d = 0; d <= Pa.len; d += 25) { const q = L.latLng(ll[0] ?? ll.lat, ll[1] ?? ll.lng).distanceTo(Pa.at(d).ll); if (q < bd) { bd = q; best = d; } } return best; };
            const SPOT = {};
            for (const k in PATHS) { SPOT[k] = {}; for (const s in XY) SPOT[k][s] = proj(PATHS[k], XY[s]); }
            const TRIPS = [
              ['wd', 'C', 'LL 7:28 GUR 7:39 GV 7:47 BASS 7:58 AND 8:04 AND 8:09 SANREMO 8:19 FORREST 8:24 WOOLAMAI 8:26 SURF 8:29 SUNDER 8:30 DOLPHIN 8:34 GAP 8:38 WALTON 8:41 COWES 8:46'],
              ['wd', 'C', 'LL 12:10 GUR 12:21 GV 12:29 BASS 12:40 AND 12:46 AND 12:46 SANREMO 12:56 FORREST 12:58 WOOLAMAI 13:03 SURF 13:06 SUNDER 13:07 DOLPHIN 13:11 GAP 13:15 WALTON 13:18 COWES 13:23'],
              ['wd', 'C', 'LL 16:10 GUR 16:21 GV 16:29 BASS 16:40 AND 16:46 AND 16:46 SANREMO 16:56 FORREST 16:58 WOOLAMAI 17:00 SURF 17:03 SUNDER 17:04 DOLPHIN 17:09 GAP 17:13 WALTON 17:18 COWES 17:23'],
              ['wd', 'C', 'LL 20:20 GUR 20:31 GV 20:39 BASS 20:50 AND 20:56 AND 20:56 SANREMO 21:06 FORREST 21:11 WOOLAMAI 21:13 SURF 21:16 SUNDER 21:17 DOLPHIN 21:21 GAP 21:25 WALTON 21:28 COWES 21:33'],
              ['we', 'C', 'LL 10:19 GUR 10:30 GV 10:38 BASS 10:49 AND 10:55 AND 10:55 SANREMO 11:05 FORREST 11:10 WOOLAMAI 11:12 SURF 11:15 SUNDER 11:16 DOLPHIN 11:20 GAP 11:24 WALTON 11:27 COWES 11:32'],
              ['we', 'C', 'LL 16:17 GUR 16:28 GV 16:36 BASS 16:47 AND 16:53 AND 16:53 SANREMO 17:03 FORREST 17:05 WOOLAMAI 17:07 SURF 17:10 SUNDER 17:11 DOLPHIN 17:15 GAP 17:20 WALTON 17:25 COWES 17:30'],
              ['wd', 'C', 'COWES 6:38 WALTON 6:41 GAP 6:44 DOLPHIN 6:48 SUNDER 6:52 SURF 6:55 WOOLAMAI 6:58 FORREST 7:01 SANREMO 7:08 AND 7:18 AND 7:18 BASS 7:23 GV 7:30 GUR 7:34 LL 7:45'],
              ['wd', 'C', 'COWES 10:21 WALTON 10:23 GAP 10:26 DOLPHIN 10:30 SUNDER 10:35 SURF 10:38 WOOLAMAI 10:41 FORREST 10:44 SANREMO 10:51 AND 11:01 AND 11:06 BASS 11:11 GV 11:18 GUR 11:22 LL 11:33'],
              ['wd', 'C', 'COWES 14:21 WALTON 14:23 GAP 14:27 DOLPHIN 14:31 SUNDER 14:35 SURF 14:36 WOOLAMAI 14:38 FORREST 14:44 SANREMO 14:51 AND 15:01 AND 15:06 BASS 15:11 GV 15:18 GUR 15:22 LL 15:33'],
              ['wd', 'C', 'COWES 18:38 WALTON 18:40 GAP 18:43 DOLPHIN 18:47 SUNDER 18:52 SURF 18:53 WOOLAMAI 18:55 FORREST 19:01 SANREMO 19:08 AND 19:18 AND 19:18 BASS 19:23 GV 19:30 GUR 19:34 LL 19:45'],
              ['we', 'C', 'COWES 11:43 WALTON 11:45 GAP 11:48 DOLPHIN 11:49 SUNDER 11:57 SURF 11:58 WOOLAMAI 12:00 FORREST 12:06 SANREMO 12:13 AND 12:23 AND 12:23 BASS 12:28 GV 12:35 GUR 12:39 LL 12:50'],
              ['we', 'C', 'COWES 17:51 WALTON 17:53 GAP 17:56 DOLPHIN 17:57 SUNDER 18:05 SURF 18:06 WOOLAMAI 18:08 FORREST 18:14 SANREMO 18:21 AND 18:31 AND 18:31 BASS 18:36 GV 18:43 GUR 18:47 LL 18:58'],
              ['wd', 'D', 'LL 10:22 GUR 10:33 GV 10:41 BASS 10:52 AND 10:58 AND 10:58 KIL 11:02 DAL 11:07 WONT 11:15 WONT 11:17 INV 11:31'],
              ['wd', 'D', 'LL 14:22 GUR 14:33 GV 14:41 BASS 14:52 AND 14:58 AND 14:58 KIL 15:02 DAL 15:07 WONT 15:15 WONT 15:17 INV 15:31'],
              ['wd', 'V', 'LL 18:35 GUR 18:46 GV 18:54 BASS 19:05 AND 19:11 AND 19:11 KIL 19:15 DAL 19:20 WONT 19:28 WONT 19:30 CP 19:38 INV 19:56'],
              ['wd', 'V', 'LL 22:20 GUR 22:31 GV 22:39 BASS 22:50 AND 22:56 AND 22:56 KIL 23:00 DAL 23:05 WONT 23:13 WONT 23:15 CP 23:23 INV 23:41'],
              ['we', 'V', 'LL 12:17 GUR 12:28 GV 12:36 BASS 12:47 AND 12:53 AND 12:53 KIL 12:57 DAL 13:02 WONT 13:10 WONT 13:12 CP 13:20 INV 13:38'],
              ['we', 'V', 'LL 19:02 GUR 19:13 GV 19:21 BASS 19:32 AND 19:38 AND 19:38 KIL 19:42 DAL 19:47 WONT 19:55 WONT 19:57 CP 20:05 INV 20:33'],
              ['wd', 'D', 'INV 5:11 WONT 5:26 WONT 5:31 DAL 5:42 KIL 5:47 AND 5:51 AND 5:56 BASS 6:02 GV 6:14 GUR 6:19 LL 6:30'],
              ['wd', 'V', 'INV 7:22 CP 7:38 WONT 7:47 WONT 7:52 DAL 8:03 KIL 8:08 AND 8:12 AND 8:17 BASS 8:23 GV 8:35 GUR 8:40 LL 8:51'],
              ['wd', 'D', 'INV 12:14 WONT 12:29 WONT 12:34 DAL 12:45 KIL 12:50 AND 12:54 AND 12:59 BASS 13:05 GV 13:17 GUR 13:22 LL 13:33'],
              ['wd', 'D', 'INV 16:14 WONT 16:29 WONT 16:34 DAL 16:45 KIL 16:50 AND 16:54 AND 16:59 BASS 17:05 GV 17:17 GUR 17:22 LL 17:33'],
              ['we', 'V', 'INV 7:25 CP 7:37 WONT 7:46 WONT 7:51 DAL 8:02 KIL 8:07 AND 8:11 AND 8:16 BASS 8:22 GV 8:34 GUR 8:39 LL 8:50'],
              ['we', 'V', 'INV 14:07 CP 14:23 WONT 14:32 WONT 14:37 DAL 14:48 KIL 14:53 AND 14:56 AND 15:01 BASS 15:07 GV 15:19 GUR 15:24 LL 15:35'],
            ].map(([days, pk, s]) => {
              const a = s.split(' '), raw = [];
              for (let i = 0; i < a.length; i += 2) raw.push([SPOT[pk][a[i]], hm(a[i + 1])]);
              const dir = raw[raw.length - 1][0] > raw[0][0] ? 1 : -1, pts = [];
              for (const q of raw) if (!pts.length || dir * (q[0] - pts[pts.length - 1][0]) >= -1) pts.push(q); // drop a stop that would send it backwards
              return { days, pk, pts };
            });
            const ART = '<path class="bhl" d="M28.6 9.4L44 6.6V13Z" fill="#fff6c2" opacity=".5"/>' +
              '<rect x="2" y="3" width="26.5" height="8" rx="1.6" fill="#f4f1f6" stroke="#8d969b" stroke-width=".4"/><path d="M2 8.7H28.5" stroke="#7b2a86" stroke-width="1.4"/>' +
              '<g class="bwin" fill="#5b7f95"><rect x="4" y="4.2" width="3.6" height="2.8" rx=".4"/><rect x="8.4" y="4.2" width="3.6" height="2.8" rx=".4"/><rect x="12.8" y="4.2" width="3.6" height="2.8" rx=".4"/>' +
              '<rect x="17.2" y="4.2" width="3.6" height="2.8" rx=".4"/><rect x="21.6" y="4.2" width="3.2" height="2.8" rx=".4"/><path d="M25.6 4.2H27.9C28.2 4.2 28.5 4.5 28.5 4.8V7.6H25.6Z"/></g>' +
              '<circle cx="7.5" cy="11.2" r="1.7" fill="#1a1a1a"/><circle cx="23.5" cy="11.2" r="1.7" fill="#1a1a1a"/><circle cx="7.5" cy="11.2" r=".6" fill="#999"/><circle cx="23.5" cy="11.2" r=".6" fill="#999"/>' +
              '<circle class="bhd" cx="28.1" cy="9.7" r=".6" fill="#ffe9a0"/>';
            const coaches = [0, 1, 2, 3].map(() => mk('coach', [30, 14], [15, 12], ART));
            const box = PATHS.C.box.extend(PATHS.V.box.getNorthEast()).extend(PATHS.V.box.getSouthWest());
            groups.push({ box: box.pad(0.03), ms: coaches, step(dt) {
              const w = now(), k = dayKind(w), t = w.min, lit = isNight();
              const live = TRIPS.filter(x => x.days === (k.bus === 'we' ? 'we' : 'wd') && t >= x.pts[0][1] - 3 && t <= x.pts[x.pts.length - 1][1] + 2).slice(0, coaches.length);
              coaches.forEach((m, i) => {
                const x = live[i];
                if (!x) { cls(m, { gone: true, still: true }); return; }
                const pts = x.pts, last = pts[pts.length - 1], Pa = PATHS[x.pk];
                let d = pts[0][0], moving = false;
                if (t >= last[1]) d = last[0];
                else if (t > pts[0][1]) {
                  let j = 0;
                  while (j < pts.length - 2 && pts[j + 1][1] <= t) j++;
                  const [d0, t0] = pts[j], [d1, t1] = pts[j + 1], f = t1 > t0 ? clamp((t - t0) / (t1 - t0), 0, 1) : 1;
                  d = d0 + (d1 - d0) * f; moving = d1 !== d0;
                }
                const p = Pa.at(d), dir = last[0] > pts[0][0] ? 1 : -1;
                m.setLatLng(p.ll);
                cls(m, { gone: false, w: dir * p.east < 0, still: !moving || !dt, lit });
              });
            } });
          }
        }

        // Lights you can see from afar at night: in dark mode these show with up to 14 km of map across the
        // screen, twice as far out as the rest (like the flare seen from Cowes), otherwise 7 km like the rest.
        const farAtNight = () => isDark() ? 14000 : 7000;

        // An LPG tanker at the Esso Long Island Point jetty, Hastings: moored loading a while, then out down the
        // channel until it fades into the distance; later a tanker comes back in and berths.
        {
          const P = P2([[-38.3074, 145.2293], [-38.3110, 145.2315], [-38.3200, 145.2330], [-38.3320, 145.2320], [-38.3440, 145.2300]]);
          const TANKER = '<path class="twk" d="M0 12.6Q6 11.6 12 12.8" stroke="#fff" stroke-width="1" fill="none" opacity=".85"/>' +
            '<path d="M2 8.6H38L35.5 12.6H4.5Z" fill="#8a1c1c"/><path d="M2 8.6H38L37.6 9.6H2.4Z" fill="#1b1b1b"/>' +
            '<g fill="#e9e6dd" stroke="#9c988c" stroke-width=".3"><circle cx="12" cy="7.2" r="2.6"/><circle cx="18.5" cy="7.2" r="2.6"/><circle cx="25" cy="7.2" r="2.6"/></g>' +
            '<path d="M29.5 8.6V4.2H35V8.6Z" fill="#f4f4f0"/><path d="M30.2 5H34.3" stroke="#2b5f8a" stroke-width=".8"/><path d="M32 4.2V1.6H33V4.2Z" fill="#333"/>' +
            '<path d="M1 13.2Q20 12.3 40 13.2" stroke="#fff" stroke-width=".6" fill="none" opacity=".7"/>';
          const m = mk('tanker', [40, 14], [20, 12], TANKER);
          let d = 0, s = 'moored', t = rnd(30, 90), sp = 0;
          groups.push({ box: P.box.pad(0.2), ms: [m], step(dt) {
            t -= dt;
            if (t <= 0 && dt) { if (s === 'moored') s = 'out'; else if (s === 'away') { s = 'in'; d = P.len; sp = 4; } }
            if (s === 'out') { sp = Math.min(5, sp + 0.15 * dt); d += sp * dt; if (d >= P.len) { d = P.len; s = 'away'; t = rnd(40, 90); sp = 0; } }
            if (s === 'in') { sp = Math.max(0.5, Math.min(4, d * 0.02)); d -= sp * dt; if (d <= 0) { d = 0; s = 'moored'; t = rnd(60, 150); } }
            const p = P.at(d);
            m.setLatLng(p.ll);
            cls(m, { w: (s === 'in' ? -1 : 1) * p.east < 0, still: s === 'moored' || s === 'away' || !dt, gone: s === 'away' });
          } });
        }

        // The flare on the Esso stack at Long Island Point: flickering away, now and then a big flare-up.
        // In dark mode it glows and can be seen from across the bay.
        {
          const FLARE = '<circle class="fglow" cx="7" cy="9" r="6.5" fill="#ff9a2f"/>' +
            '<path d="M6.2 39V14.5H7.8V39Z" fill="#9aa0a6"/><path d="M6.2 20H7.8M6.2 26H7.8M6.2 32H7.8" stroke="#6f767c" stroke-width=".5"/>' +
            '<path d="M5.6 14.6H8.4V13.6H5.6Z" fill="#6f767c"/>' +
            '<g class="ff"><path d="M7 13.6C4.6 10.8 5.2 7.6 7 3.6C8.8 7.6 9.4 10.8 7 13.6Z" fill="#ff7b1a"/><path d="M7 13.2C5.9 11.2 6.2 9.2 7 7.2C7.8 9.2 8.1 11.2 7 13.2Z" fill="#ffd34d"/></g>';
          const m = mk('flare', [14, 40], [7, 39], FLARE);
          m.setLatLng([-38.30546, 145.22078]);
          let big = 0, next = rnd(30, 90);
          groups.push({ box: L.latLngBounds([[-38.3065, 145.2195], [-38.3045, 145.2220]]), span: farAtNight, ms: [m], step(dt) {
            next -= dt; big -= dt;
            if (next <= 0 && dt) { big = rnd(8, 20); next = rnd(60, 150); }
            cls(m, { big: big > 0, still: !dt });
          } });
        }

        // The light on Cape Woolamai, on the walk from the surf beach car park: a small white tower. In dark mode
        // its beam sweeps round with a bright flash each time it faces you, and it can be seen from far off.
        {
          const LIGHT = '<path class="bm" d="M7 6.3L72 1V11.6Z" fill="#fff6c2"/>' +
            '<path d="M4.6 27L5.6 9H8.4L9.4 27Z" fill="#f4f4f0" stroke="#8d969b" stroke-width=".3"/><rect x="6.3" y="23.6" width="1.4" height="2.6" fill="#2f3b45"/>' +
            '<rect x="4.4" y="8" width="5.2" height="1.2" fill="#2f3b45"/><rect x="5.4" y="4.6" width="3.2" height="3.4" fill="#cfe3ef" stroke="#2f3b45" stroke-width=".4"/>' +
            '<path d="M5 4.8L7 2.4L9 4.8Z" fill="#c8202a"/><circle class="lamp" cx="7" cy="6.3" r="1.1" fill="#fff6c2"/>';
          const m = mk('lighthouse', [14, 28], [7, 27], LIGHT);
          m.setLatLng([-38.56505, 145.35689]);
          groups.push({ box: L.latLngBounds([[-38.5660, 145.3560], [-38.5641, 145.3578]]), span: farAtNight, ms: [m], step(dt) { cls(m, { still: !dt }); } });
        }

        // Lights on the Phillip Island bridge (San Remo to Newhaven): on from sunset to sunrise, but kept off from
        // 19 April to 10 May, when short-tailed shearwater chicks leave on their migration and bright lights can
        // bring them down (Phillip Island Nature Parks' "Turn off for take off"; the real bridge lights go off on the
        // key nights in that window, picked by the winds).
        {
          const P = P2([[-38.51691, 145.36157], [-38.51859, 145.36442], [-38.52011, 145.367], [-38.52024, 145.36721], [-38.52039, 145.36748]]);
          const LAMP = '<circle class="lg" cx="5.8" cy="3.8" r="3.4" fill="#ffd97a"/><path d="M3 17V4.5" stroke="#8d969b" stroke-width="1"/>' +
            '<path d="M3 4.6Q3.2 2.8 5.6 2.8" stroke="#8d969b" stroke-width=".9" fill="none"/><ellipse class="lh" cx="5.8" cy="3.2" rx="1.5" ry=".8" fill="#b9c0c4"/>';
          const n = Math.max(1, Math.floor(P.len / 55)), lamps = [];
          for (let i = 0; i <= n; i++) { const m = mk('bridgelamp', [8, 18], [3, 17], LAMP); m.setLatLng(P.at(i * P.len / n, 8).ll); lamps.push(m); }
          const monthDay = () => {
            const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', month: 'numeric', day: 'numeric' })
              .formatToParts(new Date(Date.now())).map(x => [x.type, x.value]));
            return +p.month * 100 + +p.day;
          };
          const lit = () => { const d = monthDay(); return isNight() && !(d >= 419 && d <= 510); };
          let on = lit(), check = 0;
          groups.push({ box: P.box.pad(0.2), span: farAtNight, ms: lamps, step(dt) {
            check -= dt;
            if (check <= 0 || !dt) { on = lit(); check = 30; }
            lamps.forEach(m => cls(m, { lit: on, still: true }));
          } });
        }

        // Rhyll's freshwater ponds and wetland (by Trophy Trout Lake), where pobblebonks and eastern long-necked
        // turtles have been recorded (Atlas of Living Australia).
        // Pobblebonks (eastern banjo frogs): sitting on the wetland edge, throats pulsing as they call "bonk",
        // the odd hop; they call far more at night.
        {
          const HOME = [-38.46473, 145.29746], k = kOf(HOME[0]);
          const FROG = '<text class="bk3" x="8" y="-.5" font-size="4.2" font-weight="700" fill="#fff6c2" font-family="sans-serif">bonk</text>' +
            '<ellipse cx="7" cy="9.3" rx="5" ry=".7" fill="#000" opacity=".22"/>' +
            '<path d="M1.5 8.6C1 6.4 3 5.4 4.6 6.4L3.6 8.8Z" fill="#6b5a3c"/>' +
            '<path d="M2 7.6C2.4 4.6 5.4 3.2 8.6 3.6C11 3.9 12.6 5.4 12.4 7.2C12.2 8.6 10.8 9.2 8.6 9.2H3.6C2.6 9.2 2 8.6 2 7.6Z" fill="#8a7650"/>' +
            '<path d="M4 5.4L5 5M6.6 4.4L7.4 4.2M5.6 6.8L6.4 6.6M8.4 6.2L9.2 6" stroke="#5d4c30" stroke-width=".6" stroke-linecap="round"/>' +
            '<path d="M9.6 8.8L12.6 9.2" stroke="#6b5a3c" stroke-width=".8" stroke-linecap="round"/>' +
            '<ellipse class="thr" cx="10.9" cy="7.6" rx="1.3" ry=".8" fill="#e8d9a8"/>' +
            '<circle cx="10.2" cy="4.2" r="1.1" fill="#8a7650"/><circle cx="10.3" cy="4.1" r=".55" fill="#c9a23a"/><circle cx="10.3" cy="4.1" r=".3" fill="#111"/>';
          const frogs = Array.from({ length: 4 }, (_, i) => ({ m: mk('frog f' + (i % 3), [14, 10], [7, 9], FROG), y: HOME[0] + rnd(-12, 12) / M, x: HOME[1] + rnd(-12, 12) / (M * k),
            vy: 0, vx: 0, s: 'sit', t: rnd(0.5, 6), face: Math.random() < 0.5 ? 1 : -1 }));
          groups.push({ box: L.latLngBounds([[HOME[0] - 3e-4, HOME[1] - 3e-4], [HOME[0] + 3e-4, HOME[1] + 3e-4]]), ms: frogs.map(b => b.m), step(dt) {
            const night = isDark(), fs = inSeason(601, 831) ? 0.1 : inSeason(301, 531) ? 0.5 : 1; // calling mainly spring to summer, quiet in winter
            for (const b of frogs) {
              b.t -= dt;
              if (b.t <= 0 && dt) {
                const r = Math.random();
                if (b.s !== 'sit') { b.s = 'sit'; b.t = rnd(2, 8); }
                else if (r < (night ? 0.7 : 0.3) * fs) { b.s = 'call'; b.t = rnd(2, 5); }
                else if (r < (night ? 0.7 : 0.3) * fs + (night ? 0.1 : 0.25)) {
                  const away = Math.hypot((b.y - HOME[0]) * M, (b.x - HOME[1]) * M * k);
                  const a = away > 14 ? Math.atan2((HOME[0] - b.y) * M, (HOME[1] - b.x) * M * k) : rnd(0, Math.PI * 2), d = rnd(0.5, 1.5);
                  b.s = 'hop'; b.t = 0.35; b.vy = d * Math.sin(a) / M / b.t; b.vx = d * Math.cos(a) / (M * k) / b.t; b.face = Math.cos(a) < 0 ? -1 : 1;
                }
                else b.t = rnd(2, 6);
              }
              if (b.s === 'hop') { b.y += b.vy * dt; b.x += b.vx * dt; }
              b.m.setLatLng([b.y, b.x]);
              cls(b.m, { w: b.face < 0, still: b.s !== 'hop' || !dt, call: b.s === 'call' && !!dt, hop: b.s === 'hop' && !!dt });
            }
          } });
        }

        // An eastern long-necked turtle in the Rhyll ponds: swimming with just its head up, climbing out to bask on
        // the bank, and now and then walking overland, neck out, to another pond, as these turtles do.
        {
          const PONDS = [[-38.46197, 145.29445], [-38.46067, 145.29679], [-38.46179, 145.29701], [-38.46441, 145.29639]], k = kOf(PONDS[0][0]);
          const TURTLE = '<ellipse cx="9" cy="9.4" rx="7" ry=".8" fill="#000" opacity=".22"/><g class="tl"><path d="M5 8.2L4.2 9.6M12 8.2L12.8 9.6" stroke="#5a4a36" stroke-width="1.3" stroke-linecap="round"/></g>' +
            '<g class="tb"><path d="M2.6 8.2C2.8 6.6 5.4 5.6 8.4 5.6C11.4 5.6 13.6 6.6 13.8 8.2Z" fill="#4e4030"/>' +
            '<path d="M5 6.4L8.4 6L11.8 6.4M3.8 7.5H12.8M8.4 6V8.2" stroke="#6e5c44" stroke-width=".45" fill="none"/><path d="M3 8.2L2 8.8" stroke="#5a4a36" stroke-width=".8"/></g>' +
            '<g class="tn"><path d="M13.2 7.6C14.8 7.2 16.2 6.4 17.4 5.6" stroke="#6b5a42" stroke-width="1" fill="none" stroke-linecap="round"/><ellipse cx="18.2" cy="5.2" rx="1.2" ry=".8" fill="#6b5a42"/><circle cx="18.5" cy="4.9" r=".25" fill="#111"/></g>' +
            '<path class="trp" d="M1 8.6Q9 7.4 17 8.6M11.5 6.4Q17 5.4 19 6.6" stroke="#fff" stroke-width=".55" fill="none" opacity=".8"/>';
          const m = mk('turtle', [20, 10], [9, 9], TURTLE);
          let pond = 0, y = PONDS[0][0], x = PONDS[0][1], vy = 0, vx = 0, s = 'swim', t = rnd(10, 30), face = 1;
          groups.push({ box: L.latLngBounds(PONDS).pad(0.5), ms: [m], step(dt) {
            t -= dt;
            if (t <= 0 && dt) {
              if (s === 'swim') { s = Math.random() < 0.65 ? 'bask' : 'walk'; }
              else if (s === 'bask') { s = Math.random() < 0.5 ? 'swim' : 'walk'; }
              else { s = 'swim'; }
              if (s === 'walk') {
                const to = [0, 1, 2, 3].filter(i => i !== pond)[Math.floor(Math.random() * 3)];
                const [ty, tx] = PONDS[to], d = Math.hypot((ty - y) * M, (tx - x) * M * k);
                t = Math.max(d / 1, 1); vy = (ty - y) / t; vx = (tx - x) / t; face = tx < x ? -1 : 1; pond = to;
              }
              else t = s === 'swim' ? rnd(15, 40) : rnd(10, 30);
            }
            if (s === 'walk') { y += vy * dt; x += vx * dt; }
            if (s === 'swim' && dt) { x += face * 0.15 * dt / (M * k); if (Math.abs(x - PONDS[pond][1]) * M * k > 5) face = x > PONDS[pond][1] ? -1 : 1; }
            m.setLatLng([y, x]);
            cls(m, { w: face < 0, still: s !== 'walk' || !dt, swim: s === 'swim', bask: s === 'bask' });
          } });
        }

        // Dog walkers: an owner with a dog on every beach and walking trail in the towns that have a zoom button where dogs are allowed right now, following the same
        // holiday dog-coast rules as the list (Melbourne time, rechecked each minute). Where dogs must be on lead the
        // dog trots beside its owner on a lead; where off-lead is allowed it runs ahead, sniffs, dashes to the
        // waterline and comes back, always with its owner close by. Where dogs are banned or unconfirmed, nobody
        // is there (so the beach empties at 10 am on 1 December to 30 April on the Phillip Island lead-only beaches).
        {
          const DOGCOL = [['#a8713a', '#6e4a22'], ['#2b2b2b', '#111'], ['#e6cf9c', '#b8a06a'], ['#8a8f94', '#5c6166']];
          const JACKET = ['#c23b3b', '#2f6fb0', '#3f9a5b', '#e0a32e', '#7b4aa8'];
          const dogArt = c => '<ellipse cx="8" cy="9.4" rx="5.6" ry=".7" fill="#000" opacity=".2"/>' +
            '<g class="cl2"><path d="M4 7L3.6 9.6M6 7L6.2 9.6M10.6 7L10.2 9.6M12.4 7L12.8 9.6" stroke="' + c[1] + '" stroke-width="1" stroke-linecap="round"/></g>' +
            '<g class="dtail"><path d="M2.6 5.2C1.4 3.8 1 2.8 1.2 2" stroke="' + c[0] + '" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>' +
            '<ellipse cx="7.4" cy="5.6" rx="5" ry="2.5" fill="' + c[0] + '"/>' +
            '<path d="M11 4.4C11.4 2.6 12.6 1.8 13.6 2.2C14.8 2.6 15.2 3.8 15 4.8C14.4 5.8 12.6 6.2 11 5.6Z" fill="' + c[0] + '"/>' +
            '<path d="M11.6 2.6C11 1.8 11.8 1 12.6 2Z" fill="' + c[1] + '"/><circle cx="13.6" cy="3.4" r=".45" fill="#111"/><ellipse cx="15.1" cy="4.2" rx=".6" ry=".5" fill="#111"/>';
          const personArt = (j, x0) => '<g class="fl"><path d="M' + (x0 + 2.6) + ' 14L' + (x0 + 2) + ' 20.6H' + (x0 + 3.6) + '" stroke="#2d3a4a" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
            '<g class="fr"><path d="M' + (x0 + 3.8) + ' 14L' + (x0 + 4.4) + ' 20.6H' + (x0 + 6) + '" stroke="#2d3a4a" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
            '<rect x="' + x0 + '.6" y="7.2" width="5" height="7.4" rx="1.4" fill="' + j + '"/>' +
            '<circle cx="' + (x0 + 3.4) + '" cy="4.8" r="2.3" fill="#e9c29f"/><path d="M' + (x0 + 1) + ' 4C' + (x0 + 1.6) + ' 1.8 ' + (x0 + 5.6) + ' 1.8 ' + (x0 + 6.2) + ' 4Z" fill="#f2efe6"/>';
          const walkers = [];
          for (const p of places) {
            if ((p.kind !== 'beach' && p.kind !== 'walk') || !p.r || p.r.base === 'no') continue;
            const pts = lineOf(p.id);
            if (!pts || pts.length < 2) continue;
            const P = path(pts);
            if (P.len < 120) continue;
            const mid = P.at(P.len / 2).ll; // only where there is a town button: Grantville, Corinella, Phillip Island, San Remo, Wonthaggi, Cape Paterson, Inverloch
            if (!TOWNS.some(t => mid.lat >= t[2][0][0] && mid.lat <= t[2][1][0] && mid.lng >= t[2][0][1] && mid.lng <= t[2][1][1])) continue;
            const n = P.len > 1500 ? 3 : P.len > 400 ? 2 : 1, ws = [];
            for (let i = 0; i < n; i++) {
              const j = JACKET[(walkers.length + i) % JACKET.length], c = DOGCOL[(walkers.length + i * 2) % DOGCOL.length];
              ws.push({ d: rnd(0, P.len), dir: Math.random() < 0.5 ? -1 : 1, pause: rnd(0, 3), col: c,
                lead: mk('dogleash', [28, 22], [12, 21], personArt(j, 4) + '<path d="M11 10.4Q15 12.5 19.4 13" stroke="#c0392b" stroke-width=".6" fill="none"/>' +
                  '<g transform="translate(12 12.4)">' + dogArt(c) + '</g>'),
                owner: mk('walker', [14, 22], [7, 21], personArt(j, 3)),
                dog: mk('dogfree', [16, 10], [8, 9], dogArt(c)),
                dd: 0, oo: 3, tdd: 0, too: 3, face: 1, dpause: 0 });
            }
            walkers.push(...ws.map(w => Object.assign(w, { P, place: p })));
          }
          const byPlace = new Map();
          for (const w of walkers) (byPlace.get(w.place) || byPlace.set(w.place, []).get(w.place)).push(w);
          for (const [p, ws] of byPlace) {
            const P = ws[0].P;
            for (const w of ws) { w.dd = w.d; w.tdd = w.d; }
            let st = 'no', stAt = -1;
            groups.push({ box: P.box.pad(0.1), ms: ws.flatMap(w => [w.lead, w.owner, w.dog]), step(dt) {
              const c = now(), key = c.d * 2000 + Math.floor(c.min);
              if (key !== stAt) { stAt = key; st = R.stateOn(p.r, c.y, c.mo, c.d, Math.floor(c.min)); }
              for (const w of ws) {
                const show = st === 'on' || st === 'off';
                if (dt) {
                  w.pause -= dt;
                  if (w.pause <= 0) {
                    w.d += w.dir * 4 * dt;
                    if (w.d >= P.len || w.d <= 0) { w.d = clamp(w.d, 0, P.len); w.dir = -w.dir; w.pause = rnd(1.5, 3); }
                    else if (Math.random() < dt / 25) w.pause = rnd(1.5, 4);
                  }
                }
                const so = p.kind === 'beach' ? 4 : 0, po = P.at(w.d, so), east = po.east, onLead = st === 'on';
                cls(w.lead, { gone: !(show && onLead), w: w.dir * east < 0, still: w.pause > 0 || !dt });
                cls(w.owner, { gone: !(show && !onLead), w: w.dir * east < 0, still: w.pause > 0 || !dt });
                cls(w.dog, { gone: !(show && !onLead) });
                if (!show) continue;
                if (onLead) { const pl = P.at(w.d + w.dir * 1.2, so); w.lead.setLatLng(pl.ll); w.dd = w.d; continue; }
                w.owner.setLatLng(po.ll);
                // free dog: dashes to a spot near its owner (ahead, at the waterline, behind), sniffs, returns; never beyond 40 m
                w.dpause -= dt;
                const dx = w.tdd - w.dd, dy = w.too - w.oo, dist = Math.hypot(dx, dy);
                if (dist < 0.6 || Math.abs(w.dd - w.d) > 40) {
                  if (w.dpause <= 0 && dt) {
                    if (dist < 0.6 && Math.random() < 0.5) w.dpause = rnd(1, 3);
                    const r = Math.random();
                    w.tdd = w.d + (r < 0.55 ? w.dir * rnd(12, 32) : r < 0.8 ? -w.dir * rnd(8, 22) : rnd(-6, 6));
                    w.too = r > 0.7 ? -rnd(6, 14) : rnd(-2, 8);
                    if (w.dpause <= 0) w.dpause = 0;
                  }
                }
                if (w.dpause <= 0 && dt && dist > 0.2) {
                  const sp = Math.min(11 * dt, dist); w.dd += dx / dist * sp; w.oo += dy / dist * sp; if (Math.abs(dx) > 0.2) w.face = dx > 0 ? 1 : -1;
                }
                const pd = P.at(w.dd, w.oo);
                w.dog.setLatLng(pd.ll);
                cls(w.dog, { w: w.face * pd.east < 0, still: w.dpause > 0 || dist < 0.3 || !dt });
              }
            } });
          }
        }

        // The Victorian Desalination Plant at Williamsons Beach, Wonthaggi, and the tunnels you never see: a 1.2 km
        // intake and a 1.5 km outlet, drawn to scale from the plant's southern edge out under the seabed (lengths from
        // the Victorian Government and AquaSure; the heads are about 500 m apart; directions are approximate). The
        // first 740 m is the mapped adit to the shore (OpenStreetMap). Sea water flows in along one and brine out the other.
        {
          const START = [-38.59043, 145.52275], k = kOf(START[0]);
          const end = (deg, len) => [START[0] + len * Math.cos(deg * Math.PI / 180) / M, START[1] + len * Math.sin(deg * Math.PI / 180) / (M * k)];
          const A = end(227, 1200), B = end(244, 1500);
          // each tunnel is drawn as a pipe: steel casing, a lighter bore, and a stream of water (in) or brine (out) moving along it
          const pipe = (to, cl) => [
            L.polyline([START, to], { interactive: false, className: 'desalcase', weight: 8, opacity: .92, lineCap: 'round' }),
            L.polyline([START, to], { interactive: false, className: 'desalbore ' + cl, weight: 4.5, opacity: 1, lineCap: 'round' }),
            L.polyline([START, to], { interactive: false, className: 'desal ' + cl, weight: 2.4, opacity: 1, dashArray: '1 9', lineCap: 'round' })];
          const LBL = txt => '<text x="14" y="11" font-size="9.5" font-weight="700" fill="#0d4f78" stroke="#fff" stroke-width="1.6" paint-order="stroke" font-family="sans-serif">' + txt + '</text>';
          // intake head: a screened cylinder on the seabed with water streaming in; outlet head: a diffuser with brine jets and bubbles
          const head = (p, txt, inflow) => mkMarker('desalhead', [110, 34], [8, 26], LBL(txt) +
            (inflow ? '<rect x="1" y="21" width="14" height="10" rx="3" fill="#8a9aa3" stroke="#4d5b63" stroke-width="1"/><path d="M4 22V30M7 22V30M10 22V30M13 22V30" stroke="#4d5b63" stroke-width=".7"/>' +
              '<g class="dsin"><path d="M-3 26H1M-5 23.5H-1M-5 28.5H-1" stroke="#7cc4ea" stroke-width="1.2" stroke-linecap="round"/></g>' :
              '<rect x="2" y="24" width="12" height="7" rx="2" fill="#8a9aa3" stroke="#4d5b63" stroke-width="1"/><path d="M4 24V20M8 24V18M12 24V20" stroke="#4d5b63" stroke-width="1.6" stroke-linecap="round"/>' +
              '<g class="dsbub"><circle cx="4" cy="16" r="1.1" fill="#e9dcb0"/><circle cx="8" cy="13" r="1.4" fill="#e9dcb0"/><circle cx="12" cy="16" r="1.1" fill="#e9dcb0"/></g>')).setLatLng(p);
          const intake = head(A, 'intake 1.2 km', true), outlet = head(B, 'outlet 1.5 km', false);
          // the plant: reverse osmosis hall with its green roof, pressure-vessel racks, pump house, storage tanks, pipes with moving water, a status light
          const plant = mkMarker('desalplant', [150, 66], [75, 58],
            '<text x="75" y="10" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0d4f78" stroke="#fff" stroke-width="1.6" paint-order="stroke" font-family="sans-serif">desalination plant</text>' +
            '<ellipse cx="75" cy="60" rx="66" ry="4" fill="#000" opacity=".18"/>' +
            '<rect x="10" y="34" width="70" height="22" rx="2" fill="#d9dee2" stroke="#7b868d" stroke-width="1"/><path d="M8 35Q45 24 82 35V38H8Z" fill="#5f9a4a"/><path d="M8 35Q45 24 82 35" stroke="#3f7a32" stroke-width="1" fill="none"/>' +
            '<g fill="#8fa4b0"><rect x="16" y="42" width="8" height="12" rx="1"/><rect x="28" y="42" width="8" height="12" rx="1"/><rect x="40" y="42" width="8" height="12" rx="1"/><rect x="52" y="42" width="8" height="12" rx="1"/><rect x="64" y="42" width="8" height="12" rx="1"/></g>' +
            '<rect x="86" y="38" width="20" height="18" rx="2" fill="#c3cbd1" stroke="#7b868d" stroke-width="1"/><rect x="90" y="34" width="5" height="6" fill="#7b868d"/>' +
            '<g class="dsspin" style="transform-origin:96px 47px"><circle cx="96" cy="47" r="5.5" fill="#eef1f3" stroke="#7b868d" stroke-width=".8"/><path d="M96 42.5V51.5M91.5 47H100.5" stroke="#4d5b63" stroke-width="1.2"/></g>' +
            '<g stroke="#7b868d" stroke-width="1"><ellipse cx="122" cy="46" rx="11" ry="3" fill="#dfe5e9"/><rect x="111" y="46" width="22" height="10" fill="#dfe5e9" stroke="none"/><path d="M111 46V56M133 46V56"/><ellipse cx="122" cy="56" rx="11" ry="3" fill="#cfd6db"/>' +
              '<ellipse cx="143" cy="50" rx="6" ry="2" fill="#dfe5e9"/><rect x="137" y="50" width="12" height="6" fill="#dfe5e9" stroke="none"/><path d="M137 50V56M149 50V56"/><ellipse cx="143" cy="56" rx="6" ry="2" fill="#cfd6db"/></g>' +
            '<path class="dspipe" d="M80 50H86M106 50H111M133 53H137" stroke="#3b9bd0" stroke-width="2.4" fill="none" stroke-dasharray="3 3"/>' +
            '<path class="dspipe" d="M10 58H4V64H75" stroke="#3b9bd0" stroke-width="2" fill="none" stroke-dasharray="3 3"/>' +
            '<circle class="dsblink" cx="104" cy="41" r="1.8" fill="#3cff6a"/>').setLatLng([-38.5885, 145.5247]);
          groups.push({ box: L.latLngBounds([START, A, B, [-38.5866, 145.5273]]).pad(0.3), ms: [...pipe(A, 'in'), ...pipe(B, 'out'), intake, outlet, plant], step() {} });
        }

        // Grey mangroves (OSM mangrove wetlands around Western Port) that follow the real tide at Corinella: at low tide
        // mud and the pencil-like breathing roots show, at high tide the water stands round the trunks.
        {
          const TREE = '<ellipse class="mud" cx="8" cy="13" rx="6.5" ry="1.6" fill="#5d5240" opacity=".75"/>' +
            '<g class="roots" stroke="#6b5e48" stroke-width=".55" stroke-linecap="round"><path d="M3.6 13V11.6M5.4 13.4V11.8M10.6 13.4V11.6M12.4 13V11.4M7.4 13.6V12.2M9 13.6V12"/></g>' +
            '<path d="M7.4 12.6L7.6 7.2M8.6 12.6L8.4 7.6" stroke="#4d4030" stroke-width="1" stroke-linecap="round"/>' +
            '<circle cx="5.6" cy="5.6" r="3.1" fill="#5f7a3f"/><circle cx="10.4" cy="5.4" r="3.2" fill="#6c8a47"/><circle cx="8" cy="3.6" r="3" fill="#7a9a52"/>' +
            '<path class="wat" d="M1 12.4C3 11 13 11 15 12.4C14 14.2 2 14.2 1 12.4Z" fill="#4f86a8" opacity=".75"/>' +
            '<path class="wat" d="M3 12.8Q8 12 13 12.8" stroke="#fff" stroke-width=".4" fill="none" opacity=".7"/>';
          const forest = mangroves.map(f => {
            const ms = f.pts.map(p => ({ p, m: mk('mangrove', [16, 14], [8, 13], TREE) }));
            ms.forEach(o => o.m.setLatLng(o.p));
            return { ms, band: '', box: L.latLngBounds(f.pts).pad(0.15) };
          });
          for (const f of forest) groups.push({ box: f.box, ms: f.ms.map(o => o.m), step() {
            const td = tideNow('eliz', Date.now());
            const h = td ? (td.h - 0.07) / 3.03 : 0.5, band = h < 0.33 ? 'tlo' : h < 0.66 ? 'tmid' : 'thi';
            if (band === f.band) return;
            f.band = band;
            for (const o of f.ms) cls(o.m, { tlo: band === 'tlo', tmid: band === 'tmid', thi: band === 'thi' });
          } });
        }

        // Dirt jumps off Boobialla Road, near Surf Beach (made up, like the rest): three jumps in a row and riders
        // lapping back and forth, launching off each lip, landing nose-down, now and then throwing a whip.
        {
          const A = [-38.51391, 145.31075], B = [-38.51391, 145.31155], P = P2([A, B]);
          const JUMPS = [0.25, 0.5, 0.75].map(f => f * P.len), LIFT = 7; // metres either side of a lip that a rider is in the air
          const JUMP = '<path d="M1 7.6C4 7.4 7 4.2 10.5 1.6C11.4 1.2 12 1.6 12.2 2.4L14 7.6Z" fill="#8a6a45"/><path d="M14 7.6C15.5 5.6 17 4.8 19 7.6Z" fill="#7a5c3b"/>' +
            '<path d="M2 7.8H19" stroke="#6b5034" stroke-width=".6"/><path d="M5 6.4L6.2 6M8 4.4L9 4" stroke="#a88a62" stroke-width=".5"/>';
          const jumps = JUMPS.map(d => { const m = mk('dirtjump', [20, 8], [10, 7.6], JUMP); m.setLatLng(P.at(d).ll); return m; });
          const BIKE = c => '<g class="db"><circle cx="4.5" cy="11" r="2.6" fill="none" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="15.5" cy="11" r="2.6" fill="none" stroke="#1a1a1a" stroke-width="1.2"/>' +
            `<path d="M4.5 11L8 7H13L15.5 11" stroke="#555" stroke-width=".9" fill="none"/><path d="M7 6.6H13.6L15.6 5L14.6 7.6H7.6Z" fill="${c}"/><path d="M15.4 4.6L16.6 8.6" stroke="#444" stroke-width=".8"/>` +
            `<path d="M9.2 6.4L10 3.6L12.6 4.2" stroke="#1d2a3a" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M10 6.6L11.2 9.2" stroke="#1d2a3a" stroke-width="1.2" stroke-linecap="round"/>` +
            `<circle cx="10.2" cy="2.4" r="1.5" fill="${c}"/><path d="M10.9 2.1L12.2 2.5" stroke="#222" stroke-width=".6"/></g>` +
            '<path class="dust" d="M0 13Q2 11.4 4 13.2" stroke="#b89b72" stroke-width="1" fill="none" opacity=".8"/>';
          const riders = ['#ff6a00', '#1e88e5', '#43a047'].map((c, i) => ({ m: mk('dirtbike', [20, 14], [10, 13], BIKE(c)), d: i * P.len / 3, dir: i % 2 ? -1 : 1,
            sp: rnd(7, 9), turn: 0, whip: 0, wait: rnd(0, 2) }));
          groups.push({ box: P.box.pad(1), ms: jumps.concat(riders.map(r => r.m)), step(dt) {
            for (const r of riders) {
              if (r.wait > 0) { r.wait -= dt; }
              else if (r.turn > 0) { r.turn -= dt; if (r.turn <= 0) r.dir = -r.dir; }
              else if (dt) {
                r.d += r.dir * r.sp * dt;
                if (r.d < 0 || r.d > P.len) { r.d = clamp(r.d, 0, P.len); r.turn = rnd(0.8, 1.6); r.sp = rnd(7, 9); }
              }
              // in the air over a jump: up and down, nose up on take-off and down for the landing
              let lift = 0, tilt = 0;
              for (const j of JUMPS) {
                const u = (r.d - j) * r.dir + LIFT * 0.3; // take off a little before the lip
                if (u > 0 && u < LIFT * 2) { const f = u / (LIFT * 2); lift = 9 * Math.sin(Math.PI * f); tilt = -18 + 36 * f; if (f < 0.05 && Math.random() < 0.25) r.whip = 1; }
              }
              if (!lift) r.whip = 0;
              const p = P.at(r.d, rnd(-0.02, 0.02));
              r.m.setLatLng(p.ll);
              const db = r.m.getElement()?.querySelector('.db');
              if (db) db.style.transform = lift ? `translateY(${(-lift).toFixed(1)}px) rotate(${tilt.toFixed(0)}deg)${r.whip ? ` skewY(${(14 * Math.sin(Math.PI * Math.min(1, lift / 9))).toFixed(0)}deg)` : ''}` : '';
              cls(r.m, { w: r.dir * p.east < 0, still: r.wait > 0 || r.turn > 0 || !dt, air: lift > 0, turning: r.turn > 0 });
            }
          } });
        }

        // Thirty Frenchmen, each strolling a different road or track on French Island: striped shirt, red scarf,
        // beret, baguette. They stroll, stop, wave the baguette to make a point, and now and then take a bite.
        const FRENCH = '<ellipse cx="6" cy="21.2" rx="3.5" ry=".8" fill="#000" opacity=".22"/>' +
          '<g class="fl"><path d="M5.2 14L4.6 20.6H6.2" stroke="#1b1b1b" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
          '<g class="fr"><path d="M6.8 14L7.4 20.6H9" stroke="#1b1b1b" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
          '<path d="M4.4 8.6L3.4 12.4" stroke="#f1c9a5" stroke-width="1.1" stroke-linecap="round"/>' +
          '<rect x="3.6" y="7.5" width="5" height="7" rx="1.2" fill="#fff"/><path d="M3.6 8.8H8.6M3.6 10.4H8.6M3.6 12H8.6M3.6 13.6H8.6" stroke="#1f4fa8" stroke-width=".8"/>' +
          '<path d="M3.6 14H8.6" stroke="#1b1b1b" stroke-width="1"/>' +
          '<path d="M4.3 7.2H8.1L7.5 8.3H4.9Z" fill="#d2232a"/><path d="M7.6 7.8L9 9.8L8.2 10.1L7.1 8.3Z" fill="#d2232a"/>' +
          '<circle cx="6.2" cy="5" r="2.1" fill="#f1c9a5"/><circle cx="8.25" cy="5.2" r=".5" fill="#e3ab86"/><circle cx="7.3" cy="4.5" r=".28" fill="#111"/>' +
          '<path d="M6.9 6.2C7.5 6.7 8.3 6.7 8.9 6.1" stroke="#3a2a1f" stroke-width=".6" fill="none" stroke-linecap="round"/>' +
          '<path d="M3.7 3.7C4 2.2 6 1.5 7.9 2C9 2.3 9.2 3.2 8.7 3.7Z" fill="#111"/><path d="M6.2 1.8L6.4 1" stroke="#111" stroke-width=".55" stroke-linecap="round"/>' +
          '<g class="fa"><path d="M7.8 8.6L9.2 11.6" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/><path d="M8.2 9.4L8.9 10.9" stroke="#1f4fa8" stroke-width=".6"/>' +
          '<path d="M8 14.2L12.2 6.6" stroke="#d9a35a" stroke-width="1.6" stroke-linecap="round"/><path d="M9.3 11.4L10 11.9M10.2 9.8L10.9 10.3M11.1 8.2L11.8 8.7" stroke="#b57b35" stroke-width=".45"/>' +
          '<circle cx="9.3" cy="11.8" r=".75" fill="#f1c9a5"/></g>';
        FI_ROADS.forEach((road, i) => {
          if (road.length < 2) return;
          const P = P2(road), m = mk('frenchman f' + (i % 3), [12, 22], [6, 21], FRENCH);
          let d = rnd(0, P.len), dir = Math.random() < 0.5 ? -1 : 1, s = 'stroll', t = rnd(2, 8);
          groups.push({ box: P.box.pad(0.2), ms: [m], step(dt) {
            t -= dt;
            if (t <= 0 && dt) {
              const r = Math.random();
              if (s === 'stroll') { s = r < 0.45 ? 'gesture' : r < 0.7 ? 'bite' : 'pause'; t = s === 'bite' ? 1.4 : rnd(1.5, 3.5); }
              else { s = 'stroll'; t = rnd(4, 12); if (Math.random() < 0.3) dir = -dir; }
            }
            if (s === 'stroll') { d += dir * 1.2 * dt; if (d < 0 || d > P.len) { d = clamp(d, 0, P.len); dir = -dir; } }
            const p = P.at(d, 3); // on the verge
            m.setLatLng(p.ll);
            cls(m, { w: dir * p.east < 0, still: s !== 'stroll' || !dt, gesture: s === 'gesture' && !!dt, bite: s === 'bite' });
          } });
        });
      }

      // Purple swamphens at Purple Hen Wines: high-stepping about, flicking their tails to flash the white
      // underneath, pulling at the grass, and the odd quick run.
      {
        const HOME = [-38.4943, 145.2916], k = Math.cos(HOME[0] * Math.PI / 180);
        const HEN = '<ellipse cx="8" cy="17.2" rx="5" ry=".8" fill="#000" opacity=".2"/>' +
          '<path class="hl" d="M7.5 11.5L6.8 17M9.5 11.5L10.2 17" stroke="#e05a2b" stroke-width=".9" stroke-linecap="round"/>' +
          '<path d="M4.8 17.1H8.6M8.4 17.1H12.2" stroke="#e05a2b" stroke-width=".6" stroke-linecap="round"/>' +
          '<g class="ht"><path d="M3.2 8.5L1 6.2L2.2 9.8Z" fill="#1f2350"/><path d="M2.2 9.2L.6 8.4L1.4 10.6L3 10.1Z" fill="#fff"/></g>' +
          '<path d="M2.5 9C3 6.2 6 5 9 5.4C11.5 5.8 12.5 7.5 12 9.8C11.5 11.8 9 12.5 6.5 12.2C4 11.9 2.5 10.8 2.5 9Z" fill="#2d3480"/>' +
          '<path d="M10 6.2C11.8 7 12.4 8.8 11.8 10.5C11 9 10.6 7.5 10 6.2Z" fill="#4b5fc1"/>' +
          '<g class="hh"><path d="M10.5 6.5C11 4.5 11.5 3 13 2.6C14.2 2.3 15 3 14.8 4C14.2 4.8 13 5 12.6 6.2L12 8Z" fill="#3a4aa8"/>' +
          '<path d="M13.6 2.2C14.4 1.8 15.2 2.2 15.4 3L17.2 4L15 4.6Z" fill="#d7262b"/><circle cx="14" cy="3.3" r=".35" fill="#b00"/></g>';
        const hens = Array.from({ length: 3 }, (_, i) => ({ m: mk('swamphen h' + i, [18, 18], [8, 17], HEN), y: HOME[0] + rnd(-8, 8) / M, x: HOME[1] + rnd(-8, 8) / (M * k),
          vy: 0, vx: 0, s: 'stand', t: rnd(0.5, 3), face: Math.random() < 0.5 ? 1 : -1 }));
        groups.push({ box: L.latLngBounds([[HOME[0] - 3e-4, HOME[1] - 3e-4], [HOME[0] + 3e-4, HOME[1] + 3e-4]]), ms: hens.map(b => b.m), step(dt) {
          for (const b of hens) {
            b.t -= dt;
            if (b.t <= 0 && dt) {
              const r = Math.random();
              if (b.s === 'stalk' || b.s === 'run') { b.s = Math.random() < 0.6 ? 'peck' : 'stand'; b.t = rnd(1, 3); }
              else if (r < 0.65 || r > 0.93) {
                const away = Math.hypot((b.y - HOME[0]) * M, (b.x - HOME[1]) * M * k), run = r > 0.93;
                const a = away > 20 ? Math.atan2((HOME[0] - b.y) * M, (HOME[1] - b.x) * M * k) : rnd(0, Math.PI * 2), dd = run ? rnd(4, 8) : rnd(1, 4);
                b.s = run ? 'run' : 'stalk'; b.t = dd / (run ? 3.5 : 0.5);
                b.vy = dd * Math.sin(a) / M / b.t; b.vx = dd * Math.cos(a) / (M * k) / b.t; b.face = Math.cos(a) < 0 ? -1 : 1;
              }
              else { b.s = r < 0.85 ? 'peck' : 'stand'; b.t = rnd(1, 3); }
            }
            if (b.s === 'stalk' || b.s === 'run') { b.y += b.vy * dt; b.x += b.vx * dt; }
            b.m.setLatLng([b.y, b.x]);
            cls(b.m, { w: b.face < 0, still: (b.s !== 'stalk' && b.s !== 'run') || !dt, run: b.s === 'run', peck: b.s === 'peck' });
          }
        } });
      }
    }

    let running = false, last = 0, odd = false;
    const loop = now => {
      const on = groups.filter(g => g.shown);
      if (!on.length || reduceMotion.matches) { running = false; return; }
      // with lots on screen (zoomed out), move them every other frame: half the work for phones, same look
      const busy = on.reduce((n, g) => n + g.ms.length, 0) > 60;
      odd = !odd;
      if (!busy || odd) {
        const dt = Math.min((now - (last || now)) / 1000, 0.1);
        last = now;
        for (const g of on) g.step(dt);
      }
      requestAnimationFrame(loop);
    };
    const show = () => {
      document.documentElement.classList.toggle('night', isDark()); // dark mode: lights glow and show from further out
      // Shown by how much map is on screen, not by zoom number, so a phone and a wide computer screen feel the
      // same: up to 7 km across by default (a 735-pixel-wide window at zoom 13.75 shows 6.5 km).
      const view = map.getBounds(), mid = view.getCenter().lat;
      const across = L.latLng(mid, view.getWest()).distanceTo(L.latLng(mid, view.getEast()));
      for (const g of groups) {
        const want = across <= (g.span ? g.span() : 7000) && view.intersects(g.box) && (!g.when || g.when());
        if (want && !g.shown) { g.ms.forEach(m => m.addTo(map)); g.shown = true; g.step(0); }
        else if (!want && g.shown) { g.ms.forEach(m => m.remove()); g.shown = false; }
      }
      if (!running && !reduceMotion.matches && groups.some(g => g.shown)) { running = true; last = 0; requestAnimationFrame(loop); }
    };
    map.on('moveend', show);
    new MutationObserver(show).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    darkPref.addEventListener?.('change', show);
    show();
  }


  function tick() {
    const t = now();
    const put = (el, text) => { if (el.textContent !== text) el.textContent = text; };
    put($('clock'), (planned ? 'Showing ' : '') + when(t));
    for (const el of document.querySelectorAll('[data-count]')) put(el, countLine(byId[el.dataset.count], t, el.hasAttribute('data-short')));
    for (const p of current && !shown.includes(current) ? [...shown, current] : shown) {
      const span = p.chip?.getElement()?.querySelector('.chip > span');
      if (span) put(span, p.st.at ? `${SWORD[p.st.state]} · ${cd(p.st.at - t, true).split(' ').slice(0, 2).join(' ')}` : SWORD[p.st.state]);
    }
    const mark = document.querySelector('.nowmark');
    if (mark) { const w = R.wall(t); mark.style.left = ((w.hour * 60 + w.minute) / 14.4) + '%'; }
  }

  // ---- place detail
  const clock12 = m => {
    if (m === 0 || m === 1440) return 'midnight';
    if (m === 720) return 'midday';
    const h = Math.floor(m / 60), mm = m % 60;
    return `${(h % 12) || 12}${mm ? ':' + pad2(mm) : ''} ${h < 12 ? 'am' : 'pm'}`;
  };
  function dayPlan(p, t) {
    const w = R.wall(t), segs = [];
    for (let m = 0; m < 1440; m++) {
      const s = R.stateOn(p.r, w.year, w.month, w.day, m);
      if (!segs.length || segs[segs.length - 1].s !== s) segs.push({ s, from: m });
    }
    segs.forEach((g, i) => { g.to = segs[i + 1]?.from ?? 1440; });
    return { segs, nowMin: w.hour * 60 + w.minute };
  }
  function statusHTML(p, t) {
    const w = R.words(p.st), s = p.st.state;
    let html = `<div class="status st-${s}"><div class="shead">${svg(SICON[s])}<span>${w.head}</span></div>` +
      (p.st.at ? `<p class="big count" data-count="${p.id}">${countLine(p, t)}</p><p class="meta">Changes ${esc(when(p.st.at))}</p>`
               : '<p class="meta">This rule does not change with the time.</p>') + '</div>';
    if (p.timed) {
      const { segs, nowMin } = dayPlan(p, t);
      html += `<section class="timeline" aria-labelledby="tl-h"><h3 id="tl-h">${planned ? 'That day' : 'Today'}</h3>` +
        `<div class="bar" aria-hidden="true">${segs.map(g => `<span class="seg st-${g.s}" style="left:${g.from / 14.4}%;width:${(g.to - g.from) / 14.4}%"></span>`).join('')}` +
        `<span class="nowmark" style="left:${nowMin / 14.4}%"></span></div>` +
        `<div class="ticks" aria-hidden="true"><span>12am</span><span>6am</span><span>12pm</span><span>6pm</span><span>12am</span></div>` +
        `<ul class="segs">${segs.length === 1 ? `<li class="st-${segs[0].s}"><span class="dot"></span>All day: ${SLONG[segs[0].s]}</li>` :
          segs.map(g => `<li class="st-${g.s}"><span class="dot"></span>${clock12(g.from)} to ${clock12(g.to)}: ${SLONG[g.s]}</li>`).join('')}</ul></section>`;
    }
    return html;
  }
  function dirTo(lat, lng, name) {
    const ll = `${lat.toFixed(5)},${lng.toFixed(5)}`;
    if (ios) return `https://maps.apple.com/?daddr=${ll}`;
    if (android) return `geo:0,0?q=${ll}(${encodeURIComponent(name).replace(/[()]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase())})`;
    return `https://www.openstreetmap.org/directions?to=${lat.toFixed(5)}%2C${lng.toFixed(5)}`;
  }
  const dirUrl = p => dirTo(p.centre.lat, p.centre.lng, p.name);
  const copyBtn = (lat, lng) => `<button type="button" class="btn" data-copy="${lat.toFixed(5)}, ${lng.toFixed(5)}">${svg('copy')} Copy coordinates</button>`;
  function detailHTML(p, t) {
    const links = p.src.map(s => data.sources[s][1] ? `<li><a href="${data.sources[s][1]}" target="_blank" rel="noopener">${esc(data.sources[s][0])}</a></li>` : `<li>${esc(data.sources[s][0])}</li>`).join('');
    return `<button type="button" class="back" id="back">${svg('back')} All places</button>` +
      `<div class="dtitle st-${p.st.state}"><span class="kicon">${svg(KICON[p.kind])}</span><div>` +
      `<h2 id="dname" tabindex="-1">${esc(p.name)}</h2><p class="meta">${KIND1[p.kind]}${p.town ? ' · ' + esc(p.town) : ''}${p.dist != null ? ' · ' + km(p.dist) + ' away' : ''}</p></div></div>` +
      `<div class="dactions"><button type="button" class="btn" id="fav" aria-pressed="${isFav(p)}">${svg('star')}<span>${isFav(p) ? 'Saved' : 'Save'}</span></button>` +
      (seasonal.includes(p) ? `<button type="button" class="btn" data-page="alerts">${svg('bell')} Alerts</button>` : '') + '</div>' +
      `<div id="dstatus">${statusHTML(p, t)}</div><div id="dtides">${tideHTML(p, t)}</div>` +
      `<section class="dtext" aria-labelledby="rule-h"><h3 id="rule-h">The rule</h3><p>${esc(p.r.text)}</p>` +
      (p.note ? `<p>${esc(p.note)}</p>` : '') +
      (p.kind === 'beach' && nesting(t) ? '<p><strong>Plover nesting season:</strong> look for temporary signs and fences on this beach.</p>' : '') +
      (p.approx ? '<p class="meta">Position or ends are approximate.</p>' : '') + '</section>' +
      `<div class="dactions"><a class="btn primary" href="${dirUrl(p)}"${android ? '' : ' target="_blank" rel="noopener"'}>${svg('nav')} Directions</a>` +
      (navigator.share ? `<button type="button" class="btn" id="share">${svg('share')} Share</button>` : '') +
      copyBtn(p.centre.lat, p.centre.lng) + '</div><p class="meta copymsg" role="status"></p>' +
      facHTML(p) + accessHTML(p) +
      (CONTACT ? `<p><a class="btn" href="${reportUrl(p)}">${svg('flag')} Report a problem with this place</a></p>` : '') +
      `<details class="sources"><summary>Where this comes from</summary><ul>${links}</ul></details>`;
  }

  // ---- favourites (kept on this phone only)
  let favs = new Set();
  try { favs = new Set(JSON.parse(store.get('favs') || '[]')); } catch {}
  const isFav = p => favs.has(p.id);
  function toggleFav(p) {
    if (favs.has(p.id)) favs.delete(p.id); else favs.add(p.id);
    store.set('favs', JSON.stringify([...favs]));
    listKey = '';
    const b = $('fav');
    if (b) { b.setAttribute('aria-pressed', isFav(p)); b.querySelector('span').textContent = isFav(p) ? 'Saved' : 'Save'; }
    say(isFav(p) ? `${p.name} saved to favourites` : `${p.name} removed from favourites`);
    render();
    syncAlertsSoon();
  }

  // ---- tides (Bureau of Meteorology predictions, Western Port stations only)
  const hm = ts => new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', hour: 'numeric', minute: '2-digit' }).format(ts);
  const dayName = ts => new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'short', day: 'numeric', month: 'short' }).format(ts);
  const dayBounds = t => { const w = R.wall(t); return [R.toEpoch(w.year, w.month, w.day, 0), R.toEpoch(w.year, w.month, w.day, 1440)]; };
  const TOWN_STATION = { Cowes: 'cowes', Ventnor: 'cowes', Rhyll: 'eliz', 'San Remo': 'sanremo', Newhaven: 'sanremo',
    Corinella: 'eliz', Grantville: 'eliz', 'Coronet Bay': 'eliz', 'Tenby Point': 'eliz' };
  const station = p => {
    if (!tides || p.kind !== 'beach') return null;
    if (/Cleeland|Safety Beach/.test(p.name)) return 'sanremo';
    return TOWN_STATION[p.town] || null;
  };
  const tideEvents = sid => tides?.stations?.[sid]?.events || [];
  const tidesBetween = (sid, a, b) => tideEvents(sid).filter(e => e[0] * 60e3 >= a && e[0] * 60e3 < b);
  function tideNow(sid, t) {
    const ev = tideEvents(sid), i = ev.findIndex(e => e[0] * 60e3 > t);
    if (i <= 0) return null;
    const a = ev[i - 1], b = ev[i], f = (t - a[0] * 60e3) / ((b[0] - a[0]) * 60e3);
    return { rising: !!b[1], h: (a[2] + (b[2] - a[2]) * (1 - Math.cos(Math.PI * f)) / 2) / 100, next: b };
  }
  // A good time to go: within 2 hours of low tide, 6 am to 9 pm, while dogs are allowed. Today, else tomorrow.
  function bestTimes(p, sid, t) {
    for (let k = 0; k < 2; k++) {
      const w0 = R.wall(t), noon = R.toEpoch(w0.year, w0.month, w0.day + k, 720), w = R.wall(noon);
      const open = R.toEpoch(w.year, w.month, w.day, 360), shut = R.toEpoch(w.year, w.month, w.day, 1260);
      const list = [];
      for (const low of tidesBetween(sid, open - 2 * 3600e3, shut + 2 * 3600e3).filter(e => !e[1])) {
        const lt = low[0] * 60e3, a = Math.max(lt - 2 * 3600e3, open, k ? 0 : t), b = Math.min(lt + 2 * 3600e3, shut);
        let seg = null;
        for (let ts = a; ts <= b; ts += 5 * 60e3) {
          const ww = R.wall(ts), s = R.stateOn(p.r, ww.year, ww.month, ww.day, ww.hour * 60 + ww.minute);
          if ((s === 'off' || s === 'on') && seg && seg.s === s) seg.to = ts;
          else { if (seg) list.push(seg); seg = s === 'off' || s === 'on' ? { from: ts, to: ts, s, low: lt } : null; }
        }
        if (seg) list.push(seg);
      }
      const good = list.filter(s => s.to - s.from >= 30 * 60e3);
      if (good.length) return { day: k, list: good };
    }
    return { day: 0, list: [] };
  }
  function tideHTML(p, t) {
    if (p.kind !== 'beach') return '';
    const sid = station(p), head = `<h3 id="tide-h">${svg('waves')} Tides</h3>`;
    if (!sid) return `<section class="card-sec" aria-labelledby="tide-h">${head}<p class="meta">No official tide station near this beach, so no tide times here.</p></section>`;
    const [d0, d1] = dayBounds(t), day = tidesBetween(sid, d0, d1);
    if (!day.length) return `<section class="card-sec" aria-labelledby="tide-h">${head}<p class="meta">Tide times for this date are not loaded yet.</p></section>`;
    const n = tideNow(sid, t), best = bestTimes(p, sid, t);
    return `<section class="card-sec" aria-labelledby="tide-h">${head}` +
      (n ? `<p class="big">${n.rising ? 'Rising' : 'Falling'}, about ${n.h.toFixed(1)} m. ${n.next[1] ? 'High' : 'Low'} tide at ${hm(n.next[0] * 60e3)}.</p>` : '') +
      `<ul class="tidelist" aria-label="${planned ? 'Tides that day' : 'Tides today'}">${day.map(e => `<li class="${e[1] ? 'hi' : 'lo'}"><strong>${e[1] ? 'High' : 'Low'}</strong> ${hm(e[0] * 60e3)} <span class="meta">${(e[2] / 100).toFixed(1)} m</span></li>`).join('')}</ul>` +
      `<h4>Best time to go</h4>` + (best.list.length
        ? `<ul class="segs">${best.list.slice(0, 3).map(b => `<li class="st-${b.s}"><span class="dot"></span>${best.day ? 'Tomorrow, ' : ''}${hm(b.from)} to ${hm(b.to)}: ${SLONG[b.s]}, low tide ${hm(b.low)}</li>`).join('')}</ul>`
        : '<p class="meta">No low tide falls in dog hours today or tomorrow.</p>') +
      `<p class="meta">More sand near low tide. Times are for ${esc(tides.stations[sid].name)}, the nearest tide station: allow 15 to 30 minutes either way, and weather changes the height. ` +
      `Tide predictions © Commonwealth of Australia, Bureau of Meteorology. Not for boating. <a href="#about" data-page="about">Disclaimer</a></p></section>`;
  }

  // ---- facilities and access (from OpenStreetMap, plus a few checked notes)
  const FAC = { toilet: ['toilet', 'Toilets'], park: ['car', 'Parking'], water: ['droplet', 'Drinking water'], bin: ['trash', 'Bins'],
    bags: ['paw', 'Poo bags'], shelter: ['umbrella', 'Shelter or shade'], dispark: ['access', 'Accessible parking'] };
  const nearOf = p => (p.near || []).map(([i, d]) => [data.facilities[i], d]);
  const far = d => d < 15 ? 'here' : km(d);
  function facHTML(p) {
    if (p.kind === 'reserve' || p.kind === 'venue') return '';
    const by = {}, along = p.kind === 'walk' && p.geom === 'line';
    for (const [f, d] of nearOf(p)) (by[f[0]] ||= []).push([f, d]);
    const row = (icon, title, text) => `<li><span class="fi">${svg(icon)}</span><span><strong>${title}</strong> ${text}</span></li>`;
    const none = (icon, title) => `<li class="none"><span class="fi">${svg(icon)}<svg class="x" viewBox="0 0 24 24" aria-hidden="true" focusable="false">` +
      `<path class="halo" d="M5 5l14 14M19 5L5 19"/><path d="M5 5l14 14M19 5L5 19"/></svg></span><span><strong>${title}</strong><span class="vh">: none on the map nearby</span></span></li>`;
    const rows = [];
    if (p.kind === 'offpark') rows.push(row('fence', p.fenced ? 'Fenced' : 'Not known to be fenced', p.fenced ? '' : '<span class="meta">keep your dog in sight</span>'));
    for (const k of ['toilet', 'park', 'water', 'bin', 'bags', 'shelter']) {
      const l = by[k];
      if (!l) { rows.push(none(FAC[k][0], FAC[k][1])); continue; }
      const extra = k !== 'toilet' ? '' : l.some(([f]) => f[3].includes('c')) ? ', Changing Places' : l.some(([f]) => f[3].includes('a')) ? ', accessible' : '';
      rows.push(row(FAC[k][0], FAC[k][1], along ? `${l.length} along the route${extra}` : `${far(l[0][1])}${l.length > 1 ? ` (${l.length} nearby)` : ''}${extra}`));
    }
    if (p.kind === 'beach') {
      const a = p.acc || [], steps = a.filter(x => x[2].includes('s')).length;
      rows.push(a.length ? row('walk', 'Beach access tracks', `${a.length} on the map${steps ? `, ${steps} with steps` : ''}`) : none('walk', 'Beach access tracks'));
    }
    return `<section class="card-sec" aria-labelledby="fac-h"><h3 id="fac-h">What's there</h3><ul class="facs">${rows.join('')}</ul>` +
      `<p class="meta">A red cross means none is on the map nearby. From OpenStreetMap, which can be incomplete: not on the map doesn't mean there's none. Shown on the map while this page is open.</p></section>`;
  }
  function accessHTML(p) {
    if (p.kind === 'reserve' || p.kind === 'venue') return '';
    const near = nearOf(p);
    const toilet = near.find(([f]) => f[0] === 'toilet' && /[ac]/.test(f[3]));
    const parking = near.find(([f]) => f[0] === 'dispark' || (f[0] === 'park' && f[3].includes('a')));
    const out = [];
    if (p.access) out.push(`<p>${esc(p.access)}</p>`);
    out.push(`<p>${toilet ? `Accessible toilet ${far(toilet[1]) === 'here' ? 'here' : far(toilet[1]) + ' away'}${toilet[0][3].includes('c') ? ' (Changing Places)' : ''}.` : 'No accessible toilet on the map nearby.'} ` +
      `${parking ? `Accessible parking ${far(parking[1]) === 'here' ? 'here' : far(parking[1]) + ' away'}.` : 'No accessible parking marked on the map nearby.'}</p>`);
    if (p.kind === 'beach') {
      const a = p.acc || [], level = a.filter(x => !x[2].includes('s')).length, wc = a.filter(x => x[2].includes('a')).length;
      out.push(`<p>${a.length ? `${wc ? `${wc} access marked wheelchair-friendly. ` : ''}${level} of ${a.length} access tracks have no steps marked.` : 'No beach access tracks on the map here.'} Soft sand, slopes and the tide can still make it hard going.</p>`);
    }
    out.push('<p><a href="#access" data-page="access">Borrow a free beach wheelchair, and find Changing Places rooms</a></p>');
    return `<section class="card-sec" aria-labelledby="acc-h"><h3 id="acc-h">${svg('access')} Access</h3>${out.join('')}</section>`;
  }
  for (const p of places) {
    if (p.kind === 'reserve' || p.kind === 'venue') continue;
    p.easy = !!p.access || nearOf(p).some(([f, d]) => (f[0] === 'toilet' && /[ac]/.test(f[3]) && d < 300) || f[0] === 'dispark') ||
      (p.acc || []).some(a => a[2].includes('a'));
  }
  let facLayer = null;
  function showFacilities(p) {
    facLayer?.remove(); facLayer = null;
    if (!p) return;
    const icon = (name, cls = '') => L.divIcon({ className: 'fac ' + cls, iconSize: [26, 26], html: svg(name) });
    const ms = nearOf(p).map(([f]) => L.marker([f[1], f[2]], { keyboard: false, interactive: false, icon: icon(FAC[f[0]][0], /[ac]/.test(f[3]) ? 'a' : '') }));
    for (const a of p.acc || []) ms.push(L.marker([a[0], a[1]], { keyboard: false, interactive: false, icon: icon('walk', 'track') }));
    facLayer = L.layerGroup(ms).addTo(map);
  }

  // ---- seasonal heads-up: daytime rules about to change (or just changed)
  const RANK = { off: 0, on: 1, ask: 2, no: 3 };
  const seasonal = places.filter(p => (p.r.windows || []).some(w => w.season || w.easter));
  function seasonHTML(t) {
    const w = R.wall(t), noon = k => R.toEpoch(w.year, w.month, w.day + k, 720);
    const sample = (p, k) => { const d = R.wall(noon(k)); return [600, 720, 900, 1080].map(m => R.stateOn(p.r, d.year, d.month, d.day, m)); };
    const score = s => s.reduce((a, x) => a + RANK[x], 0);
    const today = new Map(seasonal.map(p => [p, sample(p, 0)]));
    const changes = k => seasonal.filter(p => sample(p, k).join() !== sample(p, k - 1).join());
    const tell = (k, list, started) => {
      const stricter = list.filter(p => score(sample(p, k)) > score(sample(p, k - 1))).length;
      const names = list.slice(0, 3).map(p => esc(p.name)).join(', ') + (list.length > 3 ? ` and ${list.length - 3} more` : '');
      return `<p class="notice"><span>${svg('calendar')}</span><span><strong>${started ? 'New today' : 'From ' + esc(dayName(noon(k)))}:</strong> daytime dog rules ` +
        `${started ? 'changed' : 'change'} at ${list.length} place${list.length > 1 ? 's' : ''} (${stricter === list.length ? 'stricter' : stricter ? 'some stricter, some relaxed' : 'relaxed'}): ${names}. ` +
        `<button type="button" class="link" data-plan="${noon(k)}">See that day</button></span></p>`;
    };
    const now0 = changes(0);
    if (now0.length) return tell(0, now0, true);
    for (let k = 1; k <= 21; k++) { const c = changes(k); if (c.length) return tell(k, c, false); }
    return '';
  }

  // ---- snakes: shared sightings (public for 24 hours) and what to do
  let snakes = [], snakeApi = null, picking = false;
  const snakeLayer = L.layerGroup().addTo(map);
  const ago = t => { const m = Math.round((Date.now() - t) / 60e3); return m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`; };
  const nearestName = (lat, lng) => {
    let best = null, d = Infinity;
    for (const p of places) if (p.kind !== 'reserve') { const x = p.centre.distanceTo([lat, lng]); if (x < d) { d = x; best = p; } }
    return best && d < 3000 ? `near ${best.name}` : 'in Bass Coast';
  };
  // Keys for the reports this phone sent, so it can remove its own at once (kept a day, like the reports).
  const mySnakes = () => { try { const m = JSON.parse(store.get('mysnakes') || '{}'); for (const k in m) if (Date.now() - m[k].t > 864e5) delete m[k]; return m; } catch { return {}; } };
  const saveMySnakes = m => store.set('mysnakes', JSON.stringify(m));
  async function loadSnakes() {
    try {
      const r = await fetch('api/snakes', { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      snakes = (await r.json()).reports || []; snakeApi = true;
    } catch { snakes = []; snakeApi = false; }
    snakeLayer.clearLayers();
    for (const s of snakes) {
      L.marker([s.lat, s.lng], { title: `Snake seen ${ago(s.t)}`, icon: L.divIcon({ className: 'snake', iconSize: [30, 30], html: `${svg('alert')}<span class="vh">Snake seen ${ago(s.t)}</span>` }) })
        .on('click', e => picking ? pickAt(e.latlng) : openPage('snake')).addTo(snakeLayer);
    }
    if (page === 'snake') {
      // opened before the first load finished: redraw it so the report buttons appear (or the "not available" note)
      if (!!$('snakehere') !== snakeApi) openPage('snake', false);
      else $('snakelist') && ($('snakelist').innerHTML = snakeList());
    }
  }
  const snakeList = () => snakes.length
    ? `<ul class="segs">${snakes.map(s => `<li class="st-no"><span class="dot"></span><span>${esc(nearestName(s.lat, s.lng))}, ${ago(s.t)} ` +
      `<button type="button" class="link" data-show="${s.lat},${s.lng}">Show</button> <button type="button" class="link" data-gone="${esc(s.id)}">${mySnakes()[s.id] ? 'Remove my report' : "It's gone"}</button></span></li>`).join('')}</ul>`
    : '<p class="meta">No snakes reported in the last 24 hours.</p>';
  // Same box as the server (worker.js BOX). Distance in km from the box, 0 inside.
  function snakeBoxKm(lat, lng) {
    const B = { s: -38.95, n: -38.2, w: 145.0, e: 146.0 };
    const dy = lat < B.s ? B.s - lat : lat > B.n ? lat - B.n : 0;
    const dx = lng < B.w ? B.w - lng : lng > B.e ? lng - B.e : 0;
    return Math.hypot(dy * 111, dx * 111 * Math.cos(lat * Math.PI / 180));
  }
  async function sendSnake(lat, lng) {
    try {
      const r = await fetch('api/snakes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ lat, lng }) });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || 'The report could not be sent.');
      if (body.id && body.key) { const m = mySnakes(); m[body.id] = { key: body.key, t: Date.now() }; saveMySnakes(m); }
      say('Snake reported. Others will see it for 24 hours.');
      if ($('snakemsg')) $('snakemsg').textContent = 'Thanks: reported. It shows on the map for 24 hours.';
      await loadSnakes();
    } catch (e) {
      say(e.message);
      if ($('snakemsg')) $('snakemsg').textContent = e.message;
    }
  }
  const PICKMSG = { snake: 'Tap the map where you saw the snake.', suggest: 'Tap the map where the place is.' };
  function startPick(what = 'snake') {
    picking = what; $('picktext').textContent = PICKMSG[what]; $('pickbar').hidden = false; snapTo(0, false);
    say(PICKMSG[what]);
  }
  function endPick() { picking = false; $('pickbar').hidden = true; }
  $('pickcancel').onclick = () => { endPick(); snapTo(1, false); };
  map.on('click', e => { if (picking) pickAt(e.latlng); });
  // Runs once per pick: a tap on a place reaches here first, and the same tap reaching the map then finds picking off.
  function pickAt(latlng) {
    if (!picking) return;
    const e = { latlng };
    const what = picking;
    endPick(); snapTo(1, false);
    if (what === 'suggest') { setSuggestSpot(e.latlng.lat, e.latlng.lng, 'the spot you picked'); return; }
    if (confirm('Report a snake at this spot? Everyone using the app will see it for 24 hours.')) sendSnake(e.latlng.lat, e.latlng.lng);
  }

  const SEC = (id, title, body) => `<section class="card-sec" aria-labelledby="${id}"><h3 id="${id}">${title}</h3>${body}</section>`;
  const tel = n => `<a class="btn" href="tel:${n.replace(/[^\d+]/g, '')}">${svg('phone')} ${esc(n)}</a>`;
  const pageHead = (icon, title) => `<div class="dtitle st-no"><span class="kicon">${svg(icon)}</span><div><h2 id="dname" tabindex="-1">${title}</h2></div></div>`;
  function snakePage() {
    return pageHead('alert', 'Seen a snake?') +
      SEC('sn1', 'Right now', '<ol><li>Stop, and calmly move yourself and your dog away. Keep your dog close on a short lead.</li>' +
        '<li>Never try to catch, move or kill a snake. They are protected wildlife, and most bites happen when people try.</li>' +
        '<li>A snake in a busy public place: call DEECA on ' + tel('136 186') + ' for a list of licensed snake catchers.</li></ol>') +
      SEC('sn2', 'Warn other dog owners', snakeApi
        ? '<p>Your report shows on the map for everyone for 24 hours. It holds only the spot and the time, not who you are.</p>' +
          `<div class="dactions"><button type="button" class="btn primary" id="snakehere">${svg('locate')} Report at my location</button>` +
          `<button type="button" class="btn" id="snakepick">${svg('pinplus')} Pick the spot on the map</button></div><p id="snakemsg" class="meta" role="status"></p>` +
          `<h4>Reported in the last 24 hours</h4><div id="snakelist">${snakeList()}</div>`
        : '<p class="meta">Snake reports work once the app is on its public website. They are not available in this version.</p>') +
      SEC('sn3', 'If your dog is bitten', '<p><strong>Go straight to a vet, and phone on the way.</strong> Not every clinic keeps antivenom.</p>' +
        '<ul><li>Keep your dog as still and calm as you can. Carry a small dog.</li>' +
        '<li>If you can, wrap a firm bandage over the bite and up the leg. No tourniquet, and don\'t wash or cut the bite.</li>' +
        '<li>Signs can be sudden weakness or collapse, then seeming fine; vomiting; shaking; large pupils; red or brown urine; paralysis. A dog that seems to recover still needs a vet.</li></ul>' +
        '<p><a href="#vets" data-page="vets">Vets near you</a>. A person bitten: call ' + tel('000') + '.</p>') +
      SEC('sn4', 'Snake season', '<p>Mostly September to April in Victoria, on warm days, but snakes can be about all year. They like long grass, dunes, rocks and creek banks.</p>') +
      '<p class="meta">Sources: <a href="https://kb.rspca.org.au/knowledge-base/my-pet-has-been-bitten-by-a-snake-what-should-i-do/" target="_blank" rel="noopener">RSPCA</a>, ' +
      '<a href="https://greencrossvets.com.au/pet-library/articles-of-interest/snake-bites-and-your-pet" target="_blank" rel="noopener">Greencross Vets</a>, ' +
      '<a href="https://www.wildlife.vic.gov.au/injured-native-wildlife/animals/snake" target="_blank" rel="noopener">Wildlife Victoria (DEECA)</a>. Snake reports come from app users and are not checked.</p>';
  }
  const VETFIX = { 'Veterinary Clinic': 'Wonthaggi Veterinary Clinic', 'Gippsland Vet Clinic': 'Newhaven Veterinary Clinic' };
  function vetsPage() {
    const list = data.vets.map(v => ({ ...v, name: VETFIX[v.name] || v.name, d: here ? here.distanceTo([v.lat, v.lng]) : null }))
      .sort((a, b) => (a.d ?? 0) - (b.d ?? 0) || a.name.localeCompare(b.name));
    return pageHead('steth', 'Vets') +
      SEC('v1', 'Emergency, any hour', '<p><strong>Veterinary Referral Hospital, Dandenong</strong> (open 24 hours, every day): 36 Lonsdale St, Dandenong. About 90 minutes from most of Bass Coast.</p>' +
        `<div class="dactions">${tel('1300 385 874')}</div><p class="meta">Local clinics may have an after-hours number on their answering message.</p>`) +
      SEC('v2', here ? 'Vets in Bass Coast, nearest first' : 'Vets in Bass Coast', `<ul class="vets">${list.map(v => `<li><strong>${esc(v.name)}</strong>` +
        `${v.addr ? `<span class="meta">${esc(v.addr)}</span>` : ''}${v.d != null ? `<span class="meta">${km(v.d)} away</span>` : ''}${v.hours ? `<span class="meta">${esc(v.hours)}</span>` : ''}` +
        `<div class="dactions">${v.phone ? tel(v.phone) : '<span class="meta">Phone not listed</span>'}<a class="btn" href="${dirTo(v.lat, v.lng, v.name)}"${android ? '' : ' target="_blank" rel="noopener"'}>${svg('nav')} Directions</a>` +
        `${copyBtn(v.lat, v.lng)}</div><p class="meta copymsg" role="status"></p></li>`).join('')}</ul>`) +
      '<p class="meta">Clinic details from OpenStreetMap and clinic listings; phone first to check hours. Emergency hospital from emergencyvet.com.au.</p>';
  }
  // Places named on the Access page: tapping one shows it on the map behind the page (approximate: not in OpenStreetMap).
  const ACCESS_SPOTS = {
    pivic: ['Phillip Island Visitor Information Centre', -38.51511, 145.34793],
    bern: ['Berninneit', -38.45160, 145.24060, 1],
    invic: ['Inverloch Visitor Information Centre', -38.63373, 145.72866],
    grant: ['Grantville Transaction Centre', -38.40885, 145.52995, 1],
    wcivic: ['Wonthaggi Civic Centre', -38.60804, 145.59066],
    transit: ['Cowes Transit Centre', -38.45197, 145.24010],
    hub: ['Phillip Island Health Hub', -38.45184, 145.24104],
    smiths: ['Smiths Beach', -38.50600, 145.25300, 1],
    apex: ['Apex Park', -38.60418, 145.59093],
    guide: ['Guide Park', -38.60612, 145.58248],
    penguin: ['Penguin Parade Visitor Centre', -38.50762, 145.14797],
    cowesfs: ['Cowes foreshore', -38.44950, 145.23900, 1],
    anderson: ['Anderson Boat Ramp', -38.44988, 145.22034, 1],
  };
  const spot = (k, label) => { const [name] = ACCESS_SPOTS[k];
    return `<button type="button" class="loc" data-loc="${k}" aria-label="${esc(label || name)}: show on the map">${svg('pinplus')}${esc(label || name)}</button>`; };
  let accPin = null;
  function clearAccessPin() { accPin?.remove(); accPin = null; }
  function showAccessSpot(b) {
    const [name, lat, lng, approx] = ACCESS_SPOTS[b.dataset.loc];
    clearAccessPin();
    accPin = L.marker([lat, lng], { title: name, keyboard: false, zIndexOffset: 2000,
      icon: L.divIcon({ className: 'accpin', iconSize: [34, 34], iconAnchor: [17, 17], html: svg('access') }) })
      .bindTooltip(name + (approx ? ' (approximate)' : ''), { permanent: true, direction: 'top', offset: [0, -16], className: 'acctip' }).addTo(map);
    if (!wide.matches && snap === 2) snapTo(1, false); // leave room to see the map behind the page
    fly(L.latLng(lat, lng).toBounds(500), 16);
    const m = $('accmsg');
    m.innerHTML = `${svg('pinplus')}<span>Showing <strong>${esc(name)}</strong> on the map${approx ? ' (approximate spot)' : ''}.` +
      (wide.matches ? '' : ` <button type="button" class="link" data-front>Bring the map to the front</button>`) + '</span>';
    m.hidden = false;
  }
  function accessPage() {
    return pageHead('access', 'Access') +
      '<p class="meta">Tap a place to see it on the map behind this page.</p><p id="accmsg" class="notice accmsg" role="status" hidden></p>' +
      SEC('a1', 'Free beach equipment to borrow', `<ul><li><strong>Mobi-Chair</strong> floating beach wheelchair and 5 m of beach matting: ${spot('pivic', 'Phillip Island Visitor Information Centre (Newhaven)')} or ${spot('bern', 'Berninneit (Cowes)')}.</li>` +
        `<li><strong>Hippocampe</strong> all-terrain wheelchair: ${spot('invic')}.</li>` +
        `<li><strong>Beach Walker</strong> rollators: ${spot('grant')} or ${spot('wcivic')}.</li></ul>` +
        `<p>Ask ahead by phone:</p><ul class="telrows"><li><span>Phillip Island</span>${tel('1300 366 422')}</li><li><span>Inverloch</span>${tel('1300 762 433')}</li></ul>`) +
      SEC('a2', 'Changing Places rooms', `<p>${spot('transit')}; ${spot('hub', 'Phillip Island Health Hub (50-54 Church St, Cowes)')}; ${spot('bern', 'behind Berninneit (56 Church St, Cowes)')}; ${spot('smiths')}; ${spot('apex')} and ${spot('guide', 'Guide Park (Wonthaggi)')}; ${spot('penguin')}. They open with an MLAK key.</p>`) +
      SEC('a3', 'Beaches with easier access', `<ul><li>${spot('smiths')}: accessible parking, an upgraded beach ramp, accessible toilets including Changing Places, picnic tables and water. Dogs are not allowed there in the summer daytime.</li>` +
        `<li>${spot('cowesfs')}: ramp to the beach; ${spot('anderson')} can be easier during the Esplanade works. Dogs are not allowed on Cowes Main Beach.</li></ul>` +
        '<p>Use the <strong>Easier access</strong> filter to see places with an accessible toilet, accessible parking or a wheelchair-friendly beach access nearby.</p>') +
      SEC('a4', 'Toilets anywhere', `<p>The National Public Toilet Map lists accessible toilets: ${tel('1800 990 646')}</p>`) +
      '<p class="meta">From <a href="https://www.visitphillipisland.com.au/planning-your-trip/accessibility" target="_blank" rel="noopener">Visit Phillip Island accessibility</a> (updated 5 Nov 2026) and ' +
      '<a href="https://www.visitbasscoast.com.au/plan-your-trip/accessible-bass-coast" target="_blank" rel="noopener">Accessible Bass Coast</a>. Phone to check before you go: equipment is shared.</p>';
  }
  // Version: bump VERSION and RELEASED together with CACHE in sw.js (bundle.py checks they match).
  // WHATSNEW is shown once, in the "Updated" note, to people who had an older version. Leave it '' for no note.
  const VERSION = '0.16.22', RELEASED = '2027-01-02';
  const WHATSNEW = '';
  const CONTACT = 'canineadogwalkhere@proton.me'; // the app's email address
  const reportUrl = p => `mailto:${CONTACT}?subject=${encodeURIComponent('Dog Walk app: ' + (p ? p.name : 'problem'))}` +
    `&body=${encodeURIComponent(`What's wrong (what does the sign say?):\n\n\nPlace: ${p ? p.name + ' (' + p.id + ')' : ''}\nLink: ${location.href}`)}`;
  // ---- alerts for saved places: a notification at 6 pm the evening before their daytime rules change.
  // The phone works out the times for the next year and gives them to the server, which sends them when due.
  const STATE_SHORT = { off: 'off lead', on: 'on lead', no: 'no dogs', ask: 'check the signs' };
  const ALLDAY = { off: 'Dogs off lead all day.', on: 'Dogs on lead all day.', no: 'No dogs all day.', ask: 'Check the signs all day.' };
  function planText(p, t) {
    const segs = dayPlan(p, t).segs;
    if (segs.length === 1) return ALLDAY[segs[0].s];
    const txt = segs.map(g => `${STATE_SHORT[g.s]} ${g.from === 0 ? 'until ' + clock12(g.to) : g.to === 1440 ? 'from ' + clock12(g.from) : clock12(g.from) + ' to ' + clock12(g.to)}`).join(', ');
    return txt[0].toUpperCase() + txt.slice(1) + '.';
  }
  function alertItems() {
    const out = [], t0 = Date.now(), w = R.wall(t0);
    const noonK = k => R.toEpoch(w.year, w.month, w.day + k, 720);
    for (const id of favs) {
      const p = place(id);
      if (!p || !seasonal.includes(p)) continue;
      let prev = null;
      for (let k = 0; k <= 366; k++) {
        const d = R.wall(noonK(k)), s = [600, 720, 900, 1080].map(m => R.stateOn(p.r, d.year, d.month, d.day, m)).join();
        if (prev !== null && s !== prev) {
          const at = R.toEpoch(w.year, w.month, w.day + k - 1, 1080);
          if (at > t0) out.push({ at, title: `Rules change tomorrow at ${p.name}`, body: `From ${dayName(noonK(k))}: ${planText(p, noonK(k))}`, url: '#' + p.id, tag: 'season-' + p.id });
        }
        prev = s;
      }
    }
    return out.sort((a, b) => a.at - b.at).slice(0, 60);
  }
  const pushOK = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const alertsOn = () => store.get('alerts') === 'on';
  const u8 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
  async function subscription(create) {
    const reg = await navigator.serviceWorker.ready;
    const { key } = await (await fetch('api/alerts/key', { cache: 'no-store' })).json();
    let sub = await reg.pushManager.getSubscription();
    const same = sub?.options?.applicationServerKey && new Uint8Array(sub.options.applicationServerKey).join() === u8(key).join();
    if (sub && !same) { await sub.unsubscribe(); sub = null; } // the server's key changed
    if (!sub && create) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(key) });
    return sub;
  }
  async function syncAlerts() {
    if (!alertsOn() || !pushOK() || Notification.permission !== 'granted') return;
    try {
      const sub = await subscription(true);
      const r = await fetch('api/alerts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sub: sub.toJSON(), items: alertItems() }) });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Alerts could not be updated.');
      store.set('alertsSynced', String(Date.now()));
    } catch (e) { console.warn(e); }
  }
  let syncTimer = 0;
  const syncAlertsSoon = () => { clearTimeout(syncTimer); syncTimer = setTimeout(syncAlerts, 1500); };
  async function setAlerts(on) {
    const msg = t => { if ($('alertmsg')) $('alertmsg').textContent = t; say(t); };
    if (!on) {
      store.set('alerts', 'off');
      try {
        const sub = await subscription(false);
        if (sub) { await fetch('api/alerts/remove', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sub: { endpoint: sub.endpoint } }) }); await sub.unsubscribe(); }
      } catch {}
      refreshAlertsPage(); return msg('Alerts are off.');
    }
    if (Notification.permission === 'denied') return msg('Notifications are blocked for this app. Allow them in your phone\'s settings, then try again.');
    msg('Turning alerts on…');
    if ((await Notification.requestPermission()) !== 'granted') return msg('Alerts need permission to show notifications.');
    try {
      const sub = await subscription(true);
      const r = await fetch('api/alerts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sub: sub.toJSON(), items: alertItems() }) });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || 'Alerts could not be turned on.');
      store.set('alerts', 'on'); store.set('alertsSynced', String(Date.now()));
      refreshAlertsPage(); msg('Alerts are on. You will get a notification at 6 pm the evening before rules change.');
    } catch (e) { refreshAlertsPage(); msg(e.message.includes('Failed to fetch') ? 'No signal: try again when you are online.' : e.message); }
  }
  function alertsBody() {
    const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (ios && !installed) return '<p><strong>On iPhone, alerts work once the app is on your Home Screen.</strong> Tap Share, then Add to Home Screen, and open the app from there.</p>';
    if (!pushOK()) return '<p>This browser cannot show alerts. Try the app in Chrome, Firefox, Samsung Internet or Safari.</p>';
    const items = alertItems(), on = alertsOn() && Notification.permission === 'granted';
    const saved = [...favs].map(place).filter(Boolean), useful = saved.filter(p => seasonal.includes(p));
    const when6 = at => `${dayName(at)}, ${hm(at)}`;
    return (on ? `<p><strong>Alerts are on</strong> for ${useful.length} saved place${useful.length === 1 ? '' : 's'}.</p>` : '<p>Alerts are off.</p>') +
      `<div class="dactions"><button type="button" class="btn ${on ? '' : 'primary'}" id="alertbtn" data-on="${on ? 0 : 1}">${svg('bell')} ${on ? 'Turn alerts off' : 'Turn alerts on'}</button></div>` +
      '<p id="alertmsg" class="meta" role="status"></p>' +
      (!saved.length ? '<p>Save a place first: open it and tap <strong>Save</strong>.</p>'
        : !useful.length ? '<p>None of your saved places change with the seasons, so there is nothing to alert yet. Places with summer or Easter rules can send alerts.</p>'
        : items.length ? `<h4>Coming up</h4><ul class="segs">${items.slice(0, 6).map(i => `<li class="st-no"><span class="dot"></span><span>${esc(when6(i.at))}: ${esc(i.title.replace(/^Rules change tomorrow at /, ''))}</span></li>`).join('')}</ul>`
        : '<p class="meta">No rule changes at your saved places in the next year.</p>') +
      (saved.length > useful.length && useful.length ? `<p class="meta">Saved places with the same rules all year (${saved.filter(p => !useful.includes(p)).map(p => esc(p.name)).join(', ')}) do not send alerts.</p>` : '');
  }
  function alertsPage() {
    return pageHead('bell', 'Alerts for saved places') +
      SEC('al1', 'What you get', '<p>A notification at <strong>6 pm the evening before</strong> the daytime dog rules change at one of your saved places, for example when summer rules start or for Easter. Nothing else: no daily reminders, no advertising.</p>') +
      SEC('al2', 'Your alerts', `<div id="alertbody">${alertsBody()}</div>`) +
      SEC('al3', 'Privacy', '<p>Turning alerts on sends this app\'s server your phone\'s notification address and the times and place names of your alerts. Not your location and not who you are. Notifications travel through your phone\'s own notification service (Apple on iPhone, Google on most Android phones). Turning alerts off deletes them from the server.</p>');
  }
  function refreshAlertsPage() {
    if (page !== 'alerts' || !$('alertbody')) return;
    $('alertbody').innerHTML = alertsBody();
    $('alertbtn')?.addEventListener('click', e => setAlerts(e.currentTarget.dataset.on === '1'));
  }

  // Suggest a missing place: sent by email so it can be checked before it goes on the map.
  let sgSpot = null, sgPin = null;
  function setSuggestSpot(lat, lng, how) {
    sgSpot = { lat: +lat.toFixed(5), lng: +lng.toFixed(5) };
    sgPin?.remove();
    sgPin = L.marker([lat, lng], { title: 'Suggested place', keyboard: false,
      icon: L.divIcon({ className: 'sgpin', iconSize: [30, 30], html: svg('pinplus') }) }).addTo(map);
    if ($('sgwhere')) { const n = nearestName(lat, lng); $('sgwhere').textContent = `Spot added: ${how}${n.startsWith('near') ? ', ' + n : ''}.`; }
  }
  function clearSuggestPin() { sgPin?.remove(); sgPin = null; }
  const SGKIND = ['Café, pub, winery or shop', 'Walking track or trail', 'Park or reserve', 'Beach', 'Fenced or off-lead dog park', 'Something else'];
  const SGRULE = ['Not sure', 'Dogs off lead', 'Dogs on lead', 'Dogs welcome inside', 'Dogs outside or in the beer garden only'];
  const opts = list => list.map(o => `<option>${esc(o)}</option>`).join('');
  function suggestText() {
    const v = id => ($(id)?.value || '').trim();
    const where = [sgSpot ? `${sgSpot.lat}, ${sgSpot.lng} (https://www.openstreetmap.org/?mlat=${sgSpot.lat}&mlon=${sgSpot.lng}#map=17/${sgSpot.lat}/${sgSpot.lng})` : '', v('sgaddr')].filter(Boolean).join('\n  ');
    return `Suggested place for Canine a Dog Walk Here?\n\nType: ${v('sgkind')}\nName: ${v('sgname')}\nDogs: ${v('sgrule')}\nWhere: ${where || 'not given'}\n\nDetails (signs, times, seasons, facilities):\n${v('sgnote') || '-'}\n`;
  }
  function suggestReady() {
    if (!($('sgname').value.trim() || $('sgnote').value.trim())) { $('sgmsg').textContent = 'Add a name or a few words about the place first.'; $('sgname').focus(); return false; }
    if (!sgSpot && !$('sgaddr').value.trim()) { $('sgmsg').textContent = 'Add where it is: your location, a spot on the map, or a street or town.'; $('sgaddr').focus(); return false; }
    return true;
  }
  function suggestPage() {
    return pageHead('pinplus', 'Suggest a missing place') +
      SEC('sg1', 'Tell us about it', '<p>Know a dog-friendly café, walking track, park or beach that is not in the app? Send it in and it will be checked before it goes on the map.</p>' +
        '<label for="sgkind" class="meta">What kind of place</label>' + `<select id="sgkind" class="textin">${opts(SGKIND)}</select>` +
        '<label for="sgname" class="meta">Name</label><input id="sgname" class="textin" maxlength="80" autocomplete="off">' +
        '<label for="sgrule" class="meta">What are dogs allowed to do there</label>' + `<select id="sgrule" class="textin">${opts(SGRULE)}</select>` +
        '<p class="meta" id="sgwherelabel">Where it is</p>' +
        `<div class="dactions" role="group" aria-labelledby="sgwherelabel"><button type="button" class="btn" id="sghere">${svg('locate')} I'm there now</button>` +
        `<button type="button" class="btn" id="sgpick">${svg('pinplus')} Pick on the map</button></div>` +
        `<p id="sgwhere" class="meta" role="status">${sgSpot ? 'Spot added.' : ''}</p>` +
        '<label for="sgaddr" class="meta">Or the street, town or a nearby landmark</label><input id="sgaddr" class="textin" maxlength="120" autocomplete="off">' +
        '<label for="sgnote" class="meta">Anything else: what the signs say, times or seasons, water bowls, fencing, shade</label>' +
        '<textarea id="sgnote" class="textin" rows="4" maxlength="500"></textarea>' +
        `<div class="dactions"><button type="button" class="btn primary" id="sgsend">${svg('flag')} Send by email</button>` +
        `<button type="button" class="btn" id="sgcopy">${svg('share')} Copy the details</button></div>` +
        '<p id="sgmsg" class="meta" role="status"></p>' +
        `<p class="meta">"Send by email" opens your email app with everything filled in; your email address shows to us, so we can reply. No email app? Copy the details and send them to <a href="mailto:${CONTACT}">${esc(CONTACT)}</a>.</p>`) +
      SEC('sg2', 'What happens next', '<ul><li>Each place is checked against the signs, Council rules or the business before it is added.</li>' +
        '<li>Places where Council or Parks rules ban dogs will not be added, even if people take dogs there.</li>' +
        '<li>A place already in the app is wrong? Open it and use <strong>Report a problem</strong>.</li></ul>');
  }
  function wireSuggest() {
    $('sghere').onclick = () => {
      $('sgwhere').textContent = 'Finding where you are…';
      navigator.geolocation.getCurrentPosition(pos => setSuggestSpot(pos.coords.latitude, pos.coords.longitude, 'your location'),
        () => { $('sgwhere').textContent = 'Your location is not available. Pick the spot on the map, or type the street or town.'; },
        { enableHighAccuracy: true, timeout: 15000 });
    };
    $('sgpick').onclick = () => startPick('suggest');
    $('sgsend').onclick = () => {
      if (!suggestReady()) return;
      const name = $('sgname').value.trim() || $('sgkind').value;
      location.href = `mailto:${CONTACT}?subject=${encodeURIComponent('Suggested place: ' + name)}&body=${encodeURIComponent(suggestText())}`;
      $('sgmsg').textContent = 'Your email app should open with the details. Press send there. Thank you!';
    };
    $('sgcopy').onclick = async () => {
      if (!suggestReady()) return;
      try { await navigator.clipboard.writeText(suggestText() + `\nSend to: ${CONTACT}\n`); $('sgmsg').textContent = `Copied. Paste it into an email to ${CONTACT}.`; }
      catch { $('sgmsg').textContent = `Copying is not available here. Please email the details to ${CONTACT}.`; }
    };
  }
  function aboutPage() {
    return pageHead('info', 'About this app') +
      '<p class="pledge">No accounts, no cookies, no ads, no selling data, no tracking, no bullshit and no wombats.</p>' +
      SEC('ab1', 'What it is', '<p>Canine a Dog Walk Here? Shows where dogs can go in Bass Coast Shire and when the rules change. It is unofficial, made by a resident, and is not Council advice.</p><p class="signwins"><strong>The sign at the entrance always wins.</strong></p>' +
        `<p>Rules checked ${esc(data.checked)} against Bass Coast Shire Council, Phillip Island Nature Parks and Parks Victoria. Each place lists its sources.</p>` +
        `<p class="meta">Version ${VERSION}, released ${new Date(RELEASED + 'T12:00:00+11:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Australia/Melbourne' })}</p>` +
        (CONTACT ? `<div class="dactions"><a class="btn" href="${reportUrl(null)}">${svg('flag')} Report a problem</a><button type="button" class="btn" data-page="suggest">${svg('pinplus')} Suggest a missing place</button><button type="button" class="btn" data-page="alerts">${svg('bell')} Alerts</button></div><p class="meta">Or email <a href="mailto:${CONTACT}">${esc(CONTACT)}</a></p>` : '<p class="meta">Reporting a problem by email is coming soon.</p>')) +
      SEC('abi', 'Install the app', '<p>It installs from your browser, not an app store, so there is nothing to sign up for. It gets its own icon, opens full screen and works offline.</p>' +
        '<ul><li><strong>Android, Chrome:</strong> tap ⋮ at the top right, then "Add to Home screen" or "Install app".</li>' +
        '<li><strong>Android, Samsung Internet:</strong> tap ☰ at the bottom, then "Add page to", then "Home screen".</li>' +
        '<li><strong>iPhone or iPad, Safari:</strong> tap Share (the square with an arrow; if you cannot see it, tap ⋯ first), then "Add to Home Screen".</li></ul>' +
        '<div id="abinst" hidden></div>') +
      SEC('ab2', 'Privacy', '<ul><li>Canine a Dog Walk Here? is a privacy-focused service: no accounts, no cookies, no ads, and nothing about you is sold or shared.</li>' +
        '<li>Your location is used on your phone only, to sort places by distance. It is not sent anywhere, unless you choose to report a snake or suggest a place at your location.</li>' +
        '<li>Snake reports hold only the spot and the time, are public for 24 hours, then deleted. To stop spam, a scrambled code of your connection is kept for up to a day; it cannot be turned back into your internet address.</li>' +
        '<li>Favourites, text size and colours are stored on your phone only. If you turn on alerts, the server keeps your phone\'s notification address and the alert times and place names until you turn them off. Alerts travel through your phone\'s notification service (Google on Android, Apple on iPhone), encrypted so that service cannot read them.</li>' +
        '<li>Each time the app opens, this site\'s own server adds one to a daily total for your country. Nothing about you is stored and no outside service is involved.</li>' +
        '<li>The map of Bass Coast comes from this site and is saved on your phone (about 10 MB) after your first visit, so it works with no signal. No map company sees where you look. Phones with Data Saver on skip saving it. Phones that cannot draw this map get plain OpenStreetMap pictures instead, loaded from OpenStreetMap\'s servers.</li>' +
        `<li>The app is hosted by Cloudflare (a US company). Like any website host, it sees your internet address when you connect; the app does not keep it. Questions, or a request to delete something: <a href="mailto:${CONTACT}">${esc(CONTACT)}</a>.</li></ul>`) +
      SEC('abs', 'Source code', '<p>Canine a Dog Walk Here? is open source. Anyone can check how it works or reuse it: ' +
        '<a href="https://github.com/alfred-pennyworth-git/canine-a-dog-walk-here" target="_blank" rel="noopener">the code is on GitHub</a> ' +
        'under the GNU AGPL-3.0 licence, so changed copies that others use must share their code too. The dog artwork and app icons are not part of that licence.</p>') +
      SEC('ab3', 'Credits and disclaimers', '<p>Map data © OpenStreetMap contributors. Map © Protomaps; map style CC0, map icons Mapzen (MIT), map font Noto Sans. Icons: Lucide. Font: Nunito. Map code: Leaflet, MapLibre GL and PMTiles.</p>' +
        '<p><strong>Tides:</strong> Tide predictions © Commonwealth of Australia, Bureau of Meteorology. This product is based on Bureau of Meteorology information that has subsequently been modified. ' +
        'The Bureau does not necessarily support or endorse, or have any connection with, the product. In respect of that part of the information which is sourced from the Bureau, and to the maximum extent permitted by law: ' +
        '(i) The Bureau makes no representation and gives no warranty of any kind whether express, implied, statutory or otherwise in respect to the availability, accuracy, currency, completeness, quality or reliability of the information or that the information will be fit for any particular purpose or will not infringe any third party Intellectual Property rights; and ' +
        '(ii) the Bureau\'s liability for any loss, damage, cost or expense resulting from use of, or reliance on, the information is entirely excluded.</p>' +
        '<p class="meta"><a href="https://www.bom.gov.au/oceanography/projects/ntc/vic_tide_tables.shtml" target="_blank" rel="noopener">Bureau tide tables and conditions of use</a></p>') +
      // hidden in plain sight: one tiny picture of each easter-egg animal, no words
      `<p class="eggs" aria-hidden="true">${eggArt.map(e => `<span class="critter ${e.kind} still${e.kind === 'whale' ? ' swim' : ''}" style="width:${(18 * e.w / e.h).toFixed(1)}px">${e.svg}</span>`).join('')}</p>` +
      // Acknowledgement of Country, the last thing on the page
      '<div class="ack"><p>Canine a Dog Walk Here? acknowledges the Bunurong people, the Traditional Owners of the lands and waters of Bass Coast and Millowl (Phillip Island), and pays respect to their Elders past and present.</p>' +
      '<p class="flags"><svg class="aflag" viewBox="0 0 40 20" role="img" aria-label="Aboriginal flag"><rect width="40" height="10" fill="#000"/><rect y="10" width="40" height="10" fill="#c8102e"/><circle cx="20" cy="10" r="5" fill="#ffd100"/></svg></p></div>';
  }
  let page = null, vetLayer = null;
  const PAGES = { snake: snakePage, vets: vetsPage, access: accessPage, about: aboutPage, suggest: suggestPage, alerts: alertsPage };
  function showVets(on) {
    vetLayer?.remove(); vetLayer = null;
    if (!on) return;
    vetLayer = L.layerGroup(data.vets.map(v => L.marker([v.lat, v.lng], { title: VETFIX[v.name] || v.name, keyboard: false,
      icon: L.divIcon({ className: 'vetpin', iconSize: [30, 30], html: svg('steth') }) }))).addTo(map);
    fly(L.latLngBounds(data.vets.map(v => [v.lat, v.lng])).pad(.2), 13);
  }
  function openPage(name, push = true) {
    if (!PAGES[name]) return;
    endPick();
    if (!current && !page) listScroll = $('sheet-body').scrollTop;
    current = null; page = name; showFacilities(null);
    $('detail').innerHTML = `<button type="button" class="back" id="back">${svg('back')} All places</button>` + PAGES[name]();
    $('listview').hidden = true; $('detail').hidden = false; $('sheet-body').scrollTop = 0;
    $('back').onclick = () => (history.state?.pushed ? history.back() : close());
    if (push) {
      if (history.state?.place || history.state?.page) history.replaceState({ page: name, pushed: history.state.pushed }, '', '#' + name);
      else history.pushState({ page: name, pushed: true }, '', '#' + name);
    }
    if (snap === 0) snapTo(1, false);
    showVets(name === 'vets');
    if (name !== 'suggest') clearSuggestPin(); else wireSuggest();
    if (name === 'about') aboutInstall();
    if (name !== 'access') clearAccessPin();
    if (name === 'alerts') refreshAlertsPage();
    if (name === 'snake') {
      $('snakehere')?.addEventListener('click', () => {
        if ($('snakemsg')) $('snakemsg').textContent = 'Finding where you are…';
        navigator.geolocation.getCurrentPosition(pos => {
          const { latitude: lat, longitude: lng, accuracy } = pos.coords;
          const out = snakeBoxKm(lat, lng);
          if (out > 0) { // the server refuses these; say where the phone thinks you are
            $('snakemsg').textContent = `Your phone puts you about ${Math.round(out)} km outside Bass Coast` +
              (accuracy ? ` (accurate to about ${accuracy >= 1000 ? Math.round(accuracy / 1000) + ' km' : Math.round(accuracy) + ' m'})` : '') +
              '. If that is wrong, pick the spot on the map instead.';
            return;
          }
          sendSnake(lat, lng);
        },
          () => { if ($('snakemsg')) $('snakemsg').textContent = 'Your location is not available. Pick the spot on the map instead.'; },
          { enableHighAccuracy: true, timeout: 15000 });
      });
      $('snakepick')?.addEventListener('click', () => startPick('snake'));
    }
    render();
    $('dname').focus({ preventScroll: true });
  }
  document.addEventListener('click', async e => {
    const cp = e.target.closest('[data-copy]');
    if (cp) { // coordinates for Google Maps, Apple Maps or any map app
      const ll = cp.dataset.copy, msg = cp.closest('li, #detail')?.querySelector('.copymsg');
      try { await navigator.clipboard.writeText(ll); if (msg) msg.textContent = `Copied ${ll}. Paste it into the search box of Google Maps, Apple Maps or any map app.`; }
      catch { if (msg) msg.textContent = `Coordinates: ${ll}. Copy them from here into any map app.`; }
      return;
    }
    const loc = e.target.closest('[data-loc]');
    if (loc) { showAccessSpot(loc); return; }
    if (e.target.closest('[data-front]')) { snapTo(0, false); say('Map brought to the front. Drag the panel up to read again.'); return; }
    const pg = e.target.closest('[data-page]');
    if (pg) { e.preventDefault(); openPage(pg.dataset.page); return; }
    const plan = e.target.closest('[data-plan]');
    if (plan) {
      const w = R.wall(+plan.dataset.plan);
      $('at').value = `${w.year}-${pad2(w.month)}-${pad2(w.day)}T12:00`; $('at').onchange(); return;
    }
    const show = e.target.closest('[data-show]');
    if (show) { const [lat, lng] = show.dataset.show.split(',').map(Number); snapTo(0, false); fly(L.latLng(lat, lng).toBounds(400), 16); return; }
    const gone = e.target.closest('[data-gone]');
    if (gone) {
      const id = gone.dataset.gone, m = mySnakes(), key = m[id]?.key;
      const tell = t => { say(t); if ($('snakemsg')) $('snakemsg').textContent = t; };
      fetch(`api/snakes/${encodeURIComponent(id)}/gone`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(key ? { key } : {}) })
        .then(r => r.json()).then(b => {
          if (b.removed) { delete m[id]; saveMySnakes(m); }
          tell(b.removed ? 'Removed from the map.'
            : b.already ? 'You have already said this one is gone. It goes when someone else does too, or after 24 hours.'
            : 'Thanks. It goes from the map when one more person says it is gone, or after 24 hours.');
          loadSnakes();
        }).catch(() => tell('That did not go through. Check your connection and try again.'));
    }
  });

  let listScroll = 0;
  function open(p, push = true) {
    const t = now();
    if (!current && !page) listScroll = $('sheet-body').scrollTop;
    endPick(); page = null; showVets(false); clearSuggestPin(); clearAccessPin();
    current = p;
    $('detail').innerHTML = detailHTML(p, t);
    $('fav').onclick = () => toggleFav(p);
    showFacilities(p);
    $('listview').hidden = true;
    $('detail').hidden = false;
    $('sheet-body').scrollTop = 0;
    $('back').onclick = () => (history.state?.pushed ? history.back() : close());
    $('share')?.addEventListener('click', () => navigator.share({ title: p.name, text: `${p.name}: ${R.words(p.st).head} (as of ${when(now())}). Always check the signs.`, url: location.href.split('#')[0] + '#' + p.id }).catch(() => {}));
    if (push) {
      if (history.state?.place || history.state?.page) history.replaceState({ place: p.id, pushed: history.state.pushed }, '', '#' + p.id);
      else history.pushState({ place: p.id, pushed: true }, '', '#' + p.id);
    }
    if (snap === 0) snapTo(1, false);
    render();
    if (p.geom === 'point') fly(L.latLngBounds([p.centre, p.centre]), 15);
    else fly(p.layer.getBounds(), 15);
    $('dname').focus({ preventScroll: true });
  }
  function close() {
    const was = current;
    current = null; page = null; endPick(); showFacilities(null); showVets(false); clearSuggestPin(); clearAccessPin();
    $('detail').hidden = true;
    $('detail').innerHTML = '';
    $('listview').hidden = false;
    if (history.state?.place || history.state?.page) history.replaceState(null, '', location.pathname + location.search);
    render();
    $('sheet-body').scrollTop = listScroll;
    const b = was && $('list').querySelector(`[data-id="${was.id}"]`);
    (b || $('list-heading')).focus({ preventScroll: !!b });
  }
  addEventListener('popstate', e => {
    const id = e.state?.place;
    if (place(id)) open(place(id), false);
    else if (PAGES[e.state?.page]) openPage(e.state.page, false);
    else if (current || page) close();
  });
  addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (place(id) && current !== place(id)) { history.replaceState({ place: id }, '', '#' + id); open(place(id), false); }
    else if (Object.hasOwn(PAGES, id) && page !== id) { history.replaceState({ page: id }, '', '#' + id); openPage(id, false); }
  });
  $('list').onclick = e => {
    const b = e.target.closest('button[data-id]');
    if (b && place(b.dataset.id)) open(place(b.dataset.id));
  };

  // ---- live clock, and redraw when any place changes state
  let lastMinute = 0, hiddenAt = 0;
  setInterval(() => {
    const t = now();
    if (!planned && (places.some(p => p.st.at && t >= p.st.at) || dayOf(t) !== renderedDay)) render();
    else {
      tick();
      const minute = Math.floor(t / 60e3);
      if (minute !== lastMinute) { lastMinute = minute; summarise(t); if (current && $('dtides')) $('dtides').innerHTML = tideHTML(current, t); }
    }
  }, 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    // Coming back after a while: show now again rather than a time planned earlier.
    if (planned && hiddenAt && Date.now() - hiddenAt > 15 * 60e3) { $('at').value = ''; $('at').onchange(); return; }
    render();
  });
  addEventListener('pageshow', e => { if (e.persisted) render(); });

  $('at').onchange = () => {
    const v = $('at').value.match(/^(\d+)-(\d+)-(\d+)T(\d+):(\d+)$/);
    planned = v ? R.toEpoch(+v[1], +v[2], +v[3], +v[4] * 60 + +v[5]) : null;
    $('now').hidden = !planned;
    $('planbar').hidden = !planned;
    $('plantext').textContent = planned ? `Showing ${when(planned)}, not now` : '';
    render();
    say(planned ? `Showing ${when(planned)}` : 'Showing now');
  };
  $('now').onclick = $('planreset').onclick = () => { $('at').value = ''; $('at').onchange(); };
  $('checked').textContent = data.checked;
  if (fromCache) { $('offline').hidden = false; $('offline-date').textContent = data.checked; }

  // ---- add to home screen hint
  $('install-hide').onclick = () => { $('install').hidden = true; store.set('installHidden', '1'); };
  for (const id of ['iosinstall', 'androidinstall']) {
    $(id + '-close').onclick = () => $(id).close();
    $(id).onclick = e => { if (e.target === $(id)) $(id).close(); }; // tap outside closes
  }
  installReady = true;
  // Visit count: one small request per app open, answered by this site's own Worker (api/open); no body, no identifiers.
  try { fetch('api/open', { method: 'POST', keepalive: true }).catch(() => {}); } catch (e) {}
  // ---- "Updated" note: once, for people who had an older version (not on a first visit)
  // Versions before 0.16.10 kept no seenVersion; a page already run by the offline worker means a returning visitor.
  const seen = store.get('seenVersion') || (navigator.serviceWorker?.controller ? 'older' : null);
  if (seen && seen !== VERSION && WHATSNEW) {
    $('updated-text').textContent = `Updated to version ${VERSION}. ${WHATSNEW}`;
    $('updated-hide').onclick = () => { $('updated').hidden = true; };
    $('updated').hidden = false;
  }
  store.set('seenVersion', VERSION);
  showInstall();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn(e));

  render();
  const start = place(location.hash.slice(1));
  if (start) { history.replaceState({ place: start.id }, '', '#' + start.id); open(start, false); }
  else if (Object.hasOwn(PAGES, location.hash.slice(1))) { const pg = location.hash.slice(1); history.replaceState({ page: pg }, '', '#' + pg); openPage(pg, false); }
  loadSnakes();
  setInterval(() => { if (!document.hidden) loadSnakes(); }, 5 * 60e3);
  if (alertsOn() && Date.now() - (+store.get('alertsSynced') || 0) > 20 * 3600e3) setTimeout(syncAlerts, 4000); // rules may have changed
})().catch(e => {
  console.error(e);
  document.getElementById('list').innerHTML = '<li class="empty">The map could not load. Check the connection and reload.</li>';
});
