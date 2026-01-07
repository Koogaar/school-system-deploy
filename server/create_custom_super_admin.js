const db = require('./db');
const bcrypt = require('bcrypt');

async function createCustomSuperAdmin() {
    try {
        const email = 'koogaaryare@gmail.com';
        const password = '@@41526355Kk@@';
        const name = 'Koogaar Yare'; // Derived from email

        console.log(`Creating Super Admin: ${email}...`);

        // 1. Get default school
        let [schools] = await db.query('SELECT id FROM schools LIMIT 1');
        let schoolId;

        if (schools.length === 0) {
            const [res] = await db.query(`INSERT INTO schools (name, address, contact_email) VALUES ('Main HQ', 'Mogadishu', 'admin@eduhub.com')`);
            schoolId = res.insertId;
        } else {
            schoolId = schools[0].id;
        }

        // 2. Hash Password
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        // 3. Create/Update User
        const [users] = await db.query('SELECT id FROM users WHERE email = ?', [email]);

        if (users.length > 0) {
            await db.query('UPDATE users SET password_hash = ?, role = ?, school_id = ? WHERE id = ?', [hash, 'super_admin', schoolId, users[0].id]);
            console.log('✅ Updated existing user to Super Admin');
        } else {
            await db.query(
                `INSERT INTO users (school_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, 'super_admin')`,
                [schoolId, name, email, hash]
            );
            console.log('✅ Created new Super Admin');
        }

        console.log(`\nUser: ${email}`);
        console.log(`Pass: ${password}`);

    } catch (error) {
        console.error('Error:', error);
    }
    process.exit(0);
}

createCustomSuperAdmin();
