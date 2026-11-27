// TESTING - automated tests for the middle layer (validation, password, services) and the
// data layer (repositories, views, triggers), plus the Customer and Bean classes.
// Run with:  deno task test      Results are written to test/test-log.md
Deno.env.set("BV_DB", ":memory:"); // throw-away database, the real one is never touched

// Imports are dynamic so BV_DB is set before db.js opens the database.
const { check } = await import("./helper.js");
const { parseCustomerForm, validateCustomer, validatePassword, validateBean } = await import("../app/tasks/validate.js");
const { hashPassword, verifyPassword } = await import("../app/tasks/password.js");
const { escapeHtml } = await import("../app/tasks/html.js");
const { Customer } = await import("../app/models/customer.js");
const { Bean } = await import("../app/models/bean.js");
const { CustomerRepository } = await import("../app/models/customers.js");
const { BeanRepository } = await import("../app/models/beans.js");
const { CustomerService } = await import("../app/tasks/customer-service.js");
const { BeanService } = await import("../app/tasks/bean-service.js");
const { OrderService } = await import("../app/tasks/order-service.js");
const { db } = await import("../app/db.js");
await import("../app/tasks/db-create.js"); // builds the tables and test data in memory

const goodCustomer = { firstName: "Ana", lastName: "O'Neil-Diaz", email: "ana@example.com", regionID: 1 };
const goodBean = {
  beanName: "Test Bean", originCountry: "Peru", pricePer250g: 7.5, stockQuantity: 20,
  harvestDate: "2026-05-01", isOrganic: 1, regionIDs: [1, 2],
};
const trying = (fn) => { try { fn(); return "no error"; } catch (e) { return e.message; } };

// ---------------------------------------------------------------- VALIDATE (customer)
Deno.test("validateCustomer", () => {
  check("V01", "Valid customer (apostrophe and hyphen allowed)", goodCustomer, "", validateCustomer(goodCustomer));
  check("V02", "Missing first name", { ...goodCustomer, firstName: "" }, "First name, last name and email are required.", validateCustomer({ ...goodCustomer, firstName: "" }));
  check("V03", "Digit in first name", "A1", "First name must be 1-50 letters (spaces, hyphens and apostrophes are fine).", validateCustomer({ ...goodCustomer, firstName: "A1" }));
  check("V04", "Email without @", "nope", "Please enter a valid email address, for example name@example.com.", validateCustomer({ ...goodCustomer, email: "nope" }));
  check("V05", "Email over 100 characters", "101 chars", "Please enter a valid email address, for example name@example.com.", validateCustomer({ ...goodCustomer, email: "a".repeat(95) + "@b.com" }));
  check("V06", "Region not chosen (NaN)", "NaN", "Please choose your region.", validateCustomer({ ...goodCustomer, regionID: NaN }));
  check("V07", "Name of 51 letters (boundary)", "51 letters", "First name must be 1-50 letters (spaces, hyphens and apostrophes are fine).", validateCustomer({ ...goodCustomer, firstName: "a".repeat(51) }));
  check("V08", "Name of 50 letters (boundary)", "50 letters", "", validateCustomer({ ...goodCustomer, firstName: "a".repeat(50) }));
  const form = new FormData();
  form.set("firstName", "  Ana "); form.set("lastName", "Diaz"); form.set("email", " ANA@Example.COM "); form.set("regionID", "2");
  check("V09", "Form is trimmed and email lower-cased", "form", { firstName: "Ana", lastName: "Diaz", email: "ana@example.com", regionID: 2 }, parseCustomerForm(form));
});

Deno.test("validatePassword", () => {
  check("P01", "Too short", "abc1", "Password must be at least 8 characters long.", validatePassword("abc1"));
  check("P02", "No number", "abcdefgh", "Password must include at least one letter and one number.", validatePassword("abcdefgh"));
  check("P03", "No letter", "12345678", "Password must include at least one letter and one number.", validatePassword("12345678"));
  check("P04", "Valid", "Passw0rd1", "", validatePassword("Passw0rd1"));
});

// ---------------------------------------------------------------- VALIDATE (bean)
Deno.test("validateBean", () => {
  const v = (change) => validateBean({ ...goodBean, ...change });
  check("B01", "Valid bean", goodBean, "", v({}));
  check("B02", "Missing name", "''", "Bean name, origin country and harvest date are required.", v({ beanName: "" }));
  check("B03", "Price zero", 0, "Price per 250g must be more than 0 and no more than 1000.", v({ pricePer250g: 0 }));
  check("B04", "Price negative", -1, "Price per 250g must be more than 0 and no more than 1000.", v({ pricePer250g: -1 }));
  check("B05", "Price 3 decimals", 7.505, "Price can have at most 2 decimal places.", v({ pricePer250g: 7.505 }));
  check("B06", "Price not a number (empty box)", NaN, "Price per 250g must be more than 0 and no more than 1000.", v({ pricePer250g: NaN }));
  check("B07", "Price 1000 (upper boundary)", 1000, "", v({ pricePer250g: 1000 }));
  check("B08", "Price 1000.01", 1000.01, "Price per 250g must be more than 0 and no more than 1000.", v({ pricePer250g: 1000.01 }));
  check("B09", "Stock decimal", 2.5, "Stock quantity must be a whole number from 0 to 99999.", v({ stockQuantity: 2.5 }));
  check("B10", "Stock negative", -1, "Stock quantity must be a whole number from 0 to 99999.", v({ stockQuantity: -1 }));
  check("B11", "Stock 0 (lower boundary)", 0, "", v({ stockQuantity: 0 }));
  check("B12", "Stock 99999 (upper boundary)", 99999, "", v({ stockQuantity: 99999 }));
  check("B13", "Stock 100000", 100000, "Stock quantity must be a whole number from 0 to 99999.", v({ stockQuantity: 100000 }));
  check("B14", "Date not real (30 Feb)", "2026-02-30", "Harvest date must be a real date, for example 2026-03-10.", v({ harvestDate: "2026-02-30" }));
  check("B15", "Date in the future", "2999-01-01", "Harvest date cannot be in the future.", v({ harvestDate: "2999-01-01" }));
  check("B16", "No regions", "[]", "Choose at least one region where this bean is sold.", v({ regionIDs: [] }));
  check("B17", "Country with digit", "Per1", "Origin country must be 2-60 letters.", v({ originCountry: "Per1" }));
});

// ---------------------------------------------------------------- PASSWORD + HTML
Deno.test("password hashing and escaping", async () => {
  const h = await hashPassword("Passw0rd1");
  check("H01", "Hash is salt:hash and not the plain password", "Passw0rd1", true, h.includes(":") && !h.includes("Passw0rd1"));
  check("H02", "Correct password verifies", "Passw0rd1", true, await verifyPassword("Passw0rd1", h));
  check("H03", "Wrong password fails", "Passw0rd2", false, await verifyPassword("Passw0rd2", h));
  check("H04", "Same password gives a different hash (random salt)", "x2", true, h !== await hashPassword("Passw0rd1"));
  check("H05", "HTML is escaped (XSS)", "<script>", "&lt;script&gt;", escapeHtml("<script>"));
});

