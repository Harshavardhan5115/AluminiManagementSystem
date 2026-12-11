-- PostgreSQL schema & seed data for Neon (alumnidata)
-- Migrated from backend/sql/alumnidata (4).sql + community_posts + mentee_requests.topic

CREATE TABLE IF NOT EXISTS admins (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(15) NOT NULL,
  password VARCHAR(255) NOT NULL,
  usertype VARCHAR(20) DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO admins (id, name, email, phone, password, usertype, created_at) VALUES
(1, 'Admin User', 'admin@test.com', '9281234567', '$2y$10$cf16VFmI6R6Ejfjcfswd3.MCMpfyixbmPwO0SV29K1eP8/fjL.eIm', 'admin', '2026-01-22 02:51:41+00'),
(3, 'Chandu', 'chandu@gmail.com', '9856231478', '123456', 'admin', '2026-01-22 02:57:14+00'),
(19, 'Admin', 'admin@gmail.com', '928123456', '123456', 'admin', '2026-01-22 03:29:36+00'),
(20, 'Rajesh', 'rajesh@gmail.com', '9632587410', '123456', 'admin', '2026-01-22 03:32:36+00'),
(41, 'ha', 'ha@gmail.com', '1234567890', '123456', 'admin', '2026-01-23 04:25:33+00'),
(42, 'Rambo', 'rambo@gmail.com', '9784561230', '123456', 'admin', '2026-01-23 05:23:46+00'),
(43, 'nash', 'b.abhiyadav.07@gmail.com', '9704963388', '123456', 'admin', '2026-01-24 04:14:48+00')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS alumni (
  id SERIAL PRIMARY KEY,
  roll_no VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  graduation_year VARCHAR(10) NOT NULL,
  degree VARCHAR(50) NOT NULL,
  department VARCHAR(50) NOT NULL
);

INSERT INTO alumni (id, roll_no, name, graduation_year, degree, department) VALUES
(1, '22992', '', '2025', 'BE', 'CSE'),
(2, '192210071', '', '2022', 'be', 'CSE'),
(3, '192210070', '', '2021', 'BE', 'CSE'),
(4, '192210098', '', '2022', 'BE', 'CSE'),
(5, '123', '', '2020', 'BE', 'CSE')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS alumni_directory (
  id SERIAL PRIMARY KEY,
  roll_no VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  department VARCHAR(50) DEFAULT NULL,
  batch_year VARCHAR(10) DEFAULT NULL,
  degree VARCHAR(100) DEFAULT NULL,
  cgpa DECIMAL(3,2) DEFAULT NULL,
  interests TEXT DEFAULT NULL,
  address VARCHAR(255) DEFAULT NULL,
  company VARCHAR(100) DEFAULT NULL,
  location VARCHAR(100) DEFAULT NULL,
  profile_image VARCHAR(255) NOT NULL DEFAULT '',
  linkedin VARCHAR(255) NOT NULL DEFAULT '',
  mentorship VARCHAR(10) DEFAULT 'no',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO alumni_directory (id, roll_no, name, department, batch_year, degree, cgpa, interests, address, company, location, profile_image, linkedin, mentorship, created_at) VALUES
(1, '192210097', 'Ram', 'CSE', '2022', NULL, NULL, NULL, NULL, 'TCS', 'Chennai', '', '', 'no', '2025-12-29 03:59:07+00'),
(2, '192210071', 'Lakshmi Nivas', 'CSE', '2022', NULL, NULL, NULL, NULL, 'HCL', 'CHENNAI', 'uploads/Feature graphics.png', '', 'yes', '2025-12-29 07:14:13+00'),
(3, '192210070', 'Nivas', 'CSE', '2022', 'B.Trch', 8.00, 'Data Engineer', 'Hyderabad', 'Saveetha', 'Chennai', 'uploads/profiles/profile_192210070_1769166544.jpg', '0', '', '2025-12-29 07:25:43+00'),
(4, '22989', 'Amar', 'kojja', '2022', NULL, NULL, NULL, NULL, 'Kojja', 'kojja', '', '', 'no', '2026-01-23 06:17:24+00'),
(5, '134789', 'nash', '', '', '', 0.00, '', '', '', '', 'uploads/profiles/profile_134789_1769244473.jpg', '', 'no', '2026-01-24 05:20:51+00')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS announcements (
  id SERIAL PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  target VARCHAR(20) DEFAULT 'both',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO announcements (id, title, message, target, created_at) VALUES
(2, 'Alumni Reunion', 'Alumni reunion will be held on 25th August at college auditorium.', 'alumni', '2025-12-15 03:25:23+00'),
(3, 'Pongal Holidays', 'Pongal holidays from Jan 10 to jan 18', 'students', '2025-12-26 09:18:35+00'),
(8, 'Pongal Fest', 'All Join the evnet and enjoy please kindly join', 'both', '2026-01-06 06:44:28+00'),
(11, 'Saveetha', 'event host', 'students', '2026-01-24 03:58:41+00')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS communities (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO communities (id, name, description, created_at) VALUES
(1, 'Alumni Tech Community', ' Community for tech alumni', '2025-12-16 04:29:19+00'),
(2, 'Tech Club', ' Community for tech Students ', '2026-01-20 04:26:35+00'),
(3, 'Tech Club 2', 'Community for tech Students', '2026-01-20 04:37:36+00')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS community_members (
  id SERIAL PRIMARY KEY,
  community_id INT NOT NULL,
  roll_no VARCHAR(30) NOT NULL,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO community_members (id, community_id, roll_no, joined_at) VALUES
(1, 1, '22992', '2025-12-16 07:00:46+00'),
(2, 1, '22990', '2025-12-16 07:04:35+00')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS community_posts (
  id SERIAL PRIMARY KEY,
  community_id INT NOT NULL,
  roll_no VARCHAR(30) NOT NULL,
  content TEXT NOT NULL,
  likes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_community_posts_community_id ON community_posts (community_id);
CREATE INDEX IF NOT EXISTS idx_community_posts_roll_no ON community_posts (roll_no);

CREATE TABLE IF NOT EXISTS post_likes (
  id SERIAL PRIMARY KEY,
  post_id INT NOT NULL,
  roll_no VARCHAR(30) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_like UNIQUE (post_id, roll_no)
);

CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  event_date DATE NOT NULL,
  event_time TIME NOT NULL,
  venue VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  event_banner VARCHAR(255) DEFAULT NULL,
  target_audience VARCHAR(100) DEFAULT NULL
);

INSERT INTO events (id, title, description, event_date, event_time, venue, created_at, event_banner, target_audience) VALUES
(12, 'Cyber event', 'all should participate', '2026-02-04', '09:10:00', 'Zoom meeting', '2026-01-22 03:51:20+00', '', 'All Users'),
(14, 'saleee', 'venk', '2026-08-09', '12:00:00', 'ground near sail', '2026-01-23 08:51:12+00', 'uploads/events/event_1769158272_697336800df78.jpg', 'All Users'),
(15, 'pets', 'pets can Play', '2026-01-27', '10:30:00', 'ongole', '2026-01-24 04:27:16+00', 'uploads/events/event_1769228836_69744a24641b7.jpg', 'All Users')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS event_registrations (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL,
  roll_no VARCHAR(30) NOT NULL,
  registered_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO event_registrations (id, event_id, roll_no, registered_at) VALUES
(1, 2, '12900', '2025-12-15 09:19:07+00'),
(2, 2, '22992', '2025-12-15 09:19:39+00'),
(3, 2, '22992', '2025-12-29 05:15:30+00'),
(4, 2, '192210070', '2025-12-29 06:48:06+00'),
(5, 2, '12900', '2025-12-31 04:37:11+00'),
(6, 2, '192210070', '2026-01-03 04:02:20+00'),
(7, 7, '12900', '2026-01-19 03:25:07+00'),
(8, 12, '192210070', '2026-01-22 04:26:16+00'),
(9, 12, '12900', '2026-01-23 06:22:01+00'),
(10, 1, '123', '2026-01-23 08:06:02+00'),
(11, 15, '134789', '2026-01-24 07:26:04+00'),
(12, 12, '123456', '2026-01-27 02:26:29+00'),
(13, 14, '123456', '2026-01-27 02:37:55+00'),
(14, 14, '123456', '2026-01-27 02:37:56+00')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS funds (
  id SERIAL PRIMARY KEY,
  fund_title VARCHAR(150) NOT NULL,
  description TEXT DEFAULT NULL,
  target_amount DECIMAL(10,2) DEFAULT NULL,
  collected_amount DECIMAL(10,2) DEFAULT 0.00,
  last_date DATE DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO funds (id, fund_title, description, target_amount, collected_amount, last_date, created_at) VALUES
(3, 'Library Funds', 'To provide more books to students.', 30000.00, 0.00, NULL, '2025-12-26 07:39:31+00'),
(5, 'Hostel Breakage', 'students all should pay', 20000.00, 0.00, '2025-12-20', '2025-12-29 09:49:41+00'),
(9, 'poster fund', 'for posters', 50000.00, 0.00, NULL, '2026-01-24 04:00:49+00')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS jobs (
  id SERIAL PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  company VARCHAR(150) NOT NULL,
  description TEXT DEFAULT NULL,
  location VARCHAR(100) DEFAULT NULL,
  job_type VARCHAR(50) DEFAULT NULL,
  salary VARCHAR(50) DEFAULT NULL,
  last_date DATE DEFAULT NULL,
  posted_by VARCHAR(50) DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_jobs_posted_by ON jobs (posted_by);

INSERT INTO jobs (id, title, company, description, location, job_type, salary, last_date, posted_by, created_at) VALUES
(1, 'Software developer', 'HCL', 'Developer', 'Chennai', 'Part time', '2LPA', '2026-02-28', 'nash', '2026-01-09 02:50:29+00'),
(2, 'RPA Developer', 'Praison venture''s', 'Backend developer role', 'Chennai', 'part time', '2000000', '2026-01-31', NULL, '2026-01-21 05:38:42+00'),
(3, 'developer python', 'tech crop', 'work from home', 'remote', 'full time', '100lpa', '2026-01-31', NULL, '2026-01-24 04:16:18+00')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS job_applications (
  id SERIAL PRIMARY KEY,
  roll_no VARCHAR(30) NOT NULL,
  job_id VARCHAR(20) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  skills TEXT NOT NULL,
  experience TEXT DEFAULT NULL,
  current_company VARCHAR(150) DEFAULT NULL,
  linkedin VARCHAR(255) DEFAULT NULL,
  cover_letter TEXT DEFAULT NULL,
  expected_salary VARCHAR(50) DEFAULT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_job_applications_roll_no ON job_applications (roll_no);
CREATE INDEX IF NOT EXISTS idx_job_applications_job_id ON job_applications (job_id);

INSERT INTO job_applications (id, roll_no, job_id, full_name, email, phone, skills, experience, current_company, linkedin, cover_letter, expected_salary, status, created_at) VALUES
(1, '192210070', '', 'Nivas', 'nivas@gmail.com', '9484521387', 'java', '1-2 Years', '', '', '', '', 'pending', '2026-01-23 09:13:41+00'),
(2, '134789', '', 'nash', 'burraabinash07@gmail.com', '+19704963388', 'react', 'Fresher', '', '', '', '', 'pending', '2026-01-24 05:52:41+00'),
(3, '123456', '3', 'abiansh', 'burraabinash0370.sse@saveetha.com', '+19704963388', 'react', 'Fresher', '', '', '', '', 'pending', '2026-01-27 02:25:57+00'),
(4, '123456', '1', 'abinash burra', 'burraabinash0370.sse@saveetha.com', '+19704963388', 'Urdu', 'Fresher', '', '', '', '', 'pending', '2026-01-27 02:38:38+00')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS mentee_requests (
  id SERIAL PRIMARY KEY,
  roll_no VARCHAR(30) NOT NULL,
  mentor_roll_no VARCHAR(30) NOT NULL,
  topic TEXT DEFAULT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO mentee_requests (id, roll_no, mentor_roll_no, topic, status, created_at) VALUES
(1, '12900', '192210070', NULL, 'pending', '2025-12-15 08:37:50+00')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS students (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  roll_no VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) DEFAULT NULL UNIQUE,
  phone VARCHAR(15) DEFAULT NULL,
  password VARCHAR(50) DEFAULT NULL,
  graduation_year VARCHAR(10) DEFAULT NULL,
  degree VARCHAR(50) DEFAULT NULL,
  department VARCHAR(50) DEFAULT NULL,
  year VARCHAR(10) DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO students (id, name, roll_no, email, phone, password, graduation_year, degree, department, year, created_at) VALUES
(1, 'Ram', '22981', 'ram@gmail.com', '', '123', '2024', 'BSc Computer Science', 'CSE', NULL, '2025-12-14 10:04:39+00'),
(4, 'Raja', '22989', 'raja@gmail.com', '', '123', '2024', 'BSc Computer Science', 'CSE', NULL, '2025-12-15 07:27:41+00'),
(7, 'Rajendra', '12900', '', '', '', '2024', 'BSc Computer Science', 'CSE', NULL, '2025-12-15 07:46:50+00'),
(8, 'abiansh', '123456', 'burraabinash0370.sse@saveetha.com', NULL, NULL, '3rd year', NULL, 'cse', NULL, '2026-01-27 02:24:40+00')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  roll_no VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(15) NOT NULL,
  password VARCHAR(50) NOT NULL,
  usertype VARCHAR(20) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  address VARCHAR(255) DEFAULT NULL,
  cgpa DECIMAL(3,2) DEFAULT NULL,
  profile_image VARCHAR(255) NOT NULL DEFAULT '',
  interests TEXT DEFAULT NULL,
  department VARCHAR(255) NOT NULL DEFAULT '',
  degree VARCHAR(100) DEFAULT NULL,
  batch_number VARCHAR(20) DEFAULT NULL
);

INSERT INTO users (id, roll_no, name, email, phone, password, usertype, created_at, address, cgpa, profile_image, interests, department, degree, batch_number) VALUES
(1, '22980', 'dhatchu', 'dhatchu@gmail.com', '9876543210', '123', 'admin', '2025-12-15 07:12:21+00', NULL, NULL, '', NULL, '', NULL, NULL),
(2, '22982', 'Umar', 'umar@gmail.com', '9876544211', '123456', 'admin', '2025-12-15 07:14:11+00', NULL, NULL, '', NULL, '', NULL, NULL),
(3, '22989', 'Amar', 'amar@gmail.com', '9876544217', '123', 'alumni', '2025-12-15 07:16:47+00', NULL, NULL, '', NULL, '', NULL, NULL),
(4, '22990', 'Raja', 'raja@gmail.com', '9076544217', '123', 'alumni', '2025-12-15 07:19:52+00', NULL, NULL, '', NULL, '', NULL, NULL),
(6, '22999', 'Raju', 'raju@gmail.com', '9076544217', '123', 'alumni', '2025-12-15 07:26:13+00', NULL, NULL, '', NULL, '', NULL, NULL),
(8, '22998', 'Raj', 'raj@gmail.com', '9076544214', '123', 'student', '2025-12-15 07:29:51+00', NULL, NULL, '', NULL, '', NULL, NULL),
(9, '22993', 'jaswanth', 'jaswanth@gmail.com', '9076544214', '123', 'alumni', '2025-12-15 07:33:30+00', NULL, NULL, '', NULL, '', NULL, NULL),
(10, '22992', 'jaswanth', 'jaswanth1@gmail.com', '9076544214', '123', 'alumni', '2025-12-15 07:37:14+00', NULL, NULL, '', NULL, '', NULL, NULL),
(13, '12900', 'Rajendra', 'rajendra@gmail.com', '', '123', 'student', '2025-12-15 07:46:50+00', '', 8.00, '', '', '', NULL, NULL),
(14, '192210071', 'Lakshmi Nivas', 'pashamlakshmi@gmail.com', '8142344071', '123', 'alumni', '2025-12-27 03:39:11+00', NULL, NULL, '', NULL, '', NULL, NULL),
(33, '192210070', 'Nivas', 'nivas@gmail.com', '9484521387', '123456', 'alumni', '2025-12-27 03:44:05+00', NULL, NULL, '', NULL, '', NULL, NULL),
(34, '192210098', 'Naveen', 'anamalamuriumar@gmail.com', '8399754210', '123', 'alumni', '2025-12-31 08:02:27+00', NULL, NULL, '', NULL, '', NULL, NULL),
(35, '', 'Ramarao', 'ramarao@gmail.com', '9463154461', '123456', 'admin', '2026-01-07 03:03:10+00', NULL, NULL, '', NULL, '', NULL, NULL),
(60, 'ADMIN_1769052576', 'Admin', 'admin@gmail.com', '928123456', '123456', 'admin', '2026-01-22 03:29:36+00', NULL, NULL, '', NULL, '', NULL, NULL),
(61, 'ADMIN_1769052756', 'Rajesh', 'rajesh@gmail.com', '9632587410', '123456', 'admin', '2026-01-22 03:32:36+00', NULL, NULL, '', NULL, '', NULL, NULL),
(62, '123', 'Bogolu Chaitanya', 'chaithanyabogolu@gmail.com', '9875461230', '123', 'alumni', '2026-01-22 17:58:27+00', NULL, NULL, '', NULL, '', NULL, NULL),
(70, 'ADMIN_1769227785', 'B Abinash', 'b.abhiyadav.07@gmail.com', '9704963388', 'abhi07', 'admin', '2026-01-24 04:09:45+00', NULL, NULL, '', NULL, '', NULL, NULL),
(71, '134789', 'nash', 'burraabinash07@gmail.com', '+19704963388', '123456', 'alumni', '2026-01-24 05:11:10+00', '', 0.00, 'uploads/profiles/profile_134789_1769244473.jpg', '', '', '', ''),
(72, '123456', 'abinash burra', 'burraabinash0370.sse@saveetha.com', '+19704963388', '12345678', 'student', '2026-01-27 02:24:40+00', '', 0.00, '', '', '', NULL, NULL)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS mentor_requests (
  id SERIAL PRIMARY KEY,
  roll_no VARCHAR(30) NOT NULL REFERENCES users(roll_no),
  mentorship_field VARCHAR(100) NOT NULL,
  working_hours VARCHAR(50) NOT NULL,
  mentorship_style VARCHAR(100) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_mentor_requests_roll_no ON mentor_requests (roll_no);

INSERT INTO mentor_requests (id, roll_no, mentorship_field, working_hours, mentorship_style, status, created_at) VALUES
(1, '22992', 'Front end developer', '6-7hrs', 'one to one', 'rejected', '2025-12-15 08:08:45+00'),
(2, '22999', 'Back end developer', '4-5hrs', 'one to one', 'rejected', '2025-12-15 08:25:49+00'),
(3, '192210070', 'ccarrer', '1-2 hours / week', 'ety', 'pending', '2025-12-27 09:14:59+00'),
(4, '192210070', 'CAREER GUIDANCE', '1-2 hours / week', 'one to one', 'approved', '2025-12-30 07:41:07+00'),
(5, '192210070', 'Career Guidance', '1-2 hours / week', 'one to one', 'approved', '2026-01-02 08:54:27+00'),
(6, '192210070', 'Developer', '1-2 hours / week', 'One to one', 'rejected', '2026-01-09 02:53:33+00'),
(7, '123', 'Backend developer', '1-2 hours / week', 'one to one', 'rejected', '2026-01-23 08:04:18+00'),
(16, '134789', 'developer', '1-2 hours / week', 'to', 'approved', '2026-01-24 05:13:10+00')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS password_resets (
  id SERIAL PRIMARY KEY,
  roll_no VARCHAR(50) NOT NULL UNIQUE REFERENCES users(roll_no) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  reset_token VARCHAR(255) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_password_resets_email ON password_resets (email);
CREATE INDEX IF NOT EXISTS idx_password_resets_token ON password_resets (reset_token);

INSERT INTO password_resets (id, roll_no, email, reset_token, expires_at, created_at) VALUES
(1, '192210070', 'nivas@gmail.com', '2dae27d0f42addd335a5ebbf194a7f03ce42e63050a4774a30d62dae73434e25', '2025-12-27 05:18:30+00', '2025-12-27 04:03:30+00'),
(5, '192210098', 'anamalamuriumar@gmail.com', '0a3a934b3f1e28976981cb271a55cac5806a13624c8379e01693dc84cddb31fe', '2025-12-31 10:12:38+00', '2025-12-31 08:12:38+00')
ON CONFLICT (id) DO NOTHING;

-- Sync sequences with max id
SELECT setval(pg_get_serial_sequence('admins', 'id'), COALESCE((SELECT MAX(id) FROM admins), 1));
SELECT setval(pg_get_serial_sequence('alumni', 'id'), COALESCE((SELECT MAX(id) FROM alumni), 1));
SELECT setval(pg_get_serial_sequence('alumni_directory', 'id'), COALESCE((SELECT MAX(id) FROM alumni_directory), 1));
SELECT setval(pg_get_serial_sequence('announcements', 'id'), COALESCE((SELECT MAX(id) FROM announcements), 1));
SELECT setval(pg_get_serial_sequence('communities', 'id'), COALESCE((SELECT MAX(id) FROM communities), 1));
SELECT setval(pg_get_serial_sequence('community_members', 'id'), COALESCE((SELECT MAX(id) FROM community_members), 1));
SELECT setval(pg_get_serial_sequence('community_posts', 'id'), COALESCE((SELECT MAX(id) FROM community_posts), 1));
SELECT setval(pg_get_serial_sequence('post_likes', 'id'), COALESCE((SELECT MAX(id) FROM post_likes), 1));
SELECT setval(pg_get_serial_sequence('events', 'id'), COALESCE((SELECT MAX(id) FROM events), 1));
SELECT setval(pg_get_serial_sequence('event_registrations', 'id'), COALESCE((SELECT MAX(id) FROM event_registrations), 1));
SELECT setval(pg_get_serial_sequence('funds', 'id'), COALESCE((SELECT MAX(id) FROM funds), 1));
SELECT setval(pg_get_serial_sequence('jobs', 'id'), COALESCE((SELECT MAX(id) FROM jobs), 1));
SELECT setval(pg_get_serial_sequence('job_applications', 'id'), COALESCE((SELECT MAX(id) FROM job_applications), 1));
SELECT setval(pg_get_serial_sequence('mentee_requests', 'id'), COALESCE((SELECT MAX(id) FROM mentee_requests), 1));
SELECT setval(pg_get_serial_sequence('students', 'id'), COALESCE((SELECT MAX(id) FROM students), 1));
SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1));
SELECT setval(pg_get_serial_sequence('mentor_requests', 'id'), COALESCE((SELECT MAX(id) FROM mentor_requests), 1));
SELECT setval(pg_get_serial_sequence('password_resets', 'id'), COALESCE((SELECT MAX(id) FROM password_resets), 1));
