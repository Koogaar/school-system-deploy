const db = require('./db');
const fs = require('fs');

async function listUsers() {
    try {
        const [rows] = await db.query('SELECT id, name, email, role FROM users');
        fs.writeFileSync('users_list.json', JSON.stringify(rows, null, 2));
        console.log('Users written to users_list.json');
    } catch (err) {
        console.error(err);
    }
    process.exit(0);
}

listUsers();
