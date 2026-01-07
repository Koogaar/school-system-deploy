const db = require('./db');

async function addPeriodColumn() {
    try {
        console.log('Adding period column to attendance table...');

        try {
            await db.query(`ALTER TABLE attendance ADD COLUMN period VARCHAR(20)`);
            console.log('✅ Added period column');
        } catch (error) {
            if (error.message.includes('duplicate column')) {
                console.log('ℹ️  period column already exists');
            } else {
                throw error;
            }
        }

        console.log('\n✅ Migration completed!');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
    }
}

addPeriodColumn();
