// =====================================================================
// LÓGICA PRINCIPAL DE INTERFAZ, COTIZADOR TALLER, CAJA & NOVACLICK SAAS
// =====================================================================

function setAppTheme(themeName) {
    const valid = ['fintech', 'graphite', 'solar'].includes(themeName) ? themeName : 'fintech';
    state.theme = valid;
    document.documentElement.setAttribute('data-theme', valid);

    ['fintech', 'graphite', 'solar'].forEach(t => {
        const btn = document.getElementById(`theme-btn-${t}`);
        if (!btn) return;
        btn.className = t === valid
            ? 'w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs bg-blue-600 text-white shadow transition'
            : 'w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs text-slate-300 hover:text-white transition';
    });

    const labels = { fintech: 'Noche Fintech', graphite: 'Grafito Ejecutivo', solar: 'Día Claro / Solar' };
    saveVendePlusStorage();
    showToast(`🎨 Ambiente visual: ${labels[valid]}`);
}

function toggleClientPreviewMode(enable) {
    state.isClientLinkView = !!enable;
    const banner = document.getElementById('client-preview-banner');
    const navbar = document.getElementById('main-navbar');
    const mobBar = document.getElementById('mobile-bottom-bar');

    if (enable) {
        setActiveView('storefront');
        banner?.classList.remove('hidden');
        navbar?.classList.add('hidden');
        mobBar?.classList.add('hidden');
        showToast('👁️ Vista Pública del Comprador activada');
    } else {
        banner?.classList.add('hidden');
        navbar?.classList.remove('hidden');
        mobBar?.classList.remove('hidden');
        showToast('🛠️ Volviste al Modo Editor');
    }
}

function getEffectiveCatalogRate() {
    if (state.activeRateMode === 'eur') return state.eurRate;
    if (state.activeRateMode === 'binance') return state.binanceRate;
    return state.bcvRate;
}

