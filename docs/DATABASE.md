# Bean Voyage database schema (after migration 6, 24 Nov 2026)

Rebuilt by `deno task db:create`. Existing databases are upgraded with `deno task db:migrate` (migrations live in `app/tasks/migrations/`).

Migration history: 1 baseline, 2 product details, 3 shopping cart (tblCart, tblCartLine), 4 favourites (tblFavourite), 5 sessions (tblSession), 6 session times stored as ISO text (tblSession rebuilt).

```sql
CREATE TABLE schema_migrations (
    version INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    appliedAt TEXT NOT NULL DEFAULT (datetime('now'))
  );

CREATE TABLE tblBeanRegion (
    beanRegionID INTEGER PRIMARY KEY AUTOINCREMENT,
    beanID INTEGER NOT NULL,
    regionID INTEGER NOT NULL,
    UNIQUE (beanID, regionID),
    FOREIGN KEY (beanID) REFERENCES tblCoffeeBean(beanID),
    FOREIGN KEY (regionID) REFERENCES tblRegion(regionID)
  );

CREATE TABLE tblCart (
        cartID INTEGER PRIMARY KEY AUTOINCREMENT,
        customerID INTEGER NOT NULL UNIQUE,
        updatedAt TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (customerID) REFERENCES tblCustomer(customerID)
      );

CREATE TABLE tblCartLine (
        cartLineID INTEGER PRIMARY KEY AUTOINCREMENT,
        cartID INTEGER NOT NULL,
        beanID INTEGER NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 20),
        UNIQUE (cartID, beanID),
        FOREIGN KEY (cartID) REFERENCES tblCart(cartID) ON DELETE CASCADE,
        FOREIGN KEY (beanID) REFERENCES tblCoffeeBean(beanID)
      );

CREATE TABLE tblCoffeeBean (
    beanID INTEGER PRIMARY KEY AUTOINCREMENT,
    beanName TEXT NOT NULL,
    originCountry TEXT NOT NULL,
    pricePer250g REAL NOT NULL CHECK (pricePer250g > 0),
    stockQuantity INTEGER NOT NULL CHECK (stockQuantity >= 0),
    harvestDate TEXT NOT NULL,
    isOrganic INTEGER NOT NULL CHECK (isOrganic IN (0, 1))
  , description TEXT, imagePath TEXT, beanType TEXT, roastLevel TEXT, tastingNotes TEXT, processingMethod TEXT);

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

CREATE TABLE tblFavourite (
        favouriteID INTEGER PRIMARY KEY AUTOINCREMENT,
        customerID INTEGER NOT NULL,
        beanID INTEGER NOT NULL,
        createdAt TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (customerID, beanID),
        FOREIGN KEY (customerID) REFERENCES tblCustomer(customerID),
        FOREIGN KEY (beanID) REFERENCES tblCoffeeBean(beanID)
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

CREATE TABLE tblRegion (
    regionID INTEGER PRIMARY KEY AUTOINCREMENT,
    regionName TEXT NOT NULL UNIQUE,
    shippingFee REAL NOT NULL CHECK (shippingFee >= 0)
  );

CREATE TABLE tblSession (
        sessionHash TEXT PRIMARY KEY,
        userID INTEGER NOT NULL,
        createdAt TEXT NOT NULL,
        lastSeen TEXT NOT NULL,
        expiresAt TEXT NOT NULL,
        FOREIGN KEY (userID) REFERENCES users(userID)
      );

CREATE TABLE tblStaff (
    staffID INTEGER PRIMARY KEY AUTOINCREMENT,
    firstName TEXT NOT NULL,
    lastName TEXT NOT NULL,
    role TEXT NOT NULL,
    isActive INTEGER NOT NULL DEFAULT 1 CHECK (isActive IN (0, 1))
  );

CREATE TABLE users (
    userID INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'stock')),
    customerID INTEGER UNIQUE,
    FOREIGN KEY (customerID) REFERENCES tblCustomer(customerID)
  );

CREATE VIEW vwBeanStock AS
    SELECT beanID, beanName, originCountry, pricePer250g, stockQuantity,
           CASE WHEN stockQuantity = 0 THEN 'Out of stock'
                WHEN stockQuantity <= 10 THEN 'Low stock'
                ELSE 'In stock' END AS stockStatus
    FROM tblCoffeeBean;

CREATE VIEW vwCustomerList AS
    SELECT c.customerID, c.firstName, c.lastName, c.email, c.regionID,
           r.regionName, c.dateRegistered, c.isActive
    FROM tblCustomer c JOIN tblRegion r ON r.regionID = c.regionID;

CREATE INDEX idxSessionUser ON tblSession(userID);

CREATE TRIGGER trgCustomerEmailLower BEFORE INSERT ON tblCustomer
  WHEN NEW.email <> lower(NEW.email)
  BEGIN
    SELECT RAISE(ABORT, 'Email must be stored in lower case.');
  END;

CREATE TRIGGER trgNoBeanDeleteIfOrdered BEFORE DELETE ON tblCoffeeBean
  WHEN EXISTS (SELECT 1 FROM tblOrderLine WHERE beanID = OLD.beanID)
  BEGIN
    SELECT RAISE(ABORT, 'This bean is on past orders and cannot be deleted. Retire it instead.');
  END;

CREATE TRIGGER trgNoCustomerDelete BEFORE DELETE ON tblCustomer
  BEGIN
    SELECT RAISE(ABORT, 'Customers cannot be deleted. Close or anonymise the account instead.');
  END;

```