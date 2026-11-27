import { db } from "../db.js";
import { hashPassword } from "./password.js";
import { runMigrations } from "./migration-runner.js";

db.exec(`
  DROP VIEW IF EXISTS vwCustomerList;
  DROP VIEW IF EXISTS vwBeanStock;
  DROP TABLE IF EXISTS tblSession;
  DROP TABLE IF EXISTS users;
  DROP TABLE IF EXISTS schema_migrations;
  DROP TABLE IF EXISTS tblFavourite;
  DROP TABLE IF EXISTS tblCartLine;
  DROP TABLE IF EXISTS tblCart;
  DROP TABLE IF EXISTS tblOrderLine;
  DROP TABLE IF EXISTS tblOrder;
  DROP TABLE IF EXISTS tblBeanRegion;
  DROP TABLE IF EXISTS tblCustomer;
  DROP TABLE IF EXISTS tblCoffeeBean;
  DROP TABLE IF EXISTS tblStaff;
  DROP TABLE IF EXISTS tblRegion;

  CREATE TABLE tblRegion (
    regionID INTEGER PRIMARY KEY AUTOINCREMENT,
    regionName TEXT NOT NULL UNIQUE,
    shippingFee REAL NOT NULL CHECK (shippingFee >= 0)
  );

  CREATE TABLE tblCoffeeBean (
    beanID INTEGER PRIMARY KEY AUTOINCREMENT,
    beanName TEXT NOT NULL,
    originCountry TEXT NOT NULL,
    pricePer250g REAL NOT NULL CHECK (pricePer250g > 0),
    stockQuantity INTEGER NOT NULL CHECK (stockQuantity >= 0),
    harvestDate TEXT NOT NULL,
    isOrganic INTEGER NOT NULL CHECK (isOrganic IN (0, 1))
  );

  CREATE TABLE tblBeanRegion (
    beanRegionID INTEGER PRIMARY KEY AUTOINCREMENT,
    beanID INTEGER NOT NULL,
    regionID INTEGER NOT NULL,
    UNIQUE (beanID, regionID),
    FOREIGN KEY (beanID) REFERENCES tblCoffeeBean(beanID),
    FOREIGN KEY (regionID) REFERENCES tblRegion(regionID)
  );

  -- Dipsagar's table: 7 attributes. Passwords are NOT stored here (see users).
  CREATE TABLE tblCustomer (
    customerID INTEGER PRIMARY KEY AUTOINCREMENT,
    firstName TEXT NOT NULL,
    lastName TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE CHECK (email LIKE '%_@_%._%'),
    regionID INTEGER NOT NULL,
    dateRegistered TEXT NOT NULL,
    isActive INTEGER NOT NULL DEFAULT 1 CHECK (isActive IN (0, 1)),
    FOREIGN KEY (regionID) REFERENCES tblRegion(regionID)
  );

  CREATE TABLE tblStaff (
    staffID INTEGER PRIMARY KEY AUTOINCREMENT,
    firstName TEXT NOT NULL,
    lastName TEXT NOT NULL,
    role TEXT NOT NULL,
    isActive INTEGER NOT NULL DEFAULT 1 CHECK (isActive IN (0, 1))
  );

  CREATE TABLE tblOrder (
    orderID INTEGER PRIMARY KEY AUTOINCREMENT,
    customerID INTEGER NOT NULL,
    staffID INTEGER,
    orderDate TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Placed',
    isDispatched INTEGER NOT NULL DEFAULT 0 CHECK (isDispatched IN (0, 1)),
    FOREIGN KEY (customerID) REFERENCES tblCustomer(customerID),
    FOREIGN KEY (staffID) REFERENCES tblStaff(staffID)
  );

  CREATE TABLE tblOrderLine (
    orderLineID INTEGER PRIMARY KEY AUTOINCREMENT,
    orderID INTEGER NOT NULL,
    beanID INTEGER NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unitPrice REAL NOT NULL CHECK (unitPrice > 0),
    FOREIGN KEY (orderID) REFERENCES tblOrder(orderID),
    FOREIGN KEY (beanID) REFERENCES tblCoffeeBean(beanID)
  );

  -- Logins live here, outside tblCustomer.
  -- role: 'customer' (website), 'admin' (customer management), 'stock' (stock management)
  CREATE TABLE users (
    userID INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'stock')),
    customerID INTEGER UNIQUE,
    FOREIGN KEY (customerID) REFERENCES tblCustomer(customerID)
  );

  -- ===== Data layer "stored procedures" =====
  -- SQLite has no stored procedures, so the equivalent logic lives in the
  -- database as VIEWS (saved queries) and TRIGGERS (rules the database enforces itself).

  -- View: customer list with the region name already joined (used by List / Filter / Find).
  CREATE VIEW vwCustomerList AS
    SELECT c.customerID, c.firstName, c.lastName, c.email, c.regionID,
           r.regionName, c.dateRegistered, c.isActive
    FROM tblCustomer c JOIN tblRegion r ON r.regionID = c.regionID;

  -- View: bean stock with a status label (used by the stock list).
  CREATE VIEW vwBeanStock AS
    SELECT beanID, beanName, originCountry, pricePer250g, stockQuantity,
           CASE WHEN stockQuantity = 0 THEN 'Out of stock'
                WHEN stockQuantity <= 10 THEN 'Low stock'
                ELSE 'In stock' END AS stockStatus
    FROM tblCoffeeBean;

  -- Trigger: customers are never deleted (they are closed or anonymised instead).
  CREATE TRIGGER trgNoCustomerDelete BEFORE DELETE ON tblCustomer
  BEGIN
    SELECT RAISE(ABORT, 'Customers cannot be deleted. Close or anonymise the account instead.');
  END;

  -- Trigger: a bean that appears on an order line cannot be deleted (retire it instead).
  CREATE TRIGGER trgNoBeanDeleteIfOrdered BEFORE DELETE ON tblCoffeeBean
  WHEN EXISTS (SELECT 1 FROM tblOrderLine WHERE beanID = OLD.beanID)
  BEGIN
    SELECT RAISE(ABORT, 'This bean is on past orders and cannot be deleted. Retire it instead.');
  END;

  -- Trigger: a closed customer's login is removed only by anonymise, never silently reactivated here.
  CREATE TRIGGER trgCustomerEmailLower BEFORE INSERT ON tblCustomer
  WHEN NEW.email <> lower(NEW.email)
  BEGIN
    SELECT RAISE(ABORT, 'Email must be stored in lower case.');
  END;
`);

