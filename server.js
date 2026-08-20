const express = require("express");
const crypto = require("crypto");
const db = require("./database");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Generate a random 6-character short code
function generateShortCode() {
    return crypto.randomBytes(4).toString("base64url").substring(0, 6);
}

// Validate URL
function isValidUrl(value) {
    try {
        const url = new URL(value);

        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "CodeAlpha URL Shortener API is running!"
    });
});

// Create a shortened URL
app.post("/api/shorten", (req, res) => {
    const { longUrl } = req.body;

    // Check if URL was provided
    if (!longUrl) {
        return res.status(400).json({
            error: "Long URL is required"
        });
    }

    // Check if URL is valid
    if (!isValidUrl(longUrl)) {
        return res.status(400).json({
            error: "Please provide a valid HTTP or HTTPS URL"
        });
    }

    // Generate a short code
    const shortCode = generateShortCode();

    const sql = `
        INSERT INTO urls (short_code, long_url)
        VALUES (?, ?)
    `;

    db.run(sql, [shortCode, longUrl], function (err) {
        if (err) {
            // Handle the very unlikely case of a generated code collision
            if (err.message.includes("UNIQUE constraint failed")) {
                return res.status(500).json({
                    error: "Short code collision. Please try again."
                });
            }

            console.error("Database error:", err.message);

            return res.status(500).json({
                error: "Could not create short URL"
            });
        }

        res.status(201).json({
            message: "URL shortened successfully",
            shortCode: shortCode,
            shortUrl: `http://localhost:${PORT}/${shortCode}`
        });
    });
});

// Get all shortened URLs
app.get("/api/urls", (req, res) => {
    const sql = `
        SELECT
            id,
            short_code,
            long_url,
            created_at,
            clicks,
            last_clicked_at
        FROM urls
        ORDER BY id DESC
    `;

    db.all(sql, [], (err, rows) => {
        if (err) {
            console.error("Database error:", err.message);

            return res.status(500).json({
                error: "Could not retrieve URLs"
            });
        }

        res.json(rows);
    });
});

// Redirect short URL to original URL
app.get("/:shortCode", (req, res) => {
    const { shortCode } = req.params;

    const findSql = `
        SELECT id, long_url
        FROM urls
        WHERE short_code = ?
    `;

    db.get(findSql, [shortCode], (err, row) => {
        if (err) {
            console.error("Database error:", err.message);

            return res.status(500).json({
                error: "Database error"
            });
        }

        if (!row) {
            return res.status(404).json({
                error: "Short URL not found"
            });
        }

        // Track the click
        const updateSql = `
            UPDATE urls
            SET clicks = clicks + 1,
                last_clicked_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `;

        db.run(updateSql, [row.id], (updateErr) => {
            if (updateErr) {
                console.error(
                    "Error updating click statistics:",
                    updateErr.message
                );
            }

            // Redirect even if click tracking fails
            res.redirect(row.long_url);
        });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});