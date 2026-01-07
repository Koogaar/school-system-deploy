const db = require('./db');

async function createAnnouncementsTable() {
    try {
        console.log('Creating announcements table...');

        await db.query(`
      CREATE TABLE IF NOT EXISTS announcements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        school_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        target_role TEXT CHECK(target_role IN ('all', 'teacher', 'student', 'parent')) DEFAULT 'all',
        created_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (school_id) REFERENCES schools(id),
        FOREIGN KEY (created_by) REFERENCES users(id)
      )
    `);

        console.log('✅ Announcements table ready!');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
    }
}

createAnnouncementsTable();
