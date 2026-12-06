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

/* Updated Catalog: Latest Bill MRP Priority across all uploaded invoices (28/11/26 > 23/11/26 > 27/10/26 > 26/10/26 > 19/09/26 > 04/09/26 > 01/09/26 > 22/06/26) */
const CATALOG = [
  // Milk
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

  // Dahi
  { id: 12, cat: "Dahi", subcat: "Dahi Pouches", name: "Amul Masti Dahi Pouch", pack: "380 gm Pouch", price: 37, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 13, cat: "Dahi", subcat: "Dahi Pouches", name: "Amul Masti Dahi Pouch", pack: "1 Kg Pouch", price: 85, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 14, cat: "Dahi", subcat: "Dahi Pouches", name: "Amul Kadhi Dahi Pouch", pack: "400 gm Pouch", price: 33, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 15, cat: "Dahi", subcat: "Cups & Buckets", name: "Amul Masti Dahi Cup", pack: "400 gm Cup", price: 52, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 16, cat: "Dahi", subcat: "Cups & Buckets", name: "Amul Meetha Dahi Cup", pack: "185 gm Cup", price: 25, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 17, cat: "Dahi", subcat: "Cups & Buckets", name: "Amul Masti Dahi Bucket", pack: "1 Kg Bucket", price: 120, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 18, cat: "Dahi", subcat: "Matka Dahi", name: "Amul Masti Dahi Matka", pack: "5 Kg Matka", price: 410, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 19, cat: "Dahi", subcat: "Matka Dahi", name: "Amul Lite Dahi Matka", pack: "5 Kg Matka", price: 340, stockStatus: "IN_STOCK", picKey: "dahi" },
  { id: 47, cat: "Dahi", subcat: "Dahi Pouches", name: "Amul Masti Dahi Pouch", pack: "1 Ltr Pouch (Bill 26/10/26)", price: 70, stockStatus: "IN_STOCK", picKey: "dahi" },

  // Butter, Cheese & Paneer
  { id: 20, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Pasteurised Butter", pack: "100 gm Pack", price: 66, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 21, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Butter Tub", pack: "200 gm Tub (Bill 23/11/26)", price: 135, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 29, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Butter School Pack", pack: "60×10 gm Pack (Bill 23/11/26)", price: 80, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 30, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Buttery Spread (Garlic & Herb)", pack: "100 gm Pack", price: 75, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 86, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Lite Milk Fat Spread", pack: "200 gm Pack", price: 94, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 87, cat: "Butter, Cheese & Paneer", subcat: "Butter & Spread", name: "Amul Butter", pack: "500 gm Pack (Bill 19/09/26)", price: 635, stockStatus: "IN_STOCK", picKey: "butter" },
  { id: 22, cat: "Butter, Cheese & Paneer", subcat: "Cheese", name: "Amul Processed Cheese Slices", pack: "120×5×20 gm (Bill 23/11/26)", price: 82, stockStatus: "IN_STOCK", picKey: "cheese" },
  { id: 88, cat: "Butter, Cheese & Paneer", subcat: "Cheese", name: "Amul Processed Cheese Slices", pack: "60×10×20 Gm (Bill 19/09/26)", price: 145, stockStatus: "IN_STOCK", picKey: "cheese" },
  { id: 31, cat: "Butter, Cheese & Paneer", subcat: "Cheese", name: "Amul Cheese Easy-Open Chiplet", pack: "60×25 gm Pack", price: 133, stockStatus: "IN_STOCK", picKey: "cheese" },
  { id: 32, cat: "Butter, Cheese & Paneer", subcat: "Cheese", name: "Amul Processed Cheese Chiplets", pack: "12×60×25 gm Case", price: 610, stockStatus: "IN_STOCK", picKey: "cheese" },
  { id: 48, cat: "Butter, Cheese & Paneer", subcat: "Cheese", name: "Amul Cheese Spread Plain", pack: "200 gm Pack", price: 115, stockStatus: "IN_STOCK", picKey: "cheese" },
  { id: 49, cat: "Butter, Cheese & Paneer", subcat: "Cheese", name: "Amul Diced Cheese Blend", pack: "200 gm Pack", price: 125, stockStatus: "IN_STOCK", picKey: "cheese" },
  { id: 24, cat: "Butter, Cheese & Paneer", subcat: "Paneer & Cream", name: "Amul Fresh Malai Paneer", pack: "200 gm Pack", price: 90, stockStatus: "IN_STOCK", picKey: "paneer" },
  { id: 25, cat: "Butter, Cheese & Paneer", subcat: "Paneer & Cream", name: "Amul Fresh Malai Paneer", pack: "500 gm Pack", price: 215, stockStatus: "IN_STOCK", picKey: "paneer" },
  { id: 33, cat: "Butter, Cheese & Paneer", subcat: "Paneer & Cream", name: "Amul Fresh Cream", pack: "250 ml TP", price: 75, stockStatus: "IN_STOCK", picKey: "paneer" },

  // Ghee (Latest 23/11/2026 Bill MRP)
  { id: 26, cat: "Ghee", subcat: "Pure Ghee", name: "Amul Pure Ghee", pack: "500 ml Pouch / Jar (Bill 23/11/26)", price: 360, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 27, cat: "Ghee", subcat: "Pure Ghee", name: "Amul Pure Ghee", pack: "1 Ltr Jar (Bill 23/11/26)", price: 700, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 34, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Desi Cow Ghee", pack: "200 ml Jar", price: 160, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 35, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Desi Cow Ghee", pack: "500 ml TP", price: 366, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 36, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Desi Cow Ghee", pack: "500 ml Jar", price: 375, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 37, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Cow Ghee", pack: "1 Ltr TP (Bill 23/11/26)", price: 740, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 38, cat: "Ghee", subcat: "Desi Cow Ghee", name: "Amul Cow Ghee", pack: "1 Ltr Tin (Bill 23/11/26)", price: 745, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 50, cat: "Ghee", subcat: "Pure Ghee", name: "Amul Ghee Pet Jar", pack: "500 ml Jar (Bill 23/11/26)", price: 375, stockStatus: "IN_STOCK", picKey: "ghee" },
  { id: 51, cat: "Ghee", subcat: "Pure Ghee", name: "Amul Ghee Tin", pack: "1 Ltr Tin (Bill 23/11/26)", price: 710, stockStatus: "IN_STOCK", picKey: "ghee" },

  // Ice Cream & Frozen (Latest 28/11/2026 Bill Priority + 27/10/26, 13/10/26, 19/09/26, 01/09/26, 22/06/26)
  { id: 52, cat: "Ice Cream & Frozen", subcat: "Tricones", name: "Amul IC Tricone Butterscotch", pack: "120 ml (Bill 28/11/26)", price: 35, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 53, cat: "Ice Cream & Frozen", subcat: "Tricones", name: "Amul IC Tricone Cookies N Cr", pack: "120 ml (Bill 28/11/26)", price: 35, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 54, cat: "Ice Cream & Frozen", subcat: "Tricones", name: "Amul IC Choco Tricone Vanilla", pack: "70 ml", price: 20, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 55, cat: "Ice Cream & Frozen", subcat: "Tricones", name: "Amul IC Tricone Vanilla (Rural)", pack: "40 ml", price: 10, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 56, cat: "Ice Cream & Frozen", subcat: "Tricones", name: "Amul IC Tricone Double Choc", pack: "120 ml", price: 40, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 89, cat: "Ice Cream & Frozen", subcat: "Tricones", name: "Amul IC Tricone Kulfi", pack: "70 ml", price: 20, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 57, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC STK Dark Chocobar", pack: "60 ml (Bill 28/11/26)", price: 20, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 58, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC Stk Frostik", pack: "70 ml (Bill 28/11/26)", price: 35, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 59, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC Stk Kulfi Kashmiri", pack: "60 ml (Bill 28/11/26)", price: 20, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 60, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC Asli Aam", pack: "80 ml", price: 20, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 61, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC Stk Kulfi Punjabi", pack: "60 ml", price: 25, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 62, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC Stk Kulfi Raj Bhog", pack: "60 ml", price: 30, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 90, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC Stk Duetz Mango", pack: "60 ml", price: 15, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 91, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC STK Prob Chocobar", pack: "30 ml", price: 10, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 92, cat: "Ice Cream & Frozen", subcat: "Sticks & Kulfi", name: "Amul IC Stk Prob Chocobar", pack: "60 ml", price: 20, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 63, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Pp Vanilla Royale", pack: "1 Ltr (Bill 28/11/26)", price: 125, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 93, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Pp Vanilla Royale", pack: "2 Ltr", price: 199, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 64, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Fp American Nuts", pack: "750 ml (Bill 28/11/26)", price: 180, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 65, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Combo Strawberry", pack: "750 ml (Bill 28/11/26)", price: 240, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 66, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Cup Vanilla", pack: "55 ml", price: 10, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 94, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Cup Strawberry", pack: "55 ml", price: 10, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 95, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Jumbo Cup Fr N Nut", pack: "125 ml", price: 35, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 96, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Jumbo Cup Rajbhog", pack: "125 ml", price: 40, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 97, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Jumbo Cup Bsc Bliss", pack: "125 ml", price: 35, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 67, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Fundoo Curly B Str", pack: "60 ml", price: 20, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 68, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Pp Butter Scotch", pack: "2 Ltr", price: 225, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 69, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC FP Tutti Fruity", pack: "750 ml", price: 130, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 98, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul FP Kaju Rabdi Kulfi", pack: "750 ml", price: 175, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 99, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul FP Kesar Pista", pack: "750 ml", price: 195, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 100, cat: "Ice Cream & Frozen", subcat: "Cups & Tubs", name: "Amul IC Combo Chocochips", pack: "750 ml", price: 290, stockStatus: "IN_STOCK", picKey: "icecream" },
  { id: 70, cat: "Ice Cream & Frozen", subcat: "Frozen Snacks", name: "Amul Cheese Onion Samosa Pocket", pack: "24×360 gm", price: 160, stockStatus: "IN_STOCK", picKey: "icecream" },

  // Sweets & Mithai (26/10/2026 Bill)
  { id: 71, cat: "Sweets & Mithai", subcat: "Mithai & Burfi", name: "Amul Kaju Katri", pack: "200 Gm", price: 250, stockStatus: "IN_STOCK", picKey: "sweets" },
  { id: 72, cat: "Sweets & Mithai", subcat: "Mithai & Burfi", name: "Amul Kaju Katri", pack: "500 Gm", price: 570, stockStatus: "IN_STOCK", picKey: "sweets" },
  { id: 73, cat: "Sweets & Mithai", subcat: "Mithai & Burfi", name: "Amul Mawa Burfi", pack: "200 Gm", price: 130, stockStatus: "IN_STOCK", picKey: "sweets" },
  { id: 74, cat: "Sweets & Mithai", subcat: "Mithai & Burfi", name: "Amul Motichoor Laddoo", pack: "200 gm", price: 120, stockStatus: "IN_STOCK", picKey: "sweets" },
  { id: 75, cat: "Sweets & Mithai", subcat: "Mithai & Burfi", name: "Amul Rejoice 2-in-1 Mithai", pack: "2×500 gm", price: 270, stockStatus: "IN_STOCK", picKey: "sweets" },
  { id: 76, cat: "Sweets & Mithai", subcat: "Mithai & Burfi", name: "Amul Dry Fruit Burfi", pack: "200 Gm", price: 250, stockStatus: "IN_STOCK", picKey: "sweets" },
  { id: 77, cat: "Sweets & Mithai", subcat: "Rasogolla", name: "Amul Rasogolla", pack: "500 gm Tin", price: 115, stockStatus: "IN_STOCK", picKey: "sweets" },
  { id: 78, cat: "Sweets & Mithai", subcat: "Rasogolla", name: "Amul Rasogolla", pack: "1 Kg Tin", price: 230, stockStatus: "IN_STOCK", picKey: "sweets" },

  // Beverages & Cookies
  { id: 40, cat: "Beverages & Cookies", subcat: "Lassi & Drinks", name: "Amul Mango Lassi", pack: "200 ml TP", price: 22, stockStatus: "IN_STOCK", picKey: "drinks" },
  { id: 79, cat: "Beverages & Cookies", subcat: "Lassi & Drinks", name: "Amul Masti Buttermilk", pack: "1 Ltr TP", price: 70, stockStatus: "IN_STOCK", picKey: "drinks" },
  { id: 80, cat: "Beverages & Cookies", subcat: "Lassi & Drinks", name: "Amul Velvet Choc Drink", pack: "180 ML TP", price: 50, stockStatus: "IN_STOCK", picKey: "drinks" },
  { id: 81, cat: "Beverages & Cookies", subcat: "Lassi & Drinks", name: "Amul TRU Orange", pack: "150 ML TP", price: 10, stockStatus: "IN_STOCK", picKey: "drinks" },
  { id: 101, cat: "Beverages & Cookies", subcat: "Cookies & Chocolates", name: "Amul Chocolate Syrup", pack: "30 gm Pack", price: 10, stockStatus: "IN_STOCK", picKey: "drinks" },
  { id: 102, cat: "Beverages & Cookies", subcat: "Cookies & Chocolates", name: "Amul Chocomini Tub", pack: "250g Tub", price: 140, stockStatus: "IN_STOCK", picKey: "snacks" },
  { id: 103, cat: "Beverages & Cookies", subcat: "Cookies & Chocolates", name: "Amul Almondbar Chocolate", pack: "35 Gm", price: 30, stockStatus: "IN_STOCK", picKey: "snacks" },
  { id: 104, cat: "Beverages & Cookies", subcat: "Cookies & Chocolates", name: "Amul Dark Chocolate", pack: "12×20×35 Gm", price: 45, stockStatus: "IN_STOCK", picKey: "snacks" },
  { id: 105, cat: "Beverages & Cookies", subcat: "Cookies & Chocolates", name: "Amul SugarFree Dark Chocolate", pack: "150g Pack", price: 180, stockStatus: "IN_STOCK", picKey: "snacks" },
  { id: 106, cat: "Beverages & Cookies", subcat: "Cookies & Chocolates", name: "Amul PRO Pouch", pack: "240×50g Pouch", price: 18, stockStatus: "IN_STOCK", picKey: "snacks" },
  { id: 107, cat: "Beverages & Cookies", subcat: "Cookies & Chocolates", name: "Amul Cashew Cookies", pack: "108×50gm", price: 20, stockStatus: "IN_STOCK", picKey: "snacks" },
  { id: 41, cat: "Beverages & Cookies", subcat: "Cookies & Chocolates", name: "Amul Butter Cookies", pack: "40 Gm", price: 14, stockStatus: "IN_STOCK", picKey: "snacks" },
  { id: 42, cat: "Beverages & Cookies", subcat: "Cookies & Chocolates", name: "Amul Coconut Cookies", pack: "50 gm", price: 20, stockStatus: "IN_STOCK", picKey: "snacks" },
  { id: 82, cat: "Beverages & Cookies", subcat: "Cookies & Chocolates", name: "Amul Butter Cookies", pack: "200 GM", price: 85, stockStatus: "IN_STOCK", picKey: "snacks" },
  { id: 43, cat: "Beverages & Cookies", subcat: "Cookies & Chocolates", name: "Amul Bitter 90% Chocolate", pack: "150 Gm (Bill 23/11/26)", price: 180, stockStatus: "IN_STOCK", picKey: "snacks" },
  { id: 83, cat: "Beverages & Cookies", subcat: "Cookies & Chocolates", name: "Amul Belgian Chocolate", pack: "35 g", price: 50, stockStatus: "IN_STOCK", picKey: "snacks" }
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
  if (cat === "Ice Cream & Frozen") return "icecream";
  if (cat === "Sweets & Mithai") return "sweets";
  if (cat === "Beverages & Cookies") return "drinks";
  return "butter";
}

function renderItemPic(item) {
  if (item.customPic) return `<img src="${escapeAttr(item.customPic)}" alt="${escapeAttr(item.name)}" />`;
  const key = item.picKey || defaultPicForCat(item.cat);
  return PICS[key] || PICS.milk;
}

function loadAboutData() {
  const saved = JSON.parse(localStorage.getItem("satvik_apo_v22_about") || "null");
  if (!saved) {
    return {
      heading: DEFAULT_ABOUT_DATA.heading,
      tagline: DEFAULT_ABOUT_DATA.tagline,
      description: DEFAULT_ABOUT_DATA.description,
      highlights: [...DEFAULT_ABOUT_DATA.highlights],
      photos: DEFAULT_ABOUT_DATA.photos.map(p => ({ ...p }))
    };
  }
  return {
    heading: saved.heading || DEFAULT_ABOUT_DATA.heading,
    tagline: saved.tagline || DEFAULT_ABOUT_DATA.tagline,
    description: saved.description || DEFAULT_ABOUT_DATA.description,
    highlights: Array.isArray(saved.highlights) ? saved.highlights : [...DEFAULT_ABOUT_DATA.highlights],
    photos: Array.isArray(saved.photos) ? saved.photos : []
  };
}

function saveAboutDataToStorage() {
  localStorage.setItem("satvik_apo_v22_about", JSON.stringify(aboutData));
}

let items = JSON.parse(localStorage.getItem("satvik_apo_v22_items") || "null") || CATALOG;
let orders = JSON.parse(localStorage.getItem("satvik_apo_v22_orders") || "[]");
let subscriptions = JSON.parse(localStorage.getItem("satvik_apo_v22_subs") || "[]");
let customerProfile = JSON.parse(localStorage.getItem("satvik_apo_v22_profile") || "null");
let storeNotice = localStorage.getItem("satvik_apo_v22_notice") || DEFAULT_NOTICE;
let bookingManuallyDisabled = localStorage.getItem("satvik_apo_v22_booking_disabled") === "true";
let visitShopMessage = localStorage.getItem("satvik_apo_v22_visit_msg") || DEFAULT_VISIT_SHOP_MSG;
let storeComments = JSON.parse(localStorage.getItem("satvik_apo_v22_comments") || "[]");
let soundAlertEnabled = localStorage.getItem("satvik_apo_v22_sound_alert") !== "false";
let popupAlertEnabled = localStorage.getItem("satvik_apo_v22_popup_alert") !== "false";
let unackedOrderIds = JSON.parse(localStorage.getItem("satvik_apo_v22_unacked_orders") || "[]");
let counterWebsiteUrl = localStorage.getItem("satvik_apo_v22_counter_url") || (window.location.href.startsWith("http") ? window.location.href : "https://satvikdairy.example.com");
let aboutData = loadAboutData();
let favouriteItemIds = JSON.parse(localStorage.getItem("satvik_apo_v22_favs") || "[]");

let staffAccounts = JSON.parse(localStorage.getItem("satvik_apo_v22_staff") || "[]");
let activeStaffSession = JSON.parse(localStorage.getItem("satvik_apo_v22_active_staff") || "null");

let activeCat = "All";
let activeSubcat = "All";
let activeBulkCat = "All";
let customerOrderFilter = "ALL";
let customerCategoryFilter = "ALL";
let ownerOrderFilter = "ALL";
let ownerStockQuickFilter = "ALL";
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
let pendingQrOrderId = null;

let OWNER_PIN_HASH = "";
let failedPinAttempts = 0;
let pinLockedUntil = 0;

/* Customer Order Status Sound & Toast */
let audioCtx = null;
function playCustomerStatusTone(kind = "ACCEPTED") {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;
    const notes = kind === "REJECTED" ? [440, 349.23] : [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.26);
    });
  } catch {}
}

