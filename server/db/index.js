const mysql = require('mysql2/promise');
require('dotenv').config();

// Create MySQL connection pool
const pool = mysql.createPool({
    uri: process.env.DATABASE_URL,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test connection
pool.getConnection()
    .then(connection => {
        console.log('Connected to MySQL database');
        connection.release();
    })
    .catch(err => {
        console.error('Could not connect to MySQL database', err);
    });

// Wrap pool.query to match existing API
const db = {
    query: async (sql, params = []) => {
        try {
            const [rows] = await pool.execute(sql, params);

            // For INSERT queries, return insertId
            if (sql.trim().toUpperCase().startsWith('INSERT')) {
                return [{ insertId: rows.insertId, affectedRows: rows.affectedRows }];
            }

            // For SELECT queries, return rows
            return [rows];
        } catch (error) {
            throw error;
        }
    }
};

module.exports = db;
