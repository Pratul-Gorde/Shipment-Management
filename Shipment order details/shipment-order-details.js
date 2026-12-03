"use strict";

/* ---------- Navigation routes ----------
   TODO: Replace each empty string with the real filename/URL of that page.
   Empty routes show a "not linked yet" message instead of a broken link. */
const ROUTES = {
  dashboard: "",     // TODO: Shipment Manager dashboard page
  orderDetails: "",  // TODO: Order Details list page (this page's parent)
  orders: "",        // TODO: Orders list page (target of "Back to Orders")
  buyers: "",        // TODO: Buyers page
  rfqs: "",          // TODO: RFQs & Quotations page (e.g. T_RFQ_management)
  analytics: "",     // TODO: Analytics page
  help: "",          // TODO: Help & Support page
  settings: "",      // TODO: Settings page
  privacy: "",       // TODO: Privacy Policy page
  terms: "",         // TODO: Terms of Use page
  logout: ""         // TODO: Login page to open after logging out
};

/* ---------- Page data (replace with API/backend data later) ---------- */
const ORDER = {
  orderId: "ORD-10045", buyer: "ABC Electronics Pvt Ltd", orderDate: "10 Jun 2025",
  paymentStatus: "Paid", // wireframe left this blank - TODO: confirm real value
  shipmentId: "SHP-50021",
  contact: "John Doe", mobile: "+91 8687885878", email: "john.doe@gmail.com",
  address: "123, Industrial Area, Pune, Maharashtra 41002, India",
  courier: "DHL", packageType: "Box", dispatchDate: "10 Jun 2025",
  weight: "4.5 Kg", eta: "15 Jun 2025", cost: "\u20B9750/-",
  receiver: "-", receivedDate: "-", location: "-", status: "In Transit",
  parts: [
    { id: "P-001", name: "Compressor Assembly", model: "REF-2020", cert: "Certified for Sale", qty: 2 },
    { id: "P-002", name: "PCB Board", model: "WM-550", cert: "Certified for Sale", qty: 1 },
    { id: "P-003", name: "Cooling Fan", model: "AC-330", cert: "Certified with Usage History", qty: 3 },
    { id: "P-004", name: "Door Gasket", model: "REF-2020", cert: "Certified for Sale", qty: 4 }
  ],
  timeline: [
    { label: "Shipment Created", time: "10 Jun 2025, 10:30 AM", done: true },
    { label: "Picked Up by DHL", time: "10 Jun 2025, 06:10 PM", done: true },
    { label: "In Transit", time: "11 Jun 2025, 08:00 AM", done: true },
    { label: "Out for Delivery", time: "", done: false },
    { label: "Delivered", time: "", done: false }
  ]
};

const $ = (id) => document.getElementById(id);

/* ---------- Helpers ---------- */
function esc(value) {
  const d = document.createElement("div");
  d.textContent = value;
  return d.innerHTML;
}
function rows(pairs) {
  return pairs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
}
let toastTimer;
function showToast(message, type = "info") {
  const t = $("toast");
  t.textContent = message;
  t.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 3500);
}

/* ---------- Render ---------- */
function render(o) {
  $("orderInfo").innerHTML = rows([["Order ID", o.orderId], ["Buyer Name", o.buyer], ["Order Date", o.orderDate]]);
  $("paymentInfo").innerHTML = rows([["Payment Status", o.paymentStatus], ["Shipment ID", o.shipmentId]]);
  $("contactInfo").innerHTML = rows([["Contact Person", o.contact], ["Mobile Number", o.mobile], ["Email", o.email]]);
  $("addressInfo").innerHTML = rows([["Delivery Address", o.address]]);
  $("courierInfo").innerHTML = rows([["Courier Provider", o.courier], ["Package Type", o.packageType], ["Dispatch Date", o.dispatchDate]]);
  $("weightInfo").innerHTML = rows([["Weight", o.weight], ["Est. Delivery Date", o.eta], ["Shipping Cost", o.cost]]);
  $("receiverInfo").innerHTML = rows([["Receiver Name", o.receiver], ["Received Date", o.receivedDate], ["Location", o.location], ["Status", o.status]]);
  $("dlgShipId").textContent = o.shipmentId;

  $("partsBody").innerHTML = o.parts.length
    ? o.parts.map((p) => {
        const cls = p.cert.includes("Usage") ? "usage" : "sale";
        return `<tr><td>${esc(p.id)}</td><td>${esc(p.name)}</td><td>${esc(p.model)}</td>
          <td><span class="badge ${cls}">${esc(p.cert)}</span></td><td class="num">${esc(p.qty)}</td></tr>`;
      }).join("")
    : `<tr><td colspan="5">No spare parts found for this order.</td></tr>`;

  $("timeline").innerHTML = o.timeline.map((s) =>
    `<li class="${s.done ? "done" : ""}"><span class="dot" aria-hidden="true">${s.done ? "&#10003;" : ""}</span>
     <div><strong>${esc(s.label)}</strong>${s.time ? `<small>${esc(s.time)}</small>` : ""}</div></li>`).join("");
}

