const db = require('./db');

async function addStudentSchoolId() {
    try {
        console.log('Adding school_id to students table...');

        try {
            await db.query(`ALTER TABLE students ADD COLUMN school_id INTEGER`);
            console.log('✅ Added school_id column to students');
        } catch (error) {
            if (error.message.includes('duplicate column')) {
                console.log('ℹ️  school_id column already exists');
            } else {
                throw error;
            }
        }

        try {
            await db.query(`ALTER TABLE students ADD COLUMN name TEXT`);
            console.log('✅ Added name column');
        } catch (error) {
            if (error.message.includes('duplicate column')) {
                console.log('ℹ️  name column already exists');
            } else {
                throw error;
            }
        }

        try {
            await db.query(`ALTER TABLE students ADD COLUMN date_of_birth DATE`);
            console.log('✅ Added date_of_birth column');
        } catch (error) {
            if (error.message.includes('duplicate column')) {
                console.log('ℹ️  date_of_birth column already exists');
            }
        }

        try {
            await db.query(`ALTER TABLE students ADD COLUMN parent_name TEXT`);
            console.log('✅ Added parent_name column');
        } catch (error) {
            if (error.message.includes('duplicate column')) {
                console.log('ℹ️  parent_name column already exists');
            }
        }

        try {
            await db.query(`ALTER TABLE students ADD COLUMN parent_phone TEXT`);
            console.log('✅ Added parent_phone column');
        } catch (error) {
            if (error.message.includes('duplicate column')) {
                console.log('ℹ️  parent_phone column already exists');
            }
        }

        console.log('\n✅ Migration completed!');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
    }
}

addStudentSchoolId();
