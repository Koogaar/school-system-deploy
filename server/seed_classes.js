const pool = require('./db');

async function seedClasses() {
    try {
        console.log('Seeding classes...');

        // Get the first school ID (assuming one school for now or just using ID 1)
        const [schools] = await pool.query('SELECT id FROM schools LIMIT 1');
        if (schools.length === 0) {
            console.log('No schools found. Please create a school first.');
            return;
        }
        const schoolId = schools[0].id;

        const classes = [
            '1AAD', '2AAD', '3AAD', '4AAD', '5AAD', '6AAD', '7AAD', '8AAD',
            'F:1', 'F:2', 'F:3', 'F:4'
        ];

        for (const className of classes) {
            // Check if class exists
            const [existing] = await pool.query(
                'SELECT id FROM classes WHERE name = ? AND school_id = ?',
                [className, schoolId]
            );

            if (existing.length === 0) {
                await pool.query(
                    'INSERT INTO classes (school_id, name) VALUES (?, ?)',
                    [schoolId, className]
                );
                console.log(`Created class: ${className}`);
            } else {
                console.log(`Class exists: ${className}`);
            }
        }

        console.log('✅ Class seeding completed!');

    } catch (error) {
        console.error('❌ Seeding failed:', error);
    }
}

seedClasses();
