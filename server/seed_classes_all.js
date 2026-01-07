const pool = require('./db');

async function seedClassesForAll() {
    try {
        console.log('Seeding classes for ALL schools...');

        // Get ALL schools
        const [schools] = await pool.query('SELECT id, name FROM schools');

        if (schools.length === 0) {
            console.log('❌ No schools found in database!');
            return;
        }

        const classes = [
            '1AAD', '2AAD', '3AAD', '4AAD', '5AAD', '6AAD', '7AAD', '8AAD',
            'F:1', 'F:2', 'F:3', 'F:4'
        ];

        for (const school of schools) {
            console.log(`Processing school: ${school.name} (ID: ${school.id})`);

            for (const className of classes) {
                // Check if class exists for this specific school
                const [existing] = await pool.query(
                    'SELECT id FROM classes WHERE name = ? AND school_id = ?',
                    [className, school.id]
                );

                if (existing.length === 0) {
                    await pool.query(
                        'INSERT INTO classes (school_id, name) VALUES (?, ?)',
                        [school.id, className]
                    );
                    console.log(`   ✅ Created ${className}`);
                } else {
                    console.log(`   • ${className} already exists`);
                }
            }
        }

        console.log('\n✅ All schools have been updated with standard classes!');

    } catch (error) {
        console.error('❌ Seeding failed:', error);
    }
}

seedClassesForAll();
