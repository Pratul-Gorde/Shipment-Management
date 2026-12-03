// Header, sidebar and footer shared by every page
const currentPage = document.body.dataset.page;

const menu = [
  { id: "dashboard", name: "Dashboard", link: "dashboard.html" },
  { id: "orders", name: "Orders", link: "index.html" }
];
const bottomMenu = [
  { id: "help", name: "Help & Support", link: "help.html" },
  { id: "settings", name: "Settings", link: "settings.html" },
  { id: "logout", name: "Log out", link: "login.html" }
];

function makeLinks(items) {
  return items.map(item =>
    `<a href="${item.link}" class="${item.id === currentPage ? "active" : ""}">${item.name}</a>`
  ).join("");
}

const brand = `<div class="brand"><span class="logo">R</span><span>REVIVE</span></div>`;

document.getElementById("header").innerHTML = `
  <header class="header">
    <button class="menu-btn" id="menuBtn" aria-label="Open menu" aria-expanded="false">☰</button>
    ${brand}
    <div class="portal-name">Shipment Manager Portal</div>
    <span></span>
  </header>`;

document.getElementById("sidebar").innerHTML = `
  <nav class="sidebar">
    <div class="user">
      <span class="logo">SM</span>
      <div><small>Shipment Manager</small><strong>Full Name</strong></div>
    </div>
    ${makeLinks(menu)}
    <div class="sidebar-bottom">${makeLinks(bottomMenu)}</div>
  </nav>`;

document.getElementById("footer").innerHTML = `
  <footer class="footer">
    <div>${brand}<div>© 2026 REVIVE</div></div>
    <div>All rights reserved | <a href="help.html">Help</a> | <a href="#">Privacy Policy</a> | <a href="#">Terms of Use</a></div>
  </footer>`;

// Open and close the sidebar on mobile
document.getElementById("menuBtn").addEventListener("click", event => {
  const isOpen = document.getElementById("sidebar").classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", isOpen);
});

// Sample data: [tab, order, buyer, shipment, status, delivery date]
const orders = [
  ["shipped", "ORD-10045", "ABC Electronics", "SHP-521", "Dispatched", "12 June 2025"],
  ["shipped", "ORD-10044", "Service Hub", "SHP-522", "Packed", "14 May 2026"],
  ["shipped", "ORD-10043", "Tech World", "SHP-523", "Dispatched", "8 December 2026"],
  ["transit", "ORD-10042", "Metro Repairs", "SHP-524", "In Transit", "7 December 2026"],
  ["delivered", "ORD-10041", "City Appliances", "SHP-525", "Delivered", "28 November 2026"],
  ["out", "ORD-10040", "Smart Fix", "SHP-526", "Out for Delivery", "3 December 2026"],
  ["delayed", "ORD-10039", "Home Care", "SHP-527", "Delayed", "30 November 2026"]
];

const ROWS_PER_PAGE = 2;
let activeTab = "shipped";
let searchText = "";
let page = 1;

const body = document.getElementById("ordersBody");
const pageButtons = document.getElementById("pageButtons");
const searchInput = document.getElementById("searchInput");
const notice = document.getElementById("notice");

// Draw the table for the current tab, search and page
function render() {
  const matches = orders.filter(([tab, id, buyer, shipment]) =>
    tab === activeTab && `${id} ${buyer} ${shipment}`.toLowerCase().includes(searchText)
  );
  const totalPages = Math.max(1, Math.ceil(matches.length / ROWS_PER_PAGE));
  const start = (page - 1) * ROWS_PER_PAGE;

  body.innerHTML = matches.slice(start, start + ROWS_PER_PAGE)
    .map(([, id, buyer, shipment, status, date]) => `
      <tr>
        <td data-label="Order ID">${id}</td>
        <td data-label="Buyer Name">${buyer}</td>
        <td data-label="Shipment ID">${shipment}</td>
        <td data-label="Current Status"><span class="badge ${status}">${status}</span></td>
        <td data-label="Expected Delivery">${date}</td>
        <td data-label="Actions"><button class="btn btn-outline view-btn" data-id="${id}">View</button></td>
      </tr>`).join("");

  document.getElementById("emptyMessage").hidden = matches.length > 0;

  let buttons = `<button data-page="${page - 1}" aria-label="Previous page" ${page === 1 ? "disabled" : ""}>&lt;</button>`;
  for (let i = 1; i <= totalPages; i++) {
    buttons += `<button data-page="${i}" class="${i === page ? "active" : ""}">${i}</button>`;
  }
  buttons += `<button data-page="${page + 1}" aria-label="Next page" ${page === totalPages ? "disabled" : ""}>&gt;</button>`;
  pageButtons.innerHTML = buttons;
  notice.textContent = "";
}

function selectTab(name) {
  activeTab = name;
  page = 1;
  document.querySelectorAll(".tab").forEach(tab => {
    const selected = tab.dataset.tab === name;
    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-pressed", selected);
  });
  render();
}

document.getElementById("tabs").addEventListener("click", event => {
  if (event.target.dataset.tab) selectTab(event.target.dataset.tab);
});

document.getElementById("searchForm").addEventListener("submit", event => {
  event.preventDefault(); // stop the page from reloading
  searchText = searchInput.value.trim().toLowerCase();
  page = 1;
  render();
});

document.getElementById("resetBtn").addEventListener("click", () => {
  searchInput.value = "";
  searchText = "";
  selectTab("shipped");
});

pageButtons.addEventListener("click", event => {
  if (!event.target.dataset.page) return;
  page = Number(event.target.dataset.page);
  render();
});

body.addEventListener("click", event => {
  if (event.target.dataset.id) {
    notice.textContent = `Details for ${event.target.dataset.id} will be built in Page 2.`;
  }
});

render();
