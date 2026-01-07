const db = require('./db');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
    try {
        const schemaPath = path.join(__dirname, 'db', 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        // SQLite doesn't support executing multiple statements in one call easily with standard driver
        // So we split by ; and execute one by one
        const statements = schemaSql.split(';').filter(stmt => stmt.trim() !== '');

        console.log('Running schema migration...');

        for (const statement of statements) {
            await db.query(statement);
        }

        console.log('Database and tables created successfully.');
    } catch (error) {
        console.error('Error setting up database:', error);
        process.exit(1);
    }
}

setupDatabase();
