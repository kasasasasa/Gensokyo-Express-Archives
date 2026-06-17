auth_group-- newssystem: MySQL schema derived from newssystem/src/json/db.json
-- MySQL 8.0+ recommended (JSON type). Charset utf8mb4 for Chinese text.

CREATE DATABASE IF NOT EXISTS newssystem
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE newssystem;

-- ---------------------------------------------------------------------------
-- roles: roleName -> role_name; rights[] -> rights_json (JSON array of paths)
-- pagepermisson kept as column name (frontend typo) via alias in API layer
-- ---------------------------------------------------------------------------
CREATE TABLE roles (
  id              INT UNSIGNED NOT NULL,
  role_name       VARCHAR(64)  NOT NULL,
  role_type       TINYINT UNSIGNED NOT NULL DEFAULT 1,
  rights_json     JSON         NOT NULL,
  pagepermisson   TINYINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- regions / categories: id from mock (small integers)
-- ---------------------------------------------------------------------------
CREATE TABLE regions (
  id      INT UNSIGNED NOT NULL,
  title   VARCHAR(128) NOT NULL,
  value   VARCHAR(128) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE categories (
  id      INT UNSIGNED NOT NULL,
  title   VARCHAR(128) NOT NULL,
  value   VARCHAR(128) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- rights: top-level menu (grade 1, plus id=15 "速报列表" as in original JSON)
-- `key` = route path string from frontend
-- ---------------------------------------------------------------------------
CREATE TABLE rights (
  id              INT UNSIGNED NOT NULL,
  title           VARCHAR(255) NOT NULL,
  `key`           VARCHAR(512) NOT NULL,
  pagepermisson   TINYINT UNSIGNED NULL,
  grade           TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- right_children: maps to API resource /children (rightId -> parent rights.id)
-- ---------------------------------------------------------------------------
CREATE TABLE right_children (
  id                INT UNSIGNED NOT NULL,
  right_id          INT UNSIGNED NOT NULL COMMENT 'FK to rights.id (json-server rightId)',
  title             VARCHAR(255) NOT NULL,
  `key`             VARCHAR(512) NOT NULL,
  grade             TINYINT UNSIGNED NOT NULL DEFAULT 2,
  pagepermisson     TINYINT UNSIGNED NULL,
  routepermisson    TINYINT UNSIGNED NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_right_children_rights
    FOREIGN KEY (right_id) REFERENCES rights (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  KEY idx_right_children_parent (right_id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- users: default -> is_default (reserved word); roleState -> role_state
-- ---------------------------------------------------------------------------
CREATE TABLE users (
  id            INT UNSIGNED NOT NULL,
  username      VARCHAR(64)  NOT NULL,
  password      VARCHAR(255) NOT NULL,
  region        VARCHAR(128) NOT NULL DEFAULT '',
  role_id       INT UNSIGNED NULL,
  role_state    TINYINT(1)     NOT NULL DEFAULT 1,
  is_default    TINYINT(1)     NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_username (username),
  CONSTRAINT fk_users_roles
    FOREIGN KEY (role_id) REFERENCES roles (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- news: camelCase fields mapped in API; *_ms = epoch milliseconds
-- ---------------------------------------------------------------------------
CREATE TABLE news (
  id                 INT UNSIGNED NOT NULL,
  title              VARCHAR(512) NOT NULL,
  content            MEDIUMTEXT   NOT NULL,
  category_id        INT UNSIGNED NOT NULL,
  region             VARCHAR(128) NOT NULL,
  author             VARCHAR(128) NOT NULL,
  role_id            INT UNSIGNED NOT NULL,
  audit_state        TINYINT NOT NULL DEFAULT 0,
  publish_state      TINYINT NOT NULL DEFAULT 0,
  create_time_ms     BIGINT NULL,
  publish_time_ms    BIGINT NULL,
  view_count         INT NOT NULL DEFAULT 0,
  star_count         INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  CONSTRAINT fk_news_category
    FOREIGN KEY (category_id) REFERENCES categories (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_news_role
    FOREIGN KEY (role_id) REFERENCES roles (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  KEY idx_news_author (author),
  KEY idx_news_publish_state (publish_state),
  KEY idx_news_audit_state (audit_state),
  KEY idx_news_category (category_id)
) ENGINE=InnoDB;
