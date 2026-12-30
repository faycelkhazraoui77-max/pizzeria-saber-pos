export type Lang = 'fr' | 'ar';

export type Category =
  | 'Pizzas'
  | 'Baguette Farcie'
  | 'Cornet & Tabouna'
  | 'Calzone'
  | 'Ojja'
  | 'Sandwichs'
  | 'Makloub'
  | 'Boissons'
  | 'Desserts'
  | 'Suppléments';

export type PizzaSize = 'Junior' | 'Senior' | 'Mega';

export type OrderType = 'Sur place' | 'À emporter' | 'Livraison';

export type OrderStatus =
  | 'En attente'
  | 'En préparation'
  | 'Prête'
  | 'En livraison'
  | 'Livrée'
  | 'Annulée';

export type PaymentMethod = 'Espèces' | 'Carte' | 'Mixte';

export type PrintMode = 'ticket' | 'kitchen';

export type PageKey =
  | 'Tableau de bord'
  | 'Caisse'
  | 'Commandes'
  | 'Cuisine'
  | 'Livraison'
  | 'Clients'
  | 'Produits'
  | 'Rapports'
  | 'Paramètres';

export type ExtraTopping = {
  id: string;
  name: string;
  price: number;
};

export type Product = {
  id: number;
  name: string;
  category: Category;
  prices?: Record<PizzaSize, number>;
  price?: number;
  active: boolean;
  description?: string;
};

export type CartLine = {
  key: string;
  productId: number;
  name: string;
  category?: Category;
  size: string;
  qty: number;
  unitPrice: number;
  basePrice?: number;
  extras?: string[];
  removed?: string[];
  note: string;
};

export type Order = {
  id: number;
  number: string;
  type: OrderType;
  status: OrderStatus;
  items: CartLine[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  payment: PaymentMethod;
  cashReceived?: number;
  changeGiven?: number;
  createdAt: string;
  customer: string;
  phone: string;
  address: string;
  orderNote?: string;
};

export type Customer = {
  phone: string;
  normalizedPhone: string;
  name: string;
  address: string;
  ordersCount: number;
  lastOrderAt: string;
  totalSpent: number;
};

export type Settings = {
  restaurantName: string;
  restaurantPhone: string;
  restaurantAddress: string;
  defaultDeliveryFee: number;
  lang: Lang;
};
