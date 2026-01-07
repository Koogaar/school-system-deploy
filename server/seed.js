const db = require('./db');
const bcrypt = require('bcrypt');

async function seed() {
    try {
        const password = 'password123';
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create a default school if none exists (for super admin it might be null, but let's see schema)
        // Schema says school_id is INT, foreign key. Typically Super Admin might belong to a "Headquarters" or be null if nullable.
        // My schema says `school_id INT`, not `NOT NULL`. So it can be null.
        // Let's create a main school anyway.

        await db.query(`INSERT INTO schools (name, address, contact_email) VALUES ('Main HQ', '123 Education St', 'admin@eduhub.com')`);

        // Get the school ID (simplest way is to select it back or use lastID if we knew connection details better, but select is safe)
        // Actually our wrapper returns insertId.
        // But let's just query it.
        const [schools] = await db.query(`SELECT id FROM schools LIMIT 1`);
        const schoolId = schools[0].id;

        await db.query(
            `INSERT INTO users (school_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)`,
            [schoolId, 'Super Admin', 'admin@school.com', passwordHash, 'super_admin']
        );

        console.log('Seed successful. User: admin@school.com / password123');
    } catch (error) {
        console.error('Seed error:', error);
    }
}

seed();
