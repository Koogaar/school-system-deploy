const db = require('./db');

async function createSettingsTable() {
    try {
        console.log('Creating system_settings table...');

        await db.query(`
      CREATE TABLE IF NOT EXISTS system_settings (
        key TEXT PRIMARY KEY,
        value TEXT
      )
    `);

        // Insert default values if not exists
        await db.query(`
      INSERT OR IGNORE INTO system_settings (key, value) VALUES 
      ('system_name', 'EduHub Manager'),
      ('system_tagline', 'Multi-school management System'),
      ('system_logo', '')
    `);

        console.log('✅ System settings table ready!');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
    }
}

createSettingsTable();
