// Full-Stack Hybrid Client (Express Backend API + LocalStorage Synchronization)
// Hardened for High Reliability, Network Fault Tolerance, and Storage Quota Safety

const STORAGE_KEY = 'findit_fullstack_items_v2_1';
const AUTH_TOKEN_KEY = 'findit_auth_token';
const AUTH_USER_KEY = 'findit_auth_user';
const API_TIMEOUT_MS = 6000;

let allItems = [];
let currentTypeFilter = 'all';
let currentLayoutMode = 'grid'; // 'grid' | 'list'
let itemToDeleteId = null;
let currentDetailItemId = null;
let isOfflineMode = false;
let currentUser = null;

// Clean international sample seed items (100% English)
const fallbackSeedItems = [
  {
    id: "LF-1001",
    type: "lost",
    title: "Black Leather Bifold Wallet",
    category: "Wallets & Bags",
    location: "Central Library, 2nd Floor Reading Room",
    date: "2026-11-15",
    description: "Contains Student ID card, Driver's License, bank debit card, and cash. Has a subtle embossed minimalist logo on the front corner.",
    reward: "$50",
    status: "open",
    verified: true,
    urgent: true,
    reporterName: "Alex Morgan",
    reporterEmail: "alex.morgan@campus.edu",
    reporterPhone: "+8801712345678",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-15T09:30:00Z",
    claims: []
  },
  {
    id: "LF-1002",
    type: "found",
    title: "Apple AirPods Pro (2nd Gen) in Navy Case",
    category: "Electronics",
    location: "Student Union Cafeteria, Table #4",
    date: "2026-11-16",
    description: "Found on the table after lunch rush. Protected by a navy blue silicone case with a small metal clip. Serial number verification required to claim.",
    reward: "",
    status: "open",
    verified: true,
    urgent: false,
    reporterName: "Sarah Jenkins",
    reporterEmail: "sarah.j@campus.edu",
    reporterPhone: "+8801819876543",
    image: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-16T14:15:00Z",
    claims: []
  },
  {
    id: "LF-1003",
    type: "lost",
    title: "Casio fx-991EX Scientific Calculator",
    category: "Electronics",
    location: "Science Building, Lecture Hall 304",
    date: "2026-11-14",
    description: "ClassWiz black & white engineering calculator. Has a small handwritten initials label on the back sliding cover.",
    reward: "$20",
    status: "open",
    verified: true,
    urgent: false,
    reporterName: "Michael Chen",
    reporterEmail: "m.chen@campus.edu",
    reporterPhone: "+8801623456789",
    image: "https://images.unsplash.com/photo-1516201580490-33550d32de5c?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-14T16:40:00Z",
    claims: []
  },
  {
    id: "LF-1004",
    type: "found",
    title: "Keychain with 3 Keys & Alarm Remote",
    category: "Keys",
    location: "North Parking Garage, Level 2",
    date: "2026-11-13",
    description: "Found hanging on a bike rack lock near the entrance. Includes a motorcycle key and red metallic tag #42. Currently deposited at Security Office.",
    reward: "",
    status: "resolved",
    verified: true,
    urgent: false,
    reporterName: "David Miller",
    reporterEmail: "david.m@campus.edu",
    reporterPhone: "+8801934567890",
    image: "https://images.unsplash.com/photo-1710006548781-eff5670376fa?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-13T11:20:00Z",
    claims: [
      {
        id: "CLM-101",
        claimantName: "Robert Vance",
        claimantPhone: "+8801755123456",
        proofMessage: "Yamaha key with red metallic tag #42 and small scratch on the back of the remote.",
        status: "approved",
        date: "2026-11-14"
      }
    ]
  },
  {
    id: "LF-1005",
    type: "lost",
    title: "Blue Passport Holder & Student ID Card",
    category: "ID & Documents",
    location: "Campus Auditorium Hallway",
    date: "2026-11-16",
    description: "Lost during the tech orientation seminar. Contains my campus ID card, transit pass, and two passport photos.",
    reward: "$30",
    status: "open",
    verified: true,
    urgent: true,
    reporterName: "Emily Watson",
    reporterEmail: "emily.w@campus.edu",
    reporterPhone: "+8801534567891",
    image: "https://images.unsplash.com/photo-1530521954074-e64f6810b32d?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-16T17:05:00Z",
    claims: []
  },
  {
    id: "LF-1006",
    type: "found",
    title: "Fossil Men's Stainless Chronograph Watch",
    category: "Accessories",
    location: "Sports Complex & Gymnasium Bench",
    date: "2026-11-15",
    description: "Found a silver stainless steel chronograph watch near the water cooler after evening basketball practice.",
    reward: "",
    status: "open",
    verified: true,
    urgent: false,
    reporterName: "James Wilson",
    reporterEmail: "j.wilson@campus.edu",
    reporterPhone: "+8801798765432",
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-15T18:50:00Z",
    claims: []
  },
  {
    id: "LF-1007",
    type: "lost",
    title: "Sony WH-1000XM4 Wireless Headphones",
    category: "Electronics",
    location: "Graduate Study Lounge, 4th Floor",
    date: "2026-11-16",
    description: "Matte black over-ear headphones inside a gray zipper travel case. Left on one of the standing study pods.",
    reward: "$40",
    status: "open",
    verified: true,
    urgent: true,
    reporterName: "Daniel Lee",
    reporterEmail: "daniel.l@campus.edu",
    reporterPhone: "+8801964581171",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-16T18:00:00Z",
    claims: []
  },
  {
    id: "LF-1008",
    type: "found",
    title: "Hydro Flask 32oz Insulated Water Bottle",
    category: "Accessories",
    location: "Art & Design Center, Room 102",
    date: "2026-11-17",
    description: "Cobalt blue powder-coated water bottle with various outdoor national park stickers on the side.",
    reward: "",
    status: "open",
    verified: true,
    urgent: false,
    reporterName: "Chloe Bennett",
    reporterEmail: "chloe.b@campus.edu",
    reporterPhone: "+8801845678901",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-17T08:15:00Z",
    claims: []
  }
];

// Security: Escapes raw strings against Cross-Site Scripting (XSS)
function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Category Icon Mapping
function getCategoryIcon(cat) {
  switch (cat) {
    case 'Electronics': return 'fa-laptop';
    case 'Wallets & Bags': return 'fa-wallet';
    case 'ID & Documents': return 'fa-id-card';
    case 'Keys': return 'fa-key';
    case 'Accessories': return 'fa-glasses';
    default: return 'fa-box-open';
  }
}

// Safe LocalStorage setItem with Quota Exceeded Protection
function safeSaveItems(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.warn('[Storage Alert] LocalStorage quota reached. Pruning heavy image data to preserve listings.');
    try {
      // Strip base64 image strings from older items to free up browser storage quota
      const lightweightItems = items.map((item, idx) => {
        if (idx > 5 && item.image && item.image.startsWith('data:image')) {
          return { ...item, image: '' };
        }
        return item;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lightweightItems));
    } catch (criticalErr) {
      console.error('[Storage Error] Unable to write to localStorage:', criticalErr);
    }
  }
}

// Resilient Fetch with Timeout Protection
async function fetchWithTimeout(url, options = {}, timeout = API_TIMEOUT_MS) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

// Network Status Detection & UI Badge Update
function updateNetworkStatus(online) {
  isOfflineMode = !online;
  const badge = document.getElementById('networkStatusBadge');
  const dot = document.getElementById('networkStatusDot');
  const text = document.getElementById('networkStatusText');

  if (!badge || !dot || !text) return;

  if (online) {
    badge.className = 'hidden sm:inline-flex items-center gap-1.5 text-[11px] bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/80 font-semibold px-2.5 py-0.5 rounded-full transition-colors';
    dot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse';
    text.textContent = 'Live Synced';
  } else {
    badge.className = 'hidden sm:inline-flex items-center gap-1.5 text-[11px] bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/80 font-semibold px-2.5 py-0.5 rounded-full transition-colors';
    dot.className = 'w-1.5 h-1.5 rounded-full bg-amber-500';
    text.textContent = 'Offline (Local Mode)';
  }
}

