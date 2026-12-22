// =====================================================================
// LÓGICA PRINCIPAL DE INTERFAZ, EVENTOS Y MÓDULOS PRO DE VENDE+
// =====================================================================

function toggleClientPreviewMode(enable) {
    state.isClientLinkView = !!enable;
    const banner = document.getElementById('client-preview-banner');
    const navbar = document.getElementById('main-navbar');
    const exploreBtn = document.getElementById('btn-store-explore-more');
    if (enable) {
        setActiveView('storefront');
        banner?.classList.remove('hidden');
        navbar?.classList.add('hidden');
        exploreBtn?.classList.add('hidden');
        showToast('🔗 Modo Vista Link Cliente activado (Catálogo directo sin directorio)');
    } else {
        banner?.classList.add('hidden');
        navbar?.classList.remove('hidden');
        if (exploreBtn && state.isRegisteredUser) exploreBtn.classList.remove('hidden');
        showToast('🛠️ Volviste al Modo Editor');
    }
}

function openBookingModal() {
    document.getElementById('booking-modal')?.classList.remove('hidden');
}
function closeBookingModal() {
    document.getElementById('booking-modal')?.classList.add('hidden');
}
function submitStoreBooking(e) {
    e.preventDefault();
    e.target.reset();
    closeBookingModal();
    showToast('📅 ¡Cita agendada! Recibirás confirmación por WhatsApp');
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
    const views = ['home-feed', 'storefront', 'marketplace', 'buyer', 'profile', 'onboarding'];
    views.forEach(v => {
        const el = document.getElementById(`view-${v}`);
        if (el) el.classList.toggle('hidden', v !== viewName);

        const navBtn = document.getElementById(`nav-${v}`);
        if (navBtn) {
            if (v === viewName) {
                navBtn.classList.add('bg-blue-600', 'text-white', 'shadow-md');
                navBtn.classList.remove('text-slate-300');
            } else {
                navBtn.classList.remove('bg-blue-600', 'text-white', 'shadow-md');
                navBtn.classList.add('text-slate-300');
            }
        }
        const mobBtn = document.getElementById(`mob-nav-${v}`);
        if (mobBtn) {
            mobBtn.className = v === viewName
                ? 'shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-600 text-white'
                : 'shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 text-slate-300';
        }
    });

    if (viewName === 'home-feed') renderGlobalHomeFeed();
    if (viewName === 'storefront') renderStorefront();
    if (viewName === 'marketplace') renderMarketplace();
    if (viewName === 'buyer') renderBuyerProfile();
    if (viewName === 'profile') renderAdminPanel();
}

function setUserRole(role) {
    state.userRole = role;
    const btnBuyer = document.getElementById('btn-role-buyer');
    const btnSeller = document.getElementById('btn-role-seller');
    const navBuyer = document.getElementById('nav-buyer');
    const navProfile = document.getElementById('nav-profile');
    const mobBuyer = document.getElementById('mob-nav-buyer');
    const mobProfile = document.getElementById('mob-nav-profile');
    const sfLabel = document.getElementById('nav-storefront-label');
    const onbLabel = document.getElementById('nav-onboarding-label');
    const homeCta = document.getElementById('home-feed-cta-label');

    if (role === 'buyer') {
        if (btnBuyer) btnBuyer.className = 'px-2.5 py-1.5 rounded-lg bg-sky-500 text-slate-950 font-black transition shadow';
        if (btnSeller) btnSeller.className = 'px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white transition';
        if (navBuyer) navBuyer.classList.remove('hidden');
        if (navProfile) navProfile.classList.add('hidden');
        if (mobBuyer) mobBuyer.classList.remove('hidden');
        if (mobProfile) mobProfile.classList.add('hidden');
        if (sfLabel) sfLabel.textContent = 'Tienda Pública';
        if (onbLabel) onbLabel.textContent = 'Crear Página';
        if (homeCta) homeCta.textContent = '🧭 Explorar Tiendas';

        if (state.currentView === 'profile' || state.currentView === 'onboarding') {
            setActiveView('home-feed');
        }
        showToast('🛍️ Modo Comprar Activo');
    } else {
        if (btnSeller) btnSeller.className = 'px-2.5 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-black transition shadow';
        if (btnBuyer) btnBuyer.className = 'px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white transition';
        if (navBuyer) navBuyer.classList.add('hidden');
        if (navProfile) navProfile.classList.remove('hidden');
        if (mobBuyer) mobBuyer.classList.add('hidden');
        if (mobProfile) mobProfile.classList.remove('hidden');
        if (sfLabel) sfLabel.textContent = 'Mi Tienda Pública';
        if (onbLabel) onbLabel.textContent = 'Sucursal';
        if (homeCta) homeCta.textContent = '📢 Publicar en mi Feed';

        if (state.currentView === 'buyer' || state.currentView === 'onboarding') {
            setActiveView('profile');
        }
        showToast('🏪 Modo Vender Activo • Panel listo');
    }
}

