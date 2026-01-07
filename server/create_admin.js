const db = require('./db');
const bcrypt = require('bcrypt');

async function createAdmin() {
    try {
        const email = 'abdfitah.kogar@gmail.com';
        const password = '@@41526355Kk@@';
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Check if user already exists
        const [existingUsers] = await db.query('SELECT * FROM users WHERE email = ?', [email]);

        if (existingUsers.length > 0) {
            console.log('User with this email already exists!');
            return;
        }

        // Get a school ID (we'll use the existing Main HQ school, or create one)
        let [schools] = await db.query('SELECT id FROM schools LIMIT 1');
        let schoolId;

        if (schools.length === 0) {
            // Create a default school if none exists
            const [result] = await db.query(`INSERT INTO schools (name, address, contact_email) VALUES ('Main HQ', '123 Education St', 'admin@eduhub.com')`);
            schoolId = result.insertId;
        } else {
            schoolId = schools[0].id;
        }

        // Create the super admin
        await db.query(
            `INSERT INTO users (school_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)`,
            [schoolId, 'Abdfitah Kogar', email, passwordHash, 'super_admin']
        );

        console.log('\n✅ Super Admin created successfully!');
        console.log('Email:', email);
        console.log('Password: @@41526355Kk@@');
        console.log('\nYou can now login with these credentials.');
    } catch (error) {
        console.error('Error creating admin:', error);
    }
}

createAdmin();
