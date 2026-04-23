
const WC = {
  0: { d: 'Clear Sky', i: '☀️' }, 1: { d: 'Mainly Clear', i: '🌤' }, 2: { d: 'Partly Cloudy', i: '⛅' }, 3: { d: 'Overcast', i: '☁️' },
  45: { d: 'Foggy', i: '🌫' }, 48: { d: 'Icy Fog', i: '🌫' }, 51: { d: 'Light Drizzle', i: '🌦' }, 53: { d: 'Drizzle', i: '🌦' },
  55: { d: 'Heavy Drizzle', i: '🌧' }, 61: { d: 'Slight Rain', i: '🌧' }, 63: { d: 'Moderate Rain', i: '🌧' }, 65: { d: 'Heavy Rain', i: '⛈' },
  71: { d: 'Slight Snow', i: '🌨' }, 73: { d: 'Moderate Snow', i: '❄️' }, 75: { d: 'Heavy Snow', i: '❄️' },
  80: { d: 'Rain Showers', i: '🌦' }, 81: { d: 'Showers', i: '🌦' }, 82: { d: 'Heavy Showers', i: '⛈' },
  85: { d: 'Snow Showers', i: '🌨' }, 86: { d: 'Heavy Snow Showers', i: '❄️' },
  95: { d: 'Thunderstorm', i: '⛈' }, 96: { d: 'Thunderstorm+Hail', i: '⛈' }, 99: { d: 'Hail Storm', i: '⛈' },
};
function wi(c) { return WC[c] || { d: 'Unknown', i: '🌡' }; }


const RSECS = 300;
let autoOn = true, countdown = RSECS, cdTimer = null, isLoading = false;
let curLat = 23.8103, curLon = 90.4125, curCity = 'Dhaka', curRegion = 'Dhaka Division', curCountry = 'BD', curFlag = '🇧🇩', curTZ = 'Asia/Dhaka';
let curMode = 'bd';
let acTimer = null, acIdx = -1;

/* Country code → flag emoji */
function flagEmoji(cc) {
  if (!cc || cc.length !== 2) return '🌍';
  return String.fromCodePoint(...[...cc.toUpperCase()].map(c => 0x1F1E0 + c.charCodeAt(0) - 65));
}


function tickClock() {
  const n = new Date();
  document.getElementById('clkTime').textContent = n.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  document.getElementById('clkDate').textContent = n.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
tickClock(); setInterval(tickClock, 1000);


function switchMode(m) {
  curMode = m;
  document.getElementById('tabBD').classList.toggle('active', m === 'bd');
  document.getElementById('tabWorld').classList.toggle('active', m === 'world');
  document.getElementById('panelBD').classList.toggle('hidden', m !== 'bd');
  document.getElementById('panelWorld').classList.toggle('hidden', m !== 'world');
  const ind = document.getElementById('modeInd');
  ind.textContent = m === 'bd' ? 'BD MODE' : 'WORLD MODE';
  ind.className = 'mode-indicator' + (m === 'world' ? ' world' : '');
  if (m === 'world') document.getElementById('worldInput').focus();
}


function parseSun(iso) {
  if (!iso) return null;
  return new Date(iso.replace('T', ' '));
}
function fmtSunTime(iso) {
  const d = parseSun(iso);
  if (!d || isNaN(d)) return '—';
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}
function calcDayLen(sr, ss) {
  const a = parseSun(sr), b = parseSun(ss);
  if (!a || !b || isNaN(a) || isNaN(b)) return '—';
  const m = (b - a) / 60000;
  return Math.floor(m / 60) + 'h ' + Math.floor(m % 60) + 'm';
}
function calcNoon(sr, ss) {
  const a = parseSun(sr), b = parseSun(ss);
  if (!a || !b) return '—';
  return new Date((a.getTime() + b.getTime()) / 2).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}
function animateSunArc(sr, ss) {
  const a = parseSun(sr), b = parseSun(ss);
  if (!a || !b) return;
  const frac = Math.max(0, Math.min(1, (new Date() - a) / (b - a)));
  const path = document.getElementById('arcPath');
  if (path) path.style.strokeDashoffset = (340 * (1 - frac)).toFixed(1);
  const t = frac;
  const x = (Math.pow(1 - t, 2) * 20 + 2 * (1 - t) * t * 130 + Math.pow(t, 2) * 240).toFixed(1);
  const y = (Math.pow(1 - t, 2) * 68 + 2 * (1 - t) * t * (-8) + Math.pow(t, 2) * 68).toFixed(1);
  const orb = document.getElementById('sunOrb');
  if (orb) {
    orb.setAttribute('cx', x);
    orb.setAttribute('cy', y);
  }
}


function setUV(uv) {
  const v = Math.round(uv || 0);
  ['uvNum', 'mcUV'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = v;
  });
  const dot = document.getElementById('uvDot');
  if (dot) dot.style.left = Math.min(v / 12 * 100, 100) + '%';
  const bar = document.getElementById('mUBar');
  if (bar) bar.style.width = Math.min(v / 12 * 100, 100) + '%';
  const lbl = v <= 2 ? 'Low — Minimal risk' : v <= 5 ? 'Moderate — SPF 30+' : v <= 7 ? 'High — Sunscreen' : v <= 10 ? 'Very High — Shade' : 'Extreme — Stay inside';
  const uvLbl = document.getElementById('uvLbl');
  if (uvLbl) uvLbl.textContent = lbl;
  const mcUVD = document.getElementById('mcUVD');
  if (mcUVD) mcUVD.textContent = lbl.split('—')[0].trim();
}


