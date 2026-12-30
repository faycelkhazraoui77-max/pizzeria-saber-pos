-- Exemples de catégories et produits. Prix en millimes (1 DT = 1000 millimes).
INSERT OR IGNORE INTO categories(id,name,sort_order) VALUES
 ('cat-pizza','Pizzas',1),('cat-sandwich','Sandwichs',2),('cat-makloub','Makloub',3),
 ('cat-drink','Boissons',4),('cat-extra','Suppléments',5);
INSERT OR IGNORE INTO products(id,category_id,name,active) VALUES
 ('p-margherita','cat-pizza','Margherita',1),('p-neptune','cat-pizza','Neptune',1),
 ('p-four-cheese','cat-pizza','4 Fromages',1),('p-veggie','cat-pizza','Végétarienne',1),
 ('p-escalope','cat-sandwich','Escalope',1),('p-thon','cat-sandwich','Thon',1),
 ('p-makloub-chicken','cat-makloub','Makloub Poulet',1),('p-makloub-mixte','cat-makloub','Makloub Mixte',1),
 ('p-water','cat-drink','Eau 1L',1),('p-soda','cat-drink','Soda',1),('p-juice','cat-drink','Jus',1),
 ('p-extra-cheese','cat-extra','Supplément fromage',1);
INSERT OR IGNORE INTO product_sizes(id,product_id,size_name,price_millimes) VALUES
 ('sz-mar-p','p-margherita','Petite',8000),('sz-mar-m','p-margherita','Moyenne',12000),('sz-mar-g','p-margherita','Grande',16000),
 ('sz-nep-p','p-neptune','Petite',10000),('sz-nep-m','p-neptune','Moyenne',14000),('sz-nep-g','p-neptune','Grande',18000),
 ('sz-4f-p','p-four-cheese','Petite',12000),('sz-4f-m','p-four-cheese','Moyenne',16000),('sz-4f-g','p-four-cheese','Grande',21000),
 ('sz-veg-p','p-veggie','Petite',10000),('sz-veg-m','p-veggie','Moyenne',14000),('sz-veg-g','p-veggie','Grande',18000);