function showCustomerStatusNotification(order, statusText) {
  const toast = document.getElementById("customerStatusToast");
  const textEl = document.getElementById("customerStatusToastText");
  if (!toast || !textEl || !order) return;
  textEl.textContent = `Order #${order.id} (${getCounterToken(order)}) — ${statusText}`;
  toast.style.display = "flex";
  playCustomerStatusTone(statusText === "REJECTED" ? "REJECTED" : "ACCEPTED");
}

function dismissCustomerStatusToast() {
  const toast = document.getElementById("customerStatusToast");
  if (toast) toast.style.display = "none";
}

/* Instant Quick Order */
function renderInstantQuickOrderBar() {
  const bar = document.getElementById("instantQuickOrderBar");
  const summaryEl = document.getElementById("instantQuickOrderSummary");
  const footerBtn = document.getElementById("footerInstantBtn");
  const list = getCart();
  const cnt = list.reduce((s, x) => s + x.qty, 0);
  const tot = list.reduce((s, x) => s + x.sub, 0);

  const canQuick = cnt > 0 && !bookingManuallyDisabled && isRegularOrderWindowOpen();
  if (footerBtn) footerBtn.style.display = canQuick ? "inline-block" : "none";

  if (!bar || !summaryEl) return;
  if (!cnt || bookingManuallyDisabled) {
    bar.style.display = "none";
    return;
  }

  bar.style.display = "flex";
  const savedName = ((document.getElementById("custName") || {}).value || (customerProfile && customerProfile.name) || "").trim();
  const savedPhone = ((document.getElementById("custPhone") || {}).value || (customerProfile && customerProfile.phone) || "").trim();
  const profileHint = savedName && savedPhone.length >= 10
    ? `Saved: ${savedName} (${savedPhone})`
    : "Enter/save name & 10-digit mobile below for 1-tap booking";

  summaryEl.textContent = `${cnt} item(s) • ₹${tot} • ${profileHint}`;
}