function deg2compass(d) { return ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'][Math.round(d / 22.5) % 16]; }
function beaufort(k) { if (k < 2) return '0 Calm'; if (k < 12) return '1-2 Light'; if (k < 30) return '3-4 Gentle'; if (k < 50) return '5-6 Fresh'; if (k < 75) return '7-8 Gale'; return '9+ Storm'; }


function buildForecast(times, codes, hi, lo, rain) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const n = Math.min(times.length, 7);
  let h = '';
  for (let i = 0; i < n; i++) {
    const d = new Date(times[i] + 'T12:00:00');
    const w = wi(codes[i]);
    const label = i === 0 ? 'TODAY' : i === 1 ? 'TMRW' : days[d.getDay()].toUpperCase();
    const r = rain && rain[i] ? rain[i].toFixed(1) : null;
    h += `<div class="fi">
      <div class="fi-day">${label}</div>
      <span class="fi-ico">${w.i}</span>
      <div class="fi-hi">${Math.round(hi[i])}°</div>
      <div class="fi-lo">${Math.round(lo[i])}°</div>
      ${r && r > 0 ? `<div class="fi-rain">💧${r}mm</div>` : ''}
    </div>`;
  }
  document.getElementById('fRow').innerHTML = h;
}


function setAQI(aqiData) {
  if (!aqiData) return;
  const aqi = aqiData.european_aqi;
  document.getElementById('aqiNum').textContent = aqi ?? '—';
  document.getElementById('pm25').textContent = (aqiData.pm2_5 != null ? aqiData.pm2_5.toFixed(1) : '—') + ' µg';
  document.getElementById('pm10').textContent = (aqiData.pm10 != null ? aqiData.pm10.toFixed(1) : '—') + ' µg';
  document.getElementById('no2').textContent = (aqiData.nitrogen_dioxide != null ? aqiData.nitrogen_dioxide.toFixed(1) : '—') + ' µg';
  const s = document.getElementById('aqiSt');
  const c = document.getElementById('aqiCircle');
  let cls, txt, col;
  if (aqi <= 20) { cls = 'good'; txt = 'Good'; col = '#57d17a'; }
  else if (aqi <= 40) { cls = 'good'; txt = 'Fair'; col = '#57d17a'; }
  else if (aqi <= 60) { cls = 'moderate'; txt = 'Moderate'; col = '#ffcc00'; }
  else if (aqi <= 80) { cls = 'poor'; txt = 'Poor'; col = '#ff6b35'; }
  else { cls = 'bad'; txt = 'Very Poor'; col = '#ff2d5b'; }
  s.textContent = txt; s.className = 'aqi-st ' + cls;
  c.style.borderColor = col;
  document.getElementById('aqiNum').style.color = col;
}