// Toast Notifications
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  const isSuccess = type === 'success';
  const isError = type === 'error';
  const isWarn = type === 'warn';

  let bgClass = 'bg-slate-900/95 dark:bg-slate-800/95 border-emerald-500/40 text-white';
  let iconClass = 'fa-circle-check text-emerald-400';

  if (isError) {
    bgClass = 'bg-rose-900/95 border-rose-500/40 text-white';
    iconClass = 'fa-triangle-exclamation text-rose-400';
  } else if (isWarn) {
    bgClass = 'bg-amber-900/95 border-amber-500/40 text-white';
    iconClass = 'fa-circle-exclamation text-amber-400';
  }

  toast.className = `${bgClass} backdrop-blur-md border px-4 py-3 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-3 transition-all duration-300 pointer-events-auto transform translate-y-3 opacity-0`;
  toast.innerHTML = `
    <div class="text-base"><i class="fa-solid ${iconClass}"></i></div>
    <div class="flex-1 leading-snug">${escapeHTML(message)}</div>
    <button onclick="this.parentElement.remove()" class="text-slate-400 hover:text-white text-sm ml-1">&times;</button>
  `;

  container.appendChild(toast);
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-3', 'opacity-0');
  });

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Client-Side Image Compression & Downscaling
// Prevents 413 Payload Too Large and LocalStorage Quota Exceeded crashes
async function compressImageFile(file, maxWidth = 1200, maxHeight = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      return resolve('');
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image data.'));
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return resolve(event.target.result); // Fallback to raw if canvas unavailable
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// Sanitize & Validate Phone Number
function isValidPhone(phone) {
  if (!phone || typeof phone !== 'string') return false;
  const digitsOnly = phone.replace(/[^0-9]/g, '');
  return digitsOnly.length >= 7 && digitsOnly.length <= 16;
}

// Initial Data Loading with API & LocalStorage Fallback
async function loadItems() {
  const cached = localStorage.getItem(STORAGE_KEY);
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Automatically sync updated real photos for seed items
        parsed.forEach(item => {
          if (item.id === 'LF-1003' && item.image && item.image.includes('photo-1587145820266')) {
            item.image = 'https://images.unsplash.com/photo-1516201580490-33550d32de5c?auto=format&fit=crop&w=800&q=80';
          }
          if (item.id === 'LF-1004' && item.image && item.image.includes('photo-1582139329536')) {
            item.image = 'https://images.unsplash.com/photo-1710006548781-eff5670376fa?auto=format&fit=crop&w=800&q=80';
          }
          if (item.id === 'LF-1005' && item.image && item.image.includes('photo-1544716278')) {
            item.image = 'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?auto=format&fit=crop&w=800&q=80';
          }
        });
        allItems = parsed;
        renderAll();
      }
    } catch (e) {
      console.warn('[Storage] Cached data was invalid.');
    }
  }

  try {
    const res = await fetchWithTimeout('/api/items');
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.items) && data.items.length > 0) {
        allItems = data.items;
        safeSaveItems(allItems);
        updateNetworkStatus(true);
      }
    } else {
      updateNetworkStatus(false);
    }
  } catch (err) {
    // Backend offline or running in standalone file mode
    console.info('[Network] Operating in offline/local storage mode.');
    updateNetworkStatus(false);
  }

  if (!allItems || allItems.length === 0) {
    allItems = [...fallbackSeedItems];
    safeSaveItems(allItems);
  }

  renderAll();
}

function syncStorage() {
  safeSaveItems(allItems);
  renderAll();
}

// Update Top KPI Counters and Filter Badges
function updateStats() {
  try {
    const lostCount = allItems.filter(i => i.type === 'lost' && i.status !== 'resolved').length;
    const foundCount = allItems.filter(i => i.type === 'found' && i.status !== 'resolved').length;
    const resolvedCount = allItems.filter(i => i.status === 'resolved').length;
    const claimsCount = allItems.reduce((sum, i) => sum + (Array.isArray(i.claims) ? i.claims.length : 0), 0);

    const statLost = document.getElementById('statLost');
    const statFound = document.getElementById('statFound');
    const statResolved = document.getElementById('statResolved');
    const statClaims = document.getElementById('statClaims');

    if (statLost) statLost.textContent = lostCount;
    if (statFound) statFound.textContent = foundCount;
    if (statResolved) statResolved.textContent = resolvedCount;
    if (statClaims) statClaims.textContent = claimsCount;

    // Dynamic Micro-Progress Meters & Recovery Rate
    const totalCount = allItems.length || 1;
    const lostPct = Math.round((lostCount / totalCount) * 100);
    const foundPct = Math.round((foundCount / totalCount) * 100);
    const resolvedPct = Math.round((resolvedCount / totalCount) * 100);

    const meterLost = document.getElementById('meterLost');
    const meterFound = document.getElementById('meterFound');
    const meterResolved = document.getElementById('meterResolved');
    const rateResolved = document.getElementById('rateResolved');
    const rateResolvedBadge = document.getElementById('rateResolvedBadge');

    if (meterLost) meterLost.style.width = `${Math.max(lostPct, 8)}%`;
    if (meterFound) meterFound.style.width = `${Math.max(foundPct, 8)}%`;
    if (meterResolved) meterResolved.style.width = `${Math.max(resolvedPct, 8)}%`;
    if (rateResolved) rateResolved.textContent = `${resolvedPct}% Rate`;
    if (rateResolvedBadge) rateResolvedBadge.textContent = `${resolvedCount}/${totalCount} Reunited`;

    // Filter Badge Counts
    const countAll = document.getElementById('count-all');
    const countLost = document.getElementById('count-lost');
    const countFound = document.getElementById('count-found');
    const countResolved = document.getElementById('count-resolved');

    if (countAll) countAll.textContent = `(${allItems.length})`;
    if (countLost) countLost.textContent = `(${lostCount})`;
    if (countFound) countFound.textContent = `(${foundCount})`;
    if (countResolved) countResolved.textContent = `(${resolvedCount})`;

    // Nav Claims Badge
    const navBadge = document.getElementById('navClaimsBadge');
    if (navBadge) {
      if (claimsCount > 0) {
        navBadge.textContent = claimsCount;
        navBadge.classList.remove('hidden');
      } else {
        navBadge.classList.add('hidden');
      }
    }
  } catch (err) {
    console.error('[Error in updateStats]', err);
  }
}

