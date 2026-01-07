const db = require('./db');

async function addTeacherColumns() {
    try {
        console.log('Adding subject and phone columns to users table...');

        try {
            await db.query(`ALTER TABLE users ADD COLUMN subject VARCHAR(100)`);
            console.log('✅ Added subject column');
        } catch (error) {
            if (error.message.includes('duplicate column')) {
                console.log('ℹ️  subject column already exists');
            } else {
                throw error;
            }
        }

        try {
            await db.query(`ALTER TABLE users ADD COLUMN phone VARCHAR(20)`);
            console.log('✅ Added phone column');
        } catch (error) {
            if (error.message.includes('duplicate column')) {
                console.log('ℹ️  phone column already exists');
            } else {
                throw error;
            }
        }

        console.log('\n✅ Migration completed!');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
    }
}

addTeacherColumns();
