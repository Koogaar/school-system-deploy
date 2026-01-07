const db = require('./db');

async function addStudentColumns() {
    try {
        console.log('Adding roll_number and password columns to students table...');

        // For SQLite, add columns without UNIQUE constraint first
        try {
            await db.query(`ALTER TABLE students ADD COLUMN roll_number VARCHAR(50)`);
            console.log('✅ Added roll_number column');
        } catch (error) {
            if (error.message.includes('duplicate column')) {
                console.log('ℹ️  roll_number column already exists');
            } else {
                throw error;
            }
        }

        try {
            await db.query(`ALTER TABLE students ADD COLUMN password VARCHAR(255)`);
            console.log('✅ Added password column');
        } catch (error) {
            if (error.message.includes('duplicate column')) {
                console.log('ℹ️  password column already exists');
            } else {
                throw error;
            }
        }

        console.log('\n✅ Migration completed successfully!');
        console.log('\nYou can now create students with:');
        console.log('- roll_number (e.g., 2024001, 2024002)');
        console.log('- password (for student/parent portal login)');
        console.log('\nNote: Make sure each student gets a unique roll_number!');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
    }
}

addStudentColumns();
