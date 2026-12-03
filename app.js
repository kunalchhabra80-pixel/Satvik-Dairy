const OWNER_PIN_PLAIN = "2107";
const OWNER_ACCESS_KEY = "satvik-owner";
const SHEET_WEB_APP_URL = "";
const SHOP_UPI_ID = "7503601243@okbizaxis";
const SHOP_PHONE = "+91 75036 01243";
const SHOP_WA_NUMBER = "917503601243";
const SHOP_ADDRESS = "WZ-A1, Ground Floor, Om Vihar, Uttam Nagar West, New Delhi - 110059";
const MAPS_LINK = "[https://www.google.com/maps/search/?api=1&query=WZ-A1%2C+Ground+Floor%2C+Om+Vihar%2C+Uttam+Nagar+West%2C+New+Delhi+-+110059](https://www.google.com/maps/search/?api=1&query=WZ-A1%2C+Ground+Floor%2C+Om+Vihar%2C+Uttam+Nagar+West%2C+New+Delhi+-+110059)";
const GOOGLE_REVIEW_URL = "[https://www.google.com/maps/search/?api=1&query=Satvik+Dairy+Om+Vihar+Uttam+Nagar+New+Delhi](https://www.google.com/maps/search/?api=1&query=Satvik+Dairy+Om+Vihar+Uttam+Nagar+New+Delhi)";
const DEFAULT_NOTICE = "Regular orders accepted 7:30 AM – 10:00 PM. Morning supply slot updates apply as scheduled.";
const DEFAULT_VISIT_SHOP_MSG = "Online regular booking is currently disabled as the owner is unavailable due to urgent work. Please visit our shop directly.";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/`/g, "&#96;");
}

function buildQrUrl(data, size = 150) {
  return `[https://api.qrserver.com/v1/create-qr-code/?size=$](https://api.qrserver.com/v1/create-qr-code/?size=$){size}x${size}&data=${encodeURIComponent(data)}`;
}

function handleQrLoadError(imgEl, fallbackId) {
  if (!imgEl) return;
  const retries = Number(imgEl.dataset.qrRetries || "0");
  if (retries < 1 && imgEl.src) {
    imgEl.dataset.qrRetries = String(retries + 1);
    const sep = imgEl.src.includes("?") ? "&" : "?";
    imgEl.src = `${imgEl.src.split("&r=")[0].split("?r=")[0]}${sep}r=${Date.now()}`;
    return;
  }
  imgEl.style.display = "none";
  const fb = fallbackId ? document.getElementById(fallbackId) : null;
  if (fb) fb.style.display = "block";
}

function resetQrImg(imgEl, fallbackId, url) {
  if (!imgEl) return;
  imgEl.dataset.qrRetries = "0";
  imgEl.style.display = "block";
  const fb = fallbackId ? document.getElementById(fallbackId) : null;
  if (fb) fb.style.display = "none";
  imgEl.src = url;
}

const PICS = {
  milk: `<svg viewBox="0 0 64 64"><rect x="16" y="10" width="32" height="44" rx="7" fill="#fff" stroke="#c8102e" stroke-width="2.5"/><path d="M16 28 Q32 20 48 28 L48 48 Q32 40 16 48 Z" fill="#c8102e"/><text x="32" y="39" text-anchor="middle" fill="#fff" font-size="8" font-weight="bold">MILK</text></svg>`,
  dahi: `<svg viewBox="0 0 64 64"><polygon points="18,20 46,20 41,52 23,52" fill="#fff" stroke="#c8102e" stroke-width="2.5"/><rect x="16" y="15" width="32" height="6" rx="2.5" fill="#c8102e"/><text x="32" y="40" text-anchor="middle" fill="#c8102e" font-size="8" font-weight="bold">DAHI</text></svg>`,
  butter: `<svg viewBox="0 0 64 64"><polygon points="12,38 34,20 54,28 32,46" fill="#fff1f2" stroke="#c8102e" stroke-width="2.2"/><text x="32" y="36" text-anchor="middle" fill="#c8102e" font-size="7" font-weight="bold">BUTTER</text></svg>`,
  cheese: `<svg viewBox="0 0 64 64"><rect x="15" y="16" width="34" height="32" rx="6" fill="#fff1f2" stroke="#c8102e" stroke-width="2.2"/><text x="32" y="35" text-anchor="middle" fill="#c8102e" font-size="7" font-weight="bold">CHEESE</text></svg>`,
  paneer: `<svg viewBox="0 0 64 64"><rect x="14" y="16" width="36" height="34" rx="6" fill="#fff" stroke="#c8102e" stroke-width="2.2"/><rect x="20" y="22" width="24" height="18" rx="3" fill="#fff1f2" stroke="#c8102e" stroke-width="1.4"/><text x="32" y="34" text-anchor="middle" fill="#c8102e" font-size="6.8" font-weight="bold">PANEER</text></svg>`,
  ghee: `<svg viewBox="0 0 64 64"><rect x="18" y="18" width="28" height="32" rx="7" fill="#fff1f2" stroke="#c8102e" stroke-width="2.2"/><rect x="22" y="12" width="20" height="7" rx="2" fill="#c8102e"/><text x="32" y="37" text-anchor="middle" fill="#c8102e" font-size="7.5" font-weight="bold">GHEE</text></svg>`,
  drinks: `<svg viewBox="0 0 64 64"><rect x="19" y="12" width="26" height="40" rx="5" fill="#fff1f2" stroke="#c8102e" stroke-width="2.2"/><rect x="27" y="7" width="10" height="5" rx="2" fill="#c8102e"/><text x="32" y="36" text-anchor="middle" fill="#c8102e" font-size="6.5" font-weight="bold">LASSI</text></svg>`,
  snacks: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="18" fill="#fff1f2" stroke="#c8102e" stroke-width="2.2"/><circle cx="27" cy="28" r="2.2" fill="#c8102e"/><circle cx="37" cy="30" r="2.2" fill="#c8102e"/><circle cx="31" cy="38" r="2.2" fill="#c8102e"/></svg>`
};

const CATALOG = [
  { id: 1, cat: "Milk", subcat: "Gold & Diamond", name: "Amul Gold Full Cream Milk", pack: "500 ml Pouch", price: 38, stockStatus: "IN_STOCK", picKey: "milk" },
  { id: 2, cat: "Milk", subcat: "Gold & Diamond", name: "Amul Gold Full Cream Milk", pack: "1 Ltr Pouch", price: 76, stockStatus: "IN_STOCK", picKey: "milk" },
  { id: 3, cat: "Milk", subcat: "Gold & Diamond", name: "Amul Diamond Milk", pack: "500 ml Pouch", price: 44, stockStatus: "IN_STOCK", picKey: "milk" },
  { id: 4, cat: "Milk", subcat: "Gold & Diamond", name: "Amul Diamond Milk", pack: "1 Ltr Pouch", price: 88, stockStatus: "IN_STOCK", picKey: "milk" },
  { id: 5, cat: "Milk", subcat: "Taaza, DTM & Cow", name: "Amul Taaza Toned Milk", pack: "500 ml Pouch", price: 31, stockStatus: "IN_STOCK", picKey: "milk" },
  { id: 6, cat: "Milk", subcat: "Taaza, DTM & Cow", name: "Amul Taaza Toned Milk", pack: "1 Ltr Pouch", price: 61, stockStatus: "IN_STOCK", picKey: "milk" },
  { id: 7, cat: "Milk", subcat: "Taaza, DTM & Cow", name: "Amul DTM Milk", pack: "500 ml Pouch", price: 28, stockStatus: "IN_STOCK", picKey: "milk" },
  { id: 8, cat: "Milk", subcat: "Taaza, DTM & Cow", name: "Amul Cow Milk", pack: "500 ml Pouch", price: 33, stockStatus: "IN_STOCK", picKey: "milk" },
  { id: 9, cat: "Milk", subcat: "Buffalo & Moti", name: "Amul Buffalo Milk", pack: "500 ml Pouch", price: 43, stockStatus: "IN_STOCK", picKey: "milk" },
  { id: 10, cat: "Milk", subcat: "Buffalo & Moti", name: "Amul Buffalo Milk", pack: "1 Ltr Pouch", price: 86, stockStatus: "IN_STOCK", picKey: "milk" },
  { id: 11, cat: "Milk", subcat: "Buffalo & Moti", name: "Amul Moti Milk", pack: "450 ml Pouch", price: 28, stockStatus: "IN_STOCK", picKey: "milk" },

  { id: 12, cat: "Dahi", subcat: "Dahi Pouches", name: "Amul Masti Dahi Pouch", pack: "380 gm Pouch", price: 37, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 13, cat: "Dahi", subcat: "Dahi Pouches", name: "Amul Masti Dahi Pouch", pack: "1 Kg Pouch", price: 85, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 14, cat: "Dahi", subcat: "Dahi Pouches", name: "Amul Kadhi Dahi Pouch", pack: "400 gm Pouch", price: 33, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 15, cat: "Dahi", subcat: "Cups & Buckets", name: "Amul Masti Dahi Cup", pack: "400 gm Cup", price: 52, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 16, cat: "Dahi", subcat: "Cups & Buckets", name: "Amul Meetha Dahi Cup", pack: "185 gm Cup", price: 25, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 17, cat: "Dahi", subcat: "Cups & Buckets", name: "Amul Masti Dahi Bucket", pack: "1 Kg Bucket", price: 120, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 18, cat: "Dahi", subcat: "Matka Dahi", name: "Amul Masti Dahi Matka", pack: "5 Kg Matka", price: 410, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 19, cat: "Dahi", subcat: "Matka Dahi", name: "Amul Lite Dahi Matka", pack: "5 Kg Matka", price: 340, stockStatus: "IN_STOCK", picKey: "dahi" },

  { id: 20, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Pasteurised Butter", pack: "100 gm Pack", price: 66, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 21, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Pasteurised Butter Tub", pack: "200 gm Tub", price: 125, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 29, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Butter School Pack", pack: "60×10 gm Pack", price: 90, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 30, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Buttery Spread (Garlic/Herb)", pack: "100 gm Pack", price: 60, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 22, cat: "Butter, Cheese & Paneer", subcat: "Cheese", name: "Amul Processed Cheese Slices", pack: "100 gm (5 Slices)", price: 82, stockStatus: "IN_STOCK", picKey: "cheese" },
  { id: 31, cat: "Butter, Cheese & Paneer", subcat: "Cheese", name: "Amul Cheese Easy-Open Chiplet", pack: "60×25 gm Pack", price: 133, stockStatus: "IN_STOCK", picKey: "cheese" },
  { id: 32, cat: "Butter, Cheese & Paneer", subcat: "Cheese", name: "Amul Processed Cheese Chiplets", pack: "12×60×25 gm Case", price: 610, stockStatus: "IN_STOCK", picKey: "cheese" },
  { id: 24, cat: "Butter, Cheese & Paneer", subcat: "Paneer & Cream", name: "Amul Fresh Malai Paneer", pack: "200 gm Pack", price: 90, stockStatus: "IN_STOCK", picKey: "paneer" },
  { id: 25, cat: "Butter, Cheese & Paneer", subcat: "Paneer & Cream", name: "Amul Fresh Malai Paneer", pack: "500 gm Pack", price: 215, stockStatus: "IN_STOCK", picKey: "paneer" },
  { id: 33, cat: "Butter, Cheese & Paneer", subcat: "Paneer & Cream", name: "Amul Fresh Cream", pack: "32×250 ml TP Case", price: 75, stockStatus: "IN_STOCK", picKey: "paneer" },

  { id: 26, cat: "Ghee", subcat: "Pure Ghee", name: "Amul Pure Ghee", pack: "500 ml Pouch / Jar", price: 325, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 27, cat: "Ghee", subcat: "Pure Ghee", name: "Amul Pure Ghee", pack: "1 Ltr Jar", price: 640, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 34, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Desi Cow Ghee", pack: "12×200 ml Jar Case", price: 160, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 35, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Desi Cow Ghee", pack: "12×500 ml TP Case", price: 366, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 36, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Desi Cow Ghee", pack: "12×500 ml Jar Case", price: 375, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 37, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Desi Cow Ghee", pack: "12×1 Ltr TP Case", price: 700, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 38, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Desi Cow Ghee", pack: "12×1 Ltr Jar Case", price: 713, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 39, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Desi Cow Ghee", pack: "12×1 Ltr Tin Case", price: 745, stockStatus: "IN_STOCK", picKey: "ghee" },

  { id: 40, cat: "Beverages & Cookies", subcat: "Lassi", name: "Amul Mango Lassi", pack: "30×200 ml TP Case", price: 22, stockStatus: "IN_STOCK", picKey: "drinks" },
  { id: 41, cat: "Beverages & Cookies", subcat: "Cookies & Bite", name: "Amul Butter Cookies", pack: "108×40 gm Case", price: 15, stockStatus: "IN_STOCK", picKey: "snacks" },
  { id: 42, cat: "Beverages & Cookies", subcat: "Cookies & Bite", name: "Amul Gold Butter Cookies", pack: "108×50 gm Case", price: 20, stockStatus: "IN_STOCK", picKey: "snacks" },
  { id: 43, cat: "Beverages & Cookies", subcat: "Cookies & Bite", name: "Amul Bite 90% Chocolate", pack: "16×50 gm Case", price: 160, stockStatus: "IN_STOCK", picKey: "snacks" }
];

function normalizeStockStatus(item) {
  if (item.stockStatus) return item.stockStatus;
  return item.inStock === false ? "OUT_OF_STOCK" : "IN_STOCK";
}

function getStockBadgeHtml(item) {
  const st = normalizeStockStatus(item);
  if (st === "LOW_STOCK") return `<span class="stock-badge st-low">Low Stock</span>`;
  if (st === "OUT_OF_STOCK") return `<span class="stock-badge st-out">Out of Stock</span>`;
  return `<span class="stock-badge st-in">In Stock</span>`;
}

function defaultPicForCat(cat) {
  if (cat === "Milk") return "milk";
  if (cat === "Dahi") return "dahi";
  if (cat === "Ghee") return "ghee";
  if (cat === "Beverages & Cookies") return "drinks";
  return "butter";
}

function renderItemPic(item) {
  if (item.customPic) return `<img src="${escapeAttr(item.customPic)}" alt="${escapeAttr(item.name)}" />`;
  const key = item.picKey || defaultPicForCat(item.cat);
  return PICS[key] || PICS.milk;
}

let items = JSON.parse(localStorage.getItem("satvik_apo_v20_items") || "null") || CATALOG;
let orders = JSON.parse(localStorage.getItem("satvik_apo_v20_orders") || "[]");
let customerProfile = JSON.parse(localStorage.getItem("satvik_apo_v20_profile") || "null");
let storeNotice = localStorage.getItem("satvik_apo_v20_notice") || DEFAULT_NOTICE;
let bookingManuallyDisabled = localStorage.getItem("satvik_apo_v20_booking_disabled") === "true";
let visitShopMessage = localStorage.getItem("satvik_apo_v20_visit_msg") || DEFAULT_VISIT_SHOP_MSG;
let storeComments = JSON.parse(localStorage.getItem("satvik_apo_v20_comments") || "[]");
let soundAlertEnabled = localStorage.getItem("satvik_apo_v20_sound_alert") !== "false";
let popupAlertEnabled = localStorage.getItem("satvik_apo_v20_popup_alert") !== "false";
let unackedOrderIds = JSON.parse(localStorage.getItem("satvik_apo_v20_unacked_orders") || "[]");
let counterWebsiteUrl = localStorage.getItem("satvik_apo_v20_counter_url") || (window.location.href.startsWith("http") ? window.location.href : "[https://satvikdairy.example.com](https://satvikdairy.example.com)");

let staffAccounts = JSON.parse(localStorage.getItem("satvik_apo_v20_staff") || "[]");
let activeStaffSession = JSON.parse(localStorage.getItem("satvik_apo_v20_active_staff") || "null");

let activeCat = "All";
let activeSubcat = "All";
let activeBulkCat = "All";
let customerOrderFilter = "ALL";
let ownerOrderFilter = "ALL";
let cart = {};
let bulkBasket = {};
let ownerUnlocked = false;
let pendingUploadItemId = null;
let lastReviewedOrderId = null;
let activePopupOrderId = null;
let activePopupMode = "NEW_ORDER";
let ringIntervalId = null;
let modifyingOrderId = null;
let modifyDraftItems = [];

let OWNER_PIN_HASH = "";
let failedPinAttempts = 0;
let pinLockedUntil = 0;

/* Live 5-minute countdown updater every second */
setInterval(() => {
  const els = document.querySelectorAll("[data-countdown-end]");
  if (!els.length) return;
  const now = Date.now();
  els.forEach(el => {
    const endMs = Number(el.dataset.countdownEnd || "0");
    const remSec = Math.max(0, Math.floor((endMs - now) / 1000));
    if (remSec <= 0) {
      el.textContent = "READY FOR PICKUP!";
      el.style.background = "#15803d";
    } else {
      const mm = String(Math.floor(remSec / 60)).padStart(2, "0");
      const ss = String(remSec % 60).padStart(2, "0");
      el.textContent = `${mm}:${ss} mins left`;
    }
  });
}, 1000);

function formatRemainingCountdown(endMs) {
  const remSec = Math.max(0, Math.floor((Number(endMs || 0) - Date.now()) / 1000));
  if (remSec <= 0) return "READY FOR PICKUP!";
  const mm = String(Math.floor(remSec / 60)).padStart(2, "0");
  const ss = String(remSec % 60).padStart(2, "0");
  return `${mm}:${ss} mins left`;
}

async function syncToGoogleSheet(payload) {
  if (!SHEET_WEB_APP_URL || !SHEET_WEB_APP_URL.startsWith("http")) return;
  try {
    await fetch(SHEET_WEB_APP_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.warn("Sheet sync failed:", err);
  }
}

async function pullFromGoogleSheet() {
  if (!SHEET_WEB_APP_URL || !SHEET_WEB_APP_URL.startsWith("http")) return;
  try {
    const res = await fetch(`${SHEET_WEB_APP_URL}?action=getAll`);
    const data = await res.json();
    if (!data || !data.ok) return;

    if (Array.isArray(data.orders) && data.orders.length) {
      const sheetOrders = data.orders.map(row => {
        let parsedItems = [];
        try { parsedItems = JSON.parse(row.itemsJson || "[]"); } catch {}
        return {
          id: String(row.id),
          type: row.type || "REGULAR",
          createdDate: row.createdDate || getLocalDateISO(),
          scheduledDate: row.scheduledDate || "",
          name: row.name || "",
          phone: String(row.phone || ""),
          slot: row.slot || "",
          items: parsedItems,
          gross: Number(row.gross ?? row.total ?? 0),
          discount: Number(row.discount || 0),
          total: Number(row.total || 0),
          paymentMode: row.paymentMode || "",
          status: row.status || "PENDING",
          modifiedByOwner: Boolean(row.modifiedByOwner),
          pickupReadyAt: Number(row.pickupReadyAt || 0)
        };
      });
      const map = new Map();
      sheetOrders.forEach(o => map.set(o.id, o));
      orders.forEach(o => { if (!map.has(o.id)) map.set(o.id, o); });
      orders = Array.from(map.values());
      localStorage.setItem("satvik_apo_v20_orders", JSON.stringify(orders));
      renderOrders();
    }
  } catch (err) {
    console.warn("Could not pull data from Google Sheet:", err);
  }
}

function hasAnyOperatorAccess() {
  return Boolean(ownerUnlocked || (activeStaffSession && activeStaffSession.approved));
}

function canAcceptOrManageOrders() {
  return Boolean(ownerUnlocked || (activeStaffSession && activeStaffSession.approved));
}

function hasOwnerAccessParam() {
  const params = new URLSearchParams(window.location.search);
  return params.get("owner") === "1" || window.location.hash === `#${OWNER_ACCESS_KEY}`;
}

