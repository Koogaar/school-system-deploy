const db = require('./db');

async function addLogoColumn() {
    try {
        console.log('Adding logo column to schools table...');

        try {
            await db.query(`ALTER TABLE schools ADD COLUMN logo TEXT`);
            console.log('✅ Added logo column');
        } catch (error) {
            if (error.message.includes('duplicate column')) {
                console.log('ℹ️  logo column already exists');
            } else {
                throw error;
            }
        }

        console.log('\n✅ Migration completed!');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
    }
}

addLogoColumn();
