// =====================================================================
// CAPA DE SERVICIOS SAAS MULTI-TIENDA (SUPABASE READY + OFFLINE FALLBACK)
// Aislamiento Multi-Tenant por store_id y soporte Modo Sin Luz / Sin Señal
// =====================================================================

const SUPABASE_CONFIG = {
    url: window.VENDEPLUS_SUPABASE_URL || '',
    anonKey: window.VENDEPLUS_SUPABASE_ANON_KEY || '',
    enabled: Boolean(window.VENDEPLUS_SUPABASE_URL && window.VENDEPLUS_SUPABASE_ANON_KEY)
};

// Base de Datos Demo con 2 Comercios Completos: Comercio General + Taller & Repuestos
const STORES_DB = {
    'libreria-el-lector': {
        id: 'libreria-el-lector',
        store_id: 'libreria-el-lector',
        category: 'general',
        name: 'Librería El Lector VE',
        city: 'Maracay',
        location: 'Av. Las Delicias, Maracay, Aragua',
        bio: 'Libros físicos y digitales, desarrollo personal, finanzas y textos universitarios con envíos a toda Venezuela.',
        cover: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1400&q=80',
        logo: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80',
        plan: 'Emprendedor ($19/mes)',
        tierCode: 'EMPRENDEDOR',
        expiresAt: '2027-02-15',
        suspended: false,
        followers: 1840,
        marqueeText: '🚚 Delivery GRATIS en compras mayores a $25 • Pagos por Pago Móvil BCV, Zelle, Euro y Binance USDT • Atención IA 24/7',
        animation: 'snow',
        animMotion: 'bounce',
        animText: '⚡ Envío Gratis Hoy',
        products: [
            { id: 'p1', store_id: 'libreria-el-lector', name: 'Hábitos Atómicos — James Clear', price: 16.99, badge: 'Top Ventas', img: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80' },
            { id: 'p2', store_id: 'libreria-el-lector', name: 'La Psicología del Dinero', price: 18.50, badge: 'Nuevo', img: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=600&q=80' },
            { id: 'p3', store_id: 'libreria-el-lector', name: 'Pack Emprendedor Digital VE', price: 24.99, badge: 'Envío Gratis', img: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80' }
        ],
        posts: [
            { id: 'post-1', text: '📚 ¡Llegó reposición de los libros más buscados de finanzas y negocios! Pide hoy con tasa oficial BCV.', img: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80', likes: 48, time: 'Hace 2 horas', tag: 'Comercio General' }
        ]
    },
    'autopartes-aragua': {
        id: 'autopartes-aragua',
        store_id: 'autopartes-aragua',
        category: 'workshop',
        name: 'AutoPartes & Taller Aragua PRO',
        city: 'Maracay',
        location: 'Av. Bolívar Oeste, Maracay, Aragua',
        bio: 'Repuestos originales, lubricantes sintéticos, frenos, tren delantero y servicio mecánico computarizado con presupuesto al instante.',
        cover: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1400&q=80',
        logo: 'https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=300&q=80',
        plan: 'Pro Taller ($35/mes)',
        tierCode: 'PRO',
        expiresAt: '2027-02-28',
        suspended: false,
        followers: 3190,
        marqueeText: '🔧 Diagnóstico con Escáner + Repuestos Garantizados • Presupuestos en 20 seg • Pago Móvil BCV, Zelle y Binance USDT',
        animation: 'tech',
        animMotion: 'bounce',
        animText: '🛠️ Cotización Express 24h',
        products: [
            { id: 'ap1', store_id: 'autopartes-aragua', name: 'Kit Correa de Tiempo Gates (Aveo / Optra)', price: 48.00, badge: 'Aveo 2005-2014', img: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=600&q=80' },
            { id: 'ap2', store_id: 'autopartes-aragua', name: 'Aceite Sintético 15W-40 (Paila 4L)', price: 32.50, badge: 'Universal Gasolina', img: 'https://images.unsplash.com/photo-1635784063388-1ff609731d7d?auto=format&fit=crop&w=600&q=80' },
            { id: 'ap3', store_id: 'autopartes-aragua', name: 'Juego Pastillas de Freno Cerámicas Delanteras', price: 26.00, badge: 'Aveo / Corsa / Fiesta', img: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=600&q=80' },
            { id: 'ap4', store_id: 'autopartes-aragua', name: 'Batería 12V 800AMP Libre Mantenimiento', price: 89.00, badge: 'Garantía 12m', img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80' }
        ],
        posts: [
            { id: 'post-ap1', text: '🔧 Combo Afinación Aveo / Corsa / Fiesta: Aceite Sintético + Filtro + Escáner Computarizado. Solicita tu cotización formal en 20 segundos.', img: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=80', likes: 114, time: 'Hace 1 hora', tag: 'Taller & Repuestos' }
        ]
    }
};

const state = {
    theme: 'fintech',
    bcvRate: 52.45,
    eurRate: 56.80,
    binanceRate: 58.20,
    activeRateMode: 'bcv',
    currentStoreId: 'autopartes-aragua',
    currentView: 'home-feed',
    ownedStoreIds: ['libreria-el-lector', 'autopartes-aragua'],
    userRole: 'seller',
    isRegisteredUser: true,
    isClientLinkView: false,
    homeFeedFilter: 'global',
    cart: [],
    activeCoupon: null,
    proCoupons: [
        { code: 'VIP15', pct: 15, active: true },
        { code: 'BIENVENIDO10', pct: 10, active: true }
    ],
    aiLevel1Rules: 'Calcula automáticamente en Bs. BCV, verifica compatibilidad por modelo/año y envía resumen estructurado a WhatsApp.',
    smartHumanPauseEnabled: true,
    humanPausedUntil: null,
    wishlist: ['ap1', 'p1'],
    followedStores: ['libreria-el-lector', 'autopartes-aragua'],
    buyerProfile: {
        alias: 'Comprador Invitado VE',
        city: 'Maracay'
    },
    buyerOrders: [
        { id: 'ORD-4821', store_id: 'autopartes-aragua', storeName: 'AutoPartes & Taller Aragua PRO', totalUsd: 48.00, pin: '4821', status: 'Verificado' }
    ],
    quoteItems: [
        { id: 'qi-1', kind: 'Repuesto', name: 'Kit Correa de Tiempo Gates (Aveo / Optra)', qty: 1, unitUsd: 48.00 },
        { id: 'qi-2', kind: 'Repuesto', name: 'Aceite Sintético 15W-40 (Paila 4L)', qty: 1, unitUsd: 32.50 },
        { id: 'qi-3', kind: 'Mano de Obra', name: 'Instalación Kit Correa + Diagnóstico Escáner', qty: 1, unitUsd: 35.00 }
    ],
    cashRegisterEntries: [
        { id: 101, store_id: 'autopartes-aragua', desc: 'Pedido #4821 — Kit Correa Aveo (Ing. Morales)', wallet: 'Pago Móvil Bs.', ref: '984512', amountUsd: 48.00, status: 'VERIFIED', date: 'Hoy, 10:15 AM' },
        { id: 102, store_id: 'autopartes-aragua', desc: 'Cambio Aceite + Pastillas (Sra. Elena)', wallet: 'Zelle USD', ref: 'ZL-88412', amountUsd: 58.50, status: 'PENDING', date: 'Hoy, 11:40 AM' },
        { id: 103, store_id: 'libreria-el-lector', desc: 'Pack Emprendedor Digital VE', wallet: 'Binance USDT', ref: 'TX-90211', amountUsd: 24.99, status: 'VERIFIED', date: 'Ayer, 4:20 PM' }
    ]
};

function getCurrentStore() {
    return STORES_DB[state.currentStoreId] || Object.values(STORES_DB)[0];
}

// =====================================================================
// SERVICIO MULTI-TENANT (SUPABASE + FALLBACK AUTOMÁTICO LOCALSTORAGE)
// =====================================================================
const STORAGE_KEY = 'vendeplus_saas_v2_offline_cache';

const VendePlusAPI = {
    async syncTable(tableName, storeId, payload) {
        saveVendePlusStorage();
        if (!SUPABASE_CONFIG.enabled) {
            return { ok: true, mode: 'offline-cache', table: tableName, store_id: storeId };
        }
        try {
            const res = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/${tableName}`, {
                method: 'POST',
                headers: {
                    apikey: SUPABASE_CONFIG.anonKey,
                    Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
                    'Content-Type': 'application/json',
                    Prefer: 'resolution=merge-duplicates'
                },
                body: JSON.stringify({ store_id: storeId, ...payload })
            });
            return { ok: res.ok, mode: 'supabase-cloud' };
        } catch (err) {
            return { ok: true, mode: 'offline-fallback', error: err.message };
        }
    }
};

function saveVendePlusStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            theme: state.theme,
            stores: STORES_DB,
            rates: {
                bcvRate: state.bcvRate,
                eurRate: state.eurRate,
                binanceRate: state.binanceRate,
                activeRateMode: state.activeRateMode
            },
            ownedStoreIds: state.ownedStoreIds,
            cashRegisterEntries: state.cashRegisterEntries,
            quoteItems: state.quoteItems,
            wishlist: state.wishlist,
            followedStores: state.followedStores,
            buyerOrders: state.buyerOrders,
            aiLevel1Rules: state.aiLevel1Rules,
            smartHumanPauseEnabled: state.smartHumanPauseEnabled
        }));
    } catch (err) {
        console.warn('Error guardando caché local:', err);
    }
}

function loadVendePlusStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed.theme) state.theme = parsed.theme;
        if (parsed.stores) Object.assign(STORES_DB, parsed.stores);
        if (parsed.rates) {
            state.bcvRate = parsed.rates.bcvRate || state.bcvRate;
            state.eurRate = parsed.rates.eurRate || state.eurRate;
            state.binanceRate = parsed.rates.binanceRate || state.binanceRate;
            state.activeRateMode = parsed.rates.activeRateMode || state.activeRateMode;
        }
        if (Array.isArray(parsed.ownedStoreIds)) state.ownedStoreIds = parsed.ownedStoreIds;
        if (Array.isArray(parsed.cashRegisterEntries)) state.cashRegisterEntries = parsed.cashRegisterEntries;
        if (Array.isArray(parsed.quoteItems)) state.quoteItems = parsed.quoteItems;
        if (Array.isArray(parsed.wishlist)) state.wishlist = parsed.wishlist;
        if (Array.isArray(parsed.followedStores)) state.followedStores = parsed.followedStores;
        if (Array.isArray(parsed.buyerOrders)) state.buyerOrders = parsed.buyerOrders;
        if (parsed.aiLevel1Rules) state.aiLevel1Rules = parsed.aiLevel1Rules;
        if (typeof parsed.smartHumanPauseEnabled === 'boolean') state.smartHumanPauseEnabled = parsed.smartHumanPauseEnabled;
    } catch (err) {
        console.warn('Error leyendo caché local:', err);
    }
}