/* ---------- Navigation ---------- */
function go(key) {
  const url = ROUTES[key];
  if (url) { window.location.href = url; }
  else { showToast("This page isn't linked yet. Add its URL in ROUTES (see TODO).", "info"); }
}
document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-route]");
  if (!link) return;
  e.preventDefault();
  closeMenu();
  if (link.getAttribute("aria-current") === "page") return; // already on this page
  go(link.dataset.route);
});
$("logoutLink").addEventListener("click", (e) => {
  e.preventDefault();
  closeMenu();
  if (window.confirm("Are you sure you want to log out?")) {
    showToast("You have been logged out.", "success");
    if (ROUTES.logout) setTimeout(() => go("logout"), 800);
  }
});

/* Mobile menu */
function openMenu() { $("sidebar").classList.add("open"); $("scrim").classList.add("show"); $("menuToggle").setAttribute("aria-expanded", "true"); }
function closeMenu() { $("sidebar").classList.remove("open"); $("scrim").classList.remove("show"); $("menuToggle").setAttribute("aria-expanded", "false"); }
$("menuToggle").addEventListener("click", () => ($("sidebar").classList.contains("open") ? closeMenu() : openMenu()));
$("scrim").addEventListener("click", closeMenu);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
window.addEventListener("resize", () => { if (window.innerWidth > 900) closeMenu(); });

/* ---------- Contact Carrier form + validation ---------- */
const dialog = $("carrierDialog");
const form = $("carrierForm");
const fields = ["email", "phone", "subject", "message"];

const validators = {
  email(v) {
    if (!v) return "Enter your email address.";
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter a valid email, like name@company.com.";
  },
  phone(v) {
    if (!v) return ""; // optional
    const digits = v.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "");
    return /^[6-9]\d{9}$/.test(digits) ? "" : "Enter a valid 10-digit Indian mobile number.";
  },
  subject(v) { return v ? "" : "Select a subject."; },
  message(v) {
    if (!v) return "Enter a message.";
    if (v.length < 10) return "Write at least 10 characters.";
    return v.length > 300 ? "Keep the message under 300 characters." : "";
  }
};

function check(name) {
  const input = $(name);
  const msg = validators[name](input.value.trim());
  $(`${name}Error`).textContent = msg;
  input.classList.toggle("invalid", Boolean(msg));
  input.setAttribute("aria-invalid", msg ? "true" : "false");
  return !msg;
}
function resetForm() {
  form.reset();
  fields.forEach((n) => { $(`${n}Error`).textContent = ""; $(n).classList.remove("invalid"); $(n).removeAttribute("aria-invalid"); });
  $("counter").textContent = "0 / 300";
}

$("contactCarrierBtn").addEventListener("click", () => {
  if (typeof dialog.showModal === "function") { dialog.showModal(); $("email").focus(); }
  else { showToast("Your browser doesn't support this dialog. Please update it.", "error"); }
});
$("cancelBtn").addEventListener("click", () => { dialog.close(); resetForm(); });
dialog.addEventListener("click", (e) => { if (e.target === dialog) { dialog.close(); resetForm(); } });

fields.forEach((n) => {
  $(n).addEventListener("blur", () => check(n));
  $(n).addEventListener("input", () => { if ($(n).classList.contains("invalid")) check(n); });
});
$("message").addEventListener("input", (e) => { $("counter").textContent = `${e.target.value.length} / 300`; });

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const results = fields.map(check);
  const firstBad = fields[results.indexOf(false)];
  if (firstBad) {
    $(firstBad).focus();
    showToast("Fix the highlighted fields and try again.", "error");
    return;
  }
  // TODO: Send form data to your backend/carrier API here.
  dialog.close();
  resetForm();
  showToast(`Message sent to ${ORDER.courier}. They'll reply by email.`, "success");
});

/* ---------- Init ---------- */
render(ORDER);