function updateOwnerTabVisibility() {
  const tabOwner = document.getElementById("tabOwner");
  if (!tabOwner) return;
  const showTab = hasOwnerAccessParam() || hasAnyOperatorAccess();
  tabOwner.style.display = showTab ? "" : "none";
}

function saveStaffState() {
  localStorage.setItem("satvik_apo_v20_staff", JSON.stringify(staffAccounts));
  if (activeStaffSession) {
    localStorage.setItem("satvik_apo_v20_active_staff", JSON.stringify(activeStaffSession));
  } else {
    localStorage.removeItem("satvik_apo_v20_active_staff");
  }
}

function requestStaffAccess() {
  const staffId = (document.getElementById("staffLoginIdInput").value || "").trim().toUpperCase();
  const name = (document.getElementById("staffLoginNameInput").value || "").trim();
  const phone = (document.getElementById("staffLoginPhoneInput").value || "").trim();

  if (!staffId || !name || phone.length < 10) {
    return alert("Please enter Staff ID, Name, and 10-digit Mobile Number.");
  }

  const existingIdx = staffAccounts.findIndex(s => s.staffId === staffId || s.phone === phone);
  let record;
  if (existingIdx >= 0) {
    record = {
      ...staffAccounts[existingIdx],
      staffId,
      name,
      phone,
      status: staffAccounts[existingIdx].status === "APPROVED" ? "APPROVED" : "PENDING",
      requestedAt: new Date().toLocaleString()
    };
    staffAccounts[existingIdx] = record;
  } else {
    record = {
      staffId,
      name,
      phone,
      status: "PENDING",
      requestedAt: new Date().toLocaleString()
    };
    staffAccounts.unshift(record);
  }

  activeStaffSession = {
    staffId: record.staffId,
    name: record.name,
    phone: record.phone,
    approved: record.status === "APPROVED"
  };

  saveStaffState();
  renderStaffLoginStatus();
  renderOwner();

  if (record.status === "APPROVED") {
    alert("Your Staff ID is already approved! You can now manage orders.");
  } else {
    alert("Access request sent to Owner! Owner approval ke baad aap order accept kar sakenge.");
  }
}

function loginApprovedStaff() {
  const staffId = (document.getElementById("staffLoginIdInput").value || "").trim().toUpperCase();
  const phone = (document.getElementById("staffLoginPhoneInput").value || "").trim();

  if (!staffId && !phone) {
    return alert("Enter your Staff ID or Mobile Number to login.");
  }

  const found = staffAccounts.find(s =>
    (staffId && s.staffId === staffId) || (phone && s.phone === phone)
  );

  if (!found) {
    return alert("No request found for this ID/Mobile. Click 'Request Access from Owner' first.");
  }

  if (found.status !== "APPROVED") {
    activeStaffSession = {
      staffId: found.staffId,
      name: found.name,
      phone: found.phone,
      approved: false
    };
    saveStaffState();
    renderStaffLoginStatus();
    return alert(`Request status: ${found.status}. Waiting for Owner approval.`);
  }

  activeStaffSession = {
    staffId: found.staffId,
    name: found.name,
    phone: found.phone,
    approved: true
  };
  saveStaffState();
  updateOwnerTabVisibility();
  renderStaffLoginStatus();
  renderOwner();
}

function approveStaffAccess(staffId) {
  staffAccounts = staffAccounts.map(s => s.staffId === staffId ? { ...s, status: "APPROVED" } : s);
  if (activeStaffSession && activeStaffSession.staffId === staffId) {
    activeStaffSession.approved = true;
  }
  saveStaffState();
  renderStaffLoginStatus();
  renderOwner();
}

function removeStaffAccess(staffId) {
  const target = staffAccounts.find(s => s.staffId === staffId);
  if (!target) return;
  if (!confirm(`Remove order acceptance access for ${target.name} (${target.staffId})?`)) return;

  staffAccounts = staffAccounts.filter(s => s.staffId !== staffId);
  if (activeStaffSession && activeStaffSession.staffId === staffId) {
    activeStaffSession = null;
  }
  saveStaffState();
  renderStaffLoginStatus();
  renderOwner();
}

function renderStaffLoginStatus() {
  const box = document.getElementById("staffLoginStatusBox");
  if (!box) return;
  if (!activeStaffSession) {
    box.textContent = "";
    return;
  }
  if (activeStaffSession.approved) {
    box.innerHTML = `Logged in as <strong>${escapeHtml(activeStaffSession.name)}</strong> (${escapeHtml(activeStaffSession.staffId)}) — <span style="color:var(--green);font-weight:800;">APPROVED</span>`;
  } else {
    box.innerHTML = `Staff <strong>${escapeHtml(activeStaffSession.name)}</strong> (${escapeHtml(activeStaffSession.staffId)}) — <span style="color:var(--amber);font-weight:800;">PENDING OWNER APPROVAL</span>`;
  }
}

function renderOwnerStaffList() {
  const listEl = document.getElementById("ownerStaffRequestsList");
  const badgeEl = document.getElementById("ownerStaffPendingBadge");
  const pendingCnt = staffAccounts.filter(s => s.status !== "APPROVED").length;
  if (badgeEl) badgeEl.textContent = `${pendingCnt} Pending`;
  if (!listEl) return;

  listEl.innerHTML = staffAccounts.length ? staffAccounts.map(s => {
    const isApproved = s.status === "APPROVED";
    const safeId = escapeAttr(s.staffId);
    return `
      <div class="owner-stock-row">
        <div>
          <strong style="font-size:13px;">${escapeHtml(s.name)}</strong> (${escapeHtml(s.staffId)}) • <small>${escapeHtml(s.phone)}</small><br>
          <span class="status-badge ${isApproved ? "s-paid" : "s-pending"}">${isApproved ? "APPROVED (CAN ACCEPT ORDERS)" : "PENDING REQUEST"}</span>
          <small style="color:var(--muted);margin-left:6px;">${escapeHtml(s.requestedAt || "")}</small>
        </div>
        <div class="order-actions" style="margin-top:0;">
          ${!isApproved ? `<button type="button" class="btn-green" onclick="approveStaffAccess('${safeId}')">Approve Access</button>` : ""}
          <button type="button" class="btn-danger" onclick="removeStaffAccess('${safeId}')">Remove Access</button>
        </div>
      </div>
    `;
  }).join("") : `<p style="color:var(--muted);font-size:12.5px;">No staff access requests yet.</p>`;
}

