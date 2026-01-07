const db = require('./db');

async function listSchoolAdmins() {
    try {
        const [users] = await db.query(
            `SELECT id, name, email, role, school_id FROM users WHERE role = 'school_admin'`
        );

        console.log('\n=== School Admin Accounts ===\n');

        if (users.length === 0) {
            console.log('❌ No school admin accounts found!');
            console.log('\nCreate one in the web dashboard:');
            console.log('1. Login as Super Admin');
            console.log('2. Go to Schools page');
            console.log('3. Click "Add New School"');
            console.log('4. Fill in school and admin details');
        } else {
            users.forEach((user, index) => {
                console.log(`${index + 1}. ${user.name}`);
                console.log(`   Email: ${user.email}`);
                console.log(`   School ID: ${user.school_id}`);
                console.log(`   ---`);
            });

            console.log(`\n✅ Found ${users.length} school admin(s)`);
            console.log('\nTo login:');
            console.log('1. Go to http://localhost:5173');
            console.log('2. Use the email and password you set when creating the school');
            console.log('\nIf you forgot the password, I can reset it for you!');
        }

    } catch (error) {
        console.error('Error:', error);
    }
}

listSchoolAdmins();
