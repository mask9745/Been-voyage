-- Bean Voyage: customer website login (Dipsagar). Run as beanvoyage with F5,
-- after customer_procedures.sql. Passwords live here, outside tblCustomer.
CREATE TABLE tblLogin (
    customerID    NUMBER PRIMARY KEY REFERENCES tblCustomer(customerID),
    salt          VARCHAR2(64)  NOT NULL,
    passwordHash  VARCHAR2(128) NOT NULL
);

CREATE OR REPLACE PROCEDURE sp_signup_customer (
    p_first IN VARCHAR2, p_last IN VARCHAR2, p_email IN VARCHAR2, p_region IN NUMBER,
    p_salt IN VARCHAR2, p_hash IN VARCHAR2, p_id OUT NUMBER
) AS
BEGIN
    INSERT INTO tblCustomer (firstName, lastName, email, regionID, dateRegistered, isActive)
    VALUES (p_first, p_last, p_email, p_region, TRUNC(SYSDATE), 1)
    RETURNING customerID INTO p_id;
    INSERT INTO tblLogin (customerID, salt, passwordHash) VALUES (p_id, p_salt, p_hash);
END sp_signup_customer;
/

CREATE OR REPLACE PROCEDURE sp_find_login (p_email IN VARCHAR2, p_cursor OUT SYS_REFCURSOR) AS
BEGIN
    OPEN p_cursor FOR
        SELECT c.customerID, l.salt, l.passwordHash, c.isActive
          FROM tblCustomer c JOIN tblLogin l ON l.customerID = c.customerID
         WHERE c.email = p_email;
END sp_find_login;
/

CREATE OR REPLACE PROCEDURE sp_get_customer (p_id IN NUMBER, p_cursor OUT SYS_REFCURSOR) AS
BEGIN
    OPEN p_cursor FOR
        SELECT c.customerID, c.firstName, c.lastName, c.email,
               c.regionID, r.regionName, c.dateRegistered, c.isActive
          FROM tblCustomer c JOIN tblRegion r ON r.regionID = c.regionID
         WHERE c.customerID = p_id;
END sp_get_customer;
/