async function sha256Hex(text) {
  const buf = new TextEncoder().encode(text);
  const hashBuf = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

(async function initOwnerHash() {
  OWNER_PIN_HASH = await sha256Hex(OWNER_PIN_PLAIN);
})();

/* Auto-unlock Owner Panel immediately when 4-digit PIN matches (no Enter/click required) */
async function handleOwnerPinAutoInput() {
  const pinInput = document.getElementById("ownerPinInput");
  if (!pinInput) return;
  const entered = (pinInput.value || "").trim();
  if (entered.length < OWNER_PIN_PLAIN.length) return;

  if (!OWNER_PIN_HASH) {
    OWNER_PIN_HASH = await sha256Hex(OWNER_PIN_PLAIN);
  }

  const now = Date.now();
  if (now < pinLockedUntil) {
    const secs = Math.ceil((pinLockedUntil - now) / 1000);
    pinInput.value = "";
    return alert(`Too many wrong attempts. Try again in ${secs}s.`);
  }

  const enteredHash = await sha256Hex(entered);
  if (enteredHash === OWNER_PIN_HASH) {
    failedPinAttempts = 0;
    pinLockedUntil = 0;
    pinInput.value = "";
    ownerUnlocked = true;
    updateOwnerTabVisibility();
    renderOwner();
    pullFromGoogleSheet();
  } else {
    failedPinAttempts += 1;
    pinInput.value = "";
    if (failedPinAttempts >= 3) {
      pinLockedUntil = Date.now() + 30000;
      failedPinAttempts = 0;
      alert("Wrong PIN 3 times. Locked for 30 seconds.");
    }
  }
}

function lockOperatorSession() {
  ownerUnlocked = false;
  activeStaffSession = null;
  saveStaffState();
  updateOwnerTabVisibility();
  renderStaffLoginStatus();
  if (!hasOwnerAccessParam()) {
    showPage("home");
  }
  renderOwner();
}

/* OWNER ORDER MODIFY FUNCTIONS */
function openModifyOrderModal(orderId) {
  if (!canAcceptOrManageOrders()) {
    return alert("Only Owner or Approved Staff can modify orders.");
  }
  const order = orders.find(o => o.id === orderId);
  if (!order) return;

  modifyingOrderId = orderId;
  modifyDraftItems = (order.items || []).map(it => ({ ...it }));

  document.getElementById("modifyOrderModalId").textContent = `#${order.id} (${order.name})`;
  const sel = document.getElementById("modifyAddItemSelect");
  if (sel) {
    sel.innerHTML = items.map(m =>
      `<option value="${Number(m.id)}">${escapeHtml(m.name)} (${escapeHtml(m.pack)}) — ₹${Number(m.price || 0)}</option>`
    ).join("");
  }
  renderModifyOrderDraft();
  document.getElementById("modifyOrderModalBackdrop").classList.add("show");
}

function closeModifyOrderModal() {
  modifyingOrderId = null;
  modifyDraftItems = [];
  document.getElementById("modifyOrderModalBackdrop").classList.remove("show");
}

function changeModifyDraftQty(idx, delta) {
  if (!modifyDraftItems[idx]) return;
  const nextQty = (Number(modifyDraftItems[idx].qty) || 0) + delta;
  if (nextQty <= 0) {
    modifyDraftItems.splice(idx, 1);
  } else {
    modifyDraftItems[idx].qty = nextQty;
    modifyDraftItems[idx].sub = modifyDraftItems[idx].price * nextQty;
  }
  renderModifyOrderDraft();
}

function addProductToModifyDraft() {
  const sel = document.getElementById("modifyAddItemSelect");
  const qtyEl = document.getElementById("modifyAddItemQty");
  const prodId = Number(sel && sel.value);
  const addQty = Math.max(1, Number(qtyEl && qtyEl.value) || 1);
  const prod = items.find(m => m.id === prodId);
  if (!prod) return;

  const existingIdx = modifyDraftItems.findIndex(x => Number(x.id) === prodId);
  if (existingIdx >= 0) {
    modifyDraftItems[existingIdx].qty += addQty;
    modifyDraftItems[existingIdx].sub = modifyDraftItems[existingIdx].price * modifyDraftItems[existingIdx].qty;
  } else {
    modifyDraftItems.push({
      id: prod.id,
      name: prod.name,
      pack: prod.pack,
      cat: prod.cat,
      price: prod.price,
      qty: addQty,
      sub: prod.price * addQty
    });
  }
  if (qtyEl) qtyEl.value = "1";
  renderModifyOrderDraft();
}

function calculateModifiedTotals(order, draftList) {
  const gross = draftList.reduce((s, x) => s + (Number(x.price) * Number(x.qty)), 0);
  if ((order.type || "REGULAR") === "BULK") {
    const nonMilkGross = draftList
      .filter(x => (x.cat || "").toLowerCase() !== "milk")
      .reduce((s, x) => s + (Number(x.price) * Number(x.qty)), 0);
    const slabs = nonMilkGross > 1000 ? Math.floor(nonMilkGross / 1000) : 0;
    const discount = slabs * 10;
    const total = Math.max(0, gross - discount);
    return { gross, discount, total };
  }
  return { gross, discount: 0, total: gross };
}

function renderModifyOrderDraft() {
  const listEl = document.getElementById("modifyOrderItemsList");
  const sumEl = document.getElementById("modifyOrderSummaryBox");
  const order = orders.find(o => o.id === modifyingOrderId);
  if (!listEl || !sumEl || !order) return;

  listEl.innerHTML = modifyDraftItems.length ? modifyDraftItems.map((it, idx) => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #fce7ea;gap:8px;">
      <div>
        <strong style="font-size:12.5px;">${escapeHtml(it.name)}</strong><br>
        <small style="color:var(--muted);">${escapeHtml(it.pack)} • MRP ₹${Number(it.price)}</small>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <div class="qty-ctrl" style="padding:2px 6px;">
          <button type="button" onclick="changeModifyDraftQty(${idx}, -1)">-</button>
          <span>${Number(it.qty)}</span>
          <button type="button" onclick="changeModifyDraftQty(${idx}, 1)">+</button>
        </div>
        <strong style="min-width:54px;text-align:right;font-size:12.5px;">₹${Number(it.price) * Number(it.qty)}</strong>
      </div>
    </div>
  `).join("") : `<p style="color:var(--muted);font-size:12.5px;margin:6px 0;">No items in order. Add at least one item below.</p>`;

  const { gross, discount, total } = calculateModifiedTotals(order, modifyDraftItems);
  sumEl.innerHTML = `
    <div class="breakdown-line"><span>Updated Gross MRP</span><strong>₹${gross}</strong></div>
    ${discount > 0 ? `<div class="breakdown-line"><span>Bulk Discount</span><strong style="color:var(--green);">−₹${discount}</strong></div>` : ""}
    <div class="breakdown-line breakdown-total"><span>Updated Payable Amount</span><span>₹${total}</span></div>
  `;
}

function applyModifiedDraftToOrder(andAccept = false) {
  if (!modifyingOrderId) return;
  if (!modifyDraftItems.length) return alert("Order must have at least 1 item.");
  const order = orders.find(o => o.id === modifyingOrderId);
  if (!order) return;

  const { gross, discount, total } = calculateModifiedTotals(order, modifyDraftItems);
  let updatedOrder = null;

  orders = orders.map(o => {
    if (o.id !== modifyingOrderId) return o;
    updatedOrder = {
      ...o,
      items: modifyDraftItems.map(x => ({ ...x, sub: x.price * x.qty })),
      gross,
      discount,
      total,
      modifiedByOwner: true,
      status: andAccept ? "ACCEPTED" : o.status
    };
    return updatedOrder;
  });

  closeModifyOrderModal();
  save();
  if (updatedOrder) syncToGoogleSheet({ action: "saveOrder", order: updatedOrder });
}

function saveModifiedOrderOnly() {
  applyModifiedDraftToOrder(false);
}

function saveAndAcceptModifiedOrder() {
  applyModifiedDraftToOrder(true);
}

function getEffectiveCounterUrl() {
  const val = (counterWebsiteUrl || "").trim();
  if (val) return val;
  return window.location.href.startsWith("http") ? window.location.href : "[https://satvikdairy.example.com](https://satvikdairy.example.com)";
}

function renderCounterPoster() {
  const targetUrl = getEffectiveCounterUrl();
  const inputEl = document.getElementById("counterWebsiteUrlInput");
  const imgEl = document.getElementById("counterWebsiteQrImg");
  const dispEl = document.getElementById("counterPosterUrlDisplay");

  if (inputEl && document.activeElement !== inputEl) inputEl.value = targetUrl;
  if (imgEl) resetQrImg(imgEl, "counterQrFallback", buildQrUrl(targetUrl, 180));
  if (dispEl) dispEl.textContent = targetUrl;
}

function updateCounterPosterUrl() {
  const inputEl = document.getElementById("counterWebsiteUrlInput");
  const raw = (inputEl ? inputEl.value : "").trim();
  if (!raw) return alert("Please enter a valid website URL.");
  counterWebsiteUrl = /^https?:\/\//i.test(raw) ? raw : "https://" + raw;
  localStorage.setItem("satvik_apo_v20_counter_url", counterWebsiteUrl);
  renderCounterPoster();
  alert("Counter QR Poster updated with website link.");
}

function printCounterPoster() {
  renderCounterPoster();
  window.print();
}

let audioCtx = null;
function playAlertChime() {
  if (!soundAlertEnabled) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;
    [659.25, 880, 1046.5, 1318.5].forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.22, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.28);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.29);
    });
  } catch {}
}

function stopAlertSoundOnly() {
  if (ringIntervalId) {
    clearInterval(ringIntervalId);
    ringIntervalId = null;
  }
}

function startContinuousOrderRing() {
  if (!soundAlertEnabled) return;
  playAlertChime();
  if (ringIntervalId) clearInterval(ringIntervalId);
  ringIntervalId = setInterval(() => {
    if (!soundAlertEnabled || !activePopupOrderId) {
      stopAlertSoundOnly();
      return;
    }
    playAlertChime();
  }, 2400);
}

function toggleSoundAlert() {
  soundAlertEnabled = !soundAlertEnabled;
  localStorage.setItem("satvik_apo_v20_sound_alert", String(soundAlertEnabled));
  if (!soundAlertEnabled) stopAlertSoundOnly();
  updateAlertSettingsUI();
  if (soundAlertEnabled) playAlertChime();
}

function togglePopupAlertSetting() {
  popupAlertEnabled = !popupAlertEnabled;
  localStorage.setItem("satvik_apo_v20_popup_alert", String(popupAlertEnabled));
  if (!popupAlertEnabled) closeIncomingModal(false);
  updateAlertSettingsUI();
}

function updateAlertSettingsUI() {
  const pStatus = document.getElementById("popupSettingStatus");
  const pBtn = document.getElementById("popupSettingToggleBtn");
  if (pStatus && pBtn) {
    pStatus.className = `status-badge ${popupAlertEnabled ? "s-paid" : "s-rejected"}`;
    pStatus.textContent = popupAlertEnabled ? "ENABLED" : "DISABLED";
    pBtn.textContent = popupAlertEnabled ? "Turn OFF Pop-Up" : "Turn ON Pop-Up";
  }

  const sStatus = document.getElementById("soundSettingStatus");
  const sBtn = document.getElementById("soundSettingToggleBtn");
  if (sStatus && sBtn) {
    sStatus.className = `status-badge ${soundAlertEnabled ? "s-paid" : "s-rejected"}`;
    sStatus.textContent = soundAlertEnabled ? "ENABLED" : "DISABLED";
    sBtn.textContent = soundAlertEnabled ? "Turn OFF Sound" : "Turn ON Sound";
  }
}

function openIncomingOrderPopup(order, mode = "NEW_ORDER") {
  if (!popupAlertEnabled || !order) return;
  activePopupOrderId = order.id;
  activePopupMode = mode;

  const backdrop = document.getElementById("incomingOrderModalBackdrop");
  const badgeEl = document.getElementById("incomingModalBadge");
  const titleEl = document.getElementById("incomingModalTitle");
  const detailsEl = document.getElementById("incomingModalDetails");
  const primaryBtn = document.getElementById("incomingModalPrimaryBtn");
  if (!backdrop || !titleEl || !detailsEl) return;

  if (mode === "PAYMENT_RECEIVED") {
    if (badgeEl) {
      badgeEl.className = "status-badge s-paid";
      badgeEl.textContent = order.paymentMode === "CASH_ON_PICKUP" ? "CASH ON PICKUP SELECTED" : "PAYMENT RECEIVED";
    }
    titleEl.textContent = order.paymentMode === "CASH_ON_PICKUP"
      ? `Cash on Pickup Confirmed #${order.id}`
      : `Online Payment Received #${order.id}!`;
    if (primaryBtn) primaryBtn.style.display = "none";
  } else {
    if (badgeEl) {
      badgeEl.className = "status-badge s-pending";
      badgeEl.textContent = "NEW ORDER RECEIVED";
    }
    titleEl.textContent = `New ${order.type || "REGULAR"} Order #${order.id}`;
    if (primaryBtn) {
      primaryBtn.style.display = "inline-block";
      primaryBtn.textContent = "Accept & Send for Payment";
    }
  }

  detailsEl.innerHTML = `
    <strong>Customer:</strong> ${escapeHtml(order.name)} (${escapeHtml(order.phone)})<br>
    ${order.slot ? `<strong>Slot:</strong> ${escapeHtml(order.slot)}<br>` : ""}
    ${order.scheduledDate ? `<strong>Scheduled Date:</strong> ${escapeHtml(order.scheduledDate)}<br>` : ""}
    <strong>Items:</strong> ${escapeHtml(order.items.map(i => `${i.name} (${i.pack}) x${i.qty}`).join(", "))}<br>
    <strong>Total Amount:</strong> ₹${Number(order.total || 0)}
    ${order.paymentMode ? `<br><strong>Payment Mode:</strong> ${escapeHtml(order.paymentMode)}` : ""}
  `;
  backdrop.classList.add("show");
  startContinuousOrderRing();
}

function closeIncomingModal(stopSound = true) {
  if (stopSound) stopAlertSoundOnly();
  activePopupOrderId = null;
  const backdrop = document.getElementById("incomingOrderModalBackdrop");
  if (backdrop) backdrop.classList.remove("show");
}

function acceptOrderFromPopup() {
  if (!activePopupOrderId) return;
  if (!canAcceptOrManageOrders()) {
    return alert("Only Owner or Approved Staff can accept orders.");
  }
  const targetId = activePopupOrderId;
  closeIncomingModal(true);
  setStatus(targetId, "ACCEPTED");
}

function acknowledgeIncomingModal() {
  closeIncomingModal(true);
  acknowledgeNewOrderAlert();
  if (hasAnyOperatorAccess()) {
    showPage("owner");
  }
}

function triggerIncomingOrderAlert(order, mode = "NEW_ORDER") {
  if (!unackedOrderIds.includes(order.id)) {
    unackedOrderIds.unshift(order.id);
    localStorage.setItem("satvik_apo_v20_unacked_orders", JSON.stringify(unackedOrderIds));
  }
  renderIncomingOrderAlert();
  if (popupAlertEnabled) {
    openIncomingOrderPopup(order, mode);
  } else {
    playAlertChime();
  }
}

function acknowledgeNewOrderAlert() {
  stopAlertSoundOnly();
  activePopupOrderId = null;
  unackedOrderIds = [];
  localStorage.setItem("satvik_apo_v20_unacked_orders", "[]");
  renderIncomingOrderAlert();
  renderOrders();
}

function renderIncomingOrderAlert() {
  const banner = document.getElementById("incomingOrderAlertBanner");
  const textEl = document.getElementById("incomingOrderAlertText");
  const tabOwner = document.getElementById("tabOwner");
  const hasAlert = unackedOrderIds.length > 0;

  if (tabOwner) tabOwner.classList.toggle("alert-tab", hasAlert);
  if (banner && textEl) {
    banner.classList.toggle("active", hasAlert);
    if (hasAlert) {
      const latest = orders.find(o => o.id === unackedOrderIds[0]);
      if (latest && (latest.status === "PAID" || latest.status === "CASH_ON_PICKUP")) {
        textEl.textContent = `Payment update on #${escapeHtml(latest.id)} (${escapeHtml(latest.name)}) — ${escapeHtml(latest.paymentMode || latest.status)} • ₹${Number(latest.total || 0)}`;
      } else {
        textEl.textContent = latest
          ? `${unackedOrderIds.length} new alert(s) • Latest: #${escapeHtml(latest.id)} (${escapeHtml(latest.name)}) — ₹${Number(latest.total || 0)}`
          : `${unackedOrderIds.length} new order alert(s)!`;
      }
    }
  }
}

function renderOrderStepper(status) {
  if (status === "REJECTED") {
    return `
      <div class="stepper-wrap">
        <div class="step-node done">1. Booked</div>
        <div class="step-node rejected-step">2. Rejected</div>
        <div class="step-node">3. Payment</div>
        <div class="step-node">4. 5-Min Pickup</div>
      </div>
    `;
  }
  const isAccepted = status === "ACCEPTED" || status === "PAID" || status === "CASH_ON_PICKUP";
  const isConfirmedForPickup = status === "PAID" || status === "CASH_ON_PICKUP";
  return `
    <div class="stepper-wrap">
      <div class="step-node done">1. Booked</div>
      <div class="step-node ${isAccepted ? "done" : "current"}">2. Accepted</div>
      <div class="step-node ${isConfirmedForPickup ? "done" : (isAccepted ? "current" : "")}">3. Payment</div>
      <div class="step-node ${isConfirmedForPickup ? "done" : ""}">4. 5-Min Ready</div>
    </div>
  `;
}

function starsText(n) {
  const count = Math.max(0, Math.min(5, Number(n) || 0));
  return "★".repeat(count) + "☆".repeat(5 - count);
}

function renderRatingAndComments() {
  const listEl = document.getElementById("customerCommentsList");
  const avgNumEl = document.getElementById("liveAvgRatingNum");
  const starsEl = document.getElementById("liveRatingStars");
  const metaEl = document.getElementById("liveRatingMeta");
  const ownerCntEl = document.getElementById("ownerCommentCount");
  const modListEl = document.getElementById("ownerCommentsModList");

  const totalCount = storeComments.length;
  const sumStars = storeComments.reduce((s, c) => s + (Number(c.stars) || 0), 0);
  const avg = totalCount ? (sumStars / totalCount).toFixed(1) : "0.0";
  const roundedStars = totalCount ? Math.round(sumStars / totalCount) : 0;

  if (avgNumEl) avgNumEl.textContent = avg;
  if (starsEl) starsEl.textContent = starsText(roundedStars);
  if (metaEl) {
    metaEl.textContent = totalCount
      ? `${avg} / 5.0 average • ${totalCount} website review${totalCount === 1 ? "" : "s"}`
      : "No website ratings yet • Be the first to rate!";
  }
  if (ownerCntEl) ownerCntEl.textContent = totalCount;

  if (listEl) {
    listEl.innerHTML = storeComments.length ? storeComments.map(c => `
      <div class="comment-card">
        <div class="comment-head">
          <span class="comment-author">${escapeHtml(c.name)}</span>
          <span class="comment-stars">${starsText(c.stars)}</span>
        </div>
        <p class="comment-text">${escapeHtml(c.text)}</p>
        <div class="comment-date">${escapeHtml(c.date)}</div>
      </div>
    `).join("") : `<p style="color:var(--muted);font-size:12.5px;margin:4px 0;">No website reviews yet. Share your feedback to leave the first rating.</p>`;
  }

  if (modListEl) {
    modListEl.innerHTML = storeComments.length ? storeComments.map(c => `
      <div class="owner-stock-row">
        <div style="flex:1;min-width:200px;">
          <strong style="font-size:13px;">${escapeHtml(c.name)}</strong> <span class="comment-stars">${starsText(c.stars)}</span><br>
          <span style="font-size:12px;color:var(--muted);">${escapeHtml(c.text)}</span><br>
          <small style="color:#64748b;">${escapeHtml(c.date)}</small>
        </div>
        <button type="button" class="btn-danger" onclick="deleteCustomerComment(${Number(c.id)})">Delete Comment</button>
      </div>
    `).join("") : `<p style="color:var(--muted);font-size:12.5px;">No website comments yet.</p>`;
  }
}

function addCustomerComment() {
  const nameInput = document.getElementById("reviewerNameInput");
  const starsSelect = document.getElementById("reviewerStarsSelect");
  const commentInput = document.getElementById("reviewerCommentInput");

  const name = (nameInput.value || "").trim();
  const stars = Number(starsSelect.value) || 5;
  const text = (commentInput.value || "").trim();

  if (!name) return alert("Please enter your name.");
  if (!text) return alert("Please write your comment.");

  const newReview = {
    id: Date.now(), name, stars, text,
    date: `Website Review • ${getLocalDateISO()}`
  };
  storeComments.unshift(newReview);
  localStorage.setItem("satvik_apo_v20_comments", JSON.stringify(storeComments));
  syncToGoogleSheet({ action: "saveReview", review: newReview });

  nameInput.value = "";
  commentInput.value = "";
  starsSelect.value = "5";
  renderRatingAndComments();
}

function deleteCustomerComment(commentId) {
  const target = storeComments.find(c => c.id === commentId);
  if (!target) return;
  if (!confirm(`Delete comment by "${target.name}"?`)) return;
  storeComments = storeComments.filter(c => c.id !== commentId);
  localStorage.setItem("satvik_apo_v20_comments", JSON.stringify(storeComments));
  renderRatingAndComments();
}

function renderVisitShopBanners() {
  const html = `
    <div style="display:flex;justify-content:space-between;align-items:center;font-weight:900;">
      <span>Visit Our Shop</span>
      <span class="status-badge s-rejected">BOOKING DISABLED</span>
    </div>
    <div style="font-size:12.5px;margin:6px 0;">
      ${escapeHtml(visitShopMessage)}<br>
      <strong>Address:</strong> ${escapeHtml(SHOP_ADDRESS)}
    </div>
    <a class="btn-secondary-link" href="${escapeAttr(MAPS_LINK)}" target="_blank">Visit Our Shop — Open Google Maps →</a>
  `;

  ["homeVisitShopBanner", "menuVisitShopBanner", "cartVisitShopBanner"].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.innerHTML = html;
      el.style.display = bookingManuallyDisabled ? "block" : "none";
    }
  });

  const homeCta = document.getElementById("homeCtaBtn");
  if (homeCta) homeCta.textContent = bookingManuallyDisabled ? "Visit Our Shop — View Address & Menu →" : "Order Now — 5-Min Pickup Menu →";

  const placeBtn = document.getElementById("placeRegularOrderBtn");
  if (placeBtn) {
    placeBtn.disabled = bookingManuallyDisabled;
    placeBtn.textContent = bookingManuallyDisabled ? "Booking Disabled — Visit Our Shop" : "Book Regular Order (7:30 AM – 10:00 PM)";
  }

  const footerBtn = document.getElementById("footerActionBtn");
  if (footerBtn) footerBtn.textContent = bookingManuallyDisabled ? "Visit Our Shop →" : "Cart & Book →";

  const statusLabel = document.getElementById("ownerBookingStatusLabel");
  const toggleBtn = document.getElementById("toggleBookingBtn");
  if (statusLabel && toggleBtn) {
    if (bookingManuallyDisabled) {
      statusLabel.className = "status-badge s-rejected";
      statusLabel.textContent = "DISABLED (SHOWING \"VISIT OUR SHOP\")";
      toggleBtn.className = "btn-green";
      toggleBtn.textContent = "Enable Booking Again";
    } else {
      statusLabel.className = "status-badge s-paid";
      statusLabel.textContent = "BOOKING ENABLED";
      toggleBtn.className = "btn-danger";
      toggleBtn.textContent = "Disable Booking (Show \"Visit Our Shop\")";
    }
  }

  const msgInput = document.getElementById("ownerVisitShopMsgInput");
  if (msgInput && document.activeElement !== msgInput) msgInput.value = visitShopMessage;
}

