-- Bean Voyage: create the database user (run ONCE).
-- In SQL Developer, connect as SYSTEM to the XEPDB1 service
-- (not XE, otherwise you get ORA-65096), then Run Script (F5).
-- Use the same password as db.password in config.properties.

CREATE USER beanvoyage IDENTIFIED BY "BeanVoyage2026";

GRANT CREATE SESSION, CREATE TABLE, CREATE SEQUENCE, CREATE PROCEDURE, CREATE VIEW TO beanvoyage;

ALTER USER beanvoyage QUOTA UNLIMITED ON USERS;
