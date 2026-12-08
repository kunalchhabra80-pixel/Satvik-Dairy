const OWNER_PIN_PLAIN = "2107";
const OWNER_ACCESS_KEY = "satvik-owner";
const SHEET_WEB_APP_URL = "";
const SHOP_UPI_ID = "7503601243@okbizaxis";
const SHOP_QR_IMAGE_PATH = "upi-qr.png";
const SHOP_PHONE = "+91 75036 01243";
const SHOP_WA_NUMBER = "917503601243";
const SHOP_ADDRESS = "WZ-A1, Ground Floor, Om Vihar, Uttam Nagar West, New Delhi - 110059";
const MAPS_LINK = "https://www.google.com/maps/search/?api=1&query=WZ-A1%2C+Ground+Floor%2C+Om+Vihar%2C+Uttam+Nagar+West%2C+New+Delhi+-+110059";
const GOOGLE_REVIEW_URL = "https://www.google.com/maps/search/?api=1&query=Satvik+Dairy+Om+Vihar+Uttam+Nagar+New+Delhi";
const DEFAULT_NOTICE = "Amul Franchise Store • 100% Real Amul Products • Open: 7:00 AM – 10:30 PM. Regular online orders accepted 7:30 AM – 10:00 PM.";
const DEFAULT_VISIT_SHOP_MSG = "Online regular booking is currently disabled as the owner is unavailable due to urgent work. Please visit our Amul Franchise Store directly.";

/* Firebase Realtime Database Config (Satvik Dairy — Singapore asia-southeast1) */
const FIREBASE_RTDB_CONFIG = {
  projectId: "satvik-dairy",
  databaseURL: "https://satvik-dairy-default-rtdb.asia-southeast1.firebasedatabase.app"
};

let rtdb = null;
let rtdbInitialized = false;
const suppressNextRemoteAlert = new Set();

(function initFirebaseRealtimeDb() {
  try {
    if (!window.firebase || !FIREBASE_RTDB_CONFIG.databaseURL) return;
    if (!firebase.apps || !firebase.apps.length) {
      firebase.initializeApp(FIREBASE_RTDB_CONFIG);
    }
    rtdb = firebase.database();
  } catch (err) {
    console.warn("Firebase RTDB init warning:", err);
  }
})();

const DEFAULT_ABOUT_DATA = {
  heading: "About Satvik Dairy",
  tagline: "Shudhta ka vaada Amul ke saath • 100% Real Amul Products • Fast 5-Min Counter Pickup",
  description: "Satvik Dairy is an official Amul Franchise Store in Om Vihar, Uttam Nagar West, New Delhi. Yahan aapko milta hai 100% real aur fresh Amul ka samaan—shudhta, sahi MRP aur tez pickup ke bharose ke saath.",
  highlights: [
    "100% Real & Fresh Amul Products",
    "Official Amul Franchise Store",
    "Genuine MRP Guarantee",
    "Express 5-Min Pickup"
  ],
  photos: [
    {
      id: "photo-front-default",
      caption: "Shop Front & Signage — WZ-A1, Ground Floor, Om Vihar",
      src: "shop-front.jpg",
      fallbackKind: "front"
    },
    {
      id: "photo-counter-default",
      caption: "Counter & Chiller Section — Express 5-Min Pickup",
      src: "shop-counter.jpg",
      fallbackKind: "counter"
    }
  ]
};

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

function getLocalDateISO(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getOrderDateISO(order) {
  return (order && order.createdDate) || getLocalDateISO();
}

function buildQrUrl(data, size = 150) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`;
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

function makeDefaultShopSvg(kind = "front") {
  const label = kind === "counter" ? "AMUL FRANCHISE • PICKUP COUNTER" : "SATVIK DAIRY • AMUL FRANCHISE";
  const sub = "WZ-A1, Om Vihar, Uttam Nagar West";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="280" viewBox="0 0 520 280">
    <rect width="520" height="280" fill="#fff1f2"/>
    <rect x="24" y="24" width="472" height="232" rx="14" fill="#ffffff" stroke="#c8102e" stroke-width="3"/>
    <rect x="24" y="24" width="472" height="56" rx="12" fill="#c8102e"/>
    <text x="260" y="58" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-size="17" font-weight="bold">${label}</text>
    <text x="260" y="138" text-anchor="middle" fill="#990b22" font-family="Arial,sans-serif" font-size="15" font-weight="bold">Shudhta ka vaada Amul ke saath</text>
    <text x="260" y="168" text-anchor="middle" fill="#374151" font-family="Arial,sans-serif" font-size="13">${sub} • 7:00 AM – 10:30 PM</text>
    <text x="260" y="218" text-anchor="middle" fill="#6b7280" font-family="Arial,sans-serif" font-size="11">Owner can upload custom store photos anytime</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function handleAboutImgError(imgEl, kind = "front") {
  if (!imgEl || imgEl.dataset.fallbackDone === "1") return;
  imgEl.dataset.fallbackDone = "1";
  imgEl.src = makeDefaultShopSvg(kind);
}

const PICS = {
  milk: `<svg viewBox="0 0 64 64"><rect x="16" y="10" width="32" height="44" rx="7" fill="#fff" stroke="#c8102e" stroke-width="2.5"/><path d="M16 28 Q32 20 48 28 L48 48 Q32 40 16 48 Z" fill="#c8102e"/><text x="32" y="39" text-anchor="middle" fill="#fff" font-size="8" font-weight="bold">MILK</text></svg>`,
  dahi: `<svg viewBox="0 0 64 64"><polygon points="18,20 46,20 41,52 23,52" fill="#fff" stroke="#c8102e" stroke-width="2.5"/><rect x="16" y="15" width="32" height="6" rx="2.5" fill="#c8102e"/><text x="32" y="40" text-anchor="middle" fill="#c8102e" font-size="8" font-weight="bold">DAHI</text></svg>`,
  butter: `<svg viewBox="0 0 64 64"><polygon points="12,38 34,20 54,28 32,46" fill="#fff1f2" stroke="#c8102e" stroke-width="2.2"/><text x="32" y="36" text-anchor="middle" fill="#c8102e" font-size="7" font-weight="bold">BUTTER</text></svg>`,
  cheese: `<svg viewBox="0 0 64 64"><rect x="15" y="16" width="34" height="32" rx="6" fill="#fff1f2" stroke="#c8102e" stroke-width="2.2"/><text x="32" y="35" text-anchor="middle" fill="#c8102e" font-size="7" font-weight="bold">CHEESE</text></svg>`,
  paneer: `<svg viewBox="0 0 64 64"><rect x="14" y="16" width="36" height="34" rx="6" fill="#fff" stroke="#c8102e" stroke-width="2.2"/><rect x="20" y="22" width="24" height="18" rx="3" fill="#fff1f2" stroke="#c8102e" stroke-width="1.4"/><text x="32" y="34" text-anchor="middle" fill="#c8102e" font-size="6.8" font-weight="bold">PANEER</text></svg>`,
  ghee: `<svg viewBox="0 0 64 64"><rect x="18" y="18" width="28" height="32" rx="7" fill="#fff1f2" stroke="#c8102e" stroke-width="2.2"/><rect x="22" y="12" width="20" height="7" rx="2" fill="#c8102e"/><text x="32" y="37" text-anchor="middle" fill="#c8102e" font-size="7.5" font-weight="bold">GHEE</text></svg>`,
  icecream: `<svg viewBox="0 0 64 64"><circle cx="32" cy="24" r="13" fill="#fff1f2" stroke="#c8102e" stroke-width="2.2"/><polygon points="22,32 42,32 32,55" fill="#fff" stroke="#c8102e" stroke-width="2.2"/><text x="32" y="26" text-anchor="middle" fill="#c8102e" font-size="6.5" font-weight="bold">ICE</text></svg>`,
  sweets: `<svg viewBox="0 0 64 64"><rect x="14" y="20" width="36" height="26" rx="5" fill="#fff1f2" stroke="#c8102e" stroke-width="2.2"/><circle cx="25" cy="33" r="4" fill="#c8102e"/><circle cx="39" cy="33" r="4" fill="#c8102e"/><text x="32" y="16" text-anchor="middle" fill="#c8102e" font-size="6.8" font-weight="bold">MITHAI</text></svg>`,
  drinks: `<svg viewBox="0 0 64 64"><rect x="19" y="12" width="26" height="40" rx="5" fill="#fff1f2" stroke="#c8102e" stroke-width="2.2"/><rect x="27" y="7" width="10" height="5" rx="2" fill="#c8102e"/><text x="32" y="36" text-anchor="middle" fill="#c8102e" font-size="6.5" font-weight="bold">LASSI</text></svg>`,
  snacks: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="18" fill="#fff1f2" stroke="#c8102e" stroke-width="2.2"/><circle cx="27" cy="28" r="2.2" fill="#c8102e"/><circle cx="37" cy="30" r="2.2" fill="#c8102e"/><circle cx="31" cy="38" r="2.2" fill="#c8102e"/></svg>`
};

/* Clean Catalog without any bill dates */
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
  { id: 44, cat: "Milk", subcat: "Condensed & Flavoured", name: "Amul SCM Classic Sweetened Condensed Milk", pack: "210 Gm Tin", price: 80, stockStatus: "IN_STOCK", picKey: "milk" },
  { id: 45, cat: "Milk", subcat: "Condensed & Flavoured", name: "Amul Kool Cafe", pack: "200 ml Pet Bottle", price: 30, stockStatus: "IN_STOCK", picKey: "milk" },
  { id: 46, cat: "Milk", subcat: "Condensed & Flavoured", name: "Amul Kool Kesar Badam", pack: "180 ml Pet Bottle", price: 20, stockStatus: "IN_STOCK", picKey: "milk" },
  { id: 84, cat: "Milk", subcat: "Taaza, DTM & Cow", name: "Amul Gold Standardised Milk", pack: "1 Ltr TP", price: 83, stockStatus: "IN_STOCK", picKey: "milk" },
  { id: 85, cat: "Milk", subcat: "Taaza, DTM & Cow", name: "Amul Lactose Free Milk", pack: "250 ml TB", price: 26, stockStatus: "IN_STOCK", picKey: "milk" },

  { id: 12, cat: "Dahi", subcat: "Dahi Pouches", name: "Amul Masti Dahi Pouch", pack: "380 gm Pouch", price: 37, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 13, cat: "Dahi", subcat: "Dahi Pouches", name: "Amul Masti Dahi Pouch", pack: "1 Kg Pouch", price: 85, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 14, cat: "Dahi", subcat: "Dahi Pouches", name: "Amul Kadhi Dahi Pouch", pack: "400 gm Pouch", price: 33, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 15, cat: "Dahi", subcat: "Cups & Buckets", name: "Amul Masti Dahi Cup", pack: "400 gm Cup", price: 52, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 16, cat: "Dahi", subcat: "Cups & Buckets", name: "Amul Meetha Dahi Cup", pack: "185 gm Cup", price: 25, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 17, cat: "Dahi", subcat: "Cups & Buckets", name: "Amul Masti Dahi Bucket", pack: "1 Kg Bucket", price: 120, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 18, cat: "Dahi", subcat: "Matka Dahi", name: "Amul Masti Dahi Matka", pack: "5 Kg Matka", price: 410, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 19, cat: "Dahi", subcat: "Matka Dahi", name: "Amul Lite Dahi Matka", pack: "5 Kg Matka", price: 340, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 47, cat: "Dahi", subcat: "Dahi Pouches", name: "Amul Masti Dahi Pouch", pack: "1 Ltr Pouch", price: 70, stockStatus: "IN_STOCK", picKey: "dahi" },

  { id: 20, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Pasteurised Butter", pack: "100 gm Pack", price: 66, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 21, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Butter Tub", pack: "200 gm Tub", price: 135, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 29, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Butter School Pack", pack: "60×10 gm Pack", price: 80, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 30, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Buttery Spread (Garlic & Herb)", pack: "100 gm Pack", price: 75, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 86, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Lite Milk Fat Spread", pack: "200 gm Pack", price: 94, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 87, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Butter", pack: "500 gm Pack", price: 635, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 22, cat: "Butter, Cheese & Paneer", subcat: "Cheese", name: "Amul Processed Cheese Slices", pack: "120×5×20 gm", price: 82, stockStatus: "IN_STOCK", picKey: "cheese" },
  { id: 88, cat: "Butter, Cheese & Paneer", subcat: "Cheese", name: "Amul Processed Cheese Slices", pack: "60×10×20 Gm", price: 145, stockStatus: "IN_STOCK", picKey: "cheese" },
  { id: 31, cat: "Butter, Cheese & Paneer", subcat: "Cheese", name: "Amul Cheese Easy-Open Chiplet", pack: "60×25 gm Pack", price: 133, stockStatus: "IN_STOCK", picKey: "cheese" },
  { id: 32, cat: "Butter, Cheese & Paneer", subcat: "Cheese", name: "Amul Processed Cheese Chiplets", pack: "12×60×25 gm Case", price: 610, stockStatus: "IN_STOCK", picKey: "cheese" },
  { id: 48, cat: "Butter, Cheese & Paneer", subcat: "Cheese", name: "Amul Cheese Spread Plain", pack: "200 gm Pack", price: 115, stockStatus: "IN_STOCK", picKey: "cheese" },
  { id: 49, cat: "Butter, Cheese & Paneer", subcat: "Cheese", name: "Amul Diced Cheese Blend", pack: "200 gm Pack", price: 125, stockStatus: "IN_STOCK", picKey: "cheese" },
  { id: 24, cat: "Butter, Cheese & Paneer", subcat: "Paneer & Cream", name: "Amul Fresh Malai Paneer", pack: "200 gm Pack", price: 90, stockStatus: "IN_STOCK", picKey: "paneer" },
  { id: 25, cat: "Butter, Cheese & Paneer", subcat: "Paneer & Cream", name: "Amul Fresh Malai Paneer", pack: "500 gm Pack", price: 215, stockStatus: "IN_STOCK", picKey: "paneer" },
  { id: 33, cat: "Butter, Cheese & Paneer", subcat: "Paneer & Cream", name: "Amul Fresh Cream", pack: "250 ml TP", price: 75, stockStatus: "IN_STOCK", picKey: "paneer" },

  { id: 26, cat: "Ghee", subcat: "Pure Ghee", name: "Amul Pure Ghee", pack: "500 ml Pouch / Jar", price: 360, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 27, cat: "Ghee", subcat: "Pure Ghee", name: "Amul Pure Ghee", pack: "1 Ltr Jar", price: 700, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 34, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Desi Cow Ghee", pack: "200 ml Jar", price: 160, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 35, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Desi Cow Ghee", pack: "500 ml TP", price: 366, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 36, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Desi Cow Ghee", pack: "500 ml Jar", price: 375, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 37, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Cow Ghee", pack: "1 Ltr TP", price: 740, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 38, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Cow Ghee", pack: "1 Ltr Tin", price: 745, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 50, cat: "Ghee", subcat: "Pure Ghee", name: "Amul Ghee Pet Jar", pack: "500 ml Jar", price: 375, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 51, cat: "Ghee", subcat: "Pure Ghee", name: "Amul Ghee Tin", pack: "1 Ltr Tin", price: 710, stockStatus: "IN_STOCK", picKey: "ghee" },

  { id: 52, cat: "Ice Cream & Frozen", subcat: "Tricones", name: "Amul IC Tricone Butterscotch", pack: "120 ml", price: 35, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 53, cat: "Ice Cream & Frozen", subcat: "Tricones", name: "Amul IC Tricone Cookies N Cr", pack: "120 ml", price: 35, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 54, cat: "Ice Cream & Frozen", subcat: "Tricones", name: "Amul IC Choco Tricone Vanilla", pack: "70 ml", price: 20, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 55, cat: "Ice Cream & Frozen", subcat: "Tricones", name: "Amul IC Tricone Vanilla (Rural)", pack: "40 ml", price: 10, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 56, cat: "Ice Cream & Frozen", subcat: "Tricones", name: "Amul IC Tricone Double Choc", pack: "120 ml", price: 40, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 89, cat: "Ice Cream & Frozen", subcat: "Tricones", name: "Amul IC Tricone Kulfi", pack: "70 ml", price: 20, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 57, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC STK Dark Chocobar", pack: "60 ml", price: 20, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 58, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC Stk Frostik", pack: "70 ml", price: 35, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 59, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC Stk Kulfi Kashmiri", pack: "60 ml", price: 20, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 60, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC Asli Aam", pack: "80 ml", price: 20, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 61, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC Stk Kulfi Punjabi", pack: "60 ml", price: 25, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 62, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC Stk Kulfi Raj Bhog", pack: "60 ml", price: 30, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 90, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC Stk Duetz Mango", pack: "60 ml", price: 15, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 91, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC STK Prob Chocobar", pack: "30 ml", price: 10, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 92, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC Stk Prob Chocobar", pack: "60 ml", price: 20, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 63, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Pp Vanilla Royale", pack: "1 Ltr", price: 125, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 93, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Pp Vanilla Royale", pack: "2 Ltr", price: 199, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 64, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Fp American Nuts", pack: "750 ml", price: 180, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 65, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Combo Strawberry", pack: "750 ml", price: 240, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 66, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Cup Vanilla", pack: "55 ml", price: 10, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 94, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Cup Strawberry", pack: "55 ml", price: 10, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 95, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Jumbo Cup Fr N Nut", pack: "125 ml", price: 35, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 96, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Jumbo Cup Rajbhog", pack: "125 ml", price: 40, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 97, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Cassata", pack: "100 ml", price: 45, stockStatus: "IN_STOCK", picKey: "icecream" },

  { id: 67, cat: "Sweets & Mithai", subcat: "Gulab Jamun & Rasgulla", name: "Amul Gulab Jamun Tin", pack: "1 Kg Tin", price: 230, stockStatus: "IN_STOCK", picKey: "sweets" },
  { id: 68, cat: "Sweets & Mithai", subcat: "Gulab Jamun & Rasgulla", name: "Amul Rasgulla Tin", pack: "1 Kg Tin", price: 210, stockStatus: "IN_STOCK", picKey: "sweets" },
  { id: 98, cat: "Sweets & Mithai", subcat: "Mithai Boxes", name: "Amul Besan Laddu Box", pack: "400 gm Box", price: 150, stockStatus: "IN_STOCK", picKey: "sweets" },
  { id: 99, cat: "Sweets & Mithai", subcat: "Mithai Boxes", name: "Amul Milk Cake Box", pack: "400 gm Box", price: 165, stockStatus: "IN_STOCK", picKey: "sweets" },

  { id: 69, cat: "Beverages & Cookies", subcat: "Lassi & Chaas", name: "Amul Masti Lassi", pack: "200 ml Pouch", price: 15, stockStatus: "IN_STOCK", picKey: "drinks" },
  { id: 70, cat: "Beverages & Cookies", subcat: "Lassi & Chaas", name: "Amul Masti Spiced Chaas", pack: "450 ml Pouch", price: 18, stockStatus: "IN_STOCK", picKey: "drinks" },
  { id: 100, cat: "Beverages & Cookies", subcat: "Cookies & Bakery", name: "Amul Butter Cookies", pack: "300 gm Pack", price: 65, stockStatus: "IN_STOCK", picKey: "snacks" },
  { id: 101, cat: "Beverages & Cookies", subcat: "Cookies & Bakery", name: "Amul Jeera Cookies", pack: "300 gm Pack", price: 65, stockStatus: "IN_STOCK", picKey: "snacks" }
];

