// =====================================================================
// BASE DE DATOS INICIAL, PERSISTENCIA LOCALSTORAGE Y CONECTORES API
// =====================================================================

const STORES_DB = {
    'libreria-el-lector': {
        id: 'libreria-el-lector',
        name: 'Librería El Lector VE',
        city: 'Maracay',
        location: 'Av. Las Delicias, Maracay, Aragua',
        bio: 'Libros físicos y digitales, desarrollo personal, finanzas y textos universitarios con envíos a toda Venezuela.',
        cover: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1400&q=80',
        logo: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80',
        plan: 'FREE',
        followers: 1840,
        marqueeText: '🚚 Delivery GRATIS en compras mayores a $25 • Pagos por Pago Móvil BCV, Zelle, Euro y Binance USDT • Atención IA 24/7',
        animation: 'snow',
        animMotion: 'bounce',
        animText: '⚡ Envío Gratis Hoy',
        products: [
            { id: 'p1', name: 'Hábitos Atómicos — James Clear', price: 16.99, badge: 'Top Ventas', img: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80' },
            { id: 'p2', name: 'La Psicología del Dinero', price: 18.50, badge: 'Nuevo', img: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=600&q=80' },
            { id: 'p3', name: 'Pack Emprendedor Digital VE', price: 24.99, badge: 'Envío Gratis', img: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80' },
            { id: 'p3b', name: 'Padre Rico Padre Pobre (Ed. Especial)', price: 15.00, badge: 'Bestseller', img: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80' }
        ],
        posts: [
            { id: 'post-1', text: '¡Llegó reposición de los libros más buscados de finanzas y negocios! Pide hoy con tasa oficial sincronizada.', img: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80', likes: 48, time: 'Hace 2 horas', tag: 'Mercancía Nueva' }
        ]
    },
    'tech-caracas': {
        id: 'tech-caracas',
        name: 'TechStore Caracas PRO',
        city: 'Caracas',
        location: 'Chacao, Caracas, Distrito Capital',
        bio: 'Smartphones, audio inalámbrico, cargadores rápidos y accesorios originales con garantía directa.',
        cover: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80',
        logo: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=300&q=80',
        plan: 'PRO',
        followers: 3420,
        marqueeText: '⚡ Envío Express hoy en Caracas • Pagos BCV, Euro y Binance USDT sin recargo oculto',
        animation: 'tech',
        animMotion: 'bounce',
        animText: '🔥 Garantía Directa 6 Meses',
        products: [
            { id: 'p4', name: 'Audífonos ANC Pro Wireless', price: 39.99, badge: 'Garantía 6m', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80' },
            { id: 'p5', name: 'Smartwatch AMOLED Sport VE', price: 45.00, badge: 'Oferta', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80' },
            { id: 'p6', name: 'Cargador Rápido GaN 65W USB-C', price: 22.00, badge: 'Top Tech', img: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80' }
        ],
        posts: [
            { id: 'post-2', text: '🔥 Promo fin de semana en audio y wearables con delivery gratis en toda Caracas.', img: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80', likes: 92, time: 'Hace 4 horas', tag: 'Oferta Relámpago' }
        ]
    },
    'moda-valencia': {
        id: 'moda-valencia',
        name: 'UrbanStyle Valencia',
        city: 'Valencia',
        location: 'Av. Bolívar Norte, Valencia, Carabobo',
        bio: 'Ropa urbana, sneakers importados y accesorios exclusivos con envíos MRW y Zoom a todo el país.',
        cover: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80',
        logo: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=300&q=80',
        plan: 'PRO',
        followers: 2790,
        marqueeText: '👟 Nueva Colección Urbana • Aceptamos Cashea, Pago Móvil BCV y Binance USDT',
        animation: 'hearts',
        animMotion: 'bounce',
        animText: '💎 Aceptamos Cashea',
        products: [
            { id: 'p7', name: 'Sneakers Running Air Cloud', price: 54.00, badge: 'Cashea', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80' },
            { id: 'p8', name: 'Chaqueta Bomber Streetwear', price: 38.50, badge: 'Limitado', img: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80' }
        ],
        posts: [
            { id: 'post-3', text: '👟 Acaban de llegar los nuevos modelos Air Cloud en todas las tallas. ¡Pide el tuyo antes que se agoten!', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80', likes: 74, time: 'Hace 5 horas', tag: 'Colección 2026' }
        ]
    },
    'gourmet-barquisimeto': {
        id: 'gourmet-barquisimeto',
        name: 'Café & Detalles Lara',
        city: 'Barquisimeto',
        location: 'Este de Barquisimeto, Lara',
        bio: 'Café de especialidad venezolano, desayunos sorpresa y regalos personalizados con entrega puntual.',
        cover: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=80',
        logo: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=300&q=80',
        plan: 'FREE',
        followers: 1510,
        marqueeText: '☕ Café de Altura 100% Venezolano • Delivery en Barquisimeto y Cabudare',
        animation: 'hearts',
        animMotion: 'float',
        animText: '☕ Tostado Fresco Hoy',
        products: [
            { id: 'p9', name: 'Café de Especialidad 500g (Grano/Molido)', price: 12.50, badge: 'Fresco', img: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=600&q=80' },
            { id: 'p10', name: 'Box Desayuno Sorpresa Premium', price: 28.00, badge: 'Regalo', img: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80' }
        ],
        posts: [
            { id: 'post-4', text: '☕ Comienza tu mañana con café recién tostado de las montañas de Lara. Pedidos abiertos por WhatsApp.', img: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80', likes: 61, time: 'Ayer', tag: 'Especialidad' }
        ]
    }
};

const state = {
    bcvRate: 52.45,
    eurRate: 56.80,
    binanceRate: 58.20,
    activeRateMode: 'bcv',
    currentStoreId: 'libreria-el-lector',
    currentView: 'home-feed',
    ownedStoreIds: ['libreria-el-lector'],
    userRole: 'seller',
    isRegisteredUser: true,
    isClientLinkView: false,
    homeFeedFilter: 'global',
    cart: [],
    activeCoupon: null,
    proCoupons: [
        { code: 'VIP15', pct: 15, active: true },
        { code: 'BLACKVE', pct: 20, active: true },
        { code: 'BIENVENIDO10', pct: 10, active: true }
    ],
    aiSellerConfig: {
        name: 'Sofía • Asistente Oficial',
        tone: 'venezolano',
        policy: 'Envíos nacionales MRW/Zoom cobro en destino y delivery express en ciudad. Garantía de 30 días.',
        instructions: 'Siempre calcula el total en Bolívares BCV y ofrece pago por Pago Móvil, Zelle o Binance USDT.'
    },
    magicImportDraft: [],
    waQuotaUsed: 1,
    layaways: [
        { id: 1, client: 'Ana Karina Silva', item: 'Pack Emprendedor VE', balanceUsd: 12.50, due: 'En 5 días' },
        { id: 2, client: 'Luis Eduardo Torres', item: 'Audífonos ANC Pro', balanceUsd: 20.00, due: 'Mañana' }
    ],
    flashOffer: {
        active: false,
        title: '🔥 Remate Relámpago -20% Hoy',
        units: 5,
        secondsLeft: 7199
    },
    wishlist: ['p1', 'p4'],
    followedStores: ['libreria-el-lector', 'tech-caracas'],
    buyerProfile: {
        alias: 'Comprador Invitado VE',
        city: 'Maracay'
    },
    buyerOrders: [
        { id: 'ORD-4821', storeName: 'Librería El Lector VE', totalUsd: 24.99, pin: '4821', status: 'Entregado' }
    ],
    financeEntries: [
        { id: 1, type: 'INCOME', desc: 'Venta Pack Emprendedor (Pago Móvil)', amountUsd: 24.99, wallet: 'Pago Móvil Bs.', bcv: 52.45, date: 'Hoy, 10:15 AM' },
        { id: 2, type: 'INCOME', desc: 'Venta 2x Hábitos Atómicos (Zelle)', amountUsd: 33.98, wallet: 'Zelle USD', bcv: 52.45, date: 'Ayer, 4:40 PM' },
        { id: 3, type: 'EXPENSE', desc: 'Reposición de Empaques y Etiquetas', amountUsd: 12.00, wallet: 'Pago Móvil Bs.', bcv: 52.45, date: 'Ayer, 11:20 AM' }
    ]
};

function getCurrentStore() {
    return STORES_DB[state.currentStoreId] || Object.values(STORES_DB)[0];
}

// Persistencia automática en LocalStorage
const STORAGE_KEY = 'vendeplus_ve_data_v1';

function saveVendePlusStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            stores: STORES_DB,
            rates: {
                bcvRate: state.bcvRate,
                eurRate: state.eurRate,
                binanceRate: state.binanceRate,
                activeRateMode: state.activeRateMode
            },
            ownedStoreIds: state.ownedStoreIds,
            financeEntries: state.financeEntries,
            wishlist: state.wishlist,
            followedStores: state.followedStores,
            buyerOrders: state.buyerOrders
        }));
    } catch (err) {
        console.warn('No se pudo guardar en LocalStorage:', err);
    }
}

function loadVendePlusStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed.stores) Object.assign(STORES_DB, parsed.stores);
        if (parsed.rates) {
            state.bcvRate = parsed.rates.bcvRate || state.bcvRate;
            state.eurRate = parsed.rates.eurRate || state.eurRate;
            state.binanceRate = parsed.rates.binanceRate || state.binanceRate;
            state.activeRateMode = parsed.rates.activeRateMode || state.activeRateMode;
        }
        if (Array.isArray(parsed.ownedStoreIds)) state.ownedStoreIds = parsed.ownedStoreIds;
        if (Array.isArray(parsed.financeEntries)) state.financeEntries = parsed.financeEntries;
        if (Array.isArray(parsed.wishlist)) state.wishlist = parsed.wishlist;
        if (Array.isArray(parsed.followedStores)) state.followedStores = parsed.followedStores;
        if (Array.isArray(parsed.buyerOrders)) state.buyerOrders = parsed.buyerOrders;
    } catch (err) {
        console.warn('No se pudo cargar LocalStorage:', err);
    }
}