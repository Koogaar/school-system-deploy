const db = require('./db');
const bcrypt = require('bcrypt');

async function resetSchoolAdminPassword() {
    try {
        const email = 'aweys@diirane10@gmail.com'; // Update with the actual school admin email
        const newPassword = 'admin123';

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(newPassword, salt);

        await db.query(
            'UPDATE users SET password_hash = ? WHERE email = ?',
            [passwordHash, email]
        );

        console.log('\n✅ Password reset successfully!');
        console.log('\nSchool Admin Login:');
        console.log('Email:', email);
        console.log('Password:', newPassword);
        console.log('\nLogin at: http://localhost:5173');

    } catch (error) {
        console.error('Error:', error);
    }
}

resetSchoolAdminPassword();
