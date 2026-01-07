const db = require('./db');
const bcrypt = require('bcrypt');

async function forceReset() {
    try {
        console.log('Starting password reset...');

        const salt = await bcrypt.genSalt(10);

        // 1. Super Admin (Typo version: abdfitah...)
        const superEmail1 = 'abdfitah.kogar@gmail.com';
        const superPass = '@@41526355Kk@@';
        const superHash = await bcrypt.hash(superPass, salt);

        await db.query('UPDATE users SET password_hash = ? WHERE email = ?', [superHash, superEmail1]);
        console.log(`Updated ${superEmail1}`);

        // 2. Super Admin (Correct spelling: abdifitah...)
        const superEmail2 = 'abdifitah.kogar@gmail.com';
        await db.query('UPDATE users SET password_hash = ? WHERE email = ?', [superHash, superEmail2]);
        console.log(`Updated ${superEmail2}`);

        // 3. School Admin
        const schoolEmail = 'schooladmin@test.com';
        const schoolPass = 'admin123';
        const schoolHash = await bcrypt.hash(schoolPass, salt);

        await db.query('UPDATE users SET password_hash = ? WHERE email = ?', [schoolHash, schoolEmail]);
        console.log(`Updated ${schoolEmail}`);

    } catch (error) {
        console.error('Error resetting passwords:', error);
    }
    process.exit(0);
}

forceReset();
