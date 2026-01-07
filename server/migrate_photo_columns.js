const db = require('./db');

async function addPhotoColumns() {
    try {
        console.log('Adding photo and registration_date columns to students table...');

        try {
            await db.query(`ALTER TABLE students ADD COLUMN photo TEXT`);
            console.log('✅ Added photo column');
        } catch (error) {
            if (error.message.includes('duplicate column')) {
                console.log('ℹ️  photo column already exists');
            } else {
                throw error;
            }
        }

        try {
            await db.query(`ALTER TABLE students ADD COLUMN registration_date DATE`);
            console.log('✅ Added registration_date column');
        } catch (error) {
            if (error.message.includes('duplicate column')) {
                console.log('ℹ️  registration_date column already exists');
            } else {
                throw error;
            }
        }

        console.log('\n✅ Migration completed!');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
    }
}

addPhotoColumns();