// =====================================================================
// CALCULADORA MULTI-TASA VENEZUELA (BCV • EURO • BINANCE)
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
    renderGlobalHomeFeed();
    renderCartDrawer();
    saveVendePlusStorage();
}
function setActiveCatalogRateMode(mode) {
    state.activeRateMode = mode;
    const hud = document.getElementById('hud-bcv-val');
    if (hud) hud.textContent = getEffectiveCatalogRate().toFixed(2).replace('.', ',');
    convertForeignToBs();
    renderStorefront();
    renderGlobalHomeFeed();
    renderCartDrawer();
    saveVendePlusStorage();
    const labels = { bcv: 'Dólar BCV', eur: 'Euro BCV', binance: 'Binance USDT' };
    showToast(`💱 Catálogo sincronizado con tasa ${labels[mode]}`);
}
function convertForeignToBs() {
    const amount = parseFloat(document.getElementById('calc-usd-input')?.value || '0');
    const activeRate = getEffectiveCatalogRate();
    const bsEl = document.getElementById('calc-bs-input');
    if (bsEl) bsEl.value = (amount * activeRate).toFixed(2);

    const pBcv = document.getElementById('conv-preview-bcv');
    const pEur = document.getElementById('conv-preview-eur');
    const pBin = document.getElementById('conv-preview-binance');
    if (pBcv) pBcv.textContent = 'Bs. ' + (amount * state.bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (pEur) pEur.textContent = 'Bs. ' + (amount * state.eurRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (pBin) pBin.textContent = 'Bs. ' + (amount * state.binanceRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function convertBsToForeign() {
    const bs = parseFloat(document.getElementById('calc-bs-input')?.value || '0');
    const activeRate = getEffectiveCatalogRate();
    const usdEl = document.getElementById('calc-usd-input');
    const amount = bs / activeRate;
    if (usdEl) usdEl.value = amount.toFixed(2);

    const pBcv = document.getElementById('conv-preview-bcv');
    const pEur = document.getElementById('conv-preview-eur');
    const pBin = document.getElementById('conv-preview-binance');
    if (pBcv) pBcv.textContent = 'Bs. ' + (amount * state.bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (pEur) pEur.textContent = 'Bs. ' + (amount * state.eurRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (pBin) pBin.textContent = 'Bs. ' + (amount * state.binanceRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// =====================================================================
// RENDERIZADO DE TIENDA, ANIMACIONES DE REBOTE Y CATÁLOGO
// =====================================================================
function toggleLiveShoppingPanel() {
    document.getElementById('live-shopping-expanded')?.classList.toggle('hidden');
}

function addFeaturedLiveProduct() {
    const store = getCurrentStore();
    if (store && store.products.length > 0) {
        addToCart(store.products[0].id);
    }
}

function switchStoreTab(tab) {
    const tabs = ['catalog', 'top', 'pricelist', 'feed', 'reviews'];
    tabs.forEach(t => {
        document.getElementById(`store-panel-${t}`)?.classList.toggle('hidden', t !== tab);
        const btn = document.getElementById(`stab-${t}`);
        if (!btn) return;
        btn.className = t === tab
            ? 'shrink-0 px-3.5 py-2.5 rounded-xl text-xs font-black bg-blue-600 text-white'
            : 'shrink-0 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-slate-900 text-slate-300 border border-slate-700';
    });
}

function copyPriceListText() {
    const store = getCurrentStore();
    const lines = store.products.map(p => `• ${p.name}: $${p.price.toFixed(2)} (${formatBs(p.price)})`);
    const text = `📋 *LISTA DE PRECIOS — ${store.name}*\n${lines.join('\n')}`;
    navigator.clipboard?.writeText(text);
    showToast('📋 Lista de precios copiada para WhatsApp');
}

function renderStorefront() {
    const store = getCurrentStore();
    if (!store) return;

    const titleEl = document.getElementById('store-title-heading');
    const bioEl = document.getElementById('store-bio-text');
    const locEl = document.getElementById('store-location-text');
    const locCardEl = document.getElementById('store-location-card-text');
    const folEl = document.getElementById('store-followers-count');
    const covEl = document.getElementById('store-cover-img');
    const logEl = document.getElementById('store-logo-img');
    const marqEl = document.getElementById('store-marquee-text');
    const proBadge = document.getElementById('store-pro-badge');
    const exploreBtn = document.getElementById('btn-store-explore-more');

    if (exploreBtn) {
        const showExplore = state.isRegisteredUser && !state.isClientLinkView;
        exploreBtn.classList.toggle('hidden', !showExplore);
    }
    if (titleEl) titleEl.textContent = store.name;
    if (bioEl) bioEl.textContent = store.bio;
    if (locEl) locEl.textContent = store.location;
    if (locCardEl) locCardEl.textContent = store.location;
    if (folEl) folEl.textContent = store.followers.toLocaleString('es-VE');
    if (covEl) covEl.src = store.cover;
    if (logEl) logEl.src = store.logo;
    if (marqEl) marqEl.textContent = store.marqueeText;
    if (proBadge) proBadge.classList.toggle('hidden', store.plan !== 'PRO');
    document.getElementById('store-pro-verified-banner')?.classList.toggle('hidden', store.plan !== 'PRO');
    document.getElementById('store-bottom-vendeplus-bar')?.classList.toggle('hidden', store.plan === 'PRO');

    renderStoreAmbientAnimation();

    const query = (document.getElementById('store-search-input')?.value || '').toLowerCase();
    const grid = document.getElementById('store-products-grid');
    const filtered = store.products.filter(p => p.name.toLowerCase().includes(query));

    if (grid) {
        grid.innerHTML = filtered.map(p => {
            const isFav = state.wishlist.includes(p.id);
            return `
                <div class="store-dynamic-card rounded-3xl overflow-hidden border flex flex-col justify-between">
                    <div class="relative h-48 bg-slate-900 overflow-hidden">
                        <img src="${p.img}" alt="${p.name}" class="w-full h-full object-cover hover:scale-105 transition duration-500">
                        <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-[10px] font-black text-emerald-300 border border-emerald-500/30">${p.badge || 'Disponible'}</span>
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
                        <button onclick="addToCart('${p.id}')" class="store-buy-btn w-full py-2.5 rounded-xl text-white text-xs font-black transition hover:brightness-110">
                            🛒 Agregar al Carrito
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    const topGrid = document.getElementById('store-top-products-grid');
    if (topGrid) {
        topGrid.innerHTML = store.products.slice(0, 3).map((p, idx) => `
            <div class="store-dynamic-card rounded-3xl p-4 border flex items-center gap-3">
                <span class="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-300 font-black text-xs flex items-center justify-center shrink-0">#${idx + 1}</span>
                <img src="${p.img}" class="w-16 h-16 rounded-2xl object-cover shrink-0">
                <div class="flex-1 min-w-0">
                    <h4 class="font-black text-xs store-text-primary truncate">${p.name}</h4>
                    <p class="text-sm font-black store-accent-text tabular-nums mt-0.5">$${p.price.toFixed(2)} • <span class="text-emerald-400 text-xs">${formatBs(p.price)}</span></p>
                    <button onclick="addToCart('${p.id}')" class="mt-1.5 px-3 py-1 rounded-lg store-buy-btn text-white text-[11px] font-black">Pedir Ahora</button>
                </div>
            </div>
        `).join('');
    }

    const priceTbody = document.getElementById('store-pricelist-tbody');
    if (priceTbody) {
        priceTbody.innerHTML = store.products.map(p => `
            <tr>
                <td class="py-2.5 px-2 font-bold store-text-primary">${p.name}</td>
                <td class="py-2.5 px-2"><span class="px-2 py-0.5 rounded bg-slate-800 text-sky-300 text-[10px] font-bold">${p.badge || 'Stock'}</span></td>
                <td class="py-2.5 px-2 font-black store-accent-text tabular-nums">$${p.price.toFixed(2)}</td>
                <td class="py-2.5 px-2 font-black text-emerald-400 tabular-nums">${formatBs(p.price)}</td>
                <td class="py-2.5 px-2 text-right"><button onclick="addToCart('${p.id}')" class="px-2.5 py-1 rounded-lg store-buy-btn text-white text-[11px] font-bold">+ Carrito</button></td>
            </tr>
        `).join('');
    }

    const revList = document.getElementById('store-reviews-list');
    if (revList) {
        revList.innerHTML = `
            <div class="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
                <div class="flex justify-between"><b class="text-white">Carlos Mendoza • Compra Verificada</b><span class="text-amber-400">⭐⭐⭐⭐⭐</span></div>
                <p class="text-slate-300 mt-1">Excelente atención y cálculo exacto al instante. Entrega rápida y segura.</p>
            </div>
            <div class="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
                <div class="flex justify-between"><b class="text-white">Valentina Rojas • Compra Verificada</b><span class="text-amber-400">⭐⭐⭐⭐⭐</span></div>
                <p class="text-slate-300 mt-1">Muy cómodo pagar por Pago Móvil o Binance sin complicaciones. Recomendados 100%.</p>
            </div>
        `;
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
                <div class="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                    <button onclick="likeStorePost('${store.id}', '${post.id}')" class="font-bold text-sky-400">👍 Me gusta (${post.likes})</button>
                    <button onclick="openShareModal()" class="font-bold text-slate-400 hover:text-white">📤 Compartir</button>
                </div>
            </div>
        `).join('');
    }
}

function renderStoreAmbientAnimation() {
    const store = getCurrentStore();
    const container = document.getElementById('store-ambient-animation');
    if (!container) return;
    if (window.__coverBounceRaf) {
        cancelAnimationFrame(window.__coverBounceRaf);
        window.__coverBounceRaf = null;
    }
    container.innerHTML = '';

    const animType = store.animation || 'none';
    const animMotion = store.animMotion || 'bounce';
    const customText = (store.animText || '').trim();

    if (animType === 'snow' || animType === 'hearts' || animType === 'tech') {
        const icon = animType === 'snow' ? '❄️' : (animType === 'hearts' ? '❤️' : '⚡');
        for (let i = 0; i < 18; i++) {
            const el = document.createElement('span');
            el.className = 'ambient-snow text-sm drop-shadow';
            el.textContent = icon;
            el.style.left = (2 + Math.random() * 94) + '%';
            el.style.animationDuration = (3.2 + Math.random() * 3.5) + 's';
            el.style.animationDelay = (-Math.random() * 4) + 's';
            container.appendChild(el);
        }
    }

    if (customText) {
        const badge = document.createElement('div');
        badge.textContent = customText;
        badge.onclick = () => showToast(`✨ ${customText}`);

        if (animMotion === 'bounce' || animMotion === 'corners') {
            badge.className = 'ambient-dvd-bounce px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-sky-400/70 text-xs font-black text-sky-300 shadow-lg backdrop-blur-md';
            container.appendChild(badge);

            const neonColors = ['#38BDF8', '#10B981', '#F59E0B', '#E879F9', '#60A5FA'];
            let colorIdx = 0;
            let x = 24;
            let y = 48;
            let vx = animMotion === 'corners' ? 2.1 : 1.5;
            let vy = animMotion === 'corners' ? 1.5 : 1.1;
            let paused = false;

            badge.onmouseenter = () => { paused = true; };
            badge.onmouseleave = () => { paused = false; };

            function stepBounce() {
                if (!document.body.contains(badge)) return;
                if (!paused) {
                    const maxW = Math.max(40, container.clientWidth - badge.offsetWidth - 6);
                    const maxH = Math.max(40, container.clientHeight - badge.offsetHeight - 6);
                    x += vx;
                    y += vy;
                    let hit = false;
                    if (x <= 6) { x = 6; vx = Math.abs(vx); hit = true; }
                    else if (x >= maxW) { x = maxW; vx = -Math.abs(vx); hit = true; }
                    if (y <= 6) { y = 6; vy = Math.abs(vy); hit = true; }
                    else if (y >= maxH) { y = maxH; vy = -Math.abs(vy); hit = true; }

                    if (hit) {
                        colorIdx = (colorIdx + 1) % neonColors.length;
                        badge.style.borderColor = neonColors[colorIdx];
                        badge.style.color = neonColors[colorIdx];
                    }
                    badge.style.transform = `translate3d(${x}px, ${y}px, 0)`;
                }
                window.__coverBounceRaf = requestAnimationFrame(stepBounce);
            }
            window.__coverBounceRaf = requestAnimationFrame(stepBounce);
        } else if (animMotion === 'sweep') {
            badge.className = 'ambient-sweep absolute bottom-12 px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-emerald-400/70 text-xs font-black text-emerald-300 shadow-lg';
            container.appendChild(badge);
        } else {
            badge.className = 'ambient-float absolute bottom-5 right-5 px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-sky-400/70 text-xs font-black text-sky-300 shadow-lg';
            container.appendChild(badge);
        }
    }
}

// =====================================================================
// INICIO GLOBAL, EXPLORAR TIENDAS, COMPRADOR Y CARRITO
// =====================================================================
function setHomeFeedFilter(filter) {
    state.homeFeedFilter = filter;
    ['global', 'following', 'offers'].forEach(f => {
        const btn = document.getElementById(`feed-filter-${f}`);
        if (!btn) return;
        btn.className = f === filter
            ? 'px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white shadow transition'
            : 'px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-slate-300 border border-slate-700 hover:text-white transition';
    });
    renderGlobalHomeFeed();
}

function renderGlobalHomeFeed() {
    const container = document.getElementById('global-home-feed-list');
    if (!container) return;
    const cityFilter = document.getElementById('home-feed-city-select')?.value || 'ALL';
    const allPosts = [];

    Object.values(STORES_DB).forEach(st => {
        if (cityFilter !== 'ALL' && st.city !== cityFilter) return;
        if (state.homeFeedFilter === 'following' && !state.followedStores.includes(st.id)) return;
        (st.posts || []).forEach(p => {
            allPosts.push({ store: st, post: p });
        });
    });

    if (allPosts.length === 0) {
        container.innerHTML = `<div class="col-span-full fb-card rounded-3xl p-8 text-center text-xs text-slate-400">No hay publicaciones con este filtro actualmente.</div>`;
        return;
    }

    container.innerHTML = allPosts.map(({ store, post }) => `
        <article class="fb-card rounded-3xl p-4 sm:p-5 space-y-3">
            <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2.5 cursor-pointer" onclick="openStoreById('${store.id}')">
                    <img src="${store.logo}" class="w-10 h-10 rounded-xl object-cover border border-slate-700">
                    <div>
                        <div class="flex items-center gap-1.5">
                            <h3 class="text-sm font-black text-white hover:text-sky-400">${store.name}</h3>
                            ${store.plan === 'PRO' ? '<span class="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[9px] font-black">PRO</span>' : ''}
                        </div>
                        <p class="text-[11px] text-slate-400">📍 ${store.city} • ${post.time || 'Reciente'}</p>
                    </div>
                </div>
                <button onclick="openStoreById('${store.id}')" class="px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-sky-300 hover:text-white border border-blue-500/30 text-xs font-black transition">Ver Tienda</button>
            </div>
            <p class="text-xs sm:text-sm text-slate-200 leading-relaxed">${post.text}</p>
            ${post.img ? `<img src="${post.img}" onclick="openStoreById('${store.id}')" class="w-full h-52 object-cover rounded-2xl cursor-pointer border border-slate-800">` : ''}
            <div class="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                <button onclick="likeStorePost('${store.id}', '${post.id}')" class="font-bold text-sky-400 hover:text-sky-300">👍 Me gusta (${post.likes})</button>
                <button onclick="openShareModal()" class="font-bold text-slate-400 hover:text-white">📤 Compartir</button>
            </div>
        </article>
    `).join('');
}

function likeStorePost(storeId, postId) {
    const st = STORES_DB[storeId];
    const post = st?.posts?.find(p => p.id === postId);
    if (post) {
        post.likes += 1;
        renderGlobalHomeFeed();
        renderStorefront();
        saveVendePlusStorage();
        showToast('👍 Reacción registrada');
    }
}

function handleHomeFeedPrimaryAction() {
    if (state.userRole === 'seller') {
        setActiveView('profile');
        switchAdminSubTab('feed');
    } else {
        setActiveView('marketplace');
    }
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
                            <div class="flex items-center gap-1.5">
                                <h3 class="text-sm font-black text-white">${s.name}</h3>
                                ${s.plan === 'PRO' ? '<span class="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[9px] font-black">PRO</span>' : ''}
                            </div>
                            <p class="text-[11px] text-slate-400">📍 ${s.city} • ${s.followers.toLocaleString('es-VE')} seguidores</p>
                        </div>
                    </div>
                    <p class="text-xs text-slate-300 line-clamp-2">${s.bio}</p>
                </div>
            </div>
            <div class="p-4 pt-0">
                <button onclick="openStoreById('${s.id}')" class="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black">Entrar al Catálogo</button>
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
        if (btn) btn.textContent = '+ Seguir Tienda';
        showToast('Dejaste de seguir esta tienda');
    } else {
        state.followedStores.push(id);
        if (btn) btn.textContent = 'Siguiendo ✓';
        showToast('❤️ Ahora sigues esta tienda');
    }
    saveVendePlusStorage();
}

function contactStoreWhatsApp() {
    const store = getCurrentStore();
    showToast(`📲 Abriendo WhatsApp directo con ${store.name}...`);
}

function openShareModal() {
    const store = getCurrentStore();
    const input = document.getElementById('share-store-url-input');
    if (input) input.value = `https://vendeplus.ve/t/${store.id}`;
    document.getElementById('qr-share-modal')?.classList.remove('hidden');
}
function closeShareModal() {
    document.getElementById('qr-share-modal')?.classList.add('hidden');
}
function copyStoreShareUrl() {
    const input = document.getElementById('share-store-url-input');
    if (input) {
        input.select();
        document.execCommand('copy');
        showToast('🔗 Enlace copiado al portapapeles');
    }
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
    showToast(`🛒 "${found.name}" agregado al carrito`);
}

function toggleCartDrawer(open) {
    const drawer = document.getElementById('cart-drawer');
    if (!drawer) return;
    drawer.classList.toggle('hidden', !open);
    if (open) renderCartDrawer();
}

function renderCartDrawer() {
    const badge = document.getElementById('cart-count-badge');
    const totalQty = state.cart.reduce((acc, i) => acc + i.qty, 0);
    if (badge) badge.textContent = totalQty;

    const container = document.getElementById('cart-items-container');
    const usdEl = document.getElementById('cart-total-usd');
    const bsEl = document.getElementById('cart-total-bs');
    const rateLbl = document.getElementById('cart-rate-label');

    const rateLabels = { bcv: 'BCV', eur: 'Euro BCV', binance: 'Binance USDT' };
    if (rateLbl) rateLbl.textContent = rateLabels[state.activeRateMode] || 'BCV';

    const rawUsd = state.cart.reduce((acc, i) => acc + i.price * i.qty, 0);
    const discountUsd = state.activeCoupon ? rawUsd * (state.activeCoupon.pct / 100) : 0;
    const totalUsd = Math.max(0, rawUsd - discountUsd);

    const discRow = document.getElementById('cart-discount-row');
    if (discRow) {
        discRow.classList.toggle('hidden', !state.activeCoupon || rawUsd === 0);
        if (state.activeCoupon) {
            document.getElementById('cart-applied-coupon-name').textContent = `${state.activeCoupon.code} -${state.activeCoupon.pct}%`;
            document.getElementById('cart-discount-usd').textContent = '-$' + discountUsd.toFixed(2).replace('.', ',');
        }
    }

    if (usdEl) usdEl.textContent = '$' + totalUsd.toFixed(2).replace('.', ',');
    if (bsEl) bsEl.textContent = formatBs(totalUsd);

    if (!container) return;
    if (state.cart.length === 0) {
        container.innerHTML = `<p class="text-center text-slate-400 py-10">Tu carrito está vacío.</p>`;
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
    const totalUsd = state.cart.reduce((acc, i) => acc + i.price * i.qty, 0);
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    state.buyerOrders.unshift({
        id: 'ORD-' + pin,
        storeName: getCurrentStore().name,
        totalUsd,
        pin,
        status: 'Confirmado WhatsApp'
    });
    state.cart = [];
    renderCartDrawer();
    toggleCartDrawer(false);
    saveVendePlusStorage();
    showToast(`✅ Pedido generado • PIN de entrega: ${pin}`);
}

function saveBuyerProfile() {
    const alias = document.getElementById('buyer-alias-input')?.value.trim();
    const city = document.getElementById('buyer-city-input')?.value.trim();
    if (alias) state.buyerProfile.alias = alias;
    if (city) state.buyerProfile.city = city;
    renderBuyerProfile();
    saveVendePlusStorage();
    showToast('✅ Perfil de comprador actualizado');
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
        wList.innerHTML = favItems.length
            ? favItems.map(p => `<div class="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center"><span>${p.name}</span><button onclick="addToCart('${p.id}')" class="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold">Comprar</button></div>`).join('')
            : `<p class="text-slate-400">Aún no has guardado productos favoritos.</p>`;
    }

    const fList = document.getElementById('buyer-followed-list');
    if (fList) {
        fList.innerHTML = state.followedStores.map(id => {
            const s = STORES_DB[id];
            return s ? `<div class="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center"><span><b>${s.name}</b> • ${s.city}</span><button onclick="openStoreById('${s.id}')" class="px-2.5 py-1 rounded-lg bg-slate-800 text-sky-300 font-bold">Visitar</button></div>` : '';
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
// PANEL ADMINISTRADOR, DISEÑO, FEED Y SUITE PRO IA
// =====================================================================
function switchMerchantPlan(plan) {
    const store = getCurrentStore();
    store.plan = plan;
    const btnFree = document.getElementById('btn-plan-free');
    const btnPro = document.getElementById('btn-plan-pro');
    const tag = document.getElementById('admin-plan-tag');
    if (plan === 'PRO') {
        if (btnPro) btnPro.className = 'px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black transition whitespace-nowrap';
        if (btnFree) btnFree.className = 'px-3 py-1 rounded-full text-slate-400 hover:text-white transition whitespace-nowrap';
        if (tag) tag.textContent = '👑 Plan PRO IA ($15,99 • Hasta 3 Tiendas)';
        showToast('👑 Plan PRO IA activado (Multitienda hasta 3 sucursales)');
    } else {
        if (btnFree) btnFree.className = 'px-3 py-1 rounded-full bg-blue-600 text-white transition whitespace-nowrap';
        if (btnPro) btnPro.className = 'px-3 py-1 rounded-full text-amber-300 hover:text-amber-200 transition whitespace-nowrap';
        if (tag) tag.textContent = 'Plan Básico (Máx. 1 Tienda)';
        showToast('Plan Básico Gratis activo');
    }
    renderStorefront();
    saveVendePlusStorage();
}

function switchAdminSubTab(tab) {
    ['finances', 'design', 'products', 'feed', 'pro'].forEach(t => {
        document.getElementById(`admin-panel-${t}`)?.classList.toggle('hidden', t !== tab);
        const btn = document.getElementById(`atab-${t}`);
        if (!btn) return;
        btn.className = t === tab
            ? 'px-4 py-2 rounded-xl text-xs font-black bg-emerald-500 text-slate-950'
            : 'px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-slate-300 border border-slate-700';
    });
    renderAdminPanel();
}

function switchOwnedStore(id) {
    state.currentStoreId = id;
    renderAdminPanel();
    renderStorefront();
    showToast(`🏪 Tienda activa: ${getCurrentStore().name}`);
}

function renderAdminPanel() {
    const store = getCurrentStore();
    const switcher = document.getElementById('admin-store-switcher');
    if (switcher) {
        switcher.innerHTML = state.ownedStoreIds.map(id => {
            const s = STORES_DB[id];
            return s ? `<option value="${s.id}" ${s.id === state.currentStoreId ? 'selected' : ''}>${s.name}</option>` : '';
        }).join('');
    }

    const nameIn = document.getElementById('edit-store-name');
    const locIn = document.getElementById('edit-store-location');
    const bioIn = document.getElementById('edit-store-bio');
    if (nameIn && store) nameIn.value = store.name;
    if (locIn && store) locIn.value = store.location;
    if (bioIn && store) bioIn.value = store.bio;

    const incomeEntries = state.financeEntries.filter(e => e.type !== 'EXPENSE');
    const expenseEntries = state.financeEntries.filter(e => e.type === 'EXPENSE');
    const grossUsd = incomeEntries.reduce((acc, e) => acc + e.amountUsd, 0);
    const expUsd = expenseEntries.reduce((acc, e) => acc + e.amountUsd, 0);
    const netUsd = grossUsd - expUsd;

    const fUsd = document.getElementById('fin-total-usd');
    const fBs = document.getElementById('fin-total-bs');
    const fExp = document.getElementById('fin-expenses-usd');
    const fRate = document.getElementById('fin-active-rate');
    if (fUsd) fUsd.textContent = '$' + netUsd.toFixed(2).replace('.', ',');
    if (fBs) fBs.textContent = formatBs(netUsd);
    if (fExp) fExp.textContent = '$' + expUsd.toFixed(2).replace('.', ',');
    if (fRate) fRate.textContent = getEffectiveCatalogRate().toFixed(2).replace('.', ',') + ' Bs.';

    const sumWallet = (wName) => state.financeEntries
        .filter(e => e.wallet.includes(wName))
        .reduce((acc, e) => acc + (e.type === 'EXPENSE' ? -e.amountUsd : e.amountUsd), 0);

    const wPm = document.getElementById('wallet-pm-total');
    const wZelle = document.getElementById('wallet-zelle-total');
    const wBin = document.getElementById('wallet-binance-total');
    const wCash = document.getElementById('wallet-cash-total');
    if (wPm) wPm.textContent = '$' + sumWallet('Pago Móvil').toFixed(2);
    if (wZelle) wZelle.textContent = '$' + sumWallet('Zelle').toFixed(2);
    if (wBin) wBin.textContent = '$' + sumWallet('Binance').toFixed(2);
    if (wCash) wCash.textContent = '$' + sumWallet('Efectivo').toFixed(2);

    const fList = document.getElementById('finance-entries-list');
    if (fList) {
        fList.innerHTML = state.financeEntries.map(e => {
            const isExp = e.type === 'EXPENSE';
            return `
                <div class="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                    <div><b class="text-white">${e.desc}</b><span class="block text-slate-400">${e.wallet} • ${e.date}</span></div>
                    <span class="font-black ${isExp ? 'text-rose-400' : 'text-emerald-400'} tabular-nums">${isExp ? '-' : '+'}$${e.amountUsd.toFixed(2)}</span>
                </div>
            `;
        }).join('');
    }

    const pList = document.getElementById('admin-products-list');
    if (pList && store) {
        pList.innerHTML = store.products.map(p => `
            <div class="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
                <div><b class="text-white block">${p.name}</b><span class="text-emerald-400">$${p.price.toFixed(2)}</span></div>
                <button onclick="deleteStoreProduct('${p.id}')" class="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 font-bold">Borrar</button>
            </div>
        `).join('');
    }

    const feedAdmin = document.getElementById('admin-store-posts-list');
    if (feedAdmin && store) {
        feedAdmin.innerHTML = (store.posts || []).map(post => `
            <div class="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
                <p class="text-slate-200">${post.text}</p>
                <button onclick="deleteStorePost('${post.id}')" class="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 font-bold shrink-0">Eliminar</button>
            </div>
        `).join('');
    }

    syncProSuiteSelectors();
}

function syncProSuiteSelectors() {
    const store = getCurrentStore();
    if (!store) return;
    const opts = store.products.map(p => `<option value="${p.id}">${p.name} ($${p.price.toFixed(2)})</option>`).join('');
    ['pro-m1-product', 'pro-m2-product'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = opts;
    });
}

function simulateWhatsAppCloudReply() {
    const store = getCurrentStore();
    const prod = store.products[0];
    const pm = document.getElementById('pro-m5-pm')?.value || '';
    const zelle = document.getElementById('pro-m5-zelle')?.value || '';
    state.waQuotaUsed = Math.min(1000, state.waQuotaUsed + 1);
    const qEl = document.getElementById('wa-quota-count');
    const barEl = document.getElementById('wa-quota-bar');
    if (qEl) qEl.textContent = state.waQuotaUsed;
    if (barEl) barEl.style.width = Math.max(1, (state.waQuotaUsed / 1000) * 100) + '%';

    const preview = document.getElementById('pro-m5-preview');
    if (preview && prod) {
        preview.textContent = `🤖 *${store.name} — Respuesta Consolidada:*\n📦 Producto: ${prod.name} (Stock Disponible)\n💵 Precio: $${prod.price.toFixed(2)} | ${formatBs(prod.price)}\n📲 Pago Móvil: ${pm}\n🇺🇸 Zelle: ${zelle}`;
    }
    showToast('📲 Respuesta consolidada generada (Cuota Meta actualizada)');
}

function copyWhatsAppWebhook() {
    navigator.clipboard?.writeText('https://api.vendeplus.ve/v1/webhooks/whatsapp-cloud');
    showToast('🔗 URL de Webhook WhatsApp Cloud API copiada');
}

function applyCartCouponCode() {
    const code = (document.getElementById('cart-coupon-input')?.value || '').trim().toUpperCase();
    const found = state.proCoupons.find(c => c.code === code && c.active);
    if (!found) {
        showToast('❌ Código de cupón inválido o inactivo');
        return;
    }
    state.activeCoupon = found;
    renderCartDrawer();
    showToast(`🎟️ Cupón ${found.code} (-${found.pct}%) aplicado al carrito`);
}

function claimFlashOffer() {
    if (state.flashOffer.units > 0) {
        state.flashOffer.units -= 1;
        document.getElementById('flash-offer-stock').textContent = `• ¡Quedan solo ${state.flashOffer.units} unidades!`;
    }
    addFeaturedLiveProduct();
}

function generateAffiliatePromoLink() {
    const store = getCurrentStore();
    const link = `https://vendeplus.ve/t/${store.id}?ref=PROMO5`;
    navigator.clipboard?.writeText(link);
    showToast('🤝 Enlace de revendedor (5% comisión) copiado');
}

function boostStoreToTopHomeFeed() {
    const store = getCurrentStore();
    if (store.posts && store.posts.length > 0) {
        store.posts[0].tag = '🔥 DESTACADO TOP VENEZUELA';
        store.posts[0].likes += 25;
    }
    setActiveView('home-feed');
    showToast(`🚀 ¡${store.name} fijada en el Top del Inicio Global!`);
}

function applyPresetCover(url) {
    const store = getCurrentStore();
    if (!store || !url) return;
    store.cover = url;
    renderStorefront();
    renderMarketplace();
    saveVendePlusStorage();
    showToast('🖼️ Portada actualizada correctamente');
}

function handleLocalImageUpload(event, target) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
        const store = getCurrentStore();
        if (!store) return;
        if (target === 'logo') store.logo = e.target.result;
        else store.cover = e.target.result;
        renderStorefront();
        renderMarketplace();
        saveVendePlusStorage();
        showToast(`✅ ${target === 'logo' ? 'Logo' : 'Portada'} cargado correctamente`);
    };
    reader.readAsDataURL(file);
}

function updateStoreIdentity() {
    const store = getCurrentStore();
    if (!store) return;
    const nameVal = document.getElementById('edit-store-name')?.value.trim();
    const locVal = document.getElementById('edit-store-location')?.value.trim();
    const bioVal = document.getElementById('edit-store-bio')?.value.trim();
    if (nameVal) store.name = nameVal;
    if (locVal) {
        store.location = locVal;
        store.city = locVal.split(',')[0].trim() || store.city;
    }
    if (bioVal) store.bio = bioVal;
    renderStorefront();
    renderMarketplace();
    renderAdminPanel();
    saveVendePlusStorage();
}

function toggleStoreBadges() {
    const cashea = document.getElementById('toggle-badge-cashea')?.checked;
    const booking = document.getElementById('toggle-badge-booking')?.checked;
    const affiliate = document.getElementById('toggle-badge-affiliate')?.checked;
    document.getElementById('store-cashea-badge')?.classList.toggle('hidden', !cashea);
    document.getElementById('store-booking-badge')?.classList.toggle('hidden', !booking);
    document.getElementById('store-affiliate-badge')?.classList.toggle('hidden', !affiliate);
    showToast('🏅 Insignias actualizadas');
}

function applyColorThemePreset(preset) {
    const presets = {
        fintech: { bg: '#060913', card: '#0D1323', accent: '#1877F2', text: '#F8FAFC', subtext: '#94A3B8', btn: '#1877F2' },
        executive: { bg: '#F8FAFC', card: '#FFFFFF', accent: '#0F172A', text: '#0F172A', subtext: '#475569', btn: '#1877F2' },
        gold: { bg: '#120D05', card: '#1E160A', accent: '#F59E0B', text: '#FEF3C7', subtext: '#D97706', btn: '#D97706' },
        neon: { bg: '#0B0618', card: '#150B2E', accent: '#E879F9', text: '#FAF5FF', subtext: '#C084FC', btn: '#9333EA' }
    };
    const p = presets[preset];
    if (!p) return;
    document.getElementById('color-store-bg').value = p.bg;
    document.getElementById('color-store-card').value = p.card;
    document.getElementById('color-store-accent').value = p.accent;
    document.getElementById('color-store-text').value = p.text;
    document.getElementById('color-store-subtext').value = p.subtext;
    document.getElementById('color-store-btn').value = p.btn;
    updateCustomStoreColors();
    showToast(`🎨 Tema "${preset.toUpperCase()}" aplicado`);
}

function updateCustomStoreColors() {
    const root = document.documentElement.style;
    root.setProperty('--store-bg', document.getElementById('color-store-bg')?.value || '#060913');
    root.setProperty('--store-card-bg', document.getElementById('color-store-card')?.value || '#0D1323');
    root.setProperty('--store-accent', document.getElementById('color-store-accent')?.value || '#1877F2');
    root.setProperty('--store-text-primary', document.getElementById('color-store-text')?.value || '#F8FAFC');
    root.setProperty('--store-text-secondary', document.getElementById('color-store-subtext')?.value || '#94A3B8');
    root.setProperty('--store-btn-bg', document.getElementById('color-store-btn')?.value || '#1877F2');
}

function updateStoreTypography(fontVal) {
    document.documentElement.style.setProperty('--store-font', fontVal);
    showToast('🔤 Tipografía del catálogo actualizada');
}

function updateStoreAmbientConfig() {
    const store = getCurrentStore();
    if (!store) return;
    store.animation = document.getElementById('store-ambient-select')?.value || 'none';
    store.animMotion = document.getElementById('store-ambient-motion')?.value || 'bounce';
    store.animText = document.getElementById('store-ambient-text')?.value || '';
    renderStoreAmbientAnimation();
    saveVendePlusStorage();
}

function addFinanceRecord(e) {
    e.preventDefault();
    const type = document.getElementById('fin-type-input')?.value || 'INCOME';
    const desc = document.getElementById('fin-desc-input')?.value.trim();
    const wallet = document.getElementById('fin-wallet-input')?.value || 'Pago Móvil Bs.';
    const amountUsd = parseFloat(document.getElementById('fin-amount-input')?.value || '0');
    if (!desc || amountUsd <= 0) return;
    state.financeEntries.unshift({
        id: Date.now(),
        type,
        desc,
        amountUsd,
        wallet,
        bcv: getEffectiveCatalogRate(),
        date: 'Ahora mismo'
    });
    e.target.reset();
    renderAdminPanel();
    saveVendePlusStorage();
    showToast(type === 'EXPENSE' ? '➖ Egreso registrado en caja' : '➕ Ingreso registrado en caja');
}

function generateDailyCashClosing() {
    const inc = state.financeEntries.filter(e => e.type !== 'EXPENSE').reduce((a, b) => a + b.amountUsd, 0);
    const exp = state.financeEntries.filter(e => e.type === 'EXPENSE').reduce((a, b) => a + b.amountUsd, 0);
    const net = inc - exp;
    showToast(`🧾 Cierre del Día: Neto $${net.toFixed(2)} (${formatBs(net)})`);
}

function handleAddNewProduct(e) {
    e.preventDefault();
    const store = getCurrentStore();
    const name = document.getElementById('new-prod-name')?.value.trim();
    const price = parseFloat(document.getElementById('new-prod-price')?.value || '0');
    const badge = document.getElementById('new-prod-badge')?.value.trim() || 'Nuevo';
    const img = document.getElementById('new-prod-img')?.value.trim() || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
    if (!name || price <= 0) return;
    store.products.unshift({ id: 'prod-' + Date.now(), name, price, badge, img });
    e.target.reset();
    renderAdminPanel();
    renderStorefront();
    saveVendePlusStorage();
    showToast(`📦 "${name}" agregado al catálogo`);
}

function deleteStoreProduct(prodId) {
    const store = getCurrentStore();
    store.products = store.products.filter(p => p.id !== prodId);
    renderAdminPanel();
    renderStorefront();
    saveVendePlusStorage();
    showToast('🗑️ Producto eliminado');
}

function handleCreateStorePost(e) {
    e.preventDefault();
    const store = getCurrentStore();
    const text = document.getElementById('new-post-content')?.value.trim();
    const img = document.getElementById('new-post-img')?.value.trim();
    if (!text) return;
    store.posts.unshift({ id: 'post-' + Date.now(), text, img, likes: 1, time: 'Ahora mismo', tag: 'Novedad' });
    e.target.reset();
    renderAdminPanel();
    renderStorefront();
    renderGlobalHomeFeed();
    saveVendePlusStorage();
    showToast('📢 Publicación compartida en tu Tienda e Inicio Global');
}

function deleteStorePost(postId) {
    const store = getCurrentStore();
    store.posts = store.posts.filter(p => p.id !== postId);
    renderAdminPanel();
    renderStorefront();
    renderGlobalHomeFeed();
    saveVendePlusStorage();
    showToast('🗑️ Publicación eliminada');
}

function handleCreateNewStore(e) {
    e.preventDefault();
    const current = getCurrentStore();
    const maxStores = current?.plan === 'PRO' ? 3 : 1;
    if (state.ownedStoreIds.length >= maxStores) {
        showToast(maxStores === 1
            ? '🔒 Plan Básico permite 1 tienda. Activa PRO IA para gestionar hasta 3 sucursales.'
            : '🔒 Límite máximo de 3 sucursales alcanzado en Plan PRO.');
        return;
    }
    const name = document.getElementById('onb-store-name')?.value.trim();
    const city = document.getElementById('onb-store-city')?.value.trim();
    const bio = document.getElementById('onb-store-bio')?.value.trim();
    if (!name || !city) return;
    const newId = 'store-' + Date.now();
    STORES_DB[newId] = {
        id: newId,
        name,
        city: city.split(',')[0].trim(),
        location: city,
        bio: bio || 'Tienda oficial en VENDE+ Venezuela',
        cover: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80',
        logo: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=300&q=80',
        plan: current?.plan || 'FREE',
        followers: 1,
        marqueeText: `🚚 Bienvenidos a ${name} • Pagos Pago Móvil BCV, Zelle y Binance USDT`,
        animation: 'tech',
        animMotion: 'bounce',
        animText: '✨ Nueva Sucursal',
        products: [
            { id: 'sp-' + Date.now(), name: 'Producto Destacado Inauguración', price: 19.99, badge: 'Nuevo', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80' }
        ],
        posts: []
    };
    state.ownedStoreIds.push(newId);
    state.currentStoreId = newId;
    e.target.reset();
    saveVendePlusStorage();
    setActiveView('profile');
    showToast(`🚀 ¡Sucursal "${name}" creada!`);
}

function runAiPhotoStudio() {
    const res = document.getElementById('ai-photo-result');
    if (res) res.classList.remove('hidden');
    showToast('🪄 Escena de estudio aplicada al catálogo');
}

function generateAiSalesCopy() {
    const store = getCurrentStore();
    const prod = store.products[0];
    const out = document.getElementById('ai-copy-output');
    if (out && prod) {
        out.value = `🔥 ¡Disponible en ${store.name}! ${prod.name} por solo $${prod.price.toFixed(2)} (${formatBs(prod.price)}). Pide hoy por WhatsApp 📲`;
    }
    showToast('✨ Copy comercial generado');
}

function executeAiCopilotCommand() {
    const cmd = (document.getElementById('ai-copilot-cmd')?.value || '').toLowerCase();
    const store = getCurrentStore();
    if (cmd.includes('sube')) {
        const pct = parseFloat(cmd.match(/(\d+)/)?.[1] || '5');
        store.products.forEach(p => p.price = +(p.price * (1 + pct / 100)).toFixed(2));
        showToast(`📈 Precios ajustados +${pct}%`);
    } else if (cmd.includes('baja')) {
        const pct = parseFloat(cmd.match(/(\d+)/)?.[1] || '10');
        store.products.forEach(p => p.price = +(p.price * (1 - pct / 100)).toFixed(2));
        showToast(`📉 Descuento -${pct}% aplicado`);
    } else {
        showToast('🤖 Comando ejecutado en el catálogo');
    }
    renderStorefront();
    renderAdminPanel();
    saveVendePlusStorage();
}

function updateMarqueeFromPro(val) {
    const store = getCurrentStore();
    if (store) store.marqueeText = val;
    const el = document.getElementById('store-marquee-text');
    if (el) el.textContent = val;
    saveVendePlusStorage();
}

function updateMarqueeMotionStyle(style) {
    const wrap = document.getElementById('store-top-marquee');
    if (!wrap) return;
    wrap.classList.remove('banner-motion-pulse', 'banner-motion-wave', 'banner-motion-static');
    if (style === 'pulse') wrap.classList.add('banner-motion-pulse');
    if (style === 'wave') wrap.classList.add('banner-motion-wave');
    if (style === 'static') wrap.classList.add('banner-motion-static');
    showToast('🎞️ Movimiento del banner actualizado');
}

function updateMarqueeColorTheme(theme) {
    const wrap = document.getElementById('store-top-marquee');
    if (!wrap) return;
    wrap.className = 'store-marquee-wrapper text-white py-2 px-4 text-xs font-extrabold border-b border-white/20 ' + (
        theme === 'gold'
            ? 'bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-700'
            : theme === 'rose'
                ? 'bg-gradient-to-r from-rose-700 via-pink-600 to-rose-700'
                : 'bg-gradient-to-r from-blue-700 via-sky-600 to-emerald-600'
    );
}

function copyCouponCode(code) {
    navigator.clipboard?.writeText(code);
    showToast(`🎟️ Cupón ${code} copiado`);
}

function importExpressBatchDemo() {
    const store = getCurrentStore();
    store.products.unshift({
        id: 'batch-' + Date.now(),
        name: 'Combo Importado Express PRO',
        price: 29.99,
        badge: 'Lote Express',
        img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'
    });
    renderStorefront();
    renderAdminPanel();
    saveVendePlusStorage();
    showToast('⚡ Lote importado al catálogo');
}

function calculateWholesaleMargin() {
    const cost = parseFloat(document.getElementById('pro-cost-input')?.value || '0');
    const margin = parseFloat(document.getElementById('pro-margin-input')?.value || '35');
    if (cost <= 0) return;
    const pvp = cost * (1 + margin / 100);
    showToast(`🧮 PVP Recomendado: $${pvp.toFixed(2)} (${formatBs(pvp)})`);
}

function toggleAiSellerChat() {
    document.getElementById('ai-seller-chat-window')?.classList.toggle('hidden');
}

function sendQuickAiQuestion(q) {
    appendAiMessage('user', q);
    setTimeout(() => {
        const cfg = state.aiSellerConfig;
        const greeting = cfg.tone === 'ejecutivo' ? 'Estimado cliente,' : (cfg.tone === 'directo' ? '¡Activo!' : '¡Hola mi pana! 👋');
        let reply = `${greeting} Soy ${cfg.name}. ${cfg.instructions}`;
        if (q.toLowerCase().includes('tasa')) {
            reply = `${greeting} Las tasas sincronizadas hoy son: 🇺🇸 BCV ${state.bcvRate.toFixed(2)} Bs. | 🇪🇺 Euro ${state.eurRate.toFixed(2)} Bs. | 🟡 Binance ${state.binanceRate.toFixed(2)} Bs.`;
        } else if (q.toLowerCase().includes('delivery') || q.toLowerCase().includes('envío')) {
            reply = `${greeting} ${cfg.policy}`;
        }
        appendAiMessage('ai', reply);
    }, 300);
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

function toggleNotificationsPanel() {
    showToast('🔔 Tienes 2 notificaciones nuevas: Tasas Venezuela sincronizadas y 1 nuevo seguidor');
}

// Exponer explícitamente todos los manejadores globales
Object.assign(window, {
    setActiveView,
    setUserRole,
    toggleClientPreviewMode,
    openBookingModal,
    closeBookingModal,
    submitStoreBooking,
    openBcvModal,
    closeBcvModal,
    updateVenezuelaRates,
    setActiveCatalogRateMode,
    convertForeignToBs,
    convertBsToForeign,
    toggleLiveShoppingPanel,
    addFeaturedLiveProduct,
    switchStoreTab,
    copyPriceListText,
    setHomeFeedFilter,
    renderGlobalHomeFeed,
    likeStorePost,
    handleHomeFeedPrimaryAction,
    openStoreById,
    renderMarketplace,
    toggleFollowCurrentStore,
    contactStoreWhatsApp,
    openShareModal,
    closeShareModal,
    copyStoreShareUrl,
    toggleWishlist,
    addToCart,
    toggleCartDrawer,
    changeCartQty,
    checkoutOrderWhatsApp,
    saveBuyerProfile,
    switchMerchantPlan,
    switchAdminSubTab,
    switchOwnedStore,
    simulateWhatsAppCloudReply,
    copyWhatsAppWebhook,
    applyCartCouponCode,
    claimFlashOffer,
    generateAffiliatePromoLink,
    boostStoreToTopHomeFeed,
    applyPresetCover,
    handleLocalImageUpload,
    updateStoreIdentity,
    toggleStoreBadges,
    applyColorThemePreset,
    updateCustomStoreColors,
    updateStoreTypography,
    updateStoreAmbientConfig,
    addFinanceRecord,
    generateDailyCashClosing,
    handleAddNewProduct,
    deleteStoreProduct,
    handleCreateStorePost,
    deleteStorePost,
    handleCreateNewStore,
    runAiPhotoStudio,
    generateAiSalesCopy,
    executeAiCopilotCommand,
    updateMarqueeFromPro,
    updateMarqueeMotionStyle,
    updateMarqueeColorTheme,
    copyCouponCode,
    importExpressBatchDemo,
    calculateWholesaleMargin,
    toggleAiSellerChat,
    sendQuickAiQuestion,
    handleAiSellerSubmit,
    toggleNotificationsPanel
});

window.onload = function () {
    loadVendePlusStorage();
    if (window.lucide) lucide.createIcons();
    setUserRole('seller');
    setActiveView('home-feed');
    renderCartDrawer();
};