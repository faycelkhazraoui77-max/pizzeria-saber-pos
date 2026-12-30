import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  ClipboardList,
  ChefHat,
  Bike,
  Users,
  Package,
  BarChart3,
  Settings as SettingsIcon,
  Plus,
  Minus,
  Trash2,
  Printer,
  Wifi,
  WifiOff,
  Search,
  X,
  CheckCircle2,
  SlidersHorizontal,
  Phone,
  MapPin,
  User,
  ArrowRight,
  Download,
  Edit3,
  Languages,
  Flame,
  Receipt,
} from 'lucide-react';
import type {
  CartLine,
  Category,
  Customer,
  Order,
  OrderStatus,
  OrderType,
  PageKey,
  PaymentMethod,
  PizzaSize,
  PrintMode,
  Product,
  Settings,
} from './types';
import {
  ALL_CATEGORIES,
  CATEGORY_EMOJI,
  defaultSettings,
  EXTRA_TOPPINGS,
  getNextStatus,
  initialProducts,
  LABELS,
  mergeProducts,
  money,
  normalizeCustomers,
  normalizeOrders,
  normalizePhone,
  ORDER_STATUSES,
  ORDER_TYPES,
  PIZZA_SIZES,
  readStorage,
  REMOVABLE_INGREDIENTS,
  statusBadgeClass,
} from './data';
import { ReceiptPrint } from './components/ReceiptPrint';

type PrintJob = {
  order: Order;
  mode: PrintMode;
};

type CustomizeState = {
  product: Product;
  editingKey?: string;
  size: PizzaSize;
  extras: string[];
  removed: string[];
  note: string;
};

