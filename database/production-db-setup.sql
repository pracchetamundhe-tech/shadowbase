CREATE DATABASE IF NOT EXISTS productiondb;

USE productiondb;

CREATE TABLE customers(
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100)
);

CREATE TABLE orders(
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT,
    amount DOUBLE
);

CREATE TABLE payments(
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT,
    payment_status VARCHAR(30)
);

INSERT INTO customers(name,email)
VALUES
('John','john@gmail.com'),
('Alice','alice@gmail.com');

INSERT INTO orders(customer_id,amount)
VALUES
(1,250),
(2,400);

INSERT INTO payments(order_id,payment_status)
VALUES
(1,'SUCCESS'),
(2,'PENDING');