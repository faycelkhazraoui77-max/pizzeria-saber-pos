import type {
  Category,
  Customer,
  ExtraTopping,
  Lang,
  Order,
  OrderStatus,
  OrderType,
  PizzaSize,
  Product,
  Settings,
} from './types';

export const PIZZA_SIZES: PizzaSize[] = ['Junior', 'Senior', 'Mega'];

export const ALL_CATEGORIES: Category[] = [
  'Pizzas',
  'Baguette Farcie',
  'Cornet & Tabouna',
  'Calzone',
  'Ojja',
  'Sandwichs',
  'Makloub',
  'Boissons',
  'Desserts',
  'Suppléments',
];

export const ORDER_TYPES: OrderType[] = ['Sur place', 'À emporter', 'Livraison'];

export const ORDER_STATUSES: OrderStatus[] = [
  'En attente',
  'En préparation',
  'Prête',
  'En livraison',
  'Livrée',
  'Annulée',
];

export const EXTRA_TOPPINGS: ExtraTopping[] = [
  { id: 'ext-fromage', name: 'Fromage', price: 2.0 },
  { id: 'ext-thon', name: 'Thon', price: 2.5 },
  { id: 'ext-merguez', name: 'Merguez', price: 3.0 },
  { id: 'ext-escalope', name: 'Escalope', price: 3.0 },
  { id: 'ext-champignons', name: 'Champignons', price: 1.5 },
  { id: 'ext-olives', name: 'Olives', price: 1.0 },
  { id: 'ext-poivrons', name: 'Poivrons', price: 1.0 },
  { id: 'ext-oeuf', name: 'Œuf', price: 1.0 },
];

export const REMOVABLE_INGREDIENTS: string[] = [
  'Oignon',
  'Olives',
  'Poivron',
  'Tomate',
  'Fromage',
  'Harissa',
  'Piquant',
  'Champignons',
  'Mayonnaise',
];

export const CATEGORY_EMOJI: Record<Category, string> = {
  Pizzas: '🍕',
  'Baguette Farcie': '🥖',
  'Cornet & Tabouna': '🥙',
  Calzone: '🥟',
  Ojja: '🍳',
  Sandwichs: '🥪',
  Makloub: '🌯',
  Boissons: '🥤',
  Desserts: '🍰',
  Suppléments: '🧀',
};

