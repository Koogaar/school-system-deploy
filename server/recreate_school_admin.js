const db = require('./db');
const bcrypt = require('bcrypt');

async function recreateSchoolAdmin() {
    try {
        console.log('Restoring School Admin...');

        // 1. Get or Create Test School
        let [schools] = await db.query('SELECT id FROM schools WHERE name = ?', ['Test School']);
        let schoolId;

        if (schools.length === 0) {
            const [res] = await db.query(`INSERT INTO schools (name, address, contact_email) VALUES ('Test School', '123 Main St', 'test@school.com')`);
            schoolId = res.insertId;
            console.log('✅ Created "Test School"');
        } else {
            schoolId = schools[0].id;
            console.log('ℹ️ Using existing "Test School"');
        }

        // 2. Create User
        const email = 'schooladmin@test.com';
        const password = 'admin123';
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        // Check exist
        const [users] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (users.length > 0) {
            await db.query('UPDATE users SET password_hash = ?, school_id = ? WHERE id = ?', [hash, schoolId, users[0].id]);
            console.log('✅ Updated existing School Admin password');
        } else {
            await db.query(
                `INSERT INTO users (school_id, name, email, password_hash, role) VALUES (?, 'School Admin', ?, ?, 'school_admin')`,
                [schoolId, email, hash]
            );
            console.log('✅ Created new School Admin linked to Test School');
        }

    } catch (error) {
        console.error('Error:', error);
    }
    process.exit(0);
}

recreateSchoolAdmin();
