const db = require('./db');

async function createSchedulesTable() {
    try {
        console.log('Creating schedules table...');

        await db.query(`
      CREATE TABLE IF NOT EXISTS schedules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        school_id INTEGER NOT NULL,
        class_name TEXT NOT NULL, 
        day TEXT NOT NULL,
        period INTEGER NOT NULL,
        subject TEXT,
        FOREIGN KEY (school_id) REFERENCES schools(id)
      )
    `);

        console.log('✅ Created schedules table');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
    }
}

createSchedulesTable();
