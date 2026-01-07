const db = require('./db');
const bcrypt = require('bcrypt');

async function debugLogin(email, password) {
    try {
        console.log(`\n--- Debugging Login for ${email} ---`);
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);

        if (users.length === 0) {
            console.log('❌ User NOT FOUND in database.');
            const [allUsers] = await db.query('SELECT email FROM users');
            console.log('Available emails:', allUsers.map(u => u.email));
            return;
        }

        const user = users[0];
        console.log('✅ User found in DB ID:', user.id);
        console.log('Stored Hash:', user.password_hash);
        console.log('Attempting to compare password:', password);

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (isMatch) {
            console.log('✅ bcrypt.compare() returned TRUE. Password is CORRECT.');
        } else {
            console.log('❌ bcrypt.compare() returned FALSE. Password is INCORRECT.');

            // Generate a new hash for comparison
            const salt = await bcrypt.genSalt(10);
            const newHash = await bcrypt.hash(password, salt);
            console.log('Generating a fresh hash for this password would look like:', newHash);
        }

    } catch (err) {
        console.error(err);
    }
    process.exit(0);
}

// Test checking the super admin
debugLogin('abdifitah.kogar@gmail.com', '@@41526355Kk@@');
