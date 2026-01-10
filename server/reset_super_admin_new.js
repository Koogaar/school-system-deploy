const db = require('./db/index.js');
const bcrypt = require('bcrypt');

async function resetSuperAdmin() {
    try {
        console.log('🔄 Starting super admin reset...');

        // Delete all existing super admins
        await db.query(
            "DELETE FROM users WHERE role = 'super_admin'"
        );
        console.log('✅ Deleted all existing super admin accounts');

        // Get or create default school
        const [schools] = await db.query('SELECT id FROM schools LIMIT 1');
        let schoolId;

        if (schools.length === 0) {
            const [result] = await db.query(
                'INSERT INTO schools (name, address, contact_email) VALUES (?, ?, ?)',
                ['Default School', 'Default Address', 'admin@school.com']
            );
            schoolId = result.insertId;
            console.log('✅ Created default school with ID:', schoolId);
        } else {
            schoolId = schools[0].id;
            console.log('✅ Using existing school with ID:', schoolId);
        }

        // Hash password
        const password = '@@41526355Kk@@';
        const passwordHash = await bcrypt.hash(password, 10);

        // Create new super admin
        const [userResult] = await db.query(
            'INSERT INTO users (school_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
            [schoolId, 'Super Admin', 'abdifitah.kogar@gmail.com', passwordHash, 'super_admin']
        );

        console.log('✅ Created new super admin with ID:', userResult.insertId);
        console.log('');
        console.log('==========================================');
        console.log('📧 Email: abdifitah.kogar@gmail.com');
        console.log('🔑 Password: @@41526355Kk@@');
        console.log('==========================================');
        console.log('');
        console.log('✅ Super admin reset complete!');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('Full error:', error);
        process.exit(1);
    }
}

resetSuperAdmin();