function stripLegacyBillDatesFromItems(list) {
  return (Array.isArray(list) ? list : []).map(it => ({
    ...it,
    name: String(it.name || "").replace(/\s*\(Bill\s+[^)]+\)/gi, "").trim(),
    pack: String(it.pack || "").replace(/\s*\(Bill\s+[^)]+\)/gi, "").trim()
  }));
}

function stripLegacyBillDatesFromOrders(orderList) {
  return (Array.isArray(orderList) ? orderList : []).map(o => ({
    ...o,
    items: (o.items || []).map(it => ({
      ...it,
      name: String(it.name || "").replace(/\s*\(Bill\s+[^)]+\)/gi, "").trim(),
      pack: String(it.pack || "").replace(/\s*\(Bill\s+[^)]+\)/gi, "").trim()
    }))
  }));
}

let items = stripLegacyBillDatesFromItems(
  JSON.parse(localStorage.getItem("satvik_apo_v22_items") || "null") || CATALOG
);
let orders = stripLegacyBillDatesFromOrders(JSON.parse(localStorage.getItem("satvik_apo_v22_orders") || "[]"));
let subscriptions = JSON.parse(localStorage.getItem("satvik_apo_v22_subs") || "[]");
let comments = JSON.parse(localStorage.getItem("satvik_apo_v22_comments") || "[]");
let aboutData = JSON.parse(localStorage.getItem("satvik_apo_v22_about") || "null") || DEFAULT_ABOUT_DATA;
let customerFavourites = JSON.parse(localStorage.getItem("satvik_apo_v22_favs") || "[]");
let staffRequests = JSON.parse(localStorage.getItem("satvik_apo_v22_staff_reqs") || "[]");
let loggedInStaff = JSON.parse(localStorage.getItem("satvik_apo_v22_staff_session") || "null");

let cart = {};
let bulkBasket = {};
let activeCat = "All";
let activeSubcat = "All";
let activeBulkCat = "All";
let activeCustomerCategory = "All";
let customerOrderFilter = "ALL";
let ownerOrderFilter = "ALL";
let ownerStockQuickFilter = "ALL";
let ownerUnlocked = localStorage.getItem("satvik_apo_v22_owner_unlocked") === "1";

function setOwnerUnlockedState(val) {
  ownerUnlocked = Boolean(val);
  if (ownerUnlocked) {
    localStorage.setItem("satvik_apo_v22_owner_unlocked", "1");
  } else {
    localStorage.removeItem("satvik_apo_v22_owner_unlocked");
  }
}
let lastReviewedOrderId = null;
let modifyingOrderId = null;
let modifyDraftItems = [];
let uploadTargetProdId = null;
let lastOrderToastState = {};
let customerToastTimer = null;

let storeNotice = localStorage.getItem("satvik_apo_v22_notice") || DEFAULT_NOTICE;
let bookingManuallyDisabled = localStorage.getItem("satvik_apo_v22_booking_disabled") === "1";
let visitShopMessage = localStorage.getItem("satvik_apo_v22_visit_shop_msg") || DEFAULT_VISIT_SHOP_MSG;
let counterPosterUrl = localStorage.getItem("satvik_apo_v22_counter_url") || window.location.href;
let popupAlertEnabled = localStorage.getItem("satvik_apo_v22_popup_alert") !== "0";
let soundAlertEnabled = localStorage.getItem("satvik_apo_v22_sound_alert") !== "0";
let customerProfile = JSON.parse(localStorage.getItem("satvik_apo_v22_profile") || "null");

let activeAlertQueue = [];
let currentPopupOrder = null;
let ringingInterval = null;
let audioCtx = null;

/* ---------------- FIREBASE REALTIME DB SYNC ---------------- */
function syncOrderToFirebase(order) {
  if (!rtdb || !order || !order.id) return;
  suppressNextRemoteAlert.add(`${order.id}:${order.status}:${order.paymentMode || ""}`);
  rtdb.ref(`orders/${order.id}`).set(order).catch(err => console.warn("Firebase order write failed:", err));
}

function syncSubToFirebase(sub) {
  if (!rtdb || !sub || !sub.id) return;
  rtdb.ref(`subscriptions/${sub.id}`).set(sub).catch(err => console.warn("Firebase sub write failed:", err));
}

function clearOrdersInFirebase() {
  if (!rtdb) return;
  rtdb.ref("orders").remove().catch(err => console.warn("Firebase orders clear failed:", err));
}

function startFirebaseListeners() {
  if (!rtdb) return;

  rtdb.ref("orders").on("value", snap => {
    const val = snap.val();
    const remoteOrders = val && typeof val === "object"
      ? Object.values(val).filter(o => o && o.id)
      : [];

    if (!rtdbInitialized && remoteOrders.length === 0 && orders.length > 0) {
      orders.forEach(o => syncOrderToFirebase(o));
      rtdbInitialized = true;
      return;
    }

    const prevMap = new Map(orders.map(o => [o.id, o]));
    const cleaned = stripLegacyBillDatesFromOrders(remoteOrders).sort((a, b) => {
      const ta = a.updatedAt || a.createdAt || 0;
      const tb = b.updatedAt || b.createdAt || 0;
      return tb - ta;
    });

    if (rtdbInitialized) {
      cleaned.forEach(ro => {
        const prev = prevMap.get(ro.id);
        const key = `${ro.id}:${ro.status}:${ro.paymentMode || ""}`;
        if (suppressNextRemoteAlert.has(key)) {
          suppressNextRemoteAlert.delete(key);
          return;
        }
        if (!prev) {
          if (hasAnyOperatorAccess()) {
            triggerIncomingOrderAlert(ro, "NEW_ORDER");
          }
        } else if (prev.status !== ro.status || prev.paymentMode !== ro.paymentMode) {
          if (hasAnyOperatorAccess() && (ro.status === "PAID" || ro.status === "CASH_ON_PICKUP")) {
            triggerIncomingOrderAlert(ro, "PAYMENT_RECEIVED");
          }
          showCustomerStatusNotification(ro, ro.paymentMode ? `${ro.status} (${ro.paymentMode})` : ro.status);
        }
      });
    }

    orders = cleaned;
    localStorage.setItem("satvik_apo_v22_orders", JSON.stringify(orders));
    rtdbInitialized = true;
    renderAll();
  });

  rtdb.ref("subscriptions").on("value", snap => {
    const val = snap.val();
    const remoteSubs = val && typeof val === "object"
      ? Object.values(val).filter(s => s && s.id)
      : [];
    if (remoteSubs.length > 0 || rtdbInitialized) {
      subscriptions = remoteSubs.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      localStorage.setItem("satvik_apo_v22_subs", JSON.stringify(subscriptions));
      renderSubscriptions();
    }
  });
}

function syncToGoogleSheet(payload) {
  if (payload && payload.action === "saveOrder" && payload.order) {
    syncOrderToFirebase(payload.order);
  } else if (payload && payload.action === "saveSubscription" && payload.subscription) {
    syncSubToFirebase(payload.subscription);
  } else if (payload && payload.action === "clearOrders") {
    clearOrdersInFirebase();
  }
  if (!SHEET_WEB_APP_URL) return;
  fetch(SHEET_WEB_APP_URL, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }).catch(() => {});
}

function pullFromGoogleSheet() {
  if (rtdb) return;
  if (!SHEET_WEB_APP_URL) return;
  fetch(`${SHEET_WEB_APP_URL}?action=getState`)
    .then(r => r.json())
    .then(data => {
      if (!data) return;
      let changed = false;
      if (Array.isArray(data.orders) && data.orders.length) {
        orders = stripLegacyBillDatesFromOrders(data.orders);
        localStorage.setItem("satvik_apo_v22_orders", JSON.stringify(orders));
        changed = true;
      }
      if (Array.isArray(data.subscriptions)) {
        subscriptions = data.subscriptions;
        localStorage.setItem("satvik_apo_v22_subs", JSON.stringify(subscriptions));
        changed = true;
      }
      if (changed) renderAll();
    })
    .catch(() => {});
}

/* ---------------- OWNER & STAFF ACCESS ---------------- */
function hasOwnerAccessParam() {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get("access") === OWNER_ACCESS_KEY || params.get("owner") === "1";
  } catch (_) {
    return false;
  }
}

function isApprovedStaffSession() {
  if (!loggedInStaff || !loggedInStaff.id) return false;
  return staffRequests.some(r =>
    String(r.id).toUpperCase() === String(loggedInStaff.id).toUpperCase() &&
    r.status === "APPROVED"
  );
}

function hasAnyOperatorAccess() {
  return Boolean(ownerUnlocked || isApprovedStaffSession());
}

function canAcceptOrManageOrders() {
  return Boolean(ownerUnlocked || isApprovedStaffSession());
}

function updateOwnerTabVisibility() {
  const tabOwner = document.getElementById("tabOwner");
  if (!tabOwner) return;
  const show = hasOwnerAccessParam() || hasAnyOperatorAccess();
  tabOwner.style.display = show ? "inline-block" : "none";
  const pendingCount = orders.filter(o => o.status === "PENDING").length;
  const badge = document.getElementById("ownerPendingBadge");
  if (badge) badge.textContent = pendingCount;
}

function handleOwnerPinAutoInput() {
  const inp = document.getElementById("ownerPinInput");
  if (!inp) return;
  if (inp.value.trim() === OWNER_PIN_PLAIN) {
    setOwnerUnlockedState(true);
    inp.value = "";
    renderOwner();
    alert("Owner Mode Unlocked!");
  }
}

function lockOperatorSession() {
  setOwnerUnlockedState(false);
  loggedInStaff = null;
  localStorage.removeItem("satvik_apo_v22_staff_session");
  stopRingingLoop();
  renderOwner();
}

function alertPendingOrdersOnResume() {
  if (!hasAnyOperatorAccess()) return;
  const pendingOrders = orders.filter(o => o && o.status === "PENDING");
  if (!pendingOrders.length) return;
  const latestPending = pendingOrders[0];
  const alreadyQueued = activeAlertQueue.some(x => x.orderId === latestPending.id && x.kind === "NEW_ORDER");
  if (!alreadyQueued) {
    activeAlertQueue.unshift({
      orderId: latestPending.id,
      kind: "NEW_ORDER",
      title: `Pending ${latestPending.type === "BULK" ? "Bulk " : ""}Order • #${latestPending.id}`,
      summary: `${latestPending.name} (${latestPending.phone}) • ₹${Number(latestPending.total || 0)} • PENDING`
    });
  }
  renderIncomingOrderAlert();
  startRingingLoop();
  if (popupAlertEnabled && !currentPopupOrder) {
    openIncomingModal(activeAlertQueue[0]);
  }
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && hasAnyOperatorAccess()) {
    updateOwnerTabVisibility();
    renderAll();
    alertPendingOrdersOnResume();
  }
});

window.addEventListener("pageshow", () => {
  if (hasAnyOperatorAccess()) {
    updateOwnerTabVisibility();
    renderAll();
    alertPendingOrdersOnResume();
  }
});