function instantQuickOrder() {
  if (bookingManuallyDisabled) return alert("Visit Our Shop — Regular booking is currently disabled by the owner.");
  if (!isRegularOrderWindowOpen()) return alert("Regular day-to-day orders are accepted only between 7:30 AM and 10:00 PM.");

  const list = getCart();
  if (!list.length) {
    showPage("menu");
    return alert("Please add items to your cart first.");
  }

  const nameInput = document.getElementById("custName");
  const phoneInput = document.getElementById("custPhone");
  const name = ((nameInput && nameInput.value) || (customerProfile && customerProfile.name) || "").trim();
  const phone = ((phoneInput && phoneInput.value) || (customerProfile && customerProfile.phone) || "").trim();

  if (!name || phone.length < 10) {
    showPage("cart");
    if (nameInput && !nameInput.value) nameInput.focus();
    return alert("Enter your Name and 10-digit Mobile Number once for Instant Quick Order.");
  }

  if (nameInput && !nameInput.value) nameInput.value = name;
  if (phoneInput && !phoneInput.value) phoneInput.value = phone;

  const slotInfo = getSmartPickupRecommendation();
  const slotEl = document.getElementById("pickupSlot");
  const slot = (slotEl && slotEl.value) || slotInfo.recommendedSlot;

  saveCustomerProfile(name, phone, phone);
  const tot = list.reduce((s, x) => s + x.sub, 0);
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const newOrder = {
    id: "APO" + randNum,
    counterToken: "PK-" + String(randNum).slice(-3),
    type: "REGULAR",
    createdDate: getLocalDateISO(),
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
  triggerIncomingOrderAlert(newOrder, "NEW_ORDER");
  showPage("cart");
}

/* Daily Milk & Dahi Subscription */
function populateSubscriptionItemOptions() {
  const sel = document.getElementById("subItemSelect");
  if (!sel) return;
  const currentVal = sel.value;
  const dairyItems = items.filter(i => i.cat === "Milk" || i.cat === "Dahi");
  const pool = dairyItems.length ? dairyItems : items;
  sel.innerHTML = pool.map(i =>
    `<option value="${Number(i.id)}">${escapeHtml(i.name)} (${escapeHtml(i.pack)}) — ₹${Number(i.price || 0)}</option>`
  ).join("");
  if (currentVal && pool.some(i => String(i.id) === String(currentVal))) {
    sel.value = currentVal;
  }
}

function submitMilkDahiSubscription() {
  const prodId = Number((document.getElementById("subItemSelect") || {}).value);
  const qty = Math.max(1, Number((document.getElementById("subQtyInput") || {}).value) || 1);
  const frequency = (document.getElementById("subFreqSelect") || {}).value || "Daily";
  const slot = (document.getElementById("subSlotSelect") || {}).value || "Morning Pickup (7:00 AM – 12:00 PM)";
  const nameInput = document.getElementById("subNameInput");
  const phoneInput = document.getElementById("subPhoneInput");

  const name = ((nameInput && nameInput.value) || (customerProfile && customerProfile.name) || "").trim();
  const phone = ((phoneInput && phoneInput.value) || (customerProfile && customerProfile.phone) || "").trim();
  const prod = items.find(i => Number(i.id) === prodId);

  if (!prod) return alert("Please select a Milk or Dahi product.");
  if (!name || phone.length < 10) return alert("Please enter your Name and 10-digit Mobile Number.");

  saveCustomerProfile(name, phone, phone);
  const subRecord = {
    id: "SUB" + Math.floor(1000 + Math.random() * 9000),
    createdDate: getLocalDateISO(),
    name,
    phone,
    itemId: prod.id,
    itemName: prod.name,
    pack: prod.pack,
    price: prod.price,
    qty,
    frequency,
    slot,
    status: "ACTIVE_REQUEST"
  };

  subscriptions.unshift(subRecord);
  localStorage.setItem("satvik_apo_v22_subs", JSON.stringify(subscriptions));
  renderSubscriptions();
  alert(`Subscription request #${subRecord.id} submitted for ${prod.name} (${qty} × ${frequency}).`);
}

function updateSubscriptionStatus(subId, nextStatus) {
  if (!canAcceptOrManageOrders()) return alert("Only Owner or Approved Staff can update subscriptions.");
  subscriptions = subscriptions.map(s => s.id === subId ? { ...s, status: nextStatus } : s);
  localStorage.setItem("satvik_apo_v22_subs", JSON.stringify(subscriptions));
  renderSubscriptions();
}

function deleteSubscriptionRecord(subId) {
  const target = subscriptions.find(s => s.id === subId);
  if (!target) return;
  if (!confirm(`Delete subscription #${target.id}?`)) return;
  subscriptions = subscriptions.filter(s => s.id !== subId);
  localStorage.setItem("satvik_apo_v22_subs", JSON.stringify(subscriptions));
  renderSubscriptions();
}

function renderSubscriptions() {
  const custEl = document.getElementById("customerSubscriptionsList");
  const ownerEl = document.getElementById("ownerSubscriptionsList");
  const ownerBadge = document.getElementById("ownerSubCountBadge");

  if (ownerBadge) ownerBadge.textContent = String(subscriptions.length);

  const lookupPhone = ((document.getElementById("customerMobileLookup") || {}).value || "").replace(/\D/g, "");
  const activePhone = lookupPhone || ((customerProfile && customerProfile.phone) || "").replace(/\D/g, "");

  if (custEl) {
    const mySubs = activePhone
      ? subscriptions.filter(s => String(s.phone || "").replace(/\D/g, "").includes(activePhone))
      : subscriptions.slice(0, 3);

    custEl.innerHTML = mySubs.length ? mySubs.map(s => `
      <div class="order-card" style="margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
          <strong>#${escapeHtml(s.id)} • ${escapeHtml(s.itemName)} (${escapeHtml(s.pack)}) × ${Number(s.qty)}</strong>
          <span class="status-badge ${s.status === "ACTIVE" ? "s-paid" : "s-pending"}">${escapeHtml(s.status)}</span>
        </div>
        <div style="font-size:12px;color:var(--muted);margin-top:4px;">
          ${escapeHtml(s.frequency)} • ${escapeHtml(s.slot)} • ₹${Number(s.price) * Number(s.qty)}/delivery • ${escapeHtml(s.name)} (${escapeHtml(s.phone)})
        </div>
      </div>
    `).join("") : `<div style="font-size:12px;color:var(--muted);">No active milk/dahi subscription requests yet.</div>`;
  }

  if (ownerEl) {
    ownerEl.innerHTML = subscriptions.length ? subscriptions.map(s => {
      const safeId = escapeAttr(s.id);
      return `
        <div class="owner-stock-row">
          <div>
            <strong style="font-size:13px;">#${escapeHtml(s.id)} • ${escapeHtml(s.name)} (${escapeHtml(s.phone)})</strong>
            <span class="status-badge ${s.status === "ACTIVE" ? "s-paid" : "s-pending"}" style="margin-left:6px;">${escapeHtml(s.status)}</span><br>
            <small style="color:var(--muted);">${escapeHtml(s.itemName)} (${escapeHtml(s.pack)}) × ${Number(s.qty)} • ${escapeHtml(s.frequency)} • ${escapeHtml(s.slot)} • ₹${Number(s.price) * Number(s.qty)}/delivery</small>
          </div>
          <div class="order-actions" style="margin-top:0;">
            ${s.status !== "ACTIVE" ? `<button type="button" class="btn-green" onclick="updateSubscriptionStatus('${safeId}', 'ACTIVE')">Activate</button>` : ""}
            <button type="button" class="btn-danger" onclick="deleteSubscriptionRecord('${safeId}')">Remove</button>
          </div>
        </div>
      `;
    }).join("") : `<p style="color:var(--muted);font-size:12.5px;">No milk/dahi subscription requests yet.</p>`;
  }
}

/* 1-Click Low Stock & Out of Stock Filter */
function setOwnerStockQuickFilter(mode) {
  ownerStockQuickFilter = mode;
  ["ALL", "LOW_STOCK", "OUT_OF_STOCK"].forEach(k => {
    const idMap = { ALL: "stockQuickAllBtn", LOW_STOCK: "stockQuickLowBtn", OUT_OF_STOCK: "stockQuickOutBtn" };
    const btn = document.getElementById(idMap[k]);
    if (btn) btn.classList.toggle("active", k === mode);
  });
  renderOwnerStockList();
}

/* Local SEO & Store Share Card */
function getShareableStoreUrl() {
  const saved = (counterWebsiteUrl || "").trim();
  if (saved && saved.startsWith("http")) return saved;
  return window.location.href.startsWith("http") ? window.location.href : "https://satvikdairy.example.com";
}

async function shareStoreCard() {
  const url = getShareableStoreUrl();
  const shareText = `Satvik Dairy — Amul Franchise Store\n“Shudhta ka vaada Amul ke saath” • 100% Real Amul Products\nAddress: ${SHOP_ADDRESS}\nTimings: 7:00 AM – 10:30 PM\nMaps: ${MAPS_LINK}`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: "Satvik Dairy — Amul Franchise Store (Uttam Nagar West)",
        text: shareText,
        url
      });
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(`${shareText}\nWebsite: ${url}`);
      alert("Satvik Dairy Store Card & Link copied! Paste on WhatsApp to share.");
      return;
    }
  } catch {}

  prompt("Copy Satvik Dairy Store Card details:", `${shareText}\nWebsite: ${url}`);
}