export default function App() {
  const [products, setProducts] = useState<Product[]>(() =>
    mergeProducts(readStorage('ps_products', initialProducts)),
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    normalizeOrders(readStorage('ps_orders', [])),
  );
  const [customers, setCustomers] = useState<Customer[]>(() =>
    normalizeCustomers(readStorage('ps_customers', [])),
  );
  const [settings, setSettings] = useState<Settings>(() => ({
    ...defaultSettings,
    ...readStorage<Partial<Settings>>('ps_settings', {}),
  }));

  const [printJob, setPrintJob] = useState<PrintJob | null>(null);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  const [page, setPage] = useState<PageKey>('Caisse');
  const [category, setCategory] = useState<Category | 'Tous'>('Tous');
  const [catalogFilter, setCatalogFilter] = useState<Category | 'Tous'>('Tous');
  const [orderFilter, setOrderFilter] = useState<OrderStatus | 'Toutes' | 'Actives'>('Toutes');
  const [search, setSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');

  // Active cart & order state
  const [cart, setCart] = useState<CartLine[]>([]);
  const [orderType, setOrderType] = useState<OrderType>('Sur place');
  const [size, setSize] = useState<PizzaSize>('Senior');
  const [payment, setPayment] = useState<PaymentMethod>('Espèces');
  const [customer, setCustomer] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [showPickupCustomer, setShowPickupCustomer] = useState(false);
  const [deliveryFee, setDeliveryFee] = useState<number>(() => settings.defaultDeliveryFee);
  const [discount, setDiscount] = useState<number>(0);
  const [cashReceived, setCashReceived] = useState<string>('');
  const [autoFilledPhone, setAutoFilledPhone] = useState<string | null>(null);

  // UI state
  const [online, setOnline] = useState(navigator.onLine);
  const [toast, setToast] = useState('');
  const [customize, setCustomize] = useState<CustomizeState | null>(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // New product form
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<Category>('Pizzas');
  const [newPrice, setNewPrice] = useState('');
  const [newUseSizes, setNewUseSizes] = useState(false);
  const [newJunior, setNewJunior] = useState('10.000');
  const [newSenior, setNewSenior] = useState('14.000');
  const [newMega, setNewMega] = useState('18.000');

  const phoneInputRef = useRef<HTMLInputElement>(null);
  const t = LABELS[settings.lang];

  // Persistence
  useEffect(() => {
    localStorage.setItem('ps_products', JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem('ps_orders', JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    localStorage.setItem('ps_customers', JSON.stringify(customers));
  }, [customers]);
  useEffect(() => {
    localStorage.setItem('ps_settings', JSON.stringify(settings));
    document.documentElement.dir = settings.lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = settings.lang;
  }, [settings]);

  // Network indicator
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  // Toast timeout
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  // Thermal print trigger
  useEffect(() => {
    if (!printJob) return;
    const afterPrint = () => setPrintJob(null);
    window.addEventListener('afterprint', afterPrint);
    const timer = window.setTimeout(() => {
      try {
        window.focus();
        window.print();
      } catch {
        setToast("Impossible de lancer l'impression. Vérifiez l'imprimante Windows.");
        setPrintJob(null);
      }
    }, 300);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('afterprint', afterPrint);
    };
  }, [printJob]);

  const categories: (Category | 'Tous')[] = ['Tous', ...ALL_CATEGORIES];

  const filteredProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.active &&
          (category === 'Tous' || p.category === category) &&
          p.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [products, category, search],
  );

  const subtotal = useMemo(
    () => cart.reduce((s, item) => s + item.qty * item.unitPrice, 0),
    [cart],
  );
  const clampedDiscount = Math.min(subtotal, Math.max(0, Number.isFinite(discount) ? discount : 0));
  const activeDeliveryFee =
    orderType === 'Livraison' && cart.length > 0
      ? Math.max(0, Number.isFinite(deliveryFee) ? deliveryFee : 0)
      : 0;
  const total = Math.max(0, subtotal - clampedDiscount) + activeDeliveryFee;

  const cashReceivedNum = Number(cashReceived);
  const hasCashInput = cashReceived.trim() !== '' && Number.isFinite(cashReceivedNum);
  const changeDue = hasCashInput ? cashReceivedNum - total : 0;

  // Phone customer lookup & auto-fill
  const normalizedTypedPhone = normalizePhone(phone);
  const phoneSuggestions = useMemo(() => {
    if (normalizedTypedPhone.length < 2) return [];
    const exact = customers.find((c) => c.normalizedPhone === normalizedTypedPhone);
    if (exact && autoFilledPhone === exact.normalizedPhone) return [];
    return customers
      .filter(
        (c) =>
          c.normalizedPhone.includes(normalizedTypedPhone) ||
          c.name.toLowerCase().includes(phone.trim().toLowerCase()),
      )
      .slice(0, 5);
  }, [customers, normalizedTypedPhone, phone, autoFilledPhone]);

  function handlePhoneChange(value: string) {
    setPhone(value);
    const norm = normalizePhone(value);
    if (!norm) {
      setAutoFilledPhone(null);
      return;
    }
    const match = customers.find((c) => c.normalizedPhone === norm);
    if (match) {
      setCustomer(match.name);
      setAddress(match.address);
      setAutoFilledPhone(match.normalizedPhone);
      setToast(`Client connu : ${match.name || match.phone}`);
    } else if (autoFilledPhone && autoFilledPhone !== norm) {
      setAutoFilledPhone(null);
    }
  }

  function pickCustomer(c: Customer) {
    setPhone(c.phone);
    setCustomer(c.name);
    setAddress(c.address);
    setAutoFilledPhone(c.normalizedPhone);
  }

  function startDeliveryForCustomer(c: Customer) {
    setOrderType('Livraison');
    setPhone(c.phone);
    setCustomer(c.name);
    setAddress(c.address);
    setAutoFilledPhone(c.normalizedPhone);
    setPage('Caisse');
    setToast(`Client ${c.name} sélectionné pour livraison.`);
  }

  function handleOrderTypeChange(nextType: OrderType) {
    setOrderType(nextType);
    if (nextType === 'Livraison') {
      if (!Number.isFinite(deliveryFee) || deliveryFee < 0) {
        setDeliveryFee(settings.defaultDeliveryFee);
      }
      window.setTimeout(() => phoneInputRef.current?.focus(), 60);
    }
  }

  function buildLineKey(
    productId: number,
    lineSize: string,
    extras: string[],
    removed: string[],
    note: string,
  ) {
    return [
      productId,
      lineSize || 'standard',
      [...extras].sort().join(','),
      [...removed].sort().join(','),
      note.trim().toLowerCase(),
    ].join('|');
  }

  function addProductQuick(p: Product) {
    const unit = p.prices ? (p.prices[size] ?? p.prices.Senior) : (p.price ?? 0);
    const lineSize = p.prices ? size : '';
    const key = buildLineKey(p.id, lineSize, [], [], '');
    setCart((old) => {
      const found = old.find((x) => x.key === key);
      if (found) {
        return old.map((x) => (x.key === key ? { ...x, qty: x.qty + 1 } : x));
      }
      return [
        ...old,
        {
          key,
          productId: p.id,
          name: p.name,
          category: p.category,
          size: lineSize,
          qty: 1,
          unitPrice: unit,
          basePrice: unit,
          extras: [],
          removed: [],
          note: '',
        },
      ];
    });
  }

  function openCustomizeProduct(p: Product) {
    setCustomize({
      product: p,
      size,
      extras: [],
      removed: [],
      note: '',
    });
  }

  function openCustomizeCartLine(line: CartLine) {
    const prod = products.find((p) => p.id === line.productId);
    if (!prod) return;
    setCustomize({
      product: prod,
      editingKey: line.key,
      size: (PIZZA_SIZES.includes(line.size as PizzaSize) ? line.size : size) as PizzaSize,
      extras: line.extras ? [...line.extras] : [],
      removed: line.removed ? [...line.removed] : [],
      note: line.note || '',
    });
  }

  function toggleExtra(name: string) {
    setCustomize((old) =>
      old
        ? {
            ...old,
            extras: old.extras.includes(name)
              ? old.extras.filter((x) => x !== name)
              : [...old.extras, name],
          }
        : null,
    );
  }

  function toggleRemoved(name: string) {
    setCustomize((old) =>
      old
        ? {
            ...old,
            removed: old.removed.includes(name)
              ? old.removed.filter((x) => x !== name)
              : [...old.removed, name],
          }
        : null,
    );
  }

  function computeCustomPrice(c: CustomizeState) {
    const base = c.product.prices
      ? (c.product.prices[c.size] ?? c.product.prices.Senior)
      : (c.product.price ?? 0);
    const extrasSum = c.extras.reduce((sum, name) => {
      const found = EXTRA_TOPPINGS.find((e) => e.name === name);
      return sum + (found ? found.price : 0);
    }, 0);
    return { base, extrasSum, unit: base + extrasSum };
  }

  function saveCustomization() {
    if (!customize) return;
    const { product, editingKey, size: chosenSize, extras, removed, note } = customize;
    const lineSize = product.prices ? chosenSize : '';
    const { base, unit } = computeCustomPrice(customize);
    const newKey = buildLineKey(product.id, lineSize, extras, removed, note);

    setCart((old) => {
      if (editingKey) {
        const current = old.find((x) => x.key === editingKey);
        const qty = current?.qty ?? 1;
        const withoutOld = old.filter((x) => x.key !== editingKey);
        const existingTarget = withoutOld.find((x) => x.key === newKey);
        if (existingTarget) {
          return withoutOld.map((x) => (x.key === newKey ? { ...x, qty: x.qty + qty } : x));
        }
        return [
          ...withoutOld,
          {
            key: newKey,
            productId: product.id,
            name: product.name,
            category: product.category,
            size: lineSize,
            qty,
            unitPrice: unit,
            basePrice: base,
            extras,
            removed,
            note: note.trim(),
          },
        ];
      }
      const existing = old.find((x) => x.key === newKey);
      if (existing) {
        return old.map((x) => (x.key === newKey ? { ...x, qty: x.qty + 1 } : x));
      }
      return [
        ...old,
        {
          key: newKey,
          productId: product.id,
          name: product.name,
          category: product.category,
          size: lineSize,
          qty: 1,
          unitPrice: unit,
          basePrice: base,
          extras,
          removed,
          note: note.trim(),
        },
      ];
    });
    setCustomize(null);
  }

  function changeQty(key: string, delta: number) {
    setCart((old) =>
      old
        .map((x) => (x.key === key ? { ...x, qty: x.qty + delta } : x))
        .filter((x) => x.qty > 0),
    );
  }

  function clearCart() {
    setCart([]);
    setDiscount(0);
    setCashReceived('');
    setOrderNote('');
  }

  function buildOrderNumber() {
    const todayPrefix = `PS-${String(orders.length + 1).padStart(4, '0')}`;
    const used = new Set(orders.map((o) => o.number));
    if (!used.has(todayPrefix)) return todayPrefix;
    let i = orders.length + 2;
    while (used.has(`PS-${String(i).padStart(4, '0')}`)) i++;
    return `PS-${String(i).padStart(4, '0')}`;
  }

  function checkout() {
    if (!cart.length) {
      setToast('Ajoutez au moins un produit.');
      return;
    }
    if (orderType === 'Livraison') {
      if (!phone.trim() || !customer.trim() || !address.trim()) {
        setToast('Complétez le téléphone, nom et adresse de livraison.');
        return;
      }
    }

    const now = new Date();
    const createdAt = now.toLocaleString('fr-TN');
    const order: Order = {
      id: Date.now(),
      number: buildOrderNumber(),
      type: orderType,
      status: 'En attente',
      items: cart.map((item) => ({ ...item })),
      subtotal,
      discount: clampedDiscount,
      deliveryFee: activeDeliveryFee,
      total,
      payment,
      cashReceived: payment === 'Espèces' && hasCashInput ? cashReceivedNum : undefined,
      changeGiven:
        payment === 'Espèces' && hasCashInput ? Math.max(0, cashReceivedNum - total) : undefined,
      createdAt,
      customer: customer.trim(),
      phone: phone.trim(),
      address: address.trim(),
      orderNote: orderNote.trim(),
    };

    setOrders((old) => [order, ...old]);
    setLastOrder(order);

    // Save / update phone customer in localStorage
    const normPhone = normalizePhone(phone);
    if (normPhone.length >= 6) {
      setCustomers((old) => {
        const idx = old.findIndex((c) => c.normalizedPhone === normPhone);
        if (idx >= 0) {
          const prev = old[idx];
          const updated: Customer = {
            ...prev,
            phone: phone.trim() || prev.phone,
            name: customer.trim() || prev.name,
            address: address.trim() || prev.address,
            ordersCount: prev.ordersCount + 1,
            lastOrderAt: createdAt,
            totalSpent: prev.totalSpent + total,
          };
          const copy = [...old];
          copy[idx] = updated;
          return copy.sort((a, b) => b.ordersCount - a.ordersCount);
        }
        return [
          {
            phone: phone.trim(),
            normalizedPhone: normPhone,
            name: customer.trim(),
            address: address.trim(),
            ordersCount: 1,
            lastOrderAt: createdAt,
            totalSpent: total,
          },
          ...old,
        ];
      });
    }

    setCart([]);
    setCustomer('');
    setPhone('');
    setAddress('');
    setOrderNote('');
    setDiscount(0);
    setCashReceived('');
    setAutoFilledPhone(null);
    setDeliveryFee(settings.defaultDeliveryFee);
    setShowPickupCustomer(false);
    setToast(`Commande ${order.number} enregistrée.`);
  }

  function printOrder(order?: Order, mode: PrintMode = 'ticket') {
    const target: Order =
      order ?? {
        id: Date.now(),
        number: 'APERÇU',
        type: orderType,
        status: 'En attente',
        items: cart,
        subtotal,
        discount: clampedDiscount,
        deliveryFee: activeDeliveryFee,
        total,
        payment,
        cashReceived: payment === 'Espèces' && hasCashInput ? cashReceivedNum : undefined,
        changeGiven:
          payment === 'Espèces' && hasCashInput ? Math.max(0, cashReceivedNum - total) : undefined,
        createdAt: new Date().toLocaleString('fr-TN'),
        customer: customer.trim(),
        phone: phone.trim(),
        address: address.trim(),
        orderNote: orderNote.trim(),
      };
    if (!target.items.length) {
      setToast('Aucun article à imprimer.');
      return;
    }
    setPrintJob({
      mode,
      order: {
        ...target,
        items: target.items.map((it) => ({ ...it })),
      },
    });
  }

  function updateOrderStatus(id: number, status: OrderStatus) {
    setOrders((old) => old.map((o) => (o.id === id ? { ...o, status } : o)));
  }

  function addNewProduct() {
    if (!newName.trim()) {
      setToast('Entrez le nom du produit.');
      return;
    }
    if (newUseSizes) {
      const jr = Number(newJunior);
      const sr = Number(newSenior);
      const mg = Number(newMega);
      if (![jr, sr, mg].every((v) => Number.isFinite(v) && v > 0)) {
        setToast('Vérifiez les prix Junior / Senior / Mega.');
        return;
      }
      setProducts((old) => [
        ...old,
        {
          id: Date.now(),
          name: newName.trim(),
          category: newCategory,
          prices: { Junior: jr, Senior: sr, Mega: mg },
          active: true,
        },
      ]);
    } else {
      const price = Number(newPrice);
      if (!Number.isFinite(price) || price <= 0) {
        setToast('Vérifiez le nom et le prix.');
        return;
      }
      setProducts((old) => [
        ...old,
        {
          id: Date.now(),
          name: newName.trim(),
          category: newCategory,
          price,
          active: true,
        },
      ]);
    }
    setNewName('');
    setNewPrice('');
    setNewUseSizes(false);
    setShowAddProduct(false);
    setToast('Produit ajouté au catalogue.');
  }

  function toggleProductActive(id: number) {
    setProducts((old) => old.map((p) => (p.id === id ? { ...p, active: !p.active } : p)));
  }

  function deleteProduct(id: number) {
    if (!confirm('Supprimer ce produit du catalogue ?')) return;
    setProducts((old) => old.filter((p) => p.id !== id));
    setToast('Produit supprimé.');
  }

  function saveCustomerEdit() {
    if (!editingCustomer) return;
    const norm = normalizePhone(editingCustomer.phone);
    if (!norm) {
      setToast('Numéro de téléphone invalide.');
      return;
    }
    setCustomers((old) =>
      old.map((c) =>
        c.normalizedPhone === editingCustomer.normalizedPhone
          ? {
              ...editingCustomer,
              phone: editingCustomer.phone.trim(),
              normalizedPhone: norm,
              name: editingCustomer.name.trim(),
              address: editingCustomer.address.trim(),
            }
          : c,
      ),
    );
    setEditingCustomer(null);
    setToast('Fiche client mise à jour.');
  }

  function deleteCustomer(normPhone: string) {
    if (!confirm('Supprimer ce client enregistré ?')) return;
    setCustomers((old) => old.filter((c) => c.normalizedPhone !== normPhone));
    setToast('Client supprimé.');
  }

  function exportCsv() {
    const headers = [
      'Commande',
      'Date',
      'Type',
      'Client',
      'Téléphone',
      'Adresse',
      'Sous-total',
      'Remise',
      'Frais livraison',
      'Total',
      'Mode de paiement',
      'Statut',
    ];
    const rows = orders.map((o) =>
      [
        o.number,
        `"${o.createdAt.replace(/"/g, '""')}"`,
        `"${o.type}"`,
        `"${o.customer.replace(/"/g, '""')}"`,
        `"${o.phone.replace(/"/g, '""')}"`,
        `"${o.address.replace(/"/g, '""')}"`,
        o.subtotal.toFixed(3),
        o.discount.toFixed(3),
        o.deliveryFee.toFixed(3),
        o.total.toFixed(3),
        o.payment,
        o.status,
      ].join(','),
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `pizzeria-saber-rapport-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // Stats & Best Sellers
  const todayStr = new Date().toDateString();
  const todayOrders = useMemo(
    () => orders.filter((o) => new Date(o.id).toDateString() === todayStr && o.status !== 'Annulée'),
    [orders, todayStr],
  );
  const todayTotal = useMemo(() => todayOrders.reduce((s, o) => s + o.total, 0), [todayOrders]);
  const todayDeliveryFees = useMemo(
    () => todayOrders.reduce((s, o) => s + (o.deliveryFee || 0), 0),
    [todayOrders],
  );
  const todayDiscounts = useMemo(
    () => todayOrders.reduce((s, o) => s + (o.discount || 0), 0),
    [todayOrders],
  );
  const activeOrdersCount = useMemo(
    () =>
      orders.filter((o) => o.status !== 'Livrée' && o.status !== 'Annulée').length,
    [orders],
  );
  const pendingCount = useMemo(
    () => orders.filter((o) => o.status === 'En attente').length,
    [orders],
  );
  const deliveryActiveCount = useMemo(
    () =>
      orders.filter(
        (o) => o.type === 'Livraison' && o.status !== 'Livrée' && o.status !== 'Annulée',
      ).length,
    [orders],
  );

  const bestSellers = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    const source = todayOrders.length > 0 ? todayOrders : orders.filter((o) => o.status !== 'Annulée');
    for (const o of source) {
      for (const it of o.items) {
        const key = it.name;
        const prev = map.get(key) ?? { name: it.name, qty: 0, revenue: 0 };
        prev.qty += it.qty;
        prev.revenue += it.qty * it.unitPrice;
        map.set(key, prev);
      }
    }
    return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, 6);
  }, [todayOrders, orders]);

  const maxBestSellerQty = bestSellers[0]?.qty ?? 1;

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'Toutes') return orders;
    if (orderFilter === 'Actives') {
      return orders.filter((o) => o.status !== 'Livrée' && o.status !== 'Annulée');
    }
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const kitchenOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.status === 'En attente' || o.status === 'En préparation' || o.status === 'Prête',
      ),
    [orders],
  );

  const deliveryOrders = useMemo(
    () => orders.filter((o) => o.type === 'Livraison'),
    [orders],
  );

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    const qDigits = normalizePhone(q);
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (qDigits && c.normalizedPhone.includes(qDigits)),
    );
  }, [customers, customerSearch]);

  const nav: { key: PageKey; icon: typeof ShoppingCart; badge?: number }[] = [
    { key: 'Tableau de bord', icon: LayoutDashboard },
    { key: 'Caisse', icon: ShoppingCart },
    { key: 'Commandes', icon: ClipboardList, badge: pendingCount },
    { key: 'Cuisine', icon: ChefHat, badge: kitchenOrders.length },
    { key: 'Livraison', icon: Bike, badge: deliveryActiveCount },
    { key: 'Clients', icon: Users },
    { key: 'Produits', icon: Package },
    { key: 'Rapports', icon: BarChart3 },
    { key: 'Paramètres', icon: SettingsIcon },
  ];

  const showCustomerForm = orderType === 'Livraison' || (orderType === 'À emporter' && showPickupCustomer);

  return (
    <>
      <div className={`app ${settings.lang === 'ar' ? 'rtl' : ''}`}>
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-mark">PS</div>
            <div>
              <b>{settings.restaurantName.toUpperCase()}</b>
              <small>POINT DE VENTE</small>
            </div>
          </div>

          <div className="side-label">{t.mainMenu}</div>
          <nav className="nav-list">
            {nav.map(({ key, icon: Icon, badge }) => (
              <button
                key={key}
                className={`nav ${page === key ? 'active' : ''}`}
                onClick={() => setPage(key)}
              >
                <Icon size={18} />
                <span>{key}</span>
                {badge !== undefined && badge > 0 && <em>{badge}</em>}
              </button>
            ))}
          </nav>

          <div className="side-bottom">
            <div className="connection">
              <span className={online ? 'dot' : 'dot off'} />
              {online ? t.online : t.offline}
            </div>
            <small>Version 0.2.2 · Tunis (DT)</small>
          </div>
        </aside>

        <main className="main">
          <header className="topbar">
            <div>
              <div className="eyebrow">{settings.restaurantName.toUpperCase()} / GESTION</div>
              <h1>{page}</h1>
            </div>
            <div className="top-actions">
              <button
                className="lang-toggle"
                onClick={() =>
                  setSettings((s) => ({ ...s, lang: s.lang === 'fr' ? 'ar' : 'fr' }))
                }
                title="Changer de langue / تغيير اللغة"
              >
                <Languages size={15} />
                <span>{settings.lang === 'fr' ? 'FR / AR' : 'AR / FR'}</span>
              </button>
              <span className={`status ${online ? 'good' : 'warn'}`}>
                {online ? <Wifi size={15} /> : <WifiOff size={15} />}
                {online ? t.online : t.offline}
              </span>
              <div className="avatar">S</div>
            </div>
          </header>

          {/* CAISSE (POS) */}
          {page === 'Caisse' && (
            <div className="pos-layout">
              <section className="catalog">
                <div className="catalog-head">
                  <div>
                    <h2>{t.menuTitle}</h2>
                    <p>{t.menuSubtitle}</p>
                  </div>
                  <div className="search">
                    <Search size={16} />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder={t.searchPlaceholder}
                    />
                    {search && (
                      <button className="clear-x" onClick={() => setSearch('')} aria-label="Effacer">
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {lastOrder && (
                  <div className="last-order-bar">
                    <div className="last-order-info">
                      <CheckCircle2 size={16} />
                      <span>
                        <strong>{lastOrder.number}</strong> · {lastOrder.type} ·{' '}
                        <strong>{money(lastOrder.total)}</strong>
                        {lastOrder.customer ? ` · ${lastOrder.customer}` : ''}
                      </span>
                    </div>
                    <div className="last-order-actions">
                      <button onClick={() => printOrder(lastOrder, 'ticket')}>
                        <Printer size={13} /> {t.ticket}
                      </button>
                      <button onClick={() => printOrder(lastOrder, 'kitchen')}>
                        <ChefHat size={13} /> {t.kitchen}
                      </button>
                      <button onClick={() => setPage('Commandes')}>
                        Voir <ArrowRight size={13} />
                      </button>
                      <button
                        className="icon-tiny"
                        onClick={() => setLastOrder(null)}
                        aria-label="Fermer"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                )}

                <div className="category-row">
                  {categories.map((c) => (
                    <button
                      key={c}
                      className={category === c ? 'chip selected' : 'chip'}
                      onClick={() => setCategory(c)}
                    >
                      {c === 'Tous' ? (
                        t.all
                      ) : (
                        <>
                          <span className="chip-emoji">{CATEGORY_EMOJI[c]}</span>
                          {c}
                        </>
                      )}
                    </button>
                  ))}
                </div>

                {(category === 'Tous' || category === 'Pizzas') && (
                  <div className="size-row">
                    <span>{t.pizzaSize}</span>
                    {PIZZA_SIZES.map((s) => (
                      <button
                        key={s}
                        className={size === s ? 'size selected' : 'size'}
                        onClick={() => setSize(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                <div className="product-grid">
                  {filteredProducts.map((p, i) => (
                    <div className="product-card" key={p.id} onClick={() => addProductQuick(p)}>
                      <button
                        className="customize-dot"
                        onClick={(e) => {
                          e.stopPropagation();
                          openCustomizeProduct(p);
                        }}
                        title={t.customize}
                      >
                        <SlidersHorizontal size={13} />
                      </button>
                      <div className={`product-icon tone-${i % 5}`}>
                        {CATEGORY_EMOJI[p.category] ?? '🍽️'}
                      </div>
                      <b>{p.name}</b>
                      <small>{p.category}</small>
                      <div className="product-bottom">
                        <strong>
                          {money(p.prices ? (p.prices[size] ?? p.prices.Senior) : (p.price ?? 0))}
                        </strong>
                        {p.prices && <span className="size-tag">{size}</span>}
                      </div>
                      <span className="add-dot" aria-hidden="true">
                        <Plus size={14} />
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <aside className="cart-panel">
                <div className="cart-title">
                  <div>
                    <h2>{t.currentOrder}</h2>
                    <p>
                      {cart.reduce((s, x) => s + x.qty, 0)} {t.articles}
                    </p>
                  </div>
                  <button
                    className="icon-btn"
                    onClick={clearCart}
                    title="Vider le panier"
                    disabled={!cart.length}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="order-types">
                  {ORDER_TYPES.map((type) => (
                    <button
                      key={type}
                      className={orderType === type ? 'type active' : 'type'}
                      onClick={() => handleOrderTypeChange(type)}
                    >
                      {type === 'Livraison' && <Bike size={13} />}
                      {type}
                    </button>
                  ))}
                </div>

                {orderType === 'À emporter' && (
                  <div className="pickup-toggle-row">
                    <button
                      className="pickup-toggle-btn"
                      onClick={() => setShowPickupCustomer((v) => !v)}
                    >
                      <Phone size={13} />
                      {showPickupCustomer ? 'Masquer infos client' : t.pickupInfoTitle}
                    </button>
                  </div>
                )}

                {showCustomerForm && (
                  <div className="delivery-fields">
                    <div className="delivery-box-head">
                      <span>
                        {orderType === 'Livraison' ? (
                          <>
                            <Bike size={13} /> {t.deliveryInfoTitle}
                          </>
                        ) : (
                          <>
                            <Phone size={13} /> {t.pickupInfoTitle}
                          </>
                        )}
                      </span>
                      {autoFilledPhone && (
                        <span className="autofill-badge">✓ {t.knownCustomer}</span>
                      )}
                    </div>

                    <div className="field-with-icon phone-field-wrap">
                      <Phone size={14} />
                      <input
                        ref={phoneInputRef}
                        type="tel"
                        placeholder={`${t.phoneLabel}${orderType === 'Livraison' ? ' *' : ''} (ex: 22 345 678)`}
                        value={phone}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                      />
                      {phoneSuggestions.length > 0 && (
                        <div className="phone-suggestions">
                          {phoneSuggestions.map((c) => (
                            <button
                              type="button"
                              key={c.normalizedPhone}
                              onClick={() => pickCustomer(c)}
                            >
                              <b>{c.phone}</b>
                              <span>
                                {c.name || 'Sans nom'}
                                {c.address ? ` · ${c.address}` : ''}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="field-with-icon">
                      <User size={14} />
                      <input
                        placeholder={`${t.nameLabel}${orderType === 'Livraison' ? ' *' : ''}`}
                        value={customer}
                        onChange={(e) => setCustomer(e.target.value)}
                      />
                    </div>

                    {orderType === 'Livraison' && (
                      <>
                        <div className="field-with-icon">
                          <MapPin size={14} />
                          <input
                            placeholder={`${t.addressLabel} *`}
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                          />
                        </div>
                        <div className="delivery-fee-row">
                          <label htmlFor="delivery-fee-input">{t.deliveryFeeLabel}</label>
                          <input
                            id="delivery-fee-input"
                            type="number"
                            min="0"
                            step="0.500"
                            value={deliveryFee}
                            onChange={(e) => setDeliveryFee(Math.max(0, Number(e.target.value)))}
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}

                <div className="cart-items">
                  {cart.length === 0 ? (
                    <div className="empty">
                      <ShoppingCart size={30} />
                      <b>{t.emptyCartTitle}</b>
                      <span>{t.emptyCartHint}</span>
                    </div>
                  ) : (
                    cart.map((x) => (
                      <div className="cart-item" key={x.key}>
                        <div className="item-info">
                          <b>
                            {x.name}
                            {x.size ? <span className="cart-size"> ({x.size})</span> : null}
                          </b>
                          <small>{money(x.unitPrice)}</small>
                          {x.extras && x.extras.length > 0 && (
                            <div className="item-mods extra">+ {x.extras.join(', ')}</div>
                          )}
                          {x.removed && x.removed.length > 0 && (
                            <div className="item-mods sans">Sans : {x.removed.join(', ')}</div>
                          )}
                          {x.note && <div className="item-mods note">"{x.note}"</div>}
                        </div>
                        <div className="qty">
                          <button onClick={() => changeQty(x.key, -1)} aria-label="Diminuer">
                            <Minus size={12} />
                          </button>
                          <b>{x.qty}</b>
                          <button onClick={() => changeQty(x.key, 1)} aria-label="Augmenter">
                            <Plus size={12} />
                          </button>
                        </div>
                        <strong>{money(x.qty * x.unitPrice)}</strong>
                        <div className="cart-item-actions">
                          <button
                            className="remove"
                            onClick={() => openCustomizeCartLine(x)}
                            title={t.customize}
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            className="remove"
                            onClick={() => changeQty(x.key, -x.qty)}
                            title="Retirer"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="cart-footer">
                  <div className="order-note-wrap">
                    <input
                      placeholder="Note commande (optionnel)..."
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                    />
                  </div>
                  <div className="discount">
                    <label htmlFor="discount-input">{t.discountLabel}</label>
                    <input
                      id="discount-input"
                      type="number"
                      min="0"
                      max={subtotal}
                      step="0.500"
                      value={discount}
                      onChange={(e) =>
                        setDiscount(Math.min(subtotal, Math.max(0, Number(e.target.value))))
                      }
                    />
                  </div>

                  <div className="total-line">
                    <span>{t.subtotal}</span>
                    <b>{money(subtotal)}</b>
                  </div>
                  {clampedDiscount > 0 && (
                    <div className="total-line discount-line">
                      <span>{t.discount}</span>
                      <b>- {money(clampedDiscount)}</b>
                    </div>
                  )}
                  {orderType === 'Livraison' && (
                    <div className="total-line delivery-line">
                      <span>{t.deliveryFee}</span>
                      <b>+ {money(activeDeliveryFee)}</b>
                    </div>
                  )}
                  <div className="grand-total">
                    <span>{t.totalToPay}</span>
                    <strong>{money(total)}</strong>
                  </div>

                  <label className="pay-label">{t.paymentMethod}</label>
                  <div className="payment-row">
                    {(['Espèces', 'Carte', 'Mixte'] as PaymentMethod[]).map((p) => (
                      <button
                        key={p}
                        className={payment === p ? 'pay active' : 'pay'}
                        onClick={() => setPayment(p)}
                      >
                        {p}
                      </button>
                    ))}
                  </div>

                  {payment === 'Espèces' && cart.length > 0 && (
                    <div className="cash-calc">
                      <div className="cash-row">
                        <label htmlFor="cash-input">{t.cashReceived}</label>
                        <input
                          id="cash-input"
                          type="number"
                          min="0"
                          step="0.500"
                          placeholder={total.toFixed(3)}
                          value={cashReceived}
                          onChange={(e) => setCashReceived(e.target.value)}
                        />
                      </div>
                      <div className="quick-cash">
                        <button onClick={() => setCashReceived(total.toFixed(3))}>Exact</button>
                        {[10, 20, 50, 100].map((v) => (
                          <button key={v} onClick={() => setCashReceived(v.toFixed(3))}>
                            {v} DT
                          </button>
                        ))}
                      </div>
                      {hasCashInput && (
                        <div className={`change-display ${changeDue >= 0 ? 'ok' : 'low'}`}>
                          <span>{changeDue >= 0 ? t.changeDue : t.remainingDue}</span>
                          <strong>{money(Math.abs(changeDue))}</strong>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="cart-buttons">
                    <button
                      className="print-btn"
                      disabled={!cart.length}
                      onClick={() => printOrder(undefined, 'ticket')}
                      title="Imprimer ticket client / livraison"
                    >
                      <Receipt size={16} /> {t.ticket}
                    </button>
                    <button
                      className="print-btn"
                      disabled={!cart.length}
                      onClick={() => printOrder(undefined, 'kitchen')}
                      title="Imprimer bon cuisine"
                    >
                      <ChefHat size={16} /> {t.kitchen}
                    </button>
                    <button className="checkout" disabled={!cart.length} onClick={checkout}>
                      {t.validate} <CheckCircle2 size={16} />
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          )}

          {/* TABLEAU DE BORD */}
          {page === 'Tableau de bord' && (
            <div className="content">
              <div className="stats">
                <div className="stat">
                  <span>{t.dailyRevenue}</span>
                  <b>{money(todayTotal)}</b>
                  <small>{todayOrders.length} commande(s)</small>
                </div>
                <div className="stat">
                  <span>{t.activeOrders}</span>
                  <b>{activeOrdersCount}</b>
                  <small>{pendingCount} en attente</small>
                </div>
                <div className="stat">
                  <span>{t.inPrep}</span>
                  <b>{orders.filter((o) => o.status === 'En préparation').length}</b>
                  <small>À traiter en cuisine</small>
                </div>
                <div className="stat">
                  <span>Clients enregistrés</span>
                  <b>{customers.length}</b>
                  <small>Base téléphone livraison</small>
                </div>
              </div>

              <div className="dash-grid">
                <div className="panel">
                  <h2>
                    <Flame size={16} className="inline-icon" /> {t.bestSellers}
                  </h2>
                  {bestSellers.length === 0 ? (
                    <p className="empty-inline">Aucune vente enregistrée pour le moment.</p>
                  ) : (
                    <div className="best-sellers">
                      {bestSellers.map((item, idx) => (
                        <div className="bs-row" key={item.name}>
                          <span className="bs-rank">#{idx + 1}</span>
                          <div className="bs-main">
                            <div className="bs-top">
                              <b>{item.name}</b>
                              <span>
                                {item.qty} vendu(s) · {money(item.revenue)}
                              </span>
                            </div>
                            <div className="bs-bar">
                              <div
                                className="bs-fill"
                                style={{ width: `${(item.qty / maxBestSellerQty) * 100}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="panel">
                  <h2>Répartition du jour</h2>
                  {ORDER_TYPES.map((type) => {
                    const list = todayOrders.filter((o) => o.type === type);
                    const sum = list.reduce((s, o) => s + o.total, 0);
                    return (
                      <div className="report-row" key={type}>
                        <span>
                          {type} <small>({list.length})</small>
                        </span>
                        <b>{money(sum)}</b>
                      </div>
                    );
                  })}
                  <div className="report-row">
                    <span>Frais de livraison collectés</span>
                    <b>{money(todayDeliveryFees)}</b>
                  </div>
                </div>
              </div>

              <div className="panel">
                <h2>Dernières commandes</h2>
                <OrderTable
                  orders={orders.slice(0, 10)}
                  onPrint={printOrder}
                  onStatus={updateOrderStatus}
                />
              </div>
            </div>
          )}

          {/* COMMANDES */}
          {page === 'Commandes' && (
            <div className="content">
              <div className="panel">
                <div className="panel-head wrap-head">
                  <div>
                    <h2>Toutes les commandes</h2>
                    <p>En attente → En préparation → Prête / En livraison → Livrée</p>
                  </div>
                  <div className="filter-pills">
                    {(['Toutes', 'Actives', ...ORDER_STATUSES] as const).map((st) => (
                      <button
                        key={st}
                        className={orderFilter === st ? 'chip selected' : 'chip'}
                        onClick={() => setOrderFilter(st)}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
                <OrderTable
                  orders={filteredOrders}
                  onPrint={printOrder}
                  onStatus={updateOrderStatus}
                />
              </div>
            </div>
          )}

          {/* CUISINE (KDS View) */}
          {page === 'Cuisine' && (
            <div className="content">
              <div className="panel-head">
                <div>
                  <h2>Suivi cuisine ({kitchenOrders.length})</h2>
                  <p>Commandes en attente, en préparation et prêtes</p>
                </div>
              </div>
              {kitchenOrders.length === 0 ? (
                <div className="panel empty-panel">
                  <ChefHat size={34} />
                  <b>Aucune commande en cuisine</b>
                  <span>Les nouvelles commandes apparaîtront ici automatiquement.</span>
                </div>
              ) : (
                <div className="kds-grid">
                  {kitchenOrders.map((o) => {
                    const next = getNextStatus(o.status, o.type);
                    return (
                      <div className={`kds-card ${statusBadgeClass(o.status)}`} key={o.id}>
                        <div className="kds-head">
                          <div>
                            <strong>{o.number}</strong>
                            <span className="kds-type">{o.type}</span>
                          </div>
                          <span className={`status-badge ${statusBadgeClass(o.status)}`}>
                            {o.status}
                          </span>
                        </div>
                        <small className="kds-time">{o.createdAt}</small>
                        {(o.customer || o.phone) && (
                          <div className="kds-customer">
                            {o.customer} {o.phone ? `· ${o.phone}` : ''}
                          </div>
                        )}
                        <div className="kds-items">
                          {o.items.map((it, idx) => (
                            <div className="kds-item" key={`${it.key}-${idx}`}>
                              <div className="kds-item-title">
                                <b>{it.qty}×</b> {it.name}
                                {it.size ? <span> ({it.size})</span> : null}
                              </div>
                              {it.extras && it.extras.length > 0 && (
                                <div className="item-mods extra">+ {it.extras.join(', ')}</div>
                              )}
                              {it.removed && it.removed.length > 0 && (
                                <div className="item-mods sans">
                                  SANS : {it.removed.join(', ')}
                                </div>
                              )}
                              {it.note && <div className="item-mods note">"{it.note}"</div>}
                            </div>
                          ))}
                        </div>
                        {o.orderNote && (
                          <div className="kds-order-note">Note : {o.orderNote}</div>
                        )}
                        <div className="kds-actions">
                          <button
                            className="print-btn small-btn"
                            onClick={() => printOrder(o, 'kitchen')}
                          >
                            <Printer size={14} /> Bon cuisine
                          </button>
                          {next && (
                            <button
                              className="checkout small-btn"
                              onClick={() => updateOrderStatus(o.id, next)}
                            >
                              {next} <ArrowRight size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* LIVRAISON */}
          {page === 'Livraison' && (
            <div className="content">
              <div className="panel">
                <div className="panel-head">
                  <div>
                    <h2>Suivi des livraisons ({deliveryOrders.length})</h2>
                    <p>Coordonnées client, adresse et frais de livraison</p>
                  </div>
                </div>
                {deliveryOrders.length === 0 ? (
                  <p className="empty-inline">Aucune commande en livraison pour le moment.</p>
                ) : (
                  <div className="delivery-grid">
                    {deliveryOrders.map((o) => {
                      const next = getNextStatus(o.status, o.type);
                      return (
                        <div className="delivery-card" key={o.id}>
                          <div className="kds-head">
                            <strong>{o.number}</strong>
                            <span className={`status-badge ${statusBadgeClass(o.status)}`}>
                              {o.status}
                            </span>
                          </div>
                          <div className="delivery-card-info">
                            <div>
                              <User size={14} /> <b>{o.customer || '—'}</b>
                            </div>
                            <div>
                              <Phone size={14} />{' '}
                              {o.phone ? <a href={`tel:${o.phone}`}>{o.phone}</a> : '—'}
                            </div>
                            <div>
                              <MapPin size={14} /> <span>{o.address || '—'}</span>
                            </div>
                          </div>
                          <div className="delivery-card-totals">
                            <span>Livraison : {money(o.deliveryFee)}</span>
                            <strong>Total : {money(o.total)}</strong>
                          </div>
                          <div className="kds-actions">
                            <button
                              className="print-btn small-btn"
                              onClick={() => printOrder(o, 'ticket')}
                            >
                              <Printer size={14} /> Ticket livraison
                            </button>
                            {next && (
                              <button
                                className="checkout small-btn"
                                onClick={() => updateOrderStatus(o.id, next)}
                              >
                                {next} <ArrowRight size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CLIENTS */}
          {page === 'Clients' && (
            <div className="content">
              <div className="panel">
                <div className="panel-head wrap-head">
                  <div>
                    <h2>Clients téléphone ({customers.length})</h2>
                    <p>Enregistrés automatiquement lors des commandes par téléphone</p>
                  </div>
                  <div className="search">
                    <Search size={16} />
                    <input
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      placeholder="Rechercher téléphone, nom, adresse..."
                    />
                  </div>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Téléphone</th>
                        <th>Nom</th>
                        <th>Adresse</th>
                        <th>Commandes</th>
                        <th>Total dépensé</th>
                        <th>Dernière commande</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCustomers.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="empty-cell">
                            Aucun client enregistré pour le moment.
                          </td>
                        </tr>
                      ) : (
                        filteredCustomers.map((c) => (
                          <tr key={c.normalizedPhone}>
                            <td>
                              <b>{c.phone}</b>
                            </td>
                            <td>{c.name || '—'}</td>
                            <td className="wrap-cell">{c.address || '—'}</td>
                            <td>{c.ordersCount}</td>
                            <td>
                              <b>{money(c.totalSpent)}</b>
                            </td>
                            <td>{c.lastOrderAt}</td>
                            <td>
                              <div className="action-row">
                                <button
                                  className="chip selected small-chip"
                                  onClick={() => startDeliveryForCustomer(c)}
                                >
                                  <Bike size={12} /> Commander
                                </button>
                                <button
                                  className="icon-btn"
                                  onClick={() => setEditingCustomer({ ...c })}
                                  title="Modifier"
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  className="icon-btn"
                                  onClick={() => deleteCustomer(c.normalizedPhone)}
                                  title="Supprimer"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* PRODUITS */}
          {page === 'Produits' && (
            <div className="content">
              <div className="panel">
                <div className="panel-head wrap-head">
                  <div>
                    <h2>Catalogue produits ({products.length})</h2>
                    <p>Prix en dinars tunisiens (DT · 3 décimales)</p>
                  </div>
                  <button className="primary" onClick={() => setShowAddProduct(true)}>
                    <Plus size={16} /> Ajouter produit
                  </button>
                </div>
                <div className="category-row compact-cats">
                  {categories.map((c) => (
                    <button
                      key={c}
                      className={catalogFilter === c ? 'chip selected' : 'chip'}
                      onClick={() => setCatalogFilter(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Produit</th>
                        <th>Catégorie</th>
                        <th>Prix / tailles</th>
                        <th>État</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products
                        .filter((p) => catalogFilter === 'Tous' || p.category === catalogFilter)
                        .map((p) => (
                          <tr key={p.id}>
                            <td>
                              <b>
                                {CATEGORY_EMOJI[p.category]} {p.name}
                              </b>
                            </td>
                            <td>{p.category}</td>
                            <td>
                              {p.prices
                                ? `Jr ${p.prices.Junior.toFixed(3)} · Sr ${p.prices.Senior.toFixed(3)} · Mg ${p.prices.Mega.toFixed(3)} DT`
                                : money(p.price ?? 0)}
                            </td>
                            <td>
                              <button
                                className={p.active ? 'active-tag' : 'inactive-tag'}
                                onClick={() => toggleProductActive(p.id)}
                              >
                                {p.active ? 'Actif' : 'Masqué'}
                              </button>
                            </td>
                            <td>
                              <button
                                className="icon-btn"
                                onClick={() => deleteProduct(p.id)}
                                title="Supprimer"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* RAPPORTS / CLÔTURE */}
          {page === 'Rapports' && (
            <div className="content">
              <div className="stats">
                <div className="stat">
                  <span>Ventes aujourd'hui</span>
                  <b>{money(todayTotal)}</b>
                  <small>Hors commandes annulées</small>
                </div>
                <div className="stat">
                  <span>Nombre de tickets</span>
                  <b>{todayOrders.length}</b>
                  <small>{orders.length} au total</small>
                </div>
                <div className="stat">
                  <span>{t.avgTicket}</span>
                  <b>{money(todayOrders.length ? todayTotal / todayOrders.length : 0)}</b>
                  <small>Moyenne du jour</small>
                </div>
                <div className="stat">
                  <span>Frais de livraison</span>
                  <b>{money(todayDeliveryFees)}</b>
                  <small>Remises : {money(todayDiscounts)}</small>
                </div>
              </div>

              <div className="dash-grid">
                <div className="panel">
                  <h2>Clôture de caisse · Paiements</h2>
                  {(['Espèces', 'Carte', 'Mixte'] as PaymentMethod[]).map((p) => {
                    const list = todayOrders.filter((o) => o.payment === p);
                    const sum = list.reduce((s, o) => s + o.total, 0);
                    return (
                      <div className="report-row" key={p}>
                        <span>
                          {p} <small>({list.length} ticket(s))</small>
                        </span>
                        <b>{money(sum)}</b>
                      </div>
                    );
                  })}
                  <div className="report-row highlight-row">
                    <span>Espèces attendues en caisse</span>
                    <strong>
                      {money(
                        todayOrders
                          .filter((o) => o.payment === 'Espèces')
                          .reduce((s, o) => s + o.total, 0),
                      )}
                    </strong>
                  </div>
                  <button className="primary" onClick={exportCsv}>
                    <Download size={16} /> Exporter CSV
                  </button>
                </div>

                <div className="panel">
                  <h2>{t.bestSellers}</h2>
                  {bestSellers.length === 0 ? (
                    <p className="empty-inline">Aucune vente enregistrée.</p>
                  ) : (
                    <div className="best-sellers">
                      {bestSellers.map((item, idx) => (
                        <div className="bs-row" key={item.name}>
                          <span className="bs-rank">#{idx + 1}</span>
                          <div className="bs-main">
                            <div className="bs-top">
                              <b>{item.name}</b>
                              <span>
                                {item.qty}× · {money(item.revenue)}
                              </span>
                            </div>
                            <div className="bs-bar">
                              <div
                                className="bs-fill"
                                style={{ width: `${(item.qty / maxBestSellerQty) * 100}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PARAMÈTRES */}
          {page === 'Paramètres' && (
            <div className="content">
              <div className="panel settings-panel">
                <h2>Paramètres du restaurant</h2>
                <div className="setting-edit">
                  <label>Nom commercial</label>
                  <input
                    value={settings.restaurantName}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, restaurantName: e.target.value }))
                    }
                  />
                </div>
                <div className="setting-edit">
                  <label>Téléphone du restaurant (affiché sur ticket)</label>
                  <input
                    value={settings.restaurantPhone}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, restaurantPhone: e.target.value }))
                    }
                    placeholder="Ex: 71 123 456"
                  />
                </div>
                <div className="setting-edit">
                  <label>Adresse du restaurant</label>
                  <input
                    value={settings.restaurantAddress}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, restaurantAddress: e.target.value }))
                    }
                  />
                </div>
                <div className="setting-edit">
                  <label>Frais de livraison par défaut (DT)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.500"
                    value={settings.defaultDeliveryFee}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value));
                      setSettings((s) => ({ ...s, defaultDeliveryFee: val }));
                      setDeliveryFee(val);
                    }}
                  />
                </div>
                <div className="setting">
                  <span>Devise</span>
                  <b>TND – Dinar tunisien (3 décimales)</b>
                </div>
                <div className="setting">
                  <span>Imprimante</span>
                  <b>Thermique 80 mm (Ticket livraison & Bon cuisine)</b>
                </div>
                <div className="setting">
                  <span>Stockage local</span>
                  <b>
                    {products.length} produits · {orders.length} commandes · {customers.length}{' '}
                    clients
                  </b>
                </div>
                <div className="setting">
                  <span>Connexion</span>
                  <b>{online ? 'Internet disponible' : 'Mode hors ligne'}</b>
                </div>
                <p className="notice">
                  Toutes vos commandes, clients téléphone, produits et paramètres sont sauvegardés
                  automatiquement dans le navigateur (`localStorage`). Aucune donnée n'est perdue
                  lors d'un rafraîchissement.
                </p>
                <button
                  className="primary"
                  onClick={() => {
                    if (
                      confirm(
                        'Effacer toutes les données locales (commandes, clients, produits personnalisés) ?',
                      )
                    ) {
                      localStorage.clear();
                      location.reload();
                    }
                  }}
                >
                  Réinitialiser les données de démonstration
                </button>
              </div>
            </div>
          )}
        </main>

        {toast && <div className="toast">{toast}</div>}

        {/* PRODUCT CUSTOMIZATION MODAL */}
        {customize && (
          <div className="modal-backdrop" onClick={() => setCustomize(null)}>
            <div className="modal modal-wide" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <div>
                  <h2>
                    {CATEGORY_EMOJI[customize.product.category]} {customize.product.name}
                  </h2>
                  <p className="modal-sub">{customize.product.category}</p>
                </div>
                <button className="icon-btn" onClick={() => setCustomize(null)}>
                  <X size={18} />
                </button>
              </div>

              {customize.product.prices && (
                <div>
                  <label className="group-label">{t.pizzaSize}</label>
                  <div className="chip-group">
                    {PIZZA_SIZES.map((s) => (
                      <button
                        key={s}
                        className={customize.size === s ? 'chip selected' : 'chip'}
                        onClick={() => setCustomize((old) => (old ? { ...old, size: s } : null))}
                      >
                        {s} · {money(customize.product.prices![s])}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="group-label">{t.extras}</label>
                <div className="chip-group">
                  {EXTRA_TOPPINGS.map((ext) => {
                    const active = customize.extras.includes(ext.name);
                    return (
                      <button
                        key={ext.id}
                        className={active ? 'chip selected extra-chip' : 'chip'}
                        onClick={() => toggleExtra(ext.name)}
                      >
                        + {ext.name} ({ext.price.toFixed(3)})
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="group-label">{t.removeIngredients}</label>
                <div className="chip-group">
                  {REMOVABLE_INGREDIENTS.map((ing) => {
                    const active = customize.removed.includes(ing);
                    return (
                      <button
                        key={ing}
                        className={active ? 'chip sans-selected' : 'chip'}
                        onClick={() => toggleRemoved(ing)}
                      >
                        − {ing}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="group-label">{t.kitchenNote}</label>
                <input
                  value={customize.note}
                  onChange={(e) =>
                    setCustomize((old) => (old ? { ...old, note: e.target.value } : null))
                  }
                  placeholder="Ex: Bien cuite, sans sel, coupée en 8..."
                />
              </div>

              <button className="checkout full" onClick={saveCustomization}>
                {customize.editingKey ? t.updateItem : t.addToCart} ·{' '}
                {money(computeCustomPrice(customize).unit)}
              </button>
            </div>
          </div>
        )}

        {/* ADD PRODUCT MODAL */}
        {showAddProduct && (
          <div className="modal-backdrop" onClick={() => setShowAddProduct(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <h2>Nouveau produit</h2>
                <button className="icon-btn" onClick={() => setShowAddProduct(false)}>
                  <X size={18} />
                </button>
              </div>
              <label>Nom du produit</label>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ex: Pizza Sicilienne"
              />
              <label>Catégorie</label>
              <select
                value={newCategory}
                onChange={(e) => {
                  const cat = e.target.value as Category;
                  setNewCategory(cat);
                  if (cat === 'Pizzas') setNewUseSizes(true);
                }}
              >
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={newUseSizes}
                  onChange={(e) => setNewUseSizes(e.target.checked)}
                />
                Décliner en tailles (Junior / Senior / Mega)
              </label>

              {newUseSizes ? (
                <div className="sizes-input-grid">
                  <div>
                    <label>Junior (DT)</label>
                    <input
                      type="number"
                      step="0.500"
                      min="0"
                      value={newJunior}
                      onChange={(e) => setNewJunior(e.target.value)}
                    />
                  </div>
                  <div>
                    <label>Senior (DT)</label>
                    <input
                      type="number"
                      step="0.500"
                      min="0"
                      value={newSenior}
                      onChange={(e) => setNewSenior(e.target.value)}
                    />
                  </div>
                  <div>
                    <label>Mega (DT)</label>
                    <input
                      type="number"
                      step="0.500"
                      min="0"
                      value={newMega}
                      onChange={(e) => setNewMega(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <>
                  <label>Prix (DT)</label>
                  <input
                    type="number"
                    step="0.500"
                    min="0"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="Ex: 12.000"
                  />
                </>
              )}
              <button className="checkout full" onClick={addNewProduct}>
                Enregistrer le produit
              </button>
            </div>
          </div>
        )}

        {/* EDIT CUSTOMER MODAL */}
        {editingCustomer && (
          <div className="modal-backdrop" onClick={() => setEditingCustomer(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <h2>Modifier client</h2>
                <button className="icon-btn" onClick={() => setEditingCustomer(null)}>
                  <X size={18} />
                </button>
              </div>
              <label>Téléphone</label>
              <input
                value={editingCustomer.phone}
                onChange={(e) =>
                  setEditingCustomer((c) => (c ? { ...c, phone: e.target.value } : null))
                }
              />
              <label>Nom du client</label>
              <input
                value={editingCustomer.name}
                onChange={(e) =>
                  setEditingCustomer((c) => (c ? { ...c, name: e.target.value } : null))
                }
              />
              <label>Adresse de livraison / Quartier</label>
              <input
                value={editingCustomer.address}
                onChange={(e) =>
                  setEditingCustomer((c) => (c ? { ...c, address: e.target.value } : null))
                }
              />
              <button className="checkout full" onClick={saveCustomerEdit}>
                Enregistrer
              </button>
            </div>
          </div>
        )}
      </div>

      {printJob && (
        <ReceiptPrint order={printJob.order} mode={printJob.mode} settings={settings} />
      )}
    </>
  );
}

function OrderTable({
  orders,
  onPrint,
  onStatus,
}: {
  orders: Order[];
  onPrint: (o: Order, mode?: PrintMode) => void;
  onStatus: (id: number, s: OrderStatus) => void;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>N°</th>
            <th>Date / Heure</th>
            <th>Type & Client</th>
            <th>Articles</th>
            <th>Total</th>
            <th>Paiement</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.length === 0 ? (
            <tr>
              <td colSpan={8} className="empty-cell">
                Aucune commande pour le moment.
              </td>
            </tr>
          ) : (
            orders.map((o) => {
              const next = getNextStatus(o.status, o.type);
              return (
                <tr key={o.id}>
                  <td>
                    <b>{o.number}</b>
                  </td>
                  <td>{o.createdAt}</td>
                  <td className="wrap-cell">
                    <span className="order-type-chip">{o.type}</span>
                    {o.customer || o.phone ? (
                      <div className="order-client-mini">
                        <b>{o.customer}</b> {o.phone ? `· ${o.phone}` : ''}
                        {o.type === 'Livraison' && o.address ? <div>{o.address}</div> : null}
                      </div>
                    ) : null}
                  </td>
                  <td>{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                  <td>
                    <b>{money(o.total)}</b>
                    {o.type === 'Livraison' && o.deliveryFee > 0 && (
                      <div className="sub-money">dont livr. {money(o.deliveryFee)}</div>
                    )}
                  </td>
                  <td>{o.payment}</td>
                  <td>
                    <div className="status-cell">
                      <select
                        className={`status-select ${statusBadgeClass(o.status)}`}
                        value={o.status}
                        onChange={(e) => onStatus(o.id, e.target.value as OrderStatus)}
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      {next && (
                        <button
                          className="advance-btn"
                          onClick={() => onStatus(o.id, next)}
                          title={`Passer à : ${next}`}
                        >
                          <ArrowRight size={13} />
                        </button>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="action-row">
                      <button
                        className="icon-btn"
                        onClick={() => onPrint(o, 'ticket')}
                        title="Ticket de caisse / livraison"
                      >
                        <Receipt size={15} />
                      </button>
                      <button
                        className="icon-btn"
                        onClick={() => onPrint(o, 'kitchen')}
                        title="Bon cuisine"
                      >
                        <ChefHat size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