window.addEventListener("focus", () => {
  if (hasAnyOperatorAccess() && audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
});

function renderStaffLoginStatus() {
  const box = document.getElementById("staffLoginStatusBox");
  if (!box) return;
  if (isApprovedStaffSession()) {
    box.innerHTML = `<span class="status-badge s-paid">APPROVED STAFF: ${escapeHtml(loggedInStaff.name)} (${escapeHtml(loggedInStaff.id)})</span>`;
  } else if (loggedInStaff) {
    box.innerHTML = `<span class="status-badge s-pending">PENDING APPROVAL: ${escapeHtml(loggedInStaff.name)} (${escapeHtml(loggedInStaff.id)})</span>`;
  } else {
    box.innerHTML = `<span style="color:var(--muted);">No active staff session.</span>`;
  }
}

function loginApprovedStaff() {
  const id = (document.getElementById("staffLoginIdInput").value || "").trim().toUpperCase();
  const name = (document.getElementById("staffLoginNameInput").value || "").trim();
  const phone = (document.getElementById("staffLoginPhoneInput").value || "").trim();
  if (!id) return alert("Enter Staff ID.");
  const req = staffRequests.find(r => String(r.id).toUpperCase() === id);
  if (!req || req.status !== "APPROVED") {
    return alert("This Staff ID is not yet approved by the Owner.");
  }
  loggedInStaff = {
    id: req.id,
    name: name || req.name,
    phone: phone || req.phone
  };
  localStorage.setItem("satvik_apo_v22_staff_session", JSON.stringify(loggedInStaff));
  renderOwner();
}

function requestStaffAccess() {
  const id = (document.getElementById("staffLoginIdInput").value || "").trim().toUpperCase() || ("STF" + Math.floor(10 + Math.random() * 89));
  const name = (document.getElementById("staffLoginNameInput").value || "").trim();
  const phone = (document.getElementById("staffLoginPhoneInput").value || "").trim();
  if (!name || phone.length < 10) return alert("Enter Staff Name and 10-digit Mobile Number.");

  const existingIdx = staffRequests.findIndex(r => String(r.id).toUpperCase() === id);
  const reqObj = {
    id,
    name,
    phone,
    status: existingIdx >= 0 && staffRequests[existingIdx].status === "APPROVED" ? "APPROVED" : "PENDING",
    requestedAt: new Date().toLocaleString()
  };
  if (existingIdx >= 0) staffRequests[existingIdx] = reqObj;
  else staffRequests.unshift(reqObj);

  loggedInStaff = { id, name, phone };
  localStorage.setItem("satvik_apo_v22_staff_reqs", JSON.stringify(staffRequests));
  localStorage.setItem("satvik_apo_v22_staff_session", JSON.stringify(loggedInStaff));
  renderStaffLoginStatus();
  renderOwnerStaffList();
  alert(`Access request sent for ${name} (${id}). Owner will approve from Owner Dashboard.`);
}

function approveStaffRequest(id) {
  if (!ownerUnlocked) return alert("Only Owner can approve staff.");
  staffRequests = staffRequests.map(r => r.id === id ? { ...r, status: "APPROVED" } : r);
  localStorage.setItem("satvik_apo_v22_staff_reqs", JSON.stringify(staffRequests));
  renderOwnerStaffList();
  renderStaffLoginStatus();
}

function rejectStaffRequest(id) {
  if (!ownerUnlocked) return alert("Only Owner can reject staff.");
  staffRequests = staffRequests.map(r => r.id === id ? { ...r, status: "REJECTED" } : r);
  localStorage.setItem("satvik_apo_v22_staff_reqs", JSON.stringify(staffRequests));
  renderOwnerStaffList();
  renderStaffLoginStatus();
}

function renderOwnerStaffList() {
  const listEl = document.getElementById("ownerStaffRequestsList");
  const badgeEl = document.getElementById("ownerStaffPendingBadge");
  if (!listEl) return;
  const pending = staffRequests.filter(r => r.status === "PENDING").length;
  if (badgeEl) badgeEl.textContent = `${pending} Pending`;

  listEl.innerHTML = staffRequests.length ? staffRequests.map(r => `
    <div class="order-card">
      <div><strong>${escapeHtml(r.name)}</strong> (${escapeHtml(r.id)}) • ${escapeHtml(r.phone)}</div>
      <div style="font-size:12px;color:var(--muted);">Status: <strong>${escapeHtml(r.status)}</strong> • ${escapeHtml(r.requestedAt || "")}</div>
      <div class="order-actions">
        ${r.status !== "APPROVED" ? `<button type="button" class="btn-green" onclick="approveStaffRequest('${escapeAttr(r.id)}')">Approve</button>` : ""}
        ${r.status !== "REJECTED" ? `<button type="button" class="btn-danger" onclick="rejectStaffRequest('${escapeAttr(r.id)}')">Reject</button>` : ""}
      </div>
    </div>
  `).join("") : `<p style="color:var(--muted);font-size:12.5px;">No staff access requests yet.</p>`;
}

/* ---------------- VISIT SHOP & STORE NOTICE ---------------- */
function renderVisitShopBanners() {
  ["homeVisitShopBanner", "menuVisitShopBanner", "cartVisitShopBanner"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (!bookingManuallyDisabled) {
      el.style.display = "none";
      return;
    }
    el.style.display = "flex";
    el.innerHTML = `
      <div>
        <strong>Visit Our Amul Franchise Store</strong><br>
        <span>${escapeHtml(visitShopMessage)}</span>
      </div>
      <a class="btn-secondary-link" href="${escapeAttr(MAPS_LINK)}" target="_blank" rel="noopener noreferrer">Google Maps →</a>
    `;
  });

  const statusLbl = document.getElementById("ownerBookingStatusLabel");
  const toggleBtn = document.getElementById("toggleBookingBtn");
  const msgInput = document.getElementById("ownerVisitShopMsgInput");
  if (msgInput && document.activeElement !== msgInput) msgInput.value = visitShopMessage;
  if (statusLbl) {
    statusLbl.className = "status-badge " + (bookingManuallyDisabled ? "s-rejected" : "s-paid");
    statusLbl.textContent = bookingManuallyDisabled ? 'BOOKING DISABLED ("VISIT OUR SHOP")' : "BOOKING ENABLED";
  }
  if (toggleBtn) {
    toggleBtn.className = bookingManuallyDisabled ? "btn-green" : "btn-danger";
    toggleBtn.textContent = bookingManuallyDisabled ? "Enable Online Booking" : 'Disable Booking (Show "Visit Our Shop")';
  }
}

function saveVisitShopMessage() {
  if (!ownerUnlocked) return alert("Only Owner can edit this message.");
  const val = (document.getElementById("ownerVisitShopMsgInput").value || "").trim();
  visitShopMessage = val || DEFAULT_VISIT_SHOP_MSG;
  localStorage.setItem("satvik_apo_v22_visit_shop_msg", visitShopMessage);
  renderVisitShopBanners();
  alert("Visit Our Shop message updated.");
}

function toggleManualBookingDisabled() {
  if (!ownerUnlocked) return alert("Only Owner can change booking status.");
  bookingManuallyDisabled = !bookingManuallyDisabled;
  localStorage.setItem("satvik_apo_v22_booking_disabled", bookingManuallyDisabled ? "1" : "0");
  renderAll();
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
  const val = (document.getElementById("ownerNoticeInput").value || "").trim();
  storeNotice = val || DEFAULT_NOTICE;
  localStorage.setItem("satvik_apo_v22_notice", storeNotice);
  renderStoreNotice();
  alert("Store Notice updated.");
}

/* ---------------- SHARE STORE CARD ---------------- */
function shareStoreCard() {
  const shareText = `Satvik Dairy — Amul Franchise Store\n“Shudhta ka vaada Amul ke saath”\n100% Real & Fresh Amul Products • Open: 7:00 AM – 10:30 PM\nAddress: ${SHOP_ADDRESS}\nMaps: ${MAPS_LINK}`;
  if (navigator.share) {
    navigator.share({
      title: "Satvik Dairy — Amul Franchise Store",
      text: shareText,
      url: window.location.href
    }).catch(() => {});
    return;
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(`${shareText}\nLink: ${window.location.href}`).then(() => {
      alert("Store card details & link copied!");
    }).catch(() => {
      alert(shareText);
    });
  } else {
    alert(shareText);
  }
}

/* ---------------- CUSTOMER TOAST & TIMINGS ---------------- */
function dismissCustomerStatusToast() {
  const el = document.getElementById("customerStatusToast");
  if (el) el.style.display = "none";
  if (customerToastTimer) clearTimeout(customerToastTimer);
}

function showCustomerStatusNotification(order, statusLabel) {
  if (!order) return;
  const key = `${order.id}:${statusLabel}`;
  if (lastOrderToastState[order.id] === key) return;
  lastOrderToastState[order.id] = key;

  const el = document.getElementById("customerStatusToast");
  const txt = document.getElementById("customerStatusToastText");
  if (el && txt) {
    txt.textContent = `Order #${order.id} (${order.name}): Status → ${statusLabel}`;
    el.style.display = "flex";
    if (customerToastTimer) clearTimeout(customerToastTimer);
    customerToastTimer = setTimeout(() => {
      el.style.display = "none";
    }, 7000);
  }
}

function isRegularOrderWindowOpen() {
  if (bookingManuallyDisabled) return false;
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  return mins >= (7 * 60 + 30) && mins <= (22 * 60);
}

function renderSmartPickupSlotBanner() {
  const banner = document.getElementById("smartSlotBanner");
  const slotSel = document.getElementById("pickupSlot");
  if (!banner) return;
  const now = new Date();
  const h = now.getHours();
  let rec = "Express 5-Min Pickup (Shop Hours: 7:00 AM – 10:30 PM)";
  let note = "Express 5-Min Counter Pickup is ready during shop hours (7:00 AM – 10:30 PM).";
  if (h < 12) {
    rec = "Morning Pickup (7:00 AM – 12:00 PM)";
    note = "Morning slot active — fresh milk & dahi available for quick pickup.";
  } else if (h < 17) {
    rec = "Afternoon Pickup (12:00 PM – 5:00 PM)";
    note = "Afternoon slot active — chilled dairy, ice cream & sweets ready at counter.";
  } else {
    rec = "Evening Pickup (5:00 PM – 10:30 PM)";
    note = "Evening slot active — shop open till 10:30 PM (regular online orders till 10:00 PM).";
  }
  banner.textContent = `Smart Slot Tip: ${note}`;
  if (slotSel && !slotSel.dataset.userPicked) {
    slotSel.value = rec;
  }
}

function renderTimingBanners() {
  const open = isRegularOrderWindowOpen();
  const msg = bookingManuallyDisabled
    ? "Visit Our Amul Franchise Store — Online regular booking is disabled by owner."
    : open
      ? "● Shop Open: 7:00 AM – 10:30 PM | 100% Real Amul Products • Regular Ordering Active (7:30 AM – 10:00 PM)."
      : "✕ Regular Online Ordering Closed (7:30 AM – 10:00 PM). Shop Hours: 7:00 AM – 10:30 PM. (Bulk orders open 24×7.)";

  const chip = document.getElementById("homeLiveChip");
  const chipText = document.getElementById("homeLiveText");
  if (chip && chipText) {
    chip.className = "status-chip " + (open ? "chip-open" : "chip-closed");
    chipText.textContent = bookingManuallyDisabled
      ? "Visit Our Shop • Booking Disabled"
      : open
        ? "Open 7:00 AM – 10:30 PM • Real Amul Store"
        : "Shop Hours: 7:00 AM – 10:30 PM • Bulk Open 24×7";
  }

  ["regularTimingBanner", "cartTimingBanner"].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.className = "timing-note " + (open ? "t-ok" : "t-closed"); el.textContent = msg; }
  });

  renderSmartPickupSlotBanner();
  renderInstantQuickOrderBar();
}

/* ---------------- PROFILE, FAVOURITES & QUICK REORDER ---------------- */
function saveCustomerProfile(name, phone, waPhone) {
  if (!name && !phone) return;
  customerProfile = {
    name: name || (customerProfile && customerProfile.name) || "",
    phone: phone || (customerProfile && customerProfile.phone) || "",
    waPhone: waPhone || phone || (customerProfile && customerProfile.waPhone) || ""
  };
  localStorage.setItem("satvik_apo_v22_profile", JSON.stringify(customerProfile));
  applySavedProfileToInputs(false);
}

function clearSavedProfile() {
  customerProfile = null;
  localStorage.removeItem("satvik_apo_v22_profile");
  ["custName", "custPhone", "bulkCustName", "bulkCustPhone", "subNameInput", "subPhoneInput"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  renderProfileBars();
  renderInstantQuickOrderBar();
}

function applySavedProfileToInputs(overwriteIfEmptyOnly = true) {
  if (!customerProfile) return;
  const map = [
    ["custName", customerProfile.name],
    ["custPhone", customerProfile.phone],
    ["bulkCustName", customerProfile.name],
    ["bulkCustPhone", customerProfile.phone],
    ["subNameInput", customerProfile.name],
    ["subPhoneInput", customerProfile.phone],
    ["customerMobileLookup", customerProfile.phone]
  ];
  map.forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el && val && (!overwriteIfEmptyOnly || !el.value)) el.value = val;
  });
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
      <small>${(lastReg.items || []).map(i => `${escapeHtml(i.name)} x${Number(i.qty || 0)}`).join(", ")}</small>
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

function isFavouriteItem(id) {
  return customerFavourites.includes(Number(id));
}

function toggleFavouriteItem(id) {
  const numId = Number(id);
  if (customerFavourites.includes(numId)) {
    customerFavourites = customerFavourites.filter(x => x !== numId);
  } else {
    customerFavourites.push(numId);
  }
  localStorage.setItem("satvik_apo_v22_favs", JSON.stringify(customerFavourites));
  renderQuickReorderAndFavourites();
  renderMenu();
}

function renderQuickReorderAndFavourites() {
  const listEl = document.getElementById("quickReorderFavList");
  const badgeEl = document.getElementById("favCountBadge");
  if (!listEl) return;
  if (badgeEl) badgeEl.textContent = `${customerFavourites.length} Favourite${customerFavourites.length === 1 ? "" : "s"}`;

  const recentIds = [];
  orders.slice(0, 5).forEach(o => {
    (o.items || []).forEach(it => {
      const nId = Number(it.id);
      if (!recentIds.includes(nId)) recentIds.push(nId);
    });
  });

  const combinedIds = [...new Set([...customerFavourites.map(Number), ...recentIds])].slice(0, 6);
  const picked = combinedIds.map(id => items.find(m => Number(m.id) === id)).filter(Boolean);

  if (!picked.length) {
    listEl.innerHTML = `<p style="color:var(--muted);font-size:12.5px;margin:0;">Tap ♡ on any item below to save it as a favourite for 1-tap quick add.</p>`;
    return;
  }

  listEl.innerHTML = picked.map(it => {
    const st = normalizeStockStatus(it);
    const isFav = isFavouriteItem(it.id);
    return `
      <div class="quick-fav-chip">
        <div>
          <div style="font-size:12.5px;font-weight:800;">${escapeHtml(it.name)}</div>
          <div style="font-size:11px;color:var(--muted);">${escapeHtml(it.pack)} • ₹${Number(it.price || 0)}</div>
        </div>
        <div style="display:flex;gap:5px;align-items:center;">
          <button type="button" class="fav-heart-btn ${isFav ? "active" : ""}" onclick="toggleFavouriteItem(${Number(it.id)})">${isFav ? "♥" : "♡"}</button>
          ${st === "OUT_OF_STOCK" || bookingManuallyDisabled
            ? `<span style="font-size:11px;color:#b91c1c;font-weight:700;">Unavailable</span>`
            : `<button type="button" class="add-btn" onclick="changeQty(${Number(it.id)}, 1)">+ Add</button>`}
        </div>
      </div>
    `;
  }).join("");
}

