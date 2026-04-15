/**
 * Mortgage Calculator — calculator.js
 * Handles all calculation, donut chart rendering,
 * amortization table, CSV download, and UI interactions.
 */

'use strict';

/* ── Formatting helpers ───────────────────────────────────── */
const fmtC = v => '$' + Math.round(v).toLocaleString('en-US');

const fmtD = v => '$' + (Math.round(v * 100) / 100).toLocaleString('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/* ── State ────────────────────────────────────────────────── */
let schedData = [];   // [{month, payment, principal, interest, balance}]

/* ── Donut chart ──────────────────────────────────────────── */
function drawDonut(loan, interest) {
  const canvas = document.getElementById('donut');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 160, cx = 80, cy = 80, ro = 70, ri = 46;
  const lw = ro - ri;
  const mid = ro - lw / 2;

  ctx.clearRect(0, 0, W, W);

  const total = loan + interest;
  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, mid, 0, Math.PI * 2);
    ctx.strokeStyle = '#222736';
    ctx.lineWidth = lw;
    ctx.stroke();
    return;
  }

  const lAngle = (loan / total) * Math.PI * 2;
  const gap = 0.04;
  const start = -Math.PI / 2;

  function arc(from, to, color) {
    if (to - from < 0.01) return;
    ctx.beginPath();
    ctx.arc(cx, cy, mid, from, to);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'butt';
    ctx.stroke();
  }

  arc(start + gap / 2,           start + lAngle - gap / 2,             '#00d4ff'); // loan
  arc(start + lAngle + gap / 2,  start + Math.PI * 2 - gap / 2,        '#a78bfa'); // interest
}

/* ── Core calculation ─────────────────────────────────────── */
function calc() {
  const hp   = parseFloat(document.getElementById('homePrice').value)   || 0;
  const dp   = parseFloat(document.getElementById('downPayment').value) || 0;
  const r    = parseFloat(document.getElementById('rate').value)        || 0;
  const t    = parseInt(document.getElementById('term').value, 10)      || 30;

  const loan = Math.max(0, hp - dp);
  const n    = t * 12;
  const mr   = r / 100 / 12;

  let mo = 0;
  if (mr > 0) {
    mo = loan * (mr * Math.pow(1 + mr, n)) / (Math.pow(1 + mr, n) - 1);
  } else if (n > 0) {
    mo = loan / n;
  }

  const totalPaid = mo * n;
  const interest  = Math.max(0, totalPaid - loan);

  /* ── Update metric cards ── */
  document.getElementById('monthly').textContent       = fmtD(mo);
  document.getElementById('loanAmt').textContent       = fmtC(loan);
  document.getElementById('totalInterest').textContent = fmtC(interest);
  document.getElementById('totalPaid').textContent     = fmtC(totalPaid);

  /* ── Update bar ── */
  const lPct = totalPaid > 0 ? (loan / totalPaid) * 100 : 50;
  const iPct = 100 - lPct;
  document.getElementById('barP').style.width  = lPct.toFixed(1) + '%';
  document.getElementById('barI').style.width  = iPct.toFixed(1) + '%';
  document.getElementById('pctP').textContent  = Math.round(lPct) + '%';
  document.getElementById('pctI').textContent  = Math.round(iPct) + '%';

  /* ── Update down-payment % label ── */
  document.getElementById('dpPct').textContent =
    hp > 0 ? Math.round((dp / hp) * 100) + '%' : '0%';

  /* ── Update donut ── */
  drawDonut(loan, interest);
  document.getElementById('dcVal').textContent  = fmtC(totalPaid);
  document.getElementById('lgLoan').textContent = fmtC(loan);
  document.getElementById('lgInt').textContent  = fmtC(interest);
  document.getElementById('lgPctL').textContent = ' · ' + Math.round(lPct) + '%';
  document.getElementById('lgPctI').textContent = ' · ' + Math.round(iPct) + '%';

  /* ── Build amortization ── */
  buildSchedule(loan, mr, mo, n);
}

/* ── Amortization table ───────────────────────────────────── */
function buildSchedule(loan, mr, mo, n) {
  schedData = [];
  const tbody = document.getElementById('schedBody');
  if (!tbody) return;

  const fragment = document.createDocumentFragment();
  let bal = loan;

  for (let i = 1; i <= n; i++) {
    const ip  = bal * mr;
    const pp  = mo - ip;
    bal = Math.max(0, bal - pp);

    schedData.push({ month: i, payment: mo, principal: pp, interest: ip, balance: bal });

    const tr = document.createElement('tr');
    tr.innerHTML =
      `<td>${i}</td>` +
      `<td class="tc">${fmtD(mo)}</td>` +
      `<td>${fmtD(pp)}</td>` +
      `<td class="tp">${fmtD(ip)}</td>` +
      `<td class="tg">${fmtD(bal)}</td>`;
    fragment.appendChild(tr);
  }

  tbody.innerHTML = '';
  tbody.appendChild(fragment);
}

/* ── Toggle schedule ──────────────────────────────────────── */
function toggleSched() {
  const wrap = document.getElementById('schedWrap');
  const btn  = document.getElementById('toggleBtn');
  const isHidden = wrap.classList.toggle('hidden');
  btn.textContent = isHidden ? 'Show schedule' : 'Hide schedule';
  btn.classList.toggle('active', !isHidden);
}

/* ── CSV download ─────────────────────────────────────────── */
function downloadCSV() {
  const hp = document.getElementById('homePrice').value;
  const dp = document.getElementById('downPayment').value;
  const r  = document.getElementById('rate').value;
  const t  = document.getElementById('term').value;

  const rows = [
    ['Mortgage Amortization Schedule'],
    ['Home Price',    '$' + parseFloat(hp).toLocaleString('en-US')],
    ['Down Payment',  '$' + parseFloat(dp).toLocaleString('en-US')],
    ['Interest Rate', r + '%'],
    ['Term',          t + ' years'],
    [],
    ['Month', 'Payment', 'Principal', 'Interest', 'Balance'],
  ];

  schedData.forEach(({ month, payment, principal, interest, balance }) => {
    rows.push([
      month,
      payment.toFixed(2),
      principal.toFixed(2),
      interest.toFixed(2),
      balance.toFixed(2),
    ]);
  });

  const csv  = rows.map(r => r.join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'mortgage_amortization.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ── Slider ↔ input sync ──────────────────────────────────── */
function wireSlider(inputId, sliderId) {
  const input  = document.getElementById(inputId);
  const slider = document.getElementById(sliderId);
  if (!input || !slider) return;

  input.addEventListener('input', () => {
    slider.value = input.value;
    calc();
  });
  slider.addEventListener('input', () => {
    input.value = slider.value;
    calc();
  });
}

/* ── Init ─────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  wireSlider('homePrice',   'hpSlider');
  wireSlider('downPayment', 'dpSlider');
  wireSlider('rate',        'rateSlider');

  document.getElementById('term').addEventListener('change', calc);

  calc(); // initial render
});
