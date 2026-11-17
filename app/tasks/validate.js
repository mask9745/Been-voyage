const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const namePattern = /^[\p{L}][\p{L} '\-]{0,49}$/u;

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

// ---------- Coffee beans (stock management) ----------
const beanNamePattern = /^[\p{L}\d][\p{L}\d '\-.&]{1,59}$/u;
const countryPattern = /^[\p{L}][\p{L} '\-.]{1,49}$/u;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export function parseBeanForm(form) {
  const text = (name) => String(form.get(name) || "").trim();
  return {
    beanName: text("beanName").replace(/\s+/g, " "),
    originCountry: text("originCountry").replace(/\s+/g, " "),
    priceText: text("pricePer250g"),
    pricePer250g: Number(text("pricePer250g")),
    stockText: text("stockQuantity"),
    stockQuantity: Number(text("stockQuantity")),
    harvestDate: text("harvestDate"),
    isOrganic: form.get("isOrganic") ? 1 : 0,
    regionIDs: [...new Set(form.getAll("regionIDs").map(Number))],
  };
}

export function validateBean(data, validRegionIDs = []) {
  if (!data.beanName || !data.originCountry || !data.priceText || !data.stockText || !data.harvestDate) {
    return "Bean name, origin, price, stock and harvest date are all required.";
  }
  if (!beanNamePattern.test(data.beanName)) {
    return "Bean name must be 2-60 characters: letters, numbers, spaces, hyphens, apostrophes, full stops or &.";
  }
  if (!countryPattern.test(data.originCountry)) {
    return "Origin country must be 2-50 letters (spaces and hyphens are fine).";
  }
  if (!/^\d+(\.\d{1,2})?$/.test(data.priceText) || data.pricePer250g <= 0 || data.pricePer250g > 500) {
    return "Price must be a number above 0 and up to 500, with at most 2 decimal places (for example 8.50).";
  }
  if (!/^\d+$/.test(data.stockText) || data.stockQuantity > 100000) {
    return "Stock must be a whole number from 0 to 100000.";
  }
  if (!datePattern.test(data.harvestDate) || Number.isNaN(Date.parse(data.harvestDate))
    || new Date(data.harvestDate).toISOString().slice(0, 10) !== data.harvestDate) {
    return "Harvest date must be a real date in the format YYYY-MM-DD.";
  }
  if (data.harvestDate > new Date().toISOString().slice(0, 10)) {
    return "Harvest date cannot be in the future.";
  }
  if (!data.regionIDs.length) {
    return "Choose at least one region where this bean is sold.";
  }
  if (data.regionIDs.some((id) => !validRegionIDs.includes(id))) {
    return "Please choose only the listed regions.";
  }
  return "";
}

export function validatePassword(password) {
  if (password.length < 8) return "Password must be at least 8 characters long.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must include at least one letter and one number.";
  }
  return "";
}
