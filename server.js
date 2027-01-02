const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'crudnodejs'
});

let dbReady = false;

app.use(cors());
app.use(express.json());


db.connect((err) => {
    if (err) {
        console.error('MySQL connection failed:', err.message);
        return;
    }

    dbReady = true;
    console.log('MySQL connected');
});

app.post('/register', (req, res) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({ error: 'Request body must be a JSON object' });
    }

    const { firstname, lastname, emailid, password } = body;
    const fields = [firstname, lastname, emailid, password];
    if (fields.some((value) => typeof value !== 'string' || value.trim() === '')) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailid)) {
        return res.status(400).json({ error: 'Enter a valid email address' });
    }
    if (!dbReady) {
        return res.status(503).json({ error: 'Database is unavailable' });
    }

    const sql = 'INSERT INTO users1 (firstname, lastname, emailid, password) VALUES (?, ?, ?, ?)';
    db.query(sql, [firstname.trim(), lastname.trim(), emailid.trim(), password], (err, result) => {
        if (err) {
            console.error('Error inserting user:', err.message);
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'A user with this email already exists' });
            }
            return res.status(500).json({ error: 'Unable to register user' });
        }

        return res.status(201).json({
            message: 'User registered successfully',
            id: result.insertId
        });
    });
});

app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ error: 'Request body contains invalid JSON' });
    }

    console.error('Request error:', err.message);
    return res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
