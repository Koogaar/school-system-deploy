const db = require('./db');

async function checkUsers() {
    try {
        const [users] = await db.query('SELECT id, name, email, role, school_id FROM users');

        console.log('\n=== All Users in Database ===\n');
        users.forEach(user => {
            console.log(`ID: ${user.id}`);
            console.log(`Name: ${user.name}`);
            console.log(`Email: ${user.email}`);
            console.log(`Role: ${user.role}`);
            console.log(`School ID: ${user.school_id}`);
            console.log('---');
        });

        console.log(`\nTotal users: ${users.length}\n`);
    } catch (error) {
        console.error('Error checking users:', error);
    }
}

checkUsers();