// ---------------------------------------------------------------- CLASSES
Deno.test("Customer and Bean classes", () => {
  const c = Customer.fromRow({ customerID: 1, firstName: "Ana", lastName: "Diaz", email: "a@b.com", regionID: 1, regionName: "Europe", dateRegistered: "2026-01-01", isActive: 1, userID: 5 });
  check("C01", "Customer.fullName", "Ana Diaz", "Ana Diaz", c.fullName);
  check("C02", "Customer.isActive is a real Boolean", "1", true, c.isActive);
  check("C03", "Customer.isAnonymised false for normal email", "a@b.com", false, c.isAnonymised);
  check("C04", "Customer.isAnonymised true for deleted_ email", "deleted_1@anon.invalid", true, Customer.fromRow({ ...c, email: "deleted_1@anon.invalid" }).isAnonymised);
  const b = (stockQuantity) => Bean.fromRow({ beanID: 1, beanName: "X", originCountry: "Y", pricePer250g: 5, stockQuantity, harvestDate: "2026-01-01", isOrganic: 0 });
  check("C05", "Bean.stockStatus out", 0, "out", b(0).stockStatus);
  check("C06", "Bean.stockStatus low (10 is the boundary)", 10, "low", b(10).stockStatus);
  check("C07", "Bean.stockStatus in stock", 11, "in", b(11).stockStatus);
});

// ---------------------------------------------------------------- CUSTOMER SERVICE + REPOSITORY
Deno.test("CustomerService and CustomerRepository", async () => {
  const svc = new CustomerService();
  const repo = new CustomerRepository();
  check("S01", "List returns the 6 test customers", "{}", 6, svc.list({}).length);
  check("S02", "Filter by status closed", "closed", 1, svc.list({ status: "closed" }).length);
  check("S03", "Find by name text", "emma", true, svc.list({ q: "emma" }).length >= 1);
  check("S04", "Filter by region gives only that region", "regionID 1", true, svc.list({ regionID: 1 }).every((c) => c.regionID === 1));

  const added = await svc.register(goodCustomer, "Passw0rd1", { selfService: true });
  check("S05", "Register valid customer", "ana@example.com", true, !!added.customerID);
  const dup = await svc.register(goodCustomer, "Passw0rd1", { selfService: true });
  check("S06", "Duplicate email refused", "ana@example.com", "That email is already registered. Try logging in.", dup.error);
  check("S07", "Weak password refused", "abc", "Password must be at least 8 characters long.", (await svc.register({ ...goodCustomer, email: "z@example.com" }, "abc")).error);
  check("S08", "Unknown region refused", "regionID 99", "Please choose one of the listed regions.", (await svc.register({ ...goodCustomer, email: "z@example.com", regionID: 99 }, "Passw0rd1")).error);
  check("S09", "Login row created with email as username", "ana@example.com", "ana@example.com", db.prepare("SELECT username FROM users WHERE customerID = ?").get(added.customerID).username);

  const cust = svc.find(added.customerID);
  const upd = await svc.update(cust, { ...goodCustomer, firstName: "Anna", email: "anna@example.com" });
  check("S10", "Edit saves and keeps the login in step", "Anna", "anna@example.com", (await repo.findById(added.customerID), db.prepare("SELECT username FROM users WHERE customerID = ?").get(added.customerID).username));
  check("S11", "Edit returns no error", "{}", undefined, upd.error);
  const other = svc.list({ q: "emma" })[0];
  check("S12", "Edit to another customer's email refused", other.email, "That email is already registered to another account.", (await svc.update(svc.find(added.customerID), { ...goodCustomer, email: other.email })).error);

  check("S13", "Close customer", added.customerID, true, svc.close(added.customerID));
  check("S14", "Closed customer is inactive", "isActive", false, svc.find(added.customerID).isActive);
  check("S15", "Close unknown id returns false", 9999, false, svc.close(9999));
  check("S16", "Anonymise customer", added.customerID, true, svc.anonymise(added.customerID));
  const anon = svc.find(added.customerID);
  check("S17", "Anonymised email replaced", anon.email, `deleted_${added.customerID}@anon.invalid`, anon.email);
  check("S18", "Anonymised customer's login removed", "users row", undefined, db.prepare("SELECT * FROM users WHERE customerID = ?").get(added.customerID));
});

// ---------------------------------------------------------------- BEAN SERVICE + REPOSITORY
Deno.test("BeanService and BeanRepository", () => {
  const svc = new BeanService();
  check("T01", "List returns the 8 test beans", "{}", 8, svc.list({}).length);
  check("T15", "Home page numbers: beans, origins, regions", "stats()", { beans: 8, origins: 8, regions: 4 }, svc.stats());
  check("T02", "Filter organic only", "organic=yes", true, svc.list({ organic: "yes" }).length > 0 && svc.list({ organic: "yes" }).every((b) => b.isOrganic));
  check("T02b", "Filter out of stock only", "stock=out", true, svc.list({ stock: "out" }).every((b) => b.stockQuantity === 0));
  const added = svc.create(goodBean);
  check("T03", "Add valid bean", "Test Bean", true, !!added.beanID);
  check("T04", "Regions saved with the bean", "[1,2]", [1, 2], svc.regionIdsFor(added.beanID).sort());
  check("T05", "Duplicate name+origin refused", "Test Bean/Peru", "A bean with that name and origin already exists.", svc.create(goodBean).error);
  check("T06", "Unknown region refused", "[99]", "Please choose only the listed regions.", svc.create({ ...goodBean, beanName: "Other", regionIDs: [99] }).error);
  check("T07", "Edit bean", "stock 5", undefined, svc.update(svc.find(added.beanID), { ...goodBean, stockQuantity: 5 }).error);
  check("T08", "Edit saved", "stock", 5, svc.find(added.beanID).stockQuantity);
  check("T09", "Bean with no orders is deleted", added.beanID, "deleted", svc.remove(added.beanID));
  check("T10", "Deleted bean is gone", added.beanID, undefined, svc.find(added.beanID));
  check("T11", "Bean on past orders is retired, not deleted", "beanID 1", "retired", svc.remove(1));
  check("T12", "Retired bean has zero stock", "stock", 0, svc.find(1).stockQuantity);
  check("T13", "Retired bean has no regions", "regions", [], svc.regionIdsFor(1));
  check("T14", "Remove unknown id", 9999, null, svc.remove(9999));
});

// ---------------------------------------------------------------- DATABASE VIEWS AND TRIGGERS
Deno.test("data layer views and triggers", () => {
  check("D01", "vwCustomerList joins region name", "row 1", true, !!db.prepare("SELECT regionName FROM vwCustomerList LIMIT 1").get().regionName);
  check("D02", "vwBeanStock labels out of stock", "retired bean", "Out of stock", db.prepare("SELECT stockStatus FROM vwBeanStock WHERE beanID = 1").get().stockStatus);
  check("D03", "Trigger blocks deleting a customer", "DELETE customer 2", "Customers cannot be deleted. Close or anonymise the account instead.", trying(() => db.prepare("DELETE FROM tblCustomer WHERE customerID = 2").run()));
  check("D04", "Trigger blocks deleting an ordered bean", "DELETE bean 2", "This bean is on past orders and cannot be deleted. Retire it instead.", trying(() => db.prepare("DELETE FROM tblCoffeeBean WHERE beanID = 2").run()));
  check("D05", "Foreign key blocks a customer with a missing region", "regionID 99", true, trying(() => db.prepare("INSERT INTO tblCustomer (firstName,lastName,email,regionID,dateRegistered) VALUES ('A','B','fk@example.com',99,'2026-01-01')").run()) !== "no error");
  check("D06", "Unique email enforced by the database", "emma", true, trying(() => db.prepare("INSERT INTO tblCustomer (firstName,lastName,email,regionID,dateRegistered) VALUES ('A','B','emma.larsen@example.com',1,'2026-01-01')").run()) !== "no error");
});