function showErr(m) { const e = document.getElementById('errBox'); e.textContent = '⚠ ' + m; e.classList.add('show'); setTimeout(() => e.classList.remove('show'), 5000); }
let toastT;
function toast(m, ico = '🔄') {
  clearTimeout(toastT);
  document.getElementById('toastMsg').textContent = m;
  document.getElementById('toastIco').textContent = ico;
  const t = document.getElementById('toast');
  t.classList.add('show');
  toastT = setTimeout(() => t.classList.remove('show'), 3200);
}

function setLastUpdated() {
  const t = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  document.getElementById('luTxt').textContent = t;
  document.getElementById('luInline').textContent = t;
}


const CIRC = 2 * Math.PI * 13;
function updateCD() {
  const mins = Math.floor(countdown / 60), secs = countdown % 60;
  document.getElementById('crLbl').textContent = countdown >= 60 ? mins + 'm' : countdown + 's';
  document.getElementById('cdTxt').textContent = mins + ':' + (secs < 10 ? '0' : '') + secs;
  document.getElementById('crFill').style.strokeDashoffset = (CIRC * (1 - countdown / RSECS)).toFixed(2);
}
function startCD() {
  clearInterval(cdTimer); countdown = RSECS; updateCD();
  cdTimer = setInterval(() => {
    if (!autoOn) { countdown = RSECS; updateCD(); return; }
    countdown--; updateCD();
    if (countdown <= 0) { countdown = RSECS; loadWeather(true); }
  }, 1000);
}
function toggleAuto() {
  autoOn = !autoOn;
  document.getElementById('tPill').classList.toggle('off', !autoOn);
  document.getElementById('ldot').classList.toggle('off', !autoOn);
  document.getElementById('tLbl').textContent = autoOn ? 'Auto' : 'Paused';
  toast(autoOn ? 'Auto-refresh ON' : 'Auto-refresh paused', autoOn ? '✅' : '⏸');
}
function manualRefresh() { if (isLoading) return; countdown = RSECS; updateCD(); loadWeather(true); }