function toggleManualBookingDisabled() {
  if (!ownerUnlocked) return alert("Only Owner can change booking status.");
  bookingManuallyDisabled = !bookingManuallyDisabled;
  localStorage.setItem("satvik_apo_v20_booking_disabled", String(bookingManuallyDisabled));
  renderAll();
}

function saveVisitShopMessage() {
  if (!ownerUnlocked) return alert("Only Owner can edit this message.");
  const val = document.getElementById("ownerVisitShopMsgInput").value.trim();
  visitShopMessage = val || DEFAULT_VISIT_SHOP_MSG;
  localStorage.setItem("satvik_apo_v20_visit_msg", visitShopMessage);
  renderVisitShopBanners();
  alert("\"Visit Our Shop\" message saved.");
}

function compressImageFile(file, maxSize = 260, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let w = img.width, h = img.height;
        if (w > h && w > maxSize) { h = Math.round((h * maxSize) / w); w = maxSize; }
        else if (h >= w && h > maxSize) { w = Math.round((w * maxSize) / h); h = maxSize; }
        canvas.width = w || maxSize;
        canvas.height = h || maxSize;
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function addNewProductFromOwner() {
  if (!ownerUnlocked) return alert("Only Owner can add products.");
  const name = document.getElementById("newProdName").value.trim();
  const pack = document.getElementById("newProdPack").value.trim() || "Standard Pack";
  const cat = document.getElementById("newProdCat").value;
  const subcat = document.getElementById("newProdSubcat").value.trim() || "General";
  const price = Number(document.getElementById("newProdPrice").value);
  const fileInput = document.getElementById("newProdPicFile");

  if (!name) return alert("Please enter product name.");
  if (!price || price <= 0) return alert("Please enter valid MRP amount greater than 0.");

  let customPic = null;
  if (fileInput && fileInput.files && fileInput.files[0]) {
    try { customPic = await compressImageFile(fileInput.files[0]); }
    catch { return alert("Could not read uploaded photo."); }
  }

  const nextId = items.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
  items.unshift({
    id: nextId, cat, subcat, name, pack, price,
    stockStatus: "IN_STOCK", picKey: defaultPicForCat(cat), customPic
  });

  document.getElementById("newProdName").value = "";
  document.getElementById("newProdPack").value = "";
  document.getElementById("newProdSubcat").value = "";
  document.getElementById("newProdPrice").value = "";
  if (fileInput) fileInput.value = "";
  save();
}

function updateItemPrice(id) {
  if (!ownerUnlocked) return alert("Only Owner can update MRP.");
  const input = document.getElementById(`mrpInput_${id}`);
  if (!input) return;
  const newPrice = Number(input.value);
  if (!newPrice || newPrice <= 0) return alert("Please enter a valid MRP greater than 0.");
  items = items.map(x => x.id === id ? { ...x, price: newPrice } : x);
  save();
}

function setItemStockStatus(id, stockStatus) {
  if (!ownerUnlocked) return alert("Only Owner can update stock status.");
  items = items.map(x => x.id === id ? { ...x, stockStatus, inStock: stockStatus !== "OUT_OF_STOCK" } : x);
  save();
}

function triggerItemPicUpload(id) {
  if (!ownerUnlocked) return alert("Only Owner can upload item photo.");
  pendingUploadItemId = id;
  const fileEl = document.getElementById("ownerPicFileInput");
  if (fileEl) { fileEl.value = ""; fileEl.click(); }
}

async function handleOwnerPicUpload(event) {
  const file = event.target.files && event.target.files[0];
  const itemId = pendingUploadItemId;
  pendingUploadItemId = null;
  if (!file || !itemId) return;
  try {
    const dataUrl = await compressImageFile(file);
    items = items.map(x => x.id === itemId ? { ...x, customPic: dataUrl } : x);
    save();
  } catch {
    alert("Unable to upload image.");
  }
}

function resetItemPic(id) {
  if (!ownerUnlocked) return alert("Only Owner can reset photo.");
  items = items.map(x => x.id === id ? { ...x, customPic: null } : x);
  save();
}

function removeItem(id) {
  if (!ownerUnlocked) return alert("Only Owner can remove items.");
  const target = items.find(x => x.id === id);
  if (!target) return;
  if (!confirm(`Remove "${target.name} (${target.pack})" from store?`)) return;
  items = items.filter(x => x.id !== id);
  delete cart[id];
  delete bulkBasket[id];
  save();
}

function getLocalDateISO(d = new Date()) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function getOrderDateISO(o) {
  if (o.createdDate) return o.createdDate;
  if (o.scheduledDate) return o.scheduledDate;
  return getLocalDateISO(new Date());
}

function toggleCustomDateAndRender() {
  const period = (document.getElementById("ownerPeriodSelect") || {}).value || "ALL_TIME";
  const box = document.getElementById("customDateRangeBox");
  if (box) box.style.display = period === "CUSTOM" ? "grid" : "none";
  const today = getLocalDateISO();
  const fromEl = document.getElementById("ownerFromDate");
  const toEl = document.getElementById("ownerToDate");
  if (fromEl && !fromEl.value) fromEl.value = today;
  if (toEl && !toEl.value) toEl.value = today;
  renderOrders();
}

function getOwnerFilteredOrders() {
  const typeSel = (document.getElementById("ownerTypeSelect") || {}).value || "ALL";
  const periodSel = (document.getElementById("ownerPeriodSelect") || {}).value || "ALL_TIME";
  const fromDate = (document.getElementById("ownerFromDate") || {}).value || "";
  const toDate = (document.getElementById("ownerToDate") || {}).value || "";
  const ownerQuery = (document.getElementById("ownerOrderSearch") || {}).value || "";

  const todayStr = getLocalDateISO(new Date());
  const monthPrefix = todayStr.slice(0, 7);
  const yearPrefix = todayStr.slice(0, 4);

  const periodAndTypeMatched = orders.filter(o => {
    const orderDate = getOrderDateISO(o);
    let matchesPeriod = true;
    if (periodSel === "TODAY") matchesPeriod = orderDate === todayStr;
    else if (periodSel === "THIS_MONTH") matchesPeriod = orderDate.startsWith(monthPrefix);
    else if (periodSel === "THIS_YEAR") matchesPeriod = orderDate.startsWith(yearPrefix);
    else if (periodSel === "CUSTOM") {
      if (fromDate && orderDate < fromDate) matchesPeriod = false;
      if (toDate && orderDate > toDate) matchesPeriod = false;
    }

    const effectiveTypeFilter = typeSel !== "ALL" ? typeSel : ownerOrderFilter;
    const matchesType =
      effectiveTypeFilter === "ALL" ||
      (effectiveTypeFilter === "PAID" && o.status === "PAID") ||
      ((o.type || "REGULAR") === effectiveTypeFilter);

    return matchesPeriod && matchesType;
  });

  return filterOrdersList(periodAndTypeMatched, ownerQuery, "ALL");
}

function renderOwnerReportSummary(filteredList) {
  const box = document.getElementById("ownerReportSummary");
  const hisabEl = document.getElementById("ownerCashUpiHisab");
  const itemSoldEl = document.getElementById("ownerItemSoldSummary");

  const count = filteredList.length;
  const grossSum = filteredList.reduce((s, o) => s + (o.gross ?? o.total ?? 0), 0);
  const discountSum = filteredList.reduce((s, o) => s + (o.discount || 0), 0);
  const netSum = filteredList.reduce((s, o) => s + (o.total ?? 0), 0);

  if (box) {
    box.innerHTML = `
      <div class="summary-cell"><span>Filtered Orders</span><strong>${count}</strong></div>
      <div class="summary-cell"><span>Gross MRP</span><strong>₹${grossSum}</strong></div>
      <div class="summary-cell"><span>Total Discount</span><strong>−₹${discountSum}</strong></div>
      <div class="summary-cell"><span>Net Order Value</span><strong>₹${netSum}</strong></div>
    `;
  }

  const paidList = filteredList.filter(o => o.status === "PAID");
  const upiPaidList = paidList.filter(o => (o.paymentMode || "UPI") === "UPI");
  const cashPaidList = paidList.filter(o => o.paymentMode === "CASH");
  const activeUnpaidList = filteredList.filter(o => o.status !== "PAID" && o.status !== "REJECTED");

  const upiSum = upiPaidList.reduce((s, o) => s + (o.total ?? 0), 0);
  const cashSum = cashPaidList.reduce((s, o) => s + (o.total ?? 0), 0);
  const totalCollectedSum = upiSum + cashSum;
  const pendingDueSum = activeUnpaidList.reduce((s, o) => s + (o.total ?? 0), 0);

  if (hisabEl) {
    hisabEl.innerHTML = `
      <div class="hisab-box">
        <span>Cash Collected (${cashPaidList.length})</span>
        <strong style="color:#991b1b;">₹${cashSum}</strong>
      </div>
      <div class="hisab-box">
        <span>UPI / Online (${upiPaidList.length})</span>
        <strong style="color:var(--green);">₹${upiSum}</strong>
      </div>
      <div class="hisab-box">
        <span>Total Cash + UPI</span>
        <strong style="color:var(--red-dark);">₹${totalCollectedSum}</strong>
      </div>
      <div class="hisab-box">
        <span>Pending / Due (${activeUnpaidList.length})</span>
        <strong style="color:var(--amber);">₹${pendingDueSum}</strong>
      </div>
    `;
  }

  if (itemSoldEl) {
    const qtyMap = {};
    filteredList.filter(o => o.status !== "REJECTED").forEach(o => {
      (o.items || []).forEach(it => {
        const key = `${it.name} (${it.pack})`;
        if (!qtyMap[key]) qtyMap[key] = { qty: 0, amount: 0 };
        qtyMap[key].qty += Number(it.qty) || 0;
        qtyMap[key].amount += (Number(it.price) || 0) * (Number(it.qty) || 0);
      });
    });
    const entries = Object.entries(qtyMap);
    itemSoldEl.innerHTML = `<div style="font-weight:900;color:var(--red-dark);margin-bottom:6px;">Item-Wise Quantity Hisab (Non-Rejected Orders)</div>` + (
      entries.length
        ? entries.map(([label, info]) => `
            <div style="display:flex;justify-content:space-between;font-size:12.5px;padding:3px 0;">
              <span><strong>${escapeHtml(label)}</strong></span>
              <span>Qty: <strong>${info.qty}</strong> • ₹${info.amount}</span>
            </div>
          `).join("")
        : `<div style="color:var(--muted);font-size:12.5px;">No active item quantities in selected filter.</div>`
    );
  }
}

function csvEscape(val) {
  return `"${String(val ?? "").replace(/"/g, '""')}"`;
}

function exportOrdersCSV(useFiltered = true) {
  const listToExport = useFiltered ? getOwnerFilteredOrders() : orders;
  if (!listToExport.length) return alert("No orders available to export.");
  const headers = [
    "Order ID", "Type", "Order Date", "Scheduled Date", "Customer Name", "Phone",
    "Items", "Gross MRP (INR)", "Discount (INR)", "Net Payable (INR)", "Payment Mode", "Status"
  ];
  const rows = listToExport.map(o => [
    o.id, o.type || "REGULAR", getOrderDateISO(o), o.scheduledDate || "", o.name || "", o.phone || "",
    (o.items || []).map(i => `${i.name} (${i.pack}) x${i.qty}`).join("; "),
    o.gross ?? o.total ?? 0, o.discount || 0, o.total ?? 0, o.paymentMode || "-", o.status || ""
  ]);
  const csvContent = "\uFEFF" + [headers, ...rows].map(r => r.map(csvEscape).join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Satvik_Dairy_${useFiltered ? "Filtered" : "All"}_Orders_${getLocalDateISO()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportOrdersJSON() {
  const payload = {
    exportedAt: new Date().toISOString(),
    store: "Satvik Dairy (Amul Preferred Outlet)",
    storeNotice, bookingManuallyDisabled, visitShopMessage, orders
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Satvik_Dairy_Backup_${getLocalDateISO()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function renderStoreNotice() {
  ["homeStoreNotice", "menuStoreNotice", "cartStoreNotice"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = storeNotice;
  });
  const input = document.getElementById("ownerNoticeInput");
  if (input && document.activeElement !== input) input.value = storeNotice;
}

function saveStoreNotice() {
  if (!ownerUnlocked) return alert("Only Owner can edit store notice.");
  const val = document.getElementById("ownerNoticeInput").value.trim();
  storeNotice = val || DEFAULT_NOTICE;
  localStorage.setItem("satvik_apo_v20_notice", storeNotice);
  renderStoreNotice();
  alert("Store Notice updated.");
}

function showBulkFeedback(msg) {
  const el = document.getElementById("bulkAddFeedback");
  if (!el) return;
  el.textContent = msg;
  el.style.display = "block";
}

function saveCustomerProfile(name, phone, waPhone) {
  if (!name && !phone) return;
  customerProfile = {
    name: name || (customerProfile && customerProfile.name) || "",
    phone: phone || (customerProfile && customerProfile.phone) || "",
    waPhone: waPhone || phone || (customerProfile && customerProfile.waPhone) || ""
  };
  localStorage.setItem("satvik_apo_v20_profile", JSON.stringify(customerProfile));
  applySavedProfileToInputs(false);
}

function clearSavedProfile() {
  customerProfile = null;
  localStorage.removeItem("satvik_apo_v20_profile");
  ["custName", "custPhone", "bulkCustName", "bulkCustPhone"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  renderProfileBars();
}

function applySavedProfileToInputs(overwriteIfEmptyOnly = true) {
  if (!customerProfile) return;
  const cn = document.getElementById("custName");
  const cp = document.getElementById("custPhone");
  const bn = document.getElementById("bulkCustName");
  const bp = document.getElementById("bulkCustPhone");
  if (cn && (!overwriteIfEmptyOnly || !cn.value) && customerProfile.name) cn.value = customerProfile.name;
  if (cp && (!overwriteIfEmptyOnly || !cp.value) && customerProfile.phone) cp.value = customerProfile.phone;
  if (bn && (!overwriteIfEmptyOnly || !bn.value) && customerProfile.name) bn.value = customerProfile.name;
  if (bp && (!overwriteIfEmptyOnly || !bp.value) && customerProfile.phone) bp.value = customerProfile.phone;
}

function renderProfileBars() {
  const html = customerProfile && (customerProfile.name || customerProfile.phone)
    ? `<span>Saved Profile: <strong>${escapeHtml(customerProfile.name || "Customer")}</strong> • ${escapeHtml(customerProfile.phone || "")}</span><button type="button" class="btn-small" onclick="clearSavedProfile()">Clear Saved</button>`
    : "";
  ["cartProfileBar", "bulkProfileBar"].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.innerHTML = html; el.style.display = html ? "flex" : "none"; }
  });
}

function getLastRegularOrder() {
  return orders.find(o => (o.type || "REGULAR") !== "BULK" && o.status !== "REJECTED");
}

function renderLastOrderBanners() {
  const lastReg = getLastRegularOrder();
  const html = lastReg ? `
    <div>
      <strong>Quick Repeat Last Order (#${escapeHtml(lastReg.id)} • ₹${Number(lastReg.total || 0)})</strong><br>
      <small>${lastReg.items.map(i => `${escapeHtml(i.name)} x${Number(i.qty || 0)}`).join(", ")}</small>
    </div>
    <button type="button" class="btn-primary" style="width:auto;padding:8px 13px;font-size:12px;" onclick="oneTapRepeat('${escapeAttr(lastReg.id)}')">
      Repeat Last Order →
    </button>
  ` : "";

  ["menuLastOrderBanner", "cartLastOrderBanner"].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.innerHTML = html; el.style.display = lastReg && !bookingManuallyDisabled ? "flex" : "none"; }
  });
}

function isRegularOrderWindowOpen() {
  if (bookingManuallyDisabled) return false;
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  return mins >= (7 * 60 + 30) && mins <= (22 * 60);
}

function renderTimingBanners() {
  const open = isRegularOrderWindowOpen();
  const msg = bookingManuallyDisabled
    ? "Visit Our Shop — Online regular booking is disabled by owner."
    : open
      ? "● Regular Day-to-Day Ordering Active (7:30 AM – 10:00 PM) • 5-Min Pickup Ready."
      : "✕ Regular Day-to-Day Ordering Closed. Regular orders are accepted only between 7:30 AM and 10:00 PM. (Bulk orders open 24×7.)";

  const chip = document.getElementById("homeLiveChip");
  const chipText = document.getElementById("homeLiveText");
  if (chip && chipText) {
    chip.className = "status-chip " + (open ? "chip-open" : "chip-closed");
    chipText.textContent = bookingManuallyDisabled
      ? "Visit Our Shop • Booking Disabled"
      : open
        ? "Regular Ordering Open (7:30 AM – 10:00 PM)"
        : "Regular Orders Closed • Bulk Open 24×7";
  }

  ["regularTimingBanner", "cartTimingBanner"].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.className = "timing-note " + (open ? "t-ok" : "t-closed"); el.textContent = msg; }
  });
}

