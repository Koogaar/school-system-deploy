const pool = require('./db');
const bcrypt = require('bcrypt');

const resetSuperAdmin = async () => {
    const email = 'abdifitah.kogar@gmail.com';
    const password = '@@41526355Kk@@';
    const name = 'Super Admin';

    try {
        console.log('Starting Super Admin reset...');

        // 1. Delete ALL existing super admins
        console.log('Deleting existing super admins...');
        await pool.query("DELETE FROM users WHERE role = 'super_admin'");

        // 2. Hash new password
        console.log('Hashing password...');
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // 3. Create new super admin
        console.log('Creating new super admin...');
        await pool.query(
            'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [name, email, passwordHash, 'super_admin']
        );

        console.log('✅ Success! All previous super admins removed.');
        console.log(`✅ New Super Admin created: ${email}`);

    } catch (error) {
        console.error('❌ Error resetting super admin:', error);
    }
};

resetSuperAdmin();
