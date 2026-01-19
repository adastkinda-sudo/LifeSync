-- 创建数据库
CREATE DATABASE IF NOT EXISTS personal_finance DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE personal_finance;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  email VARCHAR(100),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 分类表
CREATE TABLE IF NOT EXISTS categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT DEFAULT 0 COMMENT '0表示系统默认分类，其他为用户ID',
  name VARCHAR(50) NOT NULL,
  type TINYINT NOT NULL COMMENT '1=支出, 2=收入',
  icon VARCHAR(50) DEFAULT 'default',
  INDEX idx_user_id (user_id),
  INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 账单记录表
CREATE TABLE IF NOT EXISTS records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  category_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  date DATE NOT NULL,
  note VARCHAR(255),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
  INDEX idx_user_id (user_id),
  INDEX idx_date (date),
  INDEX idx_category_id (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 待办事项表
CREATE TABLE IF NOT EXISTS tasks (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  status TINYINT DEFAULT 0 COMMENT '0=未完成, 1=已完成',
  deadline DATETIME,
  priority TINYINT DEFAULT 0 COMMENT '0=普通, 1=重要, 2=紧急',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_deadline (deadline)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 插入系统默认分类（支出）
INSERT INTO categories (user_id, name, type, icon) VALUES
(0, '餐饮', 1, 'food'),
(0, '交通', 1, 'transport'),
(0, '购物', 1, 'shopping'),
(0, '娱乐', 1, 'entertainment'),
(0, '医疗', 1, 'medical'),
(0, '教育', 1, 'education'),
(0, '住房', 1, 'housing'),
(0, '其他支出', 1, 'other');

-- 插入系统默认分类（收入）
INSERT INTO categories (user_id, name, type, icon) VALUES
(0, '工资', 2, 'salary'),
(0, '兼职', 2, 'parttime'),
(0, '投资', 2, 'investment'),
(0, '奖金', 2, 'bonus'),
(0, '其他收入', 2, 'other');