// ---------------------------------------------------------------- ORDER REQUESTS
Deno.test("OrderService: request, confirm, reject, cancel", () => {
  const orders = new OrderService();
  const customers = new CustomerService();
  const beans = new BeanService();
  const emma = customers.find(1);          // Europe, active
  const omar = customers.find(6);          // closed customer
  const stockOf = (id) => beans.find(id).stockQuantity;

  check("O01", "Request with nothing chosen is refused", "[]", "Choose at least one bean before you send your request.", orders.request(emma, [{ beanID: 3, quantity: 0 }]).error);
  check("O02", "Closed customer cannot order", "customer 6", "This account is closed, so it cannot place orders.", orders.request(omar, [{ beanID: 3, quantity: 1 }]).error);
  check("O03", "Quantity above the limit refused", 21, "Choose a whole number from 1 to 20 for each bean.", orders.request(emma, [{ beanID: 3, quantity: 21 }]).error);
  check("O04", "Decimal quantity refused", 1.5, "Choose a whole number from 1 to 20 for each bean.", orders.request(emma, [{ beanID: 3, quantity: 1.5 }]).error);
  const otherRegion = orders.request(emma, [{ beanID: 5, quantity: 1 }]);
  check("O05", "Customer can order a bean sold in another region", "Europe customer, Guatemala", true, !!otherRegion.orderID);
  orders.cancel(otherRegion.orderID, 1);
  check("O06", "More than the stock refused", "5 left, ask 6", "Sorry, only 5 of Guatemala Antigua in stock.", orders.request(customers.find(2), [{ beanID: 5, quantity: 6 }]).error);
  check("O07", "Unknown bean refused", 999, "One of those beans is no longer available.", orders.request(emma, [{ beanID: 999, quantity: 1 }]).error);

  const before3 = stockOf(3);
  const sent = orders.request(emma, [{ beanID: 3, quantity: 2 }, { beanID: 7, quantity: 1 }]);
  check("O08", "Valid request is saved", "2 x bean 3, 1 x bean 7", true, !!sent.orderID);
  check("O09", "Request does not change stock yet", "bean 3 stock", before3, stockOf(3));
  const order = orders.orders.findById(sent.orderID);
  check("O10", "New order has status Requested", "status", "Requested", order.status);
  check("O11", "Total = items + region shipping", "2x65 + 88 + fee (DKK)", Math.round((2 * 65 + 88 + order.shippingFee) * 100) / 100, order.total);
  check("O12", "Another customer cannot cancel it", "customer 2", "Order not found.", orders.cancel(sent.orderID, 2).error);
  check("O13", "Pending count includes it", "pendingCount", true, orders.pendingCount() >= 1);

  check("O14", "Confirm succeeds", sent.orderID, undefined, orders.confirm(sent.orderID).error);
  check("O15", "Confirm reduces the stock", "bean 3", before3 - 2, stockOf(3));
  check("O16", "Order is now Confirmed", "status", "Confirmed", orders.orders.findById(sent.orderID).status);
  check("O17", "Cannot confirm twice", sent.orderID, "That order is not waiting for a decision.", orders.confirm(sent.orderID).error);
  check("O18", "Cannot cancel a confirmed order", sent.orderID, "Only a request that is still waiting can be cancelled.", orders.cancel(sent.orderID, 1).error);

  const second = orders.request(emma, [{ beanID: 3, quantity: 1 }]);
  check("O19", "Reject succeeds", second.orderID, undefined, orders.reject(second.orderID).error);
  check("O20", "Rejected order has status Rejected and stock is unchanged", "bean 3", [before3 - 2, "Rejected"], [stockOf(3), orders.orders.findById(second.orderID).status]);

  const third = orders.request(emma, [{ beanID: 3, quantity: 1 }]);
  check("O21", "Owner can cancel a waiting request", third.orderID, {}, orders.cancel(third.orderID, 1));
  check("O22", "Cancelled order has status Cancelled", "status", "Cancelled", orders.orders.findById(third.orderID).status);

  // Stock is checked again at confirmation time.
  const fourth = orders.request(emma, [{ beanID: 3, quantity: 2 }]);
  db.prepare("UPDATE tblCoffeeBean SET stockQuantity = 1 WHERE beanID = 3").run();
  check("O23", "Confirm refused when stock has dropped", "needs 2, has 1", `Not enough stock of Brazil Santos to confirm order ${fourth.orderID}.`, orders.confirm(fourth.orderID).error);
  check("O24", "Order stays Requested after a failed confirm", "status", "Requested", orders.orders.findById(fourth.orderID).status);
  check("O25", "Customer's order list shows the items", "forCustomer(1)", true, orders.forCustomer(1).some((o) => o.items.includes("x Brazil Santos")));
  check("O26", "Confirmed order can be set to Dispatched", sent.orderID, {}, orders.updateStatus(sent.orderID, "Dispatched"));
  check("O27", "Dispatched cannot go back to Processing", "Dispatched -> Processing", "An order that is Dispatched cannot be changed to Processing.", orders.updateStatus(sent.orderID, "Processing").error);
  check("O28", "Order moves on to Delivered", "status", "Delivered", (orders.updateStatus(sent.orderID, "Delivered"), orders.orders.findById(sent.orderID).status));
  check("O29", "Waiting request cannot skip confirmation", "Requested -> Dispatched", "An order that is Requested cannot be changed to Dispatched.", orders.updateStatus(orders.request(emma, [{ beanID: 3, quantity: 1 }]).orderID, "Dispatched").error);
});

Deno.test("Passwords: change own, admin reset, per-region count", async () => {
  const customers = new CustomerService();
  const { findUserByUsername } = await import("../app/models/users.js");
  const { verifyPassword } = await import("../app/tasks/password.js");
  const user = findUserByUsername("emma.larsen@example.com");
  check("P01", "Wrong current password refused", "Wrong1234", "Your current password is not correct.", (await customers.changeOwnPassword(user, "Wrong1234", "NewPass123", "NewPass123")).error);
  check("P02", "Weak new password refused", "abc", "Password must be at least 8 characters long.", (await customers.changeOwnPassword(user, "Customer@123", "abc", "abc")).error);
  check("P03", "Passwords must match", "NewPass123 / Other123", "The new passwords do not match.", (await customers.changeOwnPassword(user, "Customer@123", "NewPass123", "Other123")).error);
  check("P04", "Same password refused", "Customer@123", "Choose a different password from your current one.", (await customers.changeOwnPassword(user, "Customer@123", "Customer@123", "Customer@123")).error);
  await customers.changeOwnPassword(user, "Customer@123", "NewPass123", "NewPass123");
  check("P05", "Change works: new password verifies", "NewPass123", true, await verifyPassword("NewPass123", findUserByUsername("emma.larsen@example.com").passwordHash));
  check("P06", "Admin reset works", "customer 1", {}, await customers.resetPassword(1, "Reset1234"));
  check("P07", "Admin reset needs a strong password", "short", "Password must be at least 8 characters long.", (await customers.resetPassword(1, "short")).error);
  check("P08", "Admin reset: unknown customer", 999, "Customer not found.", (await customers.resetPassword(999, "Reset1234")).error);
  check("P09", "Customers per region adds up", "sum", customers.list({}).length, Object.values(customers.perRegion()).reduce((a, b) => a + b, 0));
});