export const initialProducts: Product[] = [
  // Pizzas (Junior / Senior / Mega)
  {
    id: 1,
    name: 'Margherita',
    category: 'Pizzas',
    prices: { Junior: 8, Senior: 12, Mega: 16 },
    active: true,
    description: 'Sauce tomate, mozzarella, olives',
  },
  {
    id: 2,
    name: 'Neptune',
    category: 'Pizzas',
    prices: { Junior: 10, Senior: 14, Mega: 18 },
    active: true,
    description: 'Sauce tomate, thon, fromage, olives',
  },
  {
    id: 3,
    name: '4 Fromages',
    category: 'Pizzas',
    prices: { Junior: 12, Senior: 16, Mega: 21 },
    active: true,
    description: 'Mozzarella, gruyère, parmesan, bleu',
  },
  {
    id: 4,
    name: 'Végétarienne',
    category: 'Pizzas',
    prices: { Junior: 10, Senior: 14, Mega: 18 },
    active: true,
    description: 'Tomates, poivrons, oignons, champignons, olives',
  },
  {
    id: 13,
    name: 'Reine',
    category: 'Pizzas',
    prices: { Junior: 11, Senior: 15, Mega: 19.5 },
    active: true,
    description: 'Sauce tomate, jambon de dinde, champignons, fromage',
  },
  {
    id: 14,
    name: 'Escalope',
    category: 'Pizzas',
    prices: { Junior: 12, Senior: 16, Mega: 20 },
    active: true,
    description: 'Sauce tomate, escalope grillée, fromage, poivrons',
  },

  // Baguette Farcie
  {
    id: 15,
    name: 'Baguette Farcie Poulet',
    category: 'Baguette Farcie',
    price: 10.0,
    active: true,
  },
  {
    id: 16,
    name: 'Baguette Farcie Thon',
    category: 'Baguette Farcie',
    price: 9.5,
    active: true,
  },
  {
    id: 17,
    name: 'Baguette Farcie Mixte',
    category: 'Baguette Farcie',
    price: 12.0,
    active: true,
  },
  {
    id: 18,
    name: 'Baguette Farcie Escalope',
    category: 'Baguette Farcie',
    price: 11.0,
    active: true,
  },

  // Cornet & Tabouna
  {
    id: 19,
    name: 'Cornet Escalope',
    category: 'Cornet & Tabouna',
    price: 9.0,
    active: true,
  },
  {
    id: 20,
    name: 'Cornet Thon',
    category: 'Cornet & Tabouna',
    price: 8.0,
    active: true,
  },
  {
    id: 21,
    name: 'Tabouna Poulet',
    category: 'Cornet & Tabouna',
    price: 9.5,
    active: true,
  },
  {
    id: 22,
    name: 'Tabouna Mixte',
    category: 'Cornet & Tabouna',
    price: 11.5,
    active: true,
  },

  // Calzone
  {
    id: 23,
    name: 'Calzone Thon',
    category: 'Calzone',
    price: 11.0,
    active: true,
  },
  {
    id: 24,
    name: 'Calzone Escalope',
    category: 'Calzone',
    price: 12.0,
    active: true,
  },
  {
    id: 25,
    name: 'Calzone 4 Fromages',
    category: 'Calzone',
    price: 13.0,
    active: true,
  },

  // Ojja
  {
    id: 26,
    name: 'Ojja Merguez',
    category: 'Ojja',
    price: 13.0,
    active: true,
  },
  {
    id: 27,
    name: 'Ojja Crevettes',
    category: 'Ojja',
    price: 18.0,
    active: true,
  },
  {
    id: 28,
    name: 'Ojja Escalope',
    category: 'Ojja',
    price: 14.0,
    active: true,
  },

  // Sandwichs
  {
    id: 5,
    name: 'Escalope',
    category: 'Sandwichs',
    price: 9.0,
    active: true,
  },
  {
    id: 6,
    name: 'Thon',
    category: 'Sandwichs',
    price: 8.0,
    active: true,
  },

  // Makloub
  {
    id: 7,
    name: 'Makloub Poulet',
    category: 'Makloub',
    price: 10.0,
    active: true,
  },
  {
    id: 8,
    name: 'Makloub Mixte',
    category: 'Makloub',
    price: 12.0,
    active: true,
  },

  // Boissons
  {
    id: 9,
    name: 'Eau 1L',
    category: 'Boissons',
    price: 2.0,
    active: true,
  },
  {
    id: 10,
    name: 'Soda',
    category: 'Boissons',
    price: 3.0,
    active: true,
  },
  {
    id: 11,
    name: 'Jus',
    category: 'Boissons',
    price: 4.0,
    active: true,
  },

  // Desserts
  {
    id: 29,
    name: 'Tiramisu',
    category: 'Desserts',
    price: 6.0,
    active: true,
  },
  {
    id: 30,
    name: 'Fondant Chocolat',
    category: 'Desserts',
    price: 6.5,
    active: true,
  },
  {
    id: 31,
    name: 'Crème Brûlée',
    category: 'Desserts',
    price: 5.5,
    active: true,
  },

  // Suppléments
  {
    id: 12,
    name: 'Supplément fromage',
    category: 'Suppléments',
    price: 2.0,
    active: true,
  },
  {
    id: 32,
    name: 'Supplément thon',
    category: 'Suppléments',
    price: 2.5,
    active: true,
  },
  {
    id: 33,
    name: 'Supplément olives',
    category: 'Suppléments',
    price: 1.0,
    active: true,
  },
];

export const defaultSettings: Settings = {
  restaurantName: 'Pizzeria Saber',
  restaurantPhone: '',
  restaurantAddress: 'Tunisie',
  defaultDeliveryFee: 3.0,
  lang: 'fr',
};

export const money = (n: number): string => `${(Number.isFinite(n) ? n : 0).toFixed(3)} DT`;

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('216') && digits.length > 8) {
    return digits.slice(3);
  }
  return digits;
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Normalize legacy pizza size keys (Petite/Moyenne/Grande -> Junior/Senior/Mega)
 * and ensure newly added Tunisian menu items appear without erasing user products.
 */