/* Favourite Items & Quick Reorder */
function isFavouriteItem(itemId) {
  return favouriteItemIds.includes(Number(itemId));
}

function toggleFavouriteItem(itemId) {
  const numId = Number(itemId);
  if (favouriteItemIds.includes(numId)) {
    favouriteItemIds = favouriteItemIds.filter(x => x !== numId);
  } else {
    favouriteItemIds.unshift(numId);
  }
  localStorage.setItem("satvik_apo_v22_favs", JSON.stringify(favouriteItemIds));
  renderQuickReorderAndFavourites();
  renderMenu();
}

function renderQuickReorderAndFavourites() {
  const badgeEl = document.getElementById("favCountBadge");
  const listEl = document.getElementById("quickReorderFavList");
  if (!listEl) return;

  if (badgeEl) badgeEl.textContent = `${favouriteItemIds.length} Favourite${favouriteItemIds.length === 1 ? "" : "s"}`;

  const favItems = favouriteItemIds
    .map(id => items.find(x => Number(x.id) === Number(id)))
    .filter(Boolean);

  const lastReg = getLastRegularOrder();
  const recentIds = lastReg ? (lastReg.items || []).map(x => Number(x.id)) : [];
  const recentItems = recentIds
    .filter(id => !favouriteItemIds.includes(id))
    .map(id => items.find(x => Number(x.id) === id))
    .filter(Boolean);

  const combined = [...favItems, ...recentItems].slice(0, 6);

  if (!combined.length) {
    listEl.innerHTML = `<div style="font-size:12.5px;color:var(--muted);">Tap <strong>♡</strong> on any product below to save it as a Favourite, or place an order to see Quick Reorder items here.</div>`;
    return;
  }

  listEl.innerHTML = combined.map(it => {
    const idNum = Number(it.id);
    const isFav = isFavouriteItem(idNum);
    const st = normalizeStockStatus(it);
    const inCartQty = cart[idNum] || 0;
    const tagText = isFav ? "Favourite" : "Recent Order";

    return `
      <div class="quick-fav-item">
        <div style="min-width:0;flex:1;">
          <div style="font-size:11px;font-weight:800;color:var(--red-dark);">${escapeHtml(tagText)} • ₹${Number(it.price || 0)}</div>
          <div style="font-size:12.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(it.name)}</div>
          <div style="font-size:11px;color:var(--muted);">${escapeHtml(it.pack)}</div>
        </div>
        <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
          <button type="button" class="fav-heart-btn ${isFav ? "active" : ""}" onclick="toggleFavouriteItem(${idNum})" title="Toggle Favourite">${isFav ? "♥" : "♡"}</button>
          ${st === "OUT_OF_STOCK" || bookingManuallyDisabled
            ? `<span style="font-size:10.5px;font-weight:800;color:var(--danger);">Unavailable</span>`
            : `<button type="button" class="add-btn" onclick="changeQty(${idNum}, 1)">${inCartQty > 0 ? `+1 (${inCartQty})` : "+ Add"}</button>`
          }
        </div>
      </div>
    `;
  }).join("");
}

/* Smart Pickup Slot Indicator */
function getSmartPickupRecommendation() {
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();

  if (bookingManuallyDisabled) {
    return {
      label: "Shop Counter Only",
      recommendedSlot: "Express 5-Min Pickup (Shop Hours: 7:00 AM – 10:30 PM)",
      message: "Online booking disabled — visit counter directly during 7:00 AM – 10:30 PM."
    };
  }

  if (mins >= 7 * 60 + 30 && mins < 12 * 60) {
    return {
      label: "Morning Slot Active",
      recommendedSlot: "Express 5-Min Pickup (Shop Hours: 7:00 AM – 10:30 PM)",
      message: "Morning rush window: Fresh milk & dahi ready for 5-min pickup (shop open 7:00 AM – 10:30 PM)."
    };
  }
  if (mins >= 12 * 60 && mins < 17 * 60) {
    return {
      label: "Afternoon Slot Active",
      recommendedSlot: "Afternoon Pickup (12:00 PM – 5:00 PM)",
      message: "Afternoon window: Fast counter pickup with low crowd wait time."
    };
  }
  if (mins >= 17 * 60 && mins <= 22 * 60) {
    const closingSoon = mins >= 21 * 60 + 30;
    return {
      label: closingSoon ? "Closing Soon (< 1 Hr)" : "Evening Slot Active",
      recommendedSlot: "Evening Pickup (5:00 PM – 10:30 PM)",
      message: closingSoon
        ? "Online order cut-off is 10:00 PM (Shop closes 10:30 PM) — place order quickly for 5-min pickup."
        : "Evening window: Peak dairy & snack pickup active until 10:30 PM."
    };
  }
  return {
    label: "Outside Online Window",
    recommendedSlot: "Morning Pickup (7:00 AM – 12:00 PM)",
    message: "Regular online ordering runs 7:30 AM – 10:00 PM (Shop open 7:00 AM – 10:30 PM). Bulk orders stay open 24×7."
  };
}