async function geocodeCity(query) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=8&language=en&format=json`;
  const r = await fetch(url);
  const d = await r.json();
  return d.results || [];
}

async function geocodeAndLoad(query) {
  document.getElementById('worldInput').value = query;
  closeAC();
  const results = await geocodeCity(query);
  if (!results.length) { showErr('City not found: "' + query + '"'); return; }
  const r = results[0];
  loadCoords(r.latitude, r.longitude, r.name, r.admin1 || r.country, r.country_code, flagEmoji(r.country_code), r.timezone);
}

async function searchBD() {
  const v = document.getElementById('bdInput').value.trim();
  if (!v) return;
  document.getElementById('bdInput').value = '';
  const results = await geocodeCity(v + ', Bangladesh');
  if (!results.length) { showErr('City not found in Bangladesh.'); return; }
  const r = results[0];
  loadCoords(r.latitude, r.longitude, r.name, r.admin1 || 'Bangladesh', 'BD', '🇧🇩', r.timezone || 'Asia/Dhaka');
}

async function searchWorld() {
  const v = document.getElementById('worldInput').value.trim();
  if (!v) return;
  closeAC();
  await geocodeAndLoad(v);
  document.getElementById('worldInput').value = '';
}


function onWorldInput() {
  clearTimeout(acTimer);
  const v = document.getElementById('worldInput').value.trim();
  if (v.length < 2) { closeAC(); return; }
  const box = document.getElementById('acBox');
  box.innerHTML = '<div class="ac-loading">SEARCHING…</div>';
  box.classList.add('show');
  acTimer = setTimeout(() => fetchAC(v), 350);
}
async function fetchAC(q) {
  try {
    const results = await geocodeCity(q);
    renderAC(results);
  } catch { closeAC(); }
}
function renderAC(results) {
  const box = document.getElementById('acBox');
  if (!results.length) { box.innerHTML = '<div class="ac-loading">No results found</div>'; return; }
  acIdx = -1;
  box.innerHTML = results.map((r, i) => `
    <div class="ac-item" data-i="${i}" onclick="selectAC(${r.latitude},${r.longitude},'${r.name.replace(/'/g, "\\'")}','${(r.admin1 || r.country || '').replace(/'/g, "\\'")}','${r.country_code || ''}','${r.timezone || 'UTC'}')">
      <span class="ac-flag">${flagEmoji(r.country_code)}</span>
      <div>
        <div class="ac-name">${r.name}</div>
        <div class="ac-detail">${[r.admin1, r.country].filter(Boolean).join(', ')}</div>
      </div>
    </div>`).join('');
}
function selectAC(lat, lon, name, region, cc, tz) {
  closeAC();
  document.getElementById('worldInput').value = '';
  loadCoords(lat, lon, name, region, cc, flagEmoji(cc), tz);
}
function closeAC() { document.getElementById('acBox').classList.remove('show'); acIdx = -1; }
function handleWorldKey(e) {
  const box = document.getElementById('acBox');
  const items = box.querySelectorAll('.ac-item');
  if (e.key === 'ArrowDown') { e.preventDefault(); acIdx = Math.min(acIdx + 1, items.length - 1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); acIdx = Math.max(acIdx - 1, 0); }
  else if (e.key === 'Enter') { e.preventDefault(); if (acIdx >= 0 && items[acIdx]) items[acIdx].click(); else searchWorld(); return; }
  else if (e.key === 'Escape') { closeAC(); return; }
  items.forEach((el, i) => el.classList.toggle('focused', i === acIdx));
}
document.addEventListener('click', e => { if (!e.target.closest('.world-search-wrap')) closeAC(); });


function loadCoords(lat, lon, city, region, cc, flag, tz) {
  curLat = lat; curLon = lon; curCity = city; curRegion = region || '';
  curCountry = cc || ''; curFlag = flag || flagEmoji(cc);
  curTZ = tz || 'UTC';
  countdown = RSECS; updateCD();
  loadWeather(false);
}

async function loadWeather(silent = false) {
  isLoading = true;
  if (!silent) document.getElementById('loader').classList.remove('hidden');
  else document.getElementById('rBtn').classList.add('spinning');
  document.getElementById('errBox').classList.remove('show');

  try {
    const tzParam = encodeURIComponent(curTZ || 'auto');
    const base = 'https://api.open-meteo.com/v1/forecast';
    const params = `latitude=${curLat}&longitude=${curLon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,` +
      `wind_speed_10m,wind_direction_10m,wind_gusts_10m,surface_pressure,precipitation,visibility,cloud_cover` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,` +
      `sunrise,sunset,precipitation_sum` +
      `&wind_speed_unit=kmh&timezone=${tzParam}&forecast_days=7`;

    const aqURL = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${curLat}&longitude=${curLon}&current=pm10,pm2_5,nitrogen_dioxide,european_aqi&timezone=${tzParam}`;

    const [r1, r2] = await Promise.all([fetch(`${base}?${params}`), fetch(aqURL)]);
    const [d, aq] = await Promise.all([r1.json(), r2.json()]);

    const c = d.current, dl = d.daily;
    const w = wi(c.weather_code);

    document.getElementById('cName').textContent = curCity;
    document.getElementById('cFlag').textContent = curFlag;
    document.getElementById('cRegion').textContent = curRegion;
    document.getElementById('cCoords').textContent = `${curLat.toFixed(2)}°, ${curLon.toFixed(2)}°`;

    document.getElementById('stripFlag').textContent = curFlag;
    document.getElementById('stripTxt').textContent = `${curCity}, ${curRegion}`;

    document.getElementById('wIcon').textContent = w.i;
    document.getElementById('wDesc').textContent = w.d;
    document.getElementById('mainTemp').textContent = Math.round(c.temperature_2m) + '°';
    document.getElementById('mainFeels').textContent = 'Feels like ' + Math.round(c.apparent_temperature) + '°C';
    document.getElementById('mainRange').textContent = 'H: ' + Math.round(dl.temperature_2m_max[0]) + '° / L: ' + Math.round(dl.temperature_2m_min[0]) + '°';
    document.getElementById('sHum').textContent = c.relative_humidity_2m + '%';
    document.getElementById('sWind').textContent = Math.round(c.wind_speed_10m) + ' km/h';
    document.getElementById('sPres').textContent = Math.round(c.surface_pressure) + ' hPa';
    document.getElementById('sRain').textContent = (dl.precipitation_sum[0] || 0).toFixed(1) + ' mm';

    document.getElementById('srTime').textContent = fmtSunTime(dl.sunrise[0]);
    document.getElementById('ssTime').textContent = fmtSunTime(dl.sunset[0]);
    document.getElementById('dayLen').textContent = calcDayLen(dl.sunrise[0], dl.sunset[0]);
    document.getElementById('aNoon').textContent = calcNoon(dl.sunrise[0], dl.sunset[0]);
    animateSunArc(dl.sunrise[0], dl.sunset[0]);

    setUV(dl.uv_index_max[0]);
    buildForecast(dl.time, dl.weather_code, dl.temperature_2m_max, dl.temperature_2m_min, dl.precipitation_sum);
    if (aq.current) setAQI(aq.current);

    const wdeg = c.wind_direction_10m || 0, wkmh = Math.round(c.wind_speed_10m);
    document.getElementById('wSpd').textContent = wkmh + ' km/h';
    const gstEl = document.getElementById('wGst');
    if (gstEl) gstEl.textContent = c.wind_gusts_10m ? Math.round(c.wind_gusts_10m) + ' km/h' : 'N/A';
    document.getElementById('wDir').textContent = deg2compass(wdeg) + ' (' + Math.round(wdeg) + '°)';
    const bftEl = document.getElementById('wBft');
    if (bftEl) bftEl.textContent = beaufort(wkmh);
    document.getElementById('needle').style.setProperty('--ang', wdeg + 'deg');

    const hum = c.relative_humidity_2m, temp = c.temperature_2m;
    const dew = Math.round(temp - (100 - hum) / 5);
    document.getElementById('aDew').textContent = dew + '°C';
    document.getElementById('aVis').textContent = c.visibility ? (c.visibility / 1000).toFixed(1) + ' km' : 'N/A';
    document.getElementById('aCloud').textContent = c.cloud_cover != null ? c.cloud_cover + '%' : 'N/A';
    const precEl = document.getElementById('aPrecip');
    if (precEl) precEl.textContent = (c.precipitation || 0).toFixed(1) + ' mm';

    document.getElementById('mcHum').textContent = hum + '%';
    document.getElementById('mHBar').style.width = hum + '%';
    document.getElementById('mcHumD').textContent = hum < 40 ? 'Dry' : hum < 60 ? 'Comfortable' : 'Humid';
    document.getElementById('mcDew').textContent = dew + '°C';
    document.getElementById('mDBar').style.width = Math.min(100, Math.max(0, (dew + 10) / 50 * 100)) + '%';
    const rain = dl.precipitation_sum[0] || 0;
    document.getElementById('mcRain').textContent = rain.toFixed(1) + ' mm';
    document.getElementById('mRBar').style.width = Math.min(100, rain / 30 * 100) + '%';
    document.getElementById('mcRainD').textContent = rain === 0 ? 'No rain' : 'Rainy';

    setLastUpdated();
    if (silent) toast('Updated · ' + curCity, '✅');

  } catch (err) {
    showErr('Uplink failed.');
    console.error(err);
  } finally {
    isLoading = false;
    document.getElementById('loader').classList.add('hidden');
    document.getElementById('rBtn').classList.remove('spinning');
  }
}


const crFill = document.getElementById('crFill');
if (crFill) {
  crFill.style.strokeDasharray = CIRC;
  crFill.style.strokeDashoffset = 0;
}
startCD();
loadCoords(23.8103, 90.4125, 'Dhaka', 'Dhaka Division', 'BD', '🇧🇩', 'Asia/Dhaka');