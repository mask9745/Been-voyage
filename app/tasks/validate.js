// MIDDLE LAYER - input validation. Pure functions with no database access, so they are easy to test.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const namePattern = /^[\p{L}][\p{L} '\-]{0,49}$/u;

// Reads the customer form: trims text, lower-cases the email.
export function parseCustomerForm(form) {
  const text = (name) => String(form.get(name) || "").trim();
  return {
    firstName: text("firstName"),
    lastName: text("lastName"),
    email: text("email").toLowerCase(),
    regionID: Number(form.get("regionID")),
  };
}

// Each validator returns an error message, or "" when everything is fine.
export function validateCustomer(data) {
  if (!data.firstName || !data.lastName || !data.email) {
    return "First name, last name and email are required.";
  }
  if (!namePattern.test(data.firstName)) {
    return "First name must be 1-50 letters (spaces, hyphens and apostrophes are fine).";
  }
  if (!namePattern.test(data.lastName)) {
    return "Last name must be 1-50 letters (spaces, hyphens and apostrophes are fine).";
  }
  if (data.email.length > 100 || !emailPattern.test(data.email)) {
    return "Please enter a valid email address, for example name@example.com.";
  }
  if (!Number.isInteger(data.regionID) || data.regionID < 1) {
    return "Please choose your region.";
  }
  return "";
}

// Password rule: 8+ characters with at least one letter and one number.
export function validatePassword(password) {
  if (password.length < 8) return "Password must be at least 8 characters long.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must include at least one letter and one number.";
  }
  return "";
}

// ---------------------------------------------------------------- beans (stock management)
const beanNamePattern = /^[\p{L}\d][\p{L}\d '.\-]{1,79}$/u;
const countryPattern = /^[\p{L}][\p{L} '.\-]{1,59}$/u;

// Allowed choices for the optional product details.
export const BEAN_TYPES = ["Arabica", "Robusta", "Blend"];
export const ROAST_LEVELS = ["Light", "Medium", "Dark"];
export const PROCESSING_METHODS = ["Washed", "Natural", "Honey", "Wet-hulled"];
const imagePathPattern = /^assets\/coffee\/[A-Za-z0-9][A-Za-z0-9_\-]{0,60}\.(png|jpg|jpeg|webp|svg)$/i;

// Reads the bean form into plain values (see note on empty numbers below).
export function parseBeanForm(form) {
  const text = (name) => String(form.get(name) || "").trim();
  // An empty box must not turn into 0, so it becomes NaN and fails validation.
  const num = (name) => (text(name) === "" ? NaN : Number(text(name)));
  return {
    beanName: text("beanName"),
    originCountry: text("originCountry"),
    pricePer250g: num("pricePer250g"),
    stockQuantity: num("stockQuantity"),
    harvestDate: text("harvestDate"),
    isOrganic: form.get("isOrganic") ? 1 : 0,
    description: text("description"),
    imagePath: text("imagePath"),
    beanType: text("beanType"),
    roastLevel: text("roastLevel"),
    tastingNotes: text("tastingNotes"),
    processingMethod: text("processingMethod"),
    regionIDs: form.getAll("regionIDs").map(Number).filter((n) => Number.isInteger(n) && n > 0),
  };
}

function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// Bean rules: required fields, name/country format, price 0-1000 (2 dp), whole stock 0-99999,
// real non-future harvest date, and at least one region.
export function validateBean(data) {
  if (!data.beanName || !data.originCountry || !data.harvestDate) {
    return "Bean name, origin country and harvest date are required.";
  }
  if (!beanNamePattern.test(data.beanName)) {
    return "Bean name must be 2-80 characters (letters, numbers, spaces, hyphens and full stops).";
  }
  if (!countryPattern.test(data.originCountry)) {
    return "Origin country must be 2-60 letters.";
  }
  if (!Number.isFinite(data.pricePer250g) || data.pricePer250g <= 0 || data.pricePer250g > 1000) {
    return "Price per 250g must be more than 0 and no more than 1000.";
  }
  if (Math.abs(data.pricePer250g * 100 - Math.round(data.pricePer250g * 100)) > 1e-9) {
    return "Price can have at most 2 decimal places.";
  }
  if (!Number.isInteger(data.stockQuantity) || data.stockQuantity < 0 || data.stockQuantity > 99999) {
    return "Stock quantity must be a whole number from 0 to 99999.";
  }
  if (!isRealDate(data.harvestDate)) {
    return "Harvest date must be a real date, for example 2026-03-10.";
  }
  if (data.harvestDate > new Date().toISOString().slice(0, 10)) {
    return "Harvest date cannot be in the future.";
  }
  if (!data.regionIDs.length) {
    return "Choose at least one region where this bean is sold.";
  }
  return validateBeanDetails(data);
}

// The product details are all optional, but when they are filled in they must be sensible.
export function validateBeanDetails(data) {
  const description = data.description ?? "";
  const notes = data.tastingNotes ?? "";
  const image = data.imagePath ?? "";
  if (description.length > 600) return "Description can be at most 600 characters.";
  if (notes.length > 120) return "Tasting notes can be at most 120 characters.";
  if (data.beanType && !BEAN_TYPES.includes(data.beanType)) return "Choose a bean type from the list.";
  if (data.roastLevel && !ROAST_LEVELS.includes(data.roastLevel)) return "Choose a roast level from the list.";
  if (data.processingMethod && !PROCESSING_METHODS.includes(data.processingMethod)) return "Choose a processing method from the list.";
  if (image && !imagePathPattern.test(image)) {
    return "Image path must look like assets/coffee/name.jpg (png, jpg, webp or svg).";
  }
  return "";
}
