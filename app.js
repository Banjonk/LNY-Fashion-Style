let allProducts = [];
let currentCategory = 'all';
let currentPage = 1;

const CATEGORY_LABELS = {
  beauty: 'ความงาม & สกินแคร์',
  fashion: 'แฟชั่น & แบรนด์เนม',
  health: 'สุขภาพ & ไลฟ์สไตล์',
  sport: 'กีฬา & สปอร์ตแวร์'
};

const BRAND_THEMES = {
  'sephora-th': { domain: 'sephora.co.th', gradient: 'from-[#18181b] via-[#27272a] to-[#000000]' },
  'es-skincare': { domain: 'esskincare.com', gradient: 'from-[#4c1d95] via-[#6d28d9] to-[#c084fc]' },
  'sasom-web': { domain: 'sasom.co.th', gradient: 'from-[#09090b] via-[#1f2937] to-[#111827]' },
  'pp-group': { domain: 'ppgroupthailand.com', gradient: 'from-[#1c1917] via-[#44403c] to-[#78716c]' },
  'villains-sf': { domain: 'villainssf.com', gradient: 'from-[#831843] via-[#be185d] to-[#f472b6]' },
  'bewell': { domain: 'bewellstyle.com', gradient: 'from-[#0c4a6e] via-[#0284c7] to-[#38bdf8]' },
  'under-armour': { domain: 'underarmour.co.th', gradient: 'from-[#111827] via-[#374151] to-[#dc2626]' },
  'decathlon-th': { domain: 'decathlon.co.th', gradient: 'from-[#1e3a8a] via-[#2563eb] to-[#38bdf8]' },
  'jd-sports': { domain: 'jdsports.co.th', gradient: 'from-[#09090b] via-[#18181b] to-[#eab308]' },
  'puma-th': { domain: 'th.puma.com', gradient: 'from-[#7f1d1d] via-[#991b1b] to-[#000000]' }
};

function getItemsPerPage() {
  const isPortraitMobile = window.innerWidth < 1024 && window.innerHeight >= window.innerWidth;
  return isPortraitMobile ? 4 : 9;
}

document.addEventListener('DOMContentLoaded', () => {
  initFilters();
  loadProducts();
  window.addEventListener('resize', () => renderCards());
});

async function loadProducts() {
  if (Array.isArray(window.LNY_AFFILIATES) && window.LNY_AFFILIATES.length > 0) {
    allProducts = window.LNY_AFFILIATES;
    renderCards();
  }
  if (window.location.protocol.startsWith('http')) {
    try {
      const res = await fetch(`database/affiliates.json?v=${Date.now()}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          allProducts = data;
          renderCards();
        }
      }
    } catch (e) {}
  }
}

function renderCards() {
  const grid = document.getElementById('dealsGrid');
  const keyword = document.getElementById('searchInput').value.trim().toLowerCase();

  const filtered = allProducts.filter(item => {
    const matchCat = currentCategory === 'all' || item.category === currentCategory;
    const text = `${item.name} ${item.highlight} ${item.desc} ${item.badge} ${CATEGORY_LABELS[item.category] || ''}`.toLowerCase();
    return matchCat && (!keyword || text.includes(keyword));
  });

  const perPage = getItemsPerPage();
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  if (currentPage > totalPages) currentPage = totalPages;

  const pageItems = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);
  document.getElementById('resultCount').textContent = `${filtered.length} แบรนด์`;

  grid.innerHTML = pageItems.map(item => {
    const theme = BRAND_THEMES[item.id] || { domain: '', gradient: 'from-[#1f1635] to-[#0b0a12]' };
    const logoUrl = theme.domain ? `https://logo.clearbit.com/${theme.domain}` : '';
    const faviconUrl = theme.domain ? `https://www.google.com/s2/favicons?domain=${theme.domain}&sz=128` : '';
    const bannerImg = item.bannerUrl || '';

    return `
      <article class="glass-card rounded-xl sm:rounded-2xl overflow-hidden flex flex-col justify-between">
        <div>
          <div class="brand-banner-box bg-gradient-to-r ${theme.gradient}">
            ${bannerImg
              ? `<img src="${bannerImg}" alt="${item.name}" class="brand-banner-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />`
              : ''
            }
            <div class="${bannerImg ? 'hidden' : 'flex'} items-center gap-2.5 px-3 py-2">
              ${logoUrl
                ? `<img src="${logoUrl}" alt="${item.name}" onerror="this.onerror=null; this.src='${faviconUrl}';" class="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-white p-1.5 object-contain shadow-md shrink-0" />`
                : ''
              }
              <div class="text-left">
                <p class="text-[11px] sm:text-xs font-bold text-white drop-shadow leading-tight">${item.name}</p>
                <p class="text-[9px] sm:text-[10px] text-white/85">${item.badge}</p>
              </div>
            </div>
            <span class="absolute top-1.5 right-1.5 px-2 py-0.5 rounded text-[9px] font-bold bg-slate-950/80 text-pink-300 backdrop-blur-sm">
              ${CATEGORY_LABELS[item.category] || ''}
            </span>
          </div>

          <div class="p-2.5 sm:p-4 space-y-1.5">
            <h3 class="text-xs sm:text-sm font-bold text-white leading-snug line-clamp-2">${item.name}</h3>
            <p class="text-[11px] sm:text-xs font-medium text-amber-300 leading-snug line-clamp-2">${item.highlight}</p>
            <p class="hidden sm:block text-[11px] text-slate-300 leading-relaxed line-clamp-2">${item.desc}</p>
          </div>
        </div>

        <div class="px-2.5 pb-2.5 sm:px-4 sm:pb-4 pt-1">
          <a href="${item.url}" target="_blank" rel="nofollow sponsored noopener"
            class="w-full inline-flex items-center justify-center py-2 px-2.5 rounded-lg sm:rounded-xl bg-gradient-to-r from-pink-400 to-amber-400 text-slate-950 font-bold text-[11px] sm:text-xs transition shadow hover:opacity-95">
            ช้อปผ่านร้านค้าทางการ →
          </a>
        </div>
      </article>
    `;
  }).join('');

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  const bar = document.getElementById('paginationBar');
  if (totalPages <= 1) { bar.innerHTML = ''; return; }
  let html = `<button onclick="goToPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg text-xs border border-slate-700 bg-slate-900 text-slate-200 disabled:opacity-40">← ก่อนหน้า</button>`;
  for (let i = 1; i <= totalPages; i++) {
    html += `<button onclick="goToPage(${i})" class="w-8 h-8 rounded-lg text-xs border ${i === currentPage ? 'bg-pink-400 text-slate-950 border-pink-400 font-bold' : 'bg-slate-900 text-slate-300 border-slate-700'}">${i}</button>`;
  }
  html += `<button onclick="goToPage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg text-xs border border-slate-700 bg-slate-900 text-slate-200 disabled:opacity-40">ถัดไป →</button>`;
  bar.innerHTML = html;
}

window.goToPage = function(page) {
  currentPage = page;
  renderCards();
  document.getElementById('catalogSection').scrollIntoView({ behavior: 'smooth' });
};

function initFilters() {
  document.getElementById('searchInput').addEventListener('input', () => {
    currentPage = 1;
    renderCards();
  });

  document.querySelectorAll('#categoryMenu .filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentCategory = btn.dataset.cat;
      currentPage = 1;
      document.querySelectorAll('#categoryMenu .filter-btn').forEach(b => b.classList.toggle('active', b.dataset.cat === currentCategory));
      document.getElementById('activeFilterTitle').textContent = btn.textContent.trim();
      renderCards();
    });
  });
}