function renderSmartPickupSlotBanner() {
  const banner = document.getElementById("smartSlotBanner");
  const slotSelect = document.getElementById("pickupSlot");
  const info = getSmartPickupRecommendation();

  if (slotSelect && !slotSelect.dataset.userPicked) {
    const hasOpt = Array.from(slotSelect.options).some(o => o.value === info.recommendedSlot);
    if (hasOpt) slotSelect.value = info.recommendedSlot;
  }

  if (banner) {
    banner.innerHTML = `
      <div>
        <span class="status-badge s-paid" style="margin-right:6px;">${escapeHtml(info.label)}</span>
        <span>${escapeHtml(info.message)}</span>
      </div>
      <small style="font-weight:800;">Suggested: ${escapeHtml(info.recommendedSlot)}</small>
    `;
  }
}

/* Counter Token Generator */
function getCounterToken(order) {
  if (!order) return "PK-000";
  if (order.counterToken) return order.counterToken;
  const digits = String(order.id || "000").replace(/\D/g, "").slice(-3).padStart(3, "0");
  return `PK-${digits}`;
}

/* Itemized Bill Preview & Print */
function openItemizedBillModal(orderId) {
  const order = orders.find(o => o.id === orderId);
  if (!order) return;

  const token = getCounterToken(order);
  const badgeEl = document.getElementById("billTokenBadge");
  const bodyEl = document.getElementById("itemizedBillBody");
  const backdrop = document.getElementById("itemizedBillModalBackdrop");
  if (!bodyEl || !backdrop) return;

  if (badgeEl) badgeEl.textContent = `TOKEN: ${token}`;

  const gross = Number(order.gross ?? order.total ?? 0);
  const discount = Number(order.discount || 0);
  const net = Number(order.total ?? 0);

  const rowsHtml = (order.items || []).map(it => {
    const qty = Number(it.qty || 0);
    const rate = Number(it.price || 0);
    const amt = Number(it.sub ?? (qty * rate));
    return `
      <tr>
        <td>
          <strong>${escapeHtml(it.name)}</strong><br>
          <span style="color:var(--muted);font-size:11px;">${escapeHtml(it.pack || "")} • ₹${rate} each</span>
        </td>
        <td>${qty}</td>
        <td><strong>₹${amt}</strong></td>
      </tr>
    `;
  }).join("");

  bodyEl.innerHTML = `
    <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
      <div>
        <strong>Order ID:</strong> #${escapeHtml(order.id)} (${escapeHtml(order.type || "REGULAR")})<br>
        <strong>Customer:</strong> ${escapeHtml(order.name)} (${escapeHtml(order.phone)})
      </div>
      <div style="text-align:right;">
        <strong>Date:</strong> ${escapeHtml(getOrderDateISO(order))}<br>
        <strong>Status:</strong> ${escapeHtml(order.status)}${order.paymentMode ? ` (${escapeHtml(order.paymentMode)})` : ""}
      </div>
    </div>
    ${order.slot ? `<div style="margin-bottom:6px;"><strong>Pickup Slot:</strong> ${escapeHtml(order.slot)}</div>` : ""}
    ${order.scheduledDate ? `<div style="margin-bottom:6px;"><strong>Bulk Scheduled Date:</strong> ${escapeHtml(order.scheduledDate)}</div>` : ""}

    <table class="bill-table">
      <thead>
        <tr>
          <th>Item</th>
          <th>Qty</th>
          <th>Amount</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div class="breakdown-box" style="margin-top:8px;">
      <div class="breakdown-line"><span>Gross MRP</span><strong>₹${gross}</strong></div>
      ${discount > 0 ? `<div class="breakdown-line"><span>Bulk Slab Discount</span><strong style="color:var(--green);">−₹${discount}</strong></div>` : ""}
      <div class="breakdown-line breakdown-total"><span>Net Payable</span><span>₹${net}</span></div>
    </div>
  `;

  backdrop.classList.add("show");
}

function closeItemizedBillModal() {
  document.body.classList.remove("printing-bill");
  const backdrop = document.getElementById("itemizedBillModalBackdrop");
  if (backdrop) backdrop.classList.remove("show");
}

function printItemizedBill() {
  document.body.classList.add("printing-bill");
  window.print();
  setTimeout(() => {
    document.body.classList.remove("printing-bill");
  }, 400);
}

/* About Us Render & Strict Owner-Only Controls */
function openPhotoLightboxById(photoId) {
  const p = (aboutData.photos || []).find(item => item.id === photoId);
  if (!p) return;
  const imgEl = document.getElementById("lightboxImg");
  const capEl = document.getElementById("lightboxCaption");
  const backdrop = document.getElementById("photoLightboxBackdrop");
  if (!imgEl || !capEl || !backdrop) return;
  imgEl.dataset.fallbackDone = "0";
  imgEl.onerror = () => handleAboutImgError(imgEl, p.fallbackKind || "front");
  imgEl.src = p.src;
  capEl.textContent = p.caption || "Satvik Dairy Photo";
  backdrop.classList.add("show");
}

function closePhotoLightbox() {
  const backdrop = document.getElementById("photoLightboxBackdrop");
  if (backdrop) backdrop.classList.remove("show");
}

function renderAboutSection() {
  const headingEl = document.getElementById("aboutHeadingDisplay");
  const taglineEl = document.getElementById("aboutTaglineDisplay");
  const descEl = document.getElementById("aboutDescriptionDisplay");
  const highlightsEl = document.getElementById("aboutHighlightsList");
  const galleryEl = document.getElementById("aboutPhotoGallery");
  const badgeEl = document.getElementById("aboutPhotoCountBadge");
  const ownerCardEl = document.getElementById("aboutOwnerEditorCard");

  if (headingEl) headingEl.textContent = aboutData.heading || DEFAULT_ABOUT_DATA.heading;
  if (taglineEl) taglineEl.textContent = aboutData.tagline || DEFAULT_ABOUT_DATA.tagline;
  if (descEl) descEl.textContent = aboutData.description || DEFAULT_ABOUT_DATA.description;

  if (highlightsEl) {
    highlightsEl.innerHTML = (aboutData.highlights || [])
      .map(h => `<span class="about-pill">✓ ${escapeHtml(h)}</span>`)
      .join("");
  }

  const photos = aboutData.photos || [];
  if (badgeEl) badgeEl.textContent = `${photos.length} Photo${photos.length === 1 ? "" : "s"}`;

  if (galleryEl) {
    galleryEl.innerHTML = photos.length ? photos.map(p => {
      const fbKind = escapeAttr(p.fallbackKind || "front");
      const safeId = escapeAttr(p.id);
      return `
        <div class="shop-photo-card" onclick="openPhotoLightboxById('${safeId}')">
          <img src="${escapeAttr(p.src)}" alt="${escapeAttr(p.caption || "Shop Photo")}" onerror="handleAboutImgError(this, '${fbKind}')" />
          <div class="shop-photo-caption">${escapeHtml(p.caption || "Satvik Dairy")}</div>
        </div>
      `;
    }).join("") : `<p style="color:var(--muted);font-size:13px;">No shop photos added yet.</p>`;
  }

  if (!ownerUnlocked) {
    if (ownerCardEl) ownerCardEl.style.display = "none";
    return;
  }

  if (ownerCardEl) ownerCardEl.style.display = "block";

  const hInput = document.getElementById("editAboutHeadingInput");
  const tInput = document.getElementById("editAboutTaglineInput");
  const dInput = document.getElementById("editAboutDescInput");
  const hlInput = document.getElementById("editAboutHighlightsInput");

  if (hInput && document.activeElement !== hInput) hInput.value = aboutData.heading || "";
  if (tInput && document.activeElement !== tInput) tInput.value = aboutData.tagline || "";
  if (dInput && document.activeElement !== dInput) dInput.value = aboutData.description || "";
  if (hlInput && document.activeElement !== hlInput) hlInput.value = (aboutData.highlights || []).join(", ");

  const mgrListEl = document.getElementById("ownerAboutPhotosManagerList");
  if (mgrListEl) {
    mgrListEl.innerHTML = photos.length ? photos.map(p => {
      const safeId = escapeAttr(p.id);
      const fbKind = escapeAttr(p.fallbackKind || "front");
      return `
        <div class="owner-photo-manage-row">
          <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:220px;">
            <img class="owner-photo-thumb" src="${escapeAttr(p.src)}" alt="${escapeAttr(p.caption || "")}" onerror="handleAboutImgError(this, '${fbKind}')" />
            <input id="photoCapInput_${safeId}" class="input-field" style="margin-bottom:0;flex:1;" type="text" value="${escapeAttr(p.caption || "")}" placeholder="Photo caption..." />
          </div>
          <div class="order-actions" style="margin-top:0;">
            <button type="button" class="btn-small" onclick="updateAboutPhotoCaptionByOwner('${safeId}')">Update Caption</button>
            <button type="button" class="btn-danger" onclick="deleteAboutPhotoByOwner('${safeId}')">Delete Photo</button>
          </div>
        </div>
      `;
    }).join("") : `<p style="color:var(--muted);font-size:12.5px;">No photos in gallery. Upload new photos above.</p>`;
  }
}