export function mergeProducts(stored: unknown): Product[] {
  if (!Array.isArray(stored) || stored.length === 0) {
    return initialProducts;
  }

  const normalized: Product[] = stored.map((item) => {
    const p = item as Record<string, unknown>;
    let prices = p.prices as Record<string, number> | undefined;
    if (prices && typeof prices === 'object') {
      prices = {
        Junior: Number(prices.Junior ?? prices.Petite ?? 0),
        Senior: Number(prices.Senior ?? prices.Moyenne ?? 0),
        Mega: Number(prices.Mega ?? prices.Grande ?? 0),
      };
    }
    return {
      id: Number(p.id),
      name: String(p.name ?? ''),
      category: p.category as Category,
      prices: prices as Record<PizzaSize, number> | undefined,
      price: p.price !== undefined ? Number(p.price) : undefined,
      active: p.active !== false,
      description: typeof p.description === 'string' ? p.description : undefined,
    };
  });

  const existingIds = new Set(normalized.map((p) => p.id));
  const existingKeys = new Set(
    normalized.map((p) => `${p.category.toLowerCase()}::${p.name.toLowerCase()}`),
  );

  for (const def of initialProducts) {
    const key = `${def.category.toLowerCase()}::${def.name.toLowerCase()}`;
    if (!existingIds.has(def.id) && !existingKeys.has(key)) {
      normalized.push(def);
    }
  }

  return normalized;
}

const LEGACY_STATUS_MAP: Record<string, OrderStatus> = {
  Nouvelle: 'En attente',
  Terminée: 'Livrée',
  'En attente': 'En attente',
  'En préparation': 'En préparation',
  Prête: 'Prête',
  'En livraison': 'En livraison',
  Livrée: 'Livrée',
  Annulée: 'Annulée',
};

export function normalizeOrders(stored: unknown): Order[] {
  if (!Array.isArray(stored)) return [];
  return stored.map((raw) => {
    const o = raw as Record<string, unknown>;
    const items = Array.isArray(o.items) ? (o.items as Order['items']) : [];
    const computedSubtotal = items.reduce((s, it) => s + (it.qty || 0) * (it.unitPrice || 0), 0);
    const total = Number(o.total ?? computedSubtotal);
    const deliveryFee = Number(o.deliveryFee ?? 0);
    const discount =
      o.discount !== undefined
        ? Number(o.discount)
        : Math.max(0, computedSubtotal + deliveryFee - total);
    const status = LEGACY_STATUS_MAP[String(o.status ?? 'En attente')] ?? 'En attente';
    return {
      id: Number(o.id ?? Date.now()),
      number: String(o.number ?? 'PS-0000'),
      type: (o.type as OrderType) || 'Sur place',
      status,
      items,
      subtotal: Number(o.subtotal ?? computedSubtotal),
      discount,
      deliveryFee,
      total,
      payment: (o.payment as Order['payment']) || 'Espèces',
      cashReceived: o.cashReceived !== undefined ? Number(o.cashReceived) : undefined,
      changeGiven: o.changeGiven !== undefined ? Number(o.changeGiven) : undefined,
      createdAt: String(o.createdAt ?? ''),
      customer: String(o.customer ?? ''),
      phone: String(o.phone ?? ''),
      address: String(o.address ?? ''),
      orderNote: typeof o.orderNote === 'string' ? o.orderNote : '',
    };
  });
}

export function normalizeCustomers(stored: unknown): Customer[] {
  if (!Array.isArray(stored)) return [];
  return stored
    .map((raw) => {
      const c = raw as Record<string, unknown>;
      const phone = String(c.phone ?? '').trim();
      return {
        phone,
        normalizedPhone: normalizePhone(String(c.normalizedPhone ?? phone)),
        name: String(c.name ?? '').trim(),
        address: String(c.address ?? '').trim(),
        ordersCount: Number(c.ordersCount ?? 1),
        lastOrderAt: String(c.lastOrderAt ?? ''),
        totalSpent: Number(c.totalSpent ?? 0),
      };
    })
    .filter((c) => c.normalizedPhone.length > 0);
}

export function getNextStatus(status: OrderStatus, orderType: OrderType): OrderStatus | null {
  switch (status) {
    case 'En attente':
      return 'En préparation';
    case 'En préparation':
      return 'Prête';
    case 'Prête':
      return orderType === 'Livraison' ? 'En livraison' : 'Livrée';
    case 'En livraison':
      return 'Livrée';
    default:
      return null;
  }
}

export function statusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case 'En attente':
      return 'badge-pending';
    case 'En préparation':
      return 'badge-prep';
    case 'Prête':
      return 'badge-ready';
    case 'En livraison':
      return 'badge-delivery';
    case 'Livrée':
      return 'badge-done';
    case 'Annulée':
      return 'badge-cancel';
  }
}

