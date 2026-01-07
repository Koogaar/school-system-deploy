const pool = require('./db');
const bcrypt = require('bcrypt');

async function checkAndFixAdmin() {
    const email = 'abdifitah.kogar@gmail.com';
    const newPassword = 'password123'; // Default reset password

    try {
        console.log(`Checking user: ${email}...`);

        // Check if user exists
        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);

        if (users.length === 0) {
            console.log('❌ User not found. Creating new super admin...');

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(newPassword, salt);

            await pool.query(
                'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
                ['Abdifitah Kogar', email, hashedPassword, 'super_admin']
            );

            console.log('✅ User created successfully!');
            console.log(`📧 Email: ${email}`);
            console.log(`🔑 Password: ${newPassword}`);
        } else {
            const user = users[0];
            console.log('ℹ️ User found:');
            console.log(`   ID: ${user.id}`);
            console.log(`   Name: ${user.name}`);
            console.log(`   Role: ${user.role}`);

            if (user.role !== 'super_admin') {
                console.log('⚠️ Role is incorrect. Updating to super_admin...');
                await pool.query('UPDATE users SET role = ? WHERE id = ?', ['super_admin', user.id]);
                console.log('✅ Role updated.');
            }

            console.log('🔄 Resetting password to ensure access...');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(newPassword, salt);

            await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashedPassword, user.id]);

            console.log('✅ Password reset successfully!');
            console.log(`📧 Email: ${email}`);
            console.log(`🔑 Password: ${newPassword}`);
        }

    } catch (error) {
        console.error('❌ Error:', error);
    }
}

checkAndFixAdmin();