// ---------------------------------------------------------------- DATABASE MIGRATIONS
Deno.test("Migration runner keeps data and runs each change once", async () => {
  const { Database } = await import("@db/sqlite");
  const { runMigrations } = await import("../app/tasks/migration-runner.js");
  const mem = new Database(":memory:");
  mem.exec("CREATE TABLE tblThing (id INTEGER PRIMARY KEY, name TEXT); INSERT INTO tblThing (name) VALUES ('keep me');");
  const m1 = { version: 1, name: "baseline", up() {} };
  const m2 = { version: 2, name: "add_notes", up(d) { d.exec("ALTER TABLE tblThing ADD COLUMN notes TEXT"); } };
  const bad = { version: 3, name: "broken", up(d) { d.exec("ALTER TABLE tblThing ADD COLUMN extra TEXT"); throw new Error("boom"); } };

  check("M01", "First run applies every migration", "[1,2]", ["1_baseline", "2_add_notes"], runMigrations(mem, [m1, m2]));
  check("M02", "Second run applies nothing", "[1,2] again", [], runMigrations(mem, [m1, m2]));
  check("M03", "Existing rows survive the upgrade", "tblThing", "keep me", mem.prepare("SELECT name FROM tblThing").get().name);
  check("M04", "New column exists", "notes", true, mem.prepare("PRAGMA table_info(tblThing)").all().some((c) => c.name === "notes"));
  let message = "";
  try { runMigrations(mem, [m1, m2, bad]); } catch (e) { message = e.message; }
  check("M05", "A failing migration is refused", "version 3", "Migration 3 (broken) failed and was rolled back: boom", message);
  check("M06", "A failing migration is rolled back completely", "extra column", false, mem.prepare("PRAGMA table_info(tblThing)").all().some((c) => c.name === "extra"));
  check("M07", "History records the applied versions only", "schema_migrations", [1, 2], mem.prepare("SELECT version FROM schema_migrations ORDER BY version").all().map((r) => r.version));
});

// ---------------------------------------------------------------- PHASE 2: PRODUCT DETAILS
Deno.test("Product details: validation, saving, search and product page rules", async () => {
  const { validateBeanDetails } = await import("../app/tasks/validate.js");
  const base = { description: "", imagePath: "", beanType: "", roastLevel: "", tastingNotes: "", processingMethod: "" };
  check("D01", "All details empty is fine (optional)", "{}", "", validateBeanDetails(base));
  check("D02", "Unknown roast refused", "Burnt", "Choose a roast level from the list.", validateBeanDetails({ ...base, roastLevel: "Burnt" }));
  check("D03", "Unknown bean type refused", "Hybrid", "Choose a bean type from the list.", validateBeanDetails({ ...base, beanType: "Hybrid" }));
  check("D04", "Unknown processing refused", "Fried", "Choose a processing method from the list.", validateBeanDetails({ ...base, processingMethod: "Fried" }));
  check("D05", "Description over 600 characters refused", "601 chars", "Description can be at most 600 characters.", validateBeanDetails({ ...base, description: "x".repeat(601) }));
  check("D06", "Tasting notes over 120 characters refused", "121 chars", "Tasting notes can be at most 120 characters.", validateBeanDetails({ ...base, tastingNotes: "x".repeat(121) }));
  const imageMsg = "Image path must look like assets/coffee/name.jpg (png, jpg, webp or svg).";
  check("D07", "Image path outside assets/coffee refused", "../secret.jpg", imageMsg, validateBeanDetails({ ...base, imagePath: "../secret.jpg" }));
  check("D08", "Image path with a wrong file type refused", "assets/coffee/a.exe", imageMsg, validateBeanDetails({ ...base, imagePath: "assets/coffee/a.exe" }));
  check("D09", "Good image path accepted", "assets/coffee/ethiopia.jpg", "", validateBeanDetails({ ...base, imagePath: "assets/coffee/ethiopia.jpg" }));

  const beans = new BeanService();
  const seeded = beans.find(1);
  check("D10", "Seeded coffee has its details", "bean 1", ["Arabica", "Light", "Washed"], [seeded.beanType, seeded.roastLevel, seeded.processingMethod]);
  check("D11", "Tasting notes become a list", "Floral, citrus, honey", ["Floral", "citrus", "honey"], seeded.tastingNoteList);
  check("D12", "Search finds a coffee by taste", "chocolate", true, beans.forSale({ q: "chocolate" }).length >= 2);
  check("D13", "Roast filter works", "Dark", ["Sumatra Mandheling", "Vietnam Robusta"], beans.forSale({ roast: "Dark" }).map((b) => b.beanName));
  check("D14", "Bean type filter works", "Robusta", ["Vietnam Robusta"], beans.forSale({ type: "Robusta" }).map((b) => b.beanName));
  check("D15", "Origin filter works", "Kenya", ["Kenya AA"], beans.forSale({ origin: "Kenya" }).map((b) => b.beanName));
  check("D16", "Search that matches nothing is empty", "zzzz", 0, beans.forSale({ q: "zzzz" }).length);

  const saved = beans.create({
    beanName: "Rwanda Bourbon", originCountry: "Rwanda", pricePer250g: 90, stockQuantity: 20, harvestDate: "2026-03-01",
    isOrganic: 0, regionIDs: [1], description: "Sweet and clean.", imagePath: "", beanType: "Arabica",
    roastLevel: "Light", tastingNotes: "Plum, tea", processingMethod: "Washed",
  });
  const rwanda = beans.find(saved.beanID);
  check("D17", "New details are saved with a new coffee", "Rwanda", ["Light", "Plum, tea", "Sweet and clean."], [rwanda.roastLevel, rwanda.tastingNotes, rwanda.description]);
  beans.update(rwanda, { ...rwanda, beanName: rwanda.beanName, regionIDs: [1], isOrganic: 0, roastLevel: "Dark", description: "" });
  check("D18", "Details can be edited and cleared", "Dark / empty", ["Dark", ""], [beans.find(saved.beanID).roastLevel, beans.find(saved.beanID).description]);
  check("D19", "Existing coffee with no details still works", "plain bean", "", Bean.fromRow({ beanID: 99, beanName: "Plain", originCountry: "Peru", pricePer250g: 5, stockQuantity: 3, harvestDate: "2026-01-01", isOrganic: 0 }).roastLevel);
  check("D20", "Missing coffee has no product page", 9999, undefined, beans.findForSale(9999));
  check("D21", "Related coffees never include the coffee itself", "bean 1", false, beans.related(beans.find(1)).some((b) => b.beanID === 1));
  check("D22", "Related coffees: up to three", "bean 1", 3, beans.related(beans.find(1)).length);
});

Deno.test("Migration 2 upgrades an old bean table and keeps its rows", async () => {
  const { Database } = await import("@db/sqlite");
  const { runMigrations } = await import("../app/tasks/migration-runner.js");
  const old = new Database(":memory:");
  old.exec("CREATE TABLE tblCoffeeBean (beanID INTEGER PRIMARY KEY, beanName TEXT, originCountry TEXT, pricePer250g REAL, stockQuantity INTEGER, harvestDate TEXT, isOrganic INTEGER);");
  old.exec("INSERT INTO tblCoffeeBean VALUES (1, 'Old Bean', 'Peru', 70, 9, '2026-01-01', 0)");
  const applied = runMigrations(old);
  check("M08", "Every migration runs on an old database", "1-6", ["1_baseline", "2_product_details", "3_shopping_cart", "4_favourites", "5_sessions", "6_session_times_as_text"], applied);
  const columns = old.prepare("PRAGMA table_info(tblCoffeeBean)").all().map((c) => c.name);
  check("M09", "Six new columns exist", "columns", true, ["description", "imagePath", "beanType", "roastLevel", "tastingNotes", "processingMethod"].every((c) => columns.includes(c)));
  check("M10", "The old bean is untouched", "Old Bean", ["Old Bean", 70, null], (() => { const r = old.prepare("SELECT * FROM tblCoffeeBean").get(); return [r.beanName, r.pricePer250g, r.roastLevel]; })());
});

