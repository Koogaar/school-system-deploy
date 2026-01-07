const db = require('./db');

async function migrate() {
    try {
        console.log('Starting migration: Add parent_user_id to students table...');

        try {
            // Attempt to add the column
            await db.query(`ALTER TABLE students ADD COLUMN parent_user_id INTEGER REFERENCES users(id)`);
            console.log('✅ Success: Added parent_user_id column.');
        } catch (err) {
            // Handle case where column might already exist (SQLite specific error check might be needed depending on driver, asking generally covers it)
            if (err.message && (err.message.includes('duplicate column name') || err.message.includes('already exists'))) {
                console.log('ℹ️ Column parent_user_id already exists.');
            } else {
                throw err;
            }
        }

    } catch (error) {
        console.error('❌ Migration failed:', error);
    }
}

migrate();
