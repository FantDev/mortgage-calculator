<?php
declare(strict_types=1);

$page_title   = 'Mortgage Calculator';
$page_desc    = 'Estimate your mortgage payments, view a full amortization schedule, and download a CSV — all in one slick, fast tool.';
$canonical    = 'http://yourwebsite.com/mortgagecalculator';   // ← update before deploying
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="<?= htmlspecialchars($page_desc) ?>">
  <title><?= htmlspecialchars($page_title) ?></title>
  <link rel="canonical" href="<?= htmlspecialchars($canonical) ?>">

  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">

  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>

<div class="app">

  <!-- ── Header ─────────────────────────────────────────── -->
  <header class="page-header">
    <div class="logo-mark" aria-hidden="true">
      <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" width="20" height="20">
        <path d="M3 14L7 8L11 11L15 5" stroke="#00d4ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="15" cy="5" r="2" fill="#00d4ff" opacity=".4"/>
      </svg>
    </div>
    <div>
      <h1 class="page-title"><span class="accent">Mortgage</span> Calculator</h1>
      <p class="page-sub">Estimate payments &middot; view amortization &middot; download schedule</p>
    </div>
  </header>

  <!-- ── Loan Inputs ────────────────────────────────────── -->
  <section class="card" aria-label="Loan details">
    <div class="card-header">Loan details</div>
    <div class="field-grid">

      <div class="field">
        <label for="homePrice">Home price ($)</label>
        <input type="number" id="homePrice" value="450000" min="10000" step="1000" aria-label="Home price in dollars">
        <div class="range-wrap">
          <input type="range" id="hpSlider" min="50000" max="2000000" step="5000" value="450000" aria-label="Home price slider">
        </div>
        <div class="slider-hint"><span>$50k</span><span>$2M</span></div>
      </div>

      <div class="field">
        <label for="downPayment">Down payment ($) &mdash; <span id="dpPct" class="amber-text">20%</span></label>
        <input type="number" id="downPayment" value="90000" min="0" step="1000" aria-label="Down payment in dollars">
        <div class="range-wrap">
          <input type="range" id="dpSlider" min="0" max="900000" step="1000" value="90000" aria-label="Down payment slider">
        </div>
        <div class="slider-hint"><span>$0</span><span>of home price</span></div>
      </div>

      <div class="field">
        <label for="rate">Interest rate (%)</label>
        <input type="number" id="rate" value="6.75" min="0.1" max="20" step="0.05" aria-label="Annual interest rate">
        <div class="range-wrap">
          <input type="range" id="rateSlider" min="1" max="15" step="0.05" value="6.75" aria-label="Interest rate slider">
        </div>
        <div class="slider-hint"><span>1%</span><span>15%</span></div>
      </div>

      <div class="field">
        <label for="term">Loan term</label>
        <select id="term" aria-label="Loan term">
          <option value="30">30 years</option>
          <option value="20">20 years</option>
          <option value="15">15 years</option>
          <option value="10">10 years</option>
          <option value="5">5 years</option>
        </select>
      </div>

    </div>
  </section>

  <!-- ── Summary ────────────────────────────────────────── -->
  <div class="summary-grid">

    <!-- Metric cards + bar -->
    <div class="summary-left">
      <div class="metrics">
        <div class="metric m-c">
          <div class="mlabel">Monthly payment</div>
          <div class="mval" id="monthly">&mdash;</div>
          <div class="msub">Principal &amp; interest</div>
        </div>
        <div class="metric m-a">
          <div class="mlabel">Loan amount</div>
          <div class="mval" id="loanAmt">&mdash;</div>
          <div class="msub">After down payment</div>
        </div>
        <div class="metric m-p">
          <div class="mlabel">Total interest</div>
          <div class="mval" id="totalInterest">&mdash;</div>
          <div class="msub">Cost of borrowing</div>
        </div>
        <div class="metric m-g">
          <div class="mlabel">Total paid</div>
          <div class="mval" id="totalPaid">&mdash;</div>
          <div class="msub">Over full term</div>
        </div>
      </div>

      <div class="bar-section">
        <div class="card-header" style="margin-bottom:.5rem">Loan vs total interest</div>
        <div class="bar-track">
          <div class="bar-p" id="barP" style="width:50%"></div>
          <div class="bar-i" id="barI" style="width:50%"></div>
        </div>
        <div class="bar-labels">
          <span class="cyan-text"><span id="pctP">&mdash;</span> loan</span>
          <span class="purple-text"><span id="pctI">&mdash;</span> interest</span>
        </div>
      </div>
    </div>

    <!-- Donut chart -->
    <div class="chart-col" aria-label="Lifetime cost breakdown chart">
      <div class="card-header" style="align-self:flex-start">Lifetime cost breakdown</div>
      <div class="donut-wrap">
        <canvas id="donut" width="160" height="160" aria-label="Donut chart showing loan amount vs total interest"></canvas>
        <div class="donut-center" aria-hidden="true">
          <div class="dc-val" id="dcVal">&mdash;</div>
          <div class="dc-sub">total paid</div>
        </div>
      </div>
      <div class="chart-legend">
        <div class="legend-row">
          <div class="legend-label">
            <div class="legend-dot" style="background:var(--cyan)"></div>
            Loan amount<span class="legend-pct" id="lgPctL"></span>
          </div>
          <div class="legend-val" id="lgLoan">&mdash;</div>
        </div>
        <div class="legend-row">
          <div class="legend-label">
            <div class="legend-dot" style="background:var(--purple)"></div>
            Total interest<span class="legend-pct" id="lgPctI"></span>
          </div>
          <div class="legend-val" id="lgInt">&mdash;</div>
        </div>
      </div>
    </div>

  </div><!-- /.summary-grid -->

  <!-- ── Amortization ───────────────────────────────────── -->
  <section class="card" style="margin-top:1rem" aria-label="Amortization schedule">
    <div class="card-header">Amortization schedule</div>
    <div class="actions">
      <button class="btn" id="toggleBtn" onclick="toggleSched()">Show schedule</button>
      <button class="btn btn-dl" onclick="downloadCSV()">Download CSV</button>
    </div>
    <div id="schedWrap" class="sched-wrap hidden" aria-live="polite">
      <div class="tbl-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Payment</th>
              <th scope="col">Principal</th>
              <th scope="col">Interest</th>
              <th scope="col">Balance</th>
            </tr>
          </thead>
          <tbody id="schedBody"></tbody>
        </table>
      </div>
    </div>
  </section>

  <footer class="page-footer">
    <p>Results are estimates for informational purposes only and do not constitute financial advice.</p>
  </footer>

</div><!-- /.app -->

<script src="assets/js/calculator.js"></script>
</body>
</html>