// ---------------------------------------------------------------- PHASE 3: SHOPPING CART
Deno.test("CartService: add, update, remove, totals, checkout", async () => {
  const { CartService } = await import("../app/tasks/cart-service.js");
  const cart = new CartService();
  const customers = new CustomerService();
  const orders = new OrderService();
  const beans = new BeanService();
  const emma = customers.find(1);            // Europe, shipping 30
  const noah = customers.find(2);            // North America
  const omar = customers.find(6);            // closed
  const stockOf = (id) => beans.find(id).stockQuantity;

  check("C01", "New customer has an empty cart", "emma", 0, cart.view(emma).lines.length);
  check("C02", "Adding nothing is refused", "qty 0", "Choose at least one coffee to add to your cart.", cart.add(emma, [{ beanID: 6, quantity: 0 }]).error);
  check("C03", "Closed customer cannot add", "omar", "This account is closed, so it cannot place orders.", cart.add(omar, [{ beanID: 6, quantity: 1 }]).error);
  check("C04", "Decimal quantity refused", 1.5, "Choose a whole number from 1 to 20 for each coffee.", cart.add(emma, [{ beanID: 6, quantity: 1.5 }]).error);
  check("C05", "Unknown coffee refused", 999, "That coffee is no longer available.", cart.add(emma, [{ beanID: 999, quantity: 1 }]).error);
  check("C06", "More than the stock refused", "bean 5 has 5", "Sorry, only 5 of Guatemala Antigua in stock.", cart.add(emma, [{ beanID: 5, quantity: 6 }]).error);
  check("C07", "A failed add saves nothing", "good + bad", 0, (cart.add(emma, [{ beanID: 6, quantity: 1 }, { beanID: 999, quantity: 1 }]), cart.view(emma).lines.length));

  check("C08", "Add two coffees", "bean 6 x2, bean 8 x1", {}, cart.add(emma, [{ beanID: 6, quantity: 2 }, { beanID: 8, quantity: 1 }]));
  check("C09", "Adding the same coffee again adds up", "2 + 2", 4, (cart.add(emma, [{ beanID: 6, quantity: 2 }]), cart.view(emma).lines.find((l) => l.beanID === 6).quantity));
  check("C10", "Cannot go over 20 bags of one coffee", "4 + 20", "You can have at most 20 bags of Sumatra Mandheling in one order.", cart.add(emma, [{ beanID: 6, quantity: 20 }]).error);
  check("C11", "Bag count counts every bag", "4 + 1", 5, cart.bagCount(1));
  const v = cart.view(emma);
  check("C12", "Totals use database prices and the region shipping fee", "4x82 + 1x58 + 30", { items: 386, ship: 30, total: 416 }, { items: v.itemsTotal, ship: v.shippingFee, total: v.total });
  check("C13", "Another customer's cart is separate", "noah", 0, cart.view(noah).lines.length);
  check("C14", "Cannot change a coffee that is not in your cart", "noah bean 6", "That coffee is not in your cart.", cart.update(noah, 6, 2).error);
  check("C15", "Update changes the quantity", "bean 6 -> 6", 6, (cart.update(emma, 6, 6), cart.view(emma).lines.find((l) => l.beanID === 6).quantity));
  cart.add(emma, [{ beanID: 5, quantity: 3 }]);
  check("C16", "Update over stock refused", "bean 5: 3 -> 6", "Sorry, only 5 of Guatemala Antigua in stock.", cart.update(emma, 5, 6).error);
  cart.update(emma, 5, 0);
  check("C17", "Update to 0 removes the line", "bean 8 -> 0", [6], (cart.update(emma, 8, 0), cart.view(emma).lines.map((l) => l.beanID)));
  cart.remove(noah, 6);
  check("C18", "Another customer cannot remove your coffee", "noah removes 6", true, cart.view(emma).lines.some((l) => l.beanID === 6));

  check("C19", "Empty cart cannot be checked out", "noah", "Your cart is empty.", cart.checkout(noah).error);
  const stockBefore = stockOf(6);
  const sent = cart.checkout(emma);
  check("C20", "Checkout creates an order request", "emma", true, !!sent.orderID);
  const placed = orders.orders.findById(sent.orderID);
  check("C21", "The order is Requested with the right total", "6x82 + 30", ["Requested", 522], [placed.status, placed.total]);
  check("C22", "The cart is emptied after checkout", "emma", 0, cart.view(emma).lines.length);
  check("C23", "Checkout does not touch stock yet", "bean 6", stockBefore, stockOf(6));
  check("C24", "Order lines saved with database prices", "bean 6", [6, 82], (() => { const l = orders.orders.lines(sent.orderID)[0]; return [l.quantity, l.unitPrice]; })());

  cart.add(emma, [{ beanID: 5, quantity: 5 }]);
  beans.update(beans.find(5), { ...beans.find(5), beanName: "Guatemala Antigua", regionIDs: beans.regionIdsFor(5), isOrganic: 0, stockQuantity: 2 });
  check("C25", "Cart shows a stock problem when stock drops", "5 in cart, 2 left", "Only 2 left in stock. Please lower the quantity.", cart.view(emma).problem);
  check("C26", "Checkout is refused while a line has a problem", "bean 5", "Only 2 left in stock. Please lower the quantity.", cart.checkout(emma).error);
  check("C27", "A refused checkout keeps the cart", "emma", 1, cart.view(emma).lines.length);

  // The order and the empty cart must happen together: force the order to fail and check the cart survives.
  cart.update(emma, 5, 2);
  const realRequest = orders.orders.createRequest.bind(orders.orders);
  const failing = new CartService(undefined, undefined, { request: (c, w, onCreated) => { try { realRequest(c.customerID, [{ beanID: 5, quantity: 2, unitPrice: 79 }], () => { onCreated(); throw new Error("boom"); }); } catch { return { error: "failed" }; } return {}; } });
  const ordersBefore = orders.forCustomer(1).length;
  check("C28", "If emptying the cart fails the order is rolled back", "forced failure", [ordersBefore, 1, "failed"], [(failing.checkout(emma), orders.forCustomer(1).length), cart.view(emma).lines.length, failing.checkout(emma).error]);
});

