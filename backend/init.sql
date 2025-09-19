-- Initialize the database
CREATE DATABASE IF NOT EXISTS grip_investment;
USE grip_investment;

-- Create user if not exists
CREATE USER IF NOT EXISTS 'grip_user'@'%' IDENTIFIED BY 'grip_password';
GRANT ALL PRIVILEGES ON grip_investment.* TO 'grip_user'@'%';
FLUSH PRIVILEGES;
