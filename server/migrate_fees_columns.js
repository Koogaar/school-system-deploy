const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'school.sqlite');
const db = new sqlite3.Database(dbPath);

const alterTable = () => {
    db.serialize(() => {
        // Add title column
        db.run("ALTER TABLE fees ADD COLUMN title TEXT", (err) => {
            if (err && !err.message.includes("duplicate column")) {
                console.error("Error adding title column:", err.message);
            } else {
                console.log("Added title column to fees table (or it already existed)");
            }
        });

        // Add description column
        db.run("ALTER TABLE fees ADD COLUMN description TEXT", (err) => {
            if (err && !err.message.includes("duplicate column")) {
                console.error("Error adding description column:", err.message);
            } else {
                console.log("Added description column to fees table (or it already existed)");
            }
        });

        // Add paid_amount column
        db.run("ALTER TABLE fees ADD COLUMN paid_amount REAL DEFAULT 0", (err) => {
            if (err && !err.message.includes("duplicate column")) {
                console.error("Error adding paid_amount column:", err.message);
            } else {
                console.log("Added paid_amount column to fees table (or it already existed)");
            }
        });

        // Add paid_date column
        db.run("ALTER TABLE fees ADD COLUMN paid_date DATE", (err) => {
            if (err && !err.message.includes("duplicate column")) {
                console.error("Error adding paid_date column:", err.message);
            } else {
                console.log("Added paid_date column to fees table (or it already existed)");
            }
        });

    });

    db.close(() => {
        console.log('Migration complete.');
    });
};

alterTable();