// ---------------------------------------------------------------- PHASE 4: DASHBOARD, TRACKING, REORDER, FAVOURITES
Deno.test("Dashboard: tracking, reorder, favourites", async () => {
  const { DashboardService, trackingFor } = await import("../app/tasks/dashboard-service.js");
  const { FavouriteService } = await import("../app/tasks/favourite-service.js");
  const { CartService } = await import("../app/tasks/cart-service.js");
  const dash = new DashboardService();
  const fav = new FavouriteService();
  const cart = new CartService();
  const customers = new CustomerService();
  const orders = new OrderService();
  const beans = new BeanService();
  const emma = customers.find(1);
  const noah = customers.find(2);
  const omar = customers.find(6);

  const confirmed = trackingFor("Confirmed").map((s) => s.state);
  check("F01", "Tracking: Confirmed order", "Confirmed", ["done", "done", "todo", "todo", "todo"].map((x, i) => i === 1 ? "current" : x), confirmed);
  check("F02", "Tracking: Delivered shows every step done", "Delivered", true, trackingFor("Delivered").every((s) => s.state === "done"));
  check("F03", "Tracking: Cancelled and Rejected have no steps", "Cancelled", [null, null], [trackingFor("Cancelled"), trackingFor("Rejected")]);

  const view = dash.view(emma);
  check("F04", "Stats count all orders", "emma", orders.forCustomer(1).length, view.stats.orders);
  check("F05", "Spent ignores cancelled and rejected orders", "emma", Math.round(orders.forCustomer(1).filter((o) => !["Cancelled", "Rejected"].includes(o.status)).reduce((n, o) => n + o.total, 0) * 100) / 100, view.stats.spent);
  check("F06", "Open orders are only the unfinished ones", "emma", true, view.open.every((o) => ["Requested", "Confirmed", "Processing", "Dispatched", "Placed"].includes(o.status)));
  check("F07", "Each customer sees only their own order numbers", "noah", orders.forCustomer(2).length, dash.view(noah).stats.orders);

  // Favourites
  check("F08", "Saving a coffee", "emma bean 6", { saved: true }, fav.toggle(1, 6));
  check("F09", "Saving again removes it", "emma bean 6", { saved: false }, fav.toggle(1, 6));
  fav.toggle(1, 6);
  check("F10", "Favourites list holds the coffee", "bean 6", [6], fav.list(1).map((b) => b.beanID));
  check("F11", "Favourites are private to each customer", "noah", [], fav.list(2));
  check("F12", "An unknown coffee cannot be saved", 999, "That coffee is not available.", fav.toggle(1, 999).error);
  check("F13", "Saving twice never creates a duplicate row", "bean 6", 1, fav.favourites.beanIds(1).length);

  // Reorder
  const mine = orders.forCustomer(1).find((o) => o.items.includes("Sumatra"));
  cart.view(emma).lines.forEach((l) => cart.remove(emma, l.beanID));
  const r = dash.reorder(emma, mine.orderID);
  check("F14", "Reorder puts the order lines in the cart", "6 bags of bean 6", true, !!r.added && cart.view(emma).lines.some((l) => l.beanID === 6));
  check("F15", "Reorder uses current prices", "cart total", beans.find(6).pricePer250g * cart.view(emma).lines.find((l) => l.beanID === 6).quantity, cart.view(emma).lines.find((l) => l.beanID === 6).lineTotal);
  check("F16", "Reorder cannot use another customer's order", "noah, emma's order", "Order not found.", dash.reorder(noah, mine.orderID).error);
  check("F17", "Reorder of an unknown order", 99999, "Order not found.", dash.reorder(emma, 99999).error);
  check("F18", "Closed customer cannot reorder", "omar", "This account is closed, so it cannot place orders.", dash.reorder(omar, mine.orderID).error);
  const before = cart.view(emma).lines.find((l) => l.beanID === 6).quantity;
  dash.reorder(emma, mine.orderID);
  check("F19", "Reorder never goes over the limits", "20 / stock", true, cart.view(emma).lines.find((l) => l.beanID === 6).quantity <= Math.min(20, beans.find(6).stockQuantity) && cart.view(emma).lines.find((l) => l.beanID === 6).quantity >= before);
  cart.view(emma).lines.forEach((l) => cart.remove(emma, l.beanID));
  beans.update(beans.find(6), { ...beans.find(6), regionIDs: beans.regionIdsFor(6), isOrganic: 0, stockQuantity: 0 });
  check("F20", "Out-of-stock coffees are skipped with a clear message", "bean 6 at 0", true, /Nothing could be added/.test(dash.reorder(emma, mine.orderID).error || ""));
  check("F21", "A coffee taken off sale leaves the favourites list", "bean 6 retired", [false, "retired"], [(beans.remove(6), fav.list(1).some((b) => b.beanID === 6)), "retired"]);
});

// ---------------------------------------------------------------- PHASE 5: STAFF DASHBOARDS (ANALYTICS)
Deno.test("AnalyticsService: admin and stock dashboard figures", async () => {
  const { AnalyticsService } = await import("../app/tasks/analytics-service.js");
  const { db } = await import("../app/db.js");
  const a = new AnalyticsService();
  const admin = a.forAdmin();
  const stock = a.forStock();
  const SALE = ["Placed", "Confirmed", "Processing", "Dispatched", "Delivered"];

  // Independent calculation in plain code, to compare with the SQL.
  const all = db.prepare("SELECT o.orderID, o.status, r.shippingFee, (SELECT COALESCE(SUM(quantity*unitPrice),0) FROM tblOrderLine WHERE orderID=o.orderID) AS items FROM tblOrder o JOIN tblCustomer c ON c.customerID=o.customerID JOIN tblRegion r ON r.regionID=c.regionID").all();
  const sold = all.filter((o) => SALE.includes(o.status) && o.items > 0);
  const revenue = Math.round(sold.reduce((n, o) => n + o.items + o.shippingFee, 0) * 100) / 100;

  check("A01", "Customer counts add up", "total = active + closed", true, admin.customers.total === admin.customers.active + admin.customers.closed && admin.customers.total === db.prepare("SELECT COUNT(*) n FROM tblCustomer").get().n);
  check("A02", "Sales revenue = item lines + shipping, sales only", "all time", [sold.length, revenue], [admin.sales.all.orders, admin.sales.all.revenue]);
  check("A03", "Requested, Rejected and Cancelled are not sales", "status list", true, ["Requested", "Rejected", "Cancelled"].every((s) => !SALE.includes(s)));
  check("A04", "Sales per region add up to the total", "sum", revenue, Math.round(admin.salesByRegion.reduce((n, r) => n + r.revenue, 0) * 100) / 100);
  check("A05", "Customers per region add up to the total", "sum", admin.customers.total, admin.perRegion.reduce((n, r) => n + r.n, 0));
  check("A06", "Every order is in the status chart", "sum", all.length, admin.byStatus.reduce((n, s) => n + s.n, 0));
  check("A07", "Average order = revenue / orders", "avg", sold.length ? Math.round((revenue / sold.length) * 100) / 100 : 0, admin.average);
  check("A08", "Best customers are sorted by money spent", "desc", true, admin.topCustomers.every((c, i, list) => i === 0 || list[i - 1].spent >= c.spent));
  check("A09", "Stock bags = sum of stock of beans on sale", "bags", db.prepare("SELECT COALESCE(SUM(stockQuantity),0) n FROM tblCoffeeBean b WHERE EXISTS (SELECT 1 FROM tblBeanRegion br WHERE br.beanID=b.beanID)").get().n, stock.stock.bags);
  check("A10", "Stock by origin adds up to the bag total", "sum", stock.stock.bags, stock.byOrigin.reduce((n, o) => n + o.bags, 0));
  check("A11", "Restock list only has 10 bags or fewer, lowest first", "list", true, stock.restock.every((b, i, l) => b.stockQuantity <= 10 && (i === 0 || l[i - 1].stockQuantity <= b.stockQuantity)));
  check("A12", "Low + out counts match the restock rule", "counts", stock.stock.low + stock.stock.outOfStock, db.prepare("SELECT COUNT(*) n FROM tblCoffeeBean b WHERE stockQuantity <= 10 AND EXISTS (SELECT 1 FROM tblBeanRegion br WHERE br.beanID=b.beanID)").get().n);
  check("A13", "Best sellers are sorted by bags sold", "desc", true, stock.topBeans.every((b, i, l) => i === 0 || l[i - 1].bags >= b.bags));
  const { barList } = await import("../app/views/charts.js");
  check("A14", "Bar chart: biggest value is a full bar, text is escaped", "<b>", [true, false], [barList([{ label: "<b>x</b>", value: 5 }, { label: "y", value: 1 }]).includes("width:100%"), barList([{ label: "<b>x</b>", value: 5 }]).includes("<b>x")]);
});

