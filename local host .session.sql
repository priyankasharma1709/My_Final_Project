-- ✅ GREAT NEWS: Your columns already exist!
-- The "Duplicate column name" errors mean your database is already set up correctly

-- Just check what you have:
DESCRIBE Messages;
DESCRIBE Users;

-- ✅ If you see these columns in Messages table, you're ready:
-- - image (TEXT) ✅
-- - video (TEXT) ✅  
-- - fileType (ENUM) ✅
-- - fileName (VARCHAR) ✅
-- - fileSize (INT) ✅

-- ✅ If you see these columns in Users table, you're ready:
-- - profilePic (TEXT) ✅
-- - coverPic (TEXT) ✅

-- 🚀 YOUR DATABASE IS READY FOR IMAGE/VIDEO UPLOADS!

ALTER TABLE Users ADD COLUMN school VARCHAR(255);
ALTER TABLE Users ADD COLUMN college VARCHAR(255);
ALTER TABLE Users ADD COLUMN dob DATE;
ALTER TABLE Users ADD COLUMN marital VARCHAR(50);
ALTER TABLE Users ADD COLUMN sex VARCHAR(50);
ALTER TABLE Users ADD COLUMN languages TEXT;
ALTER TABLE Users ADD COLUMN nationality VARCHAR(100);
ALTER TABLE Users ADD COLUMN hobbies TEXT;