// Filter triggered from top interactive KPI telemetry cards
function filterFromKpi(type) {
  switchView('feed');
  setTypeFilter(type);
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

// Filter Navigation & Tabs
function setTypeFilter(type) {
  currentTypeFilter = type;
  ['all', 'lost', 'found', 'resolved'].forEach(t => {
    const btn = document.getElementById('tab-' + t);
    if (!btn) return;
    if (t === type) {
      btn.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm transition whitespace-nowrap flex items-center gap-1.5';
    } else {
      btn.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition whitespace-nowrap flex items-center gap-1.5';
    }
  });
  applyFilters();
}

function handleSearchInput() {
  const val = (document.getElementById('searchInput')?.value || '').trim();
  const clearBtn = document.getElementById('clearSearchBtn');
  if (clearBtn) {
    clearBtn.classList.toggle('hidden', val.length === 0);
  }
  applyFilters();
}

function clearSearch() {
  const input = document.getElementById('searchInput');
  if (input) {
    input.value = '';
    input.focus();
  }
  const clearBtn = document.getElementById('clearSearchBtn');
  if (clearBtn) clearBtn.classList.add('hidden');
  applyFilters();
}

function resetAllFilters() {
  const searchInput = document.getElementById('searchInput');
  if (searchInput) searchInput.value = '';
  const clearBtn = document.getElementById('clearSearchBtn');
  if (clearBtn) clearBtn.classList.add('hidden');

  const catFilter = document.getElementById('categoryFilter');
  if (catFilter) catFilter.value = 'all';

  const sortFilter = document.getElementById('sortFilter');
  if (sortFilter) sortFilter.value = 'newest';

  setTypeFilter('all');
}

// Switch between Grid View and Compact List View
function setLayoutMode(mode) {
  currentLayoutMode = mode;
  const gridBtn = document.getElementById('layoutGridBtn');
  const listBtn = document.getElementById('layoutListBtn');
  const gridContainer = document.getElementById('itemsGrid');
  const listContainer = document.getElementById('itemsListContainer');

  if (!gridBtn || !listBtn || !gridContainer || !listContainer) return;

  if (mode === 'grid') {
    gridBtn.className = 'w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm transition';
    listBtn.className = 'w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
    gridContainer.classList.remove('hidden');
    listContainer.classList.add('hidden');
  } else {
    listBtn.className = 'w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm transition';
    gridBtn.className = 'w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
    gridContainer.classList.add('hidden');
    listContainer.classList.remove('hidden');
  }
  applyFilters();
}

// Filtering & Sorting Logic
function applyFilters() {
  try {
    const query = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
    const category = document.getElementById('categoryFilter')?.value || 'all';
    const sort = document.getElementById('sortFilter')?.value || 'newest';

    const hasActiveFilters = query.length > 0 || category !== 'all' || currentTypeFilter !== 'all' || sort !== 'newest';
    const resetBtn = document.getElementById('resetFiltersBtn');
    if (resetBtn) resetBtn.classList.toggle('hidden', !hasActiveFilters);

    let filtered = allItems.filter(item => {
      const matchesType =
        currentTypeFilter === 'all' ? true :
        currentTypeFilter === 'resolved' ? item.status === 'resolved' :
        (item.type === currentTypeFilter && item.status !== 'resolved');

      const matchesCategory = category === 'all' || item.category === category;
      const matchesQuery =
        query === '' ||
        (item.title && item.title.toLowerCase().includes(query)) ||
        (item.location && item.location.toLowerCase().includes(query)) ||
        (item.description && item.description.toLowerCase().includes(query)) ||
        (item.id && item.id.toLowerCase().includes(query)) ||
        (item.reporterName && item.reporterName.toLowerCase().includes(query));

      return matchesType && matchesCategory && matchesQuery;
    });

    if (sort === 'urgent') {
      filtered.sort((a, b) => Number(b.urgent || 0) - Number(a.urgent || 0));
    } else if (sort === 'reward') {
      filtered.sort((a, b) => (b.reward ? 1 : 0) - (a.reward ? 1 : 0));
    } else {
      filtered.sort((a, b) => new Date(b.createdAt || b.date || 0) - new Date(a.createdAt || a.date || 0));
    }

    const grid = document.getElementById('itemsGrid');
    const list = document.getElementById('itemsListContainer');
    const empty = document.getElementById('emptyState');

    if (!grid || !list || !empty) return;

    if (filtered.length === 0) {
      grid.innerHTML = '';
      list.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    grid.innerHTML = filtered.map(item => renderGridCard(item)).join('');
    list.innerHTML = filtered.map(item => renderListRow(item)).join('');
  } catch (err) {
    console.error('[Error in applyFilters]', err);
  }
}

// Generate Aesthetic Grid Card HTML (With XSS Sanitization)
function renderGridCard(item) {
  const isResolved = item.status === 'resolved';
  const isLost = item.type === 'lost';
  const badgeClass = isResolved
    ? 'bg-amber-500/90 text-white'
    : isLost
    ? 'bg-rose-600/90 text-white'
    : 'bg-emerald-600/90 text-white';

  const typeLabel = isResolved ? 'Returned' : isLost ? 'Lost Item' : 'Found Item';
  const categoryIcon = getCategoryIcon(item.category);

  const safeTitle = escapeHTML(item.title);
  const safeLocation = escapeHTML(item.location);
  const safeDate = escapeHTML(item.date);
  const safeDesc = escapeHTML(item.description);
  const safeReporter = escapeHTML(item.reporterName);
  const safePhone = escapeHTML(item.reporterPhone);
  const safeId = escapeHTML(item.id);
  const safeCategory = escapeHTML(item.category);
  const safeReward = escapeHTML(item.reward);

  return `
    <div class="card-hover group bg-white/90 dark:bg-slate-900/90 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden shadow-sm flex flex-col justify-between backdrop-blur-md">
      
      <!-- Card Image Thumbnail with Badges -->
      <div class="relative h-52 bg-slate-100 dark:bg-slate-800 overflow-hidden cursor-pointer" onclick="openDetailsModal('${safeId}')">
        ${item.image ? `
          <img src="${item.image}" alt="${safeTitle}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out" loading="lazy" />
        ` : `
          <div class="w-full h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-700 text-3xl">
            <i class="fa-solid ${categoryIcon} text-4xl mb-1"></i>
            <span class="text-[11px] font-semibold text-slate-400">No Image Attached</span>
          </div>
        `}

        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-black/20 pointer-events-none"></div>

        <!-- Top Badges Floating -->
        <div class="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${badgeClass} shadow-md backdrop-blur-md flex items-center gap-1">
            <span class="w-1.5 h-1.5 rounded-full bg-white"></span>
            ${typeLabel}
          </span>
          <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-900/80 text-white backdrop-blur-md border border-white/10 flex items-center gap-1">
            <i class="fa-solid ${categoryIcon}"></i> ${safeCategory}
          </span>
          ${item.urgent && !isResolved ? `
            <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-400 text-slate-950 shadow-md animate-soft-pulse flex items-center gap-1">
              <i class="fa-solid fa-fire"></i> Urgent
            </span>
          ` : ''}
        </div>

        <!-- ID Chip & Reward Badge -->
        <div class="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white z-10">
          <span class="bg-slate-900/80 text-slate-200 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md backdrop-blur-md border border-white/10">
            #${safeId}
          </span>
          ${item.reward ? `
            <span class="text-[11px] font-extrabold bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 px-2 py-0.5 rounded-md shadow-md">
              🎁 ${safeReward} Reward
            </span>
          ` : ''}
        </div>
      </div>

      <!-- Card Body Content -->
      <div class="p-5 flex-1 flex flex-col justify-between">
        <div class="cursor-pointer" onclick="openDetailsModal('${safeId}')">
          <h3 class="font-extrabold text-slate-900 dark:text-white text-base leading-snug line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            ${safeTitle}
          </h3>

          <div class="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400 my-2.5">
            <span class="flex items-center gap-1 truncate max-w-[200px]" title="${safeLocation}">
              <i class="fa-solid fa-location-dot text-indigo-500 shrink-0"></i> ${safeLocation}
            </span>
            <span class="flex items-center gap-1 shrink-0">
              <i class="fa-regular fa-calendar text-indigo-500"></i> ${safeDate}
            </span>
          </div>

          <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 mb-4 font-normal">
            ${safeDesc}
          </p>
        </div>

        <!-- Footer Actions Bar -->
        <div class="pt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div class="flex items-center justify-between text-xs">
            <div class="flex items-center gap-2">
              <div class="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 font-bold text-[10px] flex items-center justify-center">
                ${safeReporter.charAt(0).toUpperCase()}
              </div>
              <span class="font-bold text-slate-700 dark:text-slate-200 text-xs">${safeReporter}</span>
            </div>

            <button onclick="copyPhone('${safePhone}')" title="Click to copy phone" class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950 text-slate-700 dark:text-slate-200 font-semibold text-xs transition flex items-center gap-1.5">
              <i class="fa-solid fa-phone text-emerald-500 text-[10px]"></i>
              <span>${safePhone}</span>
            </button>
          </div>

          <div class="flex items-center gap-2">
            <button onclick="openDetailsModal('${safeId}')" class="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs transition" title="View Full Details">
              <i class="fa-regular fa-eye"></i> Details
            </button>

            ${!isResolved ? `
              <button onclick="openClaimModal('${safeId}')" class="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-sm shadow-indigo-600/20 btn-press">
                <i class="fa-solid fa-hand-holding-heart"></i>
                <span>${isLost ? 'I Found This' : 'Claim Ownership'}</span>
              </button>
            ` : `
              <div class="flex-1 py-2 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-bold text-xs text-center border border-emerald-200/50 dark:border-emerald-800/50">
                <i class="fa-solid fa-check-double mr-1 text-emerald-500"></i> Case Reunited
              </div>
            `}

            <button onclick="toggleItemStatus('${safeId}')" title="${isResolved ? 'Mark as Open' : 'Mark as Reunited'}" class="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs transition">
              <i class="fa-solid ${isResolved ? 'fa-rotate-left text-amber-500' : 'fa-check text-emerald-500'}"></i>
            </button>
          </div>
        </div>

      </div>
    </div>
  `;
}

// Generate Compact List View Row HTML (With XSS Sanitization)
function renderListRow(item) {
  const isResolved = item.status === 'resolved';
  const isLost = item.type === 'lost';
  const categoryIcon = getCategoryIcon(item.category);

  const safeTitle = escapeHTML(item.title);
  const safeLocation = escapeHTML(item.location);
  const safeDate = escapeHTML(item.date);
  const safeReporter = escapeHTML(item.reporterName);
  const safeId = escapeHTML(item.id);
  const safeCategory = escapeHTML(item.category);

  return `
    <div class="bg-white/90 dark:bg-slate-900/90 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-indigo-500/40 transition">
      
      <div class="flex items-center gap-3.5 flex-1 min-w-0">
        <div class="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 cursor-pointer" onclick="openDetailsModal('${safeId}')">
          ${item.image ? `<img src="${item.image}" alt="${safeTitle}" class="w-full h-full object-cover" loading="lazy" />` : `
            <div class="w-full h-full flex items-center justify-center text-slate-400 text-base">
              <i class="fa-solid ${categoryIcon}"></i>
            </div>
          `}
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2 mb-1">
            <span class="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400">#${safeId}</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isResolved ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' : isLost ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'}">
              ${isResolved ? 'Returned' : isLost ? 'Lost' : 'Found'}
            </span>
            <span class="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
              <i class="fa-solid ${categoryIcon}"></i> ${safeCategory}
            </span>
            ${item.urgent && !isResolved ? `<span class="text-[10px] font-bold text-rose-600 dark:text-rose-400"><i class="fa-solid fa-fire mr-1"></i>Urgent</span>` : ''}
          </div>

          <h4 class="text-sm font-bold text-slate-900 dark:text-white truncate cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400" onclick="openDetailsModal('${safeId}')">
            ${safeTitle}
          </h4>

          <div class="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-400 mt-1">
            <span><i class="fa-solid fa-location-dot text-indigo-500 mr-1"></i>${safeLocation}</span>
            <span><i class="fa-regular fa-calendar text-indigo-500 mr-1"></i>${safeDate}</span>
            <span><i class="fa-regular fa-user text-indigo-500 mr-1"></i>${safeReporter}</span>
          </div>
        </div>
      </div>

      <!-- Row Actions -->
      <div class="flex items-center gap-2 shrink-0 justify-end pt-2 sm:pt-0 border-t sm:border-0 border-slate-100 dark:border-slate-800">
        <button onclick="openDetailsModal('${safeId}')" class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition">
          View
        </button>

        ${!isResolved ? `
          <button onclick="openClaimModal('${safeId}')" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition flex items-center gap-1.5 shadow-sm">
            <i class="fa-solid fa-hand-holding-heart"></i>
            <span>${isLost ? 'Found This' : 'Claim'}</span>
          </button>
        ` : `
          <span class="px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
            Reunited
          </span>
        `}

        <button onclick="toggleItemStatus('${safeId}')" title="Toggle status" class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900 text-xs">
          <i class="fa-solid ${isResolved ? 'fa-rotate-left' : 'fa-check'}"></i>
        </button>
      </div>

    </div>
  `;
}

// Open Item Details Modal
function openDetailsModal(itemId) {
  const item = allItems.find(i => i.id === itemId);
  if (!item) return;

  currentDetailItemId = itemId;
  const isResolved = item.status === 'resolved';
  const isLost = item.type === 'lost';

  const modal = document.getElementById('detailsModal');
  const img = document.getElementById('detailModalImage');
  const fallback = document.getElementById('detailModalImageFallback');

  if (item.image) {
    img.src = item.image;
    img.classList.remove('hidden');
    fallback.classList.add('hidden');
  } else {
    img.classList.add('hidden');
    fallback.classList.remove('hidden');
  }

  // Type Badge
  const typeBadge = document.getElementById('detailModalTypeBadge');
  typeBadge.textContent = isResolved ? 'Reunited' : isLost ? 'Lost Item' : 'Found Item';
  typeBadge.className = `px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider text-white shadow-sm ${isResolved ? 'bg-amber-500' : isLost ? 'bg-rose-600' : 'bg-emerald-600'}`;

  // Category Badge
  const categoryBadge = document.getElementById('detailModalCategoryBadge');
  categoryBadge.innerHTML = `<i class="fa-solid ${getCategoryIcon(item.category)} mr-1"></i> ${escapeHTML(item.category)}`;

  // Urgent Badge
  const urgentBadge = document.getElementById('detailModalUrgentBadge');
  if (urgentBadge) {
    urgentBadge.classList.toggle('hidden', !item.urgent || isResolved);
  }

  // Text details with safe text assignment
  document.getElementById('detailModalId').textContent = `#${item.id}`;
  document.getElementById('detailModalTitle').textContent = item.title;
  document.getElementById('detailModalLocation').textContent = item.location;
  document.getElementById('detailModalDate').textContent = item.date;
  document.getElementById('detailModalDesc').textContent = item.description;

  // Reward Container
  const rewardContainer = document.getElementById('detailModalRewardContainer');
  if (item.reward) {
    rewardContainer.innerHTML = `
      <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-extrabold shrink-0">
        <i class="fa-solid fa-gift"></i> ${escapeHTML(item.reward)} Reward
      </div>
    `;
  } else {
    rewardContainer.innerHTML = '';
  }

  // Reporter Info
  document.getElementById('detailModalReporterName').textContent = item.reporterName;
  document.getElementById('detailModalPhoneText').textContent = item.reporterPhone;

  const callBtn = document.getElementById('detailModalCallBtn');
  callBtn.onclick = () => window.open(`tel:${encodeURIComponent(item.reporterPhone)}`);

  const copyBtn = document.getElementById('detailModalCopyBtn');
  copyBtn.onclick = () => copyPhone(item.reporterPhone);

  // Toggle Status Button
  const toggleBtn = document.getElementById('detailModalToggleResolvedBtn');
  const toggleText = document.getElementById('detailModalToggleResolvedText');
  toggleText.textContent = isResolved ? 'Reopen Case' : 'Mark as Reunited';
  toggleBtn.onclick = () => {
    toggleItemStatus(item.id);
    openDetailsModal(item.id);
  };

  // Share Button
  const shareBtn = document.getElementById('detailModalShareBtn');
  shareBtn.onclick = () => {
    const text = `FindIt Hub: Check report #${item.id} - ${item.title} (${item.location})`;
    navigator.clipboard.writeText(text);
    showToast('Report reference copied to clipboard!');
  };

  // Claim Button inside Modal
  const claimBtn = document.getElementById('detailModalClaimBtn');
  const claimBtnText = document.getElementById('detailModalClaimBtnText');
  if (isResolved) {
    claimBtn.classList.add('hidden');
  } else {
    claimBtn.classList.remove('hidden');
    claimBtnText.textContent = isLost ? 'I Have Found This Item' : 'Submit Ownership Claim';
    claimBtn.onclick = () => {
      closeDetailsModal();
      openClaimModal(item.id);
    };
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeDetailsModal() {
  const modal = document.getElementById('detailsModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  currentDetailItemId = null;
}

// Verification & Claims Tab Rendering
function renderClaimsView() {
  const container = document.getElementById('claimsListContainer');
  if (!container) return;

  const itemsWithClaims = allItems.filter(i => Array.isArray(i.claims) && i.claims.length > 0);

  if (itemsWithClaims.length === 0) {
    container.innerHTML = `
      <div class="text-center py-16 text-slate-400 text-xs sm:text-sm">
        <div class="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-3 text-slate-400 text-lg">
          <i class="fa-solid fa-shield-halved"></i>
        </div>
        <p class="font-bold text-slate-700 dark:text-slate-300">No ownership claims submitted yet.</p>
        <p class="text-slate-400 text-xs mt-1">When users submit verification proof on reported items, their leads will appear here for review.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = itemsWithClaims.map(item => `
    <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-700 pb-3">
        <div>
          <span class="text-xs font-mono text-indigo-500 font-bold">#${escapeHTML(item.id)}</span>
          <h4 class="font-extrabold text-slate-900 dark:text-white text-sm inline-block ml-2">${escapeHTML(item.title)}</h4>
          <span class="text-xs text-slate-400 ml-2">(${escapeHTML(item.location)})</span>
        </div>
        <span class="text-xs font-bold px-2.5 py-1 rounded-full ${item.status === 'resolved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'}">
          Status: ${escapeHTML(item.status.toUpperCase())}
        </span>
      </div>

      <div class="space-y-2.5">
        ${item.claims.map(c => `
          <div class="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div class="space-y-1">
              <div class="font-bold text-slate-800 dark:text-slate-100 text-sm">
                ${escapeHTML(c.claimantName)} 
                <span class="text-slate-400 font-normal ml-2">
                  <i class="fa-solid fa-phone text-emerald-500 mr-1"></i>${escapeHTML(c.claimantPhone)}
                </span>
              </div>
              <p class="text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong class="text-slate-700 dark:text-slate-200">Ownership Proof:</strong> ${escapeHTML(c.proofMessage)}
              </p>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <span class="text-[11px] text-slate-400">${escapeHTML(c.date)}</span>
              ${item.status !== 'resolved' ? `
                <button onclick="toggleItemStatus('${escapeHTML(item.id)}')" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition shadow-sm">
                  <i class="fa-solid fa-check mr-1"></i> Approve & Resolve
                </button>
              ` : `
                <span class="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold">
                  Verified
                </span>
              `}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}

// Admin Table Rendering (With XSS Sanitization)
function renderAdminTable() {
  const tbody = document.getElementById('adminTableBody');
  if (!tbody) return;

  const filterQuery = (document.getElementById('adminSearchInput')?.value || '').toLowerCase().trim();

  const filtered = allItems.filter(item => {
    if (!filterQuery) return true;
    return (
      (item.id && item.id.toLowerCase().includes(filterQuery)) ||
      (item.title && item.title.toLowerCase().includes(filterQuery)) ||
      (item.reporterName && item.reporterName.toLowerCase().includes(filterQuery)) ||
      (item.category && item.category.toLowerCase().includes(filterQuery)) ||
      (item.location && item.location.toLowerCase().includes(filterQuery))
    );
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="py-8 text-center text-slate-400 text-xs">
          No listings match your search criteria.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(item => `
    <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
      <td class="py-3 px-4 font-mono font-bold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">#${escapeHTML(item.id)}</td>
      <td class="py-3 px-4">
        <div class="font-bold text-slate-900 dark:text-white">${escapeHTML(item.title)}</div>
        <div class="text-[11px] text-slate-400">${escapeHTML(item.location)} • ${escapeHTML(item.date)}</div>
      </td>
      <td class="py-3 px-4">
        <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${item.type === 'lost' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'}">
          ${escapeHTML(item.type)}
        </span>
      </td>
      <td class="py-3 px-4 whitespace-nowrap">${escapeHTML(item.category)}</td>
      <td class="py-3 px-4">
        <div class="font-semibold text-slate-800 dark:text-slate-200">${escapeHTML(item.reporterName)}</div>
        <div class="text-[11px] text-slate-400">${escapeHTML(item.reporterPhone)}</div>
      </td>
      <td class="py-3 px-4">
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${item.status === 'resolved' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'}">
          ${escapeHTML(item.status)}
        </span>
      </td>
      <td class="py-3 px-4 text-right space-x-1 whitespace-nowrap">
        <button onclick="toggleItemStatus('${escapeHTML(item.id)}')" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-700 dark:text-slate-300 text-xs font-semibold transition">
          ${item.status === 'resolved' ? 'Reopen' : 'Resolve'}
        </button>
        <button onclick="openDeleteModal('${escapeHTML(item.id)}')" class="px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white text-xs font-semibold transition">
          Delete
        </button>
      </td>
    </tr>
  `).join('');
}

// Master Render Trigger
function renderAll() {
  updateStats();
  applyFilters();
  renderClaimsView();
  renderAdminTable();
}

// Tab View Switcher (Feed, Claims, Admin)
function switchView(viewName) {
  ['feed', 'claims', 'admin'].forEach(v => {
    const el = document.getElementById('view-' + v);
    if (el) el.classList.toggle('hidden', v !== viewName);

    const navBtn = document.getElementById('nav-' + v);
    if (navBtn) {
      if (v === viewName) {
        navBtn.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm transition flex items-center gap-2';
      } else {
        navBtn.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition flex items-center gap-2';
      }
    }

    const mNavBtn = document.getElementById('mobile-nav-' + v);
    if (mNavBtn) {
      if (v === viewName) {
        mNavBtn.className = 'text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1.5 px-3 py-1 rounded-lg';
      } else {
        mNavBtn.className = 'text-slate-600 dark:text-slate-400 flex items-center gap-1.5 px-3 py-1 rounded-lg';
      }
    }
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Image Preview Handling in Report Modal (with Auto Compression)
let pendingCompressedImageData = '';

async function handleImagePreview(e) {
  const file = e.target.files && e.target.files[0];
  const container = document.getElementById('imagePreviewContainer');
  const img = document.getElementById('imagePreviewImg');

  if (file) {
    try {
      pendingCompressedImageData = await compressImageFile(file, 1200, 1200, 0.82);
      img.src = pendingCompressedImageData;
      container.classList.remove('hidden');
    } catch (err) {
      showToast('Could not process this image format. Please try another.', 'warn');
      removeImagePreview();
    }
  } else {
    removeImagePreview();
  }
}

function removeImagePreview() {
  const input = document.getElementById('itemImageFile');
  if (input) input.value = '';
  const container = document.getElementById('imagePreviewContainer');
  if (container) container.classList.add('hidden');
  const img = document.getElementById('imagePreviewImg');
  if (img) img.src = '';
  pendingCompressedImageData = '';
}

// Report Modal Handling
function openReportModal(defaultType = 'lost') {
  const typeSelect = document.getElementById('itemType');
  if (typeSelect) typeSelect.value = defaultType;

  const dateInput = document.getElementById('itemDate');
  if (dateInput) dateInput.valueAsDate = new Date();

  removeImagePreview();

  const titleEl = document.getElementById('reportModalTitle');
  if (titleEl) {
    titleEl.textContent = defaultType === 'lost' ? 'Report Lost Belonging' : 'Submit Found Item Listing';
  }

  // Pre-fill reporter information if user is signed in
  if (currentUser) {
    const repName = document.getElementById('itemReporter');
    if (repName && !repName.value) repName.value = currentUser.name;
    const repPhone = document.getElementById('itemPhone');
    if (repPhone && !repPhone.value) repPhone.value = currentUser.phone;
  }

  const modal = document.getElementById('reportModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeReportModal() {
  const modal = document.getElementById('reportModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.getElementById('reportForm').reset();
  removeImagePreview();
}

async function handleReportSubmit(e) {
  e.preventDefault();

  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalBtnHTML = submitBtn ? submitBtn.innerHTML : 'Publish Report';

  const type = document.getElementById('itemType').value;
  const category = document.getElementById('itemCategory').value;
  const title = document.getElementById('itemTitle').value.trim();
  const location = document.getElementById('itemLocation').value.trim();
  const date = document.getElementById('itemDate').value;
  const description = document.getElementById('itemDesc').value.trim();
  const reporterName = document.getElementById('itemReporter').value.trim();
  const reporterPhone = document.getElementById('itemPhone').value.trim();
  const reward = document.getElementById('itemReward').value.trim();
  const urgent = document.getElementById('itemUrgent').checked;

  // Validation
  if (!title || !location || !reporterName || !reporterPhone) {
    showToast('Please fill out all required fields marked with *', 'warn');
    return;
  }

  if (!isValidPhone(reporterPhone)) {
    showToast('Please enter a valid phone number with at least 7 digits', 'warn');
    return;
  }

  // Prevent double clicks
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1.5"></i> Publishing...';
  }

  const payload = {
    id: 'LF-' + Date.now().toString().slice(-4) + Math.floor(Math.random() * 90 + 10),
    type,
    category,
    title,
    location,
    date: date || new Date().toISOString().split('T')[0],
    description,
    reporterName,
    reporterPhone,
    reward,
    urgent,
    status: 'open',
    verified: true,
    image: pendingCompressedImageData || '',
    createdAt: new Date().toISOString(),
    claims: []
  };

  try {
    const res = await fetchWithTimeout('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.item) {
        payload.id = data.item.id; // Use canonical server ID if provided
      }
      showToast(`Report for "${title}" published live!`, 'success');
      updateNetworkStatus(true);
    } else {
      showToast(`Saved locally (Offline Mode). Changes preserved in your browser.`, 'warn');
      updateNetworkStatus(false);
    }
  } catch (err) {
    // Graceful offline fallback
    showToast(`Saved locally (Offline Mode). Changes preserved in your browser.`, 'warn');
    updateNetworkStatus(false);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHTML;
    }
  }

  allItems.unshift(payload);
  syncStorage();
  closeReportModal();
}

// Claim Modal Handling
function openClaimModal(itemId) {
  const item = allItems.find(i => i.id === itemId);
  if (!item) return;

  document.getElementById('claimItemId').value = itemId;
  document.getElementById('claimModalItemTitle').textContent = `Target: #${item.id} — ${item.title}`;

  // Pre-fill claimant details if user is signed in
  if (currentUser) {
    const clName = document.getElementById('claimantName');
    if (clName && !clName.value) clName.value = currentUser.name;
    const clPhone = document.getElementById('claimantPhone');
    if (clPhone && !clPhone.value) clPhone.value = currentUser.phone;
  }

  const modal = document.getElementById('claimModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeClaimModal() {
  const modal = document.getElementById('claimModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.getElementById('claimForm').reset();
}

async function handleClaimSubmit(e) {
  e.preventDefault();

  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalBtnHTML = submitBtn ? submitBtn.innerHTML : 'Submit Claim';

  const itemId = document.getElementById('claimItemId').value;
  const claimantName = document.getElementById('claimantName').value.trim();
  const claimantPhone = document.getElementById('claimantPhone').value.trim();
  const proofMessage = document.getElementById('claimProof').value.trim();

  if (!claimantName || !claimantPhone || !proofMessage) {
    showToast('Please provide your name, phone, and verification proof.', 'warn');
    return;
  }

  if (!isValidPhone(claimantPhone)) {
    showToast('Please enter a valid phone number with at least 7 digits.', 'warn');
    return;
  }

  const item = allItems.find(i => i.id === itemId);
  if (!item) {
    showToast('Target item not found in system.', 'error');
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1.5"></i> Submitting...';
  }

  const newClaim = {
    id: 'CLM-' + Date.now(),
    claimantName,
    claimantPhone,
    proofMessage,
    status: 'pending',
    date: new Date().toISOString().split('T')[0]
  };

  try {
    const res = await fetchWithTimeout(`/api/items/${itemId}/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newClaim)
    });

    if (res.ok) {
      showToast('Ownership verification submitted successfully! Check the Claims tab.', 'success');
      updateNetworkStatus(true);
    } else {
      showToast('Claim recorded locally. Backend sync pending.', 'warn');
      updateNetworkStatus(false);
    }
  } catch (err) {
    showToast('Claim recorded locally (Offline Mode).', 'warn');
    updateNetworkStatus(false);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHTML;
    }
  }

  item.claims = item.claims || [];
  item.claims.push(newClaim);
  syncStorage();
  closeClaimModal();
}

// Toggle Resolved/Open Status
async function toggleItemStatus(id) {
  const item = allItems.find(i => i.id === id);
  if (!item) return;
  const nextStatus = item.status === 'resolved' ? 'open' : 'resolved';
  item.status = nextStatus;

  try {
    const res = await fetchWithTimeout(`/api/items/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus })
    });
    if (res.ok) {
      updateNetworkStatus(true);
    }
  } catch (err) {
    updateNetworkStatus(false);
  }

  syncStorage();
  const statusLabel = nextStatus === 'resolved' ? 'REUNITED' : 'OPEN';
  showToast(`Item #${id} is now marked as ${statusLabel}`);
}

// Confirm Delete Modal Handling
function openDeleteModal(id) {
  itemToDeleteId = id;
  const modal = document.getElementById('confirmDeleteModal');
  document.getElementById('confirmDeleteBtn').onclick = () => confirmDeleteItem();
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeDeleteModal() {
  const modal = document.getElementById('confirmDeleteModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  itemToDeleteId = null;
}

async function confirmDeleteItem() {
  if (!itemToDeleteId) return;
  const id = itemToDeleteId;
  allItems = allItems.filter(i => i.id !== id);

  try {
    const res = await fetchWithTimeout(`/api/items/${id}`, { method: 'DELETE' });
    if (res.ok) updateNetworkStatus(true);
  } catch (err) {
    updateNetworkStatus(false);
  }

  closeDeleteModal();
  syncStorage();
  showToast(`Item #${id} has been permanently deleted`, 'error');
}

// Clipboard Copy Helper
function copyPhone(phone) {
  if (!phone) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(phone)
      .then(() => showToast(`Contact number copied: ${phone}`))
      .catch(() => showToast(`Phone: ${phone}`));
  } else {
    showToast(`Phone: ${phone}`);
  }
}

// Data Export Helpers
function exportDataJSON() {
  try {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(allItems, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", `findit_hub_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
    showToast('Database JSON backup downloaded!');
  } catch (err) {
    showToast('Failed to export JSON file.', 'error');
  }
}

function exportDataCSV() {
  try {
    if (!allItems || allItems.length === 0) {
      showToast('No items available to export', 'error');
      return;
    }

    const headers = ['ID', 'Type', 'Title', 'Category', 'Location', 'Date', 'Status', 'Reward', 'Urgent', 'ReporterName', 'ReporterPhone'];
    const rows = allItems.map(i => [
      `"${i.id || ''}"`,
      `"${i.type || ''}"`,
      `"${(i.title || '').replace(/"/g, '""')}"`,
      `"${i.category || ''}"`,
      `"${(i.location || '').replace(/"/g, '""')}"`,
      `"${i.date || ''}"`,
      `"${i.status || ''}"`,
      `"${i.reward || ''}"`,
      `"${Boolean(i.urgent)}"`,
      `"${(i.reporterName || '').replace(/"/g, '""')}"`,
      `"${i.reporterPhone || ''}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", encodeURI(csvContent));
    dlAnchor.setAttribute("download", `findit_hub_items_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
    showToast('Spreadsheet CSV exported successfully!');
  } catch (err) {
    showToast('Failed to export CSV file.', 'error');
  }
}

async function confirmResetDemoData() {
  if (confirm('Restore the default clean sample database? Your custom local changes will be replaced with initial entries.')) {
    try {
      await fetchWithTimeout('/api/reset', { method: 'POST' });
    } catch (err) {}

    localStorage.removeItem(STORAGE_KEY);
    allItems = JSON.parse(JSON.stringify(fallbackSeedItems));
    syncStorage();
    showToast('Default sample community records restored!');
  }
}

// ==========================================
// Authentication System (Login, Sign-Up & Me)
// ==========================================

async function checkAuthSession() {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  const cachedUser = localStorage.getItem(AUTH_USER_KEY);
  if (cachedUser) {
    try {
      currentUser = JSON.parse(cachedUser);
      updateAuthUI();
    } catch (e) {}
  }

  if (token) {
    try {
      const res = await fetchWithTimeout('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          currentUser = data.user;
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
          updateAuthUI();
        }
      } else if (res.status === 401) {
        handleLogout(false);
      }
    } catch (err) {
      // Offline mode: retain cached session safely
    }
  }
}

function updateAuthUI() {
  const loginBtn = document.getElementById('authLoginBtn');
  const userMenu = document.getElementById('authUserMenuContainer');
  const userAvatar = document.getElementById('authUserAvatar');
  const userName = document.getElementById('authUserName');
  const dropFullName = document.getElementById('dropdownUserFullName');
  const dropEmail = document.getElementById('dropdownUserEmail');
  const dropRole = document.getElementById('dropdownUserRole');

  if (currentUser) {
    if (loginBtn) loginBtn.classList.add('hidden');
    if (userMenu) userMenu.classList.remove('hidden');
    if (userAvatar) userAvatar.textContent = (currentUser.name || 'U').charAt(0).toUpperCase();
    if (userName) userName.textContent = currentUser.name.split(' ')[0] || 'User';
    if (dropFullName) dropFullName.textContent = currentUser.name;
    if (dropEmail) dropEmail.textContent = currentUser.email || currentUser.phone;
    if (dropRole) {
      dropRole.textContent = currentUser.role === 'admin' ? 'System Admin' : 'Verified Member';
      dropRole.className = currentUser.role === 'admin' 
        ? 'inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300' 
        : 'inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400';
    }
  } else {
    if (loginBtn) loginBtn.classList.remove('hidden');
    if (userMenu) userMenu.classList.add('hidden');
  }
}

function openAuthModal(tab = 'login') {
  setAuthTab(tab);
  const modal = document.getElementById('authModal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeAuthModal() {
  const modal = document.getElementById('authModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  const loginForm = document.getElementById('loginForm');
  const regForm = document.getElementById('registerForm');
  if (loginForm) loginForm.reset();
  if (regForm) regForm.reset();
}

function setAuthTab(tab) {
  const tabLogin = document.getElementById('authTabLogin');
  const tabRegister = document.getElementById('authTabRegister');
  const formLogin = document.getElementById('loginForm');
  const formRegister = document.getElementById('registerForm');
  const heading = document.getElementById('authModalHeading');

  if (tab === 'login') {
    if (tabLogin) tabLogin.className = 'flex-1 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm transition';
    if (tabRegister) tabRegister.className = 'flex-1 py-1.5 rounded-lg text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
    if (formLogin) formLogin.classList.remove('hidden');
    if (formRegister) formRegister.classList.add('hidden');
    if (heading) heading.textContent = 'Sign In to Your Account';
  } else {
    if (tabRegister) tabRegister.className = 'flex-1 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm transition';
    if (tabLogin) tabLogin.className = 'flex-1 py-1.5 rounded-lg text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
    if (formRegister) formRegister.classList.remove('hidden');
    if (formLogin) formLogin.classList.add('hidden');
    if (heading) heading.textContent = 'Create New Account';
  }
}

function togglePasswordVisibility(inputId, iconId) {
  const input = document.getElementById(inputId);
  const icon = document.getElementById(iconId);
  if (!input || !icon) return;
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fa-regular fa-eye-slash';
  } else {
    input.type = 'password';
    icon.className = 'fa-regular fa-eye';
  }
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const identifier = document.getElementById('loginIdentifier').value.trim();
  const password = document.getElementById('loginPassword').value;
  const submitBtn = document.getElementById('loginSubmitBtn');
  const origText = submitBtn.textContent;

  if (!identifier || !password) {
    showToast('Please provide your email/phone and password.', 'warn');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1.5"></i> Signing in...';

  try {
    const res = await fetchWithTimeout('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });
    const data = await res.json();
    if (res.ok && data.success) {
      currentUser = data.user;
      localStorage.setItem(AUTH_TOKEN_KEY, data.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
      updateAuthUI();
      closeAuthModal();
      showToast(data.message || `Welcome back, ${currentUser.name}!`, 'success');
    } else {
      showToast(data.message || 'Invalid credentials.', 'error');
    }
  } catch (err) {
    // Offline demo fallback
    if (identifier === 'user@campus.edu' || identifier === '+8801964581171') {
      currentUser = { id: 'USR-1001', name: 'Tanvir Ahmed', email: 'user@campus.edu', phone: '+8801964581171', role: 'user' };
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
      updateAuthUI();
      closeAuthModal();
      showToast('Signed in as Demo User (Offline Mode)', 'success');
    } else {
      showToast('Unable to connect to the authentication service.', 'error');
    }
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = origText;
  }
}

async function handleRegisterSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const phone = document.getElementById('regPhone').value.trim();
  const password = document.getElementById('regPassword').value;
  const confirmPassword = document.getElementById('regConfirmPassword').value;
  const submitBtn = document.getElementById('regSubmitBtn');
  const origText = submitBtn.textContent;

  if (!name || !email || !phone || !password) {
    showToast('Please fill out all registration fields.', 'warn');
    return;
  }

  if (!isValidPhone(phone)) {
    showToast('Please provide a valid phone number with at least 7 digits.', 'warn');
    return;
  }

  if (password.length < 6) {
    showToast('Password must be at least 6 characters.', 'warn');
    return;
  }

  if (password !== confirmPassword) {
    showToast('Passwords do not match.', 'error');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1.5"></i> Registering...';

  try {
    const res = await fetchWithTimeout('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone, password })
    });
    const data = await res.json();
    if (res.ok && data.success) {
      currentUser = data.user;
      localStorage.setItem(AUTH_TOKEN_KEY, data.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
      updateAuthUI();
      closeAuthModal();
      showToast('Account created successfully! Welcome to FindIt Hub.', 'success');
    } else {
      showToast(data.message || 'Registration failed.', 'error');
    }
  } catch (err) {
    showToast('Unable to reach authentication server.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = origText;
  }
}

async function quickDemoLogin(role) {
  try {
    const res = await fetchWithTimeout(`/api/auth/demo/${role}`, { method: 'POST' });
    const data = await res.json();
    if (res.ok && data.success) {
      currentUser = data.user;
      localStorage.setItem(AUTH_TOKEN_KEY, data.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
      updateAuthUI();
      closeAuthModal();
      showToast(data.message, 'success');
      return;
    }
  } catch (err) {}

  // Local fallback
  currentUser = { id: 'USR-1001', name: 'Tanvir Ahmed', email: 'user@campus.edu', phone: '+8801964581171', role: 'user' };
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
  updateAuthUI();
  closeAuthModal();
  showToast('Signed in as Demo User', 'success');
}

async function handleLogout(notify = true) {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) {
    try {
      await fetchWithTimeout('/api/auth/logout', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (err) {}
  }

  currentUser = null;
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
  closeUserDropdown();
  updateAuthUI();
  if (notify) showToast('You have been signed out.', 'info');
}

function toggleUserDropdown(e) {
  if (e) e.stopPropagation();
  const dropdown = document.getElementById('authUserDropdown');
  if (dropdown) dropdown.classList.toggle('hidden');
}

function closeUserDropdown() {
  const dropdown = document.getElementById('authUserDropdown');
  if (dropdown) dropdown.classList.add('hidden');
}

// Close dropdown on outside click
document.addEventListener('click', (e) => {
  const container = document.getElementById('authUserMenuContainer');
  if (container && !container.contains(e.target)) {
    closeUserDropdown();
  }
});

// Filter by current user's posts
function filterMyPosts() {
  closeUserDropdown();
  if (!currentUser) {
    openAuthModal('login');
    return;
  }
  switchView('feed');
  const search = document.getElementById('searchInput');
  if (search) {
    search.value = currentUser.name;
    handleSearchInput();
  }
  showToast(`Filtering items reported by you (${currentUser.name})`);
}

// Dark Mode Toggle
function toggleDarkMode() {
  const html = document.documentElement;
  html.classList.toggle('dark');
  const isDark = html.classList.contains('dark');
  const icon = document.getElementById('themeIcon');
  if (icon) {
    icon.className = isDark ? 'fa-solid fa-sun text-amber-400' : 'fa-solid fa-moon';
  }
  try {
    localStorage.setItem('findit_dark_mode', isDark ? 'true' : 'false');
  } catch (e) {}
}

// Keyboard shortcuts (Press '/' to search, 'Esc' to close modals)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeAuthModal();
    closeUserDropdown();
    closeDetailsModal();
    closeReportModal();
    closeClaimModal();
    closeDeleteModal();
  } else if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
    e.preventDefault();
    const search = document.getElementById('searchInput');
    if (search) search.focus();
  }
});

// Info & Policy Modal Handler (Developer Info, How It Works, Policies)
function openInfoModal(type) {
  const modal = document.getElementById('infoModal');
  const content = document.getElementById('infoModalContent');
  if (!modal || !content) return;

  if (type === 'developer') {
    content.innerHTML = `
      <div class="text-center pb-5 border-b border-slate-100 dark:border-slate-800">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white text-2xl shadow-xl shadow-indigo-500/25 mb-3">
          <i class="fa-solid fa-code"></i>
        </div>
        <h3 class="text-xl font-extrabold text-slate-900 dark:text-white">MD. Asif Hasan Arpon</h3>
        <p class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">Lead Full-Stack Developer & Project Creator</p>
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 mt-2">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Available for Direct Contact & Support
        </div>
      </div>

      <div class="py-5 space-y-3 text-xs sm:text-sm">
        <div class="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <div class="flex items-center gap-3">
            <span class="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs">
              <i class="fa-solid fa-phone"></i>
            </span>
            <div>
              <div class="text-[11px] text-slate-400 font-medium">Contact Number</div>
              <div class="font-mono font-bold text-slate-800 dark:text-slate-200">+8801518971934</div>
            </div>
          </div>
          <a href="tel:+8801518971934" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition">
            Call
          </a>
        </div>

        <div class="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <div class="flex items-center gap-3 min-w-0">
            <span class="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs shrink-0">
              <i class="fa-solid fa-envelope"></i>
            </span>
            <div class="min-w-0">
              <div class="text-[11px] text-slate-400 font-medium">Email Address</div>
              <div class="font-semibold text-slate-800 dark:text-slate-200 truncate">asifhasanarpon21@gmail.com</div>
            </div>
          </div>
          <a href="mailto:asifhasanarpon21@gmail.com" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition shrink-0 ml-2">
            Email
          </a>
        </div>

        <div class="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <div class="flex items-center gap-3">
            <span class="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xs">
              <i class="fa-brands fa-whatsapp"></i>
            </span>
            <div>
              <div class="text-[11px] text-slate-400 font-medium">WhatsApp Messenger</div>
              <div class="font-mono font-bold text-slate-800 dark:text-slate-200">01618971934</div>
            </div>
          </div>
          <a href="https://wa.me/8801618971934" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition">
            Chat
          </a>
        </div>

        <!-- Social Media Profiles -->
        <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <div class="text-[11px] text-slate-400 font-medium mb-2.5">Official Social Channels</div>
          <div class="flex items-center gap-2">
            <a href="https://www.facebook.com/asif.hasan.arpon.2024" target="_blank" rel="noopener noreferrer" class="flex-1 py-2 rounded-xl bg-[#1877f2] hover:bg-[#166fe5] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition">
              <i class="fa-brands fa-facebook-f text-xs"></i> Facebook
            </a>
            <a href="https://www.instagram.com/_404vibes_faa/" target="_blank" rel="noopener noreferrer" class="flex-1 py-2 rounded-xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 hover:opacity-90 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition">
              <i class="fa-brands fa-instagram text-xs"></i> Instagram
            </a>
            <a href="https://www.linkedin.com/in/asif-hasan-arpon-91002a306/" target="_blank" rel="noopener noreferrer" class="flex-1 py-2 rounded-xl bg-[#0a66c2] hover:bg-[#08539e] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition">
              <i class="fa-brands fa-linkedin-in text-xs"></i> LinkedIn
            </a>
          </div>
        </div>

        <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-start gap-3">
          <span class="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center text-xs shrink-0 mt-0.5">
            <i class="fa-solid fa-location-dot"></i>
          </span>
          <div>
            <div class="text-[11px] text-slate-400 font-medium">Location</div>
            <div class="font-semibold text-slate-800 dark:text-slate-200 text-xs leading-relaxed">Dhaka, Bangladesh • Campus Lost & Found Support Network</div>
          </div>
        </div>
      </div>
    `;
  } else if (type === 'how-it-works') {
    content.innerHTML = `
      <div class="text-center pb-4 border-b border-slate-100 dark:border-slate-800">
        <h3 class="text-xl font-extrabold text-slate-900 dark:text-white">How FindIt Hub Works</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">A reliable, 3-step recovery ecosystem</p>
      </div>
      <div class="py-4 space-y-4 text-xs sm:text-sm">
        <div class="flex items-start gap-3">
          <div class="w-7 h-7 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">1</div>
          <div>
            <h4 class="font-bold text-slate-900 dark:text-white">Report Lost or Found Belongings</h4>
            <p class="text-slate-500 dark:text-slate-400 text-xs mt-0.5 leading-relaxed">Submit item details, category, date, exact location, and optional photo with client-side compression.</p>
          </div>
        </div>
        <div class="flex items-start gap-3">
          <div class="w-7 h-7 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">2</div>
          <div>
            <h4 class="font-bold text-slate-900 dark:text-white">Submit Ownership Proof</h4>
            <p class="text-slate-500 dark:text-slate-400 text-xs mt-0.5 leading-relaxed">Claimants submit distinguishing marks, serial keys, receipts, or passcodes to prevent unauthorized claims.</p>
          </div>
        </div>
        <div class="flex items-start gap-3">
          <div class="w-7 h-7 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">3</div>
          <div>
            <h4 class="font-bold text-slate-900 dark:text-white">Reconnection & Safe Handover</h4>
            <p class="text-slate-500 dark:text-slate-400 text-xs mt-0.5 leading-relaxed">Verify proof, call the reporter directly, meet safely on campus, and mark the item resolved.</p>
          </div>
        </div>
      </div>
    `;
  } else if (type === 'privacy') {
    content.innerHTML = `
      <div class="text-center pb-4 border-b border-slate-100 dark:border-slate-800">
        <h3 class="text-xl font-extrabold text-slate-900 dark:text-white">Privacy & Safety Policy</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Protecting student & community data</p>
      </div>
      <div class="py-4 space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        <p>1. <strong>Contact Information:</strong> Phone numbers and email addresses are provided voluntarily by reporters and claimants to facilitate item return.</p>
        <p>2. <strong>Data Encryption:</strong> Passwords are cryptographically salted and hashed using PBKDF2 (SHA-512) to ensure security.</p>
        <p>3. <strong>Zero Commercial Tracking:</strong> We never sell, track, or distribute your personal information to third parties.</p>
      </div>
    `;
  } else if (type === 'terms') {
    content.innerHTML = `
      <div class="text-center pb-4 border-b border-slate-100 dark:border-slate-800">
        <h3 class="text-xl font-extrabold text-slate-900 dark:text-white">Terms of Usage</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Community standards and responsibilities</p>
      </div>
      <div class="py-4 space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        <p>1. <strong>Authenticity:</strong> All reports and claims must represent genuine items. Submitting false claims or counterfeit reports is strictly prohibited.</p>
        <p>2. <strong>Public Safety:</strong> Always arrange handovers in public, well-lit spaces (e.g. campus security desk, reception, library).</p>
        <p>3. <strong>Honor Rewards:</strong> Stated cash or token rewards must be honored in good faith upon successful recovery.</p>
      </div>
    `;
  } else {
    content.innerHTML = `
      <div class="text-center pb-4 border-b border-slate-100 dark:border-slate-800">
        <h3 class="text-xl font-extrabold text-slate-900 dark:text-white">Anti-Fraud Shield</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Verification and integrity protection</p>
      </div>
      <div class="py-4 space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        <p>FindIt Hub includes an automated audit trail for all ownership claims. Reporters are advised to ask claimants for hidden item identifiers (such as serial numbers, wallpaper on phones, or internal contents) before handing over property.</p>
      </div>
    `;
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeInfoModal() {
  const modal = document.getElementById('infoModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

// Global modal backdrop close helper
document.addEventListener('click', (e) => {
  const infoModal = document.getElementById('infoModal');
  if (infoModal && e.target === infoModal) closeInfoModal();
});

// Online & Offline Event Listeners
window.addEventListener('online', () => {
  updateNetworkStatus(true);
  showToast('Network connection restored. In sync with server.', 'success');
});

window.addEventListener('offline', () => {
  updateNetworkStatus(false);
  showToast('Offline mode active. Your local data is preserved.', 'warn');
});

// Initialize Application on Page Load
document.addEventListener('DOMContentLoaded', () => {
  try {
    if (localStorage.getItem('findit_dark_mode') === 'true' || 
       (!localStorage.getItem('findit_dark_mode') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
      const icon = document.getElementById('themeIcon');
      if (icon) icon.className = 'fa-solid fa-sun text-amber-400';
    }
  } catch (e) {}

  updateNetworkStatus(navigator.onLine);
  checkAuthSession();
  loadItems();
});