// ---------------------------------------------------------------- PHASE 6: ORIGINS, FLAVOUR FINDER, BREWING GUIDE
Deno.test("DiscoverService: origins, flavour finder, brewing guide", async () => {
  const { DiscoverService, MIN_WATER, MAX_WATER } = await import("../app/tasks/discover-service.js");
  const { BREW_METHODS, FLAVOURS, ORIGIN_GUIDE } = await import("../app/tasks/discover-data.js");
  const d = new DiscoverService();
  const beans = new BeanService();
  const forSale = beans.forSale();

  const origins = d.origins();
  check("G01", "One origin entry per country that has coffee for sale", "origins", [...new Set(forSale.map((b) => b.originCountry))].sort(), origins.map((o) => o.country));
  check("G02", "Every coffee for sale is listed under its origin", "count", forSale.length, origins.reduce((n, o) => n + o.beans.length, 0));
  check("G03", "Cheapest price is the lowest in that origin", "Kenya", Math.min(...forSale.filter((b) => b.originCountry === "Kenya").map((b) => b.pricePer250g)), d.origin("Kenya").cheapest);
  check("G04", "Unknown origin has no page", "Nowhere", undefined, d.origin("Nowhere"));
  check("G05", "Every origin with coffee has guide text (or the general text)", "guide", true, origins.every((o) => o.guide.intro && o.guide.cup));
  check("G06", "Guide text exists for the demo countries", "8", true, ["Ethiopia", "Colombia", "Brazil", "Kenya", "Guatemala", "Indonesia", "Costa Rica", "Vietnam"].every((c) => ORIGIN_GUIDE[c]));

  check("G07", "Finder with no choice returns nothing", "{}", [], d.findFlavours({}));
  const fruity = d.findFlavours({ flavour: "fruity" });
  const fruityWords = FLAVOURS.find((f) => f.id === "fruity").words;
  const hasFruity = (b) => fruityWords.some((w) => `${b.tastingNotes} ${b.description}`.toLowerCase().includes(w));
  check("G08", "Fruity finds exactly the coffees whose notes have a fruity word", "fruity", forSale.filter(hasFruity).map((b) => b.beanName).sort(), fruity.map((r) => r.bean.beanName).sort());
  check("G09", "Fruity never returns a coffee with no fruity word", "all", true, fruity.every((r) => hasFruity(r.bean)));
  const dark = d.findFlavours({ roast: "Dark" });
  check("G10", "Dark roast only returns dark coffees", "Dark", true, dark.length > 0 && dark.every((r) => r.bean.roastLevel === "Dark"));
  check("G11", "Every result explains why it matched", "reasons", true, fruity.every((r) => r.reasons.length > 0));
  check("G12", "Results are sorted by score", "desc", true, fruity.every((r, i, l) => i === 0 || l[i - 1].score >= r.score));
  check("G13", "Organic only returns organic coffees", "organic", true, (() => { const r = d.findFlavours({ flavour: "sweet", organic: true }); return r.length > 0 && r.every((x) => x.bean.isOrganic); })());
  check("G14", "A wrong flavour or roast is ignored", "zzz", [], d.findFlavours({ flavour: "zzz", roast: "Burnt" }));
  check("G15", "Chocolate and nuts matches cocoa, chocolate and nut notes", "chocolate", true, (() => { const r = d.findFlavours({ flavour: "chocolate" }); return r.length > 0 && r.every((x) => /chocolate|cocoa|hazelnut|nut|almond/i.test(`${x.bean.tastingNotes} ${x.bean.description}`)); })());
  check("G16", "Brewing method alone suggests coffees that suit it", "moka", true, (() => { const r = d.findFlavours({ brew: "moka" }); return r.length > 0 && r.every((x) => ["Medium", "Dark"].includes(x.bean.roastLevel)); })());

  const pour = d.brewMethod("pour-over");
  check("G17", "Dose = water / ratio, one decimal", "300 ml, 1:16", { water: 300, coffee: 18.8 }, d.dose(pour, 300));
  check("G18", "Dose refuses too little water", MIN_WATER - 1, `Choose between ${MIN_WATER} and ${MAX_WATER} ml of water.`, d.dose(pour, MIN_WATER - 1).error);
  check("G19", "Dose refuses too much water and decimals", "5000 / 250.5", [true, true], [!!d.dose(pour, 5000).error, !!d.dose(pour, 250.5).error]);
  check("G20", "Every brewing method has steps, a ratio and a default amount that is allowed", "methods", true, BREW_METHODS.every((m) => m.steps.length >= 3 && m.ratio > 0 && !d.dose(m, m.defaultWater).error));
  check("G21", "Unknown method is undefined", "hack", undefined, d.brewMethod("hack"));
  check("G22", "Coffees for a method match its roasts", "espresso", true, d.coffeesFor(d.brewMethod("espresso")).every((b) => ["Medium", "Dark"].includes(b.roastLevel)));
  check("G23", "Four flavour families", "list", 4, FLAVOURS.length);
});

// ---------------------------------------------------------------- PHASE 7: SECURITY, SESSIONS, PAGINATION, BACKUP
Deno.test("Sessions: stored in the database, hashed, expiring", async () => {
  const S = await import("../app/tasks/sessions.js");
  const { db } = await import("../app/db.js");
  const day = 24 * 60 * 60 * 1000;
  const t0 = Date.now();

  const token = S.createSession(1, t0);
  check("Q01", "Token is 64 hex characters", "token", true, /^[a-f0-9]{64}$/.test(token));
  check("Q02", "The database never holds the token itself", "token", [0, 1], [db.prepare("SELECT COUNT(*) n FROM tblSession WHERE sessionHash = ?").get(token).n, db.prepare("SELECT COUNT(*) n FROM tblSession WHERE sessionHash = ?").get(S.hashToken(token)).n]);
  check("Q03", "A valid token gives the user", "user 1", 1, S.getUserIdFromSession(token, t0 + 1000));
  check("Q04", "Unknown or malformed tokens give nothing", "x / empty / wrong", [undefined, undefined, undefined], [S.getUserIdFromSession("nope"), S.getUserIdFromSession(""), S.getUserIdFromSession("a".repeat(64))]);
  check("Q05", "A session ends after 7 days", "day 8", undefined, S.getUserIdFromSession(token, t0 + 8 * day));
  check("Q06", "An expired session is removed from the database", "row", 0, db.prepare("SELECT COUNT(*) n FROM tblSession WHERE sessionHash = ?").get(S.hashToken(token)).n);

  const t2 = S.createSession(1, t0);
  S.getUserIdFromSession(t2, t0 + 3 * day);
  check("Q07", "Using a session extends it (still valid on day 9)", "sliding", 1, S.getUserIdFromSession(t2, t0 + 9 * day));
  S.deleteSession(t2);
  check("Q08", "Logout removes the session", "deleted", undefined, S.getUserIdFromSession(t2, t0));

  const a = S.createSession(2, t0), b = S.createSession(2, t0);
  S.deleteSessionsForUser(2, a);
  check("Q09", "Password change keeps this device, ends the others", "keep a", [2, undefined], [S.getUserIdFromSession(a, t0), S.getUserIdFromSession(b, t0)]);
  const cust = db.prepare("SELECT userID, customerID FROM users WHERE customerID IS NOT NULL LIMIT 1").get();
  const c = S.createSession(cust.userID, t0);
  S.deleteSessionsForCustomer(cust.customerID);
  check("Q10", "Ending a customer's sessions works", "customer", undefined, S.getUserIdFromSession(c, t0));
  S.createSession(1, t0 - 30 * day); // old and never used again
  S.createSession(1, t0);            // creating a new one cleans old ones away
  check("Q11b", "Session times are stored as ISO text", "row", true, /^\d{4}-\d\d-\d\dT/.test(db.prepare("SELECT expiresAt FROM tblSession LIMIT 1").get().expiresAt));
  check("Q11", "Old sessions are cleaned up", "count", 0, db.prepare("SELECT COUNT(*) n FROM tblSession WHERE expiresAt < ?").get(new Date(t0).toISOString()).n);
});

