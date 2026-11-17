-- Bean Voyage: customer stored procedures (Dipsagar)
-- Run in SQL Developer as the beanvoyage user, with Run Script (F5),
-- AFTER BeanVoyage_Oracle_create.sql.

CREATE OR REPLACE PROCEDURE sp_add_customer (
    p_first   IN  VARCHAR2,
    p_last    IN  VARCHAR2,
    p_email   IN  VARCHAR2,
    p_region  IN  NUMBER,
    p_id      OUT NUMBER
) AS
BEGIN
    INSERT INTO tblCustomer (firstName, lastName, email, regionID, dateRegistered, isActive)
    VALUES (p_first, p_last, p_email, p_region, TRUNC(SYSDATE), 1)
    RETURNING customerID INTO p_id;
END sp_add_customer;
/

CREATE OR REPLACE PROCEDURE sp_edit_customer (
    p_id      IN NUMBER,
    p_first   IN VARCHAR2,
    p_last    IN VARCHAR2,
    p_email   IN VARCHAR2,
    p_region  IN NUMBER
) AS
BEGIN
    UPDATE tblCustomer
       SET firstName = p_first,
           lastName  = p_last,
           email     = p_email,
           regionID  = p_region
     WHERE customerID = p_id;
    IF SQL%ROWCOUNT = 0 THEN
        RAISE_APPLICATION_ERROR(-20001, 'Customer not found');
    END IF;
END sp_edit_customer;
/

-- Customers are never deleted: closing sets isActive = 0.
CREATE OR REPLACE PROCEDURE sp_close_customer (
    p_id IN NUMBER
) AS
BEGIN
    UPDATE tblCustomer SET isActive = 0 WHERE customerID = p_id;
    IF SQL%ROWCOUNT = 0 THEN
        RAISE_APPLICATION_ERROR(-20001, 'Customer not found');
    END IF;
END sp_close_customer;
/

-- GDPR: removes personal data but keeps the row so orders stay valid.
CREATE OR REPLACE PROCEDURE sp_anonymise_customer (
    p_id IN NUMBER
) AS
BEGIN
    UPDATE tblCustomer
       SET firstName = 'Anonymised',
           lastName  = 'Customer',
           email     = 'deleted_' || p_id || '@anon.invalid',
           isActive  = 0
     WHERE customerID = p_id;
    IF SQL%ROWCOUNT = 0 THEN
        RAISE_APPLICATION_ERROR(-20001, 'Customer not found');
    END IF;
END sp_anonymise_customer;
/

-- Any filter can be left NULL to mean "all".
CREATE OR REPLACE PROCEDURE sp_filter_customers (
    p_region  IN  NUMBER,
    p_active  IN  NUMBER,
    p_name    IN  VARCHAR2,
    p_cursor  OUT SYS_REFCURSOR
) AS
BEGIN
    OPEN p_cursor FOR
        SELECT c.customerID, c.firstName, c.lastName, c.email,
               c.regionID, r.regionName, c.dateRegistered, c.isActive
          FROM tblCustomer c
          JOIN tblRegion r ON r.regionID = c.regionID
         WHERE (p_region IS NULL OR c.regionID = p_region)
           AND (p_active IS NULL OR c.isActive = p_active)
           AND (p_name   IS NULL
                OR LOWER(c.firstName || ' ' || c.lastName || ' ' || c.email)
                   LIKE '%' || LOWER(p_name) || '%')
         ORDER BY c.lastName, c.firstName;
END sp_filter_customers;
/

-- Quick check: should list all 6 test customers
VARIABLE rc REFCURSOR
EXEC sp_filter_customers(NULL, NULL, NULL, :rc)
PRINT rc
