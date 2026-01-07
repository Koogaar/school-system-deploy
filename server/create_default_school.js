const db = require('./db');

async function createDefaultSchool() {
    try {
        // Check if any schools exist
        const [schools] = await db.query('SELECT id FROM schools LIMIT 1');

        if (schools.length > 0) {
            console.log(`✓ School already exists (ID: ${schools[0].id})`);
        } else {
            // Create a default school
            await db.query(
                `INSERT INTO schools (name, address, contact_email) VALUES (?, ?, ?)`,
                ['Default School', 'Mogadishu, Somalia', 'admin@school.com']
            );
            console.log('✓ Created default school');
        }
    } catch (error) {
        console.error('Error:', error);
    }
    process.exit(0);
}

createDefaultSchool();
