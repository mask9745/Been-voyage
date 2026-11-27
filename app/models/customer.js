// CLASS: Customer (entity). One row of tblCustomer, plus the region name and login id.
export class Customer {
  constructor({ customerID, firstName, lastName, email, regionID, regionName = null,
    dateRegistered, isActive, userID = null }) {
    this.customerID = customerID;
    this.firstName = firstName;
    this.lastName = lastName;
    this.email = email;
    this.regionID = regionID;
    this.regionName = regionName;
    this.dateRegistered = dateRegistered;
    this.isActive = Boolean(isActive);
    this.userID = userID;
  }

  get fullName() {
    return `${this.firstName} ${this.lastName}`;
  }

  // GDPR: an anonymised customer keeps the row but has a placeholder email.
  get isAnonymised() {
    return this.email.endsWith("@anon.invalid");
  }

  static fromRow(row) {
    return row ? new Customer(row) : undefined;
  }
}