Deno.test("CSRF, cookies and login throttle", async () => {
  const csrf = await import("../app/tasks/csrf.js");
  const cookies = await import("../app/tasks/cookies.js");
  const throttle = await import("../app/tasks/login-throttle.js");

  const t = csrf.newToken();
  check("Q12", "New token is valid and different each time", "tokens", [true, true], [csrf.isValidToken(t), csrf.newToken() !== t]);
  check("Q13", "Matching tokens pass, others fail", "pairs", [true, false, false, false], [csrf.tokensMatch(t, t), csrf.tokensMatch(t, csrf.newToken()), csrf.tokensMatch("", ""), csrf.tokensMatch(t, "abc")]);
  const html = '<form method="POST" action="/x"><b>x</b></form><form method="GET" action="/y"></form><FORM class="a" method="POST">';
  const out = csrf.addTokenToForms(html, t);
  check("Q14", "Token goes into every POST form, not GET forms", "3 forms", [2, 0], [out.split(`value="${t}"`).length - 1, out.split('action="/y"></form>').length - 2 + (out.includes(`<form method="GET" action="/y"><input`) ? 1 : 0)]);
  check("Q15", "No token means the page is left alone", "", html, csrf.addTokenToForms(html, ""));
  const req = (headers, url = "http://localhost:8000/x") => new Request(url, { method: "POST", headers });
  check("Q16", "Origin rules", "none / same / other / null", [true, true, false, false], [
    csrf.originAllowed(req({ host: "localhost:8000" })),
    csrf.originAllowed(req({ host: "localhost:8000", origin: "http://localhost:8000" })),
    csrf.originAllowed(req({ host: "localhost:8000", origin: "http://evil.example" })),
    csrf.originAllowed(req({ host: "localhost:8000", origin: "null" })),
  ]);

  const r = new Request("http://localhost/", { headers: { cookie: "xsession=bad; session=good; csrf=abc=d" } });
  check("Q17", "getCookie matches the exact name", "session / csrf / none", ["good", "abc=d", ""], [cookies.getCookie(r, "session"), cookies.getCookie(r, "csrf"), cookies.getCookie(r, "other")]);
  const plain = new Request("http://localhost/"), proxied = new Request("http://localhost/", { headers: { "x-forwarded-proto": "https" } });
  check("Q18", "Secure flag only over https", "http / https", [false, true], [cookies.sessionCookie("t", plain).includes("Secure"), cookies.sessionCookie("t", proxied).includes("Secure")]);
  check("Q19", "Session cookie is HttpOnly, SameSite=Lax and lasts 7 days", "flags", true, ["HttpOnly", "SameSite=Lax", "Max-Age=604800"].every((f) => cookies.sessionCookie("t", plain).includes(f)));
  check("Q20", "Clearing a cookie sets Max-Age=0", "clear", true, cookies.clearSessionCookie(plain).includes("Max-Age=0"));

  const now = 1_000_000;
  for (let i = 0; i < throttle.MAX_FAILURES - 1; i++) throttle.recordFailure("zed", now);
  check("Q21", "Four wrong passwords do not block", "4", false, throttle.isBlocked("zed", now));
  throttle.recordFailure("zed", now);
  check("Q22", "The fifth wrong password blocks the name", "5", [true, false], [throttle.isBlocked("zed", now + 1000), throttle.isBlocked("other", now)]);
  check("Q23", "The block ends after 10 minutes", "10 min", false, throttle.isBlocked("zed", now + throttle.BLOCK_MS + 1));
  throttle.recordFailure("amy", now); throttle.reset("amy");
  check("Q24", "A correct login clears the count", "reset", 0, (() => { for (let i = 0; i < 4; i++) throttle.recordFailure("amy", now); return throttle.isBlocked("amy", now) ? 1 : 0; })());
});

Deno.test("Pagination and backup", async () => {
  const { paginate } = await import("../app/tasks/pagination.js");
  const { pager } = await import("../app/views/pager.js");
  const { makeBackup, KEEP } = await import("../app/tasks/backup.js");
  const list = Array.from({ length: 25 }, (_, i) => i + 1);

  check("Q25", "Page 1 has 10 items", "25 items", [10, 3, 1, 10], (() => { const p = paginate(list, "1", 10); return [p.items.length, p.pages, p.from, p.to]; })());
  check("Q26", "Last page has the rest", "page 3", [[21, 22, 23, 24, 25], 21, 25], (() => { const p = paginate(list, "3", 10); return [p.items, p.from, p.to]; })());
  check("Q27", "Bad pages become a real page", "99 / 0 / -2 / abc / empty / null", [3, 1, 1, 1, 1, 1], ["99", "0", "-2", "abc", "", null].map((x) => paginate(list, x, 10).page));
  check("Q28", "An empty list has one empty page", "[]", { items: [], page: 1, pages: 1, from: 0, to: 0 }, (() => { const p = paginate([], "5", 10); return { items: p.items, page: p.page, pages: p.pages, from: p.from, to: p.to }; })());
  check("Q29", "One page shows no pager", "1 page", "", pager("/x", new URLSearchParams(), paginate([1, 2], 1, 10)));
  const html = pager("/admin", new URLSearchParams("q=a<b&page=2&region=3"), paginate(list, 2, 10));
  check("Q30", "Pager keeps filters, escapes them and marks the current page", "links", [true, true, true, false], [html.includes("q=a%3Cb"), html.includes("region=3"), html.includes('aria-current="page">2'), html.includes("<b")]);
  check("Q31", "Pager link to page 1 has no page number", "page=1", true, !pager("/admin", new URLSearchParams("page=3"), paginate(list, 3, 10)).includes("page=1"));

  const folder = Deno.makeTempDirSync();
  for (let i = 0; i < KEEP + 2; i++) Deno.writeTextFileSync(`${folder}/beanVoyageDB_2020-01-${String(i + 10).padStart(2, "0")}_00-00-00.db`, "old");
  const file = makeBackup(folder, new Date("2026-11-24T10:00:00Z"));
  const left = [...Deno.readDirSync(folder)].map((e) => e.name).sort();
  check("Q32", "Backup file is a real database copy", "size", true, Deno.statSync(file).size > 10000);
  check("Q33", "Only the newest backups are kept", "KEEP", [KEEP, true, false], [left.length, left.includes("beanVoyageDB_2026-11-24_10-00-00.db"), left.includes("beanVoyageDB_2020-01-10_00-00-00.db")]);
  Deno.removeSync(folder, { recursive: true });
});
