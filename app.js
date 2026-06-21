/* ═══════════════════════════════════════════
   NETPULSE · app.js
   ═══════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────
   AMBIENT BACKGROUND
───────────────────────────────────────── */
(function initAmbient() {
  const canvas = document.getElementById('ambient-canvas');
  const ctx = canvas.getContext('2d');
  let W, H;
  const particles = [];
  const PARTICLE_COUNT = 80;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
      x: Math.random() * 1920,
      y: Math.random() * 1080,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.5 + 0.3,
    });
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x = (p.x + p.vx + W) % W;
      p.y = (p.y + p.vy + H) % H;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(99,102,241,0.55)';
      ctx.fill();
    });
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(99,102,241,${(1 - dist / 110) * 0.12})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(frame);
  }
  frame();
})();

/* ─────────────────────────────────────────
   RADAR ANIMATION
───────────────────────────────────────── */
let radarAngle = 0;
let radarBlips = [];
let radarSignalStrength = 0.75;

function initRadar() {
  for (let i = 0; i < 6; i++) {
    radarBlips.push({
      angle: Math.random() * Math.PI * 2,
      dist: 0.25 + Math.random() * 0.6,
      alpha: 0,
      size: Math.random() * 2 + 1.5,
    });
  }
}

function drawRadar(signalVal) {
  const canvas = document.getElementById('radar-canvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const cx = W / 2, cy = H / 2;
  const R = W / 2 - 4;

  radarSignalStrength = Math.max(0.1, Math.min(1, (signalVal + 90) / 60));
  const alpha = radarSignalStrength;
  const color = `rgba(99,102,241,${alpha})`;

  ctx.clearRect(0, 0, W, H);

  // Background circle
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(6,8,16,0.92)';
  ctx.fill();

  // Rings
  [0.25, 0.5, 0.75, 1].forEach(f => {
    ctx.beginPath();
    ctx.arc(cx, cy, R * f, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(99,102,241,${0.08 + f * 0.04})`;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  });

  // Cross-hairs
  ctx.strokeStyle = 'rgba(99,102,241,0.08)';
  ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke();

  // Sweep gradient
  radarAngle = (radarAngle + 0.025) % (Math.PI * 2);
  const gradient = ctx.createConicalGradient
    ? null
    : null; // fallback below

  // Sweep glow (arc fill trick)
  const SWEEP = Math.PI * 0.55;
  for (let i = 0; i < 24; i++) {
    const frac = i / 24;
    const a = radarAngle - SWEEP * frac;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, a, a + SWEEP / 24);
    ctx.closePath();
    ctx.fillStyle = `rgba(99,102,241,${frac * 0.18 * alpha})`;
    ctx.fill();
  }

  // Sweep leading edge
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(radarAngle) * R, cy + Math.sin(radarAngle) * R);
  ctx.strokeStyle = `rgba(99,102,241,${0.6 * alpha})`;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Blips
  radarBlips.forEach(blip => {
    const diff = ((radarAngle - blip.angle) + Math.PI * 2) % (Math.PI * 2);
    if (diff < 0.08) blip.alpha = 1;
    blip.alpha *= 0.985;
    if (blip.alpha < 0.01) return;
    const bx = cx + Math.cos(blip.angle) * R * blip.dist;
    const by = cy + Math.sin(blip.angle) * R * blip.dist;
    ctx.beginPath();
    ctx.arc(bx, by, blip.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(99,102,241,${blip.alpha * alpha})`;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bx, by, blip.size * 2.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(99,102,241,${blip.alpha * 0.2 * alpha})`;
    ctx.fill();
  });

  // Center dot
  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(99,102,241,0.9)';
  ctx.fill();

  // Border
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(99,102,241,${0.15 + alpha * 0.1})`;
  ctx.lineWidth = 1;
  ctx.stroke();
}

/* ─────────────────────────────────────────
   SPEED ARC GAUGE
───────────────────────────────────────── */
function drawArc(canvasId, value, maxVal, color, bgColor) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const cx = W / 2, cy = H - 4;
  const R = Math.min(W / 2, H) - 8;
  const startA = Math.PI;
  const endA = Math.PI * 2;
  const fraction = Math.min(1, value / maxVal);
  const fillA = startA + fraction * Math.PI;

  // Track
  ctx.beginPath();
  ctx.arc(cx, cy, R, startA, endA);
  ctx.strokeStyle = bgColor || 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Fill
  if (fraction > 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, R, startA, fillA);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Glow
    ctx.beginPath();
    ctx.arc(cx, cy, R, startA, fillA);
    ctx.strokeStyle = color.replace(')', ',0.25)').replace('rgb', 'rgba');
    ctx.lineWidth = 14;
    ctx.stroke();
  }

  // Tip dot
  if (fraction > 0.01) {
    const tipX = cx + Math.cos(fillA) * R;
    const tipY = cy + Math.sin(fillA) * R;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

/* ─────────────────────────────────────────
   LATENCY MINI CHART
───────────────────────────────────────── */
function drawLatChart(history) {
  const canvas = document.getElementById('lat-chart');
  if (!canvas) return;
  const parent = canvas.parentElement;
  canvas.width = parent.clientWidth;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  if (history.length < 2) return;

  const max = Math.max(...history, 1);
  const step = W / (history.length - 1);

  ctx.beginPath();
  history.forEach((v, i) => {
    const x = i * step;
    const y = H - (v / max) * H * 0.85 - 2;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.strokeStyle = 'rgba(251,191,36,0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Fill under
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  ctx.fillStyle = 'rgba(251,191,36,0.06)';
  ctx.fill();
}

/* ─────────────────────────────────────────
   MAIN THROUGHPUT CHART
───────────────────────────────────────── */
function drawMainChart(dlHist, ulHist) {
  const canvas = document.getElementById('main-chart');
  if (!canvas) return;
  canvas.width = canvas.parentElement.clientWidth;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const MAX_SLOTS = 50;
  const allVals = [...dlHist, ...ulHist];
  const maxVal = Math.max(...allVals, 1);

  // Horizontal grid
  for (let i = 0; i <= 4; i++) {
    const y = H - (i / 4) * H * 0.88 - 6;
    ctx.beginPath();
    ctx.moveTo(0, y); ctx.lineTo(W, y);
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = 'rgba(107,112,153,0.5)';
    ctx.font = '9px JetBrains Mono, Consolas, monospace';
    ctx.fillText((maxVal * i / 4).toFixed(0), 3, y - 2);
  }
  ctx.fillStyle = 'rgba(107,112,153,0.5)';
  ctx.font = '9px JetBrains Mono, Consolas, monospace';
  ctx.fillText('Mbps', 3, 11);

  function drawLine(data, strokeColor, fillColor) {
    if (data.length < 2) return;
    const step = W / (MAX_SLOTS - 1);
    const offset = MAX_SLOTS - data.length;
    ctx.beginPath();
    data.forEach((v, i) => {
      const x = (i + offset) * step;
      const y = H - (v / maxVal) * H * 0.82 - 6;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // fill
    ctx.lineTo(W, H); ctx.lineTo(offset * step, H); ctx.closePath();
    ctx.fillStyle = fillColor;
    ctx.fill();
  }

  drawLine(ulHist, 'rgba(34,211,238,0.85)', 'rgba(34,211,238,0.05)');
  drawLine(dlHist, 'rgba(99,102,241,0.9)', 'rgba(99,102,241,0.06)');
}

/* ─────────────────────────────────────────
   STATE & ROUTER SIMULATION
───────────────────────────────────────── */
const rand = (a, b) => Math.random() * (b - a) + a;
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

const ROUTER = {
  ssid:     pick(['HomeNetwork_5G', 'NETGEAR_AX6000', 'CamOS_Network', 'TP-Link_6E', 'ASUS_ROG_Rapture']),
  bssid:    Array.from({ length: 6 }, () => randInt(0, 255).toString(16).padStart(2, '0')).join(':').toUpperCase(),
  channel:  pick([36, 40, 44, 48, 100, 104, 149, 153, 157, 161]),
  channel24: randInt(1, 11),
  protocol: pick(['Wi-Fi 6 (802.11ax)', 'Wi-Fi 6E (802.11ax)', 'Wi-Fi 5 (802.11ac)']),
  band:     '5 GHz',
  ip:       `192.168.${randInt(0, 5)}.${randInt(2, 254)}`,
  gateway:  '',
  subnet:   '255.255.255.0',
  dns:      ['8.8.8.8', '1.1.1.1'],
  enc:      'WPA3-Personal',
  auth:     'SAE (802.11i)',
  linkSpeed: pick([867, 1200, 2400, 4800]),
  mtu:      1500,
};
ROUTER.gateway = `192.168.${ROUTER.ip.split('.')[2]}.1`;

let baseDL     = rand(120, 350);
let baseUL     = rand(30, 120);
let basePing   = rand(6, 28);
let baseSig    = randInt(-62, -38);

const SESSION_START = Date.now();
const CONN_START    = new Date(Date.now() - randInt(3600000, 18000000));

const DL_HIST   = [];
const UL_HIST   = [];
const PING_HIST = [];
const MAX_HIST  = 50;

let sessionDL = 0;
let sessionUL = 0;
let rxPkts    = randInt(80000, 250000);
let txPkts    = randInt(30000, 100000);
let dlPeak    = 0;
let ulPeak    = 0;

function driftBaseline() {
  baseDL   = Math.max(10, Math.min(600, baseDL + rand(-8, 8)));
  baseUL   = Math.max(5, Math.min(250, baseUL + rand(-4, 4)));
  basePing = Math.max(1, Math.min(120, basePing + rand(-3, 4)));
  baseSig  = Math.max(-90, Math.min(-30, baseSig + randInt(-2, 2)));
}

function getScan() {
  driftBaseline();
  return {
    dl:   Math.max(1, baseDL + rand(-baseDL * 0.09, baseDL * 0.09)),
    ul:   Math.max(1, baseUL + rand(-baseUL * 0.09, baseUL * 0.09)),
    ping: Math.max(1, basePing + rand(-4, 7)),
    sig:  baseSig + randInt(-2, 2),
  };
}

/* ─────────────────────────────────────────
   COUNTDOWN
───────────────────────────────────────── */
let countdownMax = 3;
let countdownVal = countdownMax;
let countdownId  = null;
const CIRCUMFERENCE = 2 * Math.PI * 15; // r=15

function startCountdown() {
  clearInterval(countdownId);
  countdownVal = countdownMax;
  updateRing();
  countdownId = setInterval(() => {
    countdownVal--;
    updateRing();
    if (countdownVal <= 0) {
      clearInterval(countdownId);
      runScan();
    }
  }, 1000);
}

function updateRing() {
  const el = document.getElementById('ring-circle');
  const label = document.getElementById('ring-count');
  if (!el || !label) return;
  const frac = countdownVal / countdownMax;
  const offset = CIRCUMFERENCE * (1 - frac);
  el.style.strokeDashoffset = offset;
  label.textContent = countdownVal + 's';
}

function scanNow() {
  clearInterval(countdownId);
  runScan();
}

/* ─────────────────────────────────────────
   FORMAT HELPERS
───────────────────────────────────────── */
function fmb(mb) {
  if (mb < 1000) return mb.toFixed(1) + ' MB';
  return (mb / 1000).toFixed(2) + ' GB';
}
function ftime(ms) {
  const s = Math.floor(ms / 1000);
  const hh = Math.floor(s / 3600).toString().padStart(2, '0');
  const mm = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
  const ss = (s % 60).toString().padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}
function fnum(n) { return n.toLocaleString(); }

/* ─────────────────────────────────────────
   DOM HELPERS
───────────────────────────────────────── */
function setEl(id, html) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

function buildInfoRows(containerId, rows) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = rows.map(([key, val, cls]) =>
    `<div class="info-row">
      <span class="info-key">${key}</span>
      <span class="info-val${cls ? ' ' + cls : ''}">${val}</span>
    </div>`
  ).join('');
}

/* ─────────────────────────────────────────
   MINI SPARKLINE
───────────────────────────────────────── */
function buildMiniChart(containerId, history, color) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const max = Math.max(...history, 1);
  el.innerHTML = history.slice(-28).map(v => {
    const pct = Math.max(4, (v / max) * 100).toFixed(1);
    return `<div class="mini-bar" style="height:${pct}%;background:${color};opacity:${0.3 + v / max * 0.6}"></div>`;
  }).join('');
}

/* ─────────────────────────────────────────
   EVENT LOG
───────────────────────────────────────── */
const LOG_ENTRIES = [];
const LOG_TEMPLATES = [
  () => ['ok',   `DHCP lease refreshed · ${ROUTER.ip}`],
  () => ['ok',   `Beacon received · interval 102ms`],
  () => ['info', `DNS query resolved · ${rand(1, 9).toFixed(1)}ms`],
  () => ['info', `ARP table updated · ${randInt(3, 14)} hosts`],
  () => ['ok',   `Throughput sample · DL ${(DL_HIST.at(-1) || 0).toFixed(1)} Mbps`],
  () => ['warn', `Latency variance · ${rand(2, 12).toFixed(1)}ms jitter`],
  () => ['ok',   `Channel util · ${randInt(18, 68)}%`],
  () => ['info', `SNR · ${randInt(22, 48)} dB`],
  () => ['ok',   `Signal locked · ${baseSig} dBm`],
  () => ['info', `TCP window scale · ${randInt(1, 14)}`],
];

function addLog() {
  const now = new Date().toLocaleTimeString('en', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const [type, msg] = pick(LOG_TEMPLATES)();
  LOG_ENTRIES.unshift({ ts: now, type, msg });
  if (LOG_ENTRIES.length > 24) LOG_ENTRIES.pop();
  const el = document.getElementById('log-stream');
  if (el) {
    el.innerHTML = LOG_ENTRIES.map(e =>
      `<div class="log-entry">
        <span class="log-ts">${e.ts}</span>
        <span class="log-msg ${e.type}">${e.msg}</span>
      </div>`
    ).join('');
  }
}

/* ─────────────────────────────────────────
   UPTIME BAR
───────────────────────────────────────── */
let uptimeSegsBuilt = false;
function buildUptimeSegs() {
  if (uptimeSegsBuilt) return;
  uptimeSegsBuilt = true;
  const el = document.getElementById('uptime-segs');
  if (!el) return;
  for (let i = 0; i < 48; i++) {
    const div = document.createElement('div');
    const r = Math.random();
    div.className = 'useg' + (r < 0.01 ? ' down' : r < 0.04 ? ' partial' : '');
    el.appendChild(div);
  }
}

/* ─────────────────────────────────────────
   CHANNEL MAPS
───────────────────────────────────────── */
function buildCh24() {
  const el = document.getElementById('ch24-map');
  if (!el) return;
  const neighbors = new Set([
    ROUTER.channel24,
    ((ROUTER.channel24 - 3 + 11) % 11) + 1,
    ((ROUTER.channel24 + 2) % 11) + 1,
    randInt(1, 11),
  ]);
  el.innerHTML = Array.from({ length: 13 }, (_, i) => {
    const ch = i + 1;
    const isUs = ch === ROUTER.channel24;
    const isNb = neighbors.has(ch) && !isUs;
    const h = isUs ? 88 : isNb ? randInt(35, 72) : randInt(0, 20);
    const cls = isUs ? 'us' : isNb ? 'neighbor' : '';
    return `<div class="ch-col">
      <div class="ch-bar ${cls}" style="height:${h}%"></div>
      <div class="ch-lbl">${ch}</div>
    </div>`;
  }).join('');
}

function buildCh5() {
  const el = document.getElementById('ch5-map');
  if (!el) return;
  const chs = [36, 40, 44, 48, 100, 104, 149, 153, 157, 161];
  el.innerHTML = chs.map(ch => {
    const isUs = ch === ROUTER.channel;
    const h = isUs ? 85 : randInt(0, 45);
    return `<div class="ch-col">
      <div class="ch-bar ${isUs ? 'us' : ''}" style="height:${h}%"></div>
      <div class="ch-lbl" style="font-size:7.5px">${ch}</div>
    </div>`;
  }).join('');
}

/* ─────────────────────────────────────────
   MAIN UPDATE
───────────────────────────────────────── */
function runScan() {
  const { dl, ul, ping, sig } = getScan();

  // Accumulate
  DL_HIST.push(dl); if (DL_HIST.length > MAX_HIST) DL_HIST.shift();
  UL_HIST.push(ul); if (UL_HIST.length > MAX_HIST) UL_HIST.shift();
  PING_HIST.push(ping); if (PING_HIST.length > MAX_HIST) PING_HIST.shift();

  sessionDL += dl * 0.125 * 3;
  sessionUL += ul * 0.125 * 3;
  rxPkts    += randInt(80, 1800);
  txPkts    += randInt(40, 600);
  if (dl > dlPeak) dlPeak = dl;
  if (ul > ulPeak) ulPeak = ul;

  const dlAvg   = DL_HIST.reduce((a, b) => a + b, 0) / DL_HIST.length;
  const ulAvg   = UL_HIST.reduce((a, b) => a + b, 0) / UL_HIST.length;
  const jitter  = rand(0.5, 4.5);
  const pktLoss = Math.max(0, rand(-0.05, 0.4)).toFixed(2);

  // ── Topbar
  setEl('status-label', `Connected · ${ROUTER.ssid}`);
  setEl('hdr-ssid', ROUTER.ssid);
  setEl('hdr-ip', ROUTER.ip);
  setEl('hdr-band', ROUTER.band);

  // ── Radar
  drawRadar(sig);
  setEl('radar-dbm', sig);
  const qLvl = sig > -55 ? 'Excellent' : sig > -65 ? 'Good' : sig > -75 ? 'Fair' : 'Poor';
  const qCol = sig > -55 ? 'var(--green)' : sig > -65 ? '#818cf8' : sig > -75 ? 'var(--yellow)' : 'var(--red)';
  setEl('radar-quality', `<span style="color:${qCol};background:${qCol}22;border:1px solid ${qCol}44;padding:3px 10px;border-radius:20px">${qLvl}</span>`);

  // Signal bars
  const bars = document.querySelectorAll('.sbar');
  const barCount = sig > -55 ? 5 : sig > -65 ? 4 : sig > -75 ? 3 : sig > -82 ? 2 : 1;
  const barClass = sig > -65 ? 'good' : sig > -75 ? 'fair' : 'poor';
  bars.forEach((b, i) => {
    const h = [30, 50, 70, 90, 110][i];
    b.style.height = h + '%';
    b.className = 'sbar' + (i < barCount ? ` active ${barClass}` : '');
  });

  // ── Speed cards
  setEl('dl-val', dl.toFixed(1));
  setEl('ul-val', ul.toFixed(1));
  setEl('dl-peak', dlPeak.toFixed(1));
  setEl('ul-peak', ulPeak.toFixed(1));
  setEl('dl-avg', dlAvg.toFixed(1));
  setEl('ul-avg', ulAvg.toFixed(1));

  drawArc('dl-arc', dl, 500, 'rgb(99,102,241)');
  drawArc('ul-arc', ul, 200, 'rgb(34,211,238)');

  buildMiniChart('dl-mini', DL_HIST, 'rgba(99,102,241,0.7)');
  buildMiniChart('ul-mini', UL_HIST, 'rgba(34,211,238,0.7)');

  // ── Latency
  setEl('lat-big', `${ping.toFixed(0)}<span class="latency-ms">ms</span>`);
  setEl('jitter-val', jitter.toFixed(1));

  const hosts = [
    { name: 'Gateway', ms: Math.max(0.3, ping * 0.08 + rand(0, 1.5)) },
    { name: 'DNS',     ms: Math.max(1, ping * 0.28 + rand(0, 2.5)) },
    { name: 'CDN',     ms: Math.max(2, ping * 0.55 + rand(0, 4)) },
    { name: 'Google',  ms: Math.max(5, ping + rand(0, 8)) },
  ];
  const maxH = Math.max(...hosts.map(h => h.ms));
  document.getElementById('lat-hosts').innerHTML = hosts.map(h => {
    const pct = ((h.ms / maxH) * 100).toFixed(0);
    const c = h.ms < 10 ? 'var(--green)' : h.ms < 30 ? 'var(--yellow)' : 'var(--red)';
    return `<div class="lat-host-row">
      <span class="lat-host-name">${h.name}</span>
      <div class="lat-bar-bg"><div class="lat-bar-fill" style="width:${pct}%;background:${c}"></div></div>
      <span class="lat-host-val" style="color:${c}">${h.ms.toFixed(1)} ms</span>
    </div>`;
  }).join('');

  drawLatChart(PING_HIST);
  drawMainChart(DL_HIST, UL_HIST);

  // ── Network identity
  buildInfoRows('net-identity', [
    ['SSID',        ROUTER.ssid, 'highlight'],
    ['BSSID / MAC', ROUTER.bssid],
    ['Protocol',    ROUTER.protocol],
    ['Band',        ROUTER.band],
    ['Channel',     ROUTER.band === '5 GHz' ? ROUTER.channel : ROUTER.channel24],
    ['Link Speed',  ROUTER.linkSpeed + ' Mbps'],
    ['MTU',         ROUTER.mtu + ' bytes'],
  ]);

  // ── Addressing
  buildInfoRows('net-addressing', [
    ['IP Address',   ROUTER.ip, 'highlight'],
    ['Subnet Mask',  ROUTER.subnet],
    ['Gateway',      ROUTER.gateway],
    ['DNS Primary',  ROUTER.dns[0]],
    ['DNS Secondary',ROUTER.dns[1]],
    ['IPv6',         `fe80::${randHex(4)}:${randHex(4)}`],
  ]);

  // ── Security
  buildInfoRows('net-security', [
    ['Encryption',   ROUTER.enc, 'ok'],
    ['Auth',         ROUTER.auth],
    ['Firewall',     '<span style="color:var(--green)">Active</span>'],
    ['VPN',          '<span style="color:var(--text-sub)">None detected</span>'],
  ]);
  document.getElementById('sec-status').className = 'sec-status secure';
  document.getElementById('sec-status').innerHTML = `
    <span class="sec-icon">🛡</span>
    <span>
      <span class="sec-title">Secure</span>
      <span class="sec-desc">WPA3 · AES-256 · No CVEs detected</span>
    </span>`;

  // ── DNS & packets grid
  const dnsRtt = rand(1, 7).toFixed(1);
  document.getElementById('dns-grid').innerHTML = [
    { label: 'DNS RTT',    val: dnsRtt,          unit: 'ms' },
    { label: 'RX Packets', val: fnum(rxPkts),    unit: 'total' },
    { label: 'TX Packets', val: fnum(txPkts),    unit: 'total' },
    { label: 'Pkt Loss',   val: pktLoss + '%',   unit: pktLoss < 0.1 ? '✓ clean' : '⚠ degraded' },
  ].map(d => `
    <div class="dns-cell">
      <div class="dns-cell-label">${d.label}</div>
      <div class="dns-cell-val">${d.val}</div>
      <div class="dns-cell-unit">${d.unit}</div>
    </div>`).join('');

  // ── Channels
  buildCh24();
  buildCh5();

  // ── Uptime
  buildUptimeSegs();
  document.getElementById('uptime-clock').textContent = ftime(Date.now() - CONN_START.getTime());
  setEl('since-time', CONN_START.toLocaleTimeString());
  setEl('sess-dl', fmb(sessionDL));
  setEl('sess-ul', fmb(sessionUL));

  // ── Log
  addLog();

  // ── Footer timestamp
  setEl('footer-time', new Date().toLocaleTimeString());

  // ── Next scan
  startCountdown();
}

/* ─────────────────────────────────────────
   UTILITIES
───────────────────────────────────────── */
function randHex(n) {
  return Array.from({ length: n }, () =>
    Math.floor(Math.random() * 65536).toString(16).padStart(4, '0')
  ).join(':');
}

/* ─────────────────────────────────────────
   RADAR LOOP (independent of scan cycle)
───────────────────────────────────────── */
function radarLoop() {
  drawRadar(baseSig);
  requestAnimationFrame(radarLoop);
}

/* ─────────────────────────────────────────
   BOOT
───────────────────────────────────────── */
initRadar();
radarLoop();
runScan();

window.addEventListener('resize', () => {
  drawMainChart(DL_HIST, UL_HIST);
  drawLatChart(PING_HIST);
});
