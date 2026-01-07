const db = require('./db');
const bcrypt = require('bcrypt');

async function recreateSuperAdmin() {
    try {
        console.log('Starting cleanup...');

        // 1. Delete all existing Super Admins and School Admins
        // We are NOT deleting the schools themselves to preserve data integrity for other relations if they exist,
        // but we are removing the user access.
        await db.query("DELETE FROM users WHERE role IN ('super_admin', 'school_admin')");
        console.log('✅ Removed all existing Super Admin and School Admin users.');

        // 2. Ensure a school exists for the Super Admin
        let [schools] = await db.query('SELECT id FROM schools LIMIT 1');
        let schoolId;

        if (schools.length === 0) {
            const [result] = await db.query(`INSERT INTO schools (name, address, contact_email) VALUES ('Main HQ', 'Mogadishu', 'admin@eduhub.com')`);
            schoolId = result.insertId;
            console.log('✅ Created default Main HQ school.');
        } else {
            schoolId = schools[0].id;
        }

        // 3. Create the customized Super Admin
        const email = 'abdifitah.kogar@gmail.com';
        const password = '@@41526355Kk@@';
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        await db.query(
            `INSERT INTO users (school_id, name, email, password_hash, role) VALUES (?, 'Abdifitah Kogar', ?, ?, 'super_admin')`,
            [schoolId, email, passwordHash]
        );

        console.log('\n✅ New Super Admin created successfully!');
        console.log('Email:', email);
        console.log('Password:', password);

    } catch (error) {
        console.error('Error in recreation:', error);
    }
    process.exit(0);
}

recreateSuperAdmin();