function renderInstantQuickOrderBar() {
  const bar = document.getElementById("instantQuickOrderBar");
  const sumEl = document.getElementById("instantQuickOrderSummary");
  const footerBtn = document.getElementById("footerInstantBtn");
  if (!bar) return;

  const cartList = getCart();
  const lastReg = getLastRegularOrder();
  const canInstant = !bookingManuallyDisabled && isRegularOrderWindowOpen() && (cartList.length > 0 || Boolean(lastReg));

  if (footerBtn) footerBtn.style.display = canInstant ? "inline-block" : "none";
  if (!canInstant) {
    bar.style.display = "none";
    return;
  }

  bar.style.display = "flex";
  if (cartList.length > 0) {
    const tot = cartList.reduce((s, x) => s + x.sub, 0);
    sumEl.textContent = `Current Cart: ${cartList.length} item(s) • Total MRP ₹${tot}`;
  } else if (lastReg) {
    sumEl.textContent = `Repeat #${lastReg.id}: ${lastReg.items.map(i => `${i.name} x${i.qty}`).join(", ")} (₹${lastReg.total})`;
  }
}

function instantQuickOrder() {
  if (bookingManuallyDisabled) return alert("Visit Our Shop — Online regular booking is currently disabled.");
  if (!isRegularOrderWindowOpen()) return alert("Regular orders are accepted only between 7:30 AM and 10:00 PM.");

  let list = getCart();
  if (!list.length) {
    const lastReg = getLastRegularOrder();
    if (!lastReg) return alert("Add items to cart or place an order first.");
    list = (lastReg.items || []).map(it => {
      const catIt = items.find(m => Number(m.id) === Number(it.id));
      return catIt && normalizeStockStatus(catIt) !== "OUT_OF_STOCK"
        ? { id: catIt.id, name: catIt.name, pack: catIt.pack, cat: catIt.cat, price: catIt.price, qty: it.qty, sub: catIt.price * it.qty }
        : null;
    }).filter(Boolean);
  }
  if (!list.length) return alert("No available items to book.");

  const nameInput = document.getElementById("custName");
  const phoneInput = document.getElementById("custPhone");
  const name = (nameInput.value || (customerProfile && customerProfile.name) || "").trim();
  const phone = (phoneInput.value || (customerProfile && customerProfile.phone) || "").trim();
  if (!name || phone.length < 10) {
    showPage("cart");
    return alert("Please enter your Name and 10-digit Mobile Number for Instant Quick Order.");
  }
  nameInput.value = name;
  phoneInput.value = phone;
  saveCustomerProfile(name, phone, phone);

  const slot = document.getElementById("pickupSlot").value || "Express 5-Min Pickup (Shop Hours: 7:00 AM – 10:30 PM)";
  const tot = list.reduce((s, x) => s + x.sub, 0);
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const newOrder = {
    id: "APO" + randNum,
    counterToken: "PK-" + String(randNum).slice(-3),
    type: "REGULAR",
    createdDate: getLocalDateISO(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    name,
    phone,
    slot,
    items: list,
    gross: tot,
    discount: 0,
    total: tot,
    status: "PENDING"
  };
  orders.unshift(newOrder);
  cart = {};
  save();
  syncToGoogleSheet({ action: "saveOrder", order: newOrder });
  if (hasAnyOperatorAccess()) {
    triggerIncomingOrderAlert(newOrder, "NEW_ORDER");
  }
  showPage("cart");
  alert(`Instant Order #${newOrder.id} sent to Satvik Dairy! Waiting for Owner/Staff acceptance.`);
}

/* ---------------- STOCK & ITEM HELPERS ---------------- */
function normalizeStockStatus(item) {
  const st = (item && item.stockStatus) || "IN_STOCK";
  if (st === "LOW_STOCK" || st === "OUT_OF_STOCK" || st === "IN_STOCK") return st;
  return "IN_STOCK";
}

function getStockBadgeHtml(item) {
  const st = normalizeStockStatus(item);
  if (st === "OUT_OF_STOCK") return `<span class="stock-pill st-out">Out of Stock</span>`;
  if (st === "LOW_STOCK") return `<span class="stock-pill st-low">Low Stock</span>`;
  return `<span class="stock-pill st-in">In Stock</span>`;
}

function renderItemPic(item) {
  if (item && item.customPic) {
    return `<img src="${escapeAttr(item.customPic)}" alt="${escapeAttr(item.name)}" />`;
  }
  return PICS[(item && item.picKey) || "milk"] || PICS.milk;
}

function getCounterToken(order) {
  if (order && order.counterToken) return order.counterToken;
  const digits = String((order && order.id) || "000").replace(/\D/g, "").slice(-3).padStart(3, "0");
  return `PK-${digits}`;
}

/* ---------------- REVIEWS & RATINGS ---------------- */
function addCustomerComment() {
  const name = (document.getElementById("reviewerNameInput").value || "").trim();
  const stars = Number(document.getElementById("reviewerStarsSelect").value || 5);
  const text = (document.getElementById("reviewerCommentInput").value || "").trim();
  if (!name || !text) return alert("Please enter your name and review.");

  comments.unshift({
    id: "REV-" + Date.now(),
    name,
    stars,
    text,
    date: getLocalDateISO()
  });
  localStorage.setItem("satvik_apo_v22_comments", JSON.stringify(comments));
  document.getElementById("reviewerCommentInput").value = "";
  renderRatingAndComments();
}

function deleteCustomerComment(id) {
  if (!ownerUnlocked) return alert("Only Owner can delete reviews.");
  comments = comments.filter(c => c.id !== id);
  localStorage.setItem("satvik_apo_v22_comments", JSON.stringify(comments));
  renderRatingAndComments();
}

function renderRatingAndComments() {
  const avgEl = document.getElementById("liveAvgRatingNum");
  const starsEl = document.getElementById("liveRatingStars");
  const metaEl = document.getElementById("liveRatingMeta");
  const listEl = document.getElementById("customerCommentsList");
  const modEl = document.getElementById("ownerCommentsModList");
  const modCnt = document.getElementById("ownerCommentCount");

  if (modCnt) modCnt.textContent = comments.length;

  if (!comments.length) {
    if (avgEl) avgEl.textContent = "0.0";
    if (starsEl) starsEl.textContent = "☆☆☆☆☆";
    if (metaEl) metaEl.textContent = "No website ratings yet";
    if (listEl) listEl.innerHTML = `<p style="font-size:12px;color:var(--muted);">Be the first to review Satvik Dairy!</p>`;
  } else {
    const avg = comments.reduce((s, c) => s + Number(c.stars || 5), 0) / comments.length;
    const rounded = Math.round(avg);
    if (avgEl) avgEl.textContent = avg.toFixed(1);
    if (starsEl) starsEl.textContent = "★".repeat(rounded) + "☆".repeat(Math.max(0, 5 - rounded));
    if (metaEl) metaEl.textContent = `Based on ${comments.length} review${comments.length === 1 ? "" : "s"}`;
    if (listEl) {
      listEl.innerHTML = comments.map(c => `
        <div class="comment-item">
          <div style="display:flex;justify-content:space-between;gap:6px;">
            <strong>${escapeHtml(c.name)}</strong>
            <span class="comment-stars">${"★".repeat(Number(c.stars || 5))}${"☆".repeat(Math.max(0, 5 - Number(c.stars || 5)))}</span>
          </div>
          <div style="margin-top:3px;">${escapeHtml(c.text)}</div>
          <div style="font-size:10.5px;color:var(--muted);margin-top:2px;">${escapeHtml(c.date || "")}</div>
        </div>
      `).join("");
    }
  }

  if (modEl) {
    modEl.innerHTML = comments.length ? comments.map(c => `
      <div class="order-card">
        <div><strong>${escapeHtml(c.name)}</strong> • ${"★".repeat(Number(c.stars || 5))} (${escapeHtml(c.date || "")})</div>
        <div style="font-size:12.5px;margin:4px 0;">${escapeHtml(c.text)}</div>
        <button type="button" class="btn-danger" style="padding:5px 9px;font-size:11px;" onclick="deleteCustomerComment('${escapeAttr(c.id)}')">Delete Review</button>
      </div>
    `).join("") : `<p style="font-size:12.5px;color:var(--muted);">No reviews to moderate.</p>`;
  }
}

/* ---------------- ABOUT US & PHOTO MANAGER ---------------- */
function openPhotoLightbox(src, caption) {
  const backdrop = document.getElementById("photoLightboxBackdrop");
  const img = document.getElementById("lightboxImg");
  const cap = document.getElementById("lightboxCaption");
  if (!backdrop || !img) return;
  img.src = src;
  if (cap) cap.textContent = caption || "";
  backdrop.style.display = "flex";
}

function closePhotoLightbox() {
  const backdrop = document.getElementById("photoLightboxBackdrop");
  if (backdrop) backdrop.style.display = "none";
}

function renderAboutSection() {
  const headingEl = document.getElementById("aboutHeadingDisplay");
  const taglineEl = document.getElementById("aboutTaglineDisplay");
  const descEl = document.getElementById("aboutDescriptionDisplay");
  const hiEl = document.getElementById("aboutHighlightsList");
  const galEl = document.getElementById("aboutPhotoGallery");
  const cntBadge = document.getElementById("aboutPhotoCountBadge");
  const editorCard = document.getElementById("aboutOwnerEditorCard");

  if (headingEl) headingEl.textContent = aboutData.heading || DEFAULT_ABOUT_DATA.heading;
  if (taglineEl) taglineEl.textContent = aboutData.tagline || DEFAULT_ABOUT_DATA.tagline;
  if (descEl) descEl.textContent = aboutData.description || DEFAULT_ABOUT_DATA.description;

  const highlights = Array.isArray(aboutData.highlights) && aboutData.highlights.length
    ? aboutData.highlights
    : DEFAULT_ABOUT_DATA.highlights;
  if (hiEl) {
    hiEl.innerHTML = highlights.map(h => `<span class="about-highlight-pill">✓ ${escapeHtml(h)}</span>`).join("");
  }

  const photos = Array.isArray(aboutData.photos) ? aboutData.photos : [];
  if (cntBadge) cntBadge.textContent = `${photos.length} Photo${photos.length === 1 ? "" : "s"}`;

  if (galEl) {
    galEl.innerHTML = photos.length ? photos.map(p => {
      const fbKind = p.fallbackKind === "counter" ? "counter" : "front";
      return `
        <div class="about-photo-card" onclick="openPhotoLightbox('${escapeAttr(p.src)}', '${escapeAttr(p.caption || "")}')">
          <img src="${escapeAttr(p.src)}" alt="${escapeAttr(p.caption || "Shop Photo")}" onerror="handleAboutImgError(this, '${fbKind}')" />
          <div class="about-photo-caption">${escapeHtml(p.caption || "Satvik Dairy Store")}</div>
        </div>
      `;
    }).join("") : `<p style="color:var(--muted);font-size:13px;">No shop photos added yet.</p>`;
  }

  if (editorCard) {
    editorCard.style.display = ownerUnlocked ? "block" : "none";
    if (ownerUnlocked) {
      const hInp = document.getElementById("editAboutHeadingInput");
      const tInp = document.getElementById("editAboutTaglineInput");
      const dInp = document.getElementById("editAboutDescInput");
      const hiInp = document.getElementById("editAboutHighlightsInput");
      if (hInp && document.activeElement !== hInp) hInp.value = aboutData.heading || "";
      if (tInp && document.activeElement !== tInp) tInp.value = aboutData.tagline || "";
      if (dInp && document.activeElement !== dInp) dInp.value = aboutData.description || "";
      if (hiInp && document.activeElement !== hiInp) hiInp.value = highlights.join(", ");
      renderOwnerAboutPhotosManager();
    }
  }
}

function saveAboutContentByOwner() {
  if (!ownerUnlocked) return alert("Only Owner can edit About Us.");
  const heading = (document.getElementById("editAboutHeadingInput").value || "").trim() || DEFAULT_ABOUT_DATA.heading;
  const tagline = (document.getElementById("editAboutTaglineInput").value || "").trim() || DEFAULT_ABOUT_DATA.tagline;
  const description = (document.getElementById("editAboutDescInput").value || "").trim() || DEFAULT_ABOUT_DATA.description;
  const rawHi = (document.getElementById("editAboutHighlightsInput").value || "").trim();
  const highlights = rawHi ? rawHi.split(",").map(s => s.trim()).filter(Boolean) : DEFAULT_ABOUT_DATA.highlights;

  aboutData = { ...aboutData, heading, tagline, description, highlights };
  localStorage.setItem("satvik_apo_v22_about", JSON.stringify(aboutData));
  renderAboutSection();
  alert("About Us details saved!");
}

function addAboutPhotosByOwner() {
  if (!ownerUnlocked) return alert("Only Owner can add shop photos.");
  const fileInput = document.getElementById("newAboutPhotoFiles");
  const capInput = document.getElementById("newAboutPhotoCaption");
  const files = fileInput && fileInput.files ? Array.from(fileInput.files) : [];
  if (!files.length) return alert("Please select at least one image file.");

  const baseCap = (capInput && capInput.value.trim()) || "Satvik Dairy — Amul Franchise Store";
  let pending = files.length;

  files.forEach((file, idx) => {
    const reader = new FileReader();
    reader.onload = ev => {
      const dataUrl = ev.target && ev.target.result;
      if (dataUrl) {
        const photos = Array.isArray(aboutData.photos) ? [...aboutData.photos] : [];
        photos.push({
          id: `photo-${Date.now()}-${idx}`,
          caption: files.length > 1 ? `${baseCap} (${idx + 1})` : baseCap,
          src: dataUrl,
          fallbackKind: "front"
        });
        aboutData = { ...aboutData, photos };
        localStorage.setItem("satvik_apo_v22_about", JSON.stringify(aboutData));
      }
      pending -= 1;
      if (pending === 0) {
        if (fileInput) fileInput.value = "";
        if (capInput) capInput.value = "";
        renderAboutSection();
        alert("Shop photo(s) added!");
      }
    };
    reader.readAsDataURL(file);
  });
}

function updateAboutPhotoCaptionByOwner(photoId) {
  if (!ownerUnlocked) return alert("Only Owner can edit captions.");
  const inp = document.getElementById(`aboutCapInput_${photoId}`);
  const newCap = inp ? inp.value.trim() : "";
  aboutData.photos = (aboutData.photos || []).map(p => p.id === photoId ? { ...p, caption: newCap || p.caption } : p);
  localStorage.setItem("satvik_apo_v22_about", JSON.stringify(aboutData));
  renderAboutSection();
  alert("Caption updated.");
}

function deleteAboutPhotoByOwner(photoId) {
  if (!ownerUnlocked) return alert("Only Owner can delete photos.");
  if (!confirm("Delete this photo from About Us gallery?")) return;
  aboutData.photos = (aboutData.photos || []).filter(p => p.id !== photoId);
  localStorage.setItem("satvik_apo_v22_about", JSON.stringify(aboutData));
  renderAboutSection();
}

function restoreDefaultAboutData() {
  if (!ownerUnlocked) return alert("Only Owner can reset About Us.");
  if (!confirm("Reset About Us text and photos to default?")) return;
  aboutData = JSON.parse(JSON.stringify(DEFAULT_ABOUT_DATA));
  localStorage.setItem("satvik_apo_v22_about", JSON.stringify(aboutData));
  renderAboutSection();
}

function renderOwnerAboutPhotosManager() {
  const listEl = document.getElementById("ownerAboutPhotosManagerList");
  if (!listEl) return;
  const photos = Array.isArray(aboutData.photos) ? aboutData.photos : [];
  listEl.innerHTML = photos.length ? photos.map(p => `
    <div class="order-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
      <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:220px;">
        <img src="${escapeAttr(p.src)}" alt="${escapeAttr(p.caption || "")}" style="width:60px;height:44px;object-fit:cover;border-radius:6px;border:1px solid var(--border);" />
        <input id="aboutCapInput_${escapeAttr(p.id)}" class="input-field" style="margin-bottom:0;" type="text" value="${escapeAttr(p.caption || "")}" />
      </div>
      <div class="order-actions" style="margin-top:0;">
        <button type="button" class="btn-small" onclick="updateAboutPhotoCaptionByOwner('${escapeAttr(p.id)}')">Save Caption</button>
        <button type="button" class="btn-danger" onclick="deleteAboutPhotoByOwner('${escapeAttr(p.id)}')">Delete</button>
      </div>
    </div>
  `).join("") : `<p style="color:var(--muted);font-size:12.5px;">No photos in gallery.</p>`;
}

/* ---------------- ALERT SYSTEM (OWNER / APPROVED STAFF ONLY) ---------------- */
function updateAlertSettingsUI() {
  const pSt = document.getElementById("popupSettingStatus");
  const pBtn = document.getElementById("popupSettingToggleBtn");
  const sSt = document.getElementById("soundSettingStatus");
  const sBtn = document.getElementById("soundSettingToggleBtn");
  if (pSt) {
    pSt.className = "status-badge " + (popupAlertEnabled ? "s-paid" : "s-rejected");
    pSt.textContent = popupAlertEnabled ? "ENABLED" : "DISABLED";
  }
  if (pBtn) pBtn.textContent = popupAlertEnabled ? "Turn OFF Pop-Up" : "Turn ON Pop-Up";
  if (sSt) {
    sSt.className = "status-badge " + (soundAlertEnabled ? "s-paid" : "s-rejected");
    sSt.textContent = soundAlertEnabled ? "ENABLED" : "DISABLED";
  }
  if (sBtn) sBtn.textContent = soundAlertEnabled ? "Turn OFF Sound" : "Turn ON Sound";
}

function togglePopupAlertSetting() {
  if (!ownerUnlocked) return alert("Only Owner can change alert settings.");
  popupAlertEnabled = !popupAlertEnabled;
  localStorage.setItem("satvik_apo_v22_popup_alert", popupAlertEnabled ? "1" : "0");
  if (!popupAlertEnabled) closeIncomingModal(false);
  updateAlertSettingsUI();
}

function toggleSoundAlert() {
  if (!ownerUnlocked) return alert("Only Owner can change sound settings.");
  soundAlertEnabled = !soundAlertEnabled;
  localStorage.setItem("satvik_apo_v22_sound_alert", soundAlertEnabled ? "1" : "0");
  if (!soundAlertEnabled) stopRingingLoop();
  updateAlertSettingsUI();
}

function playRingtoneBeep() {
  if (!soundAlertEnabled || !hasAnyOperatorAccess()) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;
    [0, 0.22].forEach(offset => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(880, now + offset);
      osc.frequency.setValueAtTime(1174.66, now + offset + 0.09);
      gain.gain.setValueAtTime(0.16, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.19);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.2);
    });
  } catch (_) {}
}

