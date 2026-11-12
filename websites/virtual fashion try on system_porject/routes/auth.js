const express = require('express');
const bcrypt = require('bcryptjs');
const { db } = require('../db');

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.get('/status', (req, res) => {
    if (req.session && req.session.user) {
        return res.json({ loggedIn: true, username: req.session.user.username });
    }
    res.json({ loggedIn: false });
});

router.post('/register', (req, res) => {
    const username = String(req.body.username || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (username.length < 3 || username.length > 30) {
        return res.status(400).json({ success: false, error: 'Username must be between 3 and 30 characters.' });
    }
    if (!EMAIL_RE.test(email)) {
        return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
        return res.status(400).json({ success: false, error: 'Password must be at least 6 characters long.' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ? OR username = ?').get(email, username);
    if (existing) {
        return res.status(409).json({ success: false, error: 'An account with this email or username already exists.' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);

    try {
        const result = db
            .prepare('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)')
            .run(username, email, passwordHash);

        return res.status(201).json({ success: true, userId: Number(result.lastInsertRowid) });
    } catch (error) {
        console.error('Register error:', error);
        return res.status(500).json({ success: false, error: 'Could not create your account. Please try again.' });
    }
});

router.post('/login', (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
        return res.status(400).json({ success: false, error: 'Email and password are required.' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
        return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    req.session.user = { id: user.id, username: user.username };
    res.json({ success: true, username: user.username });
});

router.post('/logout', (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error('Logout error:', error);
            return res.status(500).json({ success: false, error: 'Could not log out.' });
        }
        res.clearCookie('fashionai.sid');
        res.json({ success: true });
    });
});

module.exports = router;
