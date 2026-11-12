const express = require('express');
const session = require('express-session');
const path = require('path');

const { TRYON_DIR } = require('./db');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const tryonRoutes = require('./routes/tryon');
const contactRoutes = require('./routes/contact');

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');

app.use(express.json({ limit: '12mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(
    session({
        name: 'fashionai.sid',
        secret: process.env.SESSION_SECRET || 'fashionai-dev-secret-change-me-in-production',
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 1000 * 60 * 60 * 24 * 7
        }
    })
);

app.get('/api/health', (req, res) => {
    res.json({ success: true, status: 'ok', service: 'FashionAI Virtual Try-On API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/tryon', tryonRoutes);
app.use('/api/contact', contactRoutes);

app.use('/uploads', express.static(TRYON_DIR, { maxAge: '1d' }));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

app.use('/api', (req, res) => {
    res.status(404).json({ success: false, error: 'API endpoint not found.' });
});

app.use((req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    if (res.headersSent) {
        return next(error);
    }
    if (error.type === 'entity.too.large') {
        return res.status(413).json({ success: false, error: 'Uploaded data is too large.' });
    }
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ success: false, error: 'Malformed JSON request body.' });
    }
    res.status(500).json({ success: false, error: 'Internal server error.' });
});

app.listen(PORT, () => {
    console.log('');
    console.log('  FashionAI - Virtual Fashion Try-On System');
    console.log('  ------------------------------------------');
    console.log(`  Server running at: http://localhost:${PORT}`);
    console.log('  Press CTRL+C to stop.');
    console.log('');
});
