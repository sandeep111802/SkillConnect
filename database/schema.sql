-- SkillConnect database script (MySQL 8+)
-- Run:  mysql -u root -p < database/schema.sql
-- (The services also create these tables automatically on first start via
--  spring.jpa.hibernate.ddl-auto=update, so this script is optional but included
--  as a deliverable and for manual setup.)

CREATE DATABASE IF NOT EXISTS skillconnect
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE skillconnect;

-- Owned by auth-service
CREATE TABLE IF NOT EXISTS users (
  id        BIGINT       NOT NULL AUTO_INCREMENT,
  name      VARCHAR(100) NOT NULL,
  email     VARCHAR(150) NOT NULL,
  password  VARCHAR(255) NOT NULL,              -- BCrypt hash
  role      VARCHAR(20)  NOT NULL,              -- STUDENT | ADMIN
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_email (email)
) ENGINE=InnoDB;

-- Owned by course-service
CREATE TABLE IF NOT EXISTS courses (
  id           BIGINT        NOT NULL AUTO_INCREMENT,
  title        VARCHAR(150)  NOT NULL,
  category     VARCHAR(80)   NOT NULL,
  description  VARCHAR(2000),
  duration     VARCHAR(50)   NOT NULL,
  trainer      VARCHAR(100)  NOT NULL,
  fee          DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

-- Owned by enrollment-service
-- student_id / course_id are plain columns (no foreign keys) because each
-- microservice owns its own tables; the Enrollment Service verifies the course
-- through the Course Service REST API instead.
CREATE TABLE IF NOT EXISTS enrollments (
  id               BIGINT       NOT NULL AUTO_INCREMENT,
  student_id       BIGINT       NOT NULL,
  course_id        BIGINT       NOT NULL,
  course_title     VARCHAR(150) NOT NULL,
  enrollment_date  DATE         NOT NULL,
  status           VARCHAR(20)  NOT NULL,       -- ENROLLED | CANCELLED
  PRIMARY KEY (id),
  UNIQUE KEY uk_student_course (student_id, course_id)
) ENGINE=InnoDB;

-- Sample courses (only inserted when the table is empty)
INSERT INTO courses (title, category, description, duration, trainer, fee)
SELECT * FROM (
  SELECT 'Java Programming Fundamentals' AS title, 'Programming' AS category,
         'Core Java syntax, OOP principles, collections and exception handling.' AS description,
         '6 weeks' AS duration, 'Anita Sharma' AS trainer, 4999.00 AS fee
  UNION ALL SELECT 'Spring Boot Microservices', 'Backend',
         'Build REST APIs and microservices with Spring Boot, JPA and JWT.', '8 weeks', 'Rahul Verma', 7999.00
  UNION ALL SELECT 'React for Beginners', 'Frontend',
         'Components, props, state, hooks and routing with React.', '5 weeks', 'Priya Nair', 5499.00
  UNION ALL SELECT 'SQL and Database Design', 'Database',
         'Relational modelling, joins, indexing and query optimisation on MySQL.', '4 weeks', 'Karan Mehta', 3999.00
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM courses);

-- NOTE: the default admin (admin@skillconnect.com / Admin@123) is created by
-- auth-service on startup, because the password must be BCrypt-hashed by the app.
