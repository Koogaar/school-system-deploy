const fs = require('fs');
const db = require('./db');

async function listAllAdmins() {
    try {
        const [admins] = await db.query(`
            SELECT id, name, email, role, school_id 
            FROM users 
            WHERE role IN ('super_admin', 'school_admin')
            ORDER BY role, name
        `);

        fs.writeFileSync('admins_clean.json', JSON.stringify(admins, null, 2));
        console.log('Done.');
    } catch (e) {
        console.error(e);
    }
    process.exit(0);
}

listAllAdmins();