function toggleBulkTerms() {
  const accepted = document.getElementById("bulkTermsAccept").checked;
  const panel = document.getElementById("bulkTermsPanel");
  const badge = document.getElementById("termsUnlockBadge");
  if (panel) panel.classList.toggle("accepted-state", accepted);
  if (badge) badge.textContent = accepted ? "ACCEPTED • UNLOCKED" : "LOCKED • ACCEPT TO UNLOCK";
  document.getElementById("bulkFormContent").style.display = accepted ? "block" : "none";
  if (accepted) {
    initBulkForm();
    applySavedProfileToInputs(true);
    renderProfileBars();
    renderBulkCats();
    renderBulkMenuCatalog();
    renderBulkBasketAndBreakdown();
  }
}

function getMinBulkDateStr() {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return getLocalDateISO(d);
}

function initBulkForm() {
  const minDate = getMinBulkDateStr();
  const dateInput = document.getElementById("bulkDate");
  if (dateInput) {
    dateInput.min = minDate;
    if (!dateInput.value || dateInput.value < minDate) dateInput.value = minDate;
  }
}

function renderBulkCats() {
  const bar = document.getElementById("bulkCatBar");
  if (!bar) return;
  const cats = ["All", ...new Set(items.map(i => i.cat))];
  if (!cats.includes(activeBulkCat)) activeBulkCat = "All";
  bar.innerHTML = cats.map(c =>
    `<button type="button" class="cat-btn ${activeBulkCat === c ? "active" : ""}" onclick="selectBulkCat('${escapeAttr(c)}')">${escapeHtml(c)}</button>`
  ).join("");
}

