// MIDDLE LAYER - CLASS: CustomerService. Business rules for customers: validation, unique email,
// password hashing, close and anonymise. Controllers call this, never the SQL directly.
import { CustomerRepository } from "../models/customers.js";
import { findRegionById } from "../models/regions.js";
import { findUserByCustomerId, updatePassword } from "../models/users.js";
import { validateCustomer, validatePassword } from "./validate.js";
import { hashPassword, verifyPassword } from "./password.js";

// CLASS: CustomerService (middle layer). The business rules for customers:
// validation, unique email, valid region, password hashing, close and anonymise.
// The controllers call this class and never touch the database directly.
export class CustomerService {
  constructor(repository = new CustomerRepository()) {
    this.repository = repository;
  }

  list(filters) {
    return this.repository.list(filters);
  }

  find(id) {
    return this.repository.findById(id);
  }

  findForUser(userID) {
    return this.repository.findByUserId(userID);
  }

  regionError(data) {
    return findRegionById(data.regionID) ? "" : "Please choose one of the listed regions.";
  }

  // Add (sign up, or staff adding a customer). Returns { error } or { customerID }.
  async register(data, password, { selfService = false } = {}) {
    let error = validateCustomer(data) || validatePassword(password) || this.regionError(data);
    if (!error && this.repository.findByEmail(data.email)) {
      error = selfService
        ? "That email is already registered. Try logging in."
        : "That email is already registered.";
    }
    if (error) return { error };

    const customerID = this.repository.create(await hashPassword(password), data);
    return { customerID };
  }

  // Edit. Returns { error } or {}. Staff may also set a new password.
  async update(customer, data, { byAdmin = false, newPassword = "" } = {}) {
    let error = validateCustomer(data) || this.regionError(data);
    if (!error) {
      const clash = this.repository.findByEmail(data.email);
      if (clash && clash.customerID !== customer.customerID) {
        error = byAdmin
          ? "That email is already registered."
          : "That email is already registered to another account.";
      }
    }
    if (!error && newPassword) error = validatePassword(newPassword);
    if (error) return { error };

    this.repository.update(customer.customerID, data);
    if (newPassword) {
      const login = findUserByCustomerId(customer.customerID);
      if (login) updatePassword(login.userID, await hashPassword(newPassword));
    }
    return {};
  }

  // A signed-in user changes their own password: must know the old one, new one must be strong.
  async changeOwnPassword(user, current, next, confirm) {
    if (!(await verifyPassword(current, user.passwordHash))) return { error: "Your current password is not correct." };
    const problem = validatePassword(next);
    if (problem) return { error: problem };
    if (next !== confirm) return { error: "The new passwords do not match." };
    if (next === current) return { error: "Choose a different password from your current one." };
    updatePassword(user.userID, await hashPassword(next));
    return {};
  }

  // The admin sets a new password for a customer who is locked out.
  async resetPassword(customerID, next) {
    const customer = this.repository.findById(customerID);
    if (!customer) return { error: "Customer not found." };
    if (customer.isAnonymised) return { error: "An anonymised customer has no login to reset." };
    const problem = validatePassword(next);
    if (problem) return { error: problem };
    const login = findUserByCustomerId(customerID);
    if (!login) return { error: "This customer has no login." };
    updatePassword(login.userID, await hashPassword(next));
    return {};
  }

  // Number of customers in each region (admin dashboard).
  perRegion() {
    const counts = {};
    for (const c of this.repository.list({})) counts[c.regionName] = (counts[c.regionName] || 0) + 1;
    return counts;
  }

  // Customers are never deleted. Close keeps the details, anonymise removes them.
  close(id) {
    if (!id || !this.repository.findById(id)) return false;
    this.repository.close(id);
    return true;
  }

  anonymise(id) {
    if (!id || !this.repository.findById(id)) return false;
    this.repository.anonymise(id);
    return true;
  }
}