function formatBs(usd) {
    return 'Bs. ' + (usd * getEffectiveCatalogRate()).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function showToast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'px-4 py-2.5 rounded-2xl bg-slate-900/95 border border-sky-500/40 text-xs font-extrabold text-white shadow-2xl backdrop-blur-md transition-all';
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function setActiveView(viewName) {
    state.currentView = viewName;
    const views = ['home-feed', 'storefront', 'marketplace', 'quoter', 'buyer', 'profile', 'onboarding'];
    views.forEach(v => {
        const el = document.getElementById(`view-${v}`);
        if (el) el.classList.toggle('hidden', v !== viewName);

        const navBtn = document.getElementById(`nav-${v}`);
        if (navBtn) {
            if (v === viewName) {
                navBtn.classList.add('bg-blue-600', 'text-white', 'shadow');
                navBtn.classList.remove('text-slate-300');
            } else {
                navBtn.classList.remove('bg-blue-600', 'text-white', 'shadow');
                navBtn.classList.add('text-slate-300');
            }
        }

        const mobBtn = document.getElementById(`mob-nav-${v}`);
        if (mobBtn) {
            mobBtn.className = v === viewName
                ? 'flex flex-col items-center justify-center py-1 rounded-xl text-blue-400 font-black'
                : 'flex flex-col items-center justify-center py-1 rounded-xl text-slate-400';
        }
    });

    if (viewName === 'home-feed') renderGlobalHomeFeed();
    if (viewName === 'storefront') renderStorefront();
    if (viewName === 'marketplace') renderMarketplace();
    if (viewName === 'quoter') initQuoterView();
    if (viewName === 'buyer') renderBuyerProfile();
    if (viewName === 'profile') renderAdminPanel();
}

function setUserRole(role) {
    state.userRole = role;
    const btnBuyer = document.getElementById('btn-role-buyer');
    const btnSeller = document.getElementById('btn-role-seller');
    const navBuyer = document.getElementById('nav-buyer');
    const navProfile = document.getElementById('nav-profile');
    const novaBtn = document.getElementById('btn-novaclick-admin');

    if (role === 'buyer') {
        if (btnBuyer) btnBuyer.className = 'px-2.5 py-1 rounded-lg bg-sky-500 text-slate-950 font-black transition shadow';
        if (btnSeller) btnSeller.className = 'px-2.5 py-1 rounded-lg text-slate-400 hover:text-white transition';
        navBuyer?.classList.remove('hidden');
        navProfile?.classList.add('hidden');
        novaBtn?.classList.add('hidden');
        if (state.currentView === 'profile' || state.currentView === 'onboarding') setActiveView('storefront');
        showToast('🛍️ Modo Comprador Activo');
    } else {
        if (btnSeller) btnSeller.className = 'px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 font-black transition shadow';
        if (btnBuyer) btnBuyer.className = 'px-2.5 py-1 rounded-lg text-slate-400 hover:text-white transition';
        navBuyer?.classList.add('hidden');
        navProfile?.classList.remove('hidden');
        novaBtn?.classList.remove('hidden');
        showToast('🏪 Modo Comerciante Activo');
    }
}

// =====================================================================
// GESTOR MULTIMONEDA CENTRALIZADO (BCV • EURO • USDT)
// =====================================================================
function openBcvModal() {
    document.getElementById('bcv-modal')?.classList.remove('hidden');
    convertForeignToBs();
}
function closeBcvModal() {
    document.getElementById('bcv-modal')?.classList.add('hidden');
}

function updateVenezuelaRates(type, val) {
    const num = parseFloat(val);
    if (!num || num <= 0) return;
    if (type === 'bcv') {
        state.bcvRate = num;
        const el = document.getElementById('header-bcv-rate');
        if (el) el.textContent = num.toFixed(2).replace('.', ',');
    } else if (type === 'eur') {
        state.eurRate = num;
        const el = document.getElementById('header-eur-rate');
        if (el) el.textContent = num.toFixed(2).replace('.', ',');
    } else if (type === 'binance') {
        state.binanceRate = num;
        const el = document.getElementById('header-binance-rate');
        if (el) el.textContent = num.toFixed(2).replace('.', ',');
    }
    const hud = document.getElementById('hud-bcv-val');
    if (hud) hud.textContent = getEffectiveCatalogRate().toFixed(2).replace('.', ',');
    convertForeignToBs();
    renderStorefront();
    renderQuotePreview();
    renderAdminPanel();
    renderCartDrawer();
    saveVendePlusStorage();
}

function setActiveCatalogRateMode(mode) {
    state.activeRateMode = mode;
    const sw = document.getElementById('public-currency-switch');
    if (sw) sw.value = mode;
    const hud = document.getElementById('hud-bcv-val');
    if (hud) hud.textContent = getEffectiveCatalogRate().toFixed(2).replace('.', ',');
    renderStorefront();
    renderQuotePreview();
    renderCartDrawer();
    saveVendePlusStorage();
}

function convertForeignToBs() {
    const amount = parseFloat(document.getElementById('calc-usd-input')?.value || '0');
    const bsEl = document.getElementById('calc-bs-input');
    if (bsEl) bsEl.value = (amount * getEffectiveCatalogRate()).toFixed(2);
}

function convertBsToForeign() {
    const bs = parseFloat(document.getElementById('calc-bs-input')?.value || '0');
    const usdEl = document.getElementById('calc-usd-input');
    if (usdEl) usdEl.value = (bs / getEffectiveCatalogRate()).toFixed(2);
}

// =====================================================================
// CATÁLOGO PÚBLICO MULTI-TIENDA (CON SOPORTE DE SUSPENSIÓN NOVACLICK)
// =====================================================================
function switchStoreTab(tab) {
    ['catalog', 'pricelist', 'feed', 'reviews'].forEach(t => {
        document.getElementById(`store-panel-${t}`)?.classList.toggle('hidden', t !== tab);
        const btn = document.getElementById(`stab-${t}`);
        if (!btn) return;
        btn.className = t === tab
            ? 'shrink-0 px-3.5 py-2 rounded-xl text-xs font-black bg-blue-600 text-white'
            : 'shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-slate-300 border border-slate-700';
    });
}

function renderStorefront() {
    const store = getCurrentStore();
    if (!store) return;

    const sel = document.getElementById('public-store-selector');
    if (sel) {
        sel.innerHTML = Object.values(STORES_DB).map(s => `<option value="${s.id}" ${s.id === store.id ? 'selected' : ''}>${s.name}</option>`).join('');
    }

    document.getElementById('store-title-heading').textContent = store.name;
    document.getElementById('store-bio-text').textContent = store.bio;
    document.getElementById('store-location-text').textContent = store.location;
    document.getElementById('store-location-card-text').textContent = store.location;
    document.getElementById('store-followers-count').textContent = store.followers.toLocaleString('es-VE');
    document.getElementById('store-cover-img').src = store.cover;
    document.getElementById('store-logo-img').src = store.logo;
    document.getElementById('store-marquee-text').textContent = store.marqueeText;
    document.getElementById('store-pro-verified-banner')?.classList.toggle('hidden', store.tierCode === 'EMPRENDEDOR');

    const grid = document.getElementById('store-products-grid');
    if (!grid) return;

    // Verificar si la tienda fue pausada por falta de renovación en Panel Maestro NovaClick
    if (store.suspended) {
        grid.innerHTML = `
            <div class="col-span-full fb-card rounded-3xl p-8 text-center border border-rose-500/40 space-y-3">
                <span class="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-black">⏸️ CATÁLOGO PAUSADO POR RENOVACIÓN</span>
                <h3 class="text-lg font-black text-white">Esta tienda está actualizando su suscripción mensual</h3>
                <p class="text-xs text-slate-400 max-w-md mx-auto">Si eres el propietario de <b>${store.name}</b>, reactiva tu plan desde el Panel Maestro NovaClick para volver a recibir pedidos.</p>
                <button onclick="openNovaClickModal()" class="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-black">Abrir Panel NovaClick</button>
            </div>
        `;
        return;
    }

    const query = (document.getElementById('store-search-input')?.value || '').toLowerCase();
    const filtered = store.products.filter(p => p.name.toLowerCase().includes(query) || (p.badge || '').toLowerCase().includes(query));

    grid.innerHTML = filtered.map(p => {
        const isFav = state.wishlist.includes(p.id);
        return `
            <div class="store-dynamic-card rounded-3xl overflow-hidden border flex flex-col justify-between">
                <div class="relative h-44 sm:h-48 bg-slate-900 overflow-hidden">
                    <img src="${p.img}" alt="${p.name}" class="w-full h-full object-cover hover:scale-105 transition duration-500">
                    <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/85 backdrop-blur-md text-[10px] font-black text-emerald-300 border border-emerald-500/30">${p.badge || 'Disponible'}</span>
                    <button onclick="toggleWishlist('${p.id}')" class="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-950/80 backdrop-blur-md flex items-center justify-center text-sm">${isFav ? '❤️' : '🤍'}</button>
                </div>
                <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                        <h4 class="font-black text-sm store-text-primary leading-snug">${p.name}</h4>
                        <div class="mt-2 flex items-baseline justify-between">
                            <span class="text-lg font-black store-accent-text tabular-nums">$${p.price.toFixed(2)}</span>
                            <span class="text-xs font-extrabold text-emerald-400 tabular-nums">${formatBs(p.price)}</span>
                        </div>
                    </div>
                    <div class="flex gap-1.5">
                        <button onclick="addToCart('${p.id}')" class="store-buy-btn flex-1 py-2.5 rounded-xl text-white text-xs font-black transition hover:brightness-110">
                            🛒 Pedir
                        </button>
                        ${store.category === 'workshop' ? `<button onclick="quickSendItemToQuoter('${p.id}')" class="px-3 py-2.5 rounded-xl bg-amber-400/20 text-amber-300 border border-amber-400/40 text-xs font-black" title="Agregar a Cotización">+ Cotizar</button>` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    const priceTbody = document.getElementById('store-pricelist-tbody');
    if (priceTbody) {
        priceTbody.innerHTML = store.products.map(p => `
            <tr>
                <td class="py-2.5 px-2 font-bold store-text-primary">${p.name}</td>
                <td class="py-2.5 px-2 font-black store-accent-text tabular-nums">$${p.price.toFixed(2)}</td>
                <td class="py-2.5 px-2 font-black text-emerald-400 tabular-nums">${formatBs(p.price)}</td>
                <td class="py-2.5 px-2 text-right"><button onclick="addToCart('${p.id}')" class="px-2.5 py-1 rounded-lg store-buy-btn text-white text-[11px] font-bold">+ Carrito</button></td>
            </tr>
        `).join('');
    }

    const feedList = document.getElementById('store-public-feed-list');
    if (feedList) {
        feedList.innerHTML = (store.posts || []).map(post => `
            <div class="store-dynamic-card rounded-3xl p-4 border space-y-3">
                <div class="flex items-center justify-between text-xs">
                    <span class="font-black store-text-primary">${store.name}</span>
                    <span class="px-2 py-0.5 rounded bg-blue-500/20 text-sky-300 text-[10px] font-bold">${post.tag || 'Novedad'}</span>
                </div>
                <p class="text-xs store-text-secondary">${post.text}</p>
                ${post.img ? `<img src="${post.img}" class="w-full h-44 object-cover rounded-2xl">` : ''}
            </div>
        `).join('');
    }
}

function copyPriceListText() {
    const store = getCurrentStore();
    const lines = store.products.map(p => `• ${p.name}: $${p.price.toFixed(2)} (${formatBs(p.price)})`);
    navigator.clipboard?.writeText(`📋 *LISTA DE PRECIOS — ${store.name}*\n${lines.join('\n')}`);
    showToast('📋 Lista de precios copiada para WhatsApp');
}

// =====================================================================
// MÓDULO COTIZADOR EXPRESS (MODO TALLERES MECÁNICOS, REPUESTOS Y SERVICIOS)
// =====================================================================
function initQuoterView() {
    const workshopStore = STORES_DB['autopartes-aragua'] || getCurrentStore();
    const invSelect = document.getElementById('quote-inventory-select');
    if (invSelect && workshopStore) {
        invSelect.innerHTML = workshopStore.products.map(p => `<option value="${p.id}">${p.name} ($${p.price.toFixed(2)})</option>`).join('');
    }
    renderQuotePreview();
}

function quickSendItemToQuoter(prodId) {
    let found = null;
    Object.values(STORES_DB).forEach(s => {
        const p = s.products.find(x => x.id === prodId);
        if (p) found = p;
    });
    if (!found) return;
    state.quoteItems.push({ id: 'qi-' + Date.now(), kind: 'Repuesto', name: found.name, qty: 1, unitUsd: found.price });
    saveVendePlusStorage();
    setActiveView('quoter');
    showToast(`🛠️ "${found.name}" añadido al Presupuesto`);
}

function addInventoryItemToQuote() {
    const prodId = document.getElementById('quote-inventory-select')?.value;
    const qty = Math.max(1, parseInt(document.getElementById('quote-inv-qty')?.value || '1', 10));
    let found = null;
    Object.values(STORES_DB).forEach(s => {
        const p = s.products.find(x => x.id === prodId);
        if (p) found = p;
    });
    if (!found) return;
    state.quoteItems.push({ id: 'qi-' + Date.now(), kind: 'Repuesto', name: found.name, qty, unitUsd: found.price });
    saveVendePlusStorage();
    renderQuotePreview();
    showToast('➕ Repuesto agregado al presupuesto');
}

function addCustomServiceToQuote(e) {
    e.preventDefault();
    const desc = document.getElementById('quote-service-desc')?.value.trim();
    const price = parseFloat(document.getElementById('quote-service-price')?.value || '0');
    if (!desc || price <= 0) return;
    state.quoteItems.push({ id: 'qi-' + Date.now(), kind: 'Mano de Obra', name: desc, qty: 1, unitUsd: price });
    e.target.reset();
    saveVendePlusStorage();
    renderQuotePreview();
    showToast('🔧 Mano de obra agregada al presupuesto');
}

function removeQuoteItem(id) {
    state.quoteItems = state.quoteItems.filter(i => i.id !== id);
    saveVendePlusStorage();
    renderQuotePreview();
}

function loadWorkshopDemoPreset() {
    state.quoteItems = [
        { id: 'qi-1', kind: 'Repuesto', name: 'Kit Correa de Tiempo Gates (Aveo / Optra)', qty: 1, unitUsd: 48.00 },
        { id: 'qi-2', kind: 'Repuesto', name: 'Aceite Sintético 15W-40 (Paila 4L)', qty: 1, unitUsd: 32.50 },
        { id: 'qi-3', kind: 'Mano de Obra', name: 'Instalación Kit Correa + Diagnóstico Escáner', qty: 1, unitUsd: 35.00 }
    ];
    renderQuotePreview();
    showToast('⚡ Ejemplo de presupuesto de taller cargado');
}

function renderQuotePreview() {
    const client = document.getElementById('quote-client-name')?.value || 'Cliente';
    const phone = document.getElementById('quote-client-phone')?.value || '';
    const vehicle = document.getElementById('quote-vehicle-info')?.value || '';

    const qc = document.getElementById('qpreview-client');
    const qp = document.getElementById('qpreview-phone');
    const qv = document.getElementById('qpreview-vehicle');
    const qbcv = document.getElementById('qpreview-bcv');
    const qusdt = document.getElementById('qpreview-usdt');
    if (qc) qc.textContent = client;
    if (qp) qp.textContent = phone;
    if (qv) qv.textContent = vehicle;
    if (qbcv) qbcv.textContent = `${state.bcvRate.toFixed(2)} Bs./$`;
    if (qusdt) qusdt.textContent = `${state.binanceRate.toFixed(2)} Bs./$`;

    const tbody = document.getElementById('quote-items-tbody');
    if (tbody) {
        tbody.innerHTML = state.quoteItems.map(item => `
            <tr>
                <td class="py-2"><span class="px-2 py-0.5 rounded text-[10px] font-black ${item.kind === 'Repuesto' ? 'bg-blue-500/20 text-sky-300' : 'bg-emerald-500/20 text-emerald-300'}">${item.kind}</span></td>
                <td class="py-2 font-bold text-white">${item.name}</td>
                <td class="py-2 text-center font-bold">${item.qty}</td>
                <td class="py-2 text-right tabular-nums">$${item.unitUsd.toFixed(2)}</td>
                <td class="py-2 text-right font-black text-emerald-400 tabular-nums">$${(item.qty * item.unitUsd).toFixed(2)}</td>
                <td class="py-2 text-right"><button onclick="removeQuoteItem('${item.id}')" class="text-rose-400 font-bold px-1.5">✕</button></td>
            </tr>
        `).join('');
    }

    const totalUsd = state.quoteItems.reduce((acc, i) => acc + i.qty * i.unitUsd, 0);
    const totalBs = totalUsd * state.bcvRate;
    const uEl = document.getElementById('quote-total-usd');
    const bEl = document.getElementById('quote-total-bs');
    if (uEl) uEl.textContent = '$' + totalUsd.toFixed(2).replace('.', ',');
    if (bEl) bEl.textContent = 'Bs. ' + totalBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function sendQuoteWhatsApp() {
    const client = document.getElementById('quote-client-name')?.value || 'Cliente';
    const vehicle = document.getElementById('quote-vehicle-info')?.value || '';
    const totalUsd = state.quoteItems.reduce((acc, i) => acc + i.qty * i.unitUsd, 0);
    const totalBs = (totalUsd * state.bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const lines = state.quoteItems.map(i => `• [${i.kind}] ${i.name} x${i.qty}: $${(i.qty * i.unitUsd).toFixed(2)}`);
    const text = `🛠️ *PRESUPUESTO FORMAL (VALIDEZ 24H)*\n👤 Cliente: ${client}\n🚗 Vehículo: ${vehicle}\n\n${lines.join('\n')}\n\n💵 *Total Divisa:* $${totalUsd.toFixed(2)}\n🇻🇪 *Total Bs. (BCV ${state.bcvRate}):* Bs. ${totalBs}`;
    navigator.clipboard?.writeText(text);
    VendePlusAPI.syncTable('quotes', 'autopartes-aragua', { client, vehicle, totalUsd, items: state.quoteItems });
    showToast('📲 Presupuesto estructurado copiado y listo para enviar por WhatsApp');
}

// =====================================================================
// INICIO GLOBAL, DIRECTORIO, COMPRADOR Y CARRITO
// =====================================================================
function setHomeFeedFilter(filter) {
    state.homeFeedFilter = filter;
    ['global', 'following'].forEach(f => {
        const btn = document.getElementById(`feed-filter-${f}`);
        if (!btn) return;
        btn.className = f === filter
            ? 'px-3 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white shadow transition'
            : 'px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 text-slate-300 border border-slate-700 transition';
    });
    renderGlobalHomeFeed();
}

function renderGlobalHomeFeed() {
    const container = document.getElementById('global-home-feed-list');
    if (!container) return;
    const cityFilter = document.getElementById('home-feed-city-select')?.value || 'ALL';
    const allPosts = [];

    Object.values(STORES_DB).forEach(st => {
        if (st.suspended) return;
        if (cityFilter !== 'ALL' && st.city !== cityFilter) return;
        if (state.homeFeedFilter === 'following' && !state.followedStores.includes(st.id)) return;
        (st.posts || []).forEach(p => allPosts.push({ store: st, post: p }));
    });

    container.innerHTML = allPosts.map(({ store, post }) => `
        <article class="fb-card rounded-3xl p-4 sm:p-5 space-y-3">
            <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2.5 cursor-pointer" onclick="openStoreById('${store.id}')">
                    <img src="${store.logo}" class="w-10 h-10 rounded-xl object-cover border border-slate-700">
                    <div>
                        <div class="flex items-center gap-1.5">
                            <h3 class="text-sm font-black text-white hover:text-sky-400">${store.name}</h3>
                            <span class="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[9px] font-black">${store.tierCode}</span>
                        </div>
                        <p class="text-[11px] text-slate-400">📍 ${store.city} • ${post.time || 'Reciente'}</p>
                    </div>
                </div>
                <div class="flex gap-1.5">
                    ${store.category === 'workshop' ? `<button onclick="setActiveView('quoter')" class="px-2.5 py-1.5 rounded-xl bg-amber-400/20 text-amber-300 text-xs font-black">🛠️ Cotizar</button>` : ''}
                    <button onclick="openStoreById('${store.id}')" class="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-black">Ver Tienda</button>
                </div>
            </div>
            <p class="text-xs sm:text-sm text-slate-200 leading-relaxed">${post.text}</p>
            ${post.img ? `<img src="${post.img}" onclick="openStoreById('${store.id}')" class="w-full h-48 sm:h-52 object-cover rounded-2xl cursor-pointer border border-slate-800">` : ''}
        </article>
    `).join('');
}

function handleHomeFeedPrimaryAction() {
    setActiveView('profile');
    switchAdminSubTab('products');
}

function openStoreById(storeId) {
    state.currentStoreId = storeId;
    setActiveView('storefront');
}

function renderMarketplace() {
    const grid = document.getElementById('marketplace-stores-grid');
    if (!grid) return;
    const q = (document.getElementById('marketplace-search')?.value || '').toLowerCase();
    const list = Object.values(STORES_DB).filter(s => s.name.toLowerCase().includes(q) || s.city.toLowerCase().includes(q));
    grid.innerHTML = list.map(s => `
        <div class="fb-card rounded-3xl overflow-hidden flex flex-col justify-between">
            <div>
                <img src="${s.cover}" class="w-full h-36 object-cover">
                <div class="p-4">
                    <div class="flex items-center gap-3 -mt-9 mb-2">
                        <img src="${s.logo}" class="w-14 h-14 rounded-2xl object-cover border-4 border-slate-950">
                        <div class="pt-5">
                            <h3 class="text-sm font-black text-white">${s.name}</h3>
                            <p class="text-[11px] text-slate-400">📍 ${s.city} • ${s.followers.toLocaleString('es-VE')} seguidores</p>
                        </div>
                    </div>
                    <p class="text-xs text-slate-300 line-clamp-2">${s.bio}</p>
                </div>
            </div>
            <div class="p-4 pt-0 flex gap-2">
                <button onclick="openStoreById('${s.id}')" class="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-black">Abrir Catálogo</button>
                ${s.category === 'workshop' ? `<button onclick="setActiveView('quoter')" class="px-3 py-2.5 rounded-xl bg-amber-400/20 text-amber-300 text-xs font-black">🛠️ Cotizar</button>` : ''}
            </div>
        </div>
    `).join('');
}

function toggleFollowCurrentStore() {
    const id = state.currentStoreId;
    const idx = state.followedStores.indexOf(id);
    const btn = document.getElementById('btn-follow-store');
    if (idx >= 0) {
        state.followedStores.splice(idx, 1);
        if (btn) btn.textContent = '+ Seguir';
    } else {
        state.followedStores.push(id);
        if (btn) btn.textContent = 'Siguiendo ✓';
    }
    saveVendePlusStorage();
}

function contactStoreWhatsApp() {
    showToast(`📲 Abriendo WhatsApp directo con ${getCurrentStore().name}...`);
}

function openShareModal() {
    const input = document.getElementById('share-store-url-input');
    if (input) input.value = `https://vendeplus.ve/t/${getCurrentStore().id}`;
    document.getElementById('qr-share-modal')?.classList.remove('hidden');
}
function closeShareModal() { document.getElementById('qr-share-modal')?.classList.add('hidden'); }
function copyStoreShareUrl() {
    const input = document.getElementById('share-store-url-input');
    if (input) {
        input.select();
        document.execCommand('copy');
        showToast('🔗 Enlace copiado');
    }
}

function openBookingModal() { document.getElementById('booking-modal')?.classList.remove('hidden'); }
function closeBookingModal() { document.getElementById('booking-modal')?.classList.add('hidden'); }
function submitStoreBooking(e) {
    e.preventDefault();
    e.target.reset();
    closeBookingModal();
    showToast('📅 Cita confirmada por WhatsApp');
}

function toggleWishlist(prodId) {
    const idx = state.wishlist.indexOf(prodId);
    if (idx >= 0) state.wishlist.splice(idx, 1);
    else state.wishlist.push(prodId);
    renderStorefront();
    renderBuyerProfile();
    saveVendePlusStorage();
}

function addToCart(prodId) {
    let found = null;
    Object.values(STORES_DB).forEach(s => {
        const p = s.products.find(item => item.id === prodId);
        if (p) found = p;
    });
    if (!found) return;
    const existing = state.cart.find(c => c.id === prodId);
    if (existing) existing.qty += 1;
    else state.cart.push({ ...found, qty: 1 });
    renderCartDrawer();
    saveVendePlusStorage();
    showToast(`🛒 "${found.name}" agregado`);
}

function toggleCartDrawer(open) {
    const drawer = document.getElementById('cart-drawer');
    if (!drawer) return;
    drawer.classList.toggle('hidden', !open);
    if (open) renderCartDrawer();
}

function copyPaymentData() {
    navigator.clipboard?.writeText('Banco Banesco (0134) • 0414-4501122 • RIF J-409821452');
    showToast('📋 Datos de Pago Móvil copiados');
}

function renderCartDrawer() {
    const badge = document.getElementById('cart-count-badge');
    const totalQty = state.cart.reduce((acc, i) => acc + i.qty, 0);
    if (badge) badge.textContent = totalQty;

    const container = document.getElementById('cart-items-container');
    const usdEl = document.getElementById('cart-total-usd');
    const bsEl = document.getElementById('cart-total-bs');
    const rateLbl = document.getElementById('cart-rate-label');

    const rateLabels = { bcv: 'BCV', eur: 'Euro', binance: 'USDT' };
    if (rateLbl) rateLbl.textContent = rateLabels[state.activeRateMode] || 'BCV';

    const totalUsd = state.cart.reduce((acc, i) => acc + i.price * i.qty, 0);
    if (usdEl) usdEl.textContent = '$' + totalUsd.toFixed(2).replace('.', ',');
    if (bsEl) bsEl.textContent = formatBs(totalUsd);

    if (!container) return;
    if (state.cart.length === 0) {
        container.innerHTML = `<p class="text-center text-slate-400 py-8">Tu carrito está vacío.</p>`;
        return;
    }
    container.innerHTML = state.cart.map(item => `
        <div class="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
            <div>
                <p class="font-bold text-white">${item.name}</p>
                <p class="text-emerald-400 font-black tabular-nums">$${(item.price * item.qty).toFixed(2)} • ${formatBs(item.price * item.qty)}</p>
            </div>
            <div class="flex items-center gap-1.5">
                <button onclick="changeCartQty('${item.id}', -1)" class="w-6 h-6 rounded-lg bg-slate-800 text-white font-black">-</button>
                <span class="font-black text-white px-1">${item.qty}</span>
                <button onclick="changeCartQty('${item.id}', 1)" class="w-6 h-6 rounded-lg bg-slate-800 text-white font-black">+</button>
            </div>
        </div>
    `).join('');
}

function changeCartQty(id, delta) {
    const idx = state.cart.findIndex(i => i.id === id);
    if (idx < 0) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
    renderCartDrawer();
    saveVendePlusStorage();
}

function checkoutOrderWhatsApp() {
    if (state.cart.length === 0) {
        showToast('Agrega al menos un producto primero');
        return;
    }
    const store = getCurrentStore();
    const totalUsd = state.cart.reduce((acc, i) => acc + i.price * i.qty, 0);
    const wallet = document.getElementById('checkout-payment-method')?.value || 'Pago Móvil Bs.';
    const ref = document.getElementById('checkout-payment-ref')?.value.trim() || 'PEND-REF';
    const pin = String(Math.floor(1000 + Math.random() * 9000));

    state.buyerOrders.unshift({
        id: 'ORD-' + pin,
        store_id: store.id,
        storeName: store.name,
        totalUsd,
        pin,
        status: 'Pendiente Verificación'
    });

    state.cashRegisterEntries.unshift({
        id: Date.now(),
        store_id: store.id,
        desc: `Pedido Web #${pin} (${state.buyerProfile.alias})`,
        wallet,
        ref,
        amountUsd: totalUsd,
        status: 'PENDING',
        date: 'Ahora mismo'
    });

    VendePlusAPI.syncTable('orders', store.id, { pin, totalUsd, wallet, ref });
    state.cart = [];
    renderCartDrawer();
    toggleCartDrawer(false);
    showToast(`✅ Pedido #${pin} enviado a WhatsApp y registrado en Caja`);
}

function saveBuyerProfile() {
    const alias = document.getElementById('buyer-alias-input')?.value.trim();
    const city = document.getElementById('buyer-city-input')?.value.trim();
    if (alias) state.buyerProfile.alias = alias;
    if (city) state.buyerProfile.city = city;
    renderBuyerProfile();
    saveVendePlusStorage();
    showToast('✅ Perfil actualizado');
}

function renderBuyerProfile() {
    const aEl = document.getElementById('buyer-alias-display');
    const cEl = document.getElementById('buyer-city-display');
    if (aEl) aEl.textContent = state.buyerProfile.alias;
    if (cEl) cEl.textContent = state.buyerProfile.city;

    const wList = document.getElementById('buyer-wishlist-list');
    if (wList) {
        const favItems = [];
        Object.values(STORES_DB).forEach(s => s.products.forEach(p => {
            if (state.wishlist.includes(p.id)) favItems.push(p);
        }));
        wList.innerHTML = favItems.map(p => `<div class="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center"><span>${p.name}</span><button onclick="addToCart('${p.id}')" class="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold">Pedir</button></div>`).join('');
    }

    const fList = document.getElementById('buyer-followed-list');
    if (fList) {
        fList.innerHTML = state.followedStores.map(id => {
            const s = STORES_DB[id];
            return s ? `<div class="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center"><span><b>${s.name}</b></span><button onclick="openStoreById('${s.id}')" class="px-2.5 py-1 rounded-lg bg-slate-800 text-sky-300 font-bold">Abrir</button></div>` : '';
        }).join('');
    }

    const oList = document.getElementById('buyer-orders-list');
    if (oList) {
        oList.innerHTML = state.buyerOrders.map(o => `
            <div class="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <div><b class="text-white">${o.storeName}</b><span class="block text-slate-400">$${o.totalUsd.toFixed(2)} • ${o.status}</span></div>
                <span class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-black">PIN: ${o.pin}</span>
            </div>
        `).join('');
    }
}

// =====================================================================
// PANEL PRIVADO DEL COMERCIANTE: CONCILIACIÓN DE CAJA & ESCUDO CAMBIARIO
// =====================================================================
function switchAdminSubTab(tab) {
    ['finances', 'products', 'pro', 'design'].forEach(t => {
        document.getElementById(`admin-panel-${t}`)?.classList.toggle('hidden', t !== tab);
        const btn = document.getElementById(`atab-${t}`);
        if (!btn) return;
        btn.className = t === tab
            ? 'px-3.5 py-2 rounded-xl text-xs font-black bg-emerald-500 text-slate-950'
            : 'px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-slate-300 border border-slate-700';
    });
    renderAdminPanel();
}

function switchOwnedStore(id) {
    state.currentStoreId = id;
    renderAdminPanel();
    renderStorefront();
}

function togglePaymentVerification(entryId) {
    const entry = state.cashRegisterEntries.find(e => e.id === entryId);
    if (!entry) return;
    entry.status = entry.status === 'VERIFIED' ? 'PENDING' : 'VERIFIED';
    VendePlusAPI.syncTable('cash_register', entry.store_id, entry);
    renderAdminPanel();
    showToast(entry.status === 'VERIFIED' ? '✅ Comprobante verificado y sumado a caja' : '⏳ Movimiento marcado como pendiente');
}

function addFinanceRecord(e) {
    e.preventDefault();
    const store = getCurrentStore();
    const desc = document.getElementById('fin-desc-input')?.value.trim();
    const wallet = document.getElementById('fin-wallet-input')?.value || 'Pago Móvil Bs.';
    const ref = document.getElementById('fin-ref-input')?.value.trim() || 'S/R';
    const amountUsd = parseFloat(document.getElementById('fin-amount-input')?.value || '0');
    if (!desc || amountUsd <= 0) return;

    const record = {
        id: Date.now(),
        store_id: store.id,
        desc,
        wallet,
        ref,
        amountUsd,
        status: 'VERIFIED',
        date: 'Ahora mismo'
    };
    state.cashRegisterEntries.unshift(record);
    e.target.reset();
    VendePlusAPI.syncTable('cash_register', store.id, record);
    renderAdminPanel();
    showToast('✅ Pago registrado y conciliado');
}

function generateDailyCashClosing() {
    const storeEntries = state.cashRegisterEntries.filter(e => e.store_id === state.currentStoreId && e.status === 'VERIFIED');
    const total = storeEntries.reduce((a, b) => a + b.amountUsd, 0);
    showToast(`🧾 Cierre Verificado (${getCurrentStore().name}): $${total.toFixed(2)} (${formatBs(total)})`);
}

function renderAdminPanel() {
    const store = getCurrentStore();
    if (!store) return;

    const switcher = document.getElementById('admin-store-switcher');
    if (switcher) {
        switcher.innerHTML = state.ownedStoreIds.map(id => {
            const s = STORES_DB[id];
            return s ? `<option value="${s.id}" ${s.id === store.id ? 'selected' : ''}>${s.name}</option>` : '';
        }).join('');
    }

    const tag = document.getElementById('admin-plan-tag');
    if (tag) tag.textContent = store.plan;

    const nameIn = document.getElementById('edit-store-name');
    const locIn = document.getElementById('edit-store-location');
    const bioIn = document.getElementById('edit-store-bio');
    if (nameIn) nameIn.value = store.name;
    if (locIn) locIn.value = store.location;
    if (bioIn) bioIn.value = store.bio;

    // Aislamiento Multi-Tenant por store_id en Caja
    const storeEntries = state.cashRegisterEntries.filter(e => e.store_id === store.id);
    const verifiedEntries = storeEntries.filter(e => e.status === 'VERIFIED');
    const totalVerifiedUsd = verifiedEntries.reduce((acc, e) => acc + e.amountUsd, 0);

    // Escudo Cambiario: Reserva de reposición en USDT (65% costo mercancía ajustado por brecha BCV/USDT)
    const gapFactor = state.binanceRate / state.bcvRate;
    const replenishUsdt = totalVerifiedUsd * 0.65 * gapFactor;
    const netMarginUsd = Math.max(0, totalVerifiedUsd - (totalVerifiedUsd * 0.65));

    document.getElementById('fin-total-usd').textContent = '$' + totalVerifiedUsd.toFixed(2).replace('.', ',');
    document.getElementById('fin-total-bs').textContent = formatBs(totalVerifiedUsd);
    document.getElementById('fin-replenish-usdt').textContent = replenishUsdt.toFixed(2).replace('.', ',') + ' USDT';
    document.getElementById('fin-net-margin').textContent = '$' + netMarginUsd.toFixed(2).replace('.', ',');

    const sumWallet = (wKey) => verifiedEntries
        .filter(e => e.wallet.includes(wKey))
        .reduce((acc, e) => acc + e.amountUsd, 0);

    document.getElementById('wallet-pm-total').textContent = '$' + sumWallet('Pago Móvil').toFixed(2);
    document.getElementById('wallet-zelle-total').textContent = '$' + sumWallet('Zelle').toFixed(2);
    document.getElementById('wallet-binance-total').textContent = '$' + sumWallet('Binance').toFixed(2);
    document.getElementById('wallet-cash-total').textContent = '$' + sumWallet('Efectivo').toFixed(2);

    const fList = document.getElementById('finance-entries-list');
    if (fList) {
        fList.innerHTML = storeEntries.map(e => `
            <div class="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <b class="text-white">${e.desc}</b>
                    <span class="block text-slate-400">${e.wallet} • Ref: <b class="text-sky-300">${e.ref}</b> • ${e.date}</span>
                </div>
                <div class="flex items-center gap-2">
                    <span class="font-black text-emerald-400 tabular-nums">$${e.amountUsd.toFixed(2)}</span>
                    <button onclick="togglePaymentVerification(${e.id})" class="px-2.5 py-1 rounded-xl font-black text-[11px] ${e.status === 'VERIFIED' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-amber-400/20 text-amber-300 border border-amber-400/40'}">
                        ${e.status === 'VERIFIED' ? '✅ Verificado' : '⏳ Pendiente'}
                    </button>
                </div>
            </div>
        `).join('');
    }

    const pList = document.getElementById('admin-products-list');
    if (pList) {
        pList.innerHTML = store.products.map(p => `
            <div class="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
                <div><b class="text-white block">${p.name}</b><span class="text-emerald-400">$${p.price.toFixed(2)}</span></div>
                <button onclick="deleteStoreProduct('${p.id}')" class="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 font-bold">Borrar</button>
            </div>
        `).join('');
    }
}

function handleAddNewProduct(e) {
    e.preventDefault();
    const store = getCurrentStore();
    const name = document.getElementById('new-prod-name')?.value.trim();
    const price = parseFloat(document.getElementById('new-prod-price')?.value || '0');
    const badge = document.getElementById('new-prod-badge')?.value.trim() || 'Disponible';
    const img = document.getElementById('new-prod-img')?.value.trim() || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
    if (!name || price <= 0) return;

    const prod = { id: 'prod-' + Date.now(), store_id: store.id, name, price, badge, img };
    store.products.unshift(prod);
    e.target.reset();
    VendePlusAPI.syncTable('products', store.id, prod);
    renderAdminPanel();
    renderStorefront();
    showToast(`📦 "${name}" agregado a ${store.name}`);
}

function deleteStoreProduct(prodId) {
    const store = getCurrentStore();
    store.products = store.products.filter(p => p.id !== prodId);
    saveVendePlusStorage();
    renderAdminPanel();
    renderStorefront();
    showToast('🗑️ Producto eliminado');
}

function updateStoreIdentity() {
    const store = getCurrentStore();
    const nameVal = document.getElementById('edit-store-name')?.value.trim();
    const locVal = document.getElementById('edit-store-location')?.value.trim();
    const bioVal = document.getElementById('edit-store-bio')?.value.trim();
    if (nameVal) store.name = nameVal;
    if (locVal) store.location = locVal;
    if (bioVal) store.bio = bioVal;
    saveVendePlusStorage();
    renderStorefront();
}

function handleCreateNewStore(e) {
    e.preventDefault();
    const name = document.getElementById('onb-store-name')?.value.trim();
    const city = document.getElementById('onb-store-city')?.value.trim();
    const bio = document.getElementById('onb-store-bio')?.value.trim();
    if (!name || !city) return;
    const newId = 'store-' + Date.now();
    STORES_DB[newId] = {
        id: newId,
        store_id: newId,
        category: 'general',
        name,
        city: city.split(',')[0].trim(),
        location: city,
        bio,
        cover: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80',
        logo: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=300&q=80',
        plan: 'Emprendedor ($19/mes)',
        tierCode: 'EMPRENDEDOR',
        expiresAt: '2027-03-01',
        suspended: false,
        followers: 1,
        marqueeText: `🚚 Bienvenidos a ${name} • Pago Móvil BCV, Zelle y Binance USDT`,
        products: [
            { id: 'sp-' + Date.now(), store_id: newId, name: 'Producto Destacado Inauguración', price: 19.99, badge: 'Nuevo', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80' }
        ],
        posts: []
    };
    state.ownedStoreIds.push(newId);
    state.currentStoreId = newId;
    e.target.reset();
    VendePlusAPI.syncTable('stores', newId, STORES_DB[newId]);
    setActiveView('profile');
    showToast(`🚀 Sucursal "${name}" creada`);
}

// =====================================================================
// ESTRATEGIA IA EN 2 NIVELES & PAUSA INTELIGENTE 30 MINUTOS
// =====================================================================
function saveAiLevel1Config() {
    state.aiLevel1Rules = document.getElementById('ai-level1-rules')?.value.trim() || state.aiLevel1Rules;
    saveVendePlusStorage();
    showToast('🤖 Reglas del Copiloto Web Nivel 1 guardadas');
}

function toggleSmartHumanPause(checked) {
    state.smartHumanPauseEnabled = checked;
    saveVendePlusStorage();
    showToast(checked ? '⏸️ Pausa Inteligente de 30 min habilitada' : 'Pausa automática desactivada');
}

function simulateHumanTakeover() {
    state.humanPausedUntil = Date.now() + 30 * 60 * 1000;
    const ind = document.getElementById('human-pause-indicator');
    if (ind) {
        ind.textContent = '⏸️ Pausado 30 min (Humano en Chat)';
        ind.className = 'px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 font-black text-[10px]';
    }
    showToast('🙋 Intervención humana detectada: Bot WhatsApp pausado por 30 minutos');
}

function resumeWhatsAppBotNow() {
    state.humanPausedUntil = null;
    const ind = document.getElementById('human-pause-indicator');
    if (ind) {
        ind.textContent = '🟢 Bot Activo';
        ind.className = 'px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 font-black text-[10px]';
    }
    showToast('▶️ Agente WhatsApp VIP reanudado');
}

function toggleAiSellerChat() {
    document.getElementById('ai-seller-chat-window')?.classList.toggle('hidden');
}

function sendQuickAiQuestion(q) {
    appendAiMessage('user', q);
    setTimeout(() => {
        const lower = q.toLowerCase();
        let reply = `¡Hola! Soy el Copiloto IA de ${getCurrentStore().name}. Todos nuestros precios están sincronizados a tasa BCV (${state.bcvRate.toFixed(2)} Bs./$) y USDT (${state.binanceRate.toFixed(2)} Bs./$).`;
        if (lower.includes('aveo') || lower.includes('compatib')) {
            reply = '✅ Sí, tenemos disponible el Kit Correa de Tiempo Gates ($48,00) y Pastillas Cerámicas ($26,00) 100% compatibles con Chevrolet Aveo 2005–2014.';
        } else if (lower.includes('tasa')) {
            reply = `💱 Tasas del día: 🇺🇸 BCV ${state.bcvRate.toFixed(2)} Bs. | 🇪🇺 Euro ${state.eurRate.toFixed(2)} Bs. | 🟡 Binance USDT ${state.binanceRate.toFixed(2)} Bs.`;
        } else if (lower.includes('carrito')) {
            const firstProd = getCurrentStore().products[0];
            if (firstProd) addToCart(firstProd.id);
            reply = `🛒 Agregué "${firstProd.name}" a tu carrito. Haz clic en el botón Carrito arriba para finalizar tu pedido por WhatsApp.`;
        }
        appendAiMessage('ai', reply);
    }, 280);
}

function handleAiSellerSubmit(e) {
    e.preventDefault();
    const input = document.getElementById('ai-seller-input');
    const msg = input?.value.trim();
    if (!msg) return;
    input.value = '';
    sendQuickAiQuestion(msg);
}

function appendAiMessage(sender, text) {
    const box = document.getElementById('ai-seller-messages');
    if (!box) return;
    const div = document.createElement('div');
    div.className = sender === 'user'
        ? 'p-2.5 rounded-2xl bg-blue-600 text-white ml-8'
        : 'p-2.5 rounded-2xl bg-slate-800/90 text-slate-200 mr-6';
    div.textContent = text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
}

// =====================================================================
// PANEL MAESTRO NOVACLICK (ADMIN SAAS — SUSCRIPCIONES Y SUSPENSIÓN)
// =====================================================================
function openNovaClickModal() {
    document.getElementById('novaclick-modal')?.classList.remove('hidden');
    renderNovaClickTenants();
}
function closeNovaClickModal() {
    document.getElementById('novaclick-modal')?.classList.add('hidden');
}

function renderNovaClickTenants() {
    const list = document.getElementById('novaclick-tenants-list');
    if (!list) return;
    list.innerHTML = Object.values(STORES_DB).map(st => `
        <div class="p-3.5 rounded-2xl bg-slate-950 border ${st.suspended ? 'border-rose-500/50' : 'border-slate-800'} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
                <div class="flex items-center gap-2">
                    <b class="text-white text-sm">${st.name}</b>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${st.suspended ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'}">
                        ${st.suspended ? '⏸️ Suspendida por Falta de Pago' : '🟢 Activa'}
                    </span>
                </div>
                <p class="text-slate-400 mt-0.5">ID: <code>${st.id}</code> • Vence: <b class="text-slate-200">${st.expiresAt}</b></p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <select onchange="changeTenantPlan('${st.id}', this.value)" class="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-amber-300 font-bold">
                    <option value="Emprendedor ($19/mes)" ${st.plan.includes('19') ? 'selected' : ''}>Emprendedor ($19)</option>
                    <option value="Pro Taller ($35/mes)" ${st.plan.includes('35') ? 'selected' : ''}>Pro ($35)</option>
                    <option value="VIP Total IA ($55/mes)" ${st.plan.includes('55') ? 'selected' : ''}>VIP Total ($55)</option>
                </select>
                <button onclick="toggleTenantSuspension('${st.id}')" class="px-3 py-1.5 rounded-xl font-black ${st.suspended ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'}">
                    ${st.suspended ? '▶️ Reactivar' : '⏸️ Suspender'}
                </button>
            </div>
        </div>
    `).join('');
}

function changeTenantPlan(storeId, newPlan) {
    const st = STORES_DB[storeId];
    if (!st) return;
    st.plan = newPlan;
    st.tierCode = newPlan.includes('55') ? 'VIP' : (newPlan.includes('35') ? 'PRO' : 'EMPRENDEDOR');
    VendePlusAPI.syncTable('stores', storeId, { plan: newPlan, tierCode: st.tierCode });
    renderNovaClickTenants();
    renderStorefront();
    renderAdminPanel();
    showToast(`👑 Plan actualizado a ${newPlan}`);
}

function toggleTenantSuspension(storeId) {
    const st = STORES_DB[storeId];
    if (!st) return;
    st.suspended = !st.suspended;
    VendePlusAPI.syncTable('stores', storeId, { suspended: st.suspended });
    renderNovaClickTenants();
    renderStorefront();
    renderGlobalHomeFeed();
    showToast(st.suspended ? `⏸️ Tienda "${st.name}" suspendida por renovación` : `✅ Tienda "${st.name}" reactivada`);
}

// Exponer manejadores globales
Object.assign(window, {
    setAppTheme,
    toggleClientPreviewMode,
    setActiveView,
    setUserRole,
    openBcvModal,
    closeBcvModal,
    updateVenezuelaRates,
    setActiveCatalogRateMode,
    convertForeignToBs,
    convertBsToForeign,
    switchStoreTab,
    copyPriceListText,
    quickSendItemToQuoter,
    addInventoryItemToQuote,
    addCustomServiceToQuote,
    removeQuoteItem,
    loadWorkshopDemoPreset,
    renderQuotePreview,
    sendQuoteWhatsApp,
    setHomeFeedFilter,
    renderGlobalHomeFeed,
    handleHomeFeedPrimaryAction,
    openStoreById,
    renderMarketplace,
    toggleFollowCurrentStore,
    contactStoreWhatsApp,
    openShareModal,
    closeShareModal,
    copyStoreShareUrl,
    openBookingModal,
    closeBookingModal,
    submitStoreBooking,
    toggleWishlist,
    addToCart,
    toggleCartDrawer,
    copyPaymentData,
    changeCartQty,
    checkoutOrderWhatsApp,
    saveBuyerProfile,
    switchAdminSubTab,
    switchOwnedStore,
    togglePaymentVerification,
    addFinanceRecord,
    generateDailyCashClosing,
    handleAddNewProduct,
    deleteStoreProduct,
    updateStoreIdentity,
    handleCreateNewStore,
    saveAiLevel1Config,
    toggleSmartHumanPause,
    simulateHumanTakeover,
    resumeWhatsAppBotNow,
    toggleAiSellerChat,
    sendQuickAiQuestion,
    handleAiSellerSubmit,
    openNovaClickModal,
    closeNovaClickModal,
    changeTenantPlan,
    toggleTenantSuspension
});

window.onload = function () {
    loadVendePlusStorage();
    setAppTheme(state.theme || 'fintech');
    if (window.lucide) lucide.createIcons();
    setUserRole('seller');
    setActiveView('home-feed');
    renderCartDrawer();
};
