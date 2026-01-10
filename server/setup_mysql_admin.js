const db = require('./db/index.js');
const bcrypt = require('bcrypt');

async function createSuperAdmin() {
    try {
        // Create default school
        const [schoolResult] = await db.query(
            'INSERT INTO schools (name, address, contact_email) VALUES (?, ?, ?)',
            ['Default School', 'Default Address', 'admin@school.com']
        );
        const schoolId = schoolResult.insertId;
        console.log('✅ Created default school with ID:', schoolId);

        // Hash password
        const password = '@@41526355Kk@@';
        const passwordHash = await bcrypt.hash(password, 10);

        // Create super admin
        const [userResult] = await db.query(
            'INSERT INTO users (school_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
            [schoolId, 'Super Admin', 'koogaaryare@gmail.com', passwordHash, 'super_admin']
        );

        console.log('✅ Created super admin user with ID:', userResult.insertId);
        console.log('');
        console.log('=== LOGIN CREDENTIALS ===');
        console.log('Email: koogaaryare@gmail.com');
        console.log('Password: @@41526355Kk@@');
        console.log('========================');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

createSuperAdmin();
