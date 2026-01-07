const db = require('./db');

async function updateStudentsTable() {
    try {
        console.log('Updating students table schema...');

        // Add columns one by one as SQLite doesn't support multiple ADD COLUMN in one statement easily
        const columns = [
            'ALTER TABLE students ADD COLUMN name TEXT',
            'ALTER TABLE students ADD COLUMN roll_number TEXT',
            'ALTER TABLE students ADD COLUMN password TEXT',
            'ALTER TABLE students ADD COLUMN date_of_birth DATE',
            'ALTER TABLE students ADD COLUMN parent_name TEXT',
            'ALTER TABLE students ADD COLUMN parent_phone TEXT',
            'ALTER TABLE students ADD COLUMN photo TEXT',
            'ALTER TABLE students ADD COLUMN registration_date DATE',
            'ALTER TABLE students ADD COLUMN school_id INTEGER REFERENCES schools(id)'
        ];

        for (const sql of columns) {
            try {
                await db.query(sql);
            } catch (err) {
                // Ignore duplicate column errors if we partially ran this before
                if (!err.message.includes('duplicate column')) {
                    console.log(`Error adding column: ${err.message}`);
                }
            }
        }

        console.log('✅ Students table updated!');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
    }
}

updateStudentsTable();