function selectBulkCat(c) {
  activeBulkCat = c;
  renderBulkCats();
  renderBulkMenuCatalog();
}

function addBulkQtyDirect(prodId, addQty = 1) {
  const prod = items.find(x => x.id === prodId);
  if (!prod) return;
  if (normalizeStockStatus(prod) === "OUT_OF_STOCK") {
    return alert("This item is currently Out of Stock.");
  }
  const inc = Math.max(1, Number(addQty) || 1);
  const existed = Boolean(bulkBasket[prodId]);
  bulkBasket[prodId] = (bulkBasket[prodId] || 0) + inc;
  renderBulkMenuCatalog();
  renderBulkBasketAndBreakdown();
  showBulkFeedback(
    existed
      ? `Updated "${prod.name} (${prod.pack})": bulk qty is now ${bulkBasket[prodId]}.`
      : `Added ${inc} × "${prod.name} (${prod.pack})" to bulk basket.`
  );
}

function renderBulkMenuCatalog() {
  const container = document.getElementById("bulkMenuContainer");
  if (!container) return;
  const q = ((document.getElementById("bulkSearchBox") || {}).value || "").toLowerCase().trim();
  const filtered = items.filter(i => {
    const matchC = activeBulkCat === "All" || i.cat === activeBulkCat;
    const matchQ = !q || i.name.toLowerCase().includes(q) || i.subcat.toLowerCase().includes(q) || i.pack.toLowerCase().includes(q);
    return matchC && matchQ;
  });

  const bySub = {};
  filtered.forEach(item => {
    const key = `${item.cat} • ${item.subcat}`;
    if (!bySub[key]) bySub[key] = [];
    bySub[key].push(item);
  });

  container.innerHTML = Object.entries(bySub).map(([subTitle, rows]) => `
    <div class="subcat-heading">${escapeHtml(subTitle)}</div>
    ${rows.map(item => {
      const qty = bulkBasket[item.id] || 0;
      const st = normalizeStockStatus(item);
      const idNum = Number(item.id);
      const ctrl = st === "OUT_OF_STOCK"
        ? `<span style="font-size:11px;font-weight:800;color:#b91c1c;">Out of Stock</span>`
        : qty === 0
          ? `<div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
               <button type="button" class="add-btn" onclick="addBulkQtyDirect(${idNum}, 1)">+ Add</button>
               <button type="button" class="btn-small" onclick="addBulkQtyDirect(${idNum}, 10)">+10</button>
             </div>`
          : `<div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
               <div class="qty-ctrl">
                 <button type="button" onclick="changeBulkQty(${idNum}, -1)">-</button>
                 <span>${qty}</span>
                 <button type="button" onclick="changeBulkQty(${idNum}, 1)">+</button>
               </div>
               <button type="button" class="btn-small" onclick="addBulkQtyDirect(${idNum}, 10)">+10</button>
             </div>`;
      return `
        <div class="menu-row">
          <div class="menu-left">
            <div class="prod-pic">${renderItemPic(item)}</div>
            <div>
              <div class="item-title">${escapeHtml(item.name)} ${getStockBadgeHtml(item)}</div>
              <div class="item-pack">${escapeHtml(item.pack)}</div>
              <div class="item-price">MRP ₹${Number(item.price || 0)}</div>
            </div>
          </div>
          <div>${ctrl}</div>
        </div>
      `;
    }).join("")}
  `).join("") || `<p style="color:var(--muted);font-size:13px;">No items found.</p>`;
}

function changeBulkQty(prodId, delta) {
  bulkBasket[prodId] = Math.max(0, (bulkBasket[prodId] || 0) + delta);
  if (bulkBasket[prodId] === 0) delete bulkBasket[prodId];
  renderBulkMenuCatalog();
  renderBulkBasketAndBreakdown();
}

function getBulkBasketBreakdown() {
  const entries = Object.entries(bulkBasket).map(([id, qty]) => {
    const prod = items.find(x => x.id === Number(id));
    if (!prod) return null;
    return { id: prod.id, name: prod.name, pack: prod.pack, cat: prod.cat, price: prod.price, qty, sub: prod.price * qty };
  }).filter(Boolean);

  const gross = entries.reduce((s, x) => s + x.sub, 0);
  const nonMilkGross = entries.filter(x => x.cat.toLowerCase() !== "milk").reduce((s, x) => s + x.sub, 0);
  const slabs = nonMilkGross > 1000 ? Math.floor(nonMilkGross / 1000) : 0;
  const discount = slabs * 10;
  const net = Math.max(0, gross - discount);
  const nextSlabTarget = slabs === 0 ? 1001 : (slabs + 1) * 1000;
  const neededForNextSlab = Math.max(0, nextSlabTarget - nonMilkGross);

  return { entries, gross, nonMilkGross, slabs, discount, net, nextSlabTarget, neededForNextSlab };
}

function renderBulkBasketAndBreakdown() {
  const { entries, gross, nonMilkGross, slabs, discount, net, nextSlabTarget, neededForNextSlab } = getBulkBasketBreakdown();
  const listEl = document.getElementById("bulkBasketList");
  const boxEl = document.getElementById("bulkBreakdownBox");
  const slabBanner = document.getElementById("bulkSlabLiveBanner");
  const progLabel = document.getElementById("slabProgressLabel");
  const progPct = document.getElementById("slabProgressPct");
  const progFill = document.getElementById("slabProgressFill");

  const pct = Math.min(100, Math.round((nonMilkGross / Math.max(1, nextSlabTarget)) * 100));
  if (progLabel) progLabel.textContent = `Non-Milk Slab Progress: ₹${nonMilkGross} / ₹${nextSlabTarget}`;
  if (progPct) progPct.textContent = `${pct}%`;
  if (progFill) progFill.style.width = `${pct}%`;

  if (slabBanner) {
    if (slabs > 0) {
      slabBanner.className = "slab-live-banner unlocked";
      slabBanner.textContent = `Active Discount: ${slabs} slab${slabs > 1 ? "s" : ""} unlocked (−₹${discount} saved). Add ₹${neededForNextSlab} more in non-milk items for the next ₹10 slab.`;
    } else {
      slabBanner.className = "slab-live-banner";
      slabBanner.textContent = `Auto Slab Tracker: Non-milk subtotal is ₹${nonMilkGross}. Add ₹${neededForNextSlab} more in non-milk items (above ₹1,000) to unlock ₹10 discount.`;
    }
  }

  listEl.innerHTML = entries.length ? entries.map(x => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #fce7ea;gap:8px;">
      <div>
        <strong style="font-size:13px;">${escapeHtml(x.name)}</strong> <small style="color:var(--muted);">(${escapeHtml(x.pack)} • ${escapeHtml(x.cat)})</small><br>
        <small style="color:var(--muted);">MRP ₹${Number(x.price || 0)} × ${Number(x.qty || 0)}</small>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <div class="qty-ctrl">
          <button onclick="changeBulkQty(${Number(x.id)}, -1)">-</button>
          <span>${Number(x.qty || 0)}</span>
          <button onclick="changeBulkQty(${Number(x.id)}, 1)">+</button>
        </div>
        <strong style="min-width:64px;text-align:right;">₹${Number(x.sub || 0)}</strong>
      </div>
    </div>
  `).join("") : `<p style="color:var(--muted);font-size:12.5px;">Bulk basket is empty. Tap "+ Add" or "+10" on any item above.</p>`;

  boxEl.innerHTML = `
    <div class="breakdown-line"><span>MRP Subtotal (All Bulk Items)</span><strong>₹${gross}</strong></div>
    <div class="breakdown-line"><span>Non-Milk Eligible Subtotal</span><span>₹${nonMilkGross}</span></div>
    <div class="breakdown-line"><span>Bulk Discount</span><strong style="color:var(--green);">−₹${discount}</strong></div>
    <div class="breakdown-line breakdown-total"><span>Final Payable Amount</span><span>₹${net}</span></div>
  `;
}

function formatWhatsAppSummary(o) {
  const isBulk = o.type === "BULK";
  const lines = [
    `*Satvik Dairy (Amul Preferred Outlet) — Order Summary*`,
    `Order ID: *#${o.id}* (${isBulk ? "BULK ORDER" : "REGULAR ORDER"})`,
    `Status: *${o.status}*${o.paymentMode ? ` (${o.paymentMode})` : ""}`,
    isBulk && o.scheduledDate ? `Scheduled Date: *${o.scheduledDate}*` : "",
    o.slot ? `Pickup Slot: *${o.slot}*` : "",
    `Customer: ${o.name} (${o.phone})`,
    `Items: ${o.items.map(i => `${i.name} (${i.pack}) x${i.qty}`).join(", ")}`,
    isBulk
      ? `MRP: ₹${o.gross ?? o.total} | Discount: -₹${o.discount || 0} | Payable: *₹${o.total}*`
      : `Total MRP: *₹${o.total}*`,
    `Shop Address: ${SHOP_ADDRESS}`,
    `Google Maps: ${MAPS_LINK}`,
    `Google Review: ${GOOGLE_REVIEW_URL}`
  ].filter(Boolean);
  return lines.join("\n");
}

function openDirectWhatsAppSummary(orderId) {
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  window.open(`[https://wa.me/$](https://wa.me/$){SHOP_WA_NUMBER}?text=${encodeURIComponent(formatWhatsAppSummary(order))}`, "_blank");
}

function openModalOrderWhatsApp() {
  if (!lastReviewedOrderId) return;
  openDirectWhatsAppSummary(lastReviewedOrderId);
}

function submitBulkBasketOrder() {
  if (!document.getElementById("bulkTermsAccept").checked) return alert("Please accept the Bulk Order Terms & Conditions first.");
  const minDate = getMinBulkDateStr();
  const selectedDate = document.getElementById("bulkDate").value;
  const name = document.getElementById("bulkCustName").value.trim();
  const phone = document.getElementById("bulkCustPhone").value.trim();
  const { entries, gross, discount, net } = getBulkBasketBreakdown();

  if (!selectedDate || selectedDate < minDate) return alert(`Bulk order requires at least 2 days advance booking (${minDate} or later).`);
  if (!entries.length) return alert("Please add at least one item to the bulk basket.");
  if (!name || phone.length < 10) return alert("Please enter your name and 10-digit mobile number.");

  saveCustomerProfile(name, phone, phone);
  const orderId = "BLK" + Math.floor(1000 + Math.random() * 9000);
  const newOrder = {
    id: orderId, type: "BULK", createdDate: getLocalDateISO(),
    scheduledDate: selectedDate, name, phone, items: entries,
    gross, discount, total: net, status: "PENDING"
  };
  orders.unshift(newOrder);
  bulkBasket = {};
  save();
  syncToGoogleSheet({ action: "saveOrder", order: newOrder });
  triggerIncomingOrderAlert(newOrder, "NEW_ORDER");

  document.getElementById("bulkPaymentPanel").innerHTML = `
    <div class="pay-box">
      <div style="font-weight:800;color:var(--red-dark);font-size:14px;">Bulk Order #${escapeHtml(orderId)} Sent to Shop!</div>
      <p style="font-size:12.5px;margin:6px 0;">Owner will review/accept your order shortly. Once accepted, choose <strong>Online UPI</strong> or <strong>Cash on Pickup</strong> in <strong>Orders &amp; Cart</strong>.</p>
      <button type="button" class="btn-primary" style="width:auto;padding:8px 14px;" onclick="showPage('cart')">Track Order &amp; Payment Options →</button>
    </div>
  `;
}

/* Customer confirms Online Payment -> triggers Owner Notification + starts 5-Minute Countdown */
function confirmPayment(orderId, paymentMode = "UPI") {
  let updatedOrder = null;
  const readyAt = Date.now() + 5 * 60 * 1000;
  orders = orders.map(o => {
    if (o.id !== orderId) return o;
    updatedOrder = {
      ...o,
      status: "PAID",
      paymentMode,
      pickupReadyAt: readyAt
    };
    return updatedOrder;
  });
  save();
  if (updatedOrder) {
    syncToGoogleSheet({ action: "saveOrder", order: updatedOrder });
    triggerIncomingOrderAlert(updatedOrder, "PAYMENT_RECEIVED");
  }
  openReviewModal(orderId);
}

/* Customer chooses Cash on Pickup -> notifies Owner + starts 5-Minute Countdown */
function selectCashOnPickup(orderId) {
  let updatedOrder = null;
  const readyAt = Date.now() + 5 * 60 * 1000;
  orders = orders.map(o => {
    if (o.id !== orderId) return o;
    updatedOrder = {
      ...o,
      status: "CASH_ON_PICKUP",
      paymentMode: "CASH_ON_PICKUP",
      pickupReadyAt: readyAt
    };
    return updatedOrder;
  });
  save();
  if (updatedOrder) {
    syncToGoogleSheet({ action: "saveOrder", order: updatedOrder });
    triggerIncomingOrderAlert(updatedOrder, "PAYMENT_RECEIVED");
  }
  openReviewModal(orderId);
}

function normalizeWhatsAppPhone(raw) {
  const digits = (raw || "").replace(/\D/g, "");
  return digits.length === 10 ? "91" + digits : digits;
}

function sendOptionalWhatsAppReceipt(orderId, inputId) {
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  const inputEl = document.getElementById(inputId);
  const rawPhone = inputEl ? inputEl.value.trim() : order.phone;
  const waPhone = normalizeWhatsAppPhone(rawPhone);
  if (!waPhone || waPhone.length < 10) return alert("Please enter a valid WhatsApp mobile number.");
  saveCustomerProfile(order.name, order.phone, rawPhone);
  window.open(`[https://wa.me/$](https://wa.me/$){waPhone}?text=${encodeURIComponent(formatWhatsAppSummary(order))}`, "_blank");
}

function oneTapRepeat(orderId) {
  if (bookingManuallyDisabled) return alert("Visit Our Shop — Online regular booking is currently disabled.");
  const target = orders.find(o => o.id === orderId);
  if (!target) return;
  cart = {};
  target.items.forEach(it => {
    const catalogItem = items.find(m => m.id === it.id);
    if (catalogItem && normalizeStockStatus(catalogItem) !== "OUT_OF_STOCK") {
      cart[it.id] = it.qty;
    }
  });
  renderMenu();
  renderCart();
  showPage("cart");
}

function clearCart() {
  if (!Object.keys(cart).length) return;
  cart = {};
  renderMenu();
  renderCart();
}

function save() {
  localStorage.setItem("satvik_apo_v20_items", JSON.stringify(items));
  localStorage.setItem("satvik_apo_v20_orders", JSON.stringify(orders));
  renderAll();
}

function showPage(page) {
  if (page === "owner" && !hasOwnerAccessParam() && !hasAnyOperatorAccess()) {
    page = "home";
  }
  ["home", "menu", "bulk", "cart", "owner"].forEach(p => {
    const el = document.getElementById("page" + p.charAt(0).toUpperCase() + p.slice(1));
    if (el) el.style.display = page === p ? "block" : "none";
    const tab = document.getElementById("tab" + p.charAt(0).toUpperCase() + p.slice(1));
    if (tab) tab.classList.toggle("active", page === p);
  });
  updateOwnerTabVisibility();
  document.getElementById("cartFooter").style.display = page === "home" ? "none" : "flex";
}

function renderCats() {
  const cats = ["All", ...new Set(items.map(i => i.cat))];
  if (!cats.includes(activeCat)) activeCat = "All";
  document.getElementById("catBar").innerHTML = cats.map(c =>
    `<button class="cat-btn ${activeCat === c ? "active" : ""}" onclick="selectCat('${escapeAttr(c)}')">${escapeHtml(c)}</button>`
  ).join("");
  renderSubcats();
}

function selectCat(c) {
  activeCat = c;
  activeSubcat = "All";
  renderCats();
  renderMenu();
}

function renderSubcats() {
  const pool = activeCat === "All" ? items : items.filter(i => i.cat === activeCat);
  const subs = ["All", ...new Set(pool.map(i => i.subcat))];
  if (!subs.includes(activeSubcat)) activeSubcat = "All";
  document.getElementById("subcatBar").innerHTML = subs.map(s =>
    `<button class="subcat-btn ${activeSubcat === s ? "active" : ""}" onclick="selectSubcat('${escapeAttr(s)}')">${escapeHtml(s)}</button>`
  ).join("");
}

function selectSubcat(s) {
  activeSubcat = s;
  renderSubcats();
  renderMenu();
}

function renderMenu() {
  const q = (document.getElementById("searchBox").value || "").toLowerCase().trim();
  const filtered = items.filter(i => {
    const matchC = activeCat === "All" || i.cat === activeCat;
    const matchS = activeSubcat === "All" || i.subcat === activeSubcat;
    const matchQ = !q || i.name.toLowerCase().includes(q) || i.subcat.toLowerCase().includes(q) || i.pack.toLowerCase().includes(q);
    return matchC && matchS && matchQ;
  });

  const bySub = {};
  filtered.forEach(item => {
    const key = `${item.cat} • ${item.subcat}`;
    if (!bySub[key]) bySub[key] = [];
    bySub[key].push(item);
  });

  document.getElementById("menuContainer").innerHTML = Object.entries(bySub).map(([subTitle, rows]) => `
    <div class="subcat-heading">${escapeHtml(subTitle)}</div>
    ${rows.map(item => {
      const qty = cart[item.id] || 0;
      const st = normalizeStockStatus(item);
      const ctrl = bookingManuallyDisabled
        ? `<a class="btn-secondary-link" href="${escapeAttr(MAPS_LINK)}" target="_blank">Visit Shop</a>`
        : st === "OUT_OF_STOCK"
          ? `<span style="font-size:11px;font-weight:800;color:#b91c1c;">Out of Stock</span>`
          : qty === 0
            ? `<button class="add-btn" onclick="changeQty(${Number(item.id)}, 1)">+ Add</button>`
            : `<div class="qty-ctrl">
                 <button onclick="changeQty(${Number(item.id)}, -1)">-</button>
                 <span>${qty}</span>
                 <button onclick="changeQty(${Number(item.id)}, 1)">+</button>
               </div>`;
      return `
        <div class="menu-row">
          <div class="menu-left">
            <div class="prod-pic">${renderItemPic(item)}</div>
            <div>
              <div class="item-title">${escapeHtml(item.name)} ${getStockBadgeHtml(item)}</div>
              <div class="item-pack">${escapeHtml(item.pack)}</div>
              <div class="item-price">MRP ₹${Number(item.price || 0)}</div>
            </div>
          </div>
          <div>${ctrl}</div>
        </div>
      `;
    }).join("")}
  `).join("") || `<p style="color:var(--muted);font-size:13px;">No items found.</p>`;
}

function changeQty(id, delta) {
  if (bookingManuallyDisabled && delta > 0) return alert("Visit Our Shop — Online regular booking is currently disabled.");
  const target = items.find(x => x.id === id);
  if (delta > 0 && target && normalizeStockStatus(target) === "OUT_OF_STOCK") {
    return alert("This item is currently Out of Stock.");
  }
  cart[id] = Math.max(0, (cart[id] || 0) + delta);
  if (cart[id] === 0) delete cart[id];
  renderMenu();
  renderCart();
}

function getCart() {
  return Object.entries(cart).map(([id, qty]) => {
    const it = items.find(x => x.id === Number(id));
    return it ? { id: it.id, name: it.name, pack: it.pack, cat: it.cat, price: it.price, qty, sub: it.price * qty } : null;
  }).filter(Boolean);
}

function renderCart() {
  const list = getCart();
  const cnt = list.reduce((s, x) => s + x.qty, 0);
  const tot = list.reduce((s, x) => s + x.sub, 0);
  document.getElementById("topCartBadge").textContent = cnt;
  document.getElementById("footerItems").textContent = cnt;
  document.getElementById("footerAmount").textContent = tot;

  const clearBtn = document.getElementById("clearCartBtn");
  if (clearBtn) clearBtn.style.display = list.length ? "inline-block" : "none";

  document.getElementById("cartItemsView").innerHTML = list.length
    ? list.map(x => `<div style="display:flex;justify-content:space-between;padding:6px 0;"><span>${escapeHtml(x.name)} (${escapeHtml(x.pack)}) x${Number(x.qty)}</span><strong>MRP ₹${Number(x.sub)}</strong></div>`).join("") + `<div style="font-weight:800;color:var(--red);margin-top:8px;">Total MRP: ₹${tot}</div>`
    : `<div style="padding:8px 0;"><p style="color:var(--muted);font-size:13px;margin:0 0 10px;">No regular items selected yet.</p><button type="button" class="btn-small" style="background:var(--red-soft);color:var(--red-dark);border-color:#fecdd3;" onclick="showPage('menu')">Browse Menu →</button></div>`;
}

function placeRegularOrder() {
  if (bookingManuallyDisabled) return alert("Visit Our Shop — Regular booking is currently disabled by the owner.");
  if (!isRegularOrderWindowOpen()) return alert("Regular day-to-day orders are accepted only between 7:30 AM and 10:00 PM.");
  const name = document.getElementById("custName").value.trim();
  const phone = document.getElementById("custPhone").value.trim();
  const slot = document.getElementById("pickupSlot").value;
  const list = getCart();
  if (!list.length) return alert("Please select items from Menu first.");
  if (!name || phone.length < 10) return alert("Enter your name and 10-digit mobile number.");

  saveCustomerProfile(name, phone, phone);
  const tot = list.reduce((s, x) => s + x.sub, 0);
  const newOrder = {
    id: "APO" + Math.floor(1000 + Math.random() * 9000),
    type: "REGULAR", createdDate: getLocalDateISO(),
    name, phone, slot, items: list, gross: tot, discount: 0, total: tot, status: "PENDING"
  };
  orders.unshift(newOrder);
  cart = {};
  save();
  syncToGoogleSheet({ action: "saveOrder", order: newOrder });
  triggerIncomingOrderAlert(newOrder, "NEW_ORDER");
  if (confirm("Order sent to Satvik Dairy! Send WhatsApp summary too?")) {
    openDirectWhatsAppSummary(newOrder.id);
  }
}

function setStatus(id, st, paymentMode = null) {
  if (!canAcceptOrManageOrders()) {
    return alert("Order accept/manage karne ke liye Owner PIN ya Approved Staff login zaroori hai.");
  }
  const target = orders.find(o => o.id === id);
  if (st === "ACCEPTED" && (!target || target.type !== "BULK") && !isRegularOrderWindowOpen()) {
    return alert("Regular orders can only be accepted between 7:30 AM and 10:00 PM.");
  }
  let updatedOrder = null;
  orders = orders.map(o => {
    if (o.id !== id) return o;
    const nextReadyAt = st === "PAID" ? (o.pickupReadyAt || (Date.now() + 5 * 60 * 1000)) : o.pickupReadyAt;
    updatedOrder = {
      ...o,
      status: st,
      paymentMode: st === "PAID" ? (paymentMode || o.paymentMode || "UPI") : o.paymentMode,
      pickupReadyAt: nextReadyAt
    };
    return updatedOrder;
  });
  save();
  if (updatedOrder) syncToGoogleSheet({ action: "saveOrder", order: updatedOrder });
  if (st === "PAID") openReviewModal(id);
}

function filterOrdersList(list, query, filterType) {
  const q = (query || "").toLowerCase().trim();
  return list.filter(o => {
    const matchesFilter =
      filterType === "ALL" ||
      (filterType === "PAID" && o.status === "PAID") ||
      ((o.type || "REGULAR") === filterType);
    const itemsText = o.items.map(i => `${i.name} ${i.pack}`).join(" ").toLowerCase();
    return matchesFilter && (!q || o.id.toLowerCase().includes(q) || (o.name || "").toLowerCase().includes(q) || (o.phone || "").toLowerCase().includes(q) || itemsText.includes(q));
  });
}

function renderFilterButtons(containerId, activeFilter, onSelectFnName) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = ["ALL", "REGULAR", "BULK", "PAID"].map(t =>
    `<button type="button" class="filter-btn ${activeFilter === t ? "active" : ""}" onclick="${onSelectFnName}('${t}')">${t}</button>`
  ).join("");
}

function setCustomerOrderFilter(f) { customerOrderFilter = f; renderOrders(); }
function setOwnerOrderFilter(f) {
  ownerOrderFilter = f;
  const typeSel = document.getElementById("ownerTypeSelect");
  if (typeSel) typeSel.value = f;
  renderOrders();
}

function openReviewModal(orderId) {
  lastReviewedOrderId = orderId;
  document.getElementById("reviewOrderId").textContent = "#" + orderId;
  resetQrImg(document.getElementById("reviewQrImg"), "reviewQrFallback", buildQrUrl(GOOGLE_REVIEW_URL, 150));
  document.getElementById("reviewModalBackdrop").classList.add("show");
}

function closeReviewModal() { document.getElementById("reviewModalBackdrop").classList.remove("show"); }
function resetOrders() {
  if (!ownerUnlocked) return alert("Only Owner can reset orders.");
  orders = [];
  unackedOrderIds = [];
  localStorage.setItem("satvik_apo_v20_unacked_orders", "[]");
  save();
}

function renderOwnerStockList() {
  const el = document.getElementById("ownerStockList");
  if (!el) return;
  const q = ((document.getElementById("ownerStockSearch") || {}).value || "").toLowerCase().trim();
  const filtered = items.filter(m =>
    !q || m.name.toLowerCase().includes(q) || m.pack.toLowerCase().includes(q) || m.cat.toLowerCase().includes(q) || String(m.price).includes(q)
  );

  el.innerHTML = filtered.length ? filtered.map(m => {
    const st = normalizeStockStatus(m);
    const idNum = Number(m.id);
    return `
      <div class="owner-stock-row">
        <div style="display:flex;align-items:center;gap:9px;min-width:190px;flex:1;">
          <div class="prod-pic" style="width:42px;height:42px;">${renderItemPic(m)}</div>
          <div>
            <strong style="font-size:13px;">${escapeHtml(m.name)}</strong> ${getStockBadgeHtml(m)}<br>
            <small style="color:var(--muted);">${escapeHtml(m.pack)} • ${escapeHtml(m.cat)}</small>
          </div>
        </div>
        <div class="owner-stock-controls">
          <span style="font-size:11.5px;font-weight:800;color:var(--muted);">MRP ₹</span>
          <input id="mrpInput_${idNum}" class="mrp-edit-input" type="number" min="1" step="0.5" value="${Number(m.price || 0)}" />
          <button type="button" class="btn-small" onclick="updateItemPrice(${idNum})">Save MRP</button>
          <select class="select-field" style="width:auto;margin-bottom:0;padding:6px 8px;font-size:12px;font-weight:800;" onchange="setItemStockStatus(${idNum}, this.value)">
            <option value="IN_STOCK" ${st === "IN_STOCK" ? "selected" : ""}>In Stock</option>
            <option value="LOW_STOCK" ${st === "LOW_STOCK" ? "selected" : ""}>Low Stock</option>
            <option value="OUT_OF_STOCK" ${st === "OUT_OF_STOCK" ? "selected" : ""}>Out of Stock</option>
          </select>
          <button type="button" class="btn-small" onclick="triggerItemPicUpload(${idNum})">Upload Pic</button>
          ${m.customPic ? `<button type="button" class="btn-small" onclick="resetItemPic(${idNum})">Default Pic</button>` : ""}
          <button type="button" class="btn-danger" onclick="removeItem(${idNum})">Remove</button>
        </div>
      </div>
    `;
  }).join("") : `<p style="color:var(--muted);font-size:13px;">No matching products.</p>`;
}

function renderOrders() {
  document.getElementById("ownerPendingBadge").textContent = orders.filter(o => o.status === "PENDING" || o.status === "PENDING_PAYMENT").length;
  renderFilterButtons("customerOrderFilters", customerOrderFilter, "setCustomerOrderFilter");
  renderFilterButtons("ownerOrderFilters", ownerOrderFilter, "setOwnerOrderFilter");

  const custQuery = (document.getElementById("customerOrderSearch") || {}).value || "";
  const filteredCustOrders = filterOrdersList(orders, custQuery, customerOrderFilter);
  const defaultWaPhone = (customerProfile && customerProfile.waPhone) || "";

  document.getElementById("customerOrderList").innerHTML = filteredCustOrders.length ? filteredCustOrders.map(o => {
    const safeId = escapeAttr(o.id);
    const dispId = escapeHtml(o.id);
    let receiptHtml = renderOrderStepper(o.status);

    if (o.modifiedByOwner) {
      receiptHtml += `<div style="font-size:11.5px;font-weight:800;color:var(--red-dark);margin:4px 0;">* Order quantities/items updated by Satvik Dairy</div>`;
    }

    if (o.type === "BULK") {
      receiptHtml += `
        <div class="breakdown-box" style="background:#fff;margin:8px 0;">
          <div style="font-size:12px;color:var(--muted);">Bulk Order • Date: <strong>${escapeHtml(o.scheduledDate)}</strong> • No Refund on Cancellation</div>
          <div class="breakdown-line"><span>MRP Gross</span><span>₹${Number(o.gross ?? o.total ?? 0)}</span></div>
          <div class="breakdown-line"><span>Discount</span><strong style="color:var(--green);">−₹${Number(o.discount || 0)}</strong></div>
          <div class="breakdown-line breakdown-total"><span>Payable Total</span><span>₹${Number(o.total || 0)}</span></div>
        </div>
      `;
    } else {
      receiptHtml += `<div style="font-weight:800;margin-top:4px;">Total MRP: ₹${Number(o.total || 0)}${o.paymentMode ? ` • ${escapeHtml(o.paymentMode)}` : ""}</div>`;
    }

    if (o.status === "PENDING_PAYMENT" || o.status === "PENDING") {
      receiptHtml += `<p style="font-size:12px;color:var(--amber);margin:6px 0 0;">Waiting for Satvik Dairy to accept or update your order...</p>`;
    }
    if (o.status === "REJECTED") {
      receiptHtml += `<div style="background:#fee2e2;color:#991b1b;padding:8px;border-radius:8px;font-size:12px;margin-top:6px;"><strong>Order Rejected:</strong> Please contact Satvik Dairy (${escapeHtml(SHOP_PHONE)}).</div>`;
    }
    if (o.status === "ACCEPTED") {
      const upi = `upi://pay?pa=${encodeURIComponent(SHOP_UPI_ID)}&pn=${encodeURIComponent("Satvik Dairy")}&am=${Number(o.total || 0)}&cu=INR&tn=${encodeURIComponent(o.id)}`;
      const qr = buildQrUrl(upi, 140);
      const fbId = `accQrFb_${o.id}`;
      receiptHtml += `
        <div class="pay-choice-box">
          <strong style="color:var(--red-dark);font-size:13.5px;">Order Accepted! Choose Payment Mode (Payable: ₹${Number(o.total || 0)})</strong><br>
          <small style="color:var(--muted);">Select Online Payment (UPI) or Cash on Pickup to start your 5-minute pickup countdown.</small>
          <div class="order-actions" style="margin-top:8px;">
            <a href="${escapeAttr(upi)}" class="btn-green">1. Pay Online via UPI App</a>
            <button type="button" class="btn-green" onclick="confirmPayment('${safeId}', 'UPI')">I Paid Online (Notify Shop &amp; Start 5-Min Timer)</button>
            <button type="button" class="btn-secondary" onclick="selectCashOnPickup('${safeId}')">2. Cash on Pickup (Start 5-Min Timer)</button>
          </div>
          <div style="margin-top:8px;">
            <img src="${escapeAttr(qr)}" alt="UPI QR" onerror="handleQrLoadError(this, '${escapeAttr(fbId)}')" style="width:105px;height:105px;background:#fff;padding:4px;border-radius:8px;border:1px solid #fecdd3;" />
            <div id="${escapeAttr(fbId)}" style="display:none;font-size:11px;font-weight:700;color:var(--muted);">UPI ID: ${escapeHtml(SHOP_UPI_ID)}</div>
          </div>
        </div>
      `;
    }
    if (o.status === "PAID" || o.status === "CASH_ON_PICKUP") {
      const waInputId = `waInput_${o.id}`;
      const prefillWa = defaultWaPhone || o.phone || "";
      const readyEnd = Number(o.pickupReadyAt || (Date.now() + 5 * 60 * 1000));
      const modeLabel = escapeHtml(o.paymentMode || (o.status === "CASH_ON_PICKUP" ? "CASH_ON_PICKUP" : "UPI"));
      const paymentStatusText = o.status === "CASH_ON_PICKUP"
        ? "Cash on Pickup Confirmed • Preparing your pack now"
        : o.paymentMode === "CASH"
          ? "Cash Payment Recorded • Preparing your pack now"
          : "Online Payment Received • Preparing your pack now";
      const receiptHeadingText = o.status === "CASH_ON_PICKUP"
        ? "Confirmed — Cash on Pickup!"
        : `Paid (${modeLabel})!`;

      receiptHtml += `
        <div class="countdown-box">
          <div>
            <strong style="color:var(--red-dark);font-size:13px;">5-Minute Express Counter Pickup Countdown</strong><br>
            <small style="color:#374151;">${paymentStatusText}</small>
          </div>
          <span class="countdown-timer-pill" data-countdown-end="${readyEnd}">${formatRemainingCountdown(readyEnd)}</span>
        </div>

        <div class="pickup-receipt">
          <strong>${receiptHeadingText}</strong><br>
          <small>${escapeHtml(SHOP_ADDRESS)}</small><br>
          <div style="margin-top:6px;display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-wa" onclick="openDirectWhatsAppSummary('${safeId}')">Direct WhatsApp Summary</button>
            <a href="javascript:void(0)" onclick="openReviewModal('${safeId}')" style="color:var(--green);font-weight:800;align-self:center;">Open Google Review</a>
          </div>

          <div style="margin-top:8px;">
            <div style="font-size:12px;font-weight:800;color:#14532d;margin-bottom:4px;">Send Summary to Any WhatsApp Number</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <input id="${escapeAttr(waInputId)}" class="input-field" style="flex:1;min-width:160px;margin-bottom:0;padding:8px 10px;font-size:13px;" type="tel" value="${escapeAttr(prefillWa)}" placeholder="Enter WhatsApp Number" />
              <button class="btn-wa" onclick="sendOptionalWhatsAppReceipt('${safeId}', '${escapeAttr(waInputId)}')">Send to WhatsApp</button>
            </div>
          </div>
        </div>
      `;
    }

    const actionRow = [];
    if (o.type !== "BULK") actionRow.push(`<button class="btn-small" onclick="oneTapRepeat('${safeId}')">Repeat Order</button>`);
    actionRow.push(`<button class="btn-small" onclick="openDirectWhatsAppSummary('${safeId}')">WhatsApp Summary</button>`);

    return `
      <div class="order-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong>#${dispId} [${escapeHtml(o.type || "REGULAR")}] • ${escapeHtml(o.name)}</strong>
          <span class="status-badge s-${(o.status === "PAID" || o.status === "CASH_ON_PICKUP") ? "paid" : o.status === "REJECTED" ? "rejected" : "pending"}">${escapeHtml(o.status)}</span>
        </div>
        <div style="font-size:12.5px;margin-top:4px;">${o.items.map(i => `${escapeHtml(i.name)} (${escapeHtml(i.pack)}) x${Number(i.qty)}`).join(", ")}</div>
        ${receiptHtml}
        <div class="order-actions">${actionRow.join("")}</div>
      </div>
    `;
  }).join("") : `<p style="color:var(--muted);font-size:13px;">No matching orders found.</p>`;

  const filteredOwnerOrders = getOwnerFilteredOrders();
  renderOwnerReportSummary(filteredOwnerOrders);

  document.getElementById("ownerOrderList").innerHTML = filteredOwnerOrders.length ? filteredOwnerOrders.map(o => {
    const safeId = escapeAttr(o.id);
    let actionBtns = "";
    if (o.status === "PENDING" || o.status === "PENDING_PAYMENT") {
      actionBtns = `
        <button class="btn-green" onclick="setStatus('${safeId}','ACCEPTED')">Accept &amp; Send for Payment</button>
        <button class="btn-secondary" onclick="openModifyOrderModal('${safeId}')">Modify Order</button>
        <button class="btn-danger" onclick="setStatus('${safeId}','REJECTED')">Reject</button>
      `;
    } else if (o.status === "ACCEPTED" || o.status === "CASH_ON_PICKUP") {
      actionBtns = `
        <button class="btn-secondary" onclick="openModifyOrderModal('${safeId}')">Modify Order</button>
        <button class="btn-green" onclick="setStatus('${safeId}','PAID','UPI')">Mark Paid (UPI)</button>
        <button class="btn-export" onclick="setStatus('${safeId}','PAID','CASH')">Mark Paid (Cash)</button>
        <button class="btn-danger" onclick="setStatus('${safeId}','REJECTED')">Reject</button>
      `;
    }
    const isUnacked = unackedOrderIds.includes(o.id);
    const hasCountdown = (o.status === "PAID" || o.status === "CASH_ON_PICKUP") && o.pickupReadyAt;
    return `
      <div class="order-card ${isUnacked ? "new-order-highlight" : ""}">
        <strong>#${escapeHtml(o.id)} [${escapeHtml(o.type || "REGULAR")}] • ${escapeHtml(o.name)} (${escapeHtml(o.phone)})</strong> ${isUnacked ? `<span class="status-badge s-pending">NEW ALERT</span>` : ""} — <span class="status-badge s-${(o.status === "PAID" || o.status === "CASH_ON_PICKUP") ? "paid" : o.status === "REJECTED" ? "rejected" : "pending"}">${escapeHtml(o.status)}${o.paymentMode ? ` • ${escapeHtml(o.paymentMode)}` : ""}</span>
        <div style="font-size:11.5px;color:var(--muted);margin-top:2px;">Order Date: <strong>${escapeHtml(getOrderDateISO(o))}</strong>${o.scheduledDate ? ` • Scheduled Bulk Date: <strong>${escapeHtml(o.scheduledDate)}</strong>` : ""}${hasCountdown ? ` • Pickup Timer: <strong data-countdown-end="${Number(o.pickupReadyAt)}">${formatRemainingCountdown(o.pickupReadyAt)}</strong>` : ""}</div>
        <div style="font-size:12.5px;margin-top:4px;">${o.items.map(i => `${escapeHtml(i.name)} (${escapeHtml(i.pack)}) x${Number(i.qty)}`).join(", ")} (Payable: ₹${Number(o.total || 0)})</div>
        ${actionBtns ? `<div class="order-actions">${actionBtns}</div>` : ""}
      </div>
    `;
  }).join("") : `<p style="color:var(--muted);font-size:13px;">No matching incoming orders.</p>`;
}

function renderOwner() {
  updateOwnerTabVisibility();
  renderStaffLoginStatus();
  const unlocked = hasAnyOperatorAccess();
  document.getElementById("ownerLockCard").style.display = unlocked ? "none" : "block";
  document.getElementById("ownerDashboard").style.display = unlocked ? "block" : "none";
  if (!unlocked) return;

  const ownerOnlyEl = document.getElementById("ownerOnlyControls");
  const staffCardEl = document.getElementById("ownerStaffManagementCard");
  const catalogSecEl = document.getElementById("ownerCatalogSection");
  const resetBtnEl = document.getElementById("resetOrdersBtn");

  if (ownerOnlyEl) ownerOnlyEl.style.display = ownerUnlocked ? "block" : "none";
  if (staffCardEl) staffCardEl.style.display = ownerUnlocked ? "block" : "none";
  if (catalogSecEl) catalogSecEl.style.display = ownerUnlocked ? "block" : "none";
  if (resetBtnEl) resetBtnEl.style.display = ownerUnlocked ? "inline-block" : "none";

  updateAlertSettingsUI();
  renderIncomingOrderAlert();
  renderVisitShopBanners();
  renderStoreNotice();
  renderCounterPoster();
  renderRatingAndComments();
  if (ownerUnlocked) renderOwnerStaffList();
  renderOrders();
  renderOwnerStockList();
}

function renderAll() {
  updateOwnerTabVisibility();
  updateAlertSettingsUI();
  renderIncomingOrderAlert();
  renderVisitShopBanners();
  renderStoreNotice();
  renderCounterPoster();
  renderTimingBanners();
  renderLastOrderBanners();
  renderRatingAndComments();
  applySavedProfileToInputs(true);
  renderProfileBars();
  initBulkForm();
  renderBulkCats();
  renderBulkMenuCatalog();
  renderBulkBasketAndBreakdown();
  renderCats();
  renderMenu();
  renderCart();
  renderOrders();
  renderOwner();
}

showPage("home");
renderAll();
pullFromGoogleSheet();