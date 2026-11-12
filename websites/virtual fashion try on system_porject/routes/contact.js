const express = require('express');
const { db } = require('../db');

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/', (req, res) => {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const subject = String(req.body.subject || '').trim();
    const message = String(req.body.message || '').trim();

    if (!name || !email || !message) {
        return res.status(400).json({ success: false, error: 'Please fill in all required fields.' });
    }
    if (!EMAIL_RE.test(email)) {
        return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
    }
    if (message.length > 5000) {
        return res.status(400).json({ success: false, error: 'Message is too long. Please keep it under 5000 characters.' });
    }

    try {
        db.prepare('INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)')
            .run(name, email, subject, message);

        res.json({
            success: true,
            message: 'Your message has been sent successfully! Our team will get back to you soon.'
        });
    } catch (error) {
        console.error('Contact error:', error);
        res.status(500).json({ success: false, error: 'Could not send your message. Please try again.' });
    }
});

module.exports = router;
