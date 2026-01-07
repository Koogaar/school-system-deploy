const db = require('./db');

async function checkSettings() {
    try {
        const [rows] = await db.query('SELECT * FROM system_settings');
        console.log('Current System Settings:', rows);
    } catch (error) {
        console.error('Error reading settings:', error.message);
    }
}

checkSettings();
