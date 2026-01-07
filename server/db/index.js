const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const util = require('util');

const dbPath = path.resolve(__dirname, '..', 'school.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Could not connect to database', err);
    } else {
        console.log('Connected to SQLite database');
    }
});

// Wrap db.all and db.run to return promises compatible with our controllers
db.query = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        // Determine if it's a SELECT or a modifying query
        const method = sql.trim().toUpperCase().startsWith('SELECT') ? 'all' : 'run';

        db[method](sql, params, function (err, rows) {
            if (err) {
                reject(err);
            } else {
                if (method === 'run') {
                    // For checking insertId, etc.
                    // In sqlite3 'this' contains lastID and changes
                    resolve([{ insertId: this.lastID, affectedRows: this.changes }]);
                } else {
                    // For SELECT, return [rows] to match mysql2 destructuring const [rows] = await...
                    resolve([rows]);
                }
            }
        });
    });
};

module.exports = db;
