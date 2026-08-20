const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./urls.db", (err) => {
    if (err) {
        console.error("Error opening database:", err.message);
        return;
    }

    console.log("Connected to SQLite database.");
});

// Create the URLs table
db.run(`
    CREATE TABLE IF NOT EXISTS urls (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        short_code TEXT UNIQUE NOT NULL,
        long_url TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        clicks INTEGER DEFAULT 0,
        last_clicked_at DATETIME
    )
`, (err) => {
    if (err) {
        console.error("Error creating table:", err.message);
        return;
    }

    console.log("URLs table is ready.");

    // Add new columns if they don't already exist.
    // This allows an existing urls.db to be upgraded safely.
    db.all(`PRAGMA table_info(urls)`, (err, columns) => {
        if (err) {
            console.error("Error checking table structure:", err.message);
            return;
        }

        const columnNames = columns.map(column => column.name);

        if (!columnNames.includes("clicks")) {
            db.run(
                `ALTER TABLE urls ADD COLUMN clicks INTEGER DEFAULT 0`,
                (err) => {
                    if (err) {
                        console.error("Error adding clicks column:", err.message);
                    } else {
                        console.log("Added clicks column.");
                    }
                }
            );
        }

        if (!columnNames.includes("last_clicked_at")) {
            db.run(
                `ALTER TABLE urls ADD COLUMN last_clicked_at DATETIME`,
                (err) => {
                    if (err) {
                        console.error(
                            "Error adding last_clicked_at column:",
                            err.message
                        );
                    } else {
                        console.log("Added last_clicked_at column.");
                    }
                }
            );
        }
    });
});

module.exports = db;