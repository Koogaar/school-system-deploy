const db = require('./db');
const bcrypt = require('bcrypt');

async function createTestAccounts() {
    try {
        // 1. Get first school
        const [schools] = await db.query('SELECT id FROM schools LIMIT 1');
        if (schools.length === 0) {
            console.log('❌ No schools found. Please create a school first.');
            process.exit(1);
        }
        const schoolId = schools[0].id;
        console.log(`✓ Using school ID: ${schoolId}`);

        // 2. Get first class (for student)
        const [classes] = await db.query('SELECT id FROM classes WHERE school_id = ? LIMIT 1', [schoolId]);
        let classId = null;
        if (classes.length > 0) {
            classId = classes[0].id;
            console.log(`✓ Using class ID: ${classId}`);
        } else {
            console.log('⚠ No classes found. Student will be created without a class.');
        }

        // 3. Create test student
        const studentEmail = 'student@test.com';
        const studentPassword = 'student123';
        const studentHash = await bcrypt.hash(studentPassword, 10);

        const [existingStudent] = await db.query('SELECT id FROM users WHERE email = ?', [studentEmail]);
        if (existingStudent.length > 0) {
            await db.query('UPDATE users SET password_hash = ?, role = ?, school_id = ? WHERE email = ?',
                [studentHash, 'student', schoolId, studentEmail]);
            console.log('✓ Updated existing student account');
        } else {
            await db.query(
                `INSERT INTO users (school_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, 'student')`,
                [schoolId, 'Test Student', studentEmail, studentHash]
            );
            console.log('✓ Created new student account');
        }

        // 4. Create test parent
        const parentEmail = 'parent@test.com';
        const parentPassword = 'parent123';
        const parentHash = await bcrypt.hash(parentPassword, 10);

        const [existingParent] = await db.query('SELECT id FROM users WHERE email = ?', [parentEmail]);
        if (existingParent.length > 0) {
            await db.query('UPDATE users SET password_hash = ?, role = ?, school_id = ? WHERE email = ?',
                [parentHash, 'parent', schoolId, parentEmail]);
            console.log('✓ Updated existing parent account');
        } else {
            await db.query(
                `INSERT INTO users (school_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, 'parent')`,
                [schoolId, 'Test Parent', parentEmail, parentHash]
            );
            console.log('✓ Created new parent account');
        }

        console.log('\n📱 Mobile App Login Credentials:');
        console.log('================================');
        console.log('STUDENT:');
        console.log(`  Email: ${studentEmail}`);
        console.log(`  Password: ${studentPassword}`);
        console.log('\nPARENT:');
        console.log(`  Email: ${parentEmail}`);
        console.log(`  Password: ${parentPassword}`);
        console.log('================================\n');

    } catch (error) {
        console.error('Error:', error);
    }
    process.exit(0);
}

createTestAccounts();
