/* Marketplace Lending (SAMPLE) — phone-framed prototype.
   Simulated only: no backend, no real accounts, no real money.
   All rates/fees/amounts are SAMPLE placeholders (Brief §7). */
(function () {
  "use strict";

  /* ---------- helpers ---------- */
  var peso = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 });
  function fmt(n) { return peso.format(Math.round(n * 100) / 100); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmtDate(d) { return String(d.getDate()).padStart(2, "0") + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(); }
  function addMonths(m) { return new Date(2026, 11 + m, 6); }
  function calcFlat(principal, months, ratePct, feePct) {
    var interest = principal * (ratePct / 100) * months;
    var fee = principal * (feePct / 100);
    var total = principal + interest + fee;
    return { principal: principal, interest: interest, fee: fee, total: total, monthly: total / months, months: months, ratePct: ratePct, feePct: feePct };
  }

  /* ---------- icons (inline SVG, stroke style — no emojis) ---------- */
  var P = {
    back: '<path d="m15 18-6-6 6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    wallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
    banknote: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
    phone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
    laptop: '<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/>',
    tv: '<path d="m3 7 9-5 9 5"/><path d="M5 7v13h14V7"/><path d="M9 21h6"/>',
    fridge: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M2 12h20" opacity="0"/><path d="M4 10h16M10 6v3M10 14v3"/>',
    washer: '<rect width="16" height="20" x="4" y="2" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M7 5h.01M11 5h2"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    msg: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18h-5"/><path d="M15 8h4l3 5v4a1 1 0 0 1-1 1h-2"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8M8 11h8M8 15h5"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 13h8M8 17h5"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    chevR: '<path d="m9 18 6-6-6-6"/>',
    cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    hand: '<path d="M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4-.6L3 7.3a1 1 0 0 1 1.5-1L8 10"/><path d="m14 10 2 2"/><path d="M20.9 15.5a2 2 0 0 1 0 4H12a2 2 0 0 1-1.8-1.1l-.5-1.1a2 2 0 0 1-.2-1.2l.5-2.5a2 2 0 0 1 1.9-1.6h4.8a2 2 0 0 1 1.4.6l2 2.2a2 2 0 0 1 .8 1.7Z"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    audio: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    wind: '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>',
    oven: '<rect width="18" height="14" x="3" y="5" rx="2"/><path d="M7 5v14M17 9h.01M17 13h.01"/>',
    pot: '<path d="M5 12h14a7 7 0 0 1-7 7 7 7 0 0 1-7-7Z"/><path d="M3 12h18M12 8c0-2.5 0-3.5 2-4.5"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || "") + '" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.info) + "</svg>";
  }

  /* ---------- sample data (Brief §7 — SAMPLE only) ---------- */
  var CASH_PRODUCTS = [
    { id: "salary", name: "Salary Loan", icon: "wallet", desc: "For regularly employed borrowers. Fixed monthly schedule.", min: 5000, max: 50000, step: 1000, months: [3, 6, 9, 12], rate: 2.0, fee: 1.0 },
    { id: "biz", name: "Small Business Loan", icon: "cart", desc: "For sari-sari stores, online sellers and micro-enterprises.", min: 10000, max: 100000, step: 1000, months: [3, 6, 12, 18, 24], rate: 2.5, fee: 1.0 }
  ];
  var ITEMS = [
    { id: "laptop", name: "14-inch Laptop for work & school", cat: "Gadgets", icon: "laptop", price: 35000, spec: "16 GB RAM · 512 GB storage · 1-year store warranty", stock: 6 },
    { id: "phone", name: "Smartphone (128 GB)", cat: "Gadgets", icon: "phone", price: 20000, spec: "6.5-inch display · 128 GB · dual SIM", stock: 14 },
    { id: "fridge", name: "Two-door Refrigerator", cat: "Appliances", icon: "fridge", price: 25000, spec: "9 cu ft · frost-free · inverter motor", stock: 3 },
    { id: "washer", name: "7 kg Washing Machine", cat: "Appliances", icon: "washer", price: 28000, spec: "Top-load · 12 wash cycles", stock: 0 },
    { id: "tv", name: "43-inch Smart TV", cat: "Appliances", icon: "tv", price: 18000, spec: "4K panel · built-in streaming apps", stock: 9 },
    { id: "tablet", name: "10-inch Tablet (Wi-Fi)", cat: "Gadgets", icon: "tv", price: 15000, spec: "10.1-inch display · 128 GB · stylus included", stock: 8 },
    { id: "smartwatch", name: "Smartwatch with GPS", cat: "Gadgets", icon: "clock", price: 8000, spec: "AMOLED screen · heart-rate and sleep tracking", stock: 12 },
    { id: "earbuds", name: "Wireless Earbuds, noise cancelling", cat: "Gadgets", icon: "audio", price: 4500, spec: "Bluetooth 5.3 · 30 hrs with case · splash-proof", stock: 20 },
    { id: "aircon", name: "1.0 HP Split-Type Aircon", cat: "Appliances", icon: "wind", price: 28000, spec: "Inverter · cools up to 15 m² · energy-saving mode", stock: 5 },
    { id: "microwave", name: "Microwave Oven 20L", cat: "Appliances", icon: "oven", price: 6500, spec: "20 L · 700 W · 5 power levels with defrost", stock: 7 },
    { id: "ricecooker", name: "Rice Cooker 1.8L", cat: "Appliances", icon: "pot", price: 3200, spec: "1.8 L · keep-warm up to 12 hrs · non-stick pot", stock: 16 }
  ];
  var ITEM_RATE = 2.5, ITEM_FEE = 1.0, ITEM_MONTHS = [6, 12, 18, 24];
  var LISTINGS = [
    { id: "LC-01", kind: "cash", title: "Salary loan — Makati employee", who: "Borrower J.R., 34, employed 3 yrs", amount: 30000, funded: 18000, months: 12, rate: 2.0, fee: 1.0, risk: "Moderate" },
    { id: "LC-02", kind: "cash", title: "Business loan — sari-sari store restock", who: "Borrower M.S., 41, store owner", amount: 50000, funded: 50000, months: 18, rate: 2.5, fee: 1.0, risk: "Moderate" },
    { id: "LC-03", kind: "cash", title: "Salary loan — Cebu call-center agent", who: "Borrower A.P., 27, employed 1.5 yrs", amount: 15000, funded: 14700, months: 6, rate: 2.0, fee: 1.0, risk: "Low" },
    { id: "LI-01", kind: "item", title: "Fund a laptop installment plan", who: "Item: 14-inch Laptop · ₱35,000", amount: 35000, funded: 21000, months: 12, rate: 2.5, fee: 1.0, risk: "Moderate" },
    { id: "LI-02", kind: "item", title: "Fund a refrigerator installment plan", who: "Item: Two-door Refrigerator · ₱25,000", amount: 25000, funded: 9000, months: 18, rate: 2.5, fee: 1.0, risk: "Moderate" },
    { id: "LI-03", kind: "item", title: "Fund an aircon installment plan", who: "Item: 1.0 HP Split-Type Aircon · ₱28,000", amount: 28000, funded: 7000, months: 12, rate: 2.5, fee: 1.0, risk: "Moderate" },
    { id: "LI-04", kind: "item", title: "Fund a tablet installment plan", who: "Item: 10-inch Tablet · ₱15,000", amount: 15000, funded: 11000, months: 12, rate: 2.5, fee: 1.0, risk: "Low" }
  ];

  /* ---------- state ---------- */
  var S = {
    role: null, route: "welcome", params: {},
    name: "", otpAttempts: 0, otpLocked: false,
    profile: { name: "Maria Dela Cruz", phone: "0917 555 0142", address: "Quezon City", job: "Sales Associate", income: "28000" },
    docRejectedFixed: false, draftSaved: false,
    calc: { product: "salary", amount: 20000, months: 6 },
    itemCalc: { item: "phone", months: 12 },
    apply: { step: 1, type: "Salaried", income: "28000", purpose: "Emergency expenses", account: "GCash · ···0142" },
    offer: "ready", /* ready | expired | accepted | declined */
    itemsPaid: 1, deliveryStage: 2, /* 0..3 */
    payChannel: "GCash", paidRef: null, historyPaid: false,
    catalogCat: "All", listingTab: "cash",
    funded: {}, portfolio: [], withdrawals: [],
    notifRead: false, ticketSent: false, fundDeadEnd: false
  };
  var appEl = document.getElementById("app");
  var tabEl = document.getElementById("tabbar");

  function cashProduct() { return CASH_PRODUCTS.filter(function (p) { return p.id === S.calc.product; })[0]; }
  function itemById(id) { return ITEMS.filter(function (i) { return i.id === id; })[0]; }
  function listingCalc(l) { return calcFlat(l.amount, l.months, l.rate, l.fee); }
  function yieldOn(amount, l) { var c = listingCalc(l); return amount * (c.interest / c.principal); }
  function fundedOf(l) { return Math.min(l.amount, l.funded + (S.funded[l.id] || 0)); }
  function sampleTag(short) { return '<span class="sample-tag">' + icon("alert") + (short ? "Sample demo" : "Sample — not a real offer") + "</span>"; }

  /* ---------- shared fragments ---------- */
  function appbar(title, backRoute, rightHtml) {
    return '<div class="appbar">' +
      (backRoute ? '<button type="button" class="icon-btn" data-nav="' + backRoute + '" aria-label="Go back">' + icon("back") + "</button>" : "") +
      "<h1 data-focus tabindex=\"-1\">" + esc(title) + "</h1>" +
      '<span class="spacer"></span>' + (rightHtml || "") + "</div>";
  }
  function backAppbar(title, backRoute) {
    return '<div class="appbar"><button type="button" class="icon-btn" data-nav="' + backRoute + '" aria-label="Go back">' + icon("back") + "</button><h1 data-focus tabindex=\"-1\">" + esc(title) + "</h1></div>";
  }
  function kvRows(rows) {
    return '<dl class="kv">' + rows.map(function (r) {
      var cls = r[2] ? ' class="' + r[2] + '"' : "";
      return "<div class=\"row\"" + cls + "><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>";
    }).join("") + "</dl>";
  }
  function stepper(step, total, label) {
    var pct = Math.round((step / total) * 100);
    return '<div class="stepper" role="progressbar" aria-valuemin="1" aria-valuemax="' + total + '" aria-valuenow="' + step + '" aria-label="' + esc(label) + '"><span>Step ' + step + " of " + total + '</span><span class="track"><div style="width:' + pct + '%"></div></span></div>';
  }
  function alertBox(kind, html) {
    var ic = kind === "good" ? "check" : kind === "bad" ? "x" : kind === "warn" ? "alert" : "info";
    return '<div class="alert ' + kind + '" role="status">' + icon(ic) + "<p>" + html + "</p></div>";
  }
  function emptyState(title, sub) {
    return '<div class="empty">' + icon("receipt") + "<strong>" + esc(title) + "</strong><span>" + esc(sub) + "</span></div>";
  }
  function scheduleHtml(c, paidCount) {
    var rows = "", paidSoFar = 0;
    for (var i = 0; i < c.months; i++) {
      var amt = i === c.months - 1 ? c.total - paidSoFar : c.monthly;
      paidSoFar += amt;
      var st = i < (paidCount || 0) ? '<span class="pill good"><span class="dot"></span>Paid</span>' : (i === (paidCount || 0) ? '<span class="pill warn"><span class="dot"></span>Due ' + fmtDate(addMonths(i + 1)) + "</span>" : '<span class="pill">Upcoming</span>');
      rows += '<div class="schedule-row"><span>Payment ' + (i + 1) + ' <span class="when">· ' + fmtDate(addMonths(i + 1)) + '</span></span><span class="money">' + fmt(amt) + " " + st + "</span></div>";
    }
    return rows;
  }

  /* ---------- views: welcome & auth ---------- */
  function vWelcome() {
    return '<div class="view">' +
      '<div class="row-between"><span class="brandmark"><span class="mark">M</span> Marketplace Lending</span>' + sampleTag(true) + "</div>" +
      "<h1 data-focus tabindex=\"-1\">Borrow cash or an item.<br>Lend and earn.</h1>" +
      '<p class="lede">One app, two sides. Borrowers apply for a cash loan or an electronics installment plan. Lenders fund verified listings and earn on repayments.</p>' +
      '<div class="role-cards">' +
      '<button type="button" class="role-card" data-nav="register" data-role="borrower">' + icon("banknote") + "<strong>I want to borrow</strong><span>Cash loans and item installment plans — delivered, owned at the end.</span></button>" +
      '<button type="button" class="role-card" data-nav="register" data-role="lender">' + icon("trend") + "<strong>I want to lend</strong><span>Fund cash and item listings from ₱1,000. Track earnings in one portfolio.</span></button>" +
      "</div>" +
      '<div class="spacer"></div>' +
      '<button type="button" class="btn btn-quiet" data-nav="login">I already have an account</button>' +
      alertBox("info", "Prototype demo. Accounts, OTP, verification and money movement are simulated and labeled where they appear. Demo code: <span class=\"kbd-hint\">123456</span>.") +
      "</div>";
  }
  function vRegister() {
    var role = S.role || "borrower";
    return '<div class="view">' + backAppbar(role === "lender" ? "Create lender account" : "Create borrower account", "welcome") +
      '<p class="lede">Step 1 of 3 — your details. This is a demo: nothing is sent or stored on a server.</p>' +
      '<form id="form-register" method="post" action="#" novalidate>' +
      '<div class="field"><label for="f-name">Full name <span aria-hidden="true">*</span></label><input id="f-name" name="name" type="text" autocomplete="name" required value="' + esc(S.profile.name) + '"><p class="error" role="alert">Please enter your full name.</p></div>' +
      '<div class="field"><label for="f-phone">Mobile number <span aria-hidden="true">*</span></label><input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required value="' + esc(S.profile.phone) + '" aria-describedby="phone-hint"><p class="hint" id="phone-hint">We send a one-time code (OTP) to this number. SAMPLE demo — no real SMS.</p><p class="error" role="alert">Please enter your mobile number.</p></div>' +
      '<div class="field"><label for="f-email">Email <span aria-hidden="true">*</span></label><input id="f-email" name="email" type="email" autocomplete="email" autocorrect="off" autocapitalize="none" spellcheck="false" required value="maria@example.com"><p class="error" role="alert">Please enter a valid email.</p></div>' +
      '<div class="field"><label for="f-pass">Password <span aria-hidden="true">*</span></label><input id="f-pass" name="password" type="password" autocomplete="new-password" minlength="8" required aria-describedby="pass-hint"><p class="hint" id="pass-hint">8 or more characters. Demo only — never reuse a real password here.</p><p class="error" role="alert">Use at least 8 characters.</p></div>' +
      '<button type="submit" class="btn btn-primary">Send one-time code</button>' +
      "</form>" +
      alertBox("warn", "SAMPLE: no account is created and no SMS is sent. The demo code on the next screen is <span class=\"kbd-hint\">123456</span>.") +
      "</div>";
  }
  function vOtp() {
    if (S.otpLocked) {
      return '<div class="view">' + backAppbar("Code locked", "register") +
        alertBox("bad", "Too many wrong codes. For safety this demo locks after 3 tries — in production you would wait, then request a new code.") +
        '<div class="spacer"></div><button type="button" class="btn btn-primary" id="otp-resend">Send a new code (demo)</button></div>';
    }
    return '<div class="view">' + backAppbar("Enter one-time code", "register") +
      '<p class="lede">Step 2 of 3. We sent a 6-digit code to <strong>' + esc(S.profile.phone) + '</strong> (simulated).</p>' +
      '<p id="otp-live" aria-live="polite"></p>' +
      '<form id="form-otp" method="post" action="#" novalidate>' +
      '<div class="field"><label for="f-otp">One-time code <span aria-hidden="true">*</span></label>' +
      '<input id="f-otp" class="otp-input" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" autocorrect="off" autocapitalize="none" spellcheck="false" pattern="\\d{6}" maxlength="6" required aria-describedby="otp-hint otp-live">' +
      '<p class="hint" id="otp-hint">Demo hint: type <span class="kbd-hint">123456</span>. Attempts left: <strong id="otp-left">' + (3 - S.otpAttempts) + "</strong></p>" +
      '<p class="error" role="alert">That code does not match. Check the digits and try again.</p></div>' +
      '<button type="submit" class="btn btn-primary">Verify code</button></form>' +
      '<button type="button" class="btn btn-quiet" id="otp-resend-soft">Resend code</button>' +
      "</div>";
  }
  function vProfile() {
    var lender = S.role === "lender";
    return '<div class="view">' + backAppbar(lender ? "Complete your profile" : "Complete your profile", "otp") +
      stepper(1, 1, "Profile") +
      '<p class="lede">Step 3 of 3. ' + (lender ? "Tell us how you earn and fund — this sets your lender limits." : "Your draft saves automatically in this demo, so you can leave and come back.") + '</p>' +
      (S.draftSaved ? alertBox("good", "Draft saved just now (demo, this device only). You can close the app and resume.") : "") +
      '<form id="form-profile" method="post" action="#" novalidate>' +
      '<div class="field"><label for="p-name">Full name as on your ID</label><input id="p-name" name="name" type="text" autocomplete="name" value="' + esc(S.profile.name) + '"></div>' +
      '<div class="field"><label for="p-addr">Home address</label><input id="p-addr" name="address" type="text" autocomplete="street-address" value="' + esc(S.profile.address) + '"></div>' +
      (lender
        ? '<div class="field"><label for="p-source">Main source of funds</label><select id="p-source" name="source"><option>Salary</option><option>Business</option><option>Savings</option><option>OFW remittance</option></select></div><div class="field"><label for="p-amt">Initial amount to lend</label><input id="p-amt" name="amount" type="text" inputmode="numeric" value="₱10,000"></div>'
        : '<div class="field"><label for="p-job">Employment / business</label><input id="p-job" name="job" type="text" value="' + esc(S.profile.job) + '"></div><div class="field"><label for="p-income">Monthly income (₱)</label><input id="p-income" name="income" type="text" inputmode="numeric" value="' + esc(S.profile.income) + '"></div>') +
      '<button type="submit" class="btn btn-primary">Save and continue</button></form>' +
      docChecklist() +
      "</div>";
  }
  function docChecklist() {
    var rows = "";
    function docRow(name, statusKind, statusText, action) {
      return '<div class="doc-row">' + icon("file") + '<div class="grow" style="flex:1"><strong>' + name + '</strong><br><span class="small">' + statusText + '</span></div>' +
        (action || '<span class="pill ' + statusKind + '"><span class="dot"></span>' + statusText + "</span>") + "</div>";
    }
    rows += docRow("Government ID (front)", "good", "Verified · SAMPLE");
    rows += docRow("Selfie with ID (liveness)", "good", "Verified · SAMPLE");
    if (S.docRejectedFixed) rows += docRow("Proof of income", "warn", "Re-uploaded — verifying");
    else rows += docRow("Proof of income", "bad", "Rejected: photo was blurry <button type=\"button\" class=\"btn btn-quiet\" style=\"width:auto;min-height:44px;padding:0 .4rem\" id=\"doc-fix\">" + icon("upload") + " Re-upload clearer photo</button>", "");
    rows += docRow("Proof of address", "warn", "Pending review");
    return '<section aria-label="Document verification status"><h2 class="section-title">Your documents</h2><div class="stack">' + rows + "</div>" +
      '<p class="small">Dead-end shown on purpose: a rejected document can be re-uploaded. Applications with unclear documents pause until this is fixed.</p></section>';
  }
  function vLogin() {
    return '<div class="view">' + backAppbar("Sign in", "welcome") +
      '<form id="form-login" method="post" action="#" novalidate>' +
      '<div class="field"><label for="l-email">Email <span aria-hidden="true">*</span></label><input id="l-email" name="email" type="email" autocomplete="username" required value="maria@example.com"></div>' +
      '<div class="field"><label for="l-pass">Password <span aria-hidden="true">*</span></label><input id="l-pass" name="password" type="password" autocomplete="current-password" required></div>' +
      '<button type="submit" class="btn btn-primary">Sign in</button></form>' +
      '<div class="btn-row two"><button type="button" class="btn btn-secondary" id="fill-borrower">Fill borrower demo</button><button type="button" class="btn btn-secondary" id="fill-lender">Fill lender demo</button></div>' +
      '<button type="button" class="btn btn-quiet" data-nav="register" data-role="borrower">Forgot password? (demo)</button>' +
      '<p class="small">Demo only — no real sign-in happens. Use the fill buttons to jump straight in.</p></div>';
  }

  /* ---------- borrower: home, cash ---------- */
  function vBHome() {
    var c = calcFlat(20000, 6, 2, 1);
    return '<div class="view">' +
      '<div class="row-between"><span class="brandmark"><span class="mark">M</span></span><span class="row-between" style="gap:.4rem">' + sampleTag() + '<button type="button" class="icon-btn" data-nav="notifications" aria-label="Notifications, 2 unread">' + icon("bell") + "</button></span></div>" +
      "<h1 data-focus tabindex=\"-1\">Kumusta, " + esc(S.profile.name.split(" ")[0]) + "</h1>" +
      '<p class="lede">What do you need today?</p>' +
      '<div class="hero"><span class="label">Sample preview · Salary Loan ₱20,000 · 6 months</span><span class="big money">' + fmt(c.monthly) + '<span style="font-size:1rem;font-weight:500"> /month</span></span><p class="sub">Total payable ' + fmt(c.total) + " — you always see the full cost before applying.</p>" +
      '<div class="mini-bars" aria-hidden="true"><span class="paid" style="height:45%"></span><span style="height:55%"></span><span style="height:65%"></span><span style="height:75%"></span><span style="height:88%"></span><span class="last" style="height:100%"></span></div><span class="label">6 equal monthly payments</span></div>' +
      '<div class="tile-grid">' +
      '<button type="button" class="tile" data-nav="products">' + icon("banknote") + "<strong>Cash loan</strong><span>₱5,000–₱100,000 · SAMPLE rates</span></button>" +
      '<button type="button" class="tile" data-nav="catalog">' + icon("phone") + "<strong>Item installment</strong><span>Laptops, phones, appliances</span></button>" +
      '<button type="button" class="tile" data-nav="myloans">' + icon("wallet") + "<strong>My loans</strong><span>Schedule & next payment</span></button>" +
      '<button type="button" class="tile" data-nav="support">' + icon("msg") + "<strong>Help & support</strong><span>Complaints and questions</span></button>" +
      "</div>" +
      '<section aria-label="To do"><h2 class="section-title">2 steps left to finish setup</h2><div class="stack">' +
      '<button type="button" class="list-row" data-nav="profile"><span class="thumb">' + icon("file") + '</span><span class="grow"><span class="title">Proof of income needs a clearer photo</span><span class="meta">Re-upload to keep applications moving</span></span>' + icon("chevR") + "</button>" +
      '<button type="button" class="list-row" data-nav="myloans"><span class="thumb">' + icon("clock") + '</span><span class="grow"><span class="title">Next payment due 06 Jan 2027</span><span class="meta">Laptop plan · ' + fmt(3060.42) + " · SAMPLE</span></span>" + icon("chevR") + "</button>" +
      "</div></section>" +
      "</div>";
  }
  function vProducts() {
    var cards = CASH_PRODUCTS.map(function (p) {
      return '<button type="button" class="list-row" data-product="' + p.id + '"><span class="thumb">' + icon(p.icon) + '</span><span class="grow"><span class="title">' + p.name + '</span><span class="meta">' + p.desc + '</span><span class="meta money">' + fmt(p.min) + " – " + fmt(p.max) + " · SAMPLE " + p.rate.toFixed(2) + "%/mo + " + p.fee.toFixed(2) + "% fee</span></span>" + icon("chevR") + "</button>";
    }).join("");
    return '<div class="view">' + backAppbar("Cash loans", "bhome") + sampleTag() +
      '<p class="lede">Pick a loan, check the full cost, then apply. Nothing is approved automatically.</p>' +
      '<div class="stack">' + cards + "</div>" +
      alertBox("info", "Every preview shows principal, interest, fees and <strong>total payable</strong> before you submit — including on SAMPLE rates.") +
      "</div>";
  }
  function calcBoxHtml(c) {
    return kvRows([
      ["Principal", fmt(c.principal)],
      ["Interest (SAMPLE " + c.ratePct.toFixed(2) + "%/mo × " + c.months + " mo)", fmt(c.interest)],
      ["Fee (SAMPLE " + c.feePct.toFixed(2) + "%)", fmt(c.fee)],
      ["<strong>Total payable</strong>", fmt(c.total), "total"],
      ["Monthly payment", fmt(c.monthly)]
    ]);
  }
  function vProductDetail() {
    var p = cashProduct();
    var c = calcFlat(S.calc.amount, S.calc.months, p.rate, p.fee);
    var monthOpts = p.months.map(function (m) { return '<option value="' + m + '"' + (m === S.calc.months ? " selected" : "") + ">" + m + " months</option>"; }).join("");
    return '<div class="view">' + backAppbar(p.name, "products") + sampleTag() +
      '<p class="lede">' + p.desc + "</p>" +
      '<form id="form-calc" method="post" action="#" novalidate>' +
      '<div class="field"><label for="calc-amount">How much do you need? <span class="money" id="calc-amount-label">' + fmt(S.calc.amount) + '</span></label>' +
      '<input id="calc-amount" name="amount" type="range" min="' + p.min + '" max="' + p.max + '" step="' + p.step + '" value="' + S.calc.amount + '" aria-describedby="calc-range-hint">' +
      '<p class="hint" id="calc-range-hint">Range ' + fmt(p.min) + " to " + fmt(p.max) + ". SAMPLE slider for the demo.</p></div>" +
      '<div class="field"><label for="calc-months">Repayment term</label><select id="calc-months" name="months">' + monthOpts + "</select></div>" +
      "</form>" +
      '<section class="card" aria-label="Cost preview"><h3>Cost preview — estimate only</h3><div id="calc-breakdown">' + calcBoxHtml(c) + "</div></section>" +
      alertBox("warn", "This is an <strong>estimate on SAMPLE rates</strong>, not an offer. Your final offer (if approved) will restate every charge before you accept.") +
      '<div class="spacer"></div><button type="button" class="btn btn-primary" id="calc-apply">Apply for this loan</button></div>';
  }
  function vApply(step) {
    var p = cashProduct(), c = calcFlat(S.calc.amount, S.calc.months, p.rate, p.fee);
    if (step === 2) {
      return '<div class="view">' + backAppbar("Application — bank details", "apply1") + stepper(2, 2, "Application step 2 of 2") +
        '<form id="form-apply2" method="post" action="#" novalidate>' +
        '<div class="field"><label for="a-purpose">What is this loan for?</label><input id="a-purpose" name="purpose" type="text" value="' + esc(S.apply.purpose) + '"></div>' +
        '<div class="field"><label for="a-account">Where should money go if approved?</label><select id="a-account" name="account"><option>GCash · ··0142</option><option>Maya · ··0142</option><option>Bank account · ··8821</option></select><p class="hint">SAMPLE options — real disbursement needs an activated payment partner.</p></div>' +
        '<section class="card" aria-label="Review your application cost"><h3>Review before you submit</h3>' +
        kvRows([[p.name, fmt(c.principal)], ["Term", c.months + " months"], ["Interest (SAMPLE)", fmt(c.interest)], ["Fee (SAMPLE)", fmt(c.fee)], ["<strong>Total payable</strong>", fmt(c.total), "total"], ["Monthly", fmt(c.monthly)]]) + "</section>" +
        '<div class="field"><label class="check-line"><input type="checkbox" id="a-ack" required> <span>I understand the total above is a <strong>SAMPLE estimate</strong>, approval is not guaranteed, and I must accept a final offer before any money is released.</span></label><p class="error" role="alert">Please tick to confirm you read the cost breakdown.</p></div>' +
        '<button type="submit" class="btn btn-primary">Submit application</button></form></div>';
    }
    return '<div class="view">' + backAppbar("Application — your details", "bhome") + stepper(1, 2, "Application step 1 of 2") +
      '<p class="lede">' + p.name + " · " + fmt(S.calc.amount) + " · " + S.calc.months + " months (SAMPLE preview).</p>" +
      '<form id="form-apply1" method="post" action="#" novalidate>' +
      '<fieldset><legend>Work type <span aria-hidden="true">*</span></legend><div class="choice-row">' +
      ["Salaried", "Self-employed", "Business owner"].map(function (t, i) { return '<label class="choice"><input type="radio" name="type" value="' + t + '"' + (i === 0 ? " checked" : "") + "> " + t + "</label>"; }).join("") +
      "</div></fieldset>" +
      '<div class="field"><label for="a-income">Monthly income (₱) <span aria-hidden="true">*</span></label><input id="a-income" name="income" type="text" inputmode="numeric" required value="' + esc(S.apply.income) + '"><p class="error" role="alert">Please enter your monthly income.</p></div>' +
      '<div class="field"><label for="a-amt">Loan amount (₱)</label><input id="a-amt" name="amount" type="text" inputmode="numeric" value="' + fmt(S.calc.amount) + '" aria-describedby="a-note"><p class="hint" id="a-note">From your calculator preview. Final amount is set in your offer.</p></div>' +
      '<button type="submit" class="btn btn-primary">Continue to review</button></form>' +
      '<p class="small">Draft saved automatically (demo). You can leave and resume later.</p></div>';
  }
  function statusTimeline(currentLabel, steps) {
    return '<ol class="timeline">' + steps.map(function (s, i) {
      var done = i < steps.length - 1 || s[1] === "done";
      var isCurrent = s[1] === "current";
      return '<li class="' + (done ? "done" : "") + '"><span class="node">' + (done ? icon("check") : icon("clock")) + '</span><span class="body"><strong>' + esc(s[0]) + '</strong><span>' + esc(s[2] || "") + "</span></span>" + (isCurrent ? '<span class="pill warn" style="margin-left:auto"><span class="dot"></span>Now</span>' : "") + "</li>";
    }).join("") + "</ol>";
  }
  function vTracking() {
    return '<div class="view">' + backAppbar("Application tracking", "bhome") +
      '<div class="card"><div class="row-between"><h3>Salary Loan application</h3><span class="pill warn"><span class="dot"></span>Under review</span></div>' +
      '<p class="small">Ref SAMPLE-2026-0142 · submitted 06 Dec 2026 · ' + fmt(S.calc.amount) + " · " + S.calc.months + " months</p></div>" +
      statusTimeline("Under review", [
        ["Application received", "done", "06 Dec 2026 · complete"],
        ["Documents checking", "current", "Proof of income was re-uploaded"],
        ["Credit & affordability check", "", "We never check your contact list"],
        ["Offer ready for your review", "", "Full schedule + total payable"]
      ]) +
      alertBox("info", "We will never message your contacts, employer or family about this loan. Reminders go only to you, on the channels you chose.") +
      '<button type="button" class="btn btn-secondary" id="track-to-offer">Open the sample offer</button>' +
      '<p class="small">Demo shortcut: in production this step waits for real verification.</p></div>';
  }
  function vOffer() {
    var p = cashProduct(), c = calcFlat(S.calc.amount, S.calc.months, p.rate, p.fee);
    if (S.offer === "expired") {
      return '<div class="view">' + backAppbar("Offer expired", "bhome") +
        alertBox("bad", "This offer expired on <strong>13 Dec 2026</strong>. Nothing was charged and no money was released. This dead-end is shown on purpose.") +
        '<div class="card"><h3>What happened?</h3><p class="small">Offers stay valid for 7 days (SAMPLE rule). After that, rates and amounts must be re-checked before a new offer.</p></div>' +
        '<div class="spacer"></div><button type="button" class="btn btn-primary" data-nav="products">Start a new application</button>' +
        '<button type="button" class="btn btn-quiet" id="offer-reset">Back to the sample offer (demo)</button></div>';
    }
    if (S.offer === "accepted") {
      return '<div class="view">' + backAppbar("Offer accepted", "bhome") +
        '<div class="center">' + '<span class="receipt-badge">' + icon("check") + '</span><h1 data-focus tabindex="-1">Accepted — recorded in the demo</h1><p class="lede">No real agreement or e-signature exists. In production, acceptance is recorded against the exact offer you reviewed.</p></div>' +
        '<div class="card"><h3>What happens next (simulated)</h3><div class="stack"><p class="small">1 · Funds are prepared for disbursement to your chosen account.</p><p class="small">2 · You get the final schedule and first due date.</p><p class="small">3 · Repayment starts on the date in your schedule.</p></div></div>' +
        '<button type="button" class="btn btn-primary" data-nav="myloans">View my loans & schedule</button></div>';
    }
    if (S.offer === "declined") {
      return '<div class="view">' + backAppbar("Offer declined", "bhome") +
        '<div class="center"><h1 data-focus tabindex="-1">No problem — declined</h1><p class="lede">Declining is free and recorded. Your application is closed with nothing owed.</p></div>' +
        '<div class="spacer"></div><button type="button" class="btn btn-primary" data-nav="products">Browse other loans</button></div>';
    }
    return '<div class="view">' + backAppbar("Your offer", "tracking") + sampleTag() +
      '<p class="lede">Approved (simulated). Read every line — accept only if the total works for you.</p>' +
      '<section class="card" aria-label="Offer cost breakdown"><h3>' + p.name + " · " + fmt(S.calc.amount) + '</h3>' + calcBoxHtml(c) + "</section>" +
      '<section class="card" aria-label="Payment schedule summary"><h3>First payments</h3>' + scheduleHtml(c, 0) + "</section>" +
      '<p class="small">Offer valid until 13 Dec 2026 (SAMPLE). Declining costs nothing.</p>' +
      '<button type="button" class="btn btn-primary" id="offer-accept">Accept this offer</button>' +
      '<div class="btn-row"><button type="button" class="btn btn-secondary" id="offer-decline">Decline</button>' +
      '<button type="button" class="btn btn-quiet" id="offer-expire">Demo: what if it expires?</button></div></div>';
  }

  /* ---------- borrower: items ---------- */
  /* Drawn product illustrations (visual moment, built in code — flat shapes in the ledger palette). */
  function itemArt(id) {
    var ink = "#2b1b16", green = "#70161b", mid = "#8f1d22", amber = "#c19a2e", screen = "#f8eed3", pale = "#e3d3ae"; /* red/gold palette (Brief v1.1); var name "green" kept for brevity */
    var inner = "";
    if (id === "phone") {
      inner = '<rect x="95" y="10" width="52" height="130" rx="12" fill="' + green + '"/>' +
        '<rect x="102" y="24" width="38" height="88" rx="4" fill="' + screen + '"/>' +
        '<rect x="109" y="78" width="7" height="20" fill="' + mid + '"/><rect x="119" y="66" width="7" height="32" fill="' + mid + '"/><rect x="129" y="54" width="7" height="44" fill="' + amber + '"/>' +
        '<circle cx="121" cy="126" r="5" fill="none" stroke="' + screen + '" stroke-width="2"/>';
    } else if (id === "fridge") {
      inner = '<rect x="88" y="8" width="66" height="134" rx="8" fill="' + pale + '" stroke="' + ink + '" stroke-width="2"/>' +
        '<path d="M88 58h66" stroke="' + ink + '" stroke-width="2"/>' +
        '<path d="M142 38v14M142 72v24" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="104" cy="82" r="4" fill="' + amber + '"/><circle cx="118" cy="96" r="4" fill="' + mid + '"/>';
    } else if (id === "washer") {
      inner = '<rect x="82" y="14" width="76" height="122" rx="10" fill="#f3e9d2" stroke="' + ink + '" stroke-width="2"/>' +
        '<path d="M82 40h76" stroke="' + ink + '" stroke-width="2"/>' +
        '<circle cx="98" cy="27" r="3" fill="' + mid + '"/><circle cx="112" cy="27" r="3" fill="' + amber + '"/><rect x="128" y="23" width="18" height="8" rx="2" fill="' + screen + '"/>' +
        '<circle cx="120" cy="92" r="31" fill="' + green + '"/><circle cx="120" cy="92" r="21" fill="#d9c491"/><circle cx="120" cy="92" r="12" fill="' + screen + '"/>';
    } else if (id === "tv") {
      inner = '<rect x="26" y="24" width="188" height="104" rx="8" fill="' + green + '"/>' +
        '<rect x="36" y="34" width="168" height="84" rx="4" fill="#7d2226"/>' +
        '<polygon points="108,58 108,94 142,76" fill="#d9a92f"/>' +
        '<path d="M164 56h28M164 70h28M164 84h20" stroke="' + screen + '" stroke-width="4" stroke-linecap="round"/>' +
        '<rect x="112" y="128" width="16" height="8" fill="' + ink + '"/><rect x="88" y="136" width="64" height="5" rx="2" fill="' + ink + '"/>';
    } else if (id === "tablet") {
      inner = '<rect x="34" y="28" width="172" height="98" rx="9" fill="' + green + '"/>' +
        '<rect x="44" y="38" width="152" height="78" rx="4" fill="' + screen + '"/>' +
        '<circle cx="120" cy="48" r="3" fill="' + ink + '"/>' +
        '<rect x="62" y="88" width="16" height="18" fill="' + mid + '"/><rect x="86" y="76" width="16" height="30" fill="' + mid + '"/><rect x="110" y="64" width="16" height="42" fill="' + amber + '"/><rect x="134" y="52" width="16" height="54" fill="' + mid + '"/>' +
        '<path d="M44 100h152" stroke="' + ink + '" stroke-width="2"/>';
    } else if (id === "smartwatch") {
      inner = '<rect x="104" y="6" width="32" height="138" rx="10" fill="#40231d"/>' +
        '<rect x="104" y="34" width="32" height="10" fill="' + mid + '"/><rect x="104" y="106" width="32" height="10" fill="' + mid + '"/>' +
        '<rect x="90" y="50" width="60" height="62" rx="16" fill="' + green + '"/>' +
        '<rect x="98" y="58" width="44" height="46" rx="10" fill="' + screen + '"/>' +
        '<path d="M108 92l8-12 8 8 6-10" stroke="' + mid + '" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<rect x="150" y="70" width="6" height="14" rx="3" fill="' + amber + '"/>';
    } else if (id === "earbuds") {
      inner = '<circle cx="100" cy="46" r="13" fill="' + screen + '" stroke="' + ink + '" stroke-width="2"/>' +
        '<rect x="95" y="54" width="10" height="20" rx="5" fill="' + screen + '" stroke="' + ink + '" stroke-width="2"/>' +
        '<circle cx="140" cy="46" r="13" fill="' + screen + '" stroke="' + ink + '" stroke-width="2"/>' +
        '<rect x="135" y="54" width="10" height="20" rx="5" fill="' + screen + '" stroke="' + ink + '" stroke-width="2"/>' +
        '<rect x="74" y="72" width="92" height="60" rx="18" fill="#f3e9d2" stroke="' + ink + '" stroke-width="2"/>' +
        '<path d="M74 94h92" stroke="' + ink + '" stroke-width="2"/>' +
        '<circle cx="120" cy="112" r="4" fill="' + amber + '"/>';
    } else if (id === "aircon") {
      inner = '<rect x="26" y="30" width="188" height="54" rx="12" fill="#f3e9d2" stroke="' + ink + '" stroke-width="2"/>' +
        '<path d="M42 66h156" stroke="' + mid + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M56 44v10M80 44v10M104 44v10M128 44v10M152 44v10M176 44v10" stroke="' + ink + '" stroke-width="2" stroke-linecap="round"/>' +
        '<circle cx="196" cy="74" r="3" fill="' + amber + '"/>' +
        '<path d="M58 102c10 8 22 8 32 0M104 106c10 8 22 8 32 0M150 102c10 8 22 8 32 0" stroke="' + amber + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<rect x="186" y="98" width="24" height="42" rx="6" fill="' + green + '"/><circle cx="198" cy="110" r="3" fill="' + screen + '"/><path d="M192 122h12M192 130h12" stroke="' + screen + '" stroke-width="2" stroke-linecap="round"/>';
    } else if (id === "microwave") {
      inner = '<rect x="46" y="36" width="148" height="96" rx="9" fill="#f3e9d2" stroke="' + ink + '" stroke-width="2"/>' +
        '<rect x="58" y="48" width="94" height="72" rx="5" fill="' + green + '"/>' +
        '<rect x="66" y="56" width="78" height="56" rx="3" fill="#7d2226"/>' +
        '<rect x="92" y="80" width="26" height="14" rx="3" fill="' + amber + '"/>' +
        '<rect x="160" y="48" width="24" height="72" rx="4" fill="' + pale + '"/>' +
        '<circle cx="172" cy="62" r="3" fill="' + ink + '"/><circle cx="172" cy="78" r="3" fill="' + ink + '"/><circle cx="172" cy="94" r="3" fill="' + mid + '"/>' +
        '<path d="M154 54v60" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>';
    } else if (id === "ricecooker") {
      inner = '<ellipse cx="120" cy="56" rx="50" ry="15" fill="' + green + '"/>' +
        '<circle cx="120" cy="44" r="7" fill="' + amber + '"/>' +
        '<rect x="70" y="58" width="100" height="72" rx="16" fill="#f3e9d2" stroke="' + ink + '" stroke-width="2"/>' +
        '<path d="M70 84c-10 2-14 10-12 18M170 84c10 2 14 10 12 18" stroke="' + ink + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<circle cx="120" cy="104" r="5" fill="' + mid + '"/>' +
        '<path d="M96 92h48" stroke="' + ink + '" stroke-width="2" stroke-linecap="round" opacity=".5"/>' +
        '<rect x="94" y="132" width="52" height="8" rx="4" fill="' + ink + '"/>';
    } else {
      inner = '<rect x="48" y="20" width="144" height="98" rx="8" fill="' + green + '"/>' +
        '<rect x="58" y="30" width="124" height="78" rx="4" fill="' + screen + '"/>' +
        '<rect x="70" y="80" width="14" height="20" fill="' + mid + '"/><rect x="92" y="68" width="14" height="32" fill="' + mid + '"/><rect x="114" y="56" width="14" height="44" fill="' + amber + '"/><rect x="136" y="44" width="14" height="56" fill="' + mid + '"/>' +
        '<path d="M36 126h168l-10 13H46z" fill="#40231d"/>';
    }
    return '<svg viewBox="0 0 240 150" role="img" aria-label="Illustration of item" focusable="false">' + inner + "</svg>";
  }
  function vCatalog() {
    var cats = ["All", "Gadgets", "Appliances"];
    var chips = cats.map(function (c) { return '<button type="button" data-cat="' + c + '" aria-pressed="' + (S.catalogCat === c) + '">' + c + "</button>"; }).join("");
    var list = ITEMS.filter(function (i) { return S.catalogCat === "All" || i.cat === S.catalogCat; }).map(function (i) {
      var c = calcFlat(i.price, 12, ITEM_RATE, ITEM_FEE);
      var foot = i.stock === 0
        ? '<span class="pill bad" style="align-self:flex-start"><span class="dot"></span>Out of stock</span>'
        : '<span class="item-price-row"><span class="per money">from ' + fmt(c.monthly) + '<span class="small"> /mo · 12 mo</span></span><span class="small money">Cash ' + fmt(i.price) + "</span></span>";
      return '<button type="button" class="item-card" data-item="' + i.id + '"><span class="item-art">' + itemArt(i.id) + '</span><span class="item-card-body"><span class="row-between" style="align-items:flex-start"><span class="title">' + esc(i.name) + '</span><span class="pill">' + i.cat + '</span></span><span class="meta">' + esc(i.spec) + "</span>" + foot + "</span></button>";
    }).join("");
    return '<div class="view">' + backAppbar("Item installments", "bhome") + sampleTag() +
      '<p class="lede">Pick an item, get it delivered, pay fixed installments — and it is yours when the term ends.</p>' +
      '<div class="chips" role="group" aria-label="Filter by category">' + chips + "</div>" +
      '<div class="stack">' + list + "</div>" +
      '<p class="small">SAMPLE catalog for the demo. In production, partner merchants supply and deliver items (Brief Q3 default).</p></div>';
  }
  function vItemDetail() {
    var it = itemById(S.itemCalc.item) || ITEMS[0];
    var c = calcFlat(it.price, S.itemCalc.months, ITEM_RATE, ITEM_FEE);
    var monthOpts = ITEM_MONTHS.map(function (m) { return '<option value="' + m + '"' + (m === S.itemCalc.months ? " selected" : "") + ">" + m + " months</option>"; }).join("");
    var out = it.stock === 0;
    return '<div class="view">' + backAppbar("Item details", "catalog") + sampleTag() +
      '<div class="item-card" style="cursor:default"><span class="item-art">' + itemArt(it.id) + '</span><span class="item-card-body"><h1 data-focus tabindex="-1" style="font-size:1.2rem">' + esc(it.name) + '</h1><span class="meta">' + esc(it.spec) + "</span>" +
      (out ? '<span class="pill bad" style="align-self:flex-start"><span class="dot"></span>Out of stock</span>' : '<span class="pill good" style="align-self:flex-start"><span class="dot"></span>Available · ' + it.stock + " in stock (SAMPLE)</span>") + "</span></div>" +
      '<div class="field"><label for="item-months">Installment term</label><select id="item-months">' + monthOpts + "</select></div>" +
      '<section class="card" aria-label="Item cost breakdown"><h3>Cost breakdown — SAMPLE</h3>' +
      kvRows([["Cash price", fmt(it.price)], ["Interest (SAMPLE " + ITEM_RATE.toFixed(2) + "%/mo × " + c.months + " mo)", fmt(c.interest)], ["Fee (SAMPLE " + ITEM_FEE.toFixed(2) + "%)", fmt(c.fee)], ["<strong>Total payable</strong>", fmt(c.total), "total"], ["Monthly payment", fmt(c.monthly)], ["You own it after", c.months + " payments (" + fmtDate(addMonths(c.months)) + ")"]]) + "</section>" +
      alertBox("info", "Pricing model (demo default, Brief Q4): cash price plus interest and fees shown separately. Nothing is hidden in a marked-up price.") +
      (out
        ? alertBox("bad", "This item just ran out of stock (demo dead-end). You cannot apply — pick another item or ask us to notify you.") + '<button type="button" class="btn btn-secondary" data-nav="catalog">Back to catalog</button>'
        : '<button type="button" class="btn btn-primary" id="item-apply">Apply for this item</button>') +
      "</div>";
  }
  function vItemApply() {
    var it = itemById(S.itemCalc.item), c = calcFlat(it.price, S.itemCalc.months, ITEM_RATE, ITEM_FEE);
    return '<div class="view">' + backAppbar("Item application", "itemdetail") + stepper(1, 1, "Item application") +
      '<p class="lede">' + esc(it.name) + " · " + fmt(c.monthly) + "/mo × " + c.months + " months (SAMPLE).</p>" +
      '<form id="form-itemapply" method="post" action="#" novalidate>' +
      '<div class="field"><label for="ia-addr">Delivery address <span aria-hidden="true">*</span></label><input id="ia-addr" name="address" type="text" autocomplete="street-address" required value="123 Sampaloc St, Quezon City"><p class="hint">Simulated delivery — no courier is booked.</p><p class="error" role="alert">Please enter a delivery address.</p></div>' +
      '<div class="field"><label for="ia-when">Preferred delivery window</label><select id="ia-when" name="when"><option>Weekday morning</option><option>Weekday afternoon</option><option>Saturday</option></select></div>' +
      '<section class="card" aria-label="Review item installment cost"><h3>Review the total</h3>' + calcBoxHtml(c) + "</section>" +
      '<div class="field"><label class="check-line"><input type="checkbox" id="ia-ack" required> <span>I understand ownership transfers only after all ' + c.months + " payments, and the total above uses SAMPLE rates.</span></label><p class=\"error\" role=\"alert\">Please confirm ownership terms.</p></div>" +
      '<button type="submit" class="btn btn-primary">Submit item application</button></form></div>';
  }
  function vDelivery() {
    var stages = [
      ["Order confirmed", "Merchant accepted your installment plan (simulated)"],
      ["Item prepared & quality-checked", "Serial number recorded (simulated)"],
      ["Out for delivery", "Courier is on the way to your address"],
      ["Delivered — yours to use", "Keep the receipt; ownership completes at final payment"]
    ];
    var steps = stages.map(function (s, i) { return [s[0], i < S.deliveryStage ? "done" : (i === S.deliveryStage ? "current" : ""), s[1]]; });
    return '<div class="view">' + backAppbar("Delivery tracking", "myloans") + sampleTag() +
      '<div class="card"><div class="row-between"><h3>14-inch Laptop plan</h3><span class="pill warn"><span class="dot"></span>Simulated delivery</span></div><p class="small">Order SAMPLE-9177 · merchant ships after approval</p></div>' +
      statusTimeline("", steps) +
      (S.deliveryStage < 3
        ? '<button type="button" class="btn btn-secondary" id="delivery-next">Demo: advance delivery</button>'
        : alertBox("good", "Delivered (simulated). Start using the item now — you own it outright after the final installment.")) +
      '<button type="button" class="btn btn-primary" data-nav="myloans">View payment schedule</button></div>';
  }
  function vOwnership() {
    return '<div class="view">' + backAppbar("Ownership confirmed", "myloans") +
      '<div class="center"><span class="receipt-badge">' + icon("check") + '</span><h1 data-focus tabindex="-1">This item is fully yours</h1><p class="lede">Final installment received (simulated). Ownership of the 14-inch Laptop has transferred to you — no more payments for this plan.</p></div>' +
      '<div class="card">' + kvRows([["Item", "14-inch Laptop"], ["Total paid (SAMPLE)", fmt(calcFlat(35000, 12, ITEM_RATE, ITEM_FEE).total)], ["Ownership date", fmtDate(addMonths(12))], ["Receipt ref", "SAMPLE-OWN-3310"]]) + "</div>" +
      '<button type="button" class="btn btn-primary" data-nav="bhome">Done</button></div>';
  }

  /* ---------- borrower: loans, pay, history ---------- */
  function vMyLoans() {
    var cashC = calcFlat(20000, 6, 2, 1);
    var itemC = calcFlat(35000, 12, ITEM_RATE, ITEM_FEE);
    var itemPaidAmt = itemC.monthly * S.itemsPaid;
    return '<div class="view">' + backAppbar("My loans", "bhome") +
      '<div class="stack">' +
      '<section class="card" aria-label="Salary loan"><div class="row-between"><h3>Salary Loan</h3><span class="pill good"><span class="dot"></span>Active</span></div>' +
      '<p class="small money">Next: ' + fmt(cashC.monthly) + " due 06 Jan 2027 · " + fmt(cashC.total - cashC.monthly) + " remaining (SAMPLE)</p>" +
      '<div class="progress" role="progressbar" aria-valuenow="1" aria-valuemin="0" aria-valuemax="6" aria-label="1 of 6 payments made"><div style="width:16%"></div></div><div class="progress-meta"><span>1 of 6 paid</span><span>' + fmt(cashC.monthly) + " paid</span></div>" +
      '<button type="button" class="btn btn-secondary" data-nav="schedule" style="margin-top:.7rem">View schedule</button></section>' +
      '<section class="card" aria-label="Laptop installment plan"><div class="row-between"><h3>Laptop installment</h3><span class="pill warn"><span class="dot"></span>Delivered</span></div>' +
      '<p class="small money">Next: ' + fmt(itemC.monthly) + " due 06 Jan 2027 · owns it after payment 12 (SAMPLE)</p>" +
      '<div class="progress" role="progressbar" aria-valuenow="' + S.itemsPaid + '" aria-valuemin="0" aria-valuemax="12" aria-label="' + S.itemsPaid + ' of 12 payments made"><div style="width:' + Math.round((S.itemsPaid / 12) * 100) + '%"></div></div><div class="progress-meta"><span>' + S.itemsPaid + ' of 12 paid</span><span>' + fmt(itemPaidAmt) + " paid</span></div>" +
      '<div class="btn-row two" style="margin-top:.7rem"><button type="button" class="btn btn-secondary" data-nav="schedule">Schedule</button><button type="button" class="btn btn-secondary" data-nav="delivery">Delivery</button></div></section>' +
      "</div>" +
      '<button type="button" class="btn btn-primary" data-nav="pay">Make a payment</button></div>';
  }
  function vSchedule() {
    var cashC = calcFlat(20000, 6, 2, 1);
    return '<div class="view">' + backAppbar("Payment schedule", "myloans") + sampleTag() +
      '<section class="card" aria-label="Salary loan schedule"><h3>Salary Loan — ' + fmt(cashC.monthly) + "/mo</h3>" + scheduleHtml(cashC, 1) + "</section>" +
      '<p class="small">Late-payment charges (if any) are always shown here before they apply. SAMPLE demo — production policy needs counsel + accountant sign-off.</p>' +
      '<button type="button" class="btn btn-primary" data-nav="pay">Pay next installment</button></div>';
  }
  function vPay() {
    var cashC = calcFlat(20000, 6, 2, 1);
    var channels = ["GCash", "Maya", "Bank transfer"].map(function (ch) {
      return '<label class="choice"><input type="radio" name="channel" value="' + ch + '"' + (S.payChannel === ch ? " checked" : "") + "> " + ch + '<span class="small">· simulated</span></label>';
    }).join("");
    return '<div class="view">' + backAppbar("Make a payment", "myloans") + sampleTag() +
      '<div class="hero"><span class="label">Salary Loan · next installment</span><span class="big money">' + fmt(cashC.monthly) + '</span><p class="sub">Due 06 Jan 2027 (SAMPLE)</p></div>' +
      '<form id="form-pay" method="post" action="#" novalidate>' +
      '<fieldset><legend>Pay with (simulated)</legend><div class="stack">' + channels + "</div></fieldset>" +
      alertBox("warn", "<strong>A payment screenshot is never proof of payment.</strong> Only a verified provider result — or authorized manual verification — marks a payment successful.") +
      '<div id="pay-live" aria-live="polite"></div>' +
      '<button type="submit" class="btn btn-primary">Pay ' + fmt(cashC.monthly) + " (simulated)</button></form>" +
      '<button type="button" class="btn btn-quiet" id="pay-all-demo">Demo shortcut: settle the laptop plan in full</button></div>';
  }
  function vReceipt() {
    var cashC = calcFlat(20000, 6, 2, 1);
    return '<div class="view">' + backAppbar("Payment receipt", "myloans") +
      '<div class="center"><span class="receipt-badge">' + icon("check") + '</span><h1 data-focus tabindex="-1">Payment recorded</h1><p class="lede">Simulated verified result — in production this comes from the payment provider, never from a screenshot.</p></div>' +
      '<div class="card">' + kvRows([["Amount", fmt(cashC.monthly)], ["Channel (simulated)", esc(S.payChannel)], ["Reference", esc(S.paidRef || "SAMPLE-PAY-1042")], ["Date", fmtDate(new Date(2026, 11, 6))], ["Loan", "Salary Loan"], ["New balance (SAMPLE)", fmt(cashC.total - cashC.monthly * 2)]]) + "</div>" +
      '<button type="button" class="btn btn-primary" data-nav="history">View payment history</button></div>';
  }
  function vHistory() {
    var cashC = calcFlat(20000, 6, 2, 1);
    var rows = "";
    if (S.historyPaid) rows += '<div class="schedule-row"><span>06 Dec 2026 · Salary Loan <span class="when">· ' + esc(S.payChannel) + " (simulated)</span></span><span class=\"money\">" + fmt(cashC.monthly) + ' <span class="pill good"><span class="dot"></span>Paid</span></span></div>';
    rows += '<div class="schedule-row"><span>06 Nov 2026 · Salary Loan <span class="when">· provider-verified (simulated)</span></span><span class="money">' + fmt(cashC.monthly) + ' <span class="pill good"><span class="dot"></span>Paid</span></span></div>';
    rows += '<div class="schedule-row"><span>06 Oct 2026 · Laptop plan <span class="when">· provider-verified (simulated)</span></span><span class="money">' + fmt(calcFlat(35000, 12, ITEM_RATE, ITEM_FEE).monthly) + ' <span class="pill good"><span class="dot"></span>Paid</span></span></div>';
    return '<div class="view">' + backAppbar("Payment history", "myloans") +
      '<section class="card" aria-label="All payments">' + rows + "</section>" +
      '<p class="small">Only verified payments appear here. A screenshot you uploaded never counts as proof.</p></div>';
  }

  /* ---------- lender: dashboard, listings, portfolio ---------- */
  function portfolioTotals() {
    var principal = 0, expected = 0;
    S.portfolio.forEach(function (p) { principal += p.amount; expected += p.expected; });
    return { principal: principal, expected: expected, count: S.portfolio.length };
  }
  function vLHome() {
    var t = portfolioTotals();
    var settled = t.principal ? fmt(t.principal) : fmt(0);
    return '<div class="view">' +
      '<div class="row-between"><span class="brandmark"><span class="mark">M</span></span><span class="row-between" style="gap:.4rem">' + sampleTag() + '<button type="button" class="icon-btn" data-nav="notifications" aria-label="Notifications">' + icon("bell") + "</button></span></div>" +
      "<h1 data-focus tabindex=\"-1\">Kumusta, lender</h1>" +
      '<div class="hero"><span class="label">Total funded (SAMPLE demo portfolio)</span><span class="big money">' + settled + '</span><p class="sub">' + t.count + " active funding(s)" + (t.count ? " · expected interest " + fmt(t.expected) + " (SAMPLE)" : " · browse listings to fund your first loan") + "</p></div>" +
      '<div class="tile-grid">' +
      '<button type="button" class="tile" data-nav="listings">' + icon("list") + "<strong>Browse listings</strong><span>Cash requests + item plans</span></button>" +
      '<button type="button" class="tile" data-nav="portfolio">' + icon("trend") + "<strong>Portfolio</strong><span>Earnings & repayments</span></button>" +
      '<button type="button" class="tile" data-nav="withdraw">' + icon("wallet") + "<strong>Withdraw</strong><span>Simulated payout</span></button>" +
      '<button type="button" class="tile" data-nav="support">' + icon("msg") + "<strong>Help & support</strong><span>Questions & complaints</span></button>" +
      "</div>" +
      alertBox("warn", "Returns are <strong>SAMPLE estimates</strong>. Funding a loan is not a deposit — borrowers can repay late or not at all. Read each listing's risk label before funding.") +
      "</div>";
  }
  function vListings() {
    var tabs = [["cash", "Cash loans"], ["item", "Item plans"]].map(function (t) {
      return '<button type="button" data-ltab="' + t[0] + '" aria-selected="' + (S.listingTab === t[0]) + '">' + t[1] + "</button>";
    }).join("");
    var cards = LISTINGS.filter(function (l) { return l.kind === S.listingTab; }).map(function (l) {
      var f = fundedOf(l), pct = Math.round((f / l.amount) * 100), full = f >= l.amount;
      var c = listingCalc(l);
      return '<button type="button" class="list-row" data-listing="' + l.id + '" style="align-items:flex-start"><span class="thumb">' + icon(l.kind === "item" ? "laptop" : "banknote") + '</span><span class="grow"><span class="title">' + esc(l.title) + '</span><span class="meta">' + esc(l.who) + '</span><span class="meta money">' + fmt(l.amount) + " · " + l.months + " months · SAMPLE yield " + fmt(c.interest) + " total interest</span>" +
        '<span class="progress" style="display:block;margin-top:.45rem" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + pct + '% funded"><span style="display:block;height:100%;width:' + pct + '%;background:var(--anchor);border-radius:99px"></span></span>' +
        '<span class="meta money">' + pct + "% funded · " + fmt(l.amount - f) + " left · Risk: " + l.risk + "</span></span>" +
        (full ? '<span class="pill good"><span class="dot"></span>Fully funded</span>' : icon("chevR")) + "</button>";
    }).join("");
    return '<div class="view">' + backAppbar("Open listings", "lhome") + sampleTag() +
      '<div class="tabs" role="tablist" aria-label="Listing type">' + tabs + "</div>" +
      '<div class="stack">' + cards + "</div>" +
      '<p class="small">Fund from ₱1,000 (SAMPLE minimum). You choose the amount — partial funding is allowed.</p></div>';
  }
  function listingById(id) { return LISTINGS.filter(function (l) { return l.id === id; })[0]; }
  function vListingDetail() {
    var l = listingById(S.params.listing || "LC-01");
    var c = listingCalc(l), f = fundedOf(l), left = l.amount - f, full = left <= 0;
    var estReturn = yieldOn(Math.min(10000, left || 10000), l);
    return '<div class="view">' + backAppbar("Listing detail", "listings") + sampleTag() +
      '<div class="card"><div class="row-between"><h3>' + esc(l.title) + '</h3><span class="pill warn"><span class="dot"></span>Risk: ' + l.risk + "</span></div>" +
      '<p class="small">' + esc(l.who) + "</p>" +
      '<div class="progress" role="progressbar" aria-valuenow="' + Math.round((f / l.amount) * 100) + '" aria-valuemin="0" aria-valuemax="100" aria-label="Funding progress"><div style="width:' + Math.round((f / l.amount) * 100) + '%"></div></div>' +
      '<div class="progress-meta"><span>' + fmt(f) + " funded</span><span>" + fmt(left) + " left</span></div></div>" +
      '<section class="card" aria-label="Listing terms (SAMPLE)"><h3>Terms (SAMPLE)</h3>' +
      kvRows([["Amount sought", fmt(l.amount)], ["Term", l.months + " months"], ["Borrower rate (SAMPLE)", l.rate.toFixed(2) + "%/mo flat"], ["Total interest if fully repaid (SAMPLE)", fmt(c.interest)], ["Your ₱10,000 could earn (SAMPLE)", fmt(estReturn)]]) + "</section>" +
      alertBox("warn", "SAMPLE estimate only. Repayment depends on the borrower paying on time — funding is not insured by the platform.") +
      (full
        ? alertBox("good", "This listing is fully funded. You can browse similar listings instead.") + '<button type="button" class="btn btn-primary" data-nav="listings">Browse listings</button>'
        : '<button type="button" class="btn btn-primary" id="to-fund">Fund this listing</button>') +
      "</div>";
  }
  function vFund() {
    var l = listingById(S.params.listing || "LC-01");
    var left = l.amount - fundedOf(l);
    var defAmt = Math.min(10000, left);
    return '<div class="view">' + backAppbar("Fund listing", "listingdetail") + sampleTag() +
      '<p class="lede">' + esc(l.title) + " · " + fmt(left) + " still needed.</p>" +
      '<div id="fund-live" aria-live="polite"></div>' +
      '<form id="form-fund" method="post" action="#" novalidate>' +
      '<div class="field"><label for="fund-amount">Amount to fund (₱) <span aria-hidden="true">*</span></label><input id="fund-amount" name="amount" type="text" inputmode="numeric" required value="' + defAmt + '" aria-describedby="fund-hint"><p class="hint" id="fund-hint">SAMPLE minimum ₱1,000. Maximum available: ' + fmt(left) + '.</p><p class="error" role="alert">Enter an amount between ₱1,000 and ' + fmt(left) + ".</p></div>" +
      '<section class="card" aria-label="Funding summary"><h3>Before you confirm</h3><div id="fund-summary">' +
      kvRows([["Expected interest (SAMPLE)", fmt(yieldOn(defAmt, l))], ["Term", l.months + " months"], ["Risk label", l.risk]]) + "</div></section>" +
      '<div class="field"><label class="check-line"><input type="checkbox" id="fund-ack" required> <span>I understand this is a <strong>SAMPLE demo</strong> — no money moves — and in production my capital is at risk if the borrower does not repay.</span></label><p class="error" role="alert">Please confirm you understand the risk.</p></div>' +
      '<button type="submit" class="btn btn-primary">Confirm funding (simulated)</button></form>' +
      '<p class="small">Demo dead-end: try funding more than ' + fmt(left) + " to see the fully-funded message.</p></div>";
  }
  function vFundSuccess() {
    var l = listingById(S.params.listing || "LC-01");
    return '<div class="view">' + backAppbar("Funding recorded", "listings") +
      '<div class="center"><span class="receipt-badge">' + icon("check") + '</span><h1 data-focus tabindex="-1">Funding recorded (simulated)</h1><p class="lede">No money moved. In production, funds move through a verified provider and you get a receipt.</p></div>' +
      '<div class="card">' + kvRows([[esc(l.title), fmt(S.params.amount || 0)], ["Expected interest (SAMPLE)", fmt(S.params.expected || 0)], ["Term", l.months + " months"], ["Status", "In portfolio"]]) + "</div>" +
      '<button type="button" class="btn btn-primary" data-nav="portfolio">View portfolio</button></div>';
  }
  function vPortfolio() {
    var t = portfolioTotals();
    var body;
    if (!S.portfolio.length) {
      body = emptyState("No fundings yet", "Your funded loans and repayments will appear here. Browse listings to make your first funding (simulated).");
    } else {
      body = S.portfolio.map(function (p) {
        return '<div class="card"><div class="row-between"><h3>' + esc(p.title) + '</h3><span class="pill good"><span class="dot"></span>Earning</span></div>' +
          kvRows([["Funded", fmt(p.amount)], ["Expected interest (SAMPLE)", fmt(p.expected)], ["Repayments received (simulated)", fmt(p.received || 0)]]) + "</div>";
      }).join("");
    }
    return '<div class="view">' + backAppbar("Portfolio & earnings", "lhome") + sampleTag() +
      '<div class="hero"><span class="label">Expected interest so far (SAMPLE)</span><span class="big money">' + fmt(t.expected) + '</span><p class="sub">' + fmt(t.principal) + " funded across " + t.count + " listing(s)</p></div>" +
      '<div class="stack">' + body + "</div>" +
      (S.portfolio.length ? '<button type="button" class="btn btn-primary" data-nav="withdraw">Withdraw earnings (simulated)</button>' : '<button type="button" class="btn btn-primary" data-nav="listings">Browse listings</button>') +
      "</div>";
  }
  function vWithdraw() {
    var t = portfolioTotals();
    var avail = Math.max(0, t.expected * 0.2);
    return '<div class="view">' + backAppbar("Withdraw", "portfolio") + sampleTag() +
      '<div class="hero"><span class="label">Available to withdraw (simulated)</span><span class="big money">' + fmt(avail) + '</span><p class="sub">From repayments received so far (SAMPLE).</p></div>' +
      '<form id="form-withdraw" method="post" action="#" novalidate>' +
      '<div class="field"><label for="w-amt">Amount (₱) <span aria-hidden="true">*</span></label><input id="w-amt" name="amount" type="text" inputmode="numeric" required value="' + Math.round(avail) + '"><p class="error" role="alert">Enter an amount up to ' + fmt(avail) + ".</p></div>" +
      '<div class="field"><label for="w-dest">Send to</label><select id="w-dest" name="dest"><option>GCash · ··0142</option><option>Bank account · ··8821</option></select></div>' +
      '<button type="submit" class="btn btn-primary">Withdraw (simulated)</button></form>' +
      '<p class="small">In production, payouts require account verification and a verified provider payout — never a screenshot.</p></div>';
  }

  /* ---------- shared: notifications & support ---------- */
  function vNotifications() {
    var items = S.role === "lender" ? [
      ["New listing matches your criteria", "Item plan: refrigerator funding — ₱25,000 sought (SAMPLE).", "2h ago"],
      ["Repayment received (simulated)", "₱2,500 principal + interest credited — demo only.", "1d ago"]
    ] : [
      ["Your documents are being checked", "Proof of income was re-uploaded. We will message only you.", "1h ago"],
      ["Payment reminder (SAMPLE)", "Laptop plan payment due 06 Jan 2027 — ₱3,060.42.", "3h ago"],
      ["Offer ready to review", "Salary Loan offer is waiting. It expires 13 Dec 2026 (SAMPLE).", "1d ago"]
    ];
    var list = items.map(function (n) {
      return '<div class="card"><div class="row-between"><strong>' + esc(n[0]) + '</strong><span class="small">' + n[2] + '</span></div><p class="small">' + esc(n[1]) + "</p></div>";
    }).join("");
    return '<div class="view">' + backAppbar("Notifications", S.role === "lender" ? "lhome" : "bhome") +
      '<div class="stack">' + list + "</div>" +
      '<button type="button" class="btn btn-secondary" id="notif-read">Mark all as read</button>' +
      '<p class="small">Support hours and channels are set by policy (D-12 in the production docs). Reminders are shown at most once per session by design.</p></div>';
  }
  function vSupport() {
    var topics = ["My application", "A payment", "An item order", "My funding (lenders)", "Complaint about collection", "Something else"];
    var opts = topics.map(function (t, i) { return '<label class="choice"><input type="radio" name="topic" value="' + t + '"' + (i === 0 ? " checked" : "") + "> " + t + "</label>"; }).join("");
    var sent = S.ticketSent ? alertBox("good", "Ticket <strong>SAMPLE-TKT-2041</strong> sent (simulated). Reference only — no real support queue exists in this demo. We reply within our published hours.") : "";
    return '<div class="view">' + backAppbar("Help & support", S.role === "lender" ? "lhome" : "bhome") + sent +
      '<form id="form-support" method="post" action="#" novalidate>' +
      '<fieldset><legend>What is this about?</legend><div class="stack">' + opts + "</div></fieldset>" +
      '<div class="field"><label for="s-msg">Message <span aria-hidden="true">*</span></label><textarea id="s-msg" name="message" required placeholder="Tell us what happened, in your own words."></textarea><p class="error" role="alert">Please write a short message.</p></div>' +
      '<button type="submit" class="btn btn-primary">Send ticket (simulated)</button></form>' +
      '<section class="card" aria-label="How we collect fairly"><h3>How we collect — fairly</h3><p class="small">We never shame borrowers, never post loan details online, and never contact your family, employer or contacts about a loan. If any collector does that, report it here — it is a serious violation.</p></section></div>';
  }

  /* ---------- router & tabbar ---------- */
  var VIEWS = {
    welcome: vWelcome, register: vRegister, otp: vOtp, profile: vProfile, login: vLogin,
    bhome: vBHome, products: vProducts, productdetail: vProductDetail,
    apply1: function () { return vApply(1); }, apply2: function () { return vApply(2); },
    tracking: vTracking, offer: vOffer, catalog: vCatalog, itemdetail: vItemDetail,
    itemapply: vItemApply, delivery: vDelivery, ownership: vOwnership,
    myloans: vMyLoans, schedule: vSchedule, pay: vPay, receipt: vReceipt, history: vHistory,
    lhome: vLHome, listings: vListings, listingdetail: vListingDetail, fund: vFund,
    fundsuccess: vFundSuccess, portfolio: vPortfolio, withdraw: vWithdraw,
    notifications: vNotifications, support: vSupport
  };
  var TABKEY = {};
  ["bhome", "products", "productdetail", "apply1", "apply2", "tracking", "offer"].forEach(function (r) { TABKEY[r] = "loans"; });
  ["catalog", "itemdetail", "itemapply", "delivery", "ownership"].forEach(function (r) { TABKEY[r] = "items"; });
  ["myloans", "schedule", "pay", "receipt", "history"].forEach(function (r) { TABKEY[r] = "loans"; });
  TABKEY.notifications = "alerts"; TABKEY.support = "support";
  ["listingdetail", "fund", "fundsuccess"].forEach(function (r) { TABKEY[r] = "listings"; });
  ["portfolio", "withdraw"].forEach(function (r) { TABKEY[r] = "portfolio"; });
  TABKEY.listings = "listings"; TABKEY.lhome = "home"; TABKEY.bhome = "home";

  function renderTabs() {
    var tabs;
    if (S.role === "lender") {
      tabs = [["home", "Home", "home", "lhome"], ["listings", "Listings", "list", "listings"], ["portfolio", "Portfolio", "trend", "portfolio"], ["alerts", "Alerts", "bell", "notifications"]];
    } else if (S.role === "borrower") {
      tabs = [["home", "Home", "home", "bhome"], ["loans", "Loans", "wallet", "myloans"], ["items", "Items", "phone", "catalog"], ["alerts", "Alerts", "bell", "notifications"], ["support", "Support", "msg", "support"]];
    } else { tabEl.hidden = true; tabEl.innerHTML = ""; return; }
    tabEl.hidden = false;
    var current = TABKEY[S.route] || "home";
    tabEl.innerHTML = tabs.map(function (t) {
      var dot = t[0] === "alerts" && !S.notifRead ? ' class="badge-dot"' : "";
      var ic = '<span style="position:relative;display:inline-flex"' + dot + ">" + icon(t[2]) + "</span>";
      return '<button type="button" data-nav="' + t[3] + '"' + (current === t[0] ? ' aria-current="page"' : "") + ">" + ic + "<span>" + t[1] + "</span></button>";
    }).join("");
  }
  function go(route, params) {
    S.route = route;
    if (params) S.params = params;
    var fn = VIEWS[route] || vWelcome;
    appEl.innerHTML = fn();
    appEl.scrollTop = 0;
    renderTabs();
    bindView(route);
    var h = appEl.querySelector("[data-focus]");
    if (h) h.focus({ preventScroll: true });
  }

  /* ---------- validation helpers ---------- */
  function markError(input, bad) {
    var field = input.closest(".field");
    if (field) field.setAttribute("data-error", bad ? "true" : "false");
    input.setAttribute("aria-invalid", bad ? "true" : "false");
    return !bad;
  }
  function req(input) { return markError(input, !String(input.value || "").trim()); }
  function numVal(el) { return parseFloat(String(el.value).replace(/[^0-9.]/g, "")) || 0; }

  /* ---------- per-view bindings ---------- */
  function bindView(route) {
    if (route === "otp") {
      var form = document.getElementById("form-otp");
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var input = document.getElementById("f-otp");
        if (input.value.trim() === "123456") { S.otpAttempts = 0; go("profile"); return; }
        S.otpAttempts++;
        markError(input, true);
        var left = document.getElementById("otp-left");
        if (left) left.textContent = String(3 - S.otpAttempts);
        var live = document.getElementById("otp-live");
        if (live) live.textContent = "Wrong code. " + (3 - S.otpAttempts) + " attempts left.";
        if (S.otpAttempts >= 3) { S.otpLocked = true; go("otp"); }
        input.select();
      });
      var resend = document.getElementById("otp-resend-soft");
      if (resend) resend.addEventListener("click", function () { S.otpAttempts = 0; go("otp"); });
      var lockedBtn = document.getElementById("otp-resend");
      if (lockedBtn) lockedBtn.addEventListener("click", function () { S.otpLocked = false; S.otpAttempts = 0; go("otp"); });
    }
    if (route === "register") {
      document.getElementById("form-register").addEventListener("submit", function (e) {
        e.preventDefault();
        var ok = true;
        ["f-name", "f-phone", "f-email", "f-pass"].forEach(function (id) { ok = req(document.getElementById(id)) && ok; });
        var pass = document.getElementById("f-pass");
        if (pass.value.length < 8) { markError(pass, true); ok = false; }
        if (!ok) { var first = document.querySelector('[data-error="true"] input'); if (first) first.focus(); return; }
        S.profile.name = document.getElementById("f-name").value;
        S.profile.phone = document.getElementById("f-phone").value;
        go("otp");
      });
    }
    if (route === "login") {
      document.getElementById("form-login").addEventListener("submit", function (e) {
        e.preventDefault();
        var ok = true;
        ["l-email", "l-pass"].forEach(function (id) { ok = req(document.getElementById(id)) && ok; });
        if (!ok) return;
        S.role = S.role || "borrower"; go(S.role === "lender" ? "lhome" : "bhome");
      });
      document.getElementById("fill-borrower").addEventListener("click", function () {
        S.role = "borrower"; document.getElementById("l-pass").value = "BorrowerDemo"; go("bhome");
      });
      document.getElementById("fill-lender").addEventListener("click", function () {
        S.role = "lender"; document.getElementById("l-pass").value = "LenderDemo"; go("lhome");
      });
    }
    if (route === "profile") {
      ["p-name", "p-addr", "p-job", "p-income", "p-source", "p-amt"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.addEventListener("input", function () { if (!S.draftSaved) { S.draftSaved = true; go("profile"); } });
      });
      document.getElementById("form-profile").addEventListener("submit", function (e) {
        e.preventDefault();
        S.profile.name = document.getElementById("p-name").value || S.profile.name;
        go(S.role === "lender" ? "lhome" : "bhome");
      });
      var fix = document.getElementById("doc-fix");
      if (fix) fix.addEventListener("click", function () { S.docRejectedFixed = true; go("profile"); });
      return;
    }
    if (route === "productdetail") {
      var range = document.getElementById("calc-amount"), sel = document.getElementById("calc-months");
      function upd() {
        S.calc.amount = parseInt(range.value, 10); S.calc.months = parseInt(sel.value, 10);
        var p = cashProduct();
        document.getElementById("calc-amount-label").textContent = fmt(S.calc.amount);
        document.getElementById("calc-breakdown").innerHTML = calcBoxHtml(calcFlat(S.calc.amount, S.calc.months, p.rate, p.fee));
      }
      range.addEventListener("input", upd); sel.addEventListener("change", upd);
      document.getElementById("calc-apply").addEventListener("click", function () { go("apply1"); });
    }
    if (route === "apply1") {
      document.getElementById("form-apply1").addEventListener("submit", function (e) {
        e.preventDefault();
        if (!req(document.getElementById("a-income"))) { document.getElementById("a-income").focus(); return; }
        var t = document.querySelector('input[name="type"]:checked');
        if (t) S.apply.type = t.value;
        S.apply.income = document.getElementById("a-income").value;
        go("apply2");
      });
    }
    if (route === "apply2") {
      document.getElementById("form-apply2").addEventListener("submit", function (e) {
        e.preventDefault();
        var ack = document.getElementById("a-ack");
        if (!ack.checked) { markError(ack, true); ack.focus(); return; }
        S.offer = "ready"; go("tracking");
      });
    }
    if (route === "tracking") {
      document.getElementById("track-to-offer").addEventListener("click", function () { go("offer"); });
    }
    if (route === "offer") {
      var acc = document.getElementById("offer-accept"), dec = document.getElementById("offer-decline"), exp = document.getElementById("offer-expire"), rst = document.getElementById("offer-reset");
      if (acc) acc.addEventListener("click", function () { S.offer = "accepted"; go("offer"); });
      if (dec) dec.addEventListener("click", function () { S.offer = "declined"; go("offer"); });
      if (exp) exp.addEventListener("click", function () { S.offer = "expired"; go("offer"); });
      if (rst) rst.addEventListener("click", function () { S.offer = "ready"; go("offer"); });
    }
    if (route === "itemdetail") {
      document.getElementById("item-months").addEventListener("change", function (e) { S.itemCalc.months = parseInt(e.target.value, 10); go("itemdetail", S.params); });
      var b = document.getElementById("item-apply");
      if (b) b.addEventListener("click", function () { go("itemapply"); });
    }
    if (route === "itemapply") {
      document.getElementById("form-itemapply").addEventListener("submit", function (e) {
        e.preventDefault();
        var ok = req(document.getElementById("ia-addr"));
        var ack = document.getElementById("ia-ack");
        if (!ack.checked) { markError(ack, true); ok = false; }
        if (!ok) return;
        S.deliveryStage = 0; go("delivery");
      });
    }
    if (route === "delivery") {
      var n = document.getElementById("delivery-next");
      if (n) n.addEventListener("click", function () { S.deliveryStage = Math.min(3, S.deliveryStage + 1); S.itemCalc.item = "laptop"; go("delivery"); });
    }
    if (route === "pay") {
      document.querySelectorAll('input[name="channel"]').forEach(function (r) {
        r.addEventListener("change", function () { S.payChannel = r.value; });
      });
      document.getElementById("form-pay").addEventListener("submit", function (e) {
        e.preventDefault();
        var live = document.getElementById("pay-live");
        live.innerHTML = alertBox("info", "Checking with the provider (simulated)…");
        setTimeout(function () {
          S.paidRef = "SAMPLE-PAY-" + Math.floor(1000 + Math.random() * 9000);
          S.historyPaid = true;
          go("receipt");
        }, 800);
      });
      document.getElementById("pay-all-demo").addEventListener("click", function () { S.itemsPaid = 12; go("ownership"); });
    }
    if (route === "fund") {
      var amt = document.getElementById("fund-amount");
      var l = listingById(S.params.listing || "LC-01");
      var left = l.amount - fundedOf(l);
      amt.addEventListener("input", function () {
        var v = numVal(amt);
        var sum = document.getElementById("fund-summary");
        if (sum) sum.innerHTML = kvRows([["Expected interest (SAMPLE)", fmt(yieldOn(Math.max(0, Math.min(v, left)), l))], ["Term", l.months + " months"], ["Risk label", l.risk]]);
      });
      document.getElementById("form-fund").addEventListener("submit", function (e) {
        e.preventDefault();
        var v = numVal(amt);
        var live = document.getElementById("fund-live");
        if (v > left) {
          live.innerHTML = alertBox("bad", "This listing was just fully funded by other lenders (demo dead-end). Your amount was not taken. Try a smaller amount or browse similar listings.");
          return;
        }
        if (v < 1000) { markError(amt, true); amt.focus(); return; }
        var ack = document.getElementById("fund-ack");
        if (!ack.checked) { markError(ack, true); ack.focus(); return; }
        S.funded[l.id] = (S.funded[l.id] || 0) + v;
        var expected = yieldOn(v, l);
        S.portfolio.push({ title: l.title, amount: v, expected: expected, received: 0 });
        S.params.amount = v; S.params.expected = expected;
        go("fundsuccess");
      });
    }
    if (route === "withdraw") {
      document.getElementById("form-withdraw").addEventListener("submit", function (e) {
        e.preventDefault();
        var t = portfolioTotals(), avail = Math.max(0, t.expected * 0.2);
        var amt = document.getElementById("w-amt");
        if (numVal(amt) <= 0 || numVal(amt) > avail) { markError(amt, true); amt.focus(); return; }
        S.withdrawals.push(numVal(amt));
        amt.closest("form").insertAdjacentHTML("afterend", alertBox("good", "Withdrawal of " + fmt(numVal(amt)) + " recorded (simulated). Reference SAMPLE-WD-118.")); 
      });
    }
    if (route === "notifications") {
      document.getElementById("notif-read").addEventListener("click", function () { S.notifRead = true; renderTabs(); });
    }
    if (route === "support") {
      document.getElementById("form-support").addEventListener("submit", function (e) {
        e.preventDefault();
        if (!req(document.getElementById("s-msg"))) { document.getElementById("s-msg").focus(); return; }
        S.ticketSent = true; go("support");
      });
    }
  }

  /* ---------- global events ---------- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-nav]");
    if (el) {
      if (el.getAttribute("data-role")) S.role = el.getAttribute("data-role");
      go(el.getAttribute("data-nav"));
      return;
    }
    var prod = e.target.closest("[data-product]");
    if (prod) {
      S.calc.product = prod.getAttribute("data-product");
      var p = cashProduct();
      S.calc.amount = p.id === "salary" ? 20000 : 50000;
      S.calc.months = 6;
      go("productdetail"); return;
    }
    var item = e.target.closest("[data-item]");
    if (item) { S.itemCalc.item = item.getAttribute("data-item"); S.itemCalc.months = 12; go("itemdetail"); return; }
    var cat = e.target.closest("[data-cat]");
    if (cat) { S.catalogCat = cat.getAttribute("data-cat"); go("catalog"); return; }
    var lt = e.target.closest("[data-ltab]");
    if (lt) { S.listingTab = lt.getAttribute("data-ltab"); go("listings"); return; }
    var listing = e.target.closest("[data-listing]");
    if (listing) { go("listingdetail", { listing: listing.getAttribute("data-listing") }); return; }
    if (e.target.closest("#to-fund")) { go("fund"); return; }
  });

  document.getElementById("reset-demo").addEventListener("click", function () { window.location.reload(); });

  go("welcome");
})();
