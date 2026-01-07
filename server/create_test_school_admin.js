const db = require('./db');
const bcrypt = require('bcrypt');

async function createTestSchoolAdmin() {
    try {
        // First, get or create a school
        let [schools] = await db.query('SELECT id FROM schools LIMIT 1');
        let schoolId;

        if (schools.length === 0) {
            await db.query(`INSERT INTO schools (name, address, contact_email) VALUES ('Test School', '123 Main St', 'test@school.com')`);
            [schools] = await db.query('SELECT id FROM schools ORDER BY id DESC LIMIT 1');
        }

        schoolId = schools[0].id;

        // Create test school admin
        const email = 'schooladmin@test.com';
        const password = 'admin123';
        const name = 'Test School Admin';

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Check if user already exists
        const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);

        if (existing.length > 0) {
            // Update password
            await db.query('UPDATE users SET password_hash = ? WHERE email = ?', [passwordHash, email]);
            console.log('\n✅ Updated existing school admin password');
        } else {
            // Create new user
            await db.query(
                `INSERT INTO users (school_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)`,
                [schoolId, name, email, passwordHash, 'school_admin']
            );
            console.log('\n✅ Created new school admin');
        }

        console.log('\n📧 Email:', email);
        console.log('🔑 Password:', password);
        console.log('🏫 School ID:', schoolId);
        console.log('\n🌐 Login at: http://localhost:5173');
        console.log('\n✅ You can now login with these credentials!');

    } catch (error) {
        console.error('❌ Error:', error);
    }
}

createTestSchoolAdmin();