export const LABELS: Record<Lang, Record<string, string>> = {
  fr: {
    mainMenu: 'MENU PRINCIPAL',
    online: 'En ligne',
    offline: 'Hors ligne',
    menuTitle: 'Menu',
    menuSubtitle: '1 clic pour ajouter · icône ⚙ pour personnaliser',
    searchPlaceholder: 'Rechercher un produit...',
    all: 'Tous',
    pizzaSize: 'Taille pizza :',
    currentOrder: 'Commande en cours',
    emptyCartTitle: 'Votre panier est vide',
    emptyCartHint: 'Ajoutez des produits pour commencer',
    deliveryInfoTitle: 'Informations livraison',
    pickupInfoTitle: 'Client téléphone (optionnel)',
    phoneLabel: 'Téléphone',
    nameLabel: 'Nom du client',
    addressLabel: 'Adresse de livraison / Quartier',
    deliveryFeeLabel: 'Frais de livraison (DT)',
    discountLabel: 'Remise (DT)',
    subtotal: 'Sous-total',
    deliveryFee: 'Frais de livraison',
    discount: 'Remise',
    totalToPay: 'Total à payer',
    paymentMethod: 'Mode de paiement',
    cashReceived: 'Montant reçu (DT)',
    changeDue: 'Monnaie à rendre',
    remainingDue: 'Reste à payer',
    ticket: 'Ticket',
    kitchen: 'Cuisine',
    validate: 'Valider',
    knownCustomer: 'Client connu · auto-rempli',
    articles: 'article(s)',
    customize: 'Personnaliser',
    extras: 'Suppléments (+)',
    removeIngredients: 'Sans ingrédients (−)',
    kitchenNote: 'Note cuisine',
    addToCart: 'Ajouter au panier',
    updateItem: 'Mettre à jour',
    dailyRevenue: "Chiffre d'affaires aujourd'hui",
    ordersToday: 'Commandes du jour',
    avgTicket: 'Panier moyen',
    inPrep: 'En préparation',
    bestSellers: 'Meilleures ventes',
    activeOrders: 'Commandes actives',
  },
  ar: {
    mainMenu: 'القائمة الرئيسية',
    online: 'متصل',
    offline: 'غير متصل',
    menuTitle: 'القائمة',
    menuSubtitle: 'نقرة للإضافة · أيقونة التعديل للتخصيص',
    searchPlaceholder: 'ابحث عن منتج...',
    all: 'الكل',
    pizzaSize: 'حجم البيتزا:',
    currentOrder: 'الطلب الحالي',
    emptyCartTitle: 'السلة فارغة',
    emptyCartHint: 'أضف منتجات للبدء',
    deliveryInfoTitle: 'معلومات التوصيل',
    pickupInfoTitle: 'معلومات الحريف (اختياري)',
    phoneLabel: 'رقم الهاتف',
    nameLabel: 'اسم الحريف',
    addressLabel: 'عنوان التوصيل / الحي',
    deliveryFeeLabel: 'معلوم التوصيل (DT)',
    discountLabel: 'تخفيض (DT)',
    subtotal: 'المجموع الفرعي',
    deliveryFee: 'معلوم التوصيل',
    discount: 'تخفيض',
    totalToPay: 'المجموع للدفع',
    paymentMethod: 'طريقة الدفع',
    cashReceived: 'المبلغ المستلم (DT)',
    changeDue: 'الباقي للحريف',
    remainingDue: 'المتبقي للدفع',
    ticket: 'تذكرة',
    kitchen: 'مطبخ',
    validate: 'تأكيد',
    knownCustomer: 'حريف معروف · تم الملء تلقائياً',
    articles: 'منتج',
    customize: 'تخصيص',
    extras: 'إضافات (+)',
    removeIngredients: 'بدون مكونات (−)',
    kitchenNote: 'ملاحظة للمطبخ',
    addToCart: 'إضافة للسلة',
    updateItem: 'تحديث',
    dailyRevenue: 'مداخيل اليوم',
    ordersToday: 'طلبات اليوم',
    avgTicket: 'متوسط الفاتورة',
    inPrep: 'قيد التحضير',
    bestSellers: 'الأكثر مبيعاً',
    activeOrders: 'الطلبات النشطة',
  },
};
