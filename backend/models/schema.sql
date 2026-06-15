-- backend/models/schema.sql
-- Run this after creating the database (or as part of your setup script)

-- 1. Users (authentication & RBAC)
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('admin','hr','manager','employee') NOT NULL DEFAULT 'employee',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Departments
CREATE TABLE IF NOT EXISTS departments (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Employees
CREATE TABLE IF NOT EXISTS employees (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  first_name    VARCHAR(100) NOT NULL,
  last_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  phone         VARCHAR(30),
  hire_date     DATE NOT NULL,
  salary        DECIMAL(12,2) NOT NULL,
  department_id INT UNSIGNED,
  role          ENUM('admin','hr','manager','employee') NOT NULL DEFAULT 'employee',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 4. Payroll (monthly payroll runs)
CREATE TABLE IF NOT EXISTS payroll (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  employee_id  INT UNSIGNED NOT NULL,
  month_year   DATE NOT NULL,               -- store first day of month (e.g. 2024‑04‑01)
  basic_salary DECIMAL(12,2) NOT NULL,
  allowances   DECIMAL(12,2) DEFAULT 0,
  deductions   DECIMAL(12,2) DEFAULT 0,
  tax          DECIMAL(12,2) DEFAULT 0,
  net_pay      DECIMAL(12,2) AS (basic_salary + allowances - deductions - tax) STORED,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  UNIQUE KEY uq_employee_month (employee_id, month_year)
) ENGINE=InnoDB;

-- 5. Leaves
CREATE TABLE IF NOT EXISTS leaves (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  employee_id  INT UNSIGNED NOT NULL,
  start_date   DATE NOT NULL,
  end_date     DATE NOT NULL,
  type         ENUM('sick','vacation','personal','unpaid') NOT NULL,
  status       ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  reason       TEXT,
  reviewed_by  INT UNSIGNED,               -- user who approved/rejected
  reviewed_at  TIMESTAMP NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 6. Optional payroll history (audit log)
CREATE TABLE IF NOT EXISTS payroll_history (
  id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  payroll_id   INT UNSIGNED NOT NULL,
  generated_by INT UNSIGNED NULL,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  snapshot_json JSON NOT NULL,
  FOREIGN KEY (payroll_id) REFERENCES payroll(id) ON DELETE CASCADE,
  FOREIGN KEY (generated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 7. API Keys
CREATE TABLE IF NOT EXISTS api_keys (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  key_value   VARCHAR(255) NOT NULL,
  is_active   BOOLEAN DEFAULT FALSE,
  usage_count INT UNSIGNED DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