function saveAboutContentByOwner() {
  if (!ownerUnlocked) return alert("Only the Shop Owner can update About Us details.");
  const heading = (document.getElementById("editAboutHeadingInput").value || "").trim();
  const tagline = (document.getElementById("editAboutTaglineInput").value || "").trim();
  const description = (document.getElementById("editAboutDescInput").value || "").trim();
  const highlightsRaw = (document.getElementById("editAboutHighlightsInput").value || "").trim();

  if (!heading || !description) {
    return alert("Please enter both About Heading and Shop Description.");
  }

  const highlights = highlightsRaw
    ? highlightsRaw.split(",").map(x => x.trim()).filter(Boolean)
    : [...DEFAULT_ABOUT_DATA.highlights];

  aboutData = {
    ...aboutData,
    heading,
    tagline: tagline || DEFAULT_ABOUT_DATA.tagline,
    description,
    highlights
  };

  saveAboutDataToStorage();
  renderAboutSection();
  alert("About Us details updated!");
}

async function addAboutPhotosByOwner() {
  if (!ownerUnlocked) return alert("Only the Shop Owner can add photos.");
  const fileInput = document.getElementById("newAboutPhotoFiles");
  const capInput = document.getElementById("newAboutPhotoCaption");
  const files = fileInput && fileInput.files ? Array.from(fileInput.files) : [];
  const baseCaption = (capInput ? capInput.value : "").trim();

  if (!files.length) {
    return alert("Please select at least one image file to upload.");
  }

  let addedCount = 0;
  for (let i = 0; i < files.length; i++) {
    try {
      const dataUrl = await compressImageFile(files[i], 720, 0.8);
      const caption = files.length > 1
        ? `${baseCaption || "Satvik Dairy Shop Photo"} (${i + 1})`
        : (baseCaption || files[i].name.replace(/\.[^/.]+$/, "") || "Satvik Dairy Shop Photo");

      aboutData.photos.push({
        id: "photo_" + Date.now() + "_" + i + "_" + Math.floor(Math.random() * 1000),
        caption,
        src: dataUrl,
        fallbackKind: "front"
      });
      addedCount += 1;
    } catch {
      console.warn("Skipped unreadable image file");
    }
  }

  if (!addedCount) return alert("Could not process selected image(s).");

  if (fileInput) fileInput.value = "";
  if (capInput) capInput.value = "";
  saveAboutDataToStorage();
  renderAboutSection();
  alert(`${addedCount} photo(s) added to About Us.`);
}

function updateAboutPhotoCaptionByOwner(photoId) {
  if (!ownerUnlocked) return alert("Only the Shop Owner can update photo captions.");
  const inputEl = document.getElementById(`photoCapInput_${photoId}`);
  const nextCap = (inputEl ? inputEl.value : "").trim();
  if (!nextCap) return alert("Caption cannot be empty.");

  aboutData.photos = (aboutData.photos || []).map(p =>
    p.id === photoId ? { ...p, caption: nextCap } : p
  );
  saveAboutDataToStorage();
  renderAboutSection();
  alert("Photo caption updated.");
}

function deleteAboutPhotoByOwner(photoId) {
  if (!ownerUnlocked) return alert("Only the Shop Owner can delete photos.");
  const target = (aboutData.photos || []).find(p => p.id === photoId);
  if (!target) return;
  if (!confirm(`Delete photo "${target.caption || "Shop Photo"}"?`)) return;

  aboutData.photos = (aboutData.photos || []).filter(p => p.id !== photoId);
  saveAboutDataToStorage();
  renderAboutSection();
}

function restoreDefaultAboutData() {
  if (!ownerUnlocked) return alert("Only the Shop Owner can reset About Us data.");
  if (!confirm("Reset About Us text and photos back to default?")) return;
  aboutData = {
    heading: DEFAULT_ABOUT_DATA.heading,
    tagline: DEFAULT_ABOUT_DATA.tagline,
    description: DEFAULT_ABOUT_DATA.description,
    highlights: [...DEFAULT_ABOUT_DATA.highlights],
    photos: DEFAULT_ABOUT_DATA.photos.map(p => ({ ...p }))
  };
  saveAboutDataToStorage();
  renderAboutSection();
}