// ---------- Test data ----------
const regions = [["Europe", 30], ["North America", 55], ["Asia", 70], ["Oceania", 75]]  // shipping fees in DKK;
for (const [name, fee] of regions) {
  db.prepare("INSERT INTO tblRegion (regionName, shippingFee) VALUES (?, ?)").run(name, fee);
}

// Prices are per 250g bag, in DKK.
const beans = [
  ["Ethiopia Yirgacheffe", "Ethiopia", 85, 40, "2026-03-10", 1],
  ["Colombia Supremo", "Colombia", 72, 55, "2026-04-02", 0],
  ["Brazil Santos", "Brazil", 65, 12, "2026-02-18", 0],
  ["Kenya AA", "Kenya", 92, 25, "2026-03-28", 1],
  ["Guatemala Antigua", "Guatemala", 79, 5, "2026-01-30", 0],
  ["Sumatra Mandheling", "Indonesia", 82, 33, "2026-05-14", 0],
  ["Costa Rica Tarrazu", "Costa Rica", 88, 18, "2026-04-20", 1],
  ["Vietnam Robusta", "Vietnam", 58, 60, "2026-05-01", 0],
];
for (const b of beans) {
  db.prepare(`
    INSERT INTO tblCoffeeBean (beanName, originCountry, pricePer250g, stockQuantity, harvestDate, isOrganic)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(...b);
}

const beanRegions = [[1, 1], [1, 2], [2, 1], [2, 2], [2, 3], [3, 1], [3, 3], [4, 1], [4, 4],
  [5, 2], [6, 3], [6, 4], [7, 1], [7, 2], [8, 3]];
for (const [beanID, regionID] of beanRegions) {
  db.prepare("INSERT INTO tblBeanRegion (beanID, regionID) VALUES (?, ?)").run(beanID, regionID);
}

const customers = [
  ["Emma", "Larsen", "emma.larsen@example.com", 1, "2026-09-01", 1],
  ["Noah", "Smith", "noah.smith@example.com", 2, "2026-09-05", 1],
  ["Mei", "Chen", "mei.chen@example.com", 3, "2026-09-12", 1],
  ["Liam", "Jones", "liam.jones@example.com", 4, "2026-09-20", 1],
  ["Sofia", "Rossi", "sofia.rossi@example.com", 1, "2026-10-02", 1],
  ["Omar", "Hassan", "omar.hassan@example.com", 1, "2026-10-10", 0],
];
const customerHash = await hashPassword("Customer@123");
for (const [first, last, email, regionID, date, active] of customers) {
  db.prepare(`
    INSERT INTO tblCustomer (firstName, lastName, email, regionID, dateRegistered, isActive)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(first, last, email, regionID, date, active);
  const customerID = db.lastInsertRowId;
  db.prepare("INSERT INTO users (username, passwordHash, role, customerID) VALUES (?, ?, 'customer', ?)")
    .run(email, customerHash, customerID);
}

db.prepare("INSERT INTO tblStaff (firstName, lastName, role) VALUES ('Anna', 'Berg', 'Order Processor')").run();
db.prepare("INSERT INTO tblStaff (firstName, lastName, role) VALUES ('Jack', 'Miller', 'Administrator')").run();

const orders = [
  [1, 1, "2026-10-12", "Dispatched", 1],
  [2, 1, "2026-10-15", "Processing", 0],
  [3, null, "2026-10-20", "Placed", 0],
  [1, 2, "2026-10-25", "Dispatched", 1],
];
for (const o of orders) {
  db.prepare("INSERT INTO tblOrder (customerID, staffID, orderDate, status, isDispatched) VALUES (?, ?, ?, ?, ?)")
    .run(...o);
}

const lines = [[1, 1, 2, 85], [1, 2, 1, 72], [2, 5, 3, 79], [3, 6, 2, 82], [3, 8, 4, 58], [4, 4, 1, 92]];  // unit prices in DKK
for (const l of lines) {
  db.prepare("INSERT INTO tblOrderLine (orderID, beanID, quantity, unitPrice) VALUES (?, ?, ?, ?)").run(...l);
}

// ---- Staff logins: two separate accounts, two separate passwords ----
// Change these after your first login.
db.prepare("INSERT INTO users (username, passwordHash, role) VALUES (?, ?, 'admin')")
  .run("dipsagar", await hashPassword("Dipsagar@123"));
db.prepare("INSERT INTO users (username, passwordHash, role) VALUES (?, ?, 'stock')")
  .run("aswin", await hashPassword("Aswin@123"));

runMigrations(db);  // a fresh database starts fully up to date

// Product details for the demo coffees (columns added by migration 2).
const details = [
  ["Ethiopia Yirgacheffe", "Arabica", "Light", "Floral, citrus, honey", "Washed",
    "A bright, tea-like coffee from the highlands where coffee began. Delicate jasmine aromas with lemon and honey sweetness."],
  ["Colombia Supremo", "Arabica", "Medium", "Caramel, red apple, cocoa", "Washed",
    "A balanced everyday coffee with a smooth body, gentle fruit and a long caramel finish."],
  ["Brazil Santos", "Arabica", "Medium", "Hazelnut, milk chocolate, low acidity", "Natural",
    "Soft and nutty with very low acidity. A classic base for espresso and for anyone who likes a mellow cup."],
  ["Kenya AA", "Arabica", "Medium", "Blackcurrant, grapefruit, brown sugar", "Washed",
    "Vivid and juicy, with berry sweetness and a crisp, wine-like acidity. Grown at altitude on volcanic soil."],
  ["Guatemala Antigua", "Arabica", "Medium", "Cocoa, spice, orange peel", "Washed",
    "Grown in the shadow of three volcanoes. Rich cocoa and soft spice with a clean, bright finish."],
  ["Sumatra Mandheling", "Arabica", "Dark", "Earthy, dark chocolate, cedar", "Wet-hulled",
    "Deep and full-bodied with a low acidity and an earthy sweetness. Brilliant with milk or in a French press."],
  ["Costa Rica Tarrazu", "Arabica", "Medium", "Honey, orange, brown sugar", "Honey",
    "Sweet and clean with a silky body. The honey process leaves a gentle, fruity sweetness in the cup."],
  ["Vietnam Robusta", "Robusta", "Dark", "Bold, cocoa, woody", "Natural",
    "A strong, full-bodied Robusta with a thick crema. Ideal for iced coffee and a powerful morning espresso."],
];
for (const [name, type, roast, notes, processing, description] of details) {
  db.prepare("UPDATE tblCoffeeBean SET beanType = ?, roastLevel = ?, tastingNotes = ?, processingMethod = ?, description = ? WHERE beanName = ?")
    .run(type, roast, notes, processing, description, name);
}
console.log("Database created.");
console.log("Customer management: dipsagar / Dipsagar@123");
console.log("Stock management:    aswin / Aswin@123");
console.log("Demo customers (log in with email): emma.larsen@example.com etc. / Customer@123");
