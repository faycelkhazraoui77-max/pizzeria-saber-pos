PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

-- Production note: store monetary values as INTEGER millimes, not floating-point REAL.
CREATE TABLE IF NOT EXISTS users (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, username TEXT UNIQUE NOT NULL,
 password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'CASHIER', active INTEGER NOT NULL DEFAULT 1,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS categories (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS products (
 id TEXT PRIMARY KEY, category_id TEXT NOT NULL REFERENCES categories(id), name TEXT NOT NULL,
 price_millimes INTEGER, active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS product_sizes (
 id TEXT PRIMARY KEY, product_id TEXT NOT NULL REFERENCES products(id), size_name TEXT NOT NULL,
 price_millimes INTEGER NOT NULL CHECK(price_millimes >= 0), UNIQUE(product_id,size_name)
);
CREATE TABLE IF NOT EXISTS customers (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT, address TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS orders (
 id TEXT PRIMARY KEY, order_number TEXT UNIQUE NOT NULL, customer_id TEXT REFERENCES customers(id),
 user_id TEXT REFERENCES users(id), order_type TEXT NOT NULL CHECK(order_type IN ('Sur place','À emporter','Livraison')),
 status TEXT NOT NULL DEFAULT 'Nouvelle', subtotal_millimes INTEGER NOT NULL DEFAULT 0,
 discount_millimes INTEGER NOT NULL DEFAULT 0, delivery_fee_millimes INTEGER NOT NULL DEFAULT 0,
 total_millimes INTEGER NOT NULL DEFAULT 0, payment_status TEXT NOT NULL DEFAULT 'UNPAID',
 created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS order_items (
 id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id), product_id TEXT REFERENCES products(id),
 product_name_snapshot TEXT NOT NULL, size_name TEXT, quantity INTEGER NOT NULL CHECK(quantity > 0),
 unit_price_millimes INTEGER NOT NULL, line_total_millimes INTEGER NOT NULL, notes TEXT
);
CREATE TABLE IF NOT EXISTS payments (
 id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id), payment_method TEXT NOT NULL,
 amount_millimes INTEGER NOT NULL CHECK(amount_millimes >= 0), created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS deliveries (
 id TEXT PRIMARY KEY, order_id TEXT UNIQUE NOT NULL REFERENCES orders(id), customer_phone TEXT,
 delivery_address TEXT, delivery_zone TEXT, delivery_person TEXT, status TEXT NOT NULL DEFAULT 'PENDING'
);
CREATE TABLE IF NOT EXISTS ingredients (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, unit TEXT NOT NULL,
 quantity_milliunits INTEGER NOT NULL DEFAULT 0, minimum_milliunits INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS recipes (
 id TEXT PRIMARY KEY, product_id TEXT NOT NULL REFERENCES products(id), name TEXT
);
CREATE TABLE IF NOT EXISTS recipe_items (
 id TEXT PRIMARY KEY, recipe_id TEXT NOT NULL REFERENCES recipes(id),
 ingredient_id TEXT NOT NULL REFERENCES ingredients(id), quantity_milliunits INTEGER NOT NULL CHECK(quantity_milliunits > 0)
);
CREATE TABLE IF NOT EXISTS stock_movements (
 id TEXT PRIMARY KEY, ingredient_id TEXT NOT NULL REFERENCES ingredients(id), movement_type TEXT NOT NULL,
 quantity_milliunits INTEGER NOT NULL, reason TEXT, reference_id TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS cash_sessions (
 id TEXT PRIMARY KEY, user_id TEXT REFERENCES users(id), opening_millimes INTEGER NOT NULL,
 closing_millimes INTEGER, expected_millimes INTEGER, opened_at TEXT NOT NULL, closed_at TEXT, status TEXT NOT NULL DEFAULT 'OPEN'
);
CREATE TABLE IF NOT EXISTS expenses (
 id TEXT PRIMARY KEY, description TEXT NOT NULL, amount_millimes INTEGER NOT NULL,
 expense_date TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS sync_queue (
 id TEXT PRIMARY KEY, entity_type TEXT NOT NULL, entity_id TEXT NOT NULL, operation TEXT NOT NULL,
 payload_json TEXT NOT NULL, created_at TEXT NOT NULL, synced_at TEXT, status TEXT NOT NULL DEFAULT 'PENDING',
 retry_count INTEGER NOT NULL DEFAULT 0, UNIQUE(entity_type,entity_id,operation)
);
CREATE TABLE IF NOT EXISTS audit_logs (
 id TEXT PRIMARY KEY, user_id TEXT REFERENCES users(id), action TEXT NOT NULL,
 entity_type TEXT NOT NULL, entity_id TEXT, details_json TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_sync_pending ON sync_queue(status,created_at);

INSERT OR IGNORE INTO settings(key,value) VALUES
 ('restaurant_name','Pizzeria Saber'),('currency','TND'),('language','fr'),
 ('printer_width_mm','80'),('pizza_sizes','Petite,Moyenne,Grande');
