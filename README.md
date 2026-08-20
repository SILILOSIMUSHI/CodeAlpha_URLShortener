CodeAlpha URL Shortener

A backend URL shortener built with Node.js, Express.js, and SQLite as part of the CodeAlpha Backend Development Internship.

Features
Create shortened URLs from long URLs
Validate HTTP and HTTPS URLs
Generate unique short codes
Store URLs in SQLite
Redirect short URLs to original URLs
Track the number of clicks
Record the last time a short URL was accessed
View all shortened URLs through an API
Technologies
Node.js
Express.js
SQLite
JavaScript
REST API
Installation

Clone the repository and install dependencies:

npm install
Running the Project

Start the server:

npm start

The API runs at:

http://localhost:3000
API Endpoints
Home
GET /

Returns a message confirming that the API is running.

Create Short URL
POST /api/shorten

Request:

{
  "longUrl": "https://www.youtube.com/"
}

Example response:

{
  "message": "URL shortened successfully",
  "shortCode": "woP83w",
  "shortUrl": "http://localhost:3000/woP83w"
}
Redirect
GET /:shortCode

Example:

http://localhost:3000/woP83w

Redirects the user to the original URL.

View URLs
GET /api/urls

Returns stored URLs and their click statistics.

Project Structure
CodeAlpha_URLShortener/
├── node_modules/
├── database.js
├── server.js
├── urls.db
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
CodeAlpha Task

This project implements CodeAlpha Backend Development Task 1: Simple URL Shortener, including the required long-URL API, short-code generation, database storage, and redirect functionality.

Author

Sililo Simushi