/* Shop QR Popup Handler for "1. Pay Online via UPI App" */
function openShopQrModal(orderId) {
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  pendingQrOrderId = orderId;

  const upiUri = `upi://pay?pa=${encodeURIComponent(SHOP_UPI_ID)}&pn=${encodeURIComponent("Satvik Dairy")}&am=${Number(order.total || 0)}&cu=INR&tn=${encodeURIComponent(order.id)}`;
  const fallbackQr = buildQrUrl(upiUri, 200);

  let modal = document.getElementById("satvikShopQrModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "satvikShopQrModal";
    modal.className = "modal-backdrop show";
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-card" style="max-width:350px;text-align:center;">
      <h3 style="margin:0 0 6px;color:var(--red-dark);">Scan QR to Pay • #${escapeHtml(order.id)}</h3>
      <p style="margin:4px 0 10px;color:var(--muted);font-size:12.5px;">
        Satvik Dairy • Payable Amount: <strong>₹${Number(order.total || 0)}</strong>
      </p>
      <div style="display:flex;justify-content:center;margin:10px 0;">
        <img id="satvikShopQrImg" src="${escapeAttr(SHOP_QR_IMAGE_PATH)}" alt="Shop QR Code"
             onerror="handleQrLoadError(this, 'satvikShopQrFallback')"
             style="width:190px;height:190px;object-fit:contain;border:1px solid #fecdd3;border-radius:10px;padding:6px;background:#fff;" />
      </div>
      <div id="satvikShopQrFallback" style="display:none;margin:8px 0;">
        <img src="${escapeAttr(fallbackQr)}" alt="UPI QR" style="width:170px;height:170px;border:1px solid #fecdd3;border-radius:10px;padding:6px;background:#fff;" />
      </div>
      <div style="font-size:12px;font-weight:700;margin-bottom:12px;">UPI ID: ${escapeHtml(SHOP_UPI_ID)}</div>
      <div class="order-actions" style="justify-content:center;">
        <button type="button" class="btn-green" onclick="completeQrPaymentAndStartTimer()">I Paid Online (Notify Shop &amp; Start 5-Min Timer)</button>
        <button type="button" class="btn-secondary" onclick="closeShopQrModal()">Cancel</button>
      </div>
    </div>
  `;
  modal.classList.add("show");
}

function closeShopQrModal() {
  pendingQrOrderId = null;
  const modal = document.getElementById("satvikShopQrModal");
  if (modal) modal.classList.remove("show");
}

function completeQrPaymentAndStartTimer() {
  const targetId = pendingQrOrderId;
  closeShopQrModal();
  if (targetId) confirmPayment(targetId, "UPI");
}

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
          pickupReadyAt: Number(row.pickupReadyAt || 0),
          counterToken: row.counterToken || ""
        };
      });
      const map = new Map();
      sheetOrders.forEach(o => map.set(o.id, o));
      orders.forEach(o => { if (!map.has(o.id)) map.set(o.id, o); });
      orders = Array.from(map.values());
      localStorage.setItem("satvik_apo_v22_orders", JSON.stringify(orders));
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
  localStorage.setItem("satvik_apo_v22_staff", JSON.stringify(staffAccounts));
  if (activeStaffSession) {
    localStorage.setItem("satvik_apo_v22_active_staff", JSON.stringify(activeStaffSession));
  } else {
    localStorage.removeItem("satvik_apo_v22_active_staff");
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
    renderAboutSection();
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
  renderAboutSection();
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
  if (updatedOrder) {
    syncToGoogleSheet({ action: "saveOrder", order: updatedOrder });
    if (andAccept) showCustomerStatusNotification(updatedOrder, "ACCEPTED & UPDATED");
  }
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
  return window.location.href.startsWith("http") ? window.location.href : "https://satvikdairy.example.com";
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
  localStorage.setItem("satvik_apo_v22_counter_url", counterWebsiteUrl);
  renderCounterPoster();
  alert("Counter QR Poster updated with website link.");
}

function printCounterPoster() {
  renderCounterPoster();
  window.print();
}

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
  localStorage.setItem("satvik_apo_v22_sound_alert", String(soundAlertEnabled));
  if (!soundAlertEnabled) stopAlertSoundOnly();
  updateAlertSettingsUI();
  if (soundAlertEnabled) playAlertChime();
}

function togglePopupAlertSetting() {
  popupAlertEnabled = !popupAlertEnabled;
  localStorage.setItem("satvik_apo_v22_popup_alert", String(popupAlertEnabled));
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
      ? `Cash on Pickup Confirmed #${order.id} (${getCounterToken(order)})`
      : `Online Payment Received #${order.id} (${getCounterToken(order)})!`;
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
    localStorage.setItem("satvik_apo_v22_unacked_orders", JSON.stringify(unackedOrderIds));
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
  localStorage.setItem("satvik_apo_v22_unacked_orders", "[]");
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
        textEl.textContent = `Payment update on #${escapeHtml(latest.id)} [${escapeHtml(getCounterToken(latest))}] (${escapeHtml(latest.name)}) — ${escapeHtml(latest.paymentMode || latest.status)} • ₹${Number(latest.total || 0)}`;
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
  localStorage.setItem("satvik_apo_v22_comments", JSON.stringify(storeComments));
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
  localStorage.setItem("satvik_apo_v22_comments", JSON.stringify(storeComments));
  renderRatingAndComments();
}

function renderVisitShopBanners() {
  const html = `
    <div style="display:flex;justify-content:space-between;align-items:center;font-weight:900;">
      <span>Visit Our Amul Franchise Store</span>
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
  localStorage.setItem("satvik_apo_v22_booking_disabled", String(bookingManuallyDisabled));
  renderAll();
}

function saveVisitShopMessage() {
  if (!ownerUnlocked) return alert("Only Owner can edit this message.");
  const val = document.getElementById("ownerVisitShopMsgInput").value.trim();
  visitShopMessage = val || DEFAULT_VISIT_SHOP_MSG;
  localStorage.setItem("satvik_apo_v22_visit_msg", visitShopMessage);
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
  favouriteItemIds = favouriteItemIds.filter(x => Number(x) !== Number(id));
  localStorage.setItem("satvik_apo_v22_favs", JSON.stringify(favouriteItemIds));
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

  return filterOrdersList(periodAndTypeMatched, ownerQuery, "ALL", "ALL", "");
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
    "Order ID", "Token", "Type", "Order Date", "Scheduled Date", "Customer Name", "Phone",
    "Items", "Gross MRP (INR)", "Discount (INR)", "Net Payable (INR)", "Payment Mode", "Status"
  ];
  const rows = listToExport.map(o => [
    o.id, getCounterToken(o), o.type || "REGULAR", getOrderDateISO(o), o.scheduledDate || "", o.name || "", o.phone || "",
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
  localStorage.setItem("satvik_apo_v22_notice", storeNotice);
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
  const cn = document.getElementById("custName");
  const cp = document.getElementById("custPhone");
  const bn = document.getElementById("bulkCustName");
  const bp = document.getElementById("bulkCustPhone");
  const sn = document.getElementById("subNameInput");
  const sp = document.getElementById("subPhoneInput");
  const lk = document.getElementById("customerMobileLookup");

  if (cn && (!overwriteIfEmptyOnly || !cn.value) && customerProfile.name) cn.value = customerProfile.name;
  if (cp && (!overwriteIfEmptyOnly || !cp.value) && customerProfile.phone) cp.value = customerProfile.phone;
  if (bn && (!overwriteIfEmptyOnly || !bn.value) && customerProfile.name) bn.value = customerProfile.name;
  if (bp && (!overwriteIfEmptyOnly || !bp.value) && customerProfile.phone) bp.value = customerProfile.phone;
  if (sn && (!overwriteIfEmptyOnly || !sn.value) && customerProfile.name) sn.value = customerProfile.name;
  if (sp && (!overwriteIfEmptyOnly || !sp.value) && customerProfile.phone) sp.value = customerProfile.phone;
  if (lk && (!overwriteIfEmptyOnly || !lk.value) && customerProfile.phone) lk.value = customerProfile.phone;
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
  const token = getCounterToken(o);
  const lines = [
    `*Satvik Dairy (Amul Franchise Store) — Order Summary*`,
    `Order ID: *#${o.id}* | Token: *${token}* (${isBulk ? "BULK ORDER" : "REGULAR ORDER"})`,
    `Status: *${o.status}*${o.paymentMode ? ` (${o.paymentMode})` : ""}`,
    isBulk && o.scheduledDate ? `Scheduled Date: *${o.scheduledDate}*` : "",
    o.slot ? `Pickup Slot: *${o.slot}*` : "",
    `Customer: ${o.name} (${o.phone})`,
    `Items: ${o.items.map(i => `${i.name} (${i.pack}) x${i.qty}`).join(", ")}`,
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
    id: orderId, counterToken, type: "BULK", createdDate: getLocalDateISO(),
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

function confirmPayment(orderId, paymentMode = "UPI") {
  let updatedOrder = null;
  const readyAt = Date.now() + 5 * 60 * 1000;
  orders = orders.map(o => {
    if (o.id !== orderId) return o;
    updatedOrder = {
      ...o,
      counterToken: getCounterToken(o),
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

function selectCashOnPickup(orderId) {
  let updatedOrder = null;
  const readyAt = Date.now() + 5 * 60 * 1000;
  orders = orders.map(o => {
    if (o.id !== orderId) return o;
    updatedOrder = {
      ...o,
      counterToken: getCounterToken(o),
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
  window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(formatWhatsAppSummary(order))}`, "_blank");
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
        ? `<a class="btn-secondary-link" href="${escapeAttr(MAPS_LINK)}" target="_blank">Visit Shop</a>`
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
      counterToken: getCounterToken(o),
      status: st,
      paymentMode: st === "PAID" ? (paymentMode || o.paymentMode || "UPI") : o.paymentMode,
      pickupReadyAt: nextReadyAt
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
  return Array.from(cats);
}

function renderCustomerCategoryLookupBar() {
  const bar = document.getElementById("customerCategoryLookupBar");
  if (!bar) return;
  const cats = ["ALL", ...new Set(items.map(i => i.cat))];
  if (!cats.includes(customerCategoryFilter)) customerCategoryFilter = "ALL";
  bar.innerHTML = cats.map(c =>
    `<button type="button" class="cat-btn ${customerCategoryFilter === c ? "active" : ""}" onclick="setCustomerCategoryFilter('${escapeAttr(c)}')">${escapeHtml(c)}</button>`
  ).join("");
}

function setCustomerCategoryFilter(cat) {
  customerCategoryFilter = cat;
  renderCustomerCategoryLookupBar();
  renderOrders();
}

function filterOrdersList(list, query, filterType, categoryFilter = "ALL", mobileDigits = "") {
  const q = (query || "").toLowerCase().trim();
  const mob = (mobileDigits || "").replace(/\D/g, "");

  return list.filter(o => {
    const matchesFilter =
      filterType === "ALL" ||
      (filterType === "PAID" && o.status === "PAID") ||
      ((o.type || "REGULAR") === filterType);

    const orderCats = getOrderCategories(o);
    const matchesCat = categoryFilter === "ALL" || orderCats.includes(categoryFilter);

    const orderPhoneDigits = String(o.phone || "").replace(/\D/g, "");
    const matchesMobile = !mob || orderPhoneDigits.includes(mob);

    const itemsText = o.items.map(i => `${i.name} ${i.pack}`).join(" ").toLowerCase();
    const tokenText = getCounterToken(o).toLowerCase();
    return matchesFilter && matchesCat && matchesMobile && (!q || o.id.toLowerCase().includes(q) || tokenText.includes(q) || (o.name || "").toLowerCase().includes(q) || (o.phone || "").toLowerCase().includes(q) || itemsText.includes(q));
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
  localStorage.setItem("satvik_apo_v22_unacked_orders", "[]");
  save();
}

function renderOwnerStockList() {
  const el = document.getElementById("ownerStockList");
  if (!el) return;

  const lowCnt = items.filter(m => normalizeStockStatus(m) === "LOW_STOCK").length;
  const outCnt = items.filter(m => normalizeStockStatus(m) === "OUT_OF_STOCK").length;
  const lowBadge = document.getElementById("ownerLowStockCount");
  const outBadge = document.getElementById("ownerOutStockCount");
  if (lowBadge) lowBadge.textContent = String(lowCnt);
  if (outBadge) outBadge.textContent = String(outCnt);

  const q = ((document.getElementById("ownerStockSearch") || {}).value || "").toLowerCase().trim();
  const filtered = items.filter(m => {
    const st = normalizeStockStatus(m);
    const matchQuick = ownerStockQuickFilter === "ALL" || st === ownerStockQuickFilter;
    const matchQ = !q || m.name.toLowerCase().includes(q) || m.pack.toLowerCase().includes(q) || m.cat.toLowerCase().includes(q) || String(m.price).includes(q);
    return matchQuick && matchQ;
  });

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
  }).join("") : `<p style="color:var(--muted);font-size:13px;">No matching products for this stock filter.</p>`;
}

function renderOrders() {
  document.getElementById("ownerPendingBadge").textContent = orders.filter(o => o.status === "PENDING" || o.status === "PENDING_PAYMENT").length;
  renderCustomerCategoryLookupBar();
  renderFilterButtons("customerOrderFilters", customerOrderFilter, "setCustomerOrderFilter");
  renderFilterButtons("ownerOrderFilters", ownerOrderFilter, "setOwnerOrderFilter");

  const custQuery = (document.getElementById("customerOrderSearch") || {}).value || "";
  const custMobile = (document.getElementById("customerMobileLookup") || {}).value || "";
  const filteredCustOrders = filterOrdersList(orders, custQuery, customerOrderFilter, customerCategoryFilter, custMobile);
  const defaultWaPhone = (customerProfile && customerProfile.waPhone) || "";

  document.getElementById("customerOrderList").innerHTML = filteredCustOrders.length ? filteredCustOrders.map(o => {
    const safeId = escapeAttr(o.id);
    const dispId = escapeHtml(o.id);
    const token = escapeHtml(getCounterToken(o));
    let receiptHtml = renderOrderStepper(o.status);

    if (o.modifiedByOwner) {
      receiptHtml += `<div style="font-size:11.5px;font-weight:800;color:var(--red-dark);margin:4px 0;">* Order quantities/items updated by Satvik Dairy</div>`;
    }

    if (o.type === "BULK") {
      receiptHtml += `
        <div class="breakdown-box" style="background:#fff;margin:8px 0;">
          <div style="font-size:12px;color:var(--muted);">Bulk Order • Date: <strong>${escapeHtml(o.scheduledDate)}</strong> • No Refund on Cancellation</div>
          <div class="breakdown-line"><span>MRP Subtotal</span><strong>₹${Number(o.gross ?? o.total ?? 0)}</strong></div>
          <div class="breakdown-line"><span>Non-Milk Slab Discount</span><strong style="color:var(--green);">−₹${Number(o.discount || 0)}</strong></div>
          <div class="breakdown-line breakdown-total"><span>Payable Amount</span><span>₹${Number(o.total ?? 0)}</span></div>
        </div>
      `;
    }

    if (o.status === "ACCEPTED") {
      const upiUri = `upi://pay?pa=${encodeURIComponent(SHOP_UPI_ID)}&pn=${encodeURIComponent("Satvik Dairy")}&am=${Number(o.total || 0)}&cu=INR&tn=${encodeURIComponent(o.id)}`;
      const qrSrc = buildQrUrl(upiUri, 150);
      receiptHtml += `
        <div class="pay-choice-box">
          <div style="font-weight:800;color:#14532d;font-size:13px;">Order Accepted! Choose Payment Method (Payable: ₹${Number(o.total || 0)}):</div>
          <div style="margin-top:8px;">
            <strong>1. Pay Online via UPI App:</strong><br>
            <a class="btn-primary" style="margin-top:6px;width:auto;padding:8px 13px;font-size:12px;" href="${escapeAttr(upiUri)}">Pay ₹${Number(o.total || 0)} via UPI App</a>
            <button type="button" class="btn-secondary" style="margin-top:6px;padding:7px 11px;font-size:12px;" onclick="openShopQrModal('${safeId}')">Show Shop QR</button>
          </div>
          <div style="margin:10px 0;display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <img src="${escapeAttr(qrSrc)}" alt="UPI QR" onerror="handleQrLoadError(this, null)" style="width:110px;height:110px;border:1px solid #fecdd3;border-radius:8px;padding:4px;background:#fff;" />
            <div style="font-size:12px;">
              <div><strong>UPI ID:</strong> ${escapeHtml(SHOP_UPI_ID)}</div>
              <button type="button" class="btn-green" style="margin-top:6px;" onclick="confirmPayment('${safeId}', 'UPI')">I Have Paid Online</button>
            </div>
          </div>
          <div style="border-top:1px dashed #86efac;padding-top:8px;margin-top:6px;">
            <strong>2. Prefer Cash at Counter?</strong><br>
            <button type="button" class="btn-secondary" style="margin-top:6px;padding:7px 12px;font-size:12px;" onclick="selectCashOnPickup('${safeId}')">Pay Cash on Pickup (5-Min Counter Prep)</button>
          </div>
        </div>
      `;
    } else if (o.status === "PAID" || o.status === "CASH_ON_PICKUP") {
      const isCashPickup = o.status === "CASH_ON_PICKUP" || o.paymentMode === "CASH_ON_PICKUP";
      const endMs = Number(o.pickupReadyAt || (Date.now() + 5 * 60 * 1000));
      const waInputId = `custWaInput_${safeId}`;
      receiptHtml += `
        <div class="pickup-receipt">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="color:#14532d;">${isCashPickup ? "Confirmed for Cash on Pickup!" : "Online Payment Received!"}</strong>
            <span class="token-pill">TOKEN: ${token}</span>
          </div>
          <div style="margin-top:4px;">${isCashPickup ? `Pay <strong>₹${Number(o.total || 0)}</strong> in cash at counter.` : `Paid <strong>₹${Number(o.total || 0)}</strong> via UPI.`}</div>
          <div style="margin-top:4px;"><strong>Address:</strong> ${escapeHtml(SHOP_ADDRESS)}</div>
          <div class="countdown-box">
            <span style="font-size:12px;font-weight:800;color:#78350f;">5-Min Express Counter Prep:</span>
            <span class="countdown-timer-pill" data-countdown-end="${endMs}">${formatRemainingCountdown(endMs)}</span>
          </div>
          <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <input id="${waInputId}" class="input-field" style="width:170px;margin-bottom:0;padding:6px 9px;font-size:12px;" type="tel" value="${escapeAttr(defaultWaPhone || o.phone)}" placeholder="WhatsApp number" />
            <button type="button" class="btn-wa" onclick="sendOptionalWhatsAppReceipt('${safeId}', '${waInputId}')">Send Receipt on WhatsApp</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="order-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div><strong>#${dispId}</strong> <span class="token-pill" style="margin-left:4px;">${token}</span> • ${escapeHtml(o.name)} (${escapeHtml(o.phone)})</div>
          <span class="status-badge ${o.status === "PAID" || o.status === "CASH_ON_PICKUP" ? "s-paid" : o.status === "REJECTED" ? "s-rejected" : "s-pending"}">${escapeHtml(o.status)}</span>
        </div>
        <div style="font-size:12.5px;margin-top:6px;">${o.items.map(i => `${escapeHtml(i.name)} (${escapeHtml(i.pack)}) x${Number(i.qty)}`).join(", ")}</div>
        <div style="font-weight:800;margin-top:4px;">Amount: ₹${Number(o.total || 0)} ${o.slot ? "• " + escapeHtml(o.slot) : ""}</div>
        ${receiptHtml}
        <div class="order-actions">
          <button type="button" class="btn-small" onclick="openItemizedBillModal('${safeId}')">View / Print Bill</button>
          ${o.type !== "BULK" && o.status !== "REJECTED" && !bookingManuallyDisabled ? `<button type="button" class="btn-small" onclick="oneTapRepeat('${safeId}')">Repeat Order</button>` : ""}
        </div>
      </div>
    `;
  }).join("") : `<p style="color:var(--muted);font-size:13px;">No orders match your filter/lookup.</p>`;

  const filteredOwnerOrders = getOwnerFilteredOrders();
  renderOwnerReportSummary(filteredOwnerOrders);

  document.getElementById("ownerOrderList").innerHTML = filteredOwnerOrders.length ? filteredOwnerOrders.map(o => {
    const safeId = escapeAttr(o.id);
    const dispId = escapeHtml(o.id);
    const token = escapeHtml(getCounterToken(o));
    const isUnacked = unackedOrderIds.includes(o.id);
    const canManage = canAcceptOrManageOrders();

    return `
      <div class="order-card ${isUnacked ? "new-order-highlight" : ""}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div>
            <strong>#${dispId}</strong> <span class="token-pill" style="margin-left:4px;">${token}</span>
            <span class="status-badge s-pending" style="margin-left:4px;">${escapeHtml(o.type || "REGULAR")}</span>
            ${isUnacked ? `<span class="status-badge s-rejected" style="margin-left:4px;">NEW ALERT</span>` : ""}
            • ${escapeHtml(o.name)} (${escapeHtml(o.phone)})
          </div>
          <span class="status-badge ${o.status === "PAID" || o.status === "CASH_ON_PICKUP" ? "s-paid" : o.status === "REJECTED" ? "s-rejected" : "s-pending"}">${escapeHtml(o.status)}</span>
        </div>
        <div style="font-size:12px;color:var(--muted);margin-top:4px;">
          Order Date: <strong>${escapeHtml(getOrderDateISO(o))}</strong>
          ${o.scheduledDate ? ` • Scheduled Date: <strong>${escapeHtml(o.scheduledDate)}</strong>` : ""}
          ${o.slot ? ` • ${escapeHtml(o.slot)}` : ""}
        </div>
        <div style="font-size:12.5px;margin-top:4px;">${o.items.map(i => `${escapeHtml(i.name)} (${escapeHtml(i.pack)}) x${Number(i.qty)}`).join(", ")}</div>
        <div style="font-weight:800;margin-top:4px;">
          ${o.type === "BULK"
            ? `MRP ₹${Number(o.gross ?? o.total ?? 0)} − Disc ₹${Number(o.discount || 0)} = <strong>₹${Number(o.total ?? 0)}</strong>`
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
pullFromGoogleSheet();
setInterval(() => {
  renderTimingBanners();
  pullFromGoogleSheet();
}, 30000);