function triggerDeviceVibration() {
  if (!hasAnyOperatorAccess()) return;
  try {
    if (navigator.vibrate) navigator.vibrate([250, 120, 250]);
  } catch (_) {}
}

function startRingingLoop() {
  if (!hasAnyOperatorAccess()) return;
  stopRingingLoop();
  playRingtoneBeep();
  triggerDeviceVibration();
  ringingInterval = setInterval(() => {
    if (!hasAnyOperatorAccess()) {
      stopRingingLoop();
      return;
    }
    playRingtoneBeep();
    triggerDeviceVibration();
  }, 2600);
}

function stopRingingLoop() {
  if (ringingInterval) {
    clearInterval(ringingInterval);
    ringingInterval = null;
  }
}

function triggerIncomingOrderAlert(order, kind = "NEW_ORDER") {
  /* Strictly ONLY for Owner or Approved Staff — never on customer devices */
  if (!order || !hasAnyOperatorAccess()) return;
  const entry = {
    orderId: order.id,
    kind,
    title: kind === "PAYMENT_RECEIVED"
      ? `Payment Update • Order #${order.id}`
      : `New ${order.type === "BULK" ? "Bulk " : ""}Order • #${order.id}`,
    summary: `${order.name} (${order.phone}) • ₹${Number(order.total || 0)} • ${order.status}`
  };
  activeAlertQueue = [entry, ...activeAlertQueue.filter(x => !(x.orderId === entry.orderId && x.kind === entry.kind))];
  renderIncomingOrderAlert();
  startRingingLoop();
  if (popupAlertEnabled) openIncomingModal(entry);
}

function renderIncomingOrderAlert() {
  const banner = document.getElementById("incomingOrderAlertBanner");
  const txt = document.getElementById("incomingOrderAlertText");
  if (!banner) return;
  if (!hasAnyOperatorAccess() || !activeAlertQueue.length) {
    banner.style.display = "none";
    return;
  }
  banner.style.display = "flex";
  if (txt) txt.textContent = `${activeAlertQueue[0].title}: ${activeAlertQueue[0].summary}`;
}

function openIncomingModal(entry) {
  if (!hasAnyOperatorAccess()) return;
  const backdrop = document.getElementById("incomingOrderModalBackdrop");
  if (!backdrop) return;
  const ord = orders.find(o => o.id === entry.orderId);
  currentPopupOrder = ord || null;

  const badge = document.getElementById("incomingModalBadge");
  const title = document.getElementById("incomingModalTitle");
  const details = document.getElementById("incomingModalDetails");
  const primaryBtn = document.getElementById("incomingModalPrimaryBtn");

  if (badge) {
    badge.className = "status-badge " + (entry.kind === "PAYMENT_RECEIVED" ? "s-paid" : "s-pending");
    badge.textContent = entry.kind === "PAYMENT_RECEIVED" ? "PAYMENT RECEIVED" : "NEW ORDER RECEIVED";
  }
  if (title) title.textContent = entry.title;
  if (details) {
    if (ord) {
      details.innerHTML = `
        <div><strong>Token:</strong> ${escapeHtml(getCounterToken(ord))} • <strong>Status:</strong> ${escapeHtml(ord.status)}</div>
        <div><strong>Customer:</strong> ${escapeHtml(ord.name)} (${escapeHtml(ord.phone)})</div>
        ${ord.slot ? `<div><strong>Slot:</strong> ${escapeHtml(ord.slot)}</div>` : ""}
        <div><strong>Items:</strong> ${(ord.items || []).map(i => `${escapeHtml(i.name)} (${escapeHtml(i.pack)}) x${Number(i.qty)}`).join(", ")}</div>
        <div style="margin-top:6px;"><strong>Total Amount:</strong> ₹${Number(ord.total || 0)}</div>
      `;
    } else {
      details.textContent = entry.summary;
    }
  }
  if (primaryBtn) {
    primaryBtn.style.display = ord && ord.status === "PENDING" ? "inline-block" : "none";
  }
  backdrop.style.display = "flex";
}

function acceptOrderFromPopup() {
  if (!canAcceptOrManageOrders()) return alert("Only Owner or Approved Staff can accept orders.");
  if (!currentPopupOrder) return;
  const targetId = currentPopupOrder.id;
  closeIncomingModal(true);
  setStatus(targetId, "ACCEPTED");
}

function acknowledgeIncomingModal() {
  stopRingingLoop();
  if (currentPopupOrder) {
    activeAlertQueue = activeAlertQueue.filter(x => x.orderId !== currentPopupOrder.id);
  } else {
    activeAlertQueue = [];
  }
  renderIncomingOrderAlert();
  const backdrop = document.getElementById("incomingOrderModalBackdrop");
  if (backdrop) backdrop.style.display = "none";
  currentPopupOrder = null;
}

function acknowledgeNewOrderAlert() {
  stopRingingLoop();
  activeAlertQueue = [];
  currentPopupOrder = null;
  renderIncomingOrderAlert();
  const backdrop = document.getElementById("incomingOrderModalBackdrop");
  if (backdrop) backdrop.style.display = "none";
}

function closeIncomingModal(stopRingToo = false) {
  if (stopRingToo) stopRingingLoop();
  const backdrop = document.getElementById("incomingOrderModalBackdrop");
  if (backdrop) backdrop.style.display = "none";
  currentPopupOrder = null;
}

/* ---------------- GOOGLE REVIEW & ITEMIZED BILL MODALS ---------------- */
function openReviewModal(orderId) {
  lastReviewedOrderId = orderId;
  const el = document.getElementById("reviewOrderId");
  if (el) el.textContent = orderId;
  const qrImg = document.getElementById("reviewQrImg");
  if (qrImg) resetQrImg(qrImg, "reviewQrFallback", buildQrUrl(GOOGLE_REVIEW_URL, 150));
  const backdrop = document.getElementById("reviewModalBackdrop");
  if (backdrop) backdrop.style.display = "flex";
}

function closeReviewModal() {
  const backdrop = document.getElementById("reviewModalBackdrop");
  if (backdrop) backdrop.style.display = "none";
}

function openItemizedBillModal(orderId) {
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  const token = getCounterToken(order);
  const badge = document.getElementById("billTokenBadge");
  const body = document.getElementById("itemizedBillBody");
  if (badge) badge.textContent = `TOKEN: ${token}`;
  if (body) {
    body.innerHTML = `
      <div style="margin-bottom:8px;">
        <strong>Order ID:</strong> #${escapeHtml(order.id)} • <strong>Status:</strong> ${escapeHtml(order.status)}<br>
        <strong>Customer:</strong> ${escapeHtml(order.name)} (${escapeHtml(order.phone)})<br>
        <strong>Date:</strong> ${escapeHtml(getOrderDateISO(order))} ${order.slot ? `• <strong>Slot:</strong> ${escapeHtml(order.slot)}` : ""}
      </div>
      <table class="bill-table">
        <thead>
          <tr><th>Item</th><th>Pack</th><th>Qty</th><th>MRP</th><th>Amt</th></tr>
        </thead>
        <tbody>
          ${(order.items || []).map(it => `
            <tr>
              <td>${escapeHtml(it.name)}</td>
              <td>${escapeHtml(it.pack)}</td>
              <td>${Number(it.qty || 0)}</td>
              <td>₹${Number(it.price || 0)}</td>
              <td>₹${Number(it.price || 0) * Number(it.qty || 0)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
      <div style="margin-top:8px;text-align:right;font-weight:800;">
        ${order.type === "BULK" ? `<div>MRP: ₹${Number(order.gross ?? order.total ?? 0)} | Discount: −₹${Number(order.discount || 0)}</div>` : ""}
        <div style="font-size:14px;color:var(--red-dark);">Net Total: ₹${Number(order.total || 0)}</div>
      </div>
    `;
  }
  const backdrop = document.getElementById("itemizedBillModalBackdrop");
  if (backdrop) backdrop.style.display = "flex";
}

function closeItemizedBillModal() {
  const backdrop = document.getElementById("itemizedBillModalBackdrop");
  if (backdrop) backdrop.style.display = "none";
}

function printItemizedBill() {
  window.print();
}

/* ---------------- MODIFY ORDER MODAL ---------------- */
function openModifyOrderModal(orderId) {
  if (!canAcceptOrManageOrders()) return alert("Only Owner or Approved Staff can modify orders.");
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  modifyingOrderId = orderId;
  modifyDraftItems = (order.items || []).map(it => ({ ...it }));
  const idEl = document.getElementById("modifyOrderModalId");
  if (idEl) idEl.textContent = `#${orderId}`;

  const sel = document.getElementById("modifyAddItemSelect");
  if (sel) {
    sel.innerHTML = items.map(m =>
      `<option value="${Number(m.id)}">${escapeHtml(m.name)} (${escapeHtml(m.pack)}) — ₹${Number(m.price)}</option>`
    ).join("");
  }
  renderModifyDraft();
  const backdrop = document.getElementById("modifyOrderModalBackdrop");
  if (backdrop) backdrop.style.display = "flex";
}

function closeModifyOrderModal() {
  modifyingOrderId = null;
  modifyDraftItems = [];
  const backdrop = document.getElementById("modifyOrderModalBackdrop");
  if (backdrop) backdrop.style.display = "none";
}

function changeModifyDraftQty(idx, delta) {
  if (!modifyDraftItems[idx]) return;
  modifyDraftItems[idx].qty = Number(modifyDraftItems[idx].qty || 0) + delta;
  if (modifyDraftItems[idx].qty <= 0) modifyDraftItems.splice(idx, 1);
  renderModifyDraft();
}

function addProductToModifyDraft() {
  const sel = document.getElementById("modifyAddItemSelect");
  const qtyInp = document.getElementById("modifyAddItemQty");
  const prodId = Number(sel ? sel.value : 0);
  const addQty = Math.max(1, Number(qtyInp ? qtyInp.value : 1));
  const prod = items.find(m => Number(m.id) === prodId);
  if (!prod) return;

  const existingIdx = modifyDraftItems.findIndex(x => Number(x.id) === prodId);
  if (existingIdx >= 0) {
    modifyDraftItems[existingIdx].qty = Number(modifyDraftItems[existingIdx].qty || 0) + addQty;
  } else {
    modifyDraftItems.push({
      id: prod.id,
      name: prod.name,
      pack: prod.pack,
      cat: prod.cat,
      price: prod.price,
      qty: addQty
    });
  }
  renderModifyDraft();
}

function renderModifyDraft() {
  const listEl = document.getElementById("modifyOrderItemsList");
  const sumEl = document.getElementById("modifyOrderSummaryBox");
  const origOrder = orders.find(o => o.id === modifyingOrderId);
  const isBulk = origOrder && origOrder.type === "BULK";

  const gross = modifyDraftItems.reduce((s, x) => s + Number(x.price || 0) * Number(x.qty || 0), 0);
  const nonMilkGross = modifyDraftItems
    .filter(x => String(x.cat || "").toLowerCase() !== "milk")
    .reduce((s, x) => s + Number(x.price || 0) * Number(x.qty || 0), 0);
  const discount = isBulk && nonMilkGross > 1000 ? Math.floor(nonMilkGross / 1000) * 10 : 0;
  const net = Math.max(0, gross - discount);

  if (listEl) {
    listEl.innerHTML = modifyDraftItems.length ? modifyDraftItems.map((it, idx) => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #fce7ea;gap:8px;">
        <div>
          <strong style="font-size:13px;">${escapeHtml(it.name)}</strong> <small style="color:var(--muted);">(${escapeHtml(it.pack)})</small><br>
          <small style="color:var(--muted);">₹${Number(it.price || 0)} × ${Number(it.qty || 0)}</small>
        </div>
        <div class="qty-ctrl">
          <button type="button" onclick="changeModifyDraftQty(${idx}, -1)">-</button>
          <span>${Number(it.qty || 0)}</span>
          <button type="button" onclick="changeModifyDraftQty(${idx}, 1)">+</button>
        </div>
      </div>
    `).join("") : `<p style="color:var(--muted);font-size:12.5px;">No items in order.</p>`;
  }

  if (sumEl) {
    sumEl.innerHTML = `
      <div class="breakdown-line"><span>Gross MRP</span><strong>₹${gross}</strong></div>
      ${isBulk ? `<div class="breakdown-line"><span>Bulk Discount</span><strong style="color:var(--green);">−₹${discount}</strong></div>` : ""}
      <div class="breakdown-line breakdown-total"><span>Updated Total</span><span>₹${net}</span></div>
    `;
  }
}

function commitModifiedOrder(acceptAfterSave = false) {
  if (!canAcceptOrManageOrders()) return alert("Only Owner or Approved Staff can modify orders.");
  if (!modifyingOrderId) return;
  if (!modifyDraftItems.length) return alert("Order must have at least one item.");

  let updatedOrder = null;
  orders = orders.map(o => {
    if (o.id !== modifyingOrderId) return o;
    const isBulk = o.type === "BULK";
    const gross = modifyDraftItems.reduce((s, x) => s + Number(x.price || 0) * Number(x.qty || 0), 0);
    const nonMilkGross = modifyDraftItems
      .filter(x => String(x.cat || "").toLowerCase() !== "milk")
      .reduce((s, x) => s + Number(x.price || 0) * Number(x.qty || 0), 0);
    const discount = isBulk && nonMilkGross > 1000 ? Math.floor(nonMilkGross / 1000) * 10 : 0;
    const net = Math.max(0, gross - discount);

    updatedOrder = {
      ...o,
      items: modifyDraftItems.map(x => ({ ...x })),
      gross,
      discount,
      total: net,
      status: acceptAfterSave ? "ACCEPTED" : o.status,
      updatedAt: Date.now()
    };
    return updatedOrder;
  });

  closeModifyOrderModal();
  save();
  if (updatedOrder) {
    syncToGoogleSheet({ action: "saveOrder", order: updatedOrder });
    showCustomerStatusNotification(updatedOrder, updatedOrder.status);
  }
}

function saveModifiedOrderOnly() {
  commitModifiedOrder(false);
}

function saveAndAcceptModifiedOrder() {
  commitModifiedOrder(true);
}

/* ---------------- SUBSCRIPTIONS ---------------- */
function populateSubscriptionItemOptions() {
  const sel = document.getElementById("subItemSelect");
  if (!sel) return;
  const dairyRoutineItems = items.filter(i => i.cat === "Milk" || i.cat === "Dahi");
  const prevVal = sel.value;
  sel.innerHTML = dairyRoutineItems.map(it =>
    `<option value="${Number(it.id)}">${escapeHtml(it.name)} (${escapeHtml(it.pack)}) — ₹${Number(it.price)}</option>`
  ).join("");
  if (prevVal && dairyRoutineItems.some(x => String(x.id) === String(prevVal))) {
    sel.value = prevVal;
  }
}

function submitMilkDahiSubscription() {
  const prodId = Number(document.getElementById("subItemSelect").value);
  const qty = Math.max(1, Number(document.getElementById("subQtyInput").value || 1));
  const freq = document.getElementById("subFreqSelect").value;
  const slot = document.getElementById("subSlotSelect").value;
  const name = (document.getElementById("subNameInput").value || "").trim();
  const phone = (document.getElementById("subPhoneInput").value || "").trim();
  const prod = items.find(m => Number(m.id) === prodId);

  if (!prod) return alert("Please select a Milk or Dahi item.");
  if (!name || phone.length < 10) return alert("Please enter your name and 10-digit mobile number.");

  saveCustomerProfile(name, phone, phone);
  const sub = {
    id: "SUB" + Math.floor(1000 + Math.random() * 9000),
    createdDate: getLocalDateISO(),
    createdAt: Date.now(),
    itemId: prod.id,
    itemName: prod.name,
    pack: prod.pack,
    price: prod.price,
    qty,
    freq,
    slot,
    name,
    phone,
    status: "ACTIVE"
  };
  subscriptions.unshift(sub);
  localStorage.setItem("satvik_apo_v22_subs", JSON.stringify(subscriptions));
  syncToGoogleSheet({ action: "saveSubscription", subscription: sub });
  renderSubscriptions();
  alert(`Subscription #${sub.id} started for ${prod.name} (${freq})!`);
}

function toggleSubscriptionStatus(subId) {
  subscriptions = subscriptions.map(s => {
    if (s.id !== subId) return s;
    const next = { ...s, status: s.status === "ACTIVE" ? "PAUSED" : "ACTIVE" };
    syncToGoogleSheet({ action: "saveSubscription", subscription: next });
    return next;
  });
  localStorage.setItem("satvik_apo_v22_subs", JSON.stringify(subscriptions));
  renderSubscriptions();
}

function renderSubscriptions() {
  const custEl = document.getElementById("customerSubscriptionsList");
  const ownEl = document.getElementById("ownerSubscriptionsList");
  const badgeEl = document.getElementById("ownerSubCountBadge");
  if (badgeEl) badgeEl.textContent = subscriptions.length;

  const lookupPhone = ((document.getElementById("customerMobileLookup") || {}).value || (customerProfile && customerProfile.phone) || "").replace(/\D/g, "");
  const custSubs = lookupPhone.length >= 10
    ? subscriptions.filter(s => String(s.phone || "").replace(/\D/g, "").includes(lookupPhone))
    : subscriptions.slice(0, 5);

  if (custEl) {
    custEl.innerHTML = custSubs.length ? custSubs.map(s => `
      <div class="sub-card">
        <div><strong>#${escapeHtml(s.id)} • ${escapeHtml(s.itemName)}</strong> (${escapeHtml(s.pack)}) × ${Number(s.qty)} — ${escapeHtml(s.freq)}</div>
        <div style="font-size:12px;color:var(--muted);">${escapeHtml(s.slot)} • ₹${Number(s.price) * Number(s.qty)}/day • Status: <strong>${escapeHtml(s.status)}</strong></div>
        <div class="order-actions">
          <button type="button" class="btn-small" onclick="toggleSubscriptionStatus('${escapeAttr(s.id)}')">${s.status === "ACTIVE" ? "Pause Routine" : "Resume Routine"}</button>
        </div>
      </div>
    `).join("") : `<p style="font-size:12px;color:var(--muted);">No active milk/dahi subscriptions found.</p>`;
  }

  if (ownEl) {
    ownEl.innerHTML = subscriptions.length ? subscriptions.map(s => `
      <div class="sub-card">
        <div><strong>#${escapeHtml(s.id)} • ${escapeHtml(s.name)}</strong> (${escapeHtml(s.phone)}) — <strong>${escapeHtml(s.status)}</strong></div>
        <div style="font-size:12px;">${escapeHtml(s.itemName)} (${escapeHtml(s.pack)}) × ${Number(s.qty)} • ${escapeHtml(s.freq)} • ${escapeHtml(s.slot)}</div>
        ${canAcceptOrManageOrders() ? `
          <div class="order-actions">
            <button type="button" class="btn-small" onclick="toggleSubscriptionStatus('${escapeAttr(s.id)}')">${s.status === "ACTIVE" ? "Pause" : "Activate"}</button>
          </div>
        ` : ""}
      </div>
    `).join("") : `<p style="font-size:12.5px;color:var(--muted);">No subscriptions yet.</p>`;
  }
}

/* ---------------- COUNTER QR POSTER ---------------- */
function renderCounterPoster() {
  const inp = document.getElementById("counterWebsiteUrlInput");
  const disp = document.getElementById("counterPosterUrlDisplay");
  const qrImg = document.getElementById("counterWebsiteQrImg");
  const url = counterPosterUrl || window.location.href;
  if (inp && document.activeElement !== inp) inp.value = url;
  if (disp) disp.textContent = `Poster URL: ${url}`;
  if (qrImg) resetQrImg(qrImg, "counterQrFallback", buildQrUrl(url, 110));
}

function updateCounterPosterUrl() {
  if (!ownerUnlocked) return alert("Only Owner can update Counter QR URL.");
  const val = (document.getElementById("counterWebsiteUrlInput").value || "").trim();
  counterPosterUrl = val || window.location.href;
  localStorage.setItem("satvik_apo_v22_counter_url", counterPosterUrl);
  renderCounterPoster();
}

function printCounterPoster() {
  window.print();
}

/* ---------------- OWNER STOCK & NEW PRODUCT ---------------- */
function setOwnerStockQuickFilter(mode) {
  ownerStockQuickFilter = mode;
  ["stockQuickAllBtn", "stockQuickLowBtn", "stockQuickOutBtn"].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.classList.remove("active");
  });
  const activeMap = {
    ALL: "stockQuickAllBtn",
    LOW_STOCK: "stockQuickLowBtn",
    OUT_OF_STOCK: "stockQuickOutBtn"
  };
  const target = document.getElementById(activeMap[mode]);
  if (target) target.classList.add("active");
  renderOwnerStockList();
}

function updateOwnerStockStatus(prodId, nextStatus) {
  if (!ownerUnlocked) return alert("Only Owner can update stock status.");
  items = items.map(it => Number(it.id) === Number(prodId) ? { ...it, stockStatus: nextStatus } : it);
  save();
}

function updateOwnerItemMrp(prodId) {
  if (!ownerUnlocked) return alert("Only Owner can update MRP.");
  const inp = document.getElementById(`ownerMrpInput_${prodId}`);
  const val = Number(inp ? inp.value : 0);
  if (!val || val <= 0) return alert("Enter a valid MRP.");
  items = items.map(it => Number(it.id) === Number(prodId) ? { ...it, price: val } : it);
  save();
  alert("MRP updated.");
}

function triggerOwnerPicUpload(prodId) {
  if (!ownerUnlocked) return alert("Only Owner can upload product photos.");
  uploadTargetProdId = prodId;
  const inp = document.getElementById("ownerPicFileInput");
  if (inp) {
    inp.value = "";
    inp.click();
  }
}

function handleOwnerPicUpload(ev) {
  if (!ownerUnlocked || !uploadTargetProdId) return;
  const file = ev.target && ev.target.files && ev.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const dataUrl = e.target && e.target.result;
    if (dataUrl) {
      items = items.map(it => Number(it.id) === Number(uploadTargetProdId) ? { ...it, customPic: dataUrl } : it);
      save();
    }
    uploadTargetProdId = null;
  };
  reader.readAsDataURL(file);
}

function addNewProductFromOwner() {
  if (!ownerUnlocked) return alert("Only Owner can add products.");
  const name = (document.getElementById("newProdName").value || "").trim();
  const pack = (document.getElementById("newProdPack").value || "").trim() || "Standard Pack";
  const cat = document.getElementById("newProdCat").value;
  const subcat = (document.getElementById("newProdSubcat").value || "").trim() || "General";
  const price = Number(document.getElementById("newProdPrice").value || 0);
  const fileInput = document.getElementById("newProdPicFile");
  const file = fileInput && fileInput.files && fileInput.files[0];

  if (!name || price <= 0) return alert("Enter product name and valid MRP.");

  const nextId = items.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
  const picMap = {
    "Milk": "milk",
    "Dahi": "dahi",
    "Butter, Cheese & Paneer": "paneer",
    "Ghee": "ghee",
    "Ice Cream & Frozen": "icecream",
    "Sweets & Mithai": "sweets",
    "Beverages & Cookies": "drinks"
  };

  const finishAdd = customPic => {
    items.push({
      id: nextId,
      cat,
      subcat,
      name,
      pack,
      price,
      stockStatus: "IN_STOCK",
      picKey: picMap[cat] || "milk",
      customPic: customPic || null
    });
    document.getElementById("newProdName").value = "";
    document.getElementById("newProdPack").value = "";
    document.getElementById("newProdSubcat").value = "";
    document.getElementById("newProdPrice").value = "";
    if (fileInput) fileInput.value = "";
    save();
    alert(`Added "${name}" to catalog!`);
  };

  if (file) {
    const reader = new FileReader();
    reader.onload = ev => finishAdd(ev.target && ev.target.result);
    reader.readAsDataURL(file);
  } else {
    finishAdd(null);
  }
}

function renderOwnerStockList() {
  const listEl = document.getElementById("ownerStockList");
  const lowCntEl = document.getElementById("ownerLowStockCount");
  const outCntEl = document.getElementById("ownerOutStockCount");
  if (!listEl) return;

  const lowCnt = items.filter(i => normalizeStockStatus(i) === "LOW_STOCK").length;
  const outCnt = items.filter(i => normalizeStockStatus(i) === "OUT_OF_STOCK").length;
  if (lowCntEl) lowCntEl.textContent = lowCnt;
  if (outCntEl) outCntEl.textContent = outCnt;

  const q = ((document.getElementById("ownerStockSearch") || {}).value || "").toLowerCase().trim();
  const filtered = items.filter(i => {
    const st = normalizeStockStatus(i);
    const matchFilter = ownerStockQuickFilter === "ALL" || st === ownerStockQuickFilter;
    const matchQ = !q || i.name.toLowerCase().includes(q) || i.cat.toLowerCase().includes(q) || i.pack.toLowerCase().includes(q);
    return matchFilter && matchQ;
  });

  listEl.innerHTML = filtered.slice(0, 40).map(it => {
    const st = normalizeStockStatus(it);
    const idNum = Number(it.id);
    return `
      <div class="order-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="prod-pic">${renderItemPic(it)}</div>
          <div>
            <strong>${escapeHtml(it.name)}</strong> ${getStockBadgeHtml(it)}<br>
            <small style="color:var(--muted);">${escapeHtml(it.cat)} • ${escapeHtml(it.pack)}</small>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <input id="ownerMrpInput_${idNum}" class="input-field" style="width:76px;margin-bottom:0;padding:6px 8px;" type="number" step="0.5" value="${Number(it.price || 0)}" />
          <button type="button" class="btn-small" onclick="updateOwnerItemMrp(${idNum})">Save MRP</button>
          <button type="button" class="btn-small" onclick="updateOwnerStockStatus(${idNum}, 'IN_STOCK')">In</button>
          <button type="button" class="btn-small" onclick="updateOwnerStockStatus(${idNum}, 'LOW_STOCK')">Low</button>
          <button type="button" class="btn-small" onclick="updateOwnerStockStatus(${idNum}, 'OUT_OF_STOCK')">Out</button>
          <button type="button" class="btn-small" onclick="triggerOwnerPicUpload(${idNum})">Photo</button>
        </div>
      </div>
    `;
  }).join("") || `<p style="color:var(--muted);font-size:12.5px;">No matching items.</p>`;
}

/* ---------------- EXPORTS & RESET ---------------- */
function resetOrders() {
  if (!ownerUnlocked) return alert("Only Owner can clear orders.");
  if (!confirm("Delete ALL orders permanently?")) return;
  orders = [];
  save();
  syncToGoogleSheet({ action: "clearOrders" });
}

function getFilteredOwnerOrders() {
  const q = ((document.getElementById("ownerOrderSearch") || {}).value || "").toLowerCase().trim();
  const typeSel = ((document.getElementById("ownerTypeSelect") || {}).value || "ALL");
  const periodSel = ((document.getElementById("ownerPeriodSelect") || {}).value || "ALL_TIME");
  const fromDate = ((document.getElementById("ownerFromDate") || {}).value || "");
  const toDate = ((document.getElementById("ownerToDate") || {}).value || "");

  const todayISO = getLocalDateISO();
  const curMonthPrefix = todayISO.slice(0, 7);
  const curYearPrefix = todayISO.slice(0, 4);

  return orders.filter(o => {
    const dISO = getOrderDateISO(o);
    if (periodSel === "TODAY" && dISO !== todayISO) return false;
    if (periodSel === "THIS_MONTH" && !dISO.startsWith(curMonthPrefix)) return false;
    if (periodSel === "THIS_YEAR" && !dISO.startsWith(curYearPrefix)) return false;
    if (periodSel === "CUSTOM") {
      if (fromDate && dISO < fromDate) return false;
      if (toDate && dISO > toDate) return false;
    }
    if (typeSel === "REGULAR" && (o.type || "REGULAR") === "BULK") return false;
    if (typeSel === "BULK" && o.type !== "BULK") return false;
    if (typeSel === "PAID" && o.status !== "PAID") return false;

    if (ownerOrderFilter !== "ALL") {
      if (ownerOrderFilter === "BULK" && o.type !== "BULK") return false;
      if (ownerOrderFilter !== "BULK" && o.status !== ownerOrderFilter) return false;
    }

    if (q) {
      const hay = `${o.id} ${o.name} ${o.phone} ${o.status} ${getCounterToken(o)}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function toggleCustomDateAndRender() {
  const periodSel = ((document.getElementById("ownerPeriodSelect") || {}).value || "ALL_TIME");
  const box = document.getElementById("customDateRangeBox");
  if (box) box.style.display = periodSel === "CUSTOM" ? "grid" : "none";
  renderOrders();
}

function exportOrdersCSV(useFiltered = true) {
  const list = useFiltered ? getFilteredOwnerOrders() : orders;
  const headers = ["Order ID", "Token", "Type", "Date", "Customer", "Phone", "Status", "Payment Mode", "Items", "Total"];
  const rows = list.map(o => [
    o.id,
    getCounterToken(o),
    o.type || "REGULAR",
    getOrderDateISO(o),
    o.name,
    o.phone,
    o.status,
    o.paymentMode || "",
    (o.items || []).map(i => `${i.name} (${i.pack}) x${i.qty}`).join(" | "),
    o.total ?? 0
  ]);
  const csv = [headers, ...rows]
    .map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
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
    store: "Satvik Dairy (Amul Franchise Store)",
    storeNotice, bookingManuallyDisabled, visitShopMessage, orders, subscriptions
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

function showBulkFeedback(msg) {
  const el = document.getElementById("bulkAddFeedback");
  if (!el) return;
  el.textContent = msg;
  el.style.display = "block";
}

/* ---------------- BULK ORDER ---------------- */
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
          <button type="button" onclick="changeBulkQty(${Number(x.id)}, -1)">-</button>
          <span>${Number(x.qty || 0)}</span>
          <button type="button" onclick="changeBulkQty(${Number(x.id)}, 1)">+</button>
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
  const token = getCounterToken(o);
  const lines = [
    `*Satvik Dairy (Amul Franchise Store) — Order Summary*`,
    `Order ID: *#${o.id}* | Token: *${token}* (${isBulk ? "BULK ORDER" : "REGULAR ORDER"})`,
    `Status: *${o.status}*${o.paymentMode ? ` (${o.paymentMode})` : ""}`,
    isBulk && o.scheduledDate ? `Scheduled Date: *${o.scheduledDate}*` : "",
    o.slot ? `Pickup Slot: *${o.slot}*` : "",
    `Customer: ${o.name} (${o.phone})`,
    `Items: ${(o.items || []).map(i => `${i.name} (${i.pack}) x${i.qty}`).join(", ")}`,
    isBulk
      ? `MRP: ₹${o.gross ?? o.total} | Discount: -₹${o.discount || 0} | Payable: *₹${o.total}*`
      : `Total MRP: *₹${o.total}*`,
    `Shop Hours: 7:00 AM – 10:30 PM`,
    `Shop Address: ${SHOP_ADDRESS}`,
    `Google Maps: ${MAPS_LINK}`,
    `Google Review: ${GOOGLE_REVIEW_URL}`
  ].filter(Boolean);
  return lines.join("\n");
}

function openDirectWhatsAppSummary(orderId) {
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  window.open(`https://wa.me/${SHOP_WA_NUMBER}?text=${encodeURIComponent(formatWhatsAppSummary(order))}`, "_blank");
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
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const orderId = "BLK" + randNum;
  const counterToken = "PK-" + String(randNum).slice(-3);
  const newOrder = {
    id: orderId,
    counterToken,
    type: "BULK",
    createdDate: getLocalDateISO(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    scheduledDate: selectedDate,
    name,
    phone,
    items: entries,
    gross,
    discount,
    total: net,
    status: "PENDING"
  };
  orders.unshift(newOrder);
  bulkBasket = {};
  save();
  syncToGoogleSheet({ action: "saveOrder", order: newOrder });
  if (hasAnyOperatorAccess()) {
    triggerIncomingOrderAlert(newOrder, "NEW_ORDER");
  }

  document.getElementById("bulkPaymentPanel").innerHTML = `
    <div class="pay-box">
      <div style="font-weight:800;color:var(--red-dark);font-size:14px;">Bulk Order #${escapeHtml(orderId)} Sent to Shop!</div>
      <p style="font-size:12.5px;margin:6px 0;">Waiting for Owner / Approved Staff acceptance. Track live status in <strong>Orders &amp; Cart</strong>.</p>
      <button type="button" class="btn-primary" style="width:auto;padding:8px 14px;" onclick="showPage('cart')">Track Order Status →</button>
    </div>
  `;
}

function normalizeWhatsAppPhone(raw) {
  const digits = (raw || "").replace(/\D/g, "");
  return digits.length === 10 ? "91" + digits : digits;
}

function oneTapRepeat(orderId) {
  if (bookingManuallyDisabled) return alert("Visit Our Shop — Online regular booking is currently disabled.");
  const target = orders.find(o => o.id === orderId);
  if (!target) return;
  cart = {};
  (target.items || []).forEach(it => {
    const catalogItem = items.find(m => m.id === it.id);
    if (catalogItem && normalizeStockStatus(catalogItem) !== "OUT_OF_STOCK") {
      cart[it.id] = it.qty;
    }
  });
  renderQuickReorderAndFavourites();
  renderMenu();
  renderCart();
  showPage("cart");
}

function clearCart() {
  if (!Object.keys(cart).length) return;
  cart = {};
  renderQuickReorderAndFavourites();
  renderMenu();
  renderCart();
}

function save() {
  localStorage.setItem("satvik_apo_v22_items", JSON.stringify(items));
  localStorage.setItem("satvik_apo_v22_orders", JSON.stringify(orders));
  localStorage.setItem("satvik_apo_v22_subs", JSON.stringify(subscriptions));
  renderAll();
}

function showPage(page) {
  if (page === "owner" && !hasOwnerAccessParam() && !hasAnyOperatorAccess()) {
    page = "home";
  }
  ["home", "menu", "about", "bulk", "cart", "owner"].forEach(p => {
    const el = document.getElementById("page" + p.charAt(0).toUpperCase() + p.slice(1));
    if (el) el.style.display = page === p ? "block" : "none";
    const tab = document.getElementById("tab" + p.charAt(0).toUpperCase() + p.slice(1));
    if (tab) tab.classList.toggle("active", page === p);
  });
  updateOwnerTabVisibility();
  document.getElementById("cartFooter").style.display = (page === "home" || page === "about") ? "none" : "flex";
}

function renderCats() {
  const cats = ["All", ...new Set(items.map(i => i.cat))];
  if (!cats.includes(activeCat)) activeCat = "All";
  document.getElementById("catBar").innerHTML = cats.map(c =>
    `<button type="button" class="cat-btn ${activeCat === c ? "active" : ""}" onclick="selectCat('${escapeAttr(c)}')">${escapeHtml(c)}</button>`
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
    `<button type="button" class="subcat-btn ${activeSubcat === s ? "active" : ""}" onclick="selectSubcat('${escapeAttr(s)}')">${escapeHtml(s)}</button>`
  ).join("");
}

function selectSubcat(s) {
  activeSubcat = s;
  renderSubcats();
  renderMenu();
}

function renderMenu() {
  const q = ((document.getElementById("searchBox") || {}).value || "").toLowerCase().trim();
  const stockFilter = ((document.getElementById("menuStockFilter") || {}).value || "ALL");
  const sortMode = ((document.getElementById("menuSortSelect") || {}).value || "DEFAULT");

  let filtered = items.filter(i => {
    const st = normalizeStockStatus(i);
    const isFav = isFavouriteItem(i.id);
    const matchC = activeCat === "All" || i.cat === activeCat;
    const matchS = activeSubcat === "All" || i.subcat === activeSubcat;
    const matchStock =
      stockFilter === "ALL" ||
      (stockFilter === "FAV_ONLY" && isFav) ||
      st === stockFilter;
    const matchQ = !q || i.name.toLowerCase().includes(q) || i.subcat.toLowerCase().includes(q) || i.pack.toLowerCase().includes(q);
    return matchC && matchS && matchStock && matchQ;
  });

  if (sortMode === "PRICE_ASC") {
    filtered = [...filtered].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
  } else if (sortMode === "PRICE_DESC") {
    filtered = [...filtered].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
  }

  const countBadge = document.getElementById("menuItemCountBadge");
  if (countBadge) countBadge.textContent = `${filtered.length} Item${filtered.length === 1 ? "" : "s"}`;

  const bySub = {};
  filtered.forEach(item => {
    const key = `${item.cat} • ${item.subcat}`;
    if (!bySub[key]) bySub[key] = [];
    bySub[key].push(item);
  });

  document.getElementById("menuContainer").innerHTML = Object.entries(bySub).map(([subTitle, rows]) => `
    <div class="subcat-heading">${escapeHtml(subTitle)} (${rows.length})</div>
    ${rows.map(item => {
      const qty = cart[item.id] || 0;
      const st = normalizeStockStatus(item);
      const idNum = Number(item.id);
      const isFav = isFavouriteItem(idNum);
      const ctrl = bookingManuallyDisabled
        ? `<a class="btn-secondary-link" href="${escapeAttr(MAPS_LINK)}" target="_blank" rel="noopener noreferrer">Visit Shop</a>`
        : st === "OUT_OF_STOCK"
          ? `<span style="font-size:11px;font-weight:800;color:#b91c1c;">Out of Stock</span>`
          : qty === 0
            ? `<div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
                 <button type="button" class="add-btn" onclick="changeQty(${idNum}, 1)">+ Add</button>
                 <button type="button" class="btn-small" onclick="changeQty(${idNum}, 2)">+2</button>
                 <button type="button" class="btn-small" onclick="changeQty(${idNum}, 5)">+5</button>
               </div>`
            : `<div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
                 <div class="qty-ctrl">
                   <button type="button" onclick="changeQty(${idNum}, -1)">-</button>
                   <span>${qty}</span>
                   <button type="button" onclick="changeQty(${idNum}, 1)">+</button>
                 </div>
                 <button type="button" class="btn-small" onclick="changeQty(${idNum}, 5)">+5</button>
               </div>`;
      return `
        <div class="menu-row">
          <div class="menu-left">
            <div class="prod-pic">${renderItemPic(item)}</div>
            <div>
              <div class="item-title">
                ${escapeHtml(item.name)} ${getStockBadgeHtml(item)}
                <button type="button" class="fav-heart-btn ${isFav ? "active" : ""}" style="margin-left:5px;" onclick="toggleFavouriteItem(${idNum})" title="Toggle Favourite">${isFav ? "♥ Fav" : "♡"}</button>
              </div>
              <div class="item-pack">${escapeHtml(item.pack)}</div>
              <div class="item-price">MRP ₹${Number(item.price || 0)}</div>
            </div>
          </div>
          <div>${ctrl}</div>
        </div>
      `;
    }).join("")}
  `).join("") || `<p style="color:var(--muted);font-size:13px;">No items found for current filter.</p>`;
}

function changeQty(id, delta) {
  if (bookingManuallyDisabled && delta > 0) return alert("Visit Our Shop — Online regular booking is currently disabled.");
  const target = items.find(x => x.id === id);
  if (delta > 0 && target && normalizeStockStatus(target) === "OUT_OF_STOCK") {
    return alert("This item is currently Out of Stock.");
  }
  cart[id] = Math.max(0, (cart[id] || 0) + delta);
  if (cart[id] === 0) delete cart[id];
  renderQuickReorderAndFavourites();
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

  renderInstantQuickOrderBar();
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
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const newOrder = {
    id: "APO" + randNum,
    counterToken: "PK-" + String(randNum).slice(-3),
    type: "REGULAR",
    createdDate: getLocalDateISO(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    name,
    phone,
    slot,
    items: list,
    gross: tot,
    discount: 0,
    total: tot,
    status: "PENDING"
  };
  orders.unshift(newOrder);
  cart = {};
  save();
  syncToGoogleSheet({ action: "saveOrder", order: newOrder });
  if (hasAnyOperatorAccess()) {
    triggerIncomingOrderAlert(newOrder, "NEW_ORDER");
  }
  if (confirm("Order sent to Satvik Dairy! Waiting for Owner/Staff acceptance. Send WhatsApp summary too?")) {
    openDirectWhatsAppSummary(newOrder.id);
  }
}

/* ONLY Owner or Approved Staff can accept/reject/mark-paid/modify orders */
function setStatus(id, st, paymentMode = null) {
  if (!canAcceptOrManageOrders()) {
    return alert("Sirf Owner ya Approved Staff hi order accept / manage kar sakte hain.");
  }
  const target = orders.find(o => o.id === id);
  if (!target) return;
  if (st === "ACCEPTED" && target.type !== "BULK" && !isRegularOrderWindowOpen()) {
    return alert("Regular orders can only be accepted between 7:30 AM and 10:00 PM.");
  }

  let updatedOrder = null;
  orders = orders.map(o => {
    if (o.id !== id) return o;
    const nextReadyAt = st === "ACCEPTED" || st === "PAID"
      ? (o.pickupReadyAt || (Date.now() + 5 * 60 * 1000))
      : o.pickupReadyAt;
    updatedOrder = {
      ...o,
      counterToken: getCounterToken(o),
      status: st,
      paymentMode: st === "PAID" ? (paymentMode || o.paymentMode || "UPI") : o.paymentMode,
      pickupReadyAt: nextReadyAt,
      updatedAt: Date.now()
    };
    return updatedOrder;
  });

  save();
  if (updatedOrder) {
    syncToGoogleSheet({ action: "saveOrder", order: updatedOrder });
    showCustomerStatusNotification(updatedOrder, st === "PAID" ? `PAID (${updatedOrder.paymentMode || "UPI"})` : st);
  }
  if (st === "PAID") openReviewModal(id);
}

function getOrderCategories(order) {
  const cats = new Set();
  (order.items || []).forEach(it => {
    if (it.cat) {
      cats.add(it.cat);
      return;
    }
    const found = items.find(m => Number(m.id) === Number(it.id) || m.name === it.name);
    if (found && found.cat) cats.add(found.cat);
  });
  return [...cats];
}

function setCustomerOrderFilter(f) {
  customerOrderFilter = f;
  renderOrders();
}

function setCustomerCategoryFilter(c) {
  activeCustomerCategory = c;
  renderOrders();
}

function setOwnerOrderFilter(f) {
  ownerOrderFilter = f;
  renderOrders();
}

function getStatusBadgeClass(status) {
  if (status === "PAID") return "s-paid";
  if (status === "ACCEPTED") return "s-accepted";
  if (status === "REJECTED") return "s-rejected";
  return "s-pending";
}

function renderOrders() {
  updateOwnerTabVisibility();

  const catBar = document.getElementById("customerCategoryLookupBar");
  const filterBar = document.getElementById("customerOrderFilters");
  const custListEl = document.getElementById("customerOrderList");

  const allCats = ["All", ...new Set(items.map(i => i.cat))];
  if (!allCats.includes(activeCustomerCategory)) activeCustomerCategory = "All";
  if (catBar) {
    catBar.innerHTML = allCats.map(c =>
      `<button type="button" class="cat-btn ${activeCustomerCategory === c ? "active" : ""}" onclick="setCustomerCategoryFilter('${escapeAttr(c)}')">${escapeHtml(c)}</button>`
    ).join("");
  }

  const custFilters = [
    ["ALL", "All"],
    ["PENDING", "Pending Acceptance"],
    ["ACCEPTED", "Accepted"],
    ["PAID", "Paid"],
    ["REJECTED", "Rejected"]
  ];
  if (filterBar) {
    filterBar.innerHTML = custFilters.map(([k, lbl]) =>
      `<button type="button" class="filter-btn ${customerOrderFilter === k ? "active" : ""}" onclick="setCustomerOrderFilter('${k}')">${lbl}</button>`
    ).join("");
  }

  const lookupPhone = ((document.getElementById("customerMobileLookup") || {}).value || "").replace(/\D/g, "");
  const custQ = ((document.getElementById("customerOrderSearch") || {}).value || "").toLowerCase().trim();

  const custOrders = orders.filter(o => {
    if (customerOrderFilter !== "ALL" && o.status !== customerOrderFilter) return false;
    if (activeCustomerCategory !== "All") {
      const oCats = getOrderCategories(o);
      if (!oCats.includes(activeCustomerCategory)) return false;
    }
    if (lookupPhone.length >= 4 && !String(o.phone || "").replace(/\D/g, "").includes(lookupPhone)) return false;
    if (custQ) {
      const hay = `${o.id} ${getCounterToken(o)} ${o.name} ${o.phone} ${(o.items || []).map(i => i.name).join(" ")}`.toLowerCase();
      if (!hay.includes(custQ)) return false;
    }
    return true;
  });

  if (custListEl) {
    custListEl.innerHTML = custOrders.length ? custOrders.slice(0, 20).map(o => {
      const safeId = escapeAttr(o.id);
      const token = getCounterToken(o);
      const remSecs = o.pickupReadyAt ? Math.max(0, Math.ceil((o.pickupReadyAt - Date.now()) / 1000)) : 0;
      const pickupNote = (o.status === "ACCEPTED" || o.status === "PAID")
        ? `<div style="margin-top:6px;font-size:12px;color:var(--green);font-weight:700;">
             ${o.status === "ACCEPTED" ? "Order accepted by shop! Pay at counter or via UPI once ready." : `Order ${escapeHtml(o.status)} (${escapeHtml(o.paymentMode || "")}).`}
             ${remSecs > 0 ? ` • Pickup ready in ~${Math.ceil(remSecs / 60)} min` : ""}
           </div>`
        : `<div style="margin-top:6px;font-size:12px;color:var(--muted);">Waiting for Shop Owner / Staff to accept order.</div>`;

      return `
        <div class="order-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div><strong>#${escapeHtml(o.id)}</strong> <span class="token-pill">${escapeHtml(token)}</span> • ${escapeHtml(o.name)} (${escapeHtml(o.phone)})</div>
            <span class="status-badge ${getStatusBadgeClass(o.status)}">${escapeHtml(o.status)}</span>
          </div>
          <div style="font-size:12px;color:var(--muted);margin-top:4px;">
            ${o.type === "BULK" ? `BULK (Date: ${escapeHtml(o.scheduledDate || "")})` : `REGULAR • ${escapeHtml(o.slot || "")}`} • ${escapeHtml(getOrderDateISO(o))}
          </div>
          <div style="font-size:12.5px;margin-top:5px;">
            ${(o.items || []).map(i => `${escapeHtml(i.name)} (${escapeHtml(i.pack)}) x${Number(i.qty || 0)}`).join(", ")}
          </div>
          <div style="font-weight:800;color:var(--red-dark);margin-top:5px;">
            Total: ₹${Number(o.total ?? 0)} ${o.paymentMode ? `• Mode: ${escapeHtml(o.paymentMode)}` : ""}
          </div>
          ${pickupNote}
          <div class="order-actions">
            <button type="button" class="btn-small" onclick="openItemizedBillModal('${safeId}')">Bill / Print</button>
            <button type="button" class="btn-wa" onclick="openDirectWhatsAppSummary('${safeId}')">WhatsApp</button>
            ${(o.type || "REGULAR") !== "BULK" && o.status !== "REJECTED" ? `<button type="button" class="btn-secondary" style="padding:6px 10px;font-size:12px;" onclick="oneTapRepeat('${safeId}')">Repeat</button>` : ""}
          </div>
        </div>
      `;
    }).join("") : `<p style="color:var(--muted);font-size:13px;">No orders found for current filter.</p>`;
  }

  /* OWNER / STAFF ORDERS RENDER */
  const ownerListEl = document.getElementById("ownerOrderList");
  if (!ownerListEl || !hasAnyOperatorAccess()) return;

  const ownerFilters = [
    ["ALL", "All"],
    ["PENDING", "Pending"],
    ["ACCEPTED", "Accepted"],
    ["PAID", "Paid"],
    ["BULK", "Bulk"],
    ["REJECTED", "Rejected"]
  ];
  const ownFilterBar = document.getElementById("ownerOrderFilters");
  if (ownFilterBar) {
    ownFilterBar.innerHTML = ownerFilters.map(([k, lbl]) =>
      `<button type="button" class="filter-btn ${ownerOrderFilter === k ? "active" : ""}" onclick="setOwnerOrderFilter('${k}')">${lbl}</button>`
    ).join("");
  }

  const filteredOwn = getFilteredOwnerOrders();
  const validSalesOrders = filteredOwn.filter(o => o.status !== "REJECTED");
  const totalSales = validSalesOrders.reduce((s, o) => s + Number(o.total || 0), 0);
  const paidOrders = filteredOwn.filter(o => o.status === "PAID");
  const paidTotal = paidOrders.reduce((s, o) => s + Number(o.total || 0), 0);
  const upiTotal = paidOrders.filter(o => (o.paymentMode || "UPI") !== "CASH").reduce((s, o) => s + Number(o.total || 0), 0);
  const cashTotal = paidOrders.filter(o => o.paymentMode === "CASH").reduce((s, o) => s + Number(o.total || 0), 0);

  const sumStrip = document.getElementById("ownerReportSummary");
  if (sumStrip) {
    sumStrip.innerHTML = `
      <div class="stat-box"><small>Filtered Orders</small><strong>${filteredOwn.length}</strong></div>
      <div class="stat-box"><small>Gross Order Value</small><strong>₹${totalSales}</strong></div>
      <div class="stat-box"><small>Paid Collected</small><strong>₹${paidTotal}</strong></div>
      <div class="stat-box"><small>Pending Orders</small><strong>${filteredOwn.filter(o => o.status === "PENDING").length}</strong></div>
    `;
  }

  const hisabGrid = document.getElementById("ownerCashUpiHisab");
  if (hisabGrid) {
    hisabGrid.innerHTML = `
      <div class="hisab-card"><strong>UPI / Online Collected</strong><div style="font-size:18px;font-weight:900;color:var(--green);margin-top:4px;">₹${upiTotal}</div></div>
      <div class="hisab-card"><strong>Cash Collected</strong><div style="font-size:18px;font-weight:900;color:var(--red-dark);margin-top:4px;">₹${cashTotal}</div></div>
    `;
  }

  const itemSummaryMap = {};
  validSalesOrders.forEach(o => {
    (o.items || []).forEach(it => {
      const key = `${it.name} (${it.pack})`;
      itemSummaryMap[key] = (itemSummaryMap[key] || 0) + Number(it.qty || 0);
    });
  });
  const soldSummaryEl = document.getElementById("ownerItemSoldSummary");
  if (soldSummaryEl) {
    const entries = Object.entries(itemSummaryMap);
    soldSummaryEl.innerHTML = `<div style="font-weight:800;color:var(--red-dark);margin-bottom:4px;">Item-Wise Qty Summary (Non-Rejected):</div>` + (
      entries.length
        ? entries.map(([k, v]) => `<div class="breakdown-line"><span>${escapeHtml(k)}</span><strong>${v}</strong></div>`).join("")
        : `<small style="color:var(--muted);">No items in selected period.</small>`
    );
  }

  const canManage = canAcceptOrManageOrders();
  ownerListEl.innerHTML = filteredOwn.length ? filteredOwn.map(o => {
    const safeId = escapeAttr(o.id);
    const token = getCounterToken(o);
    return `
      <div class="order-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div><strong>#${escapeHtml(o.id)}</strong> <span class="token-pill">${escapeHtml(token)}</span> • <strong>${escapeHtml(o.name)}</strong> (${escapeHtml(o.phone)})</div>
          <span class="status-badge ${getStatusBadgeClass(o.status)}">${escapeHtml(o.status)}</span>
        </div>
        <div style="font-size:12px;color:var(--muted);margin-top:4px;">
          ${o.type === "BULK" ? `BULK (Date: ${escapeHtml(o.scheduledDate || "")})` : `REGULAR • ${escapeHtml(o.slot || "")}`} • ${escapeHtml(getOrderDateISO(o))}
        </div>
        <div style="font-size:12.5px;margin-top:5px;">
          ${(o.items || []).map(i => `${escapeHtml(i.name)} (${escapeHtml(i.pack)}) x${Number(i.qty || 0)}`).join(", ")}
        </div>
        <div style="font-weight:800;color:var(--red-dark);margin-top:5px;">
          ${o.type === "BULK"
            ? `MRP: ₹${Number(o.gross ?? o.total ?? 0)} | Discount: −₹${Number(o.discount || 0)} | Payable: ₹${Number(o.total ?? 0)}`
            : `Total: ₹${Number(o.total ?? 0)}`}
          ${o.paymentMode ? ` • Mode: <strong>${escapeHtml(o.paymentMode)}</strong>` : ""}
        </div>
        <div class="order-actions">
          ${canManage && o.status !== "REJECTED" ? `<button type="button" class="btn-secondary" style="padding:6px 10px;font-size:12px;" onclick="openModifyOrderModal('${safeId}')">Modify Items / Qty</button>` : ""}
          ${canManage && o.status === "PENDING" ? `<button type="button" class="btn-green" onclick="setStatus('${safeId}','ACCEPTED')">Accept</button>` : ""}
          ${canManage && o.status !== "PAID" && o.status !== "REJECTED" ? `<button type="button" class="btn-green" onclick="setStatus('${safeId}','PAID','UPI')">Paid (UPI)</button>` : ""}
          ${canManage && o.status !== "PAID" && o.status !== "REJECTED" ? `<button type="button" class="btn-secondary" style="padding:6px 10px;font-size:12px;" onclick="setStatus('${safeId}','PAID','CASH')">Paid (Cash)</button>` : ""}
          ${canManage && o.status !== "REJECTED" ? `<button type="button" class="btn-danger" onclick="setStatus('${safeId}','REJECTED')">Reject</button>` : ""}
          <button type="button" class="btn-small" onclick="openItemizedBillModal('${safeId}')">Bill / Print</button>
          <button type="button" class="btn-wa" onclick="openDirectWhatsAppSummary('${safeId}')">WhatsApp</button>
        </div>
      </div>
    `;
  }).join("") : `<p style="color:var(--muted);font-size:13px;">No orders match current filters.</p>`;
}

function renderOwner() {
  updateOwnerTabVisibility();
  renderStaffLoginStatus();
  const hasAccess = hasAnyOperatorAccess();
  document.getElementById("ownerLockCard").style.display = hasAccess ? "none" : "block";
  document.getElementById("ownerDashboard").style.display = hasAccess ? "block" : "none";

  const ownerOnlySec = document.getElementById("ownerOnlyControls");
  const resetBtn = document.getElementById("resetOrdersBtn");
  const catalogSec = document.getElementById("ownerCatalogSection");
  if (ownerOnlySec) ownerOnlySec.style.display = ownerUnlocked ? "block" : "none";
  if (resetBtn) resetBtn.style.display = ownerUnlocked ? "inline-block" : "none";
  if (catalogSec) catalogSec.style.display = ownerUnlocked ? "block" : "none";

  if (hasAccess) {
    renderIncomingOrderAlert();
    renderSubscriptions();
    if (ownerUnlocked) {
      updateAlertSettingsUI();
      renderCounterPoster();
      renderOwnerStaffList();
      renderRatingAndComments();
      renderOwnerStockList();
    }
    renderAboutSection();
    renderOrders();
  }
}

function renderAll() {
  renderVisitShopBanners();
  renderStoreNotice();
  renderTimingBanners();
  renderProfileBars();
  renderLastOrderBanners();
  renderQuickReorderAndFavourites();
  populateSubscriptionItemOptions();
  renderCats();
  renderMenu();
  renderCart();
  renderSubscriptions();
  renderOrders();
  renderRatingAndComments();
  renderIncomingOrderAlert();
  renderAboutSection();
  if (document.getElementById("bulkFormContent").style.display === "block") {
    renderBulkCats();
    renderBulkMenuCatalog();
    renderBulkBasketAndBreakdown();
  }
  if (hasAnyOperatorAccess()) {
    renderOwner();
  }
}

updateOwnerTabVisibility();
applySavedProfileToInputs(true);
renderAll();
startFirebaseListeners();
pullFromGoogleSheet();
setInterval(() => {
  renderTimingBanners();
  if (!rtdb) pullFromGoogleSheet();
}, 